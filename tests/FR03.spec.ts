import type { Page, Response, TestInfo } from '@playwright/test';
import {
  attachEvidence,
  escapeRegExp,
  expect,
  loadData,
  step,
  test,
  waitApi,
} from './fixtures/ddt';
import { ForgotPasswordPage } from './pages/forgot-password.page';

interface Fr03Inputs {
  flow:
    | 'step1_otp_format'
    | 'e2e_full_reset'
    | 'step1_validation'
    | 'step1_api_reject'
    | 'step1_email_type_and_format'
    | 'ui_step_indicator_and_back_login'
    | 'step2_password_inputs_masking'
    | 'step2_confirm_mismatch'
    | 'step2_reset_submit'
    | 'step2_empty_otp'
    | 'step1_uppercase_email_e2e';
  email_mode: 'fresh_registered' | 'fresh_registered_uppercase' | 'literal';
  email_value: string;
  otp_mode?: 'from_step1' | 'tamper_last_digit' | 'literal';
  otp_value?: string;
  new_password?: string;
  confirm_password?: string;
  expect_html5_block?: boolean;
  expect_accepted?: boolean;
}

interface Fr03Assumptions {
  route_forgot_password: string;
  route_login: string;
  form_container_heading: string;
  step1_indicator_regex: string;
  step2_indicator_regex: string;
  back_to_login_text_regex: string;
  back_to_login_scope_note: string;
  otp_banner_prefix: string;
  success_dialog_keyword: string;
  error_dialog_keywords: string[];
}

// Phần tử tĩnh mà form đã render xong: nếu vắng mặt thì báo sớm, không chờ 5s mặc định
const STATIC_DOM_TIMEOUT = 1_000;

const DATA = loadData<Fr03Inputs, Fr03Assumptions>('FR03');
const A = DATA.assumptions;

const STEP1_IND_RE = new RegExp(A.step1_indicator_regex, 'i');
const STEP2_IND_RE = new RegExp(A.step2_indicator_regex, 'i');
const BACK_LOGIN_RE = new RegExp(A.back_to_login_text_regex, 'i');
const SUCCESS_DIALOG_RE = new RegExp(escapeRegExp(A.success_dialog_keyword), 'i');
const ERROR_DIALOG_RE = new RegExp(
  `(?:${A.error_dialog_keywords.map(escapeRegExp).join('|')})`,
  'i'
);

function recordObservation(
  testInfo: TestInfo,
  obs: { otp?: string; resetCalled: boolean; dialog?: string; finalUrl: string }
): void {
  testInfo.annotations.push({
    type: 'Quan sát thực tế',
    description:
      `OTP=${obs.otp || '-'} | POST /api/reset-password=` +
      `${obs.resetCalled ? 'đã gửi' : 'KHÔNG gửi (bị chặn ở client hoặc form không hợp lệ)'} | ` +
      `alert="${obs.dialog ?? '(không có)'}" | URL=${obs.finalUrl}`,
  });
}

function routeRegex(routePath: string): RegExp {
  // Neo đầu (host) và cuối (?query/#hash/hết chuỗi) để '/forgot-password?next=/login' không khớp '/login'
  return new RegExp(`^https?://[^/]+${escapeRegExp(routePath)}(?:[?#]|$)`);
}

function tamperLastDigit(otp: string): string {
  if (!otp) return '999999';
  const last = otp[otp.length - 1];
  const next = last === '9' ? '0' : String(Number(last) + 1);
  return otp.slice(0, -1) + (Number.isNaN(Number(last)) ? '0' : next);
}

async function waitForStep2Reaction(
  page: Page,
  getDialogCount: () => number,
  loginRoute: string
): Promise<void> {
  // alert() và navigate('/login') chỉ xảy ra SAU khi request hoàn tất (hoặc ngay khi client chặn),
  // nên chờ đúng phản ứng UI cuối cùng thay vì dừng ngay khi vừa có response.
  await expect
    .poll(() => getDialogCount() > 0 || routeRegex(loginRoute).test(page.url()), {
      timeout: 6_000,
      intervals: [50, 100, 200],
    })
    .toBe(true);
}

test.describe(`${DATA.feature} — ${DATA.feature_name}`, () => {
  for (const tc of DATA.testcases) {
    test(`${tc.tc_id} ${tc.title}`, async ({ page, api, dialogs, freshUser }, testInfo) => {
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

      const fp = new ForgotPasswordPage(page, A.form_container_heading, A.otp_banner_prefix);
      const user = await freshUser(tc.tc_id);
      const emailToType =
        tc.inputs.email_mode === 'fresh_registered'
          ? user.email
          : tc.inputs.email_mode === 'fresh_registered_uppercase'
            ? user.email.toUpperCase()
            : tc.inputs.email_value;

      dialogs.clear();

      await step(testInfo, 'Open /forgot-password page', async () => {
        await fp.goto(A.route_forgot_password);
      });
      await expect.soft(fp.heading).toBeVisible();
      await expect.soft(page).toHaveURL(routeRegex(A.route_forgot_password));

      const requestStep1Otp = async (): Promise<{ status: number; apiOtp: string; uiOtp: string }> => {
        const pendingForgot = waitApi(page, 'POST', '/api/forgot-password');
        await step(testInfo, 'Submit Step 1 email to request OTP', async () => {
          await fp.requestOtp(emailToType);
        });
        const res = await step(testInfo, 'Await POST /api/forgot-password', async () => pendingForgot);
        let apiOtp = '';
        if (res.ok()) {
          const body = (await res.json()) as { resetToken?: string };
          apiOtp = String(body.resetToken ?? '');
          await expect.soft(fp.otpBanner, 'Banner OTP phải hiện ở Bước 2').toBeVisible();
        }
        const uiOtp =
          res.ok() && (await fp.otpBanner.count()) > 0
            ? await fp.extractDisplayedOtp(A.otp_banner_prefix)
            : '';
        return { status: res.status(), apiOtp, uiOtp };
      };

      switch (tc.inputs.flow) {
        case 'step1_otp_format': {
          const { status, apiOtp, uiOtp } = await requestStep1Otp();
          await attachEvidence(page, testInfo, tc.tc_id, 'step1-otp');

          expect.soft(status, 'POST /api/forgot-password phải trả HTTP 200').toBe(200);
          await expect.soft(fp.otpBanner).toContainText(A.otp_banner_prefix);
          await expect.soft(fp.otpInput).toBeVisible();
          expect.soft(apiOtp, `API resetToken="${apiOtp}" phải gồm đúng 6 chữ số`).toMatch(/^\d{6}$/);
          expect.soft(uiOtp, `UI OTP="${uiOtp}" phải gồm đúng 6 chữ số`).toMatch(/^\d{6}$/);
          break;
        }

        case 'e2e_full_reset': {
          await expect
            .soft(fp.stepIndicator(STEP1_IND_RE), 'Bước 1 phải có Step Indicator Bước 1 / 2')
            .toBeVisible({ timeout: STATIC_DOM_TIMEOUT });

          const { status, apiOtp, uiOtp } = await requestStep1Otp();
          expect.soft(status).toBe(200);
          expect.soft(apiOtp, `OTP="${apiOtp}" phải đúng 6 chữ số`).toMatch(/^\d{6}$/);
          expect.soft(uiOtp, `UI OTP="${uiOtp}" phải đúng 6 chữ số`).toMatch(/^\d{6}$/);
          await expect
            .soft(fp.stepIndicator(STEP2_IND_RE), 'Bước 2 phải có Step Indicator Bước 2 / 2')
            .toBeVisible({ timeout: STATIC_DOM_TIMEOUT });
          await expect
            .soft(fp.confirmPasswordInput, 'Form Bước 2 phải có ô Xác nhận mật khẩu')
            .toHaveCount(1, { timeout: STATIC_DOM_TIMEOUT });

          let resetRes: Response | null = null;
          page.on('response', (r) => {
            if (r.request().method() === 'POST' && r.url().includes('/api/reset-password')) {
              resetRes = r;
            }
          });
          dialogs.clear();

          const newPwd = tc.inputs.new_password ?? '';
          await step(testInfo, 'Fill Step 2 and submit new password', async () => {
            await fp.fillStep2AndSubmit(apiOtp, newPwd, tc.inputs.confirm_password);
          });
          await step(testInfo, 'Wait for Step 2 reaction (response/dialog/navigation)', async () => {
            await waitForStep2Reaction(page, () => dialogs.items.length, A.route_login);
          });
          await attachEvidence(page, testInfo, tc.tc_id, 'e2e-reset');
          recordObservation(testInfo, {
            otp: apiOtp,
            resetCalled: resetRes !== null,
            dialog: dialogs.last()?.message,
            finalUrl: page.url(),
          });

          expect.soft(resetRes, 'POST /api/reset-password phải được gửi khi mật khẩu hợp lệ').not.toBeNull();
          expect.soft(dialogs.last()?.message ?? '').toMatch(SUCCESS_DIALOG_RE);
          await expect.soft(page).toHaveURL(routeRegex(A.route_login), { timeout: STATIC_DOM_TIMEOUT });

          // Backend API State Oracle: OC-OK
          const newLogin = await api.login(user.email, newPwd);
          const oldLogin = await api.login(user.email, user.password);
          expect.soft(newLogin.status, 'Đăng nhập bằng mật khẩu mới phải trả 200').toBe(200);
          expect.soft(oldLogin.status, 'Đăng nhập bằng mật khẩu cũ phải trả 401').toBe(401);
          break;
        }

        case 'step1_validation': {
          let forgotCalls = 0;
          page.on('request', (req) => {
            if (req.method() === 'POST' && req.url().includes('/api/forgot-password')) {
              forgotCalls += 1;
            }
          });

          await step(testInfo, 'Submit empty email on Step 1', async () => {
            await fp.requestOtp(emailToType);
          });
          await attachEvidence(page, testInfo, tc.tc_id, 'empty-email');

          const v = await fp.readValidationState(fp.emailInput);
          expect.soft(v.valid, 'HTML5 validity.valid phải là false khi Email rỗng').toBe(false);
          expect.soft(v.valueMissing, 'HTML5 valueMissing phải là true').toBe(true);
          expect.soft(v.validationMessage.length, 'validationMessage phải khác rỗng').toBeGreaterThan(0);
          expect.soft(forgotCalls, 'Không được gửi POST /api/forgot-password khi trình duyệt chặn').toBe(0);
          await expect.soft(fp.otpBanner).toHaveCount(0);
          await expect.soft(fp.emailInput).toBeVisible();
          break;
        }

        case 'step1_api_reject': {
          const { status } = await requestStep1Otp();
          await expect.poll(() => dialogs.items.length, { timeout: 4_000 }).toBeGreaterThan(0);
          await attachEvidence(page, testInfo, tc.tc_id, 'unregistered-email');

          expect.soft(status, 'Email chưa đăng ký phải trả 4xx').toBeGreaterThanOrEqual(400);
          expect.soft(status).toBeLessThan(500);
          expect.soft(dialogs.last()?.message ?? '').toMatch(ERROR_DIALOG_RE);
          await expect.soft(fp.otpBanner).toHaveCount(0);
          await expect.soft(fp.emailInput).toBeVisible();
          break;
        }

        case 'step1_email_type_and_format': {
          let forgotCalls = 0;
          page.on('request', (req) => {
            if (req.method() === 'POST' && req.url().includes('/api/forgot-password')) {
              forgotCalls += 1;
            }
          });

          await expect
            .soft(fp.emailInput, 'Ô Email phải dùng type="email"')
            .toHaveAttribute('type', 'email', { timeout: STATIC_DOM_TIMEOUT });
          await step(testInfo, 'Fill malformed email and click submit', async () => {
            await fp.emailInput.fill(emailToType);
            await expect.soft(fp.emailInput).toHaveValue(emailToType);
            await fp.getOtpButton.click();
          });

          await expect
            .poll(
              async () => {
                const s = await fp.readValidationState(fp.emailInput);
                return !s.valid || forgotCalls > 0 || dialogs.items.length > 0;
              },
              { timeout: 4_000 }
            )
            .toBe(true);
          const v = await fp.readValidationState(fp.emailInput);
          await attachEvidence(page, testInfo, tc.tc_id, 'malformed-email');

          expect.soft(v.valid, 'HTML5 validation phải từ chối email thiếu @').toBe(false);
          expect.soft(forgotCalls, 'Trình duyệt phải chặn không gửi POST /api/forgot-password').toBe(0);
          break;
        }

        case 'ui_step_indicator_and_back_login': {
          await attachEvidence(page, testInfo, tc.tc_id, 'step1-ui');
          await expect
            .soft(fp.stepIndicator(STEP1_IND_RE), 'Bước 1 phải hiển thị chỉ báo Bước 1 / 2')
            .toHaveCount(1, { timeout: STATIC_DOM_TIMEOUT });
          await expect
            .soft(
              fp.backToLoginControl(BACK_LOGIN_RE),
              'Trong khung form phải có nút/link Quay lại đăng nhập'
            )
            .toHaveCount(1, { timeout: STATIC_DOM_TIMEOUT });

          const { status } = await requestStep1Otp();
          expect.soft(status).toBe(200);
          await attachEvidence(page, testInfo, tc.tc_id, 'step2-ui');
          await expect
            .soft(fp.stepIndicator(STEP2_IND_RE), 'Bước 2 phải hiển thị chỉ báo Bước 2 / 2')
            .toHaveCount(1, { timeout: STATIC_DOM_TIMEOUT });
          break;
        }

        case 'step2_password_inputs_masking': {
          const { status } = await requestStep1Otp();
          expect.soft(status).toBe(200);
          await attachEvidence(page, testInfo, tc.tc_id, 'step2-password-types');

          await expect.soft(fp.newPasswordInput).toBeVisible();
          await expect.soft(fp.newPasswordInput).toHaveAttribute('type', 'password');
          await expect
            .soft(fp.confirmPasswordInput, 'Bước 2 phải có ô Xác nhận mật khẩu')
            .toHaveCount(1, { timeout: STATIC_DOM_TIMEOUT });
          if ((await fp.confirmPasswordInput.count()) > 0) {
            await expect.soft(fp.confirmPasswordInput).toHaveAttribute('type', 'password');
          }
          break;
        }

        case 'step2_confirm_mismatch': {
          const { status, apiOtp } = await requestStep1Otp();
          expect.soft(status).toBe(200);

          const hasConfirm = (await fp.confirmPasswordInput.count()) > 0;
          expect.soft(hasConfirm, 'Form Bước 2 phải có ô Xác nhận mật khẩu để nhập giá trị khác nhau').toBe(true);

          if (hasConfirm) {
            let resetRes: Response | null = null;
            page.on('response', (r) => {
              if (r.request().method() === 'POST' && r.url().includes('/api/reset-password')) {
                resetRes = r;
              }
            });
            dialogs.clear();
            await step(testInfo, 'Submit mismatched confirm password', async () => {
              await fp.fillStep2AndSubmit(apiOtp, tc.inputs.new_password ?? '', tc.inputs.confirm_password);
            });
            await waitForStep2Reaction(page, () => dialogs.items.length, A.route_login);
          }

          await attachEvidence(page, testInfo, tc.tc_id, 'confirm-mismatch');
          await expect.soft(page).toHaveURL(routeRegex(A.route_forgot_password));
          const oldLogin = await api.login(user.email, user.password);
          expect.soft(oldLogin.status, 'Mật khẩu cũ phải được bảo toàn (OC-NO)').toBe(200);
          break;
        }

        case 'step2_empty_otp': {
          const { status } = await requestStep1Otp();
          expect.soft(status).toBe(200);

          let resetCalls = 0;
          page.on('request', (req) => {
            if (req.method() === 'POST' && req.url().includes('/api/reset-password')) {
              resetCalls += 1;
            }
          });

          await step(testInfo, 'Submit Step 2 with empty OTP', async () => {
            await fp.fillStep2AndSubmit('', tc.inputs.new_password ?? '');
          });
          await attachEvidence(page, testInfo, tc.tc_id, 'empty-otp');

          const v = await fp.readValidationState(fp.otpInput);
          expect.soft(v.valid, 'HTML5 validity.valid của ô OTP phải là false khi để trống').toBe(false);
          expect.soft(v.valueMissing).toBe(true);
          expect.soft(resetCalls, 'Không được gửi POST /api/reset-password khi OTP rỗng').toBe(0);
          await expect.soft(page).toHaveURL(routeRegex(A.route_forgot_password));
          const oldLogin = await api.login(user.email, user.password);
          expect.soft(oldLogin.status, 'Mật khẩu cũ vẫn đăng nhập được (OC-NO)').toBe(200);
          break;
        }

        case 'step2_reset_submit': {
          const { status, apiOtp } = await requestStep1Otp();
          expect.soft(status).toBe(200);

          const otpToType =
            tc.inputs.otp_mode === 'tamper_last_digit'
              ? tamperLastDigit(apiOtp)
              : tc.inputs.otp_mode === 'literal'
                ? tc.inputs.otp_value ?? ''
                : apiOtp;
          const newPwd = tc.inputs.new_password ?? '';

          let resetRes: Response | null = null;
          page.on('response', (r) => {
            if (r.request().method() === 'POST' && r.url().includes('/api/reset-password')) {
              resetRes = r;
            }
          });
          dialogs.clear();

          await step(testInfo, 'Fill Step 2 OTP and new password then submit', async () => {
            await fp.fillStep2AndSubmit(otpToType, newPwd, tc.inputs.confirm_password);
          });
          await step(testInfo, 'Wait for Step 2 reaction', async () => {
            await waitForStep2Reaction(page, () => dialogs.items.length, A.route_login);
          });
          await attachEvidence(page, testInfo, tc.tc_id, 'step2-submit');
          recordObservation(testInfo, {
            otp: otpToType,
            resetCalled: resetRes !== null,
            dialog: dialogs.last()?.message,
            finalUrl: page.url(),
          });

          const newLogin = await api.login(user.email, newPwd);
          const oldLogin = await api.login(user.email, user.password);

          if (tc.inputs.expect_accepted) {
            expect
              .soft(resetRes, 'POST /api/reset-password phải được gửi cho mật khẩu hợp lệ')
              .not.toBeNull();
            expect.soft(dialogs.last()?.message ?? '').toMatch(SUCCESS_DIALOG_RE);
            await expect.soft(page).toHaveURL(routeRegex(A.route_login), { timeout: STATIC_DOM_TIMEOUT });
            expect.soft(newLogin.status, 'Đăng nhập bằng mật khẩu mới phải trả 200 (OC-OK)').toBe(200);
            expect.soft(oldLogin.status, 'Đăng nhập bằng mật khẩu cũ phải trả 401 (OC-OK)').toBe(401);
          } else {
            if (tc.inputs.otp_mode === 'tamper_last_digit' || tc.inputs.otp_mode === 'literal') {
              // Ensure OTP-negative cases genuinely reached backend OTP verification instead of stopping at client password regex
              expect
                .soft(resetRes, 'POST /api/reset-password phải được gửi để kiểm chứng OTP sai ở backend')
                .not.toBeNull();
              const captured = resetRes as Response | null;
              if (captured) {
                expect.soft(captured.status(), 'Backend phải trả 4xx cho OTP sai').toBeGreaterThanOrEqual(400);
              }
            }
            expect.soft(dialogs.last()?.message ?? '').toMatch(ERROR_DIALOG_RE);
            await expect.soft(page).toHaveURL(routeRegex(A.route_forgot_password));
            expect.soft(oldLogin.status, 'Mật khẩu cũ vẫn đăng nhập được (OC-NO)').toBe(200);
            expect.soft(newLogin.status, 'Mật khẩu mới bị từ chối không được đăng nhập được').toBe(401);
          }
          break;
        }

        case 'step1_uppercase_email_e2e': {
          const { status, apiOtp } = await requestStep1Otp();
          await attachEvidence(page, testInfo, tc.tc_id, 'uppercase-email-step1');

          expect.soft(status, 'Email viết hoa toàn bộ ở Bước 1 phải được chấp nhận (HTTP 200)').toBe(200);
          if (status === 200) {
            await expect.soft(fp.otpBanner).toBeVisible();
          }

          if (status === 200 && apiOtp) {
            let resetRes: Response | null = null;
            page.on('response', (r) => {
              if (r.request().method() === 'POST' && r.url().includes('/api/reset-password')) {
                resetRes = r;
              }
            });
            dialogs.clear();
            const newPwd = tc.inputs.new_password ?? '';
            await step(testInfo, 'Complete Step 2 after uppercase email', async () => {
              await fp.fillStep2AndSubmit(apiOtp, newPwd, tc.inputs.confirm_password);
            });
            await waitForStep2Reaction(page, () => dialogs.items.length, A.route_login);
            const newLogin = await api.login(user.email, newPwd);
            expect.soft(newLogin.status).toBe(200);
          }
          break;
        }
      }
    });
  }
});
