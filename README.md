# Testing_ZhongGuoXiaoHuozi_Nhom7

Nguyễn Lương Hoàng Long - Đăng ký, đăng nhập và chặn khách chưa đăng nhập đặt hàng (FR-01, FR-02 và một phần FR-09).

Hoàng Đạo Duy Đạt - Trang chủ, hiển thị ưu đãi, tìm kiếm, chọn cửa hàng và thời gian nhận hàng (FR-03, FR-04, FR-08).

Nguyễn Văn Đoàn Bảo Huy - Tạo đơn, hủy đơn, xác nhận nhận hàng, cập nhật điểm DRIPS và tổng chi tiêu (FR-09, FR-10, FR-11).

Phạm Ngọc Duy - Chi tiết sản phẩm, giỏ hàng và các ngưỡng tích điểm DRIPS (FR-05, FR-06, FR-11).

# KẾ HOẠCH KIỂM THỬ – TELIET APP

> **Trạng thái** – Vòng đầu đã chạy 80/80 ca thủ công, 70 đạt (87,5%), 10 không đạt và 0 bị chặn. Nhóm đã đóng 8/8 lỗi TELIET. Ngày 23/12/2026, cả 3 ca kiểm tra lại trên Web đều đạt.  
> **Học phần** – COMP1307 – Kiểm thử phần mềm cơ bản  
> **Nhóm/Lớp** – Nhóm 7 – 2611COMP130702  
> **Đề tài** – Kiểm thử ứng dụng đặt đồ uống TELIET  
> **Đối tượng kiểm thử** – TELIET App 1.0.0 trên Android và Expo Web  
> **Phiên bản tài liệu yêu cầu** – TELIET_SRS v1.0 (02/11/2026)  
> **Repository mã nguồn ứng dụng** – https://github.com/HoangLongg17/Coffee-App_TELIET  
> **Repository nộp tài liệu kiểm thử** – https://github.com/HoangLongg17/Testing_ZhongGuoXiaoHuozi_Nhom7  
> **Ngày lập kế hoạch** – 03/11/2026  
> **Hồ sơ nhóm** – [Excel kiểm thử](https://docs.google.com/spreadsheets/d/1OXe4AkBHXOESBorPyVqZQFcdWZjjF_-UnmNVoC0CT6o/edit?gid=912612947#gid=912612947) · [Đặc tả TELIET](docs/TELIET_SRS.md) · [Tự động hóa và hồi quy](docs/step7/README.md)  
> **Hướng dẫn chạy kiểm thử** – [Cấu trúc repo và cách chạy kiểm thử](#cấu-trúc-repo-và-cách-chạy-kiểm-thử)

---

## 1. Mục đích và mục tiêu kiểm thử

### 1.1. Mục đích

TELIET cho phép khách hàng chọn đồ uống, đặt hàng và tích điểm DRIPS khi nhận đơn. Nhóm 7 kiểm tra các chức năng này theo TELIET_SRS v1.0 và Phiếu đăng ký đề tài. Với mỗi giao dịch, nhóm đối chiếu thao tác trên giao diện với dữ liệu đơn hàng và số dư tài khoản trên Firebase Emulator.

### 1.2. Mục tiêu

1. Kiểm tra điều kiện đăng ký, đăng nhập và quyền đặt hàng của khách chưa đăng nhập.
2. Kiểm tra sản phẩm và ưu đãi hiển thị trên trang chủ, kết quả tìm kiếm và bộ lọc danh mục.
3. Đối chiếu giá theo kích cỡ, số lượng, cách gộp món và tổng tiền trong giỏ hàng.
4. Kiểm tra thông tin nhận hàng, dữ liệu lưu trong Firestore và cách hệ thống xử lý khi người dùng nhấn đặt hàng nhiều lần.
5. Xác minh điểm DRIPS được tính theo tổng tiền trước khuyến mãi, chỉ cộng một lần khi nhận hàng và không cộng khi hủy đơn.
6. Ghi nhận lỗi, kiểm thử lại sau khi sửa và đánh giá các rủi ro còn lại trước khi phát hành.

### 1.3. Căn cứ và giới hạn quyền kiểm thử

TELIET là ứng dụng do nhóm tự xây dựng. Nhóm dùng tài khoản và dữ liệu thử nghiệm trên Firebase Emulator, không tác động đến dữ liệu người dùng thật.

## 2. Phạm vi kiểm thử

### 2.1. Trong phạm vi

Nhóm kiểm thử trực tiếp 10 yêu cầu chức năng thuộc 5 nhóm nghiệp vụ trên Android và Expo Web.

| STT | Chức năng | Nội dung kiểm thử chính | Căn cứ SRS |
|---:|---|---|---|
| 1 | Đăng ký và đăng nhập | Kiểm tra dữ liệu bắt buộc, thông tin xác thực, họ tên chỉ có khoảng trắng và điều hướng sau đăng nhập. | FR-01, FR-02 |
| 2 | Xem, tìm kiếm và lọc sản phẩm | Kiểm tra trang chủ, trạng thái ưu đãi, tìm kiếm phân biệt chữ hoa và chữ thường, lọc danh mục và kết quả rỗng. | FR-03, FR-04 |
| 3 | Chi tiết sản phẩm và giỏ hàng | Chọn cỡ theo thứ tự M → S → L, cập nhật giá, gộp món cùng mã và cỡ, tính tổng tiền và xóa giỏ. | FR-05, FR-06 |
| 4 | Đặt hàng | Chọn cửa hàng, phương thức, giờ nhận và kiểm tra quyền đặt hàng. Đối chiếu dữ liệu đơn mới và trạng thái ban đầu “Đang chờ”. | FR-08, FR-09 |
| 5 | Trạng thái đơn hàng và tích điểm DRIPS | Theo dõi đơn, hủy hoặc xác nhận nhận hàng. Đối chiếu `drips` và `totalSpent` trước và sau giao dịch. | FR-10, FR-11 |

Nhóm kiểm tra gián tiếp FR-07 qua ưu đãi hiển thị và giá trị đơn hàng, FR-12 qua dữ liệu tài khoản. Các ca này chưa đủ để kết luận về toàn bộ quy tắc áp dụng ưu đãi hoặc chức năng chỉnh sửa hồ sơ.

### 2.2. Ngoài phạm vi

- Thanh toán trực tuyến qua ngân hàng hoặc ví điện tử. Đặc tả hiện hành quy định thanh toán tại quầy.
- Quản trị hệ thống, quản lý tồn kho và báo cáo doanh thu.
- Kiểm thử trên iOS, đo hiệu năng dưới tải và đánh giá bảo mật chuyên sâu.

## 3. Cách tiếp cận và phương pháp kiểm thử

### 3.1. Cách tiếp cận

- **Kiểm thử dựa trên yêu cầu.** Nhóm đối chiếu kết quả mong đợi với SRS và liên kết mã ca với yêu cầu trong ma trận truy vết (RTM).
- **Kiểm thử hộp đen.** Nhóm dùng phân vùng tương đương (EP), phân tích giá trị biên (BVA), bảng quyết định và chuyển trạng thái để chọn dữ liệu và các luồng cần kiểm tra.
- **Kiểm thử hộp trắng.** Nhóm phân tích đồ thị luồng điều khiển, độ phức tạp chu trình và đường cơ sở, sau đó dùng Jest và Istanbul để đo độ bao phủ.
- **Kiểm thử thăm dò.** Phiên ET-01 trên Android tập trung vào thao tác đặt và nhận đơn liên tiếp. Phiên ET-02 trên Web kiểm tra chọn cỡ, cập nhật số lượng và xóa giỏ.
- **Kiểm thử hồi quy.** Nhóm chạy lại các bộ kiểm thử liên quan đến từng bản sửa. Với đơn hàng, nhóm đối chiếu số bản ghi, trạng thái đơn, điểm và tổng chi tiêu. Kết quả Jest và kết quả kiểm tra lại trên ứng dụng được ghi riêng.

### 3.2. Công cụ sử dụng

| Hạng mục | Công cụ | Mục đích |
|---|---|---|
| Kiểm thử đơn vị và hộp trắng | Jest, Istanbul | Kiểm tra logic nghiệp vụ, đo độ bao phủ câu lệnh, nhánh, hàm và dòng lệnh. |
| Kiểm thử giao diện | Playwright, Chromium | Chạy các kịch bản xác thực và quyền đặt hàng trên Expo Web bằng Page Object. |
| Kiểm thử tích hợp/API | Node.js, Firebase Emulator Suite | Đối chiếu dữ liệu đơn hàng và tài khoản trong môi trường giả lập. |
| Tích hợp liên tục | GitHub Actions | Chạy kiểm thử khi có `push` hoặc `pull_request` và lưu báo cáo. |
| Quản lý lỗi | GitHub Issues, hồ sơ Excel | Liên kết mã ca, lỗi, minh chứng và kết quả kiểm thử lại. |

### 3.3. Dữ liệu kiểm thử trọng tâm

| Trường/đối tượng | Dữ liệu hoặc điểm kiểm tra | Mục đích |
|---|---|---|
| Email và mật khẩu | Bỏ trống từng trường, sai thông tin, tài khoản hợp lệ | Xác minh điều kiện đăng nhập. |
| Họ tên | Chuỗi rỗng, tên toàn khoảng trắng, tên có khoảng trắng ở hai đầu | Kiểm tra chuẩn hóa dữ liệu trước khi tạo tài khoản. |
| Từ khóa và ưu đãi | Đổi chữ hoa/thường, từ khóa không khớp, ưu đãi bị tắt hoặc hết hạn | Đối chiếu kết quả tìm kiếm và điều kiện hiển thị. |
| Kích cỡ | S, M, L và sản phẩm chỉ có S, L | Kiểm tra cỡ mặc định và đơn giá khi thiếu M. |
| Số lượng | 0, 1, 2 và hai món cùng mã nhưng khác cỡ | Kiểm tra xóa món, gộp dòng và tính tiền. |
| Tổng tiền trước khuyến mãi | 9.999, 10.000, 10.001 và 19.999 đồng | Xác nhận số điểm tương ứng là 0, 1, 1 và 1 theo `floor(totalBeforeDiscount / 10000)`. |
| Trạng thái đơn | Đang chờ, đã nhận hàng, đã hủy và thao tác xác nhận lặp | Kiểm tra mỗi đơn hợp lệ chỉ được cộng điểm một lần. |

## 4. Tiêu chí đầu vào và đầu ra

### 4.1. Tiêu chí đầu vào (Entry Criteria)

1. Nhóm thống nhất phiên bản SRS, phạm vi và kết quả mong đợi của từng ca.
2. Ứng dụng chạy được trên nền tảng cần kiểm tra và người thực hiện xác định được phiên bản đang dùng.
3. Tài khoản, sản phẩm và dữ liệu thử đã sẵn sàng. Người kiểm thử đọc được trạng thái ban đầu của giỏ, đơn hàng và tài khoản.
4. Thành viên có quyền truy cập kho mã, dịch vụ giả lập và nơi lưu minh chứng.
5. Nhóm xác định các luồng cần chạy lại khi có bản sửa.

### 4.2. Tiêu chí đầu ra (Exit Criteria)

1. Mỗi ca trong phạm vi có kết quả hoặc lý do chưa chạy và liên kết đến yêu cầu tương ứng.
2. Nhật ký ghi người chạy, ngày chạy, phiên bản, môi trường, trạng thái và minh chứng.
3. Mỗi sai lệch có dữ liệu, bước tái hiện, kết quả mong đợi và kết quả thực tế.
4. Lỗi có mã theo dõi, mức độ nghiêm trọng và người phụ trách. Lỗi chặn hoặc nghiêm trọng đã được xử lý hoặc có quyết định chấp nhận rủi ro.
5. Báo cáo tổng hợp kết quả thực thi, kiểm thử lại và các rủi ro còn tồn tại.

Nhóm đã thực hiện đủ 80 ca và liên kết từng ca với yêu cầu trong RTM. Phạm vi truy vết còn giới hạn. Nhóm chưa đo thời gian phản hồi (NFR-01) hoặc thử mở rộng dữ liệu (NFR-03). Khả năng tương thích (NFR-04) và khả năng bảo trì (NFR-07) mới được đánh giá một phần. Hai ca liên quan đến tính ổn định, `TC-AUTH-08` và `TC-REG-08`, được tính một lần trong tổng số 80 ca.

## 5. Rủi ro kiểm thử

Nhóm chấm khả năng xảy ra (K) và mức ảnh hưởng (A) trên thang 1–5. **Điểm rủi ro = K × A.** Ma trận nhiệt ở Bảng 10 của báo cáo và sheet `RuiRo` dùng chung bốn khoảng điểm, gồm xanh nhạt (1–5), xanh đậm (6–11), vàng (12–15) và cam (16–25).

| Mã | Loại | Rủi ro | K | A | K × A | Màu | Biện pháp giảm thiểu |
|---|---|---|---:|---:|---:|---|---|
| R1 | Dự án | Firebase gián đoạn | 3 | 5 | 15 | Vàng | Kiểm tra kết nối, quyền truy cập và bản sao dữ liệu trước khi chạy. |
| R2 | Sản phẩm | Xác thực sai | 3 | 4 | 12 | Vàng | Thử dữ liệu trống, sai và hợp lệ. Đối chiếu phiên đăng nhập với màn hình. |
| R3 | Sản phẩm | Thiếu tên, giá hoặc kích cỡ | 3 | 4 | 12 | Vàng | Lần lượt bỏ từng trường và kiểm tra thứ tự chọn cỡ M, S, L cùng đơn giá. |
| R4 | Sản phẩm | Gộp sai món hoặc tính sai tổng | 3 | 4 | 12 | Vàng | Đối chiếu mã, cỡ, số lượng và tính lại thành tiền từng dòng. |
| R5 | Sản phẩm | Đặt khi chưa đăng nhập, ghi sai hoặc trùng đơn | 3 | 5 | 15 | Vàng | Thử với khách và tài khoản đã đăng nhập. Nhấn đặt hai lần, đếm đơn mới và kiểm tra chủ đơn. |
| R6 | Sản phẩm | Cộng sai điểm hoặc sai chi tiêu | 4 | 5 | 20 | Cam | Thử sát ngưỡng 10.000 đồng, đơn giảm giá, đơn hủy và xác nhận lặp. |

## 6. Phân công thành viên

| Thành viên | Vai trò theo phiếu | Công việc thực hiện | Pass | Fail |
|---|---|---|---:|---:|
| Nguyễn Lương Hoàng Long | Trưởng nhóm | Điều phối nhóm, kiểm thử xác thực, quyền đặt hàng của khách và tự động hóa giao diện bằng Playwright. | 19 | 1 |
| Hoàng Đạo Duy Đạt | Thành viên | Kiểm thử trang chủ, ưu đãi, tìm kiếm, cửa hàng, phương thức và giờ nhận. Kiểm thử hồi quy bộ lọc bằng Jest. | 16 | 4 |
| Phạm Ngọc Duy | Thành viên | Kiểm thử giá theo cỡ, giỏ hàng và ngưỡng DRIPS. Đo độ bao phủ các hàm mô phỏng bằng Istanbul. | 17 | 3 |
| Nguyễn Văn Đoàn Bảo Huy | Thành viên | Kiểm thử tạo, hủy và nhận đơn, đối chiếu điểm và tổng chi tiêu trên Firestore. Tự động hóa kiểm thử đơn hàng và tích hợp CI. | 18 | 2 |
| **Tổng** | **4 thành viên** | **80 ca thủ công, 20 ca mỗi người** | **70** | **10** |

Các cột Pass và Fail ghi kết quả lần chạy đầu trong sheet `Execution`. Không có ca bị chặn hoặc chưa chạy. Tỷ lệ đạt 87,5% tổng hợp nhiều phiên bản ứng dụng. Nhóm ghi riêng kết quả sau sửa để giữ nguyên số liệu ban đầu.

## 7. Lịch trình thực hiện kiểm thử

| Mốc | Thời điểm | Công việc | Sản phẩm bàn giao |
|---|---|---|---|
| 1 | 03/11/2026 | Đọc đặc tả, xác định phạm vi và phân công | Kế hoạch kiểm thử ban đầu |
| 2 | 08–09/12/2026 | Thực hiện 38 ca thủ công và phiên thăm dò trên Web | 34 ca đạt, 4 ca không đạt và biên bản ET-02 |
| 3 | 13/12/2026 | Thực hiện 9 ca thủ công | 9 ca đạt |
| 4 | 17/12/2026 | Thực hiện 33 ca thủ công và phiên thăm dò trên Android | 27 ca đạt, 6 ca không đạt và biên bản ET-01 |
| 5 | Sau khi có bản sửa | Kiểm thử xác nhận, chạy hồi quy và đối chiếu dữ liệu | Kết quả kiểm thử lại, nhật ký CI và báo cáo độ bao phủ |
| 6 | Trước khi nộp | Đối chiếu Excel, báo cáo, GitHub và minh chứng | Hồ sơ kiểm thử và báo cáo hoàn tất |

Nhóm ước lượng ba công việc chính theo công thức `E = (O + 4M + P) / 6`. O, M và P lần lượt là số giờ công trong tình huống thuận lợi, thông thường và bất lợi.

| Công việc | O | M | P | Giờ công kỳ vọng |
|---|---:|---:|---:|---:|
| Thiết kế và rà soát truy vết | 6 | 10 | 16 | 10,3 |
| Thực thi và báo lỗi | 8 | 14 | 22 | 14,3 |
| Hồi quy và tổng hợp | 5 | 9 | 17 | 9,7 |
| **Tổng** | **19** | **33** | **55** | **34,3** |

Tổng 34,3 giờ công là ước lượng kế hoạch của cả nhóm. Nhật ký thực thi ghi kết quả từng ca, không đo thời gian làm việc thực tế.

## 8. Quản lý lỗi trên GitHub

- **Repository kiểm thử của nhóm** – [Testing_ZhongGuoXiaoHuozi_Nhom7](https://github.com/HoangLongg17/Testing_ZhongGuoXiaoHuozi_Nhom7)
- **Repository mã nguồn ứng dụng** – [Coffee-App_TELIET](https://github.com/HoangLongg17/Coffee-App_TELIET)
- **Quản lý lỗi** – [GitHub Issues](https://github.com/HoangLongg17/Testing_ZhongGuoXiaoHuozi_Nhom7/issues?q=is%3Aissue). Nhóm ghi mã ca, điều kiện ban đầu, môi trường, bước tái hiện, kết quả mong đợi, kết quả thực tế, mức độ nghiêm trọng, độ ưu tiên và minh chứng.

Mười ca không đạt trong vòng đầu tương ứng với **8 lỗi TELIET**. Cả 8 lỗi đã đóng. Sau [bản sửa 12ca2b1](https://github.com/HoangLongg17/Testing_ZhongGuoXiaoHuozi_Nhom7/commit/12ca2b1d2c76cba25d2702e94f28b2ae356f19ae), nhóm kiểm tra lại riêng ba ca trên Web ngày 23/12/2026. Cả ba đều đạt. Cột `Retest` trong trang `Execution` giữ kết quả này riêng với kết quả vòng đầu.

Nhóm đạt tiêu chí xử lý lỗi nghiêm trọng và đề xuất **phát hành có điều kiện trên Android và Web**. Trước khi triển khai rộng rãi, cần chạy hồi quy trên cùng một bản dựng từ chọn món đến nhận hàng và tích điểm, xác nhận lại ưu đãi và tìm kiếm trên Android, đồng thời rà soát các rủi ro còn lại.

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung |
|---|---|---|
| 0.2 | 21/12/2026 | Kế hoạch kiểm thử |
| 0.3 | 23/12/2026 | Cập nhật phạm vi, phân công, kết quả thực thi, hồi quy và hướng dẫn chạy kiểm thử của cả nhóm. |
| 0.4 | 23/12/2026 | Cập nhật kết quả kiểm tra lại trên Web, độ bao phủ nhánh và khuyến nghị phát hành. |

## Cấu trúc repo và cách chạy kiểm thử

- [app/](app/) – Mã nguồn TELIET và [các lệnh npm](app/package.json).
- [tests/unit/](tests/unit/) – Kiểm thử Jest của bốn thành viên.
- [tests/ui/](tests/ui/) – Kịch bản Playwright và Page Object cho đăng nhập, đăng ký và thanh toán.
- [tests/api/order/](tests/api/order/) – Kiểm thử giao dịch với Firebase Emulator.
- [tests/data/](tests/data/) – Dữ liệu và ghi chú phục vụ kiểm thử.
- [docs/](docs/) – Tài liệu yêu cầu, hồ sơ kiểm thử và báo cáo độ bao phủ.
- [.github/workflows/ci.yml](.github/workflows/ci.yml) – Cấu hình GitHub Actions cho hai công việc `step7-long` và `step7-order`.

Cài Git, Node.js kèm npm và JDK 21. Để chạy đúng môi trường của [GitHub Actions](.github/workflows/ci.yml), dùng Node.js 22 cho Jest chung và Playwright, Node.js 24 cho bộ đơn hàng. Có thể chuyển phiên bản bằng trình quản lý Node.js hoặc dùng hai môi trường riêng.

Nếu đã cài cả hai phiên bản qua nvm, dùng `nvm use 22` trước bước 2 và `nvm use 24` trước bước 3. Nếu dùng nvm-windows, chạy `nvm list` rồi dùng `nvm use` với số phiên bản đầy đủ đã cài. Kiểm tra phiên bản đang dùng bằng `node --version`.

### 1. Lấy mã nguồn

```powershell
git clone https://github.com/HoangLongg17/Testing_ZhongGuoXiaoHuozi_Nhom7.git
cd Testing_ZhongGuoXiaoHuozi_Nhom7
```

Thư mục vừa mở là **thư mục gốc**. Mã ứng dụng đã có trong `app/`. Các lệnh dưới đây dùng cấu hình thử nghiệm cục bộ, không cần tài khoản Firebase thật hay tệp `.env.local`.

### 2. Chạy Jest của cả nhóm và Playwright trên Web

Dùng **Node.js 22**. Từ thư mục gốc, chạy lần lượt các lệnh sau.

```powershell
node --version
npm ci --ignore-scripts --prefix app
cd app
npx playwright install chromium
npm run test:whitebox:coverage
npm run test:ui:long
cd ..
```

Trên Ubuntu mới cài, có thể dùng `npx playwright install --with-deps chromium` để cài cả thư viện hệ thống. [Playwright](tests/ui/playwright.config.cjs) tự khởi động Expo Web. Hãy đóng phiên Expo cũ trên cổng `8081` trước khi chạy để tránh dùng nhầm cấu hình.

Bốn kịch bản giao diện kiểm tra đăng nhập với dữ liệu trống, chuyển sang đăng ký, từ chối họ tên chỉ có khoảng trắng và chặn khách chưa đăng nhập đặt hàng. Các [Page Object](tests/ui/pages/) lưu bộ định vị và thao tác trên từng màn hình.

### 3. Chạy bộ đơn hàng và điểm DRIPS

Chuyển sang **Node.js 24** và kiểm tra **JDK 21**. Từ thư mục gốc, cài lại các gói theo phiên bản Node.js đang dùng rồi chạy bộ kiểm thử.

```powershell
node --version
java -version
npm ci --ignore-scripts --prefix app
node tests/order.cjs all
```

[Trình chạy đơn hàng](tests/order.cjs) hỗ trợ chạy riêng từng phần bằng cách thay `all` bằng `whitebox`, `unit` hoặc `api`. Phần API tự khởi động và dừng Firebase Emulator cho dự án `demo-teliet-huy-auto`. Lần chạy đầu cần Internet để tải trình giả lập.

Nếu trình giả lập báo cổng đang dùng, kiểm tra cổng Auth `19099` và Firestore `18080` trong [cấu hình API](tests/api/order/firebase.test.json). Để chạy ứng dụng thủ công, mở hai terminal tại `app/` và làm theo [hướng dẫn Firebase Emulator](app/FIREBASE_EMULATOR.md). Thay đường dẫn ví dụ trong hướng dẫn bằng thư mục `app/` trên máy. Chỉ dùng dữ liệu thử nghiệm và giữ `.env.local` ngoài Git.

### 4. Kiểm thử tự động và CI

Mỗi lần `push` hoặc mở `pull_request`, [ci.yml](.github/workflows/ci.yml) chạy hai công việc. Bảng dưới ghi kết quả của [lượt chạy 51349673219](https://github.com/HoangLongg17/Testing_ZhongGuoXiaoHuozi_Nhom7/actions/runs/51349673219) tại [b24e35f](https://github.com/HoangLongg17/Testing_ZhongGuoXiaoHuozi_Nhom7/commit/b24e35feb36ffd1ce2a638352b6b2d29b687f49e), cùng mốc với báo cáo nhóm.

| Công việc | Bộ kiểm thử | Kết quả | Báo cáo trên máy |
|---|---|---:|---|
| `step7-long` | [Jest chung](tests/unit/) | 44/44 | `docs/coverage/whitebox/istanbul/index.html` |
| `step7-long` | [Playwright trên Chromium](tests/ui/auth-workflows.spec.cjs) | 4/4 | `docs/step7/playwright-report/index.html` |
| `step7-order` | [Hộp trắng đơn hàng](tests/unit/order/whitebox.test.js) | 11/11 | `app/outputs/order/whitebox/index.html` |
| `step7-order` | [Đơn vị đơn hàng](tests/unit/order/unit.test.cjs) | 33/33 | `app/outputs/order/unit/index.html` |
| `step7-order` | [API với Firebase Emulator](tests/api/order/api.test.cjs) | 7/7 | Nhật ký trong terminal |

**Bộ Jest chung** gồm 18 lượt xác thực, 11 lượt về trang chủ, tìm kiếm và nhận hàng, 4 lượt về giá, giỏ hàng và DRIPS và 11 lượt hộp trắng đơn hàng. Công việc `step7-order` chạy lại 11 lượt hộp trắng này. Nhóm chỉ tính 11 lượt này một lần khi tổng hợp.

[Bốn phạm vi đo của nhóm](docs/coverage/README.md) bao phủ **80/85 nhánh (94,12%)**. Riêng mô-đun ưu đãi, tìm kiếm và nhận hàng đạt 16/21 nhánh (76,19%), trong đó hàm lọc sản phẩm đạt 3/3 nhánh.

GitHub Actions lưu các gói `istanbul-whitebox-coverage`, `playwright-auth-report` và `order-reward-reports` trong 14 ngày. Để tải báo cáo, mở lượt chạy và chọn **Artifacts**.

### 5. Hồi quy trước và sau khi sửa

| Trường hợp | Trước khi sửa | Sau khi sửa |
|---|---|---|
| [Đăng ký](docs/step7/README.md) | Tại [`e00b468`](https://github.com/HoangLongg17/Testing_ZhongGuoXiaoHuozi_Nhom7/commit/e00b4680b36e47c5c4f0c7f4fc485e9098d19459), hệ thống chấp nhận tên toàn khoảng trắng và giữ khoảng trắng thừa ở hai đầu tên. | Chuẩn hóa bằng `trim()` trước khi kiểm tra và lưu. Cả 18 ca Jest xác thực đều đạt. |
| [Ưu đãi và tìm kiếm](tests/unit/hoangDatDuyDat.test.js) | Tại [`f0e68c6`](https://github.com/HoangLongg17/Testing_ZhongGuoXiaoHuozi_Nhom7/actions/runs/51104234043), hai kiểm thử về hiệu lực ưu đãi và phân biệt hoa/thường thất bại. Jest chung đạt 42/44. | Tại [`d095dc7`](https://github.com/HoangLongg17/Testing_ZhongGuoXiaoHuozi_Nhom7/actions/runs/51106606736), cả 11 ca về trang chủ, tìm kiếm và nhận hàng đều đạt. Jest chung đạt 44/44. |
| [Đặt và xác nhận đơn](tests/api/order/api.test.cjs) | Nhấn liên tiếp có thể tạo trùng đơn hoặc cộng điểm hai lần. | Sau bản sửa [`9779e93`](https://github.com/HoangLongg17/Testing_ZhongGuoXiaoHuozi_Nhom7/commit/9779e933b8ebe711cbc19d8e349ab047643fcdba), nhóm kiểm tra lại `TC-ORDER-10` và `TC-REWARD-05`. Nhấn hai lần vẫn chỉ tạo một đơn và mỗi đơn chỉ được cộng điểm một lần. |
| Giá món · [BUG-01](https://github.com/HoangLongg17/Testing_ZhongGuoXiaoHuozi_Nhom7/issues/15) | Trà vải chỉ có cỡ S và L, nút thêm món hiển thị 0 đ. | `TC-PDET-02` đạt. Khi thiếu cỡ M, ứng dụng chọn cỡ S và hiển thị “THÊM 20.000 đ”. |
| Xóa giỏ trên Web · [BUG-02](https://github.com/HoangLongg17/Testing_ZhongGuoXiaoHuozi_Nhom7/issues/16) | Nút xóa giỏ không mở hộp thoại xác nhận. | `TC-CART-08` và `TC-CART-09` đều đạt. Với giỏ có món, Cancel giữ nguyên giỏ và tạm tính. OK xóa hết món và đưa tạm tính về 0 đ. |

Nhật ký `Execution` chưa ghi nhận lần chạy lại `TC-PROMO-03` trên ứng dụng khi trạng thái ưu đãi thay đổi trong lúc trang chủ đang mở. Xem [phạm vi kiểm thử lại của từng bộ](docs/step7/README.md#3-hồi-quy-trước-và-sau-khi-sửa).

Bốn ca Jest của [bộ kiểm thử giá và giỏ hàng](tests/unit/phamNgocDuy.test.js) chạy trên các hàm mô phỏng. Ca `resolveUnitPrice` giữ kết quả 0 khi thiếu cỡ M để tái hiện lỗi cũ. Kết quả sau sửa của BUG-01 và BUG-02 được xác nhận thủ công trên Web.
