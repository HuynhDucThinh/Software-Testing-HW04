/**
 * Spec Template — HW04 Playwright DDT Skill (v2.1 — updated with FR-03, FR-14, and FR-08 lessons)
 *
 * Rules enforced in v2.1:
 *   1. Replace `TARGET_FEATURE` ('FR03' | 'FR08' | 'FR14') and import real Page Object from `./pages/`.
 *   2. Zero inline test data/keywords; pass unique locator prefixes from `DATA.assumptions` (avoid strict mode violation).
 *   3. Anchor URL checks with `routeRegex()`; use `STATIC_DOM_TIMEOUT` for already-rendered static DOM assertions.
 *   4. Wait for final UI reaction via explicit `waitUntilCondition()` returning `boolean` — NEVER `expect.poll().catch(() => {})`.
 *   5. For SPA navigation (`CartContext` / React in-memory state), never call `page.goto()` mid-flow, and ALWAYS
 *      `waitFor({ state: 'visible' })` on the destination heading BEFORE calling `.count()` / `.isVisible()` (prevents False Pass).
 *   6. Never place `expect()` or `expect.soft()` inside `step()`; always re-read DOM inside `expect.poll()` callbacks.
 *   7. Capture `attachEvidence()` at the exact screen exposing the defect (e.g., tampered input before submit, or stale cart rows
 *      after navigating back via SPA), rather than a generic "Success!" screen that hides the bug symptom.
 *   8. Record `"Quan sát thực tế"` annotation on every TC for transparent HTML Report review.
 */
import type { Response, TestInfo } from '@playwright/test';
// When copied into `tests/<FR>.spec.ts`, change import paths to `'./fixtures/ddt'` and `'./pages/<feature>.page'`.
import {
  attachEvidence,
  escapeRegExp,
  expect,
  loadData,
  step,
  test,
  waitApi,
} from '../../../../tests/fixtures/ddt';
import { FeaturePageObjectTemplate } from './page-object.template';

type TargetFeature = 'FR03' | 'FR08' | 'FR14';
const TARGET_FEATURE: TargetFeature = 'FR03'; // <-- Replace with target feature code
const STATIC_DOM_TIMEOUT = 1_000;

interface FeatureInputs {
  routePath: string;
  inputValue: string;
  captureBeforeSubmit?: boolean;
  verifySpaReturnEmpty?: boolean;
  expectedOutcome: 'accepted' | 'rejected';
  expectedRoute: string;
}

interface FeatureAssumptions {
  rejectionMessageKeyword: string;
  apiEndpointPath: string;
}

function routeRegex(routePath: string): RegExp {
  return new RegExp(`^https?://[^/]+${escapeRegExp(routePath)}(?:[?#]|$)`);
}

/**
 * Explicit bounded condition waiter returning `boolean` (replaces `expect.poll().catch(() => {})`).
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
  obs: { apiStatus?: number | string; uiRows?: number; dialog?: string; finalUrl: string }
): void {
  const parts = [
    `API=${obs.apiStatus ?? 'not-called'}`,
    ...(obs.uiRows !== undefined ? [`UI_rows=${obs.uiRows}`] : []),
    `dialog="${obs.dialog ?? '(none)'}"`,
    `URL=${obs.finalUrl}`,
  ];
  testInfo.annotations.push({
    type: 'Quan sát thực tế',
    description: parts.join(' | '),
  });
}

const DATA = loadData<FeatureInputs, FeatureAssumptions>(TARGET_FEATURE);

test.describe(`${DATA.feature} — ${DATA.feature_name}`, () => {
  for (const tc of DATA.testcases) {
    test(`${tc.tc_id} ${tc.title}`, async ({ page, api, dialogs, freshUser }, testInfo) => {
      testInfo.annotations.push(
        { type: 'Source', description: tc.source },
        { type: 'Technique', description: `${tc.technique} / ${tc.type}` },
        { type: 'UI Oracle', description: tc.ui_oracle }
      );

      const user = await freshUser(tc.tc_id);
      const beforeCategories = await api.getCategories();
      dialogs.clear();

      const featurePage = new FeaturePageObjectTemplate(page);

      // 1. Entry navigation & initial static DOM assertions (outside `step()`)
      await step(testInfo, 'Open initial feature route', async () => {
        await featurePage.goto(tc.inputs.routePath);
        await featurePage.pageHeading.waitFor({ state: 'visible' });
      });
      await expect.soft(featurePage.pageHeading).toBeVisible({ timeout: STATIC_DOM_TIMEOUT });
      await expect
        .soft(featurePage.primaryField)
        .toHaveAttribute('required', '', { timeout: STATIC_DOM_TIMEOUT });

      // 2. Fill input (assertions kept strictly outside `step()`)
      const fieldValue =
        tc.inputs.inputValue === '{fresh_email}' ? user.email : tc.inputs.inputValue;

      await step(testInfo, 'Fill form field', async () => {
        await featurePage.fillPrimaryField(fieldValue);
      });
      await expect.soft(featurePage.primaryField).toHaveValue(fieldValue);

      // Capture evidence BEFORE submit when testing tampered/invalid form state on UI
      if (tc.inputs.captureBeforeSubmit) {
        await attachEvidence(page, testInfo, tc.tc_id, 'form-before-submit');
      }

      // 3. Register API listener BEFORE submit, click, and settle UI reaction via `waitUntilCondition`
      let capturedRes: Response | null = null;
      const onResponse = (r: Response) => {
        if (r.request().method() === 'POST' && r.url().includes(DATA.assumptions.apiEndpointPath)) {
          capturedRes = r;
        }
      };
      page.on('response', onResponse);

      let postStatus: number | null = null;
      try {
        await step(testInfo, 'Submit form', async () => {
          await featurePage.submit();
        });

        await waitUntilCondition(
          () =>
            capturedRes !== null ||
            dialogs.items.length > 0 ||
            routeRegex(tc.inputs.expectedRoute).test(page.url()),
          2_500
        );

        const settledRes = capturedRes as Response | null;
        if (settledRes !== null) {
          postStatus = settledRes.status();
          if (!settledRes.ok()) {
            await waitUntilCondition(() => dialogs.items.length > 0, 1_500);
          }
        }
      } finally {
        page.off('response', onResponse);
      }

      // 4. Optional SPA return transition: MUST wait for destination heading BEFORE calling `.count()`
      let observedRows: number | undefined;
      if (tc.inputs.verifySpaReturnEmpty) {
        await step(testInfo, 'Navigate via SPA link and wait for destination view to render', async () => {
          const refreshPromise = waitApi(page, 'GET', DATA.assumptions.apiEndpointPath);
          await featurePage.openSectionViaSpa();
          await refreshPromise;
        });
        observedRows = await featurePage.listItems.count();
        expect.soft(observedRows).toBe(0);
      }

      // 5. Capture post-settle evidence (if not already captured at defect moment) & record observation
      if (!tc.inputs.captureBeforeSubmit) {
        await attachEvidence(page, testInfo, tc.tc_id, 'after-settle');
      }
      recordObservation(testInfo, {
        apiStatus: postStatus ?? 'blocked-client',
        uiRows: observedRows,
        dialog: dialogs.last()?.message,
        finalUrl: page.url(),
      });

      // 6. Oracle-driven assertions across URL, dialog/text, DOM state, and Backend API state
      await expect
        .soft(page)
        .toHaveURL(routeRegex(tc.inputs.expectedRoute), { timeout: STATIC_DOM_TIMEOUT });

      const afterCategories = await api.getCategories();
      if (tc.inputs.expectedOutcome === 'accepted') {
        expect.soft(postStatus).toBe(200);
        expect.soft(afterCategories.body.length).toBeGreaterThanOrEqual(
          beforeCategories.body.length
        );
      } else {
        if (postStatus !== null) {
          expect.soft(postStatus).toBeGreaterThanOrEqual(400);
        }
        const rejectRegex = new RegExp(
          escapeRegExp(DATA.assumptions.rejectionMessageKeyword),
          'i'
        );
        if (dialogs.items.length > 0) {
          expect.soft(dialogs.last()?.message ?? '').toMatch(rejectRegex);
        } else {
          await expect.soft(featurePage.statusBanner).toContainText(rejectRegex);
        }
        expect.soft(afterCategories.body).toEqual(beforeCategories.body);
      }
    });
  }
});
