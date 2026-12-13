# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: FR14.spec.ts >> FR14 — Quản lý Danh mục (Category CRUD – Web Admin) >> FR14-EP-TC23 Admin gọi `DELETE /api/categories/1` khi `id=1` đang có sản phẩm tham chiếu (R5, Q5)
- Location: tests\FR14.spec.ts:242:5

# Error details

```
Error: Không được trả 2xx khi xóa danh mục #1 đang có sản phẩm tham chiếu

expect(received).toBeGreaterThanOrEqual(expected)

Expected: >= 400
Received:    200
```

```
Error: Dòng danh mục #1 đang có sản phẩm không được biến mất khỏi bảng UI

expect(locator).toHaveCount(expected) failed

Locator:  getByRole('heading', { name: 'Quản lý Danh mục', exact: true }).locator('..').getByRole('table').locator('tbody tr').filter({ has: locator('td:first-child').filter({ hasText: /^\s*#1\s*$/ }) })
Expected: 1
Received: 0
Timeout:  1000ms

Call log:
  - Dòng danh mục #1 đang có sản phẩm không được biến mất khỏi bảng UI getByRole('heading', { name: 'Quản lý Danh mục', exact: true }).locator('..').getByRole('table').locator('tbody tr').filter({ has: locator('td:first-child').filter({ hasText: /^\s*#1\s*$/ }) }) with timeout 1000ms
  - waiting for getByRole('heading', { name: 'Quản lý Danh mục', exact: true }).locator('..').getByRole('table').locator('tbody tr').filter({ has: locator('td:first-child').filter({ hasText: /^\s*#1\s*$/ }) })
    11 × locator resolved to 0 elements
       - unexpected value "0"

```

```
Error: Danh sách danh mục trong CSDL phải được bảo toàn nguyên vẹn

expect(received).toEqual(expected) // deep equality

- Expected  - 4
+ Received  + 0

@@ -1,11 +1,7 @@
  Array [
    Object {
-     "id": 1,
-     "name": "Điện thoại",
-   },
-   Object {
      "id": 2,
      "name": "Laptop",
    },
    Object {
      "id": 3,
```

# Page snapshot

```yaml
- generic [ref=e3]:
  - generic [ref=e4]:
    - heading "EShop Admin" [level=1] [ref=e5]
    - list [ref=e6]:
      - listitem [ref=e7] [cursor=pointer]: Dashboard
      - listitem [ref=e8] [cursor=pointer]: Danh mục
      - listitem [ref=e9] [cursor=pointer]: Sản phẩm
      - listitem [ref=e10] [cursor=pointer]: Mã Giảm Giá
      - listitem [ref=e11] [cursor=pointer]: Đơn hàng
      - listitem [ref=e12] [cursor=pointer]: Người dùng
      - listitem [ref=e13] [cursor=pointer]: Đăng xuất
  - generic [ref=e15]:
    - heading "Quản lý Danh mục" [level=2] [ref=e16]
    - generic [ref=e17]:
      - textbox "Tên danh mục mới" [ref=e18]
      - button "Thêm mới" [ref=e19] [cursor=pointer]
    - table [ref=e20]:
      - rowgroup [ref=e21]:
        - row [ref=e22]:
          - columnheader "ID" [ref=e23]
          - columnheader "Tên Danh Mục" [ref=e24]
          - columnheader "Hành động" [ref=e25]
      - rowgroup [ref=e26]:
        - row [ref=e27]:
          - cell "#2" [ref=e28]
          - cell "Laptop" [ref=e29]
          - cell [ref=e30]:
            - button "Xóa" [ref=e31] [cursor=pointer]
        - row [ref=e32]:
          - cell "#3" [ref=e33]
          - cell "Phụ kiện" [ref=e34]
          - cell [ref=e35]:
            - button "Xóa" [ref=e36] [cursor=pointer]
```

# Test source

```ts
  442 |             .soft(created?.name, 'Tên danh mục lưu trong CSDL phải khớp nguyên vẹn 100% không cắt cụt')
  443 |             .toBe(newName);
  444 |           expect
  445 |             .soft(uiRows.some((r) => r.name === newName), 'Bảng UI phải hiển thị đúng tên danh mục mới')
  446 |             .toBe(true);
  447 |           break;
  448 |         }
  449 | 
  450 |         case 'add_category_expect_reject': {
  451 |           await openAdminCategories();
  452 |           const badName = tc.inputs.category_name ?? '';
  453 | 
  454 |           const { postStatus } = await submitAddAndSettle(
  455 |             page,
  456 |             adminPage,
  457 |             testInfo,
  458 |             badName,
  459 |             () => dialogs.items.length
  460 |           );
  461 |           await attachEvidence(page, testInfo, tc.tc_id, 'add-rejected');
  462 | 
  463 |           const afterCats = await api.getCategories();
  464 |           const uiRows = await adminPage.readTableRows();
  465 |           const html5Valid = await adminPage.nameInput.evaluate(
  466 |             (el) => (el as HTMLInputElement).validity.valid
  467 |           );
  468 |           const inlineErrorVisible =
  469 |             (await adminPage.sectionContainer.getByText(ERROR_MSG_RE).count()) > 0;
  470 |           const dialogErrorShown =
  471 |             dialogs.items.length > 0 && ERROR_MSG_RE.test(dialogs.last()?.message ?? '');
  472 | 
  473 |           recordObservation(testInfo, {
  474 |             apiAction: `POST=${postStatus ?? 'blocked-by-client'}`,
  475 |             uiRowCount: uiRows.length,
  476 |             dbRowCount: afterCats.body.length,
  477 |             dialog: dialogs.last()?.message,
  478 |             note: `html5Valid=${html5Valid}, inlineErr=${inlineErrorVisible}`,
  479 |           });
  480 | 
  481 |           if (postStatus !== null) {
  482 |             expect
  483 |               .soft(postStatus, 'Backend phải từ chối dữ liệu không hợp lệ bằng mã HTTP 4xx')
  484 |               .toBeGreaterThanOrEqual(400);
  485 |           }
  486 |           expect
  487 |             .soft(
  488 |               !html5Valid || dialogErrorShown || inlineErrorVisible,
  489 |               'Giao diện phải chặn submit hoặc hiển thị thông báo lỗi cho người dùng'
  490 |             )
  491 |             .toBe(true);
  492 |           await expect
  493 |             .soft(adminPage.tableRows, 'Số dòng trên bảng UI không được tăng thêm')
  494 |             .toHaveCount(beforeCats.body.length, { timeout: STATIC_DOM_TIMEOUT });
  495 |           expect
  496 |             .soft(afterCats.body, 'CSDL danh mục phải giữ nguyên trạng thái ban đầu (OC-NO)')
  497 |             .toEqual(beforeCats.body);
  498 |           break;
  499 |         }
  500 | 
  501 |         case 'delete_referenced_category': {
  502 |           await openAdminCategories();
  503 |           const targetId = tc.inputs.target_category_id ?? 1;
  504 | 
  505 |           const { deleteStatus } = await clickDeleteAndSettle(
  506 |             page,
  507 |             adminPage,
  508 |             testInfo,
  509 |             targetId,
  510 |             () => dialogs.items.length
  511 |           );
  512 |           await attachEvidence(page, testInfo, tc.tc_id, 'delete-referenced');
  513 | 
  514 |           const afterCats = await api.getCategories();
  515 |           const productsAfter = await api.getProducts();
  516 |           const orphanedProducts = productsAfter.body.filter((p) => p.category_id === targetId);
  517 |           const uiRows = await adminPage.readTableRows();
  518 |           recordObservation(testInfo, {
  519 |             apiAction: `DELETE=${deleteStatus ?? 'blocked'}`,
  520 |             uiRowCount: uiRows.length,
  521 |             dbRowCount: afterCats.body.length,
  522 |             dialog: dialogs.last()?.message,
  523 |             note: `orphanedProductsWithCategoryId${targetId}=${orphanedProducts.length}`,
  524 |           });
  525 | 
  526 |           if (deleteStatus !== null) {
  527 |             expect
  528 |               .soft(
  529 |                 deleteStatus,
  530 |                 `Không được trả 2xx khi xóa danh mục #${targetId} đang có sản phẩm tham chiếu`
  531 |               )
  532 |               .toBeGreaterThanOrEqual(400);
  533 |           }
  534 |           await expect
  535 |             .soft(
  536 |               adminPage.rowById(targetId),
  537 |               `Dòng danh mục #${targetId} đang có sản phẩm không được biến mất khỏi bảng UI`
  538 |             )
  539 |             .toHaveCount(1, { timeout: STATIC_DOM_TIMEOUT });
  540 |           expect
  541 |             .soft(afterCats.body, 'Danh sách danh mục trong CSDL phải được bảo toàn nguyên vẹn')
> 542 |             .toEqual(beforeCats.body);
      |              ^ Error: Danh sách danh mục trong CSDL phải được bảo toàn nguyên vẹn
  543 |           break;
  544 |         }
  545 | 
  546 |         case 'rbac_non_admin_access': {
  547 |           const regularUser = await freshUser(tc.tc_id);
  548 |           const loginRes = await api.login(regularUser.email, regularUser.password);
  549 |           const userJwt = loginRes.body.token ?? '';
  550 |           expect.soft(userJwt.length).toBeGreaterThan(0);
  551 | 
  552 |           await step(testInfo, 'Open Web Admin (:5174) with role=user JWT token', async () => {
  553 |             await adminPage.gotoWithToken(userJwt);
  554 |           });
  555 | 
  556 |           // Give App.jsx useEffect fetchData() time to reject 401/403 (or erroneously succeed under BUG-009)
  557 |           await expect
  558 |             .poll(
  559 |               async () =>
  560 |                 (await adminPage.loginHeading.count()) > 0 ||
  561 |                 (await adminPage.categoryNavItem.count()) > 0,
  562 |               { timeout: 5_000, intervals: [50, 100, 200] }
  563 |             )
  564 |             .toBe(true);
  565 | 
  566 |           const navVisibleForUser = (await adminPage.categoryNavItem.count()) > 0;
  567 |           if (navVisibleForUser) {
  568 |             await adminPage.openCategoryTab();
  569 |           }
  570 |           await attachEvidence(page, testInfo, tc.tc_id, 'rbac-user-token');
  571 | 
  572 |           const sectionVisible = (await adminPage.sectionHeading.count()) > 0;
  573 |           recordObservation(testInfo, {
  574 |             apiAction: 'mount-with-user-JWT',
  575 |             uiRowCount: sectionVisible ? (await adminPage.readTableRows()).length : 0,
  576 |             dbRowCount: beforeCats.body.length,
  577 |             dialog: dialogs.last()?.message,
  578 |             note: `categoryTabAccessibleByRegularUser=${sectionVisible}`,
  579 |           });
  580 | 
  581 |           await expect
  582 |             .soft(
  583 |               adminPage.loginHeading,
  584 |               'Tài khoản role="user" phải bị đẩy về màn hình Admin Login'
  585 |             )
  586 |             .toBeVisible({ timeout: STATIC_DOM_TIMEOUT });
  587 |           await expect
  588 |             .soft(
  589 |               adminPage.sectionHeading,
  590 |               'Tài khoản role="user" tuyệt đối không được xem giao diện Quản lý Danh mục'
  591 |             )
  592 |             .toHaveCount(0, { timeout: STATIC_DOM_TIMEOUT });
  593 |           break;
  594 |         }
  595 | 
  596 |         case 'delete_all_check_empty_state': {
  597 |           await openAdminCategories();
  598 | 
  599 |           for (const seed of A.seed_categories) {
  600 |             await clickDeleteAndSettle(
  601 |               page,
  602 |               adminPage,
  603 |               testInfo,
  604 |               seed.id,
  605 |               () => dialogs.items.length
  606 |             );
  607 |           }
  608 |           await attachEvidence(page, testInfo, tc.tc_id, 'empty-state-0-rows');
  609 | 
  610 |           const afterCats = await api.getCategories();
  611 |           const graphicsCount = await adminPage.emptyStateGraphics().count();
  612 |           const msgCount = await adminPage.emptyStateMessage(EMPTY_STATE_RE).count();
  613 |           recordObservation(testInfo, {
  614 |             apiAction: 'DELETE-all-3-seed-categories',
  615 |             uiRowCount: (await adminPage.readTableRows()).length,
  616 |             dbRowCount: afterCats.body.length,
  617 |             note: `emptyStateGraphics=${graphicsCount}, emptyStateMsg=${msgCount}`,
  618 |           });
  619 | 
  620 |           expect.soft(afterCats.body, 'GET /api/categories phải trả mảng rỗng []').toEqual([]);
  621 |           await expect.soft(adminPage.tableRows).toHaveCount(0, { timeout: STATIC_DOM_TIMEOUT });
  622 |           await expect
  623 |             .soft(
  624 |               adminPage.emptyStateGraphics(),
  625 |               'Khi danh sách trống (0 bản ghi) phải có icon/hình minh họa Empty State (FR-24)'
  626 |             )
  627 |             .toHaveCount(1, { timeout: STATIC_DOM_TIMEOUT });
  628 |           await expect
  629 |             .soft(
  630 |               adminPage.emptyStateMessage(EMPTY_STATE_RE),
  631 |               'Khi danh sách trống phải hiển thị thông báo hướng dẫn thân thiện (FR-24)'
  632 |             )
  633 |             .toBeVisible({ timeout: STATIC_DOM_TIMEOUT });
  634 |           break;
  635 |         }
  636 |       }
  637 |     });
  638 |   }
  639 | });
  640 | 
```