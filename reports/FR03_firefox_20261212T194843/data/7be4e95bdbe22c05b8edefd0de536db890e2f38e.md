# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: FR03.spec.ts >> FR03 — Quên mật khẩu & Đặt lại mật khẩu (2 bước) >> FR03-EP-TC01 Bước 1 hợp lệ; OTP đúng 6 chữ số
- Location: tests\FR03.spec.ts:106:5

# Error details

```
Error: API resetToken="9941" phải gồm đúng 6 chữ số

expect(received).toMatch(expected)

Expected pattern: /^\d{6}$/
Received string:  "9941"
```

```
Error: UI OTP="9941" phải gồm đúng 6 chữ số

expect(received).toMatch(expected)

Expected pattern: /^\d{6}$/
Received string:  "9941"
```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - link "EShop" [ref=e5] [cursor=pointer]:
      - /url: /
    - navigation [ref=e6]:
      - link "Giỏ hàng" [ref=e7] [cursor=pointer]:
        - /url: /cart
      - link "Đăng nhập" [ref=e8] [cursor=pointer]:
        - /url: /login
      - link "Đăng ký" [ref=e9] [cursor=pointer]:
        - /url: /register
  - main [ref=e10]:
    - generic [ref=e11]:
      - heading "Quên Mật Khẩu" [level=2] [ref=e12]
      - generic [ref=e13]:
        - generic [ref=e14]: "Mã OTP của bạn là: 9941"
        - generic [ref=e15]:
          - generic [ref=e16]: Mã OTP (4 số)
          - textbox [required] [ref=e17]
        - generic [ref=e18]:
          - generic [ref=e19]: Mật khẩu mới
          - textbox [required] [ref=e20]
        - button "Đặt lại mật khẩu" [ref=e21] [cursor=pointer]
        - button "← Quay lại" [ref=e22] [cursor=pointer]
  - contentinfo [ref=e23]: © 2026 EShop SUT. Dành cho mục đích kiểm thử.
```

# Test source

```ts
  58  | const SUCCESS_DIALOG_RE = new RegExp(escapeRegExp(A.success_dialog_keyword), 'i');
  59  | const ERROR_DIALOG_RE = new RegExp(
  60  |   `(?:${A.error_dialog_keywords.map(escapeRegExp).join('|')})`,
  61  |   'i'
  62  | );
  63  | 
  64  | function recordObservation(
  65  |   testInfo: TestInfo,
  66  |   obs: { otp?: string; resetCalled: boolean; dialog?: string; finalUrl: string }
  67  | ): void {
  68  |   testInfo.annotations.push({
  69  |     type: 'Quan sát thực tế',
  70  |     description:
  71  |       `OTP=${obs.otp || '-'} | POST /api/reset-password=` +
  72  |       `${obs.resetCalled ? 'đã gửi' : 'KHÔNG gửi (bị chặn ở client hoặc form không hợp lệ)'} | ` +
  73  |       `alert="${obs.dialog ?? '(không có)'}" | URL=${obs.finalUrl}`,
  74  |   });
  75  | }
  76  | 
  77  | function routeRegex(routePath: string): RegExp {
  78  |   // Neo đầu (host) và cuối (?query/#hash/hết chuỗi) để '/forgot-password?next=/login' không khớp '/login'
  79  |   return new RegExp(`^https?://[^/]+${escapeRegExp(routePath)}(?:[?#]|$)`);
  80  | }
  81  | 
  82  | function tamperLastDigit(otp: string): string {
  83  |   if (!otp) return '999999';
  84  |   const last = otp[otp.length - 1];
  85  |   const next = last === '9' ? '0' : String(Number(last) + 1);
  86  |   return otp.slice(0, -1) + (Number.isNaN(Number(last)) ? '0' : next);
  87  | }
  88  | 
  89  | async function waitForStep2Reaction(
  90  |   page: Page,
  91  |   getDialogCount: () => number,
  92  |   loginRoute: string
  93  | ): Promise<void> {
  94  |   // alert() và navigate('/login') chỉ xảy ra SAU khi request hoàn tất (hoặc ngay khi client chặn),
  95  |   // nên chờ đúng phản ứng UI cuối cùng thay vì dừng ngay khi vừa có response.
  96  |   await expect
  97  |     .poll(() => getDialogCount() > 0 || routeRegex(loginRoute).test(page.url()), {
  98  |       timeout: 6_000,
  99  |       intervals: [50, 100, 200],
  100 |     })
  101 |     .toBe(true);
  102 | }
  103 | 
  104 | test.describe(`${DATA.feature} — ${DATA.feature_name}`, () => {
  105 |   for (const tc of DATA.testcases) {
  106 |     test(`${tc.tc_id} ${tc.title}`, async ({ page, api, dialogs, freshUser }, testInfo) => {
  107 |       testInfo.annotations.push(
  108 |         { type: 'Source', description: `${tc.source} (${tc.hw02_tc_id ?? tc.tc_id})` },
  109 |         { type: 'Technique', description: `${tc.technique} / ${tc.type}` },
  110 |         { type: 'UI Oracle', description: tc.ui_oracle }
  111 |       );
  112 | 
  113 |       const fp = new ForgotPasswordPage(page, A.form_container_heading, A.otp_banner_prefix);
  114 |       const user = await freshUser(tc.tc_id);
  115 |       const emailToType =
  116 |         tc.inputs.email_mode === 'fresh_registered'
  117 |           ? user.email
  118 |           : tc.inputs.email_mode === 'fresh_registered_uppercase'
  119 |             ? user.email.toUpperCase()
  120 |             : tc.inputs.email_value;
  121 | 
  122 |       dialogs.clear();
  123 | 
  124 |       await step(testInfo, 'Open /forgot-password page', async () => {
  125 |         await fp.goto(A.route_forgot_password);
  126 |       });
  127 |       await expect.soft(fp.heading).toBeVisible();
  128 |       await expect.soft(page).toHaveURL(routeRegex(A.route_forgot_password));
  129 | 
  130 |       const requestStep1Otp = async (): Promise<{ status: number; apiOtp: string; uiOtp: string }> => {
  131 |         const pendingForgot = waitApi(page, 'POST', '/api/forgot-password');
  132 |         await step(testInfo, 'Submit Step 1 email to request OTP', async () => {
  133 |           await fp.requestOtp(emailToType);
  134 |         });
  135 |         const res = await step(testInfo, 'Await POST /api/forgot-password', async () => pendingForgot);
  136 |         let apiOtp = '';
  137 |         if (res.ok()) {
  138 |           const body = (await res.json()) as { resetToken?: string };
  139 |           apiOtp = String(body.resetToken ?? '');
  140 |           await expect.soft(fp.otpBanner, 'Banner OTP phải hiện ở Bước 2').toBeVisible();
  141 |         }
  142 |         const uiOtp =
  143 |           res.ok() && (await fp.otpBanner.count()) > 0
  144 |             ? await fp.extractDisplayedOtp(A.otp_banner_prefix)
  145 |             : '';
  146 |         return { status: res.status(), apiOtp, uiOtp };
  147 |       };
  148 | 
  149 |       switch (tc.inputs.flow) {
  150 |         case 'step1_otp_format': {
  151 |           const { status, apiOtp, uiOtp } = await requestStep1Otp();
  152 |           await attachEvidence(page, testInfo, tc.tc_id, 'step1-otp');
  153 | 
  154 |           expect.soft(status, 'POST /api/forgot-password phải trả HTTP 200').toBe(200);
  155 |           await expect.soft(fp.otpBanner).toContainText(A.otp_banner_prefix);
  156 |           await expect.soft(fp.otpInput).toBeVisible();
  157 |           expect.soft(apiOtp, `API resetToken="${apiOtp}" phải gồm đúng 6 chữ số`).toMatch(/^\d{6}$/);
> 158 |           expect.soft(uiOtp, `UI OTP="${uiOtp}" phải gồm đúng 6 chữ số`).toMatch(/^\d{6}$/);
      |                                                                          ^ Error: UI OTP="9941" phải gồm đúng 6 chữ số
  159 |           break;
  160 |         }
  161 | 
  162 |         case 'e2e_full_reset': {
  163 |           await expect
  164 |             .soft(fp.stepIndicator(STEP1_IND_RE), 'Bước 1 phải có Step Indicator Bước 1 / 2')
  165 |             .toBeVisible({ timeout: STATIC_DOM_TIMEOUT });
  166 | 
  167 |           const { status, apiOtp, uiOtp } = await requestStep1Otp();
  168 |           expect.soft(status).toBe(200);
  169 |           expect.soft(apiOtp, `OTP="${apiOtp}" phải đúng 6 chữ số`).toMatch(/^\d{6}$/);
  170 |           expect.soft(uiOtp, `UI OTP="${uiOtp}" phải đúng 6 chữ số`).toMatch(/^\d{6}$/);
  171 |           await expect
  172 |             .soft(fp.stepIndicator(STEP2_IND_RE), 'Bước 2 phải có Step Indicator Bước 2 / 2')
  173 |             .toBeVisible({ timeout: STATIC_DOM_TIMEOUT });
  174 |           await expect
  175 |             .soft(fp.confirmPasswordInput, 'Form Bước 2 phải có ô Xác nhận mật khẩu')
  176 |             .toHaveCount(1, { timeout: STATIC_DOM_TIMEOUT });
  177 | 
  178 |           let resetRes: Response | null = null;
  179 |           page.on('response', (r) => {
  180 |             if (r.request().method() === 'POST' && r.url().includes('/api/reset-password')) {
  181 |               resetRes = r;
  182 |             }
  183 |           });
  184 |           dialogs.clear();
  185 | 
  186 |           const newPwd = tc.inputs.new_password ?? '';
  187 |           await step(testInfo, 'Fill Step 2 and submit new password', async () => {
  188 |             await fp.fillStep2AndSubmit(apiOtp, newPwd, tc.inputs.confirm_password);
  189 |           });
  190 |           await step(testInfo, 'Wait for Step 2 reaction (response/dialog/navigation)', async () => {
  191 |             await waitForStep2Reaction(page, () => dialogs.items.length, A.route_login);
  192 |           });
  193 |           await attachEvidence(page, testInfo, tc.tc_id, 'e2e-reset');
  194 |           recordObservation(testInfo, {
  195 |             otp: apiOtp,
  196 |             resetCalled: resetRes !== null,
  197 |             dialog: dialogs.last()?.message,
  198 |             finalUrl: page.url(),
  199 |           });
  200 | 
  201 |           expect.soft(resetRes, 'POST /api/reset-password phải được gửi khi mật khẩu hợp lệ').not.toBeNull();
  202 |           expect.soft(dialogs.last()?.message ?? '').toMatch(SUCCESS_DIALOG_RE);
  203 |           await expect.soft(page).toHaveURL(routeRegex(A.route_login), { timeout: STATIC_DOM_TIMEOUT });
  204 | 
  205 |           // Backend API State Oracle: OC-OK
  206 |           const newLogin = await api.login(user.email, newPwd);
  207 |           const oldLogin = await api.login(user.email, user.password);
  208 |           expect.soft(newLogin.status, 'Đăng nhập bằng mật khẩu mới phải trả 200').toBe(200);
  209 |           expect.soft(oldLogin.status, 'Đăng nhập bằng mật khẩu cũ phải trả 401').toBe(401);
  210 |           break;
  211 |         }
  212 | 
  213 |         case 'step1_validation': {
  214 |           let forgotCalls = 0;
  215 |           page.on('request', (req) => {
  216 |             if (req.method() === 'POST' && req.url().includes('/api/forgot-password')) {
  217 |               forgotCalls += 1;
  218 |             }
  219 |           });
  220 | 
  221 |           await step(testInfo, 'Submit empty email on Step 1', async () => {
  222 |             await fp.requestOtp(emailToType);
  223 |           });
  224 |           await attachEvidence(page, testInfo, tc.tc_id, 'empty-email');
  225 | 
  226 |           const v = await fp.readValidationState(fp.emailInput);
  227 |           expect.soft(v.valid, 'HTML5 validity.valid phải là false khi Email rỗng').toBe(false);
  228 |           expect.soft(v.valueMissing, 'HTML5 valueMissing phải là true').toBe(true);
  229 |           expect.soft(v.validationMessage.length, 'validationMessage phải khác rỗng').toBeGreaterThan(0);
  230 |           expect.soft(forgotCalls, 'Không được gửi POST /api/forgot-password khi trình duyệt chặn').toBe(0);
  231 |           await expect.soft(fp.otpBanner).toHaveCount(0);
  232 |           await expect.soft(fp.emailInput).toBeVisible();
  233 |           break;
  234 |         }
  235 | 
  236 |         case 'step1_api_reject': {
  237 |           const { status } = await requestStep1Otp();
  238 |           await expect.poll(() => dialogs.items.length, { timeout: 4_000 }).toBeGreaterThan(0);
  239 |           await attachEvidence(page, testInfo, tc.tc_id, 'unregistered-email');
  240 | 
  241 |           expect.soft(status, 'Email chưa đăng ký phải trả 4xx').toBeGreaterThanOrEqual(400);
  242 |           expect.soft(status).toBeLessThan(500);
  243 |           expect.soft(dialogs.last()?.message ?? '').toMatch(ERROR_DIALOG_RE);
  244 |           await expect.soft(fp.otpBanner).toHaveCount(0);
  245 |           await expect.soft(fp.emailInput).toBeVisible();
  246 |           break;
  247 |         }
  248 | 
  249 |         case 'step1_email_type_and_format': {
  250 |           let forgotCalls = 0;
  251 |           page.on('request', (req) => {
  252 |             if (req.method() === 'POST' && req.url().includes('/api/forgot-password')) {
  253 |               forgotCalls += 1;
  254 |             }
  255 |           });
  256 | 
  257 |           await expect
  258 |             .soft(fp.emailInput, 'Ô Email phải dùng type="email"')
```