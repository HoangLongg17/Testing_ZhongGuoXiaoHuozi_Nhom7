# Bằng chứng coverage White Box của Long

Báo cáo được tạo bằng Jest + Istanbul chỉ cho `app/services/authHandlers.ts`. Đây là coverage của module xác thực đang được kiểm thử, không phải coverage toàn ứng dụng. Firebase Auth và Firestore được mock.

Lệnh: `npm run test:whitebox:coverage --prefix app`

Kết quả lần chạy sau khi sửa regression: 17/17 test Pass; Statements 26/26 (100%); Branches 18/18 (100%); Functions 4/4 (100%); Lines 26/26 (100%). Ngưỡng tối thiểu 80% functions đạt.

Mở `whitebox/istanbul/index.html` để xem báo cáo chi tiết. `whitebox/istanbul/coverage-report.png`, `coverage-run.txt` và `coverage-summary.json` là minh chứng lần chạy hiện tại.
