import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function LoginScreen({
  onNavigate,
  onAuthSuccess,
  registeredUsers,
}) {
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = () => {
    const cleanInput = emailOrPhone.trim().toLowerCase();

    if (!cleanInput || !password.trim()) {
      Alert.alert(
        "Missing Fields",
        "Please enter your registered email/phone and password."
      );
      return;
    }

    const matchedUser = registeredUsers.find(
      (u) =>
        (u.email.toLowerCase() === cleanInput || u.phone === cleanInput) &&
        u.password === password
    );

    if (!matchedUser) {
      Alert.alert(
        "Login Failed ❌",
        "Invalid credentials or account not registered yet. Please register with OTP first."
      );
      return;
    }

    onAuthSuccess(matchedUser);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <TouchableOpacity onPress={() => onNavigate("landing")}>
          <Text style={styles.backText}>← Back to Welcome</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Welcome Back</Text>
        <Text style={styles.subtitle}>
          Sign in with your verified ToLetHub account.
        </Text>

        <Text style={styles.label}>Email Address or Mobile Number</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter registered email or phone"
          autoCapitalize="none"
          value={emailOrPhone}
          onChangeText={setEmailOrPhone}
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity style={styles.submitButton} onPress={handleLogin}>
          <Text style={styles.submitText}>Login →</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.switchRow}
          onPress={() => onNavigate("register")}
        >
          <Text style={styles.switchText}>
            Don't have an account?{" "}
            <Text style={styles.switchLink}>Register with OTP</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  content: { padding: 22, flex: 1, justifyContent: "center" },
  backText: { color: "#1D4ED8", fontWeight: "700", fontSize: 13, marginBottom: 20 },
  title: { fontSize: 26, fontWeight: "900", color: "#0F172A" },
  subtitle: { fontSize: 13, color: "#64748B", marginTop: 6, marginBottom: 22 },
  label: { fontSize: 12, fontWeight: "700", color: "#0F172A", marginBottom: 8, marginTop: 12 },
  input: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 13,
    color: "#0F172A",
  },
  submitButton: {
    backgroundColor: "#1D4ED8",
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 26,
  },
  submitText: { color: "#FFFFFF", fontWeight: "800", fontSize: 14 },
  switchRow: { marginTop: 20, alignItems: "center" },
  switchText: { color: "#64748B", fontSize: 13 },
  switchLink: { color: "#1D4ED8", fontWeight: "800" },
});