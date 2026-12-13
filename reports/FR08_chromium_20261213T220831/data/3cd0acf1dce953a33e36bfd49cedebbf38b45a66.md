# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: FR08.spec.ts >> FR08 — Thanh toán (Checkout – Web User) >> FR08-EP-TC06 Giỏ hàng rỗng (0 sản phẩm) mở /checkout bấm thanh toán phải bị từ chối, không tạo đơn rỗng
- Location: tests\FR08.spec.ts:288:5

# Error details

```
Error: POST /api/checkout với giỏ hàng rỗng (0 sản phẩm) phải bị từ chối HTTP 4xx (khuyến nghị 400 theo Q3)

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

```
Error: Giỏ hàng rỗng không được phép hiển thị màn hình Thanh toán thành công!

expect(locator).toHaveCount(expected) failed

Locator:  getByRole('heading', { name: 'Thanh toán thành công!', exact: true })
Expected: 0
Received: 1
Timeout:  1000ms

Call log:
  - Giỏ hàng rỗng không được phép hiển thị màn hình Thanh toán thành công! getByRole('heading', { name: 'Thanh toán thành công!', exact: true }) with timeout 1000ms
  - waiting for getByRole('heading', { name: 'Thanh toán thành công!', exact: true })
    11 × locator resolved to 1 element
       - unexpected value "1"

```

```
Error: Không được tạo đơn hàng rỗng trong CSDL (OC-NO)

expect(received).toBe(expected) // Object.is equality

Expected: 0
Received: 1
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
      - generic [ref=e8]:
        - link "Chào, HW04 User tc" [ref=e9] [cursor=pointer]:
          - /url: /profile
        - button "Thoát" [ref=e10] [cursor=pointer]
  - main [ref=e11]:
    - generic [ref=e12]:
      - heading "Thanh toán thành công!" [level=2] [ref=e13]
      - paragraph [ref=e14]: Cảm ơn bạn đã mua sắm tại EShop.
      - button "Quay lại trang chủ" [ref=e15] [cursor=pointer]
  - contentinfo [ref=e16]: © 2026 EShop SUT. Dành cho mục đích kiểm thử.
```

# Test source

```ts
  647 |           const { postStatus } = await submitCheckoutAndSettle(page, shop, dialogs, testInfo);
  648 |           expect
  649 |             .soft(postStatus, 'POST /api/checkout thiếu Authorization phải bị chặn HTTP 401')
  650 |             .toBe(401);
  651 |           await expect
  652 |             .soft(shop.successHeading, 'Không được hiển thị màn hình Thanh toán thành công!')
  653 |             .toHaveCount(0, { timeout: STATIC_DOM_TIMEOUT });
  654 |           expect
  655 |             .soft(
  656 |               dialogs.messages().some((m) => m.includes(A.checkout_error_alert_prefix)),
  657 |               'Giao diện phải bật thông báo lỗi khi thanh toán không có token'
  658 |             )
  659 |             .toBe(true);
  660 | 
  661 |           const afterOrders = (await api.getMyOrders(token)).body;
  662 |           expect
  663 |             .soft(afterOrders.length, 'Không được tạo đơn hàng mới trong CSDL (OC-NO)')
  664 |             .toBe(beforeOrders.length);
  665 | 
  666 |           recordObservation(testInfo, {
  667 |             apiStatus: String(postStatus),
  668 |             ordersBefore: beforeOrders.length,
  669 |             ordersAfter: afterOrders.length,
  670 |             dialog: dialogs.last()?.message,
  671 |             finalUrl: page.url(),
  672 |           });
  673 |           await attachEvidence(page, testInfo, tc.tc_id, 'rejected-401-after-logout');
  674 |           break;
  675 |         }
  676 | 
  677 |         case 'unauthenticated_direct_checkout': {
  678 |           await step(testInfo, 'Navigate directly to /checkout without authentication token', async () => {
  679 |             await page.goto(A.route_checkout);
  680 |           });
  681 | 
  682 |           await expect
  683 |             .soft(
  684 |               page,
  685 |               'Khách chưa đăng nhập mở thẳng /checkout phải được chuyển hướng về /login (FR-08 dòng 104)'
  686 |             )
  687 |             .toHaveURL(routeRegex(A.route_login), { timeout: STATIC_DOM_TIMEOUT });
  688 |           await expect
  689 |             .soft(
  690 |               shop.confirmCheckoutButton,
  691 |               'Không được hiển thị nút Xác Nhận Thanh Toán cho khách chưa đăng nhập'
  692 |             )
  693 |             .toHaveCount(0, { timeout: STATIC_DOM_TIMEOUT });
  694 | 
  695 |           recordObservation(testInfo, {
  696 |             apiStatus: 'none',
  697 |             finalUrl: page.url(),
  698 |             note: `confirm_button_visible=${await shop.confirmCheckoutButton.isVisible()}`,
  699 |           });
  700 |           await attachEvidence(page, testInfo, tc.tc_id, 'unauthenticated-checkout-exposed');
  701 |           break;
  702 |         }
  703 | 
  704 |         case 'empty_cart_checkout': {
  705 |           const user = await step(testInfo, 'Register & login fresh user', async () => freshUser());
  706 |           const token = (await api.login(user.email, user.password)).body.token ?? '';
  707 |           const beforeOrders = (await api.getMyOrders(token)).body;
  708 | 
  709 |           await step(testInfo, 'Open /checkout directly with authenticated user and empty cart (0 items)', async () => {
  710 |             const mePromise = waitApi(page, 'GET', '/api/users/me');
  711 |             await shop.gotoWithToken(token, A.route_checkout);
  712 |             await mePromise;
  713 |             await shop.navbarLogoutButton.waitFor({ state: 'visible' });
  714 |           });
  715 | 
  716 |           const listedCount = await shop.productListItems.count();
  717 |           expect.soft(listedCount, 'Giỏ hàng ban đầu phải có 0 sản phẩm').toBe(0);
  718 | 
  719 |           // Capture /checkout form while cart has 0 items yet Confirm button is enabled
  720 |           await attachEvidence(page, testInfo, tc.tc_id, 'empty-cart-form-before-submit');
  721 | 
  722 |           const btnCount = await shop.confirmCheckoutButton.count();
  723 |           let postStatus: number | null = null;
  724 |           if (btnCount > 0 && (await shop.confirmCheckoutButton.isEnabled())) {
  725 |             const settled = await submitCheckoutAndSettle(page, shop, dialogs, testInfo);
  726 |             postStatus = settled.postStatus;
  727 |           }
  728 | 
  729 |           if (postStatus !== null) {
  730 |             expect
  731 |               .soft(
  732 |                 postStatus >= 400 && postStatus < 500,
  733 |                 'POST /api/checkout với giỏ hàng rỗng (0 sản phẩm) phải bị từ chối HTTP 4xx (khuyến nghị 400 theo Q3)'
  734 |               )
  735 |               .toBe(true);
  736 |           }
  737 |           await expect
  738 |             .soft(
  739 |               shop.successHeading,
  740 |               'Giỏ hàng rỗng không được phép hiển thị màn hình Thanh toán thành công!'
  741 |             )
  742 |             .toHaveCount(0, { timeout: STATIC_DOM_TIMEOUT });
  743 | 
  744 |           const afterOrders = (await api.getMyOrders(token)).body;
  745 |           expect
  746 |             .soft(afterOrders.length, 'Không được tạo đơn hàng rỗng trong CSDL (OC-NO)')
> 747 |             .toBe(beforeOrders.length);
      |              ^ Error: Không được tạo đơn hàng rỗng trong CSDL (OC-NO)
  748 | 
  749 |           recordObservation(testInfo, {
  750 |             apiStatus: String(postStatus),
  751 |             ordersBefore: beforeOrders.length,
  752 |             ordersAfter: afterOrders.length,
  753 |             latestOrderTotal: afterOrders[0]?.total_amount ?? 'none',
  754 |             cartStateAfter: '0_items',
  755 |             dialog: dialogs.last()?.message,
  756 |             finalUrl: page.url(),
  757 |           });
  758 |           break;
  759 |         }
  760 | 
  761 |         case 'tamper_total_amount_ui': {
  762 |           const user = await step(testInfo, 'Register & login fresh user', async () => freshUser());
  763 |           const token = (await api.login(user.email, user.password)).body.token ?? '';
  764 |           const beforeOrders = (await api.getMyOrders(token)).body;
  765 |           const realCartTotal = sumProductsTotal(productIds);
  766 |           const tamperedValue = String(tc.inputs.tampered_total ?? 1);
  767 | 
  768 |           await openHomeAddCartAndNavigateToCheckout(page, shop, testInfo, token, productIds);
  769 |           await expect.soft(page).toHaveURL(routeRegex(A.route_checkout));
  770 | 
  771 |           const hasEditableInput = (await shop.editableTotalInput.count()) > 0;
  772 |           if (hasEditableInput) {
  773 |             await step(testInfo, `Tamper editable total input to ${tamperedValue}`, async () => {
  774 |               await shop.editableTotalInput.fill(tamperedValue);
  775 |             });
  776 |             await expect.soft(shop.editableTotalInput).toHaveValue(tamperedValue);
  777 |           }
  778 | 
  779 |           // Capture tampered price visible directly on /checkout form before submitting
  780 |           await attachEvidence(
  781 |             page,
  782 |             testInfo,
  783 |             tc.tc_id,
  784 |             `tampered-total-${tamperedValue}-before-submit`
  785 |           );
  786 | 
  787 |           const { postStatus } = await submitCheckoutAndSettle(page, shop, dialogs, testInfo);
  788 |           const afterOrders = (await api.getMyOrders(token)).body;
  789 | 
  790 |           // OC-TOTAL: Either rejected (4xx and 0 new orders) OR accepted (2xx and order saved with realCartTotal)
  791 |           if (postStatus !== null && postStatus >= 400 && postStatus < 500) {
  792 |             expect
  793 |               .soft(afterOrders.length, 'Khi từ chối 4xx thì không được tạo đơn mới (OC-NO)')
  794 |               .toBe(beforeOrders.length);
  795 |           } else {
  796 |             expect
  797 |               .soft(afterOrders.length, 'Khi thanh toán 2xx thì có 1 đơn hàng mới')
  798 |               .toBe(beforeOrders.length + 1);
  799 |             expect
  800 |               .soft(
  801 |                 afterOrders[0]?.total_amount,
  802 |                 'Backend bắt buộc phải tự tính lại đúng tổng tiền thực của giỏ hàng, tuyệt đối không lưu số tiền gian lận từ client (FR-08 dòng 107, Q2)'
  803 |               )
  804 |               .toBe(realCartTotal);
  805 |           }
  806 | 
  807 |           recordObservation(testInfo, {
  808 |             apiStatus: String(postStatus),
  809 |             ordersBefore: beforeOrders.length,
  810 |             ordersAfter: afterOrders.length,
  811 |             latestOrderTotal: afterOrders[0]?.total_amount ?? 'none',
  812 |             dialog: dialogs.last()?.message,
  813 |             finalUrl: page.url(),
  814 |             note: `real_total=${realCartTotal},tampered_input=${tamperedValue}`,
  815 |           });
  816 |           break;
  817 |         }
  818 | 
  819 |         case 'repeat_checkout_second_time': {
  820 |           const user = await step(testInfo, 'Register & login fresh user', async () => freshUser());
  821 |           const token = (await api.login(user.email, user.password)).body.token ?? '';
  822 | 
  823 |           await openHomeAddCartAndNavigateToCheckout(page, shop, testInfo, token, productIds);
  824 |           const firstSubmit = await submitCheckoutAndSettle(page, shop, dialogs, testInfo);
  825 |           expect.soft(firstSubmit.postStatus, 'Lần thanh toán thứ 1 phải thành công 200').toBe(200);
  826 | 
  827 |           const ordersAfterFirst = (await api.getMyOrders(token)).body;
  828 |           expect.soft(ordersAfterFirst.length, 'Sau lần 1 phải có đúng 1 đơn hàng').toBe(1);
  829 | 
  830 |           // User returns to Home via SPA and opens Cart again
  831 |           await step(testInfo, 'Return Home -> open Cart after 1st checkout', async () => {
  832 |             const prodsPromise = waitApi(page, 'GET', '/api/products');
  833 |             await shop.backHomeButton.click();
  834 |             await prodsPromise;
  835 |             await shop.navbarCartLink.click();
  836 |             await shop.cartHeading.or(shop.cartEmptyHeading).waitFor({ state: 'visible' });
  837 |           });
  838 | 
  839 |           const cartRowsAfterFirst = await shop.cartTableRows.count();
  840 |           // Capture /cart right after 1st checkout showing items still present before 2nd submit
  841 |           await attachEvidence(page, testInfo, tc.tc_id, 'stale-cart-before-second-checkout');
  842 | 
  843 |           let secondPostStatus: number | null = null;
  844 |           if (cartRowsAfterFirst > 0 && (await shop.proceedCheckoutButton.isVisible())) {
  845 |             await step(testInfo, 'Proceed to /checkout a 2nd time from stale cart items', async () => {
  846 |               await shop.proceedCheckoutButton.click();
  847 |               await shop.checkoutHeading.waitFor({ state: 'visible' });
```