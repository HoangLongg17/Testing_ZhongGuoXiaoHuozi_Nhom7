# Bước 7. Tự động hóa và kiểm thử hồi quy TELIET

**Nhóm 7 – ZhongGuoXiaoHuozi · COMP1307**

[Hướng dẫn cài đặt](../../README.md#cấu-trúc-repo-và-cách-chạy-kiểm-thử) · [Hồ sơ kiểm thử](https://docs.google.com/spreadsheets/d/1OXe4AkBHXOESBorPyVqZQFcdWZjjF_-UnmNVoC0CT6o/edit?gid=912612947#gid=912612947) · [Cấu hình CI](../../.github/workflows/ci.yml) · [Kết quả tại b24e35f](https://github.com/HoangLongg17/Testing_ZhongGuoXiaoHuozi_Nhom7/actions/runs/51349673219)

## 1. Phạm vi kiểm thử tự động

Tại [b24e35f](https://github.com/HoangLongg17/Testing_ZhongGuoXiaoHuozi_Nhom7/commit/b24e35feb36ffd1ce2a638352b6b2d29b687f49e), hai công việc trên GitHub Actions đều đạt. Bảng dưới tổng hợp [kết quả Jest và Playwright](https://github.com/HoangLongg17/Testing_ZhongGuoXiaoHuozi_Nhom7/actions/runs/51349673219/job/158641768418) cùng [kết quả kiểm thử đơn hàng](https://github.com/HoangLongg17/Testing_ZhongGuoXiaoHuozi_Nhom7/actions/runs/51349673219/job/158641768877).

| Phụ trách | Bộ kiểm thử | Nội dung kiểm tra | Kết quả |
|---|---|---|---:|
| Long | [Jest xác thực](../../tests/unit/whitebox-auth-paths.test.js) | Đăng nhập, đăng ký, chuẩn hóa họ tên và xử lý lỗi khi ghi hồ sơ | 18/18 |
| Đạt | [Jest trang chủ, tìm kiếm và nhận hàng](../../tests/unit/hoangDatDuyDat.test.js) | Hiệu lực ưu đãi, sản phẩm bán chạy, từ khóa, danh mục, cửa hàng và khung giờ | 11/11 |
| Duy | [Jest giá, giỏ hàng và DRIPS](../../tests/unit/phamNgocDuy.test.js) | Chọn giá, gộp món, cập nhật số lượng và tính điểm tại các giá trị biên | 4/4 |
| Huy | [Hộp trắng đơn hàng](../../tests/unit/order/whitebox.test.js) | Các nhánh tạo đơn và xác nhận nhận hàng | 11/11 |
| Long | [Playwright](../../tests/ui/auth-workflows.spec.cjs) | Bốn kịch bản giao diện trên Expo Web với Chromium | 4/4 |
| Huy | [Đơn vị đơn hàng](../../tests/unit/order/unit.test.cjs) | Tạo, hủy, xác nhận đơn, xử lý thao tác lặp và lỗi ghi dữ liệu | 33/33 |
| Huy | [API đơn hàng](../../tests/api/order/api.test.cjs) | Xác minh dữ liệu trên Firebase Emulator, kể cả khi hai yêu cầu đến cùng lúc | 7/7 |

**Cách đối chiếu hai công việc CI**

- `step7-long` chạy bốn bộ Jest ở bốn dòng đầu (18 + 11 + 4 + 11 = 44 lượt) và 4 kịch bản Playwright.
- [Bốn phạm vi đo của nhóm](../coverage/README.md) bao phủ **80/85 nhánh (94,12%)**. Riêng mô-đun ưu đãi, tìm kiếm và nhận hàng đạt 16/21 nhánh (76,19%), trong đó hàm lọc sản phẩm đạt 3/3 nhánh.
- `step7-order` chạy 11 lượt hộp trắng, 33 lượt đơn vị và 7 lượt API. Trong 51 lượt này, 11 lượt hộp trắng cũng nằm trong bộ Jest chung.
- Số lượt tự động được thống kê riêng với 80 ca thủ công ở sheet `Execution`.

## 2. Cài đặt và chạy lại

Chạy các nhóm lệnh dưới đây từ thư mục gốc của kho. Mã ứng dụng và tệp khóa phiên bản npm nằm trong `app/`. Có thể dùng hai môi trường Node.js riêng như trên CI.

### 2.1. Jest và Playwright

Dùng Node.js 22 và npm. Trước khi chạy, đóng máy chủ Expo khác trên cổng `8081` để Playwright khởi động ứng dụng với cấu hình thử nghiệm.

```powershell
npm ci --ignore-scripts --prefix app
cd app
npx playwright install chromium
npm run test:whitebox:coverage
npm run test:ui:long
cd ..
```

Trên Ubuntu, dùng `npx playwright install --with-deps chromium` trong thư mục `app/` nếu máy thiếu thư viện hệ thống. [Cấu hình Playwright](../../tests/ui/playwright.config.cjs) đặt thông tin Firebase giả lập cho Expo Web. Bộ này không cần `.env.local`.

Các Page Object quản lý bộ định vị và thao tác của từng màn hình. Mỗi kịch bản đối chiếu kết quả trên giao diện và các yêu cầu gửi đi.

| Page Object | Kết quả mong đợi |
|---|---|
| [LoginPage](../../tests/ui/pages/LoginPage.cjs) | Đăng nhập với dữ liệu trống giữ nguyên màn hình và không gọi Firebase Auth. Liên kết đăng ký mở đúng màn hình. |
| [RegisterPage](../../tests/ui/pages/RegisterPage.cjs) | Tên chỉ có khoảng trắng bị từ chối trước khi gửi yêu cầu tạo tài khoản. |
| [CheckoutPage](../../tests/ui/pages/CheckoutPage.cjs) | Khách chưa đăng nhập bị chặn đặt hàng và không ghi đơn vào `Orders`. |

### 2.2. Đơn hàng và điểm DRIPS

Chuyển sang Node.js 24 và kiểm tra JDK 21. Cài lại các gói trong môi trường này trước khi chạy.

```powershell
node --version
java -version
npm ci --ignore-scripts --prefix app
node tests/order.cjs all
```

Để chạy riêng một bộ, thay `all` bằng `whitebox`, `unit` hoặc `api`. [Trình chạy](../../tests/order.cjs) tự khởi động và dừng Firebase Emulator khi chạy API. Dự án thử nghiệm là `demo-teliet-huy-auto`. Cổng Auth là `19099`, cổng Firestore là `18080` theo [cấu hình API](../../tests/api/order/firebase.test.json). Lần đầu cần kết nối Internet để tải trình giả lập.

[Mã hỗ trợ kiểm thử](../../tests/helpers/order.cjs) trích các hàm `handlePlaceOrder`, `handleConfirm` và `handleCancel` từ mã ứng dụng. Các ca API đối chiếu dữ liệu trước và sau giao dịch. Chẳng hạn, nếu thao tác ghi hồ sơ thất bại thì trạng thái đơn và số dư phải giữ nguyên.

## 3. Hồi quy trước và sau khi sửa

| Chức năng | Trước khi sửa | Sau khi sửa và bằng chứng |
|---|---|---|
| Đăng ký · BUG-REG-01 | Tại [`e00b468`](https://github.com/HoangLongg17/Testing_ZhongGuoXiaoHuozi_Nhom7/commit/e00b4680b36e47c5c4f0c7f4fc485e9098d19459), hệ thống chấp nhận tên toàn khoảng trắng và giữ khoảng trắng thừa ở hai đầu tên. | [Hàm đăng ký](../../app/services/authHandlers.ts) dùng `trim()` trước khi kiểm tra và lưu. Jest đạt 18/18. Playwright xác nhận trường hợp tên toàn khoảng trắng bị chặn trên Web. |
| Ưu đãi và tìm kiếm · BUG-04, BUG-06, BUG-07 | Tại [`f0e68c6`](https://github.com/HoangLongg17/Testing_ZhongGuoXiaoHuozi_Nhom7/actions/runs/51104234043), kiểm thử hiệu lực ưu đãi và phân biệt chữ hoa, chữ thường thất bại. Bộ của Đạt đạt 9/11, Jest chung đạt 42/44. | Tại [`d095dc7`](https://github.com/HoangLongg17/Testing_ZhongGuoXiaoHuozi_Nhom7/actions/runs/51106606736), bộ của Đạt đạt 11/11, Jest chung đạt 44/44. Nhật ký thủ công chưa ghi nhận lần chạy lại `TC-PROMO-03` khi trạng thái ưu đãi thay đổi trên màn hình đang mở. |
| Đặt hàng · BUG-05 | Nhấn đặt hàng hai lần liên tiếp có thể tạo hai đơn từ cùng một giỏ. | Sau [`9779e93`](https://github.com/HoangLongg17/Testing_ZhongGuoXiaoHuozi_Nhom7/commit/9779e933b8ebe711cbc19d8e349ab047643fcdba), `TC-ORDER-10` đạt. Ca `API-ORDER-03` xác nhận chỉ có một đơn được ghi. |
| Xác nhận nhận hàng · BUG-03 | Một đơn 45.000 đồng có thể làm số dư tăng từ 29 lên 37 DRIPS khi người dùng nhấn xác nhận hai lần. | Khi chạy lại `TC-REWARD-05`, số dư là 33 DRIPS và tổng chi tiêu tăng từ 300.000 lên 345.000 đồng. `API-REWARD-02` kiểm tra hai yêu cầu đồng thời chỉ cộng điểm một lần. |
| Giá món · [BUG-01](https://github.com/HoangLongg17/Testing_ZhongGuoXiaoHuozi_Nhom7/issues/15) | Trà vải chỉ có cỡ S và L, nút thêm món hiển thị 0 đ. | `TC-PDET-02` đạt. Khi thiếu cỡ M, ứng dụng chọn cỡ S và hiển thị “THÊM 20.000 đ”. |
| Xóa giỏ trên Web · [BUG-02](https://github.com/HoangLongg17/Testing_ZhongGuoXiaoHuozi_Nhom7/issues/16) | Nút xóa giỏ không mở hộp thoại xác nhận. | `TC-CART-08` và `TC-CART-09` đều đạt. Với giỏ có món, Cancel giữ nguyên giỏ và tạm tính. OK xóa hết món và đưa tạm tính về 0 đ. |

**Xác nhận trên Web ngày 23/12/2026.** Sau [bản sửa 12ca2b1](https://github.com/HoangLongg17/Testing_ZhongGuoXiaoHuozi_Nhom7/commit/12ca2b1d2c76cba25d2702e94f28b2ae356f19ae), nhóm kiểm tra thủ công ba ca `TC-PDET-02`, `TC-CART-08` và `TC-CART-09`. Cả ba đều đạt. Nhật ký vòng đầu vẫn ghi 70/80 ca đạt và 10 ca không đạt. Cả 8 lỗi đã đóng. Bốn ca Jest của Duy chạy trên mô-đun mô phỏng, trong đó `resolveUnitPrice` trả về 0 để tái hiện lỗi cũ khi thiếu cỡ M.

## 4. Báo cáo độ bao phủ và minh chứng CI

[Workflow](../../.github/workflows/ci.yml) chạy khi có `push` hoặc `pull_request`. Mở lượt chạy trên GitHub Actions và chọn **Artifacts** để tải báo cáo trong thời hạn lưu 14 ngày.

| Bộ kiểm thử | Vị trí sau khi chạy trên máy | Artifact |
|---|---|---|
| Jest chung | `docs/coverage/whitebox/istanbul/index.html` | `istanbul-whitebox-coverage` |
| Playwright | `docs/step7/playwright-report/index.html` | `playwright-auth-report` |
| Hộp trắng đơn hàng | `app/outputs/order/whitebox/index.html` | `order-reward-reports` |
| Đơn vị đơn hàng | `app/outputs/order/unit/index.html` | `order-reward-reports` |
| API | Kết quả hiển thị trong terminal. CI lưu `api.log`. | `order-reward-reports` |

[Cấu hình Jest chung](../../tests/jest.config.cjs) đặt ngưỡng bao phủ hàm 80%. Bộ đơn hàng yêu cầu thêm độ bao phủ nhánh tối thiểu 80%. Tại `d095dc7`, Istanbul ghi nhận trên `authHandlers.ts` 26/26 câu lệnh, 18/18 nhánh, 4/4 hàm và 26/26 dòng. Các số liệu này chỉ áp dụng cho mô-đun xác thực. Khi so sánh độ bao phủ, hãy dùng báo cáo của đúng bộ kiểm thử và cùng phiên bản mã nguồn.
