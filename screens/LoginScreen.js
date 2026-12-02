import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebaseConfig";

export default function LoginScreen({ onNavigate, onAuthSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password.trim()) {
      Alert.alert(
        "Missing Fields",
        "Please enter your registered email and password."
      );
      return;
    }

    setLoading(true);
    try {
      // 1. Verify credentials with Firebase Authentication
      const userCredential = await signInWithEmailAndPassword(
        auth,
        cleanEmail,
        password
      );
      const firebaseUser = userCredential.user;

      // 2. Fetch user's saved profile from Cloud Firestore
      const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));

      let userData = {
        uid: firebaseUser.uid,
        name: firebaseUser.displayName || cleanEmail.split("@")[0],
        email: firebaseUser.email,
        phone: "",
        role: "Tenant",
      };

      if (userDoc.exists()) {
        userData = { ...userData, ...userDoc.data() };
      }

      setLoading(false);
      onAuthSuccess(userData);
    } catch (error) {
      setLoading(false);
      let message = "Invalid email or password. Please try again.";
      if (
        error.code === "auth/user-not-found" ||
        error.code === "auth/invalid-credential"
      ) {
        message =
          "Account not found or wrong password. Please check your details or register first.";
      } else if (error.code === "auth/invalid-email") {
        message = "Please enter a valid email address.";
      }
      Alert.alert("Login Failed ❌", message);
    }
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

        <Text style={styles.label}>Registered Email Address</Text>
        <TextInput
          style={styles.input}
          placeholder="example@email.com"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
          editable={!loading}
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          editable={!loading}
        />

        <TouchableOpacity
          style={[styles.submitButton, loading && { opacity: 0.7 }]}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitText}>Login →</Text>
          )}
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