# Kiểm thử đặt hàng và điểm DRIPS

Nguyễn Văn Đoàn Bảo Huy • FR-09, FR-10 và phần cập nhật của FR-11

[Hướng dẫn cài đặt và chạy](../../../tests/README.md)

## Các ca kiểm thử

| Mã | Kiểm tra |
| --- | --- |
| UT-ORDER-01 đến 03 | Khách chưa đăng nhập, ghi đơn thành công và giữ giỏ khi ghi thất bại. |
| UT-ORDER-04 đến 06 | Tách kích cỡ, phân biệt tổng tiền trước và sau giảm giá, lưu null khi không có ưu đãi. |
| UT-ACTIVITY-01 đến 03 | Gọi hàm khi thiếu người dùng, hủy đúng đơn, ngăn cộng điểm khi ghi trạng thái thất bại. |
| UT-REWARD-01 | Cộng điểm theo tổng tiền trước khuyến mãi khi khách nhận hàng. |
| UT-REWARD-02 | Mô phỏng ghi Users thất bại sau khi ghi Orders. Kiểm tra giả thuyết hai bản ghi cần nhất quán. |
| UT-REWARD-03 | Gọi xác nhận hai lần liên tiếp cho cùng một đơn. |
| API-ORDER-01, API-ORDER-02 | Tạo đơn chưa cộng điểm và xử lý trường hợp Emulator từ chối ghi. |
| API-ACTIVITY-01 | Hủy đơn, đối chiếu trạng thái và số dư trong Firestore. |
| API-REWARD-01, API-REWARD-02 | Nhận đơn có giảm giá và xác nhận đồng thời cùng một đơn. |
| P-P1 đến P-P3, C-P1 đến C-P2 | Ba đường đi của hàm tạo đơn và hai đường đi của hàm xác nhận. |
| WB-EXTRA | Kiểm tra giá trị mặc định null khi thiếu cửa hàng và thời gian. |

## Kết quả chạy tham chiếu

Đối chiếu các tệp nguồn từ [Testing f5282f0](https://github.com/HoangLongg17/Testing_ZhongGuoXiaoHuozi_Nhom7/tree/f5282f0f337c0250a11cddb072f794ebeed367f2). Ba hàm trùng với bản Coffee 94d8c5a. Khi mã nguồn thay đổi, dùng log mới để đánh giá lại.

| Bộ kiểm thử | Đạt | Không đạt |
| --- | ---: | ---: |
| Hộp trắng với Jest và Istanbul | 6 | 0 |
| Unit với Jest | 10 | 2 |
| Tích hợp Firebase Emulator | 4 | 1 |

Bộ hộp trắng đo 12/12 nhánh, 22/22 dòng, 24/24 câu lệnh và 7/7 hàm trong mã tạo ra từ hai hàm được chọn. Các đường đi cơ sở cũng xuất hiện ở bộ Unit. Tách riêng kết quả từng bộ khi thống kê. Không cộng các ca này vào 20 ca thủ công.

### BUG-03 • Cộng điểm hai lần

UT-REWARD-03 và API-REWARD-02 đối chiếu với TC-REWARD-05. Mỗi ca dùng một đơn 45.000 đồng và số dư ban đầu 10 điểm, 100.000 đồng. Sau khi nhận hàng, tài khoản dự kiến có 14 điểm và 145.000 đồng. Cả hai ca ghi nhận 18 điểm và 190.000 đồng. Dữ liệu chuẩn nằm trong tests/data/order/rewards.csv. Ca tích hợp gọi hàm trực tiếp với SDK Firebase, không thao tác trên màn hình.

### UT-REWARD-02 • Rủi ro cần đối chiếu đặc tả

Khi giả lập lỗi cập nhật Users, Orders đã lưu trạng thái Đã nhận hàng nhưng điểm và tổng chi tiêu chưa đổi. Phép kiểm tra yêu cầu đơn giữ trạng thái Đang chờ khi không thể ghi điểm. Cần xác nhận quy tắc xử lý thất bại với nhóm trước khi kết luận là lỗi độc lập. BUG-05 tạo trùng đơn thuộc TC-ORDER-10 thủ công, chưa có ca tự động trong bộ này.
