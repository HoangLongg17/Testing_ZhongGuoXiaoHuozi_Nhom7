# Độ bao phủ kiểm thử hộp trắng của TELIET

Thư mục này lưu kết quả Istanbul từ hai lần đo riêng. Trong bản lưu trên GitHub, [`coverage-summary.json`](whitebox/istanbul/coverage-summary.json) tổng hợp kết quả xác thực của Long, còn [`index.html`](whitebox/istanbul/index.html) tổng hợp kết quả bộ lọc của Đạt. Dòng **All files** trong mỗi báo cáo chỉ tính các tệp được đo ở lần chạy đó.

## Kết quả theo mô-đun

Tại [`651d0cf`](https://github.com/HoangLongg17/Testing_ZhongGuoXiaoHuozi_Nhom7/actions/runs/51318542643), cả **44/44 ca Jest** của nhóm đều đạt. Bảng dưới đây đối chiếu số ca trên CI với từng báo cáo Istanbul. Nhóm tính 11 ca hộp trắng đơn hàng một lần dù cả hai công việc trên CI đều chạy các ca này.

| Người phụ trách | Phạm vi | Jest | Lệnh | Nhánh | Hàm | Dòng |
|---|---|---:|---:|---:|---:|---:|
| Long | [Xác thực](whitebox/istanbul/authHandlers.ts.html) | 18/18 | 26/26 | 18/18 | 4/4 | 26/26 |
| Đạt | [Ưu đãi, tìm kiếm và nhận hàng](whitebox/istanbul/hoangDatDuyDatHandlers.ts.html) | 11/11 | 30/32 | 16/21 | 10/10 | 29/30 |
| Duy | [Giá, giỏ và điểm trên mô-đun mô phỏng](../../tests/unit/phamNgocDuyLogic.js) | 4/4 | 17/17 | 16/16 | 6/6 | 16/16 |
| Huy | [Tạo và nhận đơn](https://github.com/HoangLongg17/Testing_ZhongGuoXiaoHuozi_Nhom7/actions/runs/51318542643/job/158535526483) | 11/11 | 46/46 | 30/30 | 9/9 | 44/44 |

Bốn phạm vi đo bao phủ **80/85 nhánh (94,12%)**. Số nhánh đã chạy là 18 + 16 + 16 + 30 = 80. Tổng số nhánh được đo là 18 + 21 + 16 + 30 = 85. Các số này chỉ áp dụng cho mã trong bảng. [Hồ sơ kiểm thử](../4_HoSoKiemThu_Nhom07.xlsx) ghi kết quả từng phần trong trang `TongKet`.

Mô-đun `hoangDatDuyDatHandlers.ts` đạt **16/21 nhánh (76,19%)**. Riêng hàm `filterProducts` đã đi qua cả 3 nhánh được ghi trong [LCOV](whitebox/istanbul/lcov.info). Năm nhánh còn thiếu thuộc phần lọc cửa hàng, kiểm tra lựa chọn nhận hàng và xử lý ưu đãi.

## Đối chiếu minh chứng

- **Long** — [Nhật ký Jest](whitebox/istanbul/coverage-run.txt) ghi nhận 18/18 ca xác thực đạt. [Ảnh báo cáo](whitebox/istanbul/coverage-report.png) và [kết quả JSON](whitebox/istanbul/coverage-summary.json) ghi độ bao phủ của `authHandlers.ts`.
- **Đạt** — [Báo cáo HTML](whitebox/istanbul/index.html), [báo cáo LCOV](whitebox/istanbul/lcov-report/index.html) và [dữ liệu LCOV](whitebox/istanbul/lcov.info) ghi độ bao phủ của `hoangDatDuyDatHandlers.ts`.

Để xem mã nguồn được tô màu theo độ bao phủ, tải kho về máy và mở tệp HTML của từng mô-đun trong bảng trên bằng trình duyệt.

## Chạy lại kiểm thử

Sau khi [cài đặt môi trường](../../README.md#cấu-trúc-repo-và-cách-chạy-kiểm-thử), chạy từ thư mục gốc của kho.

```sh
cd app
npm run test:whitebox:coverage
```

[Cấu hình Jest chung](../../tests/jest.config.cjs) chạy các tệp `*.test.js` trong `tests/unit/` và ghi báo cáo vào `docs/coverage/whitebox/istanbul/`. Lệnh này có thể ghi đè các báo cáo đã lưu trên máy. Để giữ bản gốc, thêm `-- --coverageDirectory=../coverage-local` vào cuối lệnh npm.

Xem [Bước 7 – Tự động hóa và hồi quy](../step7/README.md) để đối chiếu kết quả kiểm thử của cả nhóm, các lệnh chạy riêng và báo cáo trên GitHub Actions.
