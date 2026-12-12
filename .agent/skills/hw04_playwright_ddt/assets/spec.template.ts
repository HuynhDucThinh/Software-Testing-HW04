/**
 * Spec Template — HW04 Playwright DDT Skill (v2 — updated with FR-03 pilot lessons)
 *
 * Rules enforced in v2:
 *   1. Replace `TARGET_FEATURE` ('FR03' | 'FR08' | 'FR14') and import real Page Object from `./pages/`.
 *   2. Zero inline test data/keywords; pass unique locator prefixes from `DATA.assumptions` (avoid strict mode violation).
 *   3. Anchor URL checks with `routeRegex()`; use `STATIC_DOM_TIMEOUT` for already-rendered static DOM assertions.
 *   4. Wait for final UI reaction (dialog/navigation/DOM change) rather than exiting on raw network response arrival.
 *   5. Never put hard `expect()` inside `step()`; always re-read DOM inside `expect.poll()` callbacks.
 *   6. Record `"Quan sát thực tế"` annotation on every TC for transparent HTML Report review.
 */
import type { TestInfo } from '@playwright/test';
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

function recordObservation(
  testInfo: TestInfo,
  obs: { apiStatus?: number | string; dialog?: string; finalUrl: string }
): void {
  testInfo.annotations.push({
    type: 'Quan sát thực tế',
    description: `API=${obs.apiStatus ?? 'not-called'} | dialog="${obs.dialog ?? '(none)'}" | URL=${obs.finalUrl}`,
  });
}

const DATA = loadData<FeatureInputs, FeatureAssumptions>(TARGET_FEATURE);

test.describe(`${DATA.feature} — ${DATA.feature_name}`, () => {
  for (const tc of DATA.testcases) {
    test(`${tc.tc_id} ${tc.title}`, async ({ page, api, dialogs, freshUser }, testInfo) => {
      testInfo.annotations.push(
        { type: 'Source', description: tc.source },
        { type: 'UI Oracle', description: tc.ui_oracle }
      );

      const user = await freshUser(tc.tc_id);
      const beforeCategories = await api.getCategories();
      dialogs.clear();

      const featurePage = new FeaturePageObjectTemplate(page);

      // 1. Navigate & assert initial UI state / static DOM attributes (Patterns 1 & 3)
      await step(testInfo, 'Open feature route', async () => {
        await featurePage.goto(tc.inputs.routePath);
      });
      await expect.soft(featurePage.pageHeading).toBeVisible();
      await expect
        .soft(featurePage.primaryField)
        .toHaveAttribute('required', '', { timeout: STATIC_DOM_TIMEOUT });

      // 2. Register API waiter BEFORE submit, fill & click, then wait for final UI reaction
      const fieldValue = tc.inputs.inputValue === '{fresh_email}' ? user.email : tc.inputs.inputValue;
      const pendingResponse = waitApi(page, 'POST', DATA.assumptions.apiEndpointPath);

      await step(testInfo, 'Fill form and submit', async () => {
        await featurePage.fillPrimaryField(fieldValue);
        await expect.soft(featurePage.primaryField).toHaveValue(fieldValue);
        await featurePage.submit();
      });

      const response = await step(testInfo, 'Await API response', async () => pendingResponse);
      await expect
        .poll(
          () => dialogs.items.length > 0 || routeRegex(tc.inputs.expectedRoute).test(page.url()),
          { timeout: 6_000, intervals: [50, 100, 200] }
        )
        .toBe(true);

      // 3. Post-action evidence screenshot & factual observation annotation
      await attachEvidence(page, testInfo, tc.tc_id, 'submit');
      recordObservation(testInfo, {
        apiStatus: response.status(),
        dialog: dialogs.last()?.message,
        finalUrl: page.url(),
      });

      // 4. Oracle-driven assertions across URL, dialog/text, DOM count, and Backend API state
      await expect
        .soft(page)
        .toHaveURL(routeRegex(tc.inputs.expectedRoute), { timeout: STATIC_DOM_TIMEOUT });

      const afterCategories = await api.getCategories();
      if (tc.inputs.expectedOutcome === 'accepted') {
        expect.soft(response.ok()).toBe(true);
        expect.soft(afterCategories.body.length).toBeGreaterThanOrEqual(beforeCategories.body.length);
      } else {
        expect.soft(response.status()).toBeGreaterThanOrEqual(400);
        const rejectRegex = new RegExp(escapeRegExp(DATA.assumptions.rejectionMessageKeyword), 'i');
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
