# Software Requirements Specification (SRS)
# Ứng dụng Coffee App - TELIET

## 1. Giới thiệu

### 1.1 Mục đích tài liệu
Tài liệu này mô tả yêu cầu phần mềm cho hệ thống ứng dụng đặt đồ uống tên TELIET, được xây dựng bằng Expo + React Native + Firebase. Mục tiêu là cung cấp nền tảng đặc tả kỹ thuật và nghiệp vụ để phát triển, kiểm thử, bảo trì và mở rộng hệ thống.

Tài liệu này tập trung vào:
- Đặc tả chức năng của ứng dụng
- Quy trình nghiệp vụ đặt hàng và kích hoạt khuyến mãi
- Ràng buộc dữ liệu và luồng thông tin
- Yêu cầu phi chức năng về hiệu suất, độ ổn định và bảo mật
- Tiêu chí chấp nhận cho kiểm thử và đánh giá sản phẩm

### 1.2 Phạm vi hệ thống
Hệ thống hỗ trợ các chức năng chính sau:
- Xem danh sách sản phẩm và khuyến mãi
- Tìm kiếm và lọc theo danh mục
- Chọn cửa hàng và phương thức nhận hàng
- Thêm món vào giỏ hàng
- Áp dụng khuyến mãi
- Đặt hàng
- Theo dõi đơn hàng và trạng thái xử lý
- Tích lũy điểm DRIPS cho khách hàng
- Quản lý tài khoản cá nhân: đăng nhập, đăng ký, đổi mật khẩu, xem hồ sơ

### 1.3 Tên hệ thống
- Tên giao diện: TELIET App
- Loại hệ thống: Ứng dụng di động đặt đồ uống / thanh toán / tích điểm
- Nền tảng: React Native + Expo
- BFF / Backend: Firebase Authentication + Firestore

### 1.4 Đối tượng sử dụng
- Khách vãng lai (Guest)
- Người dùng đã đăng nhập
- Quản trị viên / người vận hành dữ liệu (seed data, quản lý sản phẩm khuyến mãi)

### 1.5 Môi trường triển khai
- Mobile: Android / iOS / Expo Go / build native
- Web: React Native Web thông qua Expo
- Data layer: Firebase Firestore
- Authentication: Firebase Auth
- Local state persistence: AsyncStorage

---

## 2. Tổng quan hệ thống

### 2.1 Bối cảnh
Ứng dụng cho phép người dùng xem thực đơn đồ uống, đặt hàng nhanh, chọn cửa hàng và phương thức nhận hàng, đồng thời tích lũy điểm DRIPS. Mỗi đơn hàng có thể liên quan đến khuyến mãi, tổng tiền trước/sau giảm giá, và trạng thái giao dịch.

### 2.2 Mục tiêu chức năng chính
1. Cho phép khách hàng duyệt thực đơn theo danh mục và lọc theo tên món.
2. Cho phép chọn sản phẩm theo size và số lượng trước khi đặt hàng.
3. Hỗ trợ lưu trữ giỏ hàng trong ứng dụng.
4. Cho phép áp dụng các khuyến mãi theo điều kiện min order / min quantity / phần trăm / giảm tiền cố định.
5. Thiết lập đơn hàng trong Firestore với thông tin đầy đủ.
6. Theo dõi trạng thái đơn hàng và điểm DRIPS của người dùng.
7. Cung cấp giao diện tài khoản cá nhân để quản lý thông tin.

### 2.3 Phạm vi chức năng hiện tại
Phạm vi hiện tại của dự án bao gồm các màn hình và chức năng chính sau:
- Welcome
- Login
- Register
- Home
- Order
- Product detail
- Promotion detail
- Cart / checkout
- Activity / Order tracking
- Profile / Setting / Account management
- Store selection
- Seed data screen

### 2.4 Phạm vi ngoài scope
Các chức năng dưới đây chưa được mô tả như requirement chính hoặc chưa được triển khai hoàn chỉnh trong giai đoạn hiện tại:
- Thanh toán online qua cổng ngân hàng / ví điện tử
- Hệ thống phân quyền admin nâng cao
- Quản lý kho tồn hàng đầu vào
- Tích hợp chat / AI / tin nhắn nội bộ
- Báo cáo doanh thu và thống kê admin chi tiết
- Phân loại thành viên / cấp bậc khách hàng mở rộng

---

## 3. Đặc tả người dùng

### 3.1 Vai trò người dùng

#### 3.1.1 Guest
- Chưa đăng nhập
- Có thể xem sản phẩm và khuyến mãi
- Không thể đặt hàng hoặc theo dõi đơn hàng cá nhân
- Có thể chuyển hướng sang màn hình đăng nhập/đăng ký

#### 3.1.2 Customer/Authenticated User
- Đã đăng nhập bằng Firebase Authentication
- Có thể xem thực đơn, giỏ hàng, khuyến mãi, đặt hàng, theo dõi đơn hàng
- Tích lũy DRIPS
- Có thể xem thông tin hồ sơ cá nhân và sửa mật khẩu

#### 3.1.3 Admin/Data Seeder
- Dùng cho môi trường phát triển hoặc quản trị dữ liệu mẫu
- Khởi tạo dữ liệu mặc định cho Products / Promotions

### 3.2 Người dùng mục tiêu
- Người dùng mua đồ uống nhanh, tiện lợi
- Học sinh, sinh viên, nhân viên văn phòng
- Khách hàng thường xuyên của cửa hàng

---

## 4. Các tính năng nghiệp vụ chính

### 4.1 Quản lý tài khoản
- Đăng ký tài khoản mới
- Đăng nhập bằng email và mật khẩu
- Khởi tạo hồ sơ user trong Firestore
- Đăng xuất
- Đổi mật khẩu
- Xem hồ sơ cá nhân

### 4.2 Quản lý danh mục sản phẩm
- Xem tất cả sản phẩm theo danh mục: TRÀ SỮA, FREEZE, CÀ PHÊ, TRÀ, KHÁC
- Xem thông tin sản phẩm: tên, mô tả, hình ảnh, size, giá
- Tìm kiếm thông qua thanh tìm kiếm
- Xem sản phẩm bán chạy

### 4.3 Quản lý khuyến mãi
- Hiển thị danh sách khuyến mãi đang hoạt động
- Nhấn vào chương trình để xem chi tiết
- Có thể áp dụng khuyến mãi khi đặt hàng nếu đáp ứng điều kiện
- Hệ thống có các loại khuyến mãi:
  - fixed: giảm tiền cố định
  - percent: giảm theo %
  - gift: tặng sản phẩm / mua đủ số lượng

### 4.4 Giỏ hàng và thanh toán
- Thêm/sửa/xóa mặt hàng trong giỏ
- Lưu size và số lượng
- Tính tổng tiền tạm tính
- Áp dụng ưu đãi
- Tính tổng thanh toán cuối cùng
- Tạo document đơn hàng trong Firestore

### 4.5 Đặt hàng và giao nhận
- Chọn cửa hàng
- Chọn hình thức nhận hàng: Tại quán / Mang về
- Chọn thời gian nhận hàng
- Chọn phương thức thanh toán (hiện tại: Tại quầy)
- Tạo đơn hàng và chuyển đến màn hình hoạt động

### 4.6 Theo dõi đơn hàng
- Xem đơn hàng đang đặt và lịch sử
- Hủy đơn nếu trạng thái là Đang chờ
- Xác nhận đã nhận hàng
- Cập nhật điểm DRIPS khi xác nhận

### 4.7 Điểm DRIPS
- Mỗi đơn hàng được tính tích lũy dựa trên tổng trước khuyến mãi
- Công thức hiện tại: floor(totalBeforeDiscount / 10000)
- Điểm được cộng vào hồ sơ User
- Tổng chi tiêu trước khuyến mãi được lưu trong User.totalSpent

---

## 5. Yêu cầu chức năng chi tiết

### FR-01: Quản lý đăng nhập
#### Mô tả
Hệ thống cho phép người dùng đăng nhập bằng email và mật khẩu.

#### Tiêu chí chấp nhận
- Nếu email hoặc mật khẩu bị bỏ trống, hệ thống hiển thị thông báo lỗi rõ ràng.
- Nếu thông tin không hợp lệ, hệ thống báo lỗi và không cho đăng nhập.
- Nếu đăng nhập thành công, hệ thống chuyển người dùng đến màn hình chính.

### FR-02: Quản lý đăng ký
#### Mô tả
Người dùng mới có thể tạo tài khoản.

#### Tiêu chí chấp nhận
- Hệ thống yêu cầu nhập thông tin hợp lệ.
- Tài khoản mới được lưu vào Firebase Auth và/hoặc Firestore.
- Sau khi đăng ký thành công, hệ thống đưa người dùng đến màn hình thích hợp.

### FR-03: Xem màn hình chính
#### Mô tả
Sau khi đăng nhập, hệ thống hiển thị banner, danh mục, khuyến mãi và sản phẩm nổi bật.

#### Tiêu chí chấp nhận
- Hiển thị tên người dùng nếu dữ liệu có sẵn.
- Hiển thị các khuyến mãi đang hoạt động.
- Hiển thị sản phẩm bán chạy theo tiêu chí IsBestSeller.
- Với người dùng khách, hiển thị cảnh báo rõ ràng về việc cần đăng nhập để đặt hàng.

### FR-04: Tìm kiếm và lọc sản phẩm
#### Mô tả
Người dùng có thể lọc sản phẩm theo danh mục và tìm theo tên.

#### Tiêu chí chấp nhận
- Tìm kiếm phân biệt chữ hoa/thường trong tên sản phẩm.
- Khi không có kết quả, hệ thống hiển thị danh sách rỗng hoặc trạng thái không có dữ liệu.
- Khi chuyển đổi danh mục, dữ liệu được cập nhật đúng.

### FR-05: Xem chi tiết sản phẩm
#### Mô tả
Người dùng có thể mở sản phẩm để xem mô tả, giá theo size và thêm vào giỏ.

#### Tiêu chí chấp nhận
- Giá được lấy theo size mặc định ưu tiên M nếu có; nếu không có thì S, sau đó L.
- Khi chọn size, hệ thống hiển thị đúng đơn giá tương ứng.
- Mỗi item giỏ hàng chứa thông tin productId, name, size, quantity, unitPrice.

### FR-06: Quản lý giỏ hàng
#### Mô tả
Giỏ hàng cho phép thêm, cập nhật và xóa sản phẩm.

#### Tiêu chí chấp nhận
- Nếu cùng sản phẩm và cùng size thì số lượng được cộng dồn.
- Nếu sản phẩm khác size thì hiển thị riêng rẽ.
- Tổng tiền được tính theo đơn giá x số lượng.
- Nút xóa giỏ hàng xóa toàn bộ dữ liệu giỏ và khuyến mãi đang áp dụng.

### FR-07: Quản lý khuyến mãi
#### Mô tả
Khuyến mãi được kiểm tra dưới nhiều loại khác nhau.

#### Loại khuyến mãi
- Fixed: giảm tiền cố định khi tổng giá trị đạt MinOrderValue
- Percent: giảm % giá trị đơn hàng theo DiscountAmount
- Gift: áp dụng khi tổng số lượng đạt MinQuantity

#### Tiêu chí chấp nhận
- Nếu điều kiện không đạt, khuyến mãi bị loại bỏ khỏi giỏ hàng.
- Nếu có nhiều khuyến mãi, hệ thống cần chọn và áp dụng đúng theo logic thiết kế.
- Khuyến mãi hiện tại được lưu trong Context `appliedPromotion`.

### FR-08: Chọn cửa hàng và phương thức nhận hàng
#### Mô tả
Người dùng chọn cửa hàng và cách nhận hàng trước khi thanh toán.

#### Tiêu chí chấp nhận
- Hệ thống lưu cửa hàng được chọn trong AsyncStorage.
- Hệ thống lưu phương thức giao hàng vào DeliveryContext.
- Nếu chưa chọn cửa hàng hoặc phương thức, màn hình checkout hiển thị trạng thái tương ứng.

### FR-09: Đặt hàng
#### Mô tả
Người dùng tạo đơn hàng từ giỏ hàng.

#### Tiêu chí chấp nhận
- Nếu chưa đăng nhập, hệ thống chặn thao tác đặt hàng.
- Đơn hàng được tạo trong Firestore collection `Orders`.
- Mỗi đơn hàng phải có thông tin: userId, items, store, method, time, promotion, totalBeforeDiscount, total, status, paymentMethod, createdAt.
- Sau khi đặt hàng thành công, giỏ hàng được xóa và chuyển hướng sang activity.

### FR-10: Theo dõi đơn hàng
#### Mô tả
Người dùng có thể xem đơn hàng của mình và cập nhật trạng thái.

#### Tiêu chí chấp nhận
- Nếu trạng thái là Đang chờ, người dùng có thể hủy đơn.
- Nếu trạng thái là Đang chờ, người dùng có thể xác nhận đã nhận hàng.
- Sau khi xác nhận, hệ thống cộng Drips và cập nhật totalSpent.

### FR-11: Quản lý DRIPS
#### Mô tả
Hệ thống lưu và hiển thị DRIPS cho tài khoản người dùng.

#### Tiêu chí chấp nhận
- Điểm DRIPS được cộng với công thức floor(totalBeforeDiscount / 10000).
- `totalSpent` được cộng số tiền trước khuyến mãi.
- Nếu đơn hàng bị hủy, không cộng DRIPS.

### FR-12: Quản lý hồ sơ người dùng
#### Mô tả
Người dùng có thể xem và chỉnh sửa thông tin cá nhân liên quan.

#### Tiêu chí chấp_accept
- Hệ thống hiển thị tên người dùng, thông tin tài khoản nếu có.
- Chuyển đổi trạng thái giữa guest và logged-in rõ ràng.
- Dữ liệu được lấy từ Firestore `Users`.

---

## 6. Yêu cầu phi chức năng

### NFR-01: Hiệu năng
- Tải dữ liệu sản phẩm / khuyến mãi trong thời gian hợp lý.
- Ứng dụng phải phản hồi tức thì trong các thao tác cơ bản như thêm vào giỏ, focus tìm kiếm, chuyển màn hình.
- Không có tình trạng lag rõ rệt khi thao tác trên giỏ hàng.

### NFR-02: Tính ổn định
- Không bị crash khi người dùng mở/đóng nhiều màn hình liên tiếp.
- Không mất trạng thái giỏ hàng khi quay lại màn hình.
- Không mất dữ liệu lựa chọn cửa hàng và giao hàng.

### NFR-03: Khả năng mở rộng
- Mô hình dữ liệu phải dễ mở rộng với nhiều loại sản phẩm, nhiều cửa hàng, nhiều khuyến mãi, nhiều trạng thái đơn hàng.
- Việc thêm loại khuyến mãi mới phải không phá vỡ logic hiện tại.

### NFR-04: Tương thích nền tảng
- Ứng dụng chạy ổn định trên Android và iOS thông qua Expo.
- Giao diện phản hồi tốt trên các kích thước màn hình khác nhau.

### NFR-05: Bảo mật
- Không lưu mật khẩu ở dạng plain text trong UI.
- Chỉ cho phép người dùng đã đăng nhập đặt hàng.
- Dữ liệu tài khoản được quản lý qua Firebase Authentication.

### NFR-06: Dữ liệu
- Hệ thống phải duy trì dữ liệu sản phẩm / đơn hàng / người dùng trong Firestore với cấu trúc nhất quán.
- Trường dữ liệu cần được kiểm tra null-safe để tránh crash khi thiếu dữ liệu.

### NFR-07: Khả năng bảo trì
- Mã nguồn nên tách rõ ràng theo thành phần: Auth, Cart, Store, Delivery, Screens, Services.
- Business logic khuyến mãi nên nằm ở nơi dễ kiểm thử và tái sử dụng.

---

## 7. Các mô hình dữ liệu chính

### 7.1 Collection `Products`
Mỗi sản phẩm có thể chứa các trường:
- id: string
- Name: string
- Description?: string
- ImageBase64?: string
- Category?: string
- IsBestSeller?: boolean
- Sizes?: { S?: number; M?: number; L?: number }

### 7.2 Collection `Promotions`
- id: string
- Title: string
- Description?: string
- DiscountAmount?: number | null
- MinOrderValue?: number
- MinQuantity?: number
- Terms?: string[]
- ExpiryDate?: string
- IsActive?: boolean
- ApplyMethod?: "manual" | "auto"
- DiscountType?: "fixed" | "percent" | "gift"

### 7.3 Collection `Users`
- uid / userId
- fullName
- email
- drips
- totalSpent
- thông tin tài khoản và trạng thái khác nếu được bổ sung

### 7.4 Collection `Orders`
- id: string
- userId: string
- items: array of item
  - id, name, size, qty, price
- store: object or null
- method: "Tại quán" | "Mang về"
- time: string or null
- promotion: object or null
- totalBeforeDiscount: number
- total: number
- status: "Đang chờ" | "Đã hủy" | "Đã nhận hàng"
- paymentMethod: "Tại quầy"
- createdAt: timestamp

### 7.5 Local Storage
- `selectedStore`: lưu cửa hàng đang chọn
- `deliveryMethod`: lưu cách nhận hàng

---

## 8. Quy tắc nghiệp vụ chính

### 8.1 Quy tắc giỏ hàng
- Một sản phẩm cùng `id` + `size` được gom vào 1 dòng giỏ hàng.
- Số lượng >= 1.
- Nếu số lượng giảm về 0, item bị xóa khỏi giỏ.
- Giá trị của mỗi item = `unitPrice * quantity`.

### 8.2 Quy tắc khuyến mãi
- Giá trị giảm fixed = `DiscountAmount`
- Giá trị giảm percent = `Math.floor(totalPrice * (DiscountAmount / 100))`
- Gift chỉ áp dụng khi `totalQty >= MinQuantity`
- Nếu không thỏa điều kiện, `appliedPromotion` bị xóa

### 8.3 Quy tắc DRIPS
- DRIPS được tính chỉ khi khách xác nhận nhận hàng.
- Công thức: `drips = floor(totalBeforeDiscount / 10000)`
- `totalSpent` = tổng giá trị trước khuyến mãi của các đơn hàng đã nhận

### 8.4 Quy tắc đặt hàng
- Không cho phép đặt hàng nếu chưa đăng nhập.
- Nếu chưa chọn cửa hàng, hệ thống vẫn có thể thông báo yêu cầu chọn hoàn tất trước khi thanh toán.
- Sau đặt hàng, đơn hàng phải được tạo với đầy đủ dữ liệu và trạng thái ban đầu là Đang chờ.

---

## 9. Luồng nghiệp vụ chính

### 9.1 Luồng đăng ký / đăng nhập
1. Người dùng vào màn hình Welcome
2. Chọn đăng ký hoặc đăng nhập
3. Nhập thông tin tài khoản
4. Hệ thống kiểm tra dữ liệu và xác thực Firebase
5. Nếu thành công: hiển thị Home
6. Nếu thất bại: báo lỗi và yêu cầu nhập lại

### 9.2 Luồng duyệt sản phẩm
1. Mở Home hoặc Order
2. Xem banner và khuyến mãi
3. Chọn danh mục
4. Tìm kiếm sản phẩm bằng từ khóa
5. Chọn sản phẩm để xem chi tiết
6. Chọn size và số lượng
7. Thêm vào giỏ

### 9.3 Luồng đặt hàng
1. Chọn cửa hàng
2. Chọn phương thức nhận hàng
3. Chọn thời gian nhận hàng
4. Kiểm tra giỏ hàng
5. Áp dụng khuyến mãi nếu phù hợp
6. Xem tổng tiền
7. Nhấn Đặt hàng
8. Hệ thống lưu đơn hàng
9. Chuyển đến Activity

### 9.4 Luồng quản lý khuyến mãi
1. Hệ thống lấy danh sách promotions từ Firestore
2. Kiểm tra điều kiện min order / min quantity
3. Nếu hợp lệ, hiển thị ưu đãi đang áp dụng
4. Nếu không hợp lệ, xóa ưu đãi khỏi giỏ

### 9.5 Luồng tích điểm DRIPS
1. Người dùng xem đơn hàng đang chờ
2. Chọn xác nhận đã nhận hàng
3. Hệ thống cập nhật trạng thái đơn hàng
4. Tính số DRIPS theo tổng tiền trước khuyến mãi
5. Cập nhật dữ liệu `drips` và `totalSpent` của User

---

## 10. Mô tả giao diện chính

### 10.1 Màn hình Welcome
- Chào mừng người dùng
- Chuyển hướng đến đăng nhập / đăng ký

### 10.2 Màn hình Login
- Ô nhập email
- Ô nhập mật khẩu
- Nút Đăng nhập
- Chuyển đến màn hình đăng ký

### 10.3 Màn hình Register
- Nhập thông tin tài khoản
- Tạo người dùng mới
- Điều hướng đến màn hình tương ứng

### 10.4 Màn hình Home
- Header
- Banner
- Tích điểm / Rewards
- Danh mục sản phẩm
- Khuyến mãi ngang
- Sản phẩm bán chạy
- Floating Cart Button

### 10.5 Màn hình Order
- Tìm kiếm tên món
- Lọc theo danh mục
- Hiển thị sản phẩm dạng list hoặc grid
- Hiển thị phương thức nhận hàng
- Bottom Action Bar

### 10.6 Màn hình Product Detail
- Hình ảnh sản phẩm
- Tên, mô tả
- Chọn size
- Chọn số lượng
- Thêm vào giỏ

### 10.7 Màn hình Checkout
- Thông tin cửa hàng
- Phương thức nhận hàng
- Thời gian đặt hàng
- Danh sách giỏ hàng
- Tạm tính
- Khuyến mãi
- Tổng thanh toán
- Nút Đặt hàng

### 10.8 Màn hình Activity
- Tab đơn hàng
- Tab DRIPS
- Nút hủy đơn / xác nhận đã nhận hàng

### 10.9 Màn hình Profile / Setting
- Hồ sơ người dùng
- Đổi mật khẩu
- Cài đặt ứng dụng

---

## 11. Ràng buộc dữ liệu và điều kiện lỗi

### 11.1 Điều kiện lỗi cần xử lý
- Email không hợp lệ
- Mật khẩu sai
- Thiếu dữ liệu user
- Không tìm thấy sản phẩm / khuyến mãi / đơn hàng
- Trạng thái Firestore không tồn tại
- Dữ liệu `selectedStore` null
- `method` null
- `time` null
- `DiscountAmount` null với loại promotion fixed hoặc percent

### 11.2 Xử lý lỗi cần thiết
- Hiển thị alert hoặc thông báo người dùng rõ ràng
- Không crash nếu Firebase trả về lỗi
- Không hiển thị dữ liệu rỗng mà không có thông báo phù hợp
- Dữ liệu local cần kiểm tra parse JSON trước khi đọc

---

## 12. Tiêu chí chấp nhận cho kiểm thử

### 12.1 Kiểm thử chức năng
- Đăng nhập thành công / thất bại đúng theo điều kiện
- Giỏ hàng cộng dồn đúng theo item và size
- Khuyến mãi áp dụng đúng khi đạt điều kiện
- Tổng tiền và giảm giá đúng theo quy tắc business
- Đơn hàng được lưu đúng collection và fields
- DRIPS được cộng đúng khi xác nhận nhận hàng

### 12.2 Kiểm thử giao diện
- Nội dung hiển thị đúng theo trạng thái guest và customer
- Layout không vỡ khi chuyển màn hình và scroll
- Text không bị cắt / tràn trong màn hình đặt hàng và activity

### 12.3 Kiểm thử dữ liệu
- Mỗi sản phẩm có `Name`, `Category`, `Sizes`
- Mỗi promotion có `Type`, `Title`, `DiscountAmount` phù hợp
- Mỗi đơn hàng có `status` hợp lệ

### 12.4 Kiểm thử ngoại lệ
- Không có đơn hàng nếu user chưa đăng nhập
- Không cộng điểm nếu đơn hàng bị hủy
- Không áp dụng khuyến mãi nếu điều kiện không đạt

---

## 13. Các rủi ro và mối nguy hiểm trong hệ thống

1. Khuyến mãi không được kiểm tra ổn định khi giỏ hàng thay đổi
2. `appliedPromotion` có thể bị null khi giỏ hàng đổi trạng thái
3. `selectedStore` lưu local nhưng không đồng bộ với màn hình checkout
4. `method` và `time` có thể null nếu user chưa chọn đầy đủ
5. `User` profile có thể không tồn tại trong Firestore
6. `DRIPS` tính theo totalBeforeDiscount có thể gây hiểu nhầm nếu UI hiển thị total sau khuyến mãi
7. Cần kiểm tra các collection Firestore có dữ liệu hợp lệ trước khi render UI

---

## 14. Ưu tiên phát triển

### Ưu tiên A - Phải có
- Đăng nhập / đăng ký
- Xem danh mục và sản phẩm
- Chọn sản phẩm / size / số lượng
- Giỏ hàng và checkout
- Tạo đơn hàng
- Đơn hàng và DRIPS

### Ưu tiên B - Nên có
- Màn hình profile, đổi mật khẩu
- Tìm kiếm nâng cao
- Theo dõi trạng thái đơn hàng kỹ hơn
- Khuyến mãi đa dạng hơn

### Ưu tiên C - Có thể phát triển sau
- Thanh toán online
- Chat hỗ trợ khách hàng
- Báo cáo doanh thu admin
- Phân quyền admin chi tiết
- Quản lý kho tồn

---

## 15. Phân tích sử dụng và kịch bản thành công

### Kịch bản 1: Khách hàng mới đặt hàng
- Khách vào ứng dụng, xem sản phẩm
- Chọn món, thêm vào giỏ
- Chọn cửa hàng và hình thức nhận hàng
- Đặt hàng thành công
- Hệ thống lưu đơn trên Firestore

### Kịch bản 2: Khách hàng có tài khoản cũ
- Đăng nhập
- Xem tên, giỏ hàng và hoạt động
- Đặt hàng và theo dõi trạng thái
- Xác nhận nhận hàng, được cộng DRIPS

### Kịch bản 3: Khách hàng không đạt điều kiện khuyến mãi
- Thêm trị giá thấp hơn min order
- Hệ thống tự động loại bỏ khuyến mãi
- Tổng thanh toán không giảm

---

## 16. Khả năng kiểm thử và thử nghiệm tiếp theo

Hệ thống hiện tại có thể thực hiện kiểm thử theo các lớp:
- Unit test cho logic tính tổng, khuyến mãi, DRIPS
- Integration test cho Firebase Auth + Firestore
- UI test cho các màn hình Login, Home, Checkout, Activity
- Regression test cho luồng đặt hàng từ đầu đến cuối

---

## 17. Kết luận

Aplikasi TELIET App là một hệ thống bán đồ uống di động với các chức năng cơ bản từ duyệt sản phẩm, quản lý giỏ hàng, áp dụng khuyến mãi, đặt hàng cho tới theo dõi đơn hàng và tích điểm DRIPS. Hệ thống hiện nay đã đóng vai trò như một ứng dụng thương mại điện tử mobile nhẹ, phù hợp với mô hình point-of-sale và bán hàng hiện đại.

Đặc tả này được xây dựng để làm căn cứ cho:
- Phát triển tiếp theo
- Kiểm thử chức năng
- Kiểm thử hồi quy
- Đánh giá độ hoàn chỉnh của hệ thống
- Mở rộng chức năng trong giai đoạn sau

---

## 18. Phụ lục A: Từ điển thuật ngữ
- DRIPS: hệ thống tích điểm khách hàng dựa trên tổng tiền chi tiêu
- Guest: người dùng chưa đăng nhập
- Cart: giỏ hàng
- Order: đơn hàng
- Promotion: chương trình khuyến mãi
- Firestore: cơ sở dữ liệu NoSQL dùng cho lưu dữ liệu ứng dụng
- Expo: framework phát triển ứng dụng React Native

## 19. Phụ lục B: Tài liệu tham chiếu nền tảng
- [README.md](README.md)
- [context/AuthContext.tsx](context/AuthContext.tsx)
- [context/CartContext.tsx](context/CartContext.tsx)
- [context/StoreContext.tsx](context/StoreContext.tsx)
- [context/DeliveryContext.tsx](context/DeliveryContext.tsx)
- [app/(tabs)/home.tsx](app/(tabs)/home.tsx)
- [app/(tabs)/order.tsx](app/(tabs)/order.tsx)
- [app/checkout.tsx](app/checkout.tsx)
- [app/(tabs)/activity.tsx](app/(tabs)/activity.tsx)
- [backend/productService.ts](backend/productService.ts)
- [backend/promotionService.ts](backend/promotionService.ts)

---

# Phiên bản tài liệu
- Phiên bản: 1.0
- Ngày: 2026-11-02
- Trạng thái: Draft / Baseline requirement specification
