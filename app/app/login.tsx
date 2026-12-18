import { useAuth } from "@/context/AuthContext"; // import context
import { useRouter } from "expo-router";
import { signInWithEmailAndPassword } from "firebase/auth";
import React, { useState } from "react";
import { Alert, Button, Image, Text, TextInput, TouchableOpacity, View } from "react-native";
import { auth } from "../config/firebaseConfig";
import { loginWithEmail } from "../services/authHandlers";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();
  const { user } = useAuth(); // lấy trạng thái user từ context

  const handleLogin = async () =>
    loginWithEmail({ email, password, auth, signInWithEmailAndPassword, Alert, router });

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 20 }}>
      {/* Logo */}
      <Image
        source={require("@/assets/images/logo_TELIET.png")}
        style={{ width: 120, height: 120, marginBottom: 20 }}
        resizeMode="contain"
      />

      {/* Tiêu đề */}
      <Text style={{ fontSize: 24, fontWeight: "bold", marginBottom: 20 }}>
        Đăng nhập
      </Text>

      {/* Ô nhập email */}
      <TextInput
        testID="login-email"
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          borderRadius: 8,
          padding: 10,
          width: "100%",
          marginBottom: 16,
        }}
      />

      {/* Ô nhập mật khẩu */}
      <TextInput
        testID="login-password"
        placeholder="Mật khẩu"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          borderRadius: 8,
          padding: 10,
          width: "100%",
          marginBottom: 16,
        }}
      />

      {/* Nút đăng nhập */}
      <Button testID="login-submit" title="Đăng nhập" onPress={handleLogin} />

      {/* Link đăng ký */}
      <TouchableOpacity testID="login-register" onPress={() => router.push("/register")} style={{ marginTop: 20 }}>
        <Text style={{ fontSize: 14, color: "#555" }}>
          Chưa có tài khoản? <Text style={{ color: "#d00000" }}>Đăng ký</Text>
        </Text>
      </TouchableOpacity>
    </View>
  );
}
