# Độ bao phủ kiểm thử hộp trắng của TELIET

Thư mục này lưu kết quả Istanbul từ hai lần đo riêng. Trong bản lưu trên GitHub, [`coverage-summary.json`](whitebox/istanbul/coverage-summary.json) tổng hợp kết quả xác thực của Long, còn [`index.html`](whitebox/istanbul/index.html) tổng hợp kết quả bộ lọc của Đạt. Dòng **All files** trong mỗi báo cáo chỉ tính các tệp được đo ở lần chạy đó.

## Kết quả theo mô-đun

| Người phụ trách | Mô-đun | Câu lệnh | Nhánh | Hàm | Dòng lệnh |
|---|---|---:|---:|---:|---:|
| Long | [Đăng nhập và đăng ký](whitebox/istanbul/authHandlers.ts.html) | 26/26 (100%) | 18/18 (100%) | 4/4 (100%) | 26/26 (100%) |
| Đạt | [Ưu đãi, tìm kiếm và nhận hàng](whitebox/istanbul/hoangDatDuyDatHandlers.ts.html) | 30/32 (93,75%) | 16/21 (76,19%) | 10/10 (100%) | 29/30 (96,66%) |

Mỗi ô ghi số mục đã thực thi trên tổng số mục được đo. Ví dụ, bộ kiểm thử của Đạt đã gọi đủ 10 hàm và đi qua 16 trong 21 nhánh. Tỷ lệ 76,19% là độ bao phủ nhánh của `hoangDatDuyDatHandlers.ts`.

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
