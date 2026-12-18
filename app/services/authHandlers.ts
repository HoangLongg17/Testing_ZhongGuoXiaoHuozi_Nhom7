import type { Auth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import type { Firestore, doc, setDoc } from "firebase/firestore";

type AlertAction = { text: string; onPress?: () => void };

type AlertPort = {
  alert: (title: string, message: string, buttons?: AlertAction[]) => void;
};

type AuthRouter = {
  push: (path: "/home" | "/login") => void;
};

type LoginInput = {
  email: string;
  password: string;
  auth: Auth;
  signInWithEmailAndPassword: typeof signInWithEmailAndPassword;
  Alert: AlertPort;
  router: AuthRouter;
};

type RegisterInput = {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  auth: Auth;
  db: Firestore;
  createUserWithEmailAndPassword: typeof createUserWithEmailAndPassword;
  doc: typeof doc;
  setDoc: typeof setDoc;
  Alert: AlertPort;
  router: AuthRouter;
};

export async function loginWithEmail({
  email,
  password,
  auth,
  signInWithEmailAndPassword,
  Alert,
  router,
}: LoginInput): Promise<void> {
  if (!email || !password) {
    Alert.alert("Lỗi", "Vui lòng nhập email và mật khẩu");
    return;
  }

  try {
    // Đăng nhập bằng Firebase Auth
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Lúc này AuthContext sẽ tự động cập nhật user nhờ onAuthStateChanged
    Alert.alert("Chúc mừng", `Đăng nhập thành công với email: ${user.email}`, [
      {
        text: "OK",
        onPress: () => router.push("/home"),
      },
    ]);
  } catch (error: any) {
    Alert.alert("Lỗi", error.message || "Đăng nhập thất bại");
  }
}

export async function registerWithEmail({
  fullName,
  email,
  password,
  phone,
  auth,
  db,
  createUserWithEmailAndPassword,
  doc,
  setDoc,
  Alert,
  router,
}: RegisterInput): Promise<void> {
  if (!fullName.trim() || !email || !password || !phone) {
    Alert.alert("Lỗi", "Vui lòng nhập đầy đủ thông tin");
    return;
  }

  const normalizedFullName = fullName.trim();

  try {
    // Đăng ký bằng Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Lưu thêm thông tin vào Firestore
    await setDoc(doc(db, "Users", user.uid), {
      fullName: normalizedFullName,
      email,
      phone,
      createdAt: new Date(),
    });

    Alert.alert("Chúc mừng", "Bạn đã đăng ký thành công", [
      { text: "OK", onPress: () => router.push("/login") },
    ]);
  } catch (error: any) {
    if (error.code === "auth/email-already-in-use") {
      Alert.alert("Lỗi", "Email này đã được sử dụng. Vui lòng chọn email khác.");
    } else if (error.code === "auth/invalid-email") {
      Alert.alert("Lỗi", "Địa chỉ email không hợp lệ.");
    } else {
      Alert.alert("Lỗi", error.message || "Đăng ký thất bại");
    }
  }
}
