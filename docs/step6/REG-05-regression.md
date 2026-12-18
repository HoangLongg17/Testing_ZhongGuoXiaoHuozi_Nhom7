# Step 6 — BUG-REG-01 / TC-REG-05

**Người phụ trách:** Nguyễn Lương Hoàng Long  
**Issue:** [#7 — Chấp nhận họ tên chỉ gồm khoảng trắng](https://github.com/HoangLongg17/Testing_ZhongGuoXiaoHuozi_Nhom7/issues/7)  
**Trạng thái:** bản sửa đã qua unit regression; xác nhận UI/Firebase Emulator đang chờ chạy thủ công.

## Vòng đời lỗi và kiểm thử xác nhận

1. **Baseline:** `TC-REG-05` trên App 1.0.0, HEAD `f36e26f` ghi nhận đăng ký thành công với `fullName=" "`; GitHub Issue #7 được mở.
2. **Regression trước sửa:** chạy `npm run test:whitebox --prefix app -- --testNamePattern="whitespace-only full name"` trên hành vi cũ. Test thất bại như dự kiến: `createUserWithEmailAndPassword` được gọi 1 lần thay vì 0.
3. **Sửa lỗi:** từ chối `fullName` sau `trim()` và lưu tên đã chuẩn hóa; test cũng xác nhận tên hợp lệ có khoảng trắng hai đầu được trim khi lưu profile.
4. **Unit retest sau sửa:** `npm run test:whitebox:coverage --prefix app` — 17/17 Pass. Istanbul: statements 26/26, branches 18/18, functions 4/4, lines 26/26 (đều 100%).
5. **Xác nhận còn lại:** chạy lại TC-REG-05 trên Android/Expo Go với Firebase Emulator, kiểm tra không tạo Auth user và document `Users`; cập nhật Issue #7 sau khi có kết quả.

## Phân tích 5 Whys

1. Tại sao tên chỉ có khoảng trắng được chấp nhận? Vì kiểm tra cũ dùng `!fullName`, chuỗi khoảng trắng là truthy.
2. Tại sao chuỗi đó truthy? Vì nó có độ dài lớn hơn 0 dù không chứa ký tự tên.
3. Tại sao kiểm tra không nhận ra tên trống? Đầu vào chưa được trim trước khi kiểm tra.
4. Tại sao thiếu trường hợp này? Dữ liệu kiểm thử trước đó chưa có biến thể chỉ gồm khoảng trắng.
5. Nguyên nhân gốc: thiếu chuẩn hóa đầu vào và thiếu ca biên cho trường họ tên.

**Ghi chú yêu cầu:** SRS FR-02 chỉ mô tả thông tin đăng ký phải hợp lệ, chưa nêu rõ quy tắc trim họ tên. Coi chuỗi khoảng trắng là không hợp lệ là tiêu chí nhóm đề xuất; nhóm cần thống nhất cách hiểu này.
