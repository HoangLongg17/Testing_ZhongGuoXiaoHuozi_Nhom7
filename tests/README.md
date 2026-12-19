# TELIET • Đơn hàng và điểm DRIPS

Nguyễn Văn Đoàn Bảo Huy phụ trách FR-09 (lưu đơn), FR-10 (hủy và xác nhận nhận hàng) và phần cập nhật điểm, tổng chi tiêu của FR-11.

## Chạy từ thư mục gốc của repo Testing

Cần Node.js 24, npm và JDK 21 trở lên. Kiểm tra bằng `node -v`, `npm -v`, `java -version`. Lần đầu cần mạng để tải thư viện và Firestore Emulator. Firebase CLI cài cục bộ theo package-lock.json. Không cần tài khoản Firebase, biến TELIET_APP_ROOT, Android Studio hoặc Expo.

```sh
cd tests
npm ci --ignore-scripts --no-fund --no-audit
npm test
```

Trên Windows dùng CMD, gõ `chcp 65001` nếu chữ tiếng Việt bị lỗi. Trong PowerShell có thể thay `npm` bằng `npm.cmd`. Để xem kết quả trực tiếp khi quay video, chạy từng lệnh ở bảng dưới trong thư mục tests.

| Lệnh | Phạm vi |
| --- | --- |
| `npm run test:whitebox` | Jest và Istanbul, 5 đường đi cơ sở và 1 ca bổ sung. Mở coverage/extra/index.html để xem độ phủ. |
| `npm run test:unit` | Jest, 12 ca trên ba hàm với các phụ thuộc giả lập. Xem coverage/unit/index.html. |
| `npm run test:api` | 5 ca tích hợp Firebase SDK với Auth và Firestore Emulator. |
| `npm run test:basis` | Chỉ 5 đường đi cơ sở, đã nằm trong bộ 6 ca. |

`npm test` chạy cả ba bộ chính kể cả khi một bộ thất bại. Mỗi lần chạy ghi lại reports/whitebox.log, reports/unit.log và reports/api.log. Sao lưu log cần giữ trước lần chạy kế tiếp. Mã thoát 1 cho biết có bộ không đạt hoặc môi trường bị lỗi. Kiểm tra tên ca và kết quả assertion trong từng log trước khi kết luận.

## Phạm vi và truy vết

- Mỗi lần chạy, TypeScript đọc trực tiếp `app/app/checkout.tsx` và `app/app/(tabs)/activity.tsx` từ gốc repo. Các hàm handlePlaceOrder, handleCancel và handleConfirm được trích xuất để truyền các phụ thuộc vào khi chạy. Tệp helpers/order/baseline.json chỉ chứa thông tin đối chiếu với [Coffee 94d8c5a](https://github.com/HoangLongg17/Coffee-App_TELIET/commit/94d8c5a4613e1493ca1e83bb74630e6cbd98aa43). Nếu nội dung hàm thay đổi, log hiện CHANGED và kiểm thử chạy trên mã hiện tại.
- Bộ White Box đo mã JavaScript của hai hàm tạo đơn và xác nhận, bao gồm phần truyền phụ thuộc. Ngưỡng nhánh 80%. Kết quả này không đại diện cho toàn bộ ứng dụng. Cấu hình riêng trong helpers/order và đuôi .test.cjs giúp tách các ca này khỏi cấu hình Jest của Long.
- Bộ tích hợp dùng Node.js Test Runner và tạo tài khoản tạm riêng cho từng ca. Chỉ dùng dự án demo-teliet-huy-auto ở 127.0.0.1, Auth 19099, Firestore 18080, Hub 14400, Logging 14500. Cổng WebSocket 9150 cũng có thể bị chiếm. Nếu đang chạy Emulator khác, sao lưu dữ liệu cần giữ trước khi dừng. Không triển khai firestore.test.rules lên Firebase thật.
- API-ORDER-02 cố ý thử ghi khi phiên đăng nhập đã hết. Dòng PERMISSION_DENIED đi cùng ca đạt là kết quả dự kiến. Nếu không thấy số ca chạy, kiểm tra Java, tải Emulator và cổng trước.
- [Bảng đối chiếu và cách đọc kết quả](../docs/step7/order/README.md)
