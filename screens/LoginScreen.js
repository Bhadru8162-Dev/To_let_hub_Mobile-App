import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  Alert,
  ActivityIndicator,
  ScrollView,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebaseConfig";

export default function LoginScreen({ onNavigate, onAuthSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
      const userCredential = await signInWithEmailAndPassword(
        auth,
        cleanEmail,
        password
      );
      const firebaseUser = userCredential.user;

      let userData = {
        uid: firebaseUser.uid,
        name: firebaseUser.displayName || cleanEmail.split("@")[0],
        email: firebaseUser.email,
        phone: "",
        role: "Tenant",
      };

      // Safely fetch Firestore profile without blocking navigation if rules are still pending
      try {
        const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
        if (userDoc.exists()) {
          userData = { ...userData, ...userDoc.data() };
        }
      } catch (firestoreErr) {
        console.log("Profile fetch fallback used:", firestoreErr.message);
      }

      setLoading(false);
      onAuthSuccess(userData);
    } catch (error) {
      setLoading(false);
      let message = "Invalid email or password. Please try again.";
      if (
        error.code === "auth/user-not-found" ||
        error.code === "auth/invalid-credential" ||
        error.code === "auth/wrong-password"
      ) {
        message =
          "Incorrect email or password. Please check your details or create an account first.";
      } else if (error.code === "auth/invalid-email") {
        message = "Please enter a valid email address.";
      } else if (error.code === "auth/too-many-requests") {
        message = "Too many failed attempts. Please wait a moment and try again.";
      }
      Alert.alert("Login Failed", message);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#0B1120" barStyle="light-content" />

      <ScrollView
        contentContainerStyle={styles.scrollCenter}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.authCard}>
          {/* TOP BACK & BRAND */}
          <View style={styles.topRow}>
            <Pressable
              onPress={() => onNavigate("landing")}
              style={({ hovered }) => [
                styles.backPill,
                hovered && { backgroundColor: "#E2E8F0" },
              ]}
            >
              <Text style={styles.backText}>← Home</Text>
            </Pressable>

            <View style={styles.brandChip}>
              <Text style={styles.brandChipText}>🏠 ToLetHub</Text>
            </View>
          </View>

          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>
            Sign in to access Hyderabad rentals, saved homes, and owner tools.
          </Text>

          <Text style={styles.label}>Email Address</Text>
          <TextInput
            style={styles.input}
            placeholder="example@email.com"
            placeholderTextColor="#94A3B8"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
            editable={!loading}
          />

          <Text style={styles.label}>Password</Text>
          <View style={styles.passwordWrap}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Enter your password"
              placeholderTextColor="#94A3B8"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
              editable={!loading}
            />
            <Pressable
              onPress={() => setShowPassword(!showPassword)}
              style={styles.eyeBtn}
            >
              <Text style={styles.eyeText}>
                {showPassword ? "Hide" : "Show"}
              </Text>
            </Pressable>
          </View>

          <Pressable
            onPress={handleLogin}
            disabled={loading}
            style={({ hovered, pressed }) => [
              styles.submitButton,
              hovered && styles.submitButtonHover,
              pressed && { transform: [{ scale: 0.98 }] },
              loading && { opacity: 0.7 },
            ]}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitText}>Sign In to Dashboard →</Text>
            )}
          </Pressable>

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>NEW TO TOLETHUB?</Text>
            <View style={styles.dividerLine} />
          </View>

          <Pressable
            onPress={() => onNavigate("register")}
            style={({ hovered }) => [
              styles.secondaryBtn,
              hovered && { backgroundColor: "#EFF6FF", borderColor: "#2563EB" },
            ]}
          >
            <Text style={styles.secondaryBtnText}>Create Account →</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0B1120" },
  scrollCenter: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  authCard: {
    width: "100%",
    maxWidth: 440,
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 26,
    elevation: 8,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  backPill: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9,
  },
  backText: { color: "#0F172A", fontWeight: "800", fontSize: 12 },
  brandChip: {
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 20,
  },
  brandChipText: { color: "#1D4ED8", fontWeight: "900", fontSize: 12 },
  title: { fontSize: 26, fontWeight: "900", color: "#0F172A" },
  subtitle: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 6,
    marginBottom: 18,
    lineHeight: 19,
  },
  label: {
    fontSize: 12,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 13,
    color: "#0F172A",
  },
  passwordWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingRight: 10,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 13,
    color: "#0F172A",
  },
  eyeBtn: { paddingHorizontal: 8, paddingVertical: 6 },
  eyeText: { color: "#2563EB", fontWeight: "800", fontSize: 12 },
  submitButton: {
    backgroundColor: "#2563EB",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 24,
  },
  submitButtonHover: { backgroundColor: "#1D4ED8" },
  submitText: { color: "#FFFFFF", fontWeight: "800", fontSize: 14 },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 18,
    gap: 10,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: "#E2E8F0" },
  dividerText: { fontSize: 10, fontWeight: "800", color: "#94A3B8" },
  secondaryBtn: {
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    backgroundColor: "#F8FAFC",
  },
  secondaryBtnText: { color: "#0F172A", fontWeight: "800", fontSize: 13 },
});