import type { Page, Response, TestInfo } from '@playwright/test';
import {
  type BackendApiClient,
  attachEvidence,
  escapeRegExp,
  expect,
  loadData,
  step,
  test,
  waitApi,
} from './fixtures/ddt';
import { AdminCategoryPage } from './pages/admin-category.page';

const STATIC_DOM_TIMEOUT = 1_000;

interface Fr14Inputs {
  flow:
    | 'crud_add_and_delete'
    | 'ui_button_colors'
    | 'add_xss_escaped'
    | 'ui_required_label_asterisk'
    | 'add_category_expect_accept'
    | 'add_category_expect_reject'
    | 'delete_referenced_category'
    | 'rbac_non_admin_access'
    | 'delete_all_check_empty_state';
  auth_mode: 'admin_token' | 'user_token_injected';
  category_name?: string;
  target_category_id?: number;
  target_category_name?: string;
}

interface SeedCategory {
  id: number;
  name: string;
}

interface Fr14Assumptions {
  admin_base_url: string;
  login_heading: string;
  sidebar_category_tab_text: string;
  category_section_heading: string;
  category_input_placeholder: string;
  add_button_text: string;
  delete_button_text: string;
  seed_categories: SeedCategory[];
  empty_state_text_regex: string;
  error_message_keywords: string[];
}

const DATA = loadData<Fr14Inputs, Fr14Assumptions>('FR14');
const A = DATA.assumptions;

const EMPTY_STATE_RE = new RegExp(A.empty_state_text_regex, 'i');
const ERROR_MSG_RE = new RegExp(
  `(?:${A.error_message_keywords.map(escapeRegExp).join('|')})`,
  'i'
);

function adminOriginRegex(baseUrl: string): RegExp {
  return new RegExp(`^${escapeRegExp(baseUrl.replace(/\/$/, ''))}(?:/|[?#]|$)`);
}

/**
 * Explicit bounded condition waiter returning boolean instead of swallowing `expect.poll().catch()`.
 */
async function waitUntilCondition(
  predicate: () => boolean,
  timeoutMs: number,
  intervalMs = 50
): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (predicate()) return true;
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }
  return predicate();
}

function recordObservation(
  testInfo: TestInfo,
  obs: {
    apiAction?: string;
    uiRowCount: number;
    dbRowCount: number;
    dialog?: string;
    note?: string;
  }
): void {
  const parts = [
    `API=${obs.apiAction ?? 'none'}`,
    `UI_rows=${obs.uiRowCount}`,
    `DB_rows=${obs.dbRowCount}`,
    `dialog="${obs.dialog ?? '(none)'}"`,
  ];
  if (obs.note) parts.push(`note=${obs.note}`);
  testInfo.annotations.push({
    type: 'Quan sát thực tế',
    description: parts.join(' | '),
  });
}

/**
 * Smart database isolation:
 * Ensures exact 3 seeded categories (#1..#3) and 5 seeded products exist before each TC.
 * Uses fast API delete (~5ms) when only extra categories (id > 3) were added; falls back to
 * full `resetDb()` when seed categories #1..#3 or products were deleted/mutated.
 */
async function ensureCleanCategorySeed(
  api: BackendApiClient,
  resetDb: () => Promise<void>,
  expectedSeed: SeedCategory[]
): Promise<string> {
  const [catsRes, prodsRes] = await Promise.all([api.getCategories(), api.getProducts()]);
  const cats = Array.isArray(catsRes.body) ? catsRes.body : [];
  const prods = Array.isArray(prodsRes.body) ? prodsRes.body : [];

  const seedIntact =
    prods.length === 5 &&
    cats.length >= expectedSeed.length &&
    expectedSeed.every((s, idx) => cats[idx]?.id === s.id && cats[idx]?.name === s.name);

  if (!seedIntact) {
    await resetDb();
    return api.adminToken();
  }

  const token = await api.adminToken();
  const extras = cats.filter((c) => c.id > expectedSeed.length);
  for (const extra of extras) {
    await api.deleteCategory(extra.id, token);
  }
  return token;
}

async function submitAddAndSettle(
  page: Page,
  adminPage: AdminCategoryPage,
  testInfo: TestInfo,
  categoryName: string,
  getDialogCount: () => number
): Promise<{ postStatus: number | null }> {
  let postRes: Response | null = null;
  let refreshGetsAfterPost = 0;

  const onResponse = (r: Response) => {
    const m = r.request().method();
    if (m === 'POST' && r.url().includes('/api/categories')) {
      postRes = r;
    } else if (postRes !== null && m === 'GET' && r.url().includes('/api/categories')) {
      refreshGetsAfterPost += 1;
    }
  };
  page.on('response', onResponse);

  try {
    await step(testInfo, 'Fill category name and click Thêm mới', async () => {
      await adminPage.nameInput.fill(categoryName);
      await expect.soft(adminPage.nameInput).toHaveValue(categoryName);
      await adminPage.addButton.click();
    });

    // Wait until either POST /api/categories arrives, a dialog pops up, or deadline expires (client block)
    await waitUntilCondition(() => postRes !== null || getDialogCount() > 0, 1_500);

    const capturedPost = postRes as Response | null;
    if (capturedPost !== null) {
      if (capturedPost.ok()) {
        // App.jsx calls fetchData() -> GET /api/categories after a 2xx POST
        await step(testInfo, 'Wait for GET /api/categories table refresh after POST', async () => {
          const refreshed = await waitUntilCondition(() => refreshGetsAfterPost > 0, 5_000);
          if (!refreshed) {
            throw Object.assign(new Error('GET /api/categories refresh timed out after POST'), {
              name: 'TimeoutError',
            });
          }
        });
      } else {
        await waitUntilCondition(() => getDialogCount() > 0, 1_500);
      }
      return { postStatus: capturedPost.status() };
    }

    return { postStatus: null };
  } finally {
    page.off('response', onResponse);
  }
}

async function clickDeleteAndSettle(
  page: Page,
  adminPage: AdminCategoryPage,
  testInfo: TestInfo,
  categoryId: number,
  getDialogCount: () => number
): Promise<{ deleteStatus: number | null }> {
  let delRes: Response | null = null;
  let refreshGetsAfterDelete = 0;

  const onResponse = (r: Response) => {
    const m = r.request().method();
    if (m === 'DELETE' && r.url().includes(`/api/categories/${categoryId}`)) {
      delRes = r;
    } else if (delRes !== null && m === 'GET' && r.url().includes('/api/categories')) {
      refreshGetsAfterDelete += 1;
    }
  };
  page.on('response', onResponse);

  try {
    await step(testInfo, `Click Xóa on category #${categoryId}`, async () => {
      await adminPage.deleteButtonForRowId(categoryId).click();
    });

    await waitUntilCondition(() => delRes !== null || getDialogCount() > 0, 3_000);

    const capturedDel = delRes as Response | null;
    if (capturedDel !== null) {
      if (capturedDel.ok()) {
        await step(testInfo, 'Wait for GET /api/categories refresh after DELETE', async () => {
          const refreshed = await waitUntilCondition(() => refreshGetsAfterDelete > 0, 5_000);
          if (!refreshed) {
            throw Object.assign(new Error('GET /api/categories refresh timed out after DELETE'), {
              name: 'TimeoutError',
            });
          }
        });
      } else {
        await waitUntilCondition(() => getDialogCount() > 0, 1_500);
      }
      return { deleteStatus: capturedDel.status() };
    }

    return { deleteStatus: null };
  } finally {
    page.off('response', onResponse);
  }
}

test.describe(`${DATA.feature} — ${DATA.feature_name}`, () => {
  for (const tc of DATA.testcases) {
    test(`${tc.tc_id} ${tc.title}`, async ({ page, api, dialogs, freshUser, resetDb }, testInfo) => {
      testInfo.annotations.push(
        { type: 'Source', description: `${tc.source} (${tc.hw02_tc_id ?? tc.tc_id})` },
        { type: 'Technique', description: `${tc.technique} / ${tc.type}` },
        { type: 'UI Oracle', description: tc.ui_oracle }
      );
      if (tc.open_question) {
        testInfo.annotations.push({
          type: 'Open question',
          description: `${tc.open_question} — đặc tả chưa quy định; nếu Fail thì thống kê riêng, không lập bug`,
        });
      }

      const adminToken = await ensureCleanCategorySeed(api, resetDb, A.seed_categories);
      const beforeCats = await api.getCategories();
      dialogs.clear();

      const adminPage = new AdminCategoryPage(page, {
        adminBaseUrl: A.admin_base_url,
        loginHeading: A.login_heading,
        sidebarCategoryTabText: A.sidebar_category_tab_text,
        categorySectionHeading: A.category_section_heading,
        categoryInputPlaceholder: A.category_input_placeholder,
        addButtonText: A.add_button_text,
        deleteButtonText: A.delete_button_text,
      });

      const openAdminCategories = async (): Promise<void> => {
        const pendingInitCats = waitApi(page, 'GET', '/api/categories');
        await step(testInfo, 'Open Admin portal with valid admin JWT', async () => {
          await adminPage.gotoWithToken(adminToken);
        });
        await step(testInfo, 'Await initial GET /api/categories', async () => pendingInitCats);
        await expect.soft(page).toHaveURL(adminOriginRegex(A.admin_base_url));
        await step(testInfo, 'Switch to Danh mục tab', async () => {
          await adminPage.openCategoryTab();
        });
        await expect.soft(adminPage.sectionHeading).toBeVisible();
        await expect.soft(adminPage.tableRows).toHaveCount(A.seed_categories.length);
      };

      switch (tc.inputs.flow) {
        case 'crud_add_and_delete': {
          await openAdminCategories();
          const newName = tc.inputs.category_name ?? '';

          const { postStatus } = await submitAddAndSettle(
            page,
            adminPage,
            testInfo,
            newName,
            () => dialogs.items.length
          );
          await attachEvidence(page, testInfo, tc.tc_id, 'after-add');

          const midCats = await api.getCategories();
          const created = midCats.body.find((c) => c.name === newName);
          expect.soft(postStatus, 'POST /api/categories phải trả 200').toBe(200);
          await expect.soft(adminPage.tableRows).toHaveCount(beforeCats.body.length + 1);
          expect.soft(created, 'Bản ghi mới phải tồn tại trong GET /api/categories').toBeDefined();

          let delStatus: number | null = null;
          if (created) {
            await expect.soft(adminPage.rowById(created.id)).toContainText(newName);
            const del = await clickDeleteAndSettle(
              page,
              adminPage,
              testInfo,
              created.id,
              () => dialogs.items.length
            );
            delStatus = del.deleteStatus;
          }
          await attachEvidence(page, testInfo, tc.tc_id, 'after-delete');

          const afterCats = await api.getCategories();
          const uiRows = await adminPage.readTableRows();
          recordObservation(testInfo, {
            apiAction: `POST=${postStatus}, DELETE=${delStatus}`,
            uiRowCount: uiRows.length,
            dbRowCount: afterCats.body.length,
            dialog: dialogs.last()?.message,
          });

          expect.soft(delStatus, 'DELETE /api/categories/:id phải trả 200').toBe(200);
          await expect.soft(adminPage.tableRows).toHaveCount(beforeCats.body.length);
          expect.soft(afterCats.body).toEqual(beforeCats.body);
          break;
        }

        case 'ui_button_colors': {
          await openAdminCategories();
          await attachEvidence(page, testInfo, tc.tc_id, 'button-colors');

          const addColor = await adminPage.readBackgroundColor(adminPage.addButton);
          const delColor = await adminPage.readBackgroundColor(adminPage.deleteButtonForRowId(1));
          const uiRows = await adminPage.readTableRows();
          recordObservation(testInfo, {
            apiAction: 'GET-only',
            uiRowCount: uiRows.length,
            dbRowCount: beforeCats.body.length,
            note: `addBg=${addColor.raw}, delBg=${delColor.raw}`,
          });

          expect
            .soft(
              addColor.b > addColor.r && addColor.b > addColor.g,
              `Nút Thêm mới (${addColor.raw}) phải có màu xanh dương (B > R, B > G)`
            )
            .toBe(true);
          expect
            .soft(
              delColor.r > delColor.g && delColor.r > delColor.b,
              `Nút Xóa (${delColor.raw}) phải có màu đỏ (R > G, R > B)`
            )
            .toBe(true);
          break;
        }

        case 'add_xss_escaped': {
          await openAdminCategories();
          const xssPayload = tc.inputs.category_name ?? '';

          const { postStatus } = await submitAddAndSettle(
            page,
            adminPage,
            testInfo,
            xssPayload,
            () => dialogs.items.length
          );
          await attachEvidence(page, testInfo, tc.tc_id, 'xss-escaped');

          const afterCats = await api.getCategories();
          const uiRows = await adminPage.readTableRows();
          const renderedImgs = await adminPage.table.locator('img').count();
          recordObservation(testInfo, {
            apiAction: `POST=${postStatus}`,
            uiRowCount: uiRows.length,
            dbRowCount: afterCats.body.length,
            dialog: dialogs.last()?.message,
            note: `renderedImgTags=${renderedImgs}`,
          });

          expect.soft(postStatus).toBe(200);
          expect.soft(dialogs.items.length, 'Không được thực thi hộp thoại XSS alert(1)').toBe(0);
          expect.soft(renderedImgs, 'Không được render thẻ <img> thật trong bảng DOM').toBe(0);
          expect
            .soft(uiRows.some((r) => r.name === xssPayload), 'Chuỗi XSS phải hiển thị nguyên văn dạng text')
            .toBe(true);
          break;
        }

        case 'ui_required_label_asterisk': {
          await openAdminCategories();
          await attachEvidence(page, testInfo, tc.tc_id, 'form-label-check');

          const labelCount = await adminPage.requiredAsteriskLabel().count();
          recordObservation(testInfo, {
            apiAction: 'GET-only',
            uiRowCount: (await adminPage.readTableRows()).length,
            dbRowCount: beforeCats.body.length,
            note: `requiredAsteriskLabels=${labelCount}`,
          });

          await expect
            .soft(
              adminPage.requiredAsteriskLabel(),
              'Form phải có thẻ <label> đánh dấu * cho trường Tên danh mục bắt buộc'
            )
            .toHaveCount(1, { timeout: STATIC_DOM_TIMEOUT });
          break;
        }

        case 'add_category_expect_accept': {
          await openAdminCategories();
          const newName = tc.inputs.category_name ?? '';

          const { postStatus } = await submitAddAndSettle(
            page,
            adminPage,
            testInfo,
            newName,
            () => dialogs.items.length
          );
          await attachEvidence(page, testInfo, tc.tc_id, 'add-accepted');

          const afterCats = await api.getCategories();
          const uiRows = await adminPage.readTableRows();
          const created = afterCats.body.find((c) => c.name === newName);
          recordObservation(testInfo, {
            apiAction: `POST=${postStatus}`,
            uiRowCount: uiRows.length,
            dbRowCount: afterCats.body.length,
            dialog: dialogs.last()?.message,
            note: `inputLen=${newName.length}, savedLen=${created?.name?.length ?? 0}`,
          });

          expect.soft(postStatus, 'POST /api/categories phải trả 200').toBe(200);
          await expect.soft(adminPage.tableRows).toHaveCount(beforeCats.body.length + 1);
          expect
            .soft(created?.name, 'Tên danh mục lưu trong CSDL phải khớp nguyên vẹn 100% không cắt cụt')
            .toBe(newName);
          expect
            .soft(uiRows.some((r) => r.name === newName), 'Bảng UI phải hiển thị đúng tên danh mục mới')
            .toBe(true);
          break;
        }

        case 'add_category_expect_reject': {
          await openAdminCategories();
          const badName = tc.inputs.category_name ?? '';

          const { postStatus } = await submitAddAndSettle(
            page,
            adminPage,
            testInfo,
            badName,
            () => dialogs.items.length
          );
          await attachEvidence(page, testInfo, tc.tc_id, 'add-rejected');

          const afterCats = await api.getCategories();
          const uiRows = await adminPage.readTableRows();
          const html5Valid = await adminPage.nameInput.evaluate(
            (el) => (el as HTMLInputElement).validity.valid
          );
          const inlineErrorVisible =
            (await adminPage.sectionContainer.getByText(ERROR_MSG_RE).count()) > 0;
          const dialogErrorShown =
            dialogs.items.length > 0 && ERROR_MSG_RE.test(dialogs.last()?.message ?? '');

          recordObservation(testInfo, {
            apiAction: `POST=${postStatus ?? 'blocked-by-client'}`,
            uiRowCount: uiRows.length,
            dbRowCount: afterCats.body.length,
            dialog: dialogs.last()?.message,
            note: `html5Valid=${html5Valid}, inlineErr=${inlineErrorVisible}`,
          });

          if (postStatus !== null) {
            expect
              .soft(postStatus, 'Backend phải từ chối dữ liệu không hợp lệ bằng mã HTTP 4xx')
              .toBeGreaterThanOrEqual(400);
          }
          expect
            .soft(
              !html5Valid || dialogErrorShown || inlineErrorVisible,
              'Giao diện phải chặn submit hoặc hiển thị thông báo lỗi cho người dùng'
            )
            .toBe(true);
          await expect
            .soft(adminPage.tableRows, 'Số dòng trên bảng UI không được tăng thêm')
            .toHaveCount(beforeCats.body.length, { timeout: STATIC_DOM_TIMEOUT });
          expect
            .soft(afterCats.body, 'CSDL danh mục phải giữ nguyên trạng thái ban đầu (OC-NO)')
            .toEqual(beforeCats.body);
          break;
        }

        case 'delete_referenced_category': {
          await openAdminCategories();
          const targetId = tc.inputs.target_category_id ?? 1;

          const { deleteStatus } = await clickDeleteAndSettle(
            page,
            adminPage,
            testInfo,
            targetId,
            () => dialogs.items.length
          );
          await attachEvidence(page, testInfo, tc.tc_id, 'delete-referenced');

          const afterCats = await api.getCategories();
          const productsAfter = await api.getProducts();
          const orphanedProducts = productsAfter.body.filter((p) => p.category_id === targetId);
          const uiRows = await adminPage.readTableRows();
          recordObservation(testInfo, {
            apiAction: `DELETE=${deleteStatus ?? 'blocked'}`,
            uiRowCount: uiRows.length,
            dbRowCount: afterCats.body.length,
            dialog: dialogs.last()?.message,
            note: `orphanedProductsWithCategoryId${targetId}=${orphanedProducts.length}`,
          });

          if (deleteStatus !== null) {
            expect
              .soft(
                deleteStatus,
                `Không được trả 2xx khi xóa danh mục #${targetId} đang có sản phẩm tham chiếu`
              )
              .toBeGreaterThanOrEqual(400);
          }
          await expect
            .soft(
              adminPage.rowById(targetId),
              `Dòng danh mục #${targetId} đang có sản phẩm không được biến mất khỏi bảng UI`
            )
            .toHaveCount(1, { timeout: STATIC_DOM_TIMEOUT });
          expect
            .soft(afterCats.body, 'Danh sách danh mục trong CSDL phải được bảo toàn nguyên vẹn')
            .toEqual(beforeCats.body);
          break;
        }

        case 'rbac_non_admin_access': {
          const regularUser = await freshUser(tc.tc_id);
          const loginRes = await api.login(regularUser.email, regularUser.password);
          const userJwt = loginRes.body.token ?? '';
          expect.soft(userJwt.length).toBeGreaterThan(0);

          await step(testInfo, 'Open Web Admin (:5174) with role=user JWT token', async () => {
            await adminPage.gotoWithToken(userJwt);
          });

          // Give App.jsx useEffect fetchData() time to reject 401/403 (or erroneously succeed under BUG-009)
          await expect
            .poll(
              async () =>
                (await adminPage.loginHeading.count()) > 0 ||
                (await adminPage.categoryNavItem.count()) > 0,
              { timeout: 5_000, intervals: [50, 100, 200] }
            )
            .toBe(true);

          const navVisibleForUser = (await adminPage.categoryNavItem.count()) > 0;
          if (navVisibleForUser) {
            await adminPage.openCategoryTab();
          }
          await attachEvidence(page, testInfo, tc.tc_id, 'rbac-user-token');

          const sectionVisible = (await adminPage.sectionHeading.count()) > 0;
          recordObservation(testInfo, {
            apiAction: 'mount-with-user-JWT',
            uiRowCount: sectionVisible ? (await adminPage.readTableRows()).length : 0,
            dbRowCount: beforeCats.body.length,
            dialog: dialogs.last()?.message,
            note: `categoryTabAccessibleByRegularUser=${sectionVisible}`,
          });

          await expect
            .soft(
              adminPage.loginHeading,
              'Tài khoản role="user" phải bị đẩy về màn hình Admin Login'
            )
            .toBeVisible({ timeout: STATIC_DOM_TIMEOUT });
          await expect
            .soft(
              adminPage.sectionHeading,
              'Tài khoản role="user" tuyệt đối không được xem giao diện Quản lý Danh mục'
            )
            .toHaveCount(0, { timeout: STATIC_DOM_TIMEOUT });
          break;
        }

        case 'delete_all_check_empty_state': {
          await openAdminCategories();

          for (const seed of A.seed_categories) {
            await clickDeleteAndSettle(
              page,
              adminPage,
              testInfo,
              seed.id,
              () => dialogs.items.length
            );
          }
          await attachEvidence(page, testInfo, tc.tc_id, 'empty-state-0-rows');

          const afterCats = await api.getCategories();
          const graphicsCount = await adminPage.emptyStateGraphics().count();
          const msgCount = await adminPage.emptyStateMessage(EMPTY_STATE_RE).count();
          recordObservation(testInfo, {
            apiAction: 'DELETE-all-3-seed-categories',
            uiRowCount: (await adminPage.readTableRows()).length,
            dbRowCount: afterCats.body.length,
            note: `emptyStateGraphics=${graphicsCount}, emptyStateMsg=${msgCount}`,
          });

          expect.soft(afterCats.body, 'GET /api/categories phải trả mảng rỗng []').toEqual([]);
          await expect.soft(adminPage.tableRows).toHaveCount(0, { timeout: STATIC_DOM_TIMEOUT });
          await expect
            .soft(
              adminPage.emptyStateGraphics(),
              'Khi danh sách trống (0 bản ghi) phải có icon/hình minh họa Empty State (FR-24)'
            )
            .toHaveCount(1, { timeout: STATIC_DOM_TIMEOUT });
          await expect
            .soft(
              adminPage.emptyStateMessage(EMPTY_STATE_RE),
              'Khi danh sách trống phải hiển thị thông báo hướng dẫn thân thiện (FR-24)'
            )
            .toBeVisible({ timeout: STATIC_DOM_TIMEOUT });
          break;
        }
      }
    });
  }
});
