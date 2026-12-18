import { useLocalSearchParams, useRouter } from "expo-router";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import React, { useState } from "react";
import { Alert, Button, Text, TextInput, View } from "react-native";
import { auth, db } from "../config/firebaseConfig";
import { registerWithEmail } from "../services/authHandlers";
export default function RegisterScreen() {
  const router = useRouter();
  const { email: initialEmail } = useLocalSearchParams<{ email?: string }>();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState(initialEmail || "");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");

  const handleRegister = async () =>
    registerWithEmail({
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
    });

  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 20 }}>
      <Text style={{ fontSize: 20, fontWeight: "bold", marginBottom: 20 }}>
        Đăng ký bằng Email
      </Text>

      <TextInput
        testID="register-full-name"
        placeholder="Họ tên"
        value={fullName}
        onChangeText={setFullName}
        style={{ borderBottomWidth: 1, marginBottom: 16 }}
      />

      <TextInput
        testID="register-email"
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        style={{ borderBottomWidth: 1, marginBottom: 16 }}
      />

      <TextInput
        testID="register-password"
        placeholder="Mật khẩu"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        style={{ borderBottomWidth: 1, marginBottom: 16 }}
      />

      <TextInput
        testID="register-phone"
        placeholder="Số điện thoại"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        style={{ borderBottomWidth: 1, marginBottom: 16 }}
      />

      <Button testID="register-submit" title="Đăng ký" onPress={handleRegister} />
    </View>
  );
}
