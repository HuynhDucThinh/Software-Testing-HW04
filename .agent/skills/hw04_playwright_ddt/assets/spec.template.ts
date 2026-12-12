/**
 * Spec Template — HW04 Playwright DDT Skill (v1)
 *
 * Copy to `tests/<FR>.spec.ts` and customize:
 *   1. Replace `TARGET_FEATURE` ('FR03' | 'FR08' | 'FR14') and `FeatureInputs` / `FeatureAssumptions`.
 *   2. Import the real feature Page Object from `./pages/<feature>.page` (no generic `.first()` locators).
 *   3. Keep all test data & assumption strings in `data/<FR>.json` (zero inline test arrays/keywords).
 *   4. Register `waitApi()` BEFORE clicking submit, and await it INSIDE `step()` so network timeouts
 *      convert cleanly to `Blocked` rather than false SUT failures.
 *   5. Include >= 4 distinct assertion patterns via `expect.soft(...)` driven by the TC oracle.
 */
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

interface FeatureInputs {
  routePath: string;
  inputValue: string;
  expectedOutcome: 'accepted' | 'rejected';
  expectedUrlPattern: string;
}

interface FeatureAssumptions {
  rejectionMessageKeyword: string;
  apiEndpointPath: string;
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

      // 1. Navigate & assert initial UI state / DOM attributes (Assertion Patterns 1 & 3)
      await step(testInfo, 'Open feature route', async () => {
        await featurePage.goto(tc.inputs.routePath);
      });
      await expect.soft(featurePage.pageHeading).toBeVisible();
      await expect.soft(featurePage.primaryField).toHaveAttribute('required', '');

      // 2. Fill input, verify DOM value, register API waiter BEFORE submit, and await response inside step()
      const fieldValue = tc.inputs.inputValue === '{fresh_email}' ? user.email : tc.inputs.inputValue;
      const pendingResponse = waitApi(page, 'POST', DATA.assumptions.apiEndpointPath);

      await step(testInfo, 'Fill form and submit', async () => {
        await featurePage.fillPrimaryField(fieldValue);
        await expect.soft(featurePage.primaryField).toHaveValue(fieldValue);
        await featurePage.submit();
      });

      const response = await step(testInfo, 'Await API response', async () => pendingResponse);

      // 3. Capture post-action screenshot AFTER network/UI settles
      await attachEvidence(page, testInfo, tc.tc_id, 'submit');

      // 4. Oracle-driven assertions across UI URL, dialog/text content, DOM count, and Backend API state
      const urlRegex = new RegExp(escapeRegExp(tc.inputs.expectedUrlPattern));
      await expect.soft(page).toHaveURL(urlRegex);

      const afterCategories = await api.getCategories();
      if (tc.inputs.expectedOutcome === 'accepted') {
        expect.soft(response.ok()).toBe(true);
        expect.soft(dialogs.items.length).toBe(0);
        expect.soft(afterCategories.body.length).toBeGreaterThanOrEqual(beforeCategories.body.length);
      } else {
        expect.soft(response.status()).toBeGreaterThanOrEqual(400);
        const rejectRegex = new RegExp(escapeRegExp(DATA.assumptions.rejectionMessageKeyword), 'i');
        if (dialogs.items.length > 0) {
          expect.soft(dialogs.last()?.message ?? '').toMatch(rejectRegex);
        } else {
          await expect.soft(featurePage.statusBanner).toContainText(rejectRegex);
        }
        // Pattern 4 (API before/after state invariance on rejection):
        expect.soft(afterCategories.body).toEqual(beforeCategories.body);
      }
    });
  }
});
