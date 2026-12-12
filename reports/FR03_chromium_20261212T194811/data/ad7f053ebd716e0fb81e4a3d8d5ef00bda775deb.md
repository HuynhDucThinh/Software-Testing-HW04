# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: FR03.spec.ts >> FR03 — Quên mật khẩu & Đặt lại mật khẩu (2 bước) >> FR03-BV-TC03 Mật khẩu độ dài 8
- Location: tests\FR03.spec.ts:106:5

# Error details

```
Error: POST /api/reset-password phải được gửi cho mật khẩu hợp lệ

expect(received).not.toBeNull()

Received: null
```

```
Error: expect(received).toMatch(expected)

Expected pattern: /Đổi mật khẩu thành công/i
Received string:  "Mật khẩu quá yếu! Phải dài tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và KÝ TỰ ĐẶC BIỆT."
```

```
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /^https?:\/\/[^/]+\/login(?:[?#]|$)/
Received string:  "http://localhost:5173/forgot-password"
Timeout: 1000ms

Call log:
  - Expect "soft toHaveURL" with timeout 1000ms
    11 × locator resolved to <html lang="en">…</html>
       - unexpected value "http://localhost:5173/forgot-password"

```

```yaml
- banner:
  - link "EShop":
    - /url: /
  - navigation:
    - link "Giỏ hàng":
      - /url: /cart
    - link "Đăng nhập":
      - /url: /login
    - link "Đăng ký":
      - /url: /register
- main:
  - heading "Quên Mật Khẩu" [level=2]
  - text: "Mã OTP của bạn là: 2202 Mã OTP (4 số)"
  - textbox [required]: "2202"
  - text: Mật khẩu mới
  - textbox [required]: Abcdef1!
  - button "Đặt lại mật khẩu"
  - button "← Quay lại"
- contentinfo: © 2026 EShop SUT. Dành cho mục đích kiểm thử.
```

```
Error: Đăng nhập bằng mật khẩu mới phải trả 200 (OC-OK)

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 401
```

```
Error: Đăng nhập bằng mật khẩu cũ phải trả 401 (OC-OK)

expect(received).toBe(expected) // Object.is equality

Expected: 401
Received: 200
```

# Test source

```ts
  318 |         }
  319 | 
  320 |         case 'step2_confirm_mismatch': {
  321 |           const { status, apiOtp } = await requestStep1Otp();
  322 |           expect.soft(status).toBe(200);
  323 | 
  324 |           const hasConfirm = (await fp.confirmPasswordInput.count()) > 0;
  325 |           expect.soft(hasConfirm, 'Form Bước 2 phải có ô Xác nhận mật khẩu để nhập giá trị khác nhau').toBe(true);
  326 | 
  327 |           if (hasConfirm) {
  328 |             let resetRes: Response | null = null;
  329 |             page.on('response', (r) => {
  330 |               if (r.request().method() === 'POST' && r.url().includes('/api/reset-password')) {
  331 |                 resetRes = r;
  332 |               }
  333 |             });
  334 |             dialogs.clear();
  335 |             await step(testInfo, 'Submit mismatched confirm password', async () => {
  336 |               await fp.fillStep2AndSubmit(apiOtp, tc.inputs.new_password ?? '', tc.inputs.confirm_password);
  337 |             });
  338 |             await waitForStep2Reaction(page, () => dialogs.items.length, A.route_login);
  339 |           }
  340 | 
  341 |           await attachEvidence(page, testInfo, tc.tc_id, 'confirm-mismatch');
  342 |           await expect.soft(page).toHaveURL(routeRegex(A.route_forgot_password));
  343 |           const oldLogin = await api.login(user.email, user.password);
  344 |           expect.soft(oldLogin.status, 'Mật khẩu cũ phải được bảo toàn (OC-NO)').toBe(200);
  345 |           break;
  346 |         }
  347 | 
  348 |         case 'step2_empty_otp': {
  349 |           const { status } = await requestStep1Otp();
  350 |           expect.soft(status).toBe(200);
  351 | 
  352 |           let resetCalls = 0;
  353 |           page.on('request', (req) => {
  354 |             if (req.method() === 'POST' && req.url().includes('/api/reset-password')) {
  355 |               resetCalls += 1;
  356 |             }
  357 |           });
  358 | 
  359 |           await step(testInfo, 'Submit Step 2 with empty OTP', async () => {
  360 |             await fp.fillStep2AndSubmit('', tc.inputs.new_password ?? '');
  361 |           });
  362 |           await attachEvidence(page, testInfo, tc.tc_id, 'empty-otp');
  363 | 
  364 |           const v = await fp.readValidationState(fp.otpInput);
  365 |           expect.soft(v.valid, 'HTML5 validity.valid của ô OTP phải là false khi để trống').toBe(false);
  366 |           expect.soft(v.valueMissing).toBe(true);
  367 |           expect.soft(resetCalls, 'Không được gửi POST /api/reset-password khi OTP rỗng').toBe(0);
  368 |           await expect.soft(page).toHaveURL(routeRegex(A.route_forgot_password));
  369 |           const oldLogin = await api.login(user.email, user.password);
  370 |           expect.soft(oldLogin.status, 'Mật khẩu cũ vẫn đăng nhập được (OC-NO)').toBe(200);
  371 |           break;
  372 |         }
  373 | 
  374 |         case 'step2_reset_submit': {
  375 |           const { status, apiOtp } = await requestStep1Otp();
  376 |           expect.soft(status).toBe(200);
  377 | 
  378 |           const otpToType =
  379 |             tc.inputs.otp_mode === 'tamper_last_digit'
  380 |               ? tamperLastDigit(apiOtp)
  381 |               : tc.inputs.otp_mode === 'literal'
  382 |                 ? tc.inputs.otp_value ?? ''
  383 |                 : apiOtp;
  384 |           const newPwd = tc.inputs.new_password ?? '';
  385 | 
  386 |           let resetRes: Response | null = null;
  387 |           page.on('response', (r) => {
  388 |             if (r.request().method() === 'POST' && r.url().includes('/api/reset-password')) {
  389 |               resetRes = r;
  390 |             }
  391 |           });
  392 |           dialogs.clear();
  393 | 
  394 |           await step(testInfo, 'Fill Step 2 OTP and new password then submit', async () => {
  395 |             await fp.fillStep2AndSubmit(otpToType, newPwd, tc.inputs.confirm_password);
  396 |           });
  397 |           await step(testInfo, 'Wait for Step 2 reaction', async () => {
  398 |             await waitForStep2Reaction(page, () => dialogs.items.length, A.route_login);
  399 |           });
  400 |           await attachEvidence(page, testInfo, tc.tc_id, 'step2-submit');
  401 |           recordObservation(testInfo, {
  402 |             otp: otpToType,
  403 |             resetCalled: resetRes !== null,
  404 |             dialog: dialogs.last()?.message,
  405 |             finalUrl: page.url(),
  406 |           });
  407 | 
  408 |           const newLogin = await api.login(user.email, newPwd);
  409 |           const oldLogin = await api.login(user.email, user.password);
  410 | 
  411 |           if (tc.inputs.expect_accepted) {
  412 |             expect
  413 |               .soft(resetRes, 'POST /api/reset-password phải được gửi cho mật khẩu hợp lệ')
  414 |               .not.toBeNull();
  415 |             expect.soft(dialogs.last()?.message ?? '').toMatch(SUCCESS_DIALOG_RE);
  416 |             await expect.soft(page).toHaveURL(routeRegex(A.route_login), { timeout: STATIC_DOM_TIMEOUT });
  417 |             expect.soft(newLogin.status, 'Đăng nhập bằng mật khẩu mới phải trả 200 (OC-OK)').toBe(200);
> 418 |             expect.soft(oldLogin.status, 'Đăng nhập bằng mật khẩu cũ phải trả 401 (OC-OK)').toBe(401);
      |                                                                                             ^ Error: Đăng nhập bằng mật khẩu cũ phải trả 401 (OC-OK)
  419 |           } else {
  420 |             if (tc.inputs.otp_mode === 'tamper_last_digit') {
  421 |               // Ensure EP-TC09 genuinely reached backend OTP verification instead of stopping at client password regex
  422 |               expect
  423 |                 .soft(resetRes, 'POST /api/reset-password phải được gửi để kiểm chứng OTP sai ở backend')
  424 |                 .not.toBeNull();
  425 |               const captured = resetRes as Response | null;
  426 |               if (captured) {
  427 |                 expect.soft(captured.status(), 'Backend phải trả 4xx cho OTP sai').toBeGreaterThanOrEqual(400);
  428 |               }
  429 |             }
  430 |             expect.soft(dialogs.last()?.message ?? '').toMatch(ERROR_DIALOG_RE);
  431 |             await expect.soft(page).toHaveURL(routeRegex(A.route_forgot_password));
  432 |             expect.soft(oldLogin.status, 'Mật khẩu cũ vẫn đăng nhập được (OC-NO)').toBe(200);
  433 |             expect.soft(newLogin.status, 'Mật khẩu mới bị từ chối không được đăng nhập được').toBe(401);
  434 |           }
  435 |           break;
  436 |         }
  437 | 
  438 |         case 'step1_uppercase_email_e2e': {
  439 |           const { status, apiOtp } = await requestStep1Otp();
  440 |           await attachEvidence(page, testInfo, tc.tc_id, 'uppercase-email-step1');
  441 | 
  442 |           expect.soft(status, 'Email viết hoa toàn bộ ở Bước 1 phải được chấp nhận (HTTP 200)').toBe(200);
  443 |           if (status === 200) {
  444 |             await expect.soft(fp.otpBanner).toBeVisible();
  445 |           }
  446 | 
  447 |           if (status === 200 && apiOtp) {
  448 |             let resetRes: Response | null = null;
  449 |             page.on('response', (r) => {
  450 |               if (r.request().method() === 'POST' && r.url().includes('/api/reset-password')) {
  451 |                 resetRes = r;
  452 |               }
  453 |             });
  454 |             dialogs.clear();
  455 |             const newPwd = tc.inputs.new_password ?? '';
  456 |             await step(testInfo, 'Complete Step 2 after uppercase email', async () => {
  457 |               await fp.fillStep2AndSubmit(apiOtp, newPwd, tc.inputs.confirm_password);
  458 |             });
  459 |             await waitForStep2Reaction(page, () => dialogs.items.length, A.route_login);
  460 |             const newLogin = await api.login(user.email, newPwd);
  461 |             expect.soft(newLogin.status).toBe(200);
  462 |           }
  463 |           break;
  464 |         }
  465 |       }
  466 |     });
  467 |   }
  468 | });
  469 | 
```