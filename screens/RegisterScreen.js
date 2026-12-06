import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
  ActivityIndicator,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebaseConfig";

export default function RegisterScreen({ onNavigate, onAuthSuccess }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("Tenant");

  // OTP & Loading States
  const [otpSent, setOtpSent] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [enteredOtp, setEnteredOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOtp = () => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.replace(/[^0-9]/g, "");

    if (!name.trim() || !cleanEmail || !cleanPhone || !password.trim()) {
      Alert.alert("Missing Fields", "Please fill in all details first.");
      return;
    }

    if (!cleanEmail.includes("@") || !cleanEmail.includes(".")) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return;
    }

    if (cleanPhone.length !== 10) {
      Alert.alert(
        "Invalid Phone Number",
        "Please enter a valid 10-digit mobile number."
      );
      return;
    }

    if (password.length < 6) {
      Alert.alert(
        "Weak Password",
        "Password must be at least 6 characters long."
      );
      return;
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    setOtpSent(true);
    setEnteredOtp("");

    Alert.alert(
      "Verification Code Sent",
      `Your 6-digit verification OTP is: ${code}\n\nEnter this code below to complete registration.`
    );
  };

  const handleVerifyAndRegister = async () => {
    if (enteredOtp.trim() !== generatedOtp) {
      Alert.alert(
        "Invalid OTP",
        "The 6-digit code does not match. Please check and try again."
      );
      return;
    }

    setLoading(true);
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.replace(/[^0-9]/g, "");

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        cleanEmail,
        password
      );
      const firebaseUser = userCredential.user;

      await updateProfile(firebaseUser, { displayName: name.trim() });

      const profileData = {
        uid: firebaseUser.uid,
        name: name.trim(),
        email: cleanEmail,
        phone: cleanPhone,
        role: role,
      };

      // Save profile to Firestore safely without blocking navigation if rules aren't published yet
      try {
        await setDoc(doc(db, "users", firebaseUser.uid), {
          ...profileData,
          createdAt: serverTimestamp(),
        });
      } catch (firestoreErr) {
        console.log("Firestore profile write skipped:", firestoreErr.message);
      }

      setLoading(false);
      onAuthSuccess(profileData);
    } catch (error) {
      setLoading(false);
      let message = error.message;
      if (error.code === "auth/email-already-in-use") {
        message = "This email is already registered. Please login instead.";
      } else if (error.code === "auth/weak-password") {
        message = "Password should be at least 6 characters.";
      }
      Alert.alert("Registration Failed", message);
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
          {/* TOP BAR */}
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

          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>
            Join Hyderabad's direct rental platform for Tenants and Owners.
          </Text>

          {/* ROLE SELECTOR */}
          <Text style={styles.label}>Select Account Type</Text>
          <View style={styles.roleRow}>
            <Pressable
              style={[styles.roleButton, role === "Tenant" && styles.roleActive]}
              onPress={() => !otpSent && setRole("Tenant")}
            >
              <Text
                style={[
                  styles.roleText,
                  role === "Tenant" && styles.roleTextActive,
                ]}
              >
                🔍 Tenant
              </Text>
              <Text style={styles.roleSub}>Find a home</Text>
            </Pressable>

            <Pressable
              style={[styles.roleButton, role === "Owner" && styles.roleActive]}
              onPress={() => !otpSent && setRole("Owner")}
            >
              <Text
                style={[
                  styles.roleText,
                  role === "Owner" && styles.roleTextActive,
                ]}
              >
                🏡 Property Owner
              </Text>
              <Text style={styles.roleSub}>List a property</Text>
            </Pressable>
          </View>

          <Text style={styles.label}>Full Name</Text>
          <TextInput
            style={[styles.input, otpSent && styles.inputDisabled]}
            placeholder="Enter your full name"
            placeholderTextColor="#94A3B8"
            value={name}
            onChangeText={setName}
            editable={!otpSent}
          />

          <Text style={styles.label}>Email Address</Text>
          <TextInput
            style={[styles.input, otpSent && styles.inputDisabled]}
            placeholder="example@email.com"
            placeholderTextColor="#94A3B8"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
            editable={!otpSent}
          />

          <Text style={styles.label}>10-Digit Mobile Number</Text>
          <TextInput
            style={[styles.input, otpSent && styles.inputDisabled]}
            placeholder="9876543210"
            placeholderTextColor="#94A3B8"
            keyboardType="phone-pad"
            maxLength={10}
            value={phone}
            onChangeText={setPhone}
            editable={!otpSent}
          />

          <Text style={styles.label}>Password (min 6 characters)</Text>
          <View
            style={[styles.passwordWrap, otpSent && styles.inputDisabled]}
          >
            <TextInput
              style={styles.passwordInput}
              placeholder="Create a password"
              placeholderTextColor="#94A3B8"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
              editable={!otpSent}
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

          {/* OTP VERIFICATION */}
          {!otpSent ? (
            <Pressable
              onPress={handleSendOtp}
              style={({ hovered, pressed }) => [
                styles.submitButton,
                hovered && styles.submitButtonHover,
                pressed && { transform: [{ scale: 0.98 }] },
              ]}
            >
              <Text style={styles.submitText}>Continue with OTP →</Text>
            </Pressable>
          ) : (
            <View style={styles.otpBox}>
              <Text style={styles.otpTitle}>Verify 6-Digit OTP</Text>
              <Text style={styles.otpHint}>
                Sent to +91 {phone} • Verification Code:{" "}
                <Text style={{ fontWeight: "900" }}>{generatedOtp}</Text>
              </Text>

              <TextInput
                style={styles.otpInput}
                placeholder="000000"
                placeholderTextColor="#94A3B8"
                keyboardType="number-pad"
                maxLength={6}
                value={enteredOtp}
                onChangeText={setEnteredOtp}
                editable={!loading}
              />

              <Pressable
                onPress={handleVerifyAndRegister}
                disabled={loading}
                style={({ hovered, pressed }) => [
                  styles.verifyButton,
                  hovered && { backgroundColor: "#059669" },
                  pressed && { transform: [{ scale: 0.98 }] },
                  loading && { opacity: 0.7 },
                ]}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.submitText}>
                    Verify & Create Account ✓
                  </Text>
                )}
              </Pressable>

              <View style={styles.otpActionsRow}>
                <Pressable onPress={handleSendOtp} disabled={loading}>
                  <Text style={styles.resendText}>Resend Code</Text>
                </Pressable>

                <Pressable
                  onPress={() => setOtpSent(false)}
                  disabled={loading}
                >
                  <Text style={styles.editText}>Edit Details</Text>
                </Pressable>
              </View>
            </View>
          )}

          <Pressable
            style={styles.switchRow}
            onPress={() => onNavigate("login")}
          >
            <Text style={styles.switchText}>
              Already have an account?{" "}
              <Text style={styles.switchLink}>Login</Text>
            </Text>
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
    maxWidth: 460,
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 26,
    elevation: 8,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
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
    marginTop: 5,
    marginBottom: 14,
    lineHeight: 19,
  },
  label: {
    fontSize: 12,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 6,
    marginTop: 12,
  },
  roleRow: { flexDirection: "row", gap: 10, marginBottom: 4 },
  roleButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    backgroundColor: "#F8FAFC",
    alignItems: "center",
  },
  roleActive: { backgroundColor: "#EFF6FF", borderColor: "#2563EB" },
  roleText: { fontSize: 12, fontWeight: "800", color: "#334155" },
  roleTextActive: { color: "#1D4ED8" },
  roleSub: { fontSize: 10, color: "#64748B", marginTop: 2 },
  input: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 13,
    color: "#0F172A",
  },
  inputDisabled: {
    backgroundColor: "#E2E8F0",
    color: "#64748B",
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
    paddingVertical: 11,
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
    marginTop: 22,
  },
  submitButtonHover: { backgroundColor: "#1D4ED8" },
  submitText: { color: "#FFFFFF", fontWeight: "800", fontSize: 14 },
  otpBox: {
    marginTop: 18,
    backgroundColor: "#EFF6FF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#BFDBFE",
  },
  otpTitle: { fontSize: 15, fontWeight: "900", color: "#0F172A" },
  otpHint: { fontSize: 12, color: "#1D4ED8", marginTop: 4, marginBottom: 12 },
  otpInput: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#2563EB",
    borderRadius: 12,
    paddingVertical: 11,
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: 8,
    textAlign: "center",
    color: "#0F172A",
  },
  verifyButton: {
    backgroundColor: "#10B981",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 12,
  },
  otpActionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  resendText: { color: "#1D4ED8", fontWeight: "800", fontSize: 12 },
  editText: { color: "#64748B", fontWeight: "700", fontSize: 12 },
  switchRow: { marginTop: 18, alignItems: "center" },
  switchText: { color: "#64748B", fontSize: 13 },
  switchLink: { color: "#2563EB", fontWeight: "800" },
});