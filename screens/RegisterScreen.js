import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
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
      "OTP Sent! 📩",
      `Your 6-digit verification code is: ${code}\n\nEnter this code below to verify and save your account.`
    );
  };

  const handleVerifyAndRegister = async () => {
    if (enteredOtp.trim() !== generatedOtp) {
      Alert.alert(
        "Invalid OTP ❌",
        "The 6-digit OTP you entered does not match. Please try again."
      );
      return;
    }

    setLoading(true);
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.replace(/[^0-9]/g, "");

    try {
      // 1. Create account in Firebase Authentication
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        cleanEmail,
        password
      );
      const firebaseUser = userCredential.user;

      await updateProfile(firebaseUser, { displayName: name.trim() });

      // 2. Save full user profile in Cloud Firestore
      const profileData = {
        uid: firebaseUser.uid,
        name: name.trim(),
        email: cleanEmail,
        phone: cleanPhone,
        role: role,
        createdAt: serverTimestamp(),
      };

      await setDoc(doc(db, "users", firebaseUser.uid), profileData);

      setLoading(false);
      Alert.alert(
        "Account Verified! 🎉",
        `Welcome to ToLetHub, ${name.trim()}! Your account is now saved in the cloud.`
      );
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
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <TouchableOpacity onPress={() => onNavigate("landing")}>
          <Text style={styles.backText}>← Back to Welcome</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>
          Verify with OTP to create your permanent ToLetHub account.
        </Text>

        {/* ROLE SELECTOR */}
        <Text style={styles.label}>I am registering as a:</Text>
        <View style={styles.roleRow}>
          <TouchableOpacity
            style={[styles.roleButton, role === "Tenant" && styles.roleActive]}
            onPress={() => !otpSent && setRole("Tenant")}
          >
            <Text
              style={[
                styles.roleText,
                role === "Tenant" && styles.roleTextActive,
              ]}
            >
              🔍 Tenant (Looking for Home)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.roleButton, role === "Owner" && styles.roleActive]}
            onPress={() => !otpSent && setRole("Owner")}
          >
            <Text
              style={[
                styles.roleText,
                role === "Owner" && styles.roleTextActive,
              ]}
            >
              🏡 Owner (Post Property)
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Full Name</Text>
        <TextInput
          style={[styles.input, otpSent && styles.inputDisabled]}
          placeholder="Enter your full name"
          value={name}
          onChangeText={setName}
          editable={!otpSent}
        />

        <Text style={styles.label}>Email Address</Text>
        <TextInput
          style={[styles.input, otpSent && styles.inputDisabled]}
          placeholder="example@email.com"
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
          keyboardType="phone-pad"
          maxLength={10}
          value={phone}
          onChangeText={setPhone}
          editable={!otpSent}
        />

        <Text style={styles.label}>Password (min 6 characters)</Text>
        <TextInput
          style={[styles.input, otpSent && styles.inputDisabled]}
          placeholder="Create a strong password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          editable={!otpSent}
        />

        {/* OTP VERIFICATION SECTION */}
        {!otpSent ? (
          <TouchableOpacity style={styles.submitButton} onPress={handleSendOtp}>
            <Text style={styles.submitText}>Send 6-Digit OTP →</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.otpBox}>
            <Text style={styles.otpTitle}>Enter 6-Digit Verification OTP</Text>
            <Text style={styles.otpHint}>
              Sent to +91 {phone} • Code:{" "}
              <Text style={{ fontWeight: "900" }}>{generatedOtp}</Text>
            </Text>

            <TextInput
              style={styles.otpInput}
              placeholder="• • • • • •"
              keyboardType="number-pad"
              maxLength={6}
              value={enteredOtp}
              onChangeText={setEnteredOtp}
              editable={!loading}
            />

            <TouchableOpacity
              style={[styles.verifyButton, loading && { opacity: 0.7 }]}
              onPress={handleVerifyAndRegister}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.submitText}>
                  Verify OTP & Create Account ✓
                </Text>
              )}
            </TouchableOpacity>

            <View style={styles.otpActionsRow}>
              <TouchableOpacity onPress={handleSendOtp} disabled={loading}>
                <Text style={styles.resendText}>Resend OTP</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setOtpSent(false)}
                disabled={loading}
              >
                <Text style={styles.editText}>Edit Details</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <TouchableOpacity
          style={styles.switchRow}
          onPress={() => onNavigate("login")}
        >
          <Text style={styles.switchText}>
            Already have an account? <Text style={styles.switchLink}>Login</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  scrollContent: { padding: 22 },
  backText: { color: "#1D4ED8", fontWeight: "700", fontSize: 13, marginBottom: 20 },
  title: { fontSize: 26, fontWeight: "900", color: "#0F172A" },
  subtitle: { fontSize: 13, color: "#64748B", marginTop: 6, marginBottom: 18 },
  label: { fontSize: 12, fontWeight: "700", color: "#0F172A", marginBottom: 6, marginTop: 12 },
  roleRow: { flexDirection: "row", gap: 10, marginBottom: 6 },
  roleButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#F8FAFC",
    alignItems: "center",
  },
  roleActive: { backgroundColor: "#EFF6FF", borderColor: "#1D4ED8" },
  roleText: { fontSize: 11, fontWeight: "700", color: "#475569", textAlign: "center" },
  roleTextActive: { color: "#1D4ED8" },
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
  inputDisabled: {
    backgroundColor: "#E2E8F0",
    color: "#64748B",
  },
  submitButton: {
    backgroundColor: "#1D4ED8",
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 24,
  },
  submitText: { color: "#FFFFFF", fontWeight: "800", fontSize: 14 },
  otpBox: {
    marginTop: 20,
    backgroundColor: "#EFF6FF",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#BFDBFE",
  },
  otpTitle: { fontSize: 15, fontWeight: "900", color: "#0F172A" },
  otpHint: { fontSize: 12, color: "#1D4ED8", marginTop: 4, marginBottom: 12 },
  otpInput: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#1D4ED8",
    borderRadius: 10,
    paddingVertical: 12,
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: 8,
    textAlign: "center",
    color: "#0F172A",
  },
  verifyButton: {
    backgroundColor: "#10B981",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 14,
  },
  otpActionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  resendText: { color: "#1D4ED8", fontWeight: "800", fontSize: 12 },
  editText: { color: "#64748B", fontWeight: "700", fontSize: 12 },
  switchRow: { marginTop: 20, alignItems: "center" },
  switchText: { color: "#64748B", fontSize: 13 },
  switchLink: { color: "#1D4ED8", fontWeight: "800" },
});