# Bước 7 — tự động hóa và hồi quy (phần Nguyễn Lương Hoàng Long)

Phạm vi của Long là đăng nhập, đăng ký, chặn khách chưa đăng nhập đặt hàng,
và kiểm tra dữ liệu đăng ký trước khi gọi Firebase Auth/Firestore.

## Kiểm thử đơn vị bằng Jest

- Mã: `tests/unit/whitebox-auth-paths.test.js`
- Module: `app/services/authHandlers.ts`
- Lệnh: `cd app` rồi chạy `npm run test:whitebox:coverage`
- Báo cáo Istanbul: `docs/coverage/whitebox/istanbul/index.html`
- Ngưỡng CI: function coverage tối thiểu 80%.

## Kiểm thử giao diện bằng Playwright

- Kịch bản: `tests/ui/auth-workflows.spec.cjs`
- Page Objects: `tests/ui/pages/`
- Lệnh: `cd app`, `npx playwright install chromium`, rồi
  `npm run test:ui:long`
- Dùng Expo Web với thông tin Firebase giả và Emulator mode; không dùng project
  production. Bốn kịch bản kiểm tra đăng nhập rỗng, điều hướng sang đăng ký,
  tên đăng ký chỉ gồm khoảng trắng, và khách không thể tạo đơn hàng.
- HTML report: `docs/step7/playwright-report/`.

## Hồi quy đã sửa

Ở commit nền `e00b468`, handler chấp nhận `fullName` chỉ có khoảng trắng và lưu
nguyên khoảng trắng thừa. Hai kiểm tra hồi quy mới đã đỏ trên bản nền. Sau đó
handler được cập nhật để từ chối tên rỗng sau `trim()` và lưu tên hợp lệ đã
trim. Chạy lại Jest đạt 18/18 ca Pass: Statements 26/26 (100%), Branches 18/18
(100%), Functions 4/4 (100%), Lines 26/26 (100%).

UI suite đã chạy trên Chromium; cả 4 kịch bản được Playwright ghi `ok` trong
lần chạy cục bộ. CI cũng chạy lại các kịch bản và lưu HTML report làm artifact.

## CI

`.github/workflows/ci.yml` chạy Jest coverage và Playwright Chromium trên mỗi
push/pull request. CI giữ Istanbul coverage và Playwright HTML report làm
artifacts.
