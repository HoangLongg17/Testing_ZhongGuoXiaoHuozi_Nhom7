# Firebase Emulator cho TELIET

Repo đang dùng Firebase JavaScript SDK. Cấu hình Firebase được đọc từ
`.env.local`, file này bị Git ignore. Nếu clone repo mới, copy `.env.example`
sang `.env.local` rồi điền Firebase Web app config của nhóm. Emulator chỉ bật
khi `EXPO_PUBLIC_USE_FIREBASE_EMULATOR=true`; khi đó Auth/Firestore dùng project
ID `demo-teliet-test` và dữ liệu được giữ cục bộ.

## Cài lần đầu

1. Nếu chưa có `.env.local`, tạo file từ mẫu rồi điền các giá trị Firebase:

   ```powershell
   Copy-Item .env.example .env.local
   ```

2. Cài Node.js, Java JDK được Firebase CLI hỗ trợ và Firebase CLI:

   ```powershell
   npm install -g firebase-tools
   firebase --version
   java -version
   ```

3. Trong thư mục repo, khởi động Auth Emulator và Firestore Emulator:

   ```powershell
   npm run emulators
   ```

   Lần đầu Firebase CLI có thể tải các emulator. Giữ terminal này mở khi chạy
   app. Mở giao diện dữ liệu ở <http://127.0.0.1:4000>.

## Chạy app trỏ tới Emulator

Mở terminal thứ hai trong `D:\CoffeeApp`.

PowerShell:

```powershell
$env:EXPO_PUBLIC_USE_FIREBASE_EMULATOR = "true"
npm start -- --clear
```

Git Bash:

```bash
EXPO_PUBLIC_USE_FIREBASE_EMULATOR=true npm start -- --clear
```

Trong Android Emulator, app kết nối tới máy tính qua `10.0.2.2`. Trên iOS
Simulator hoặc Expo web, app dùng `127.0.0.1`.

Nếu chạy trên điện thoại thật, chỉ làm các bước sau trên mạng riêng đáng tin
cậy: đặt `EXPO_PUBLIC_FIREBASE_EMULATOR_HOST` thành IP LAN của máy tính, đổi
host của Auth và Firestore trong `firebase.json` sang `0.0.0.0`, khởi động lại
emulator và cho phép các cổng `9099`/`8080` qua Windows Firewall. Không mở các
cổng này trên mạng công cộng.

Để tắt emulator mode trong PowerShell, đóng terminal hiện tại hoặc chạy:

```powershell
Remove-Item Env:EXPO_PUBLIC_USE_FIREBASE_EMULATOR
```

## Phạm vi và lưu ý

- Firebase Emulator và Android Emulator là hai chương trình riêng. Lệnh trên
  chỉ khởi chạy Auth, Firestore và Emulator UI; app vẫn cần Expo Go, web hoặc
  Android/iOS Simulator để mở giao diện.
- Firebase CLI project mặc định là `demo-teliet-test`; script cũng truyền ID
  này rõ ràng để tránh chọn nhầm project thật.
- Firestore Emulator hiện chưa được gắn file Security Rules. Firebase mặc định
  cho phép đọc/ghi trong emulator khi rules chưa được cấu hình. Dữ liệu vẫn ở
  môi trường local; không dùng emulator này làm bằng chứng kiểm thử Security
  Rules và không triển khai cấu hình này lên production.
- Khi biến emulator bật, config thay project ID và storage bucket bằng giá trị
  demo, đồng thời Auth/Firestore được kết nối trực tiếp tới emulator. Repo hiện
  chỉ cấu hình emulator cho hai dịch vụ này. Khi biến không bật, code tiếp tục
  dùng Firebase config trong `.env.local`.
- `EXPO_PUBLIC_*` được Expo chèn vào JavaScript client bundle khi build. `.env.local`
  giúp không commit cấu hình vào Git, nhưng không biến Firebase client config
  thành bí mật. Không đặt service-account key, Admin SDK credential hoặc mật
  khẩu production trong các biến này.
- Dữ liệu emulator mặc định được xóa khi emulator dừng. Không thêm mật khẩu
  production hoặc dữ liệu cá nhân vào bộ dữ liệu thử nghiệm.
