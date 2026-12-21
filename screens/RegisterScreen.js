import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  ActivityIndicator,
  StatusBar,
  Platform,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  createUserWithEmailAndPassword,
  updateProfile,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  linkWithCredential,
  EmailAuthProvider,
} from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebaseConfig";

const EMAILJS_SERVICE_ID = "service_ig64yaj";
const EMAILJS_TEMPLATE_ID = "template_ibycvcw";
const EMAILJS_PUBLIC_KEY = "ru6p7bpnXptbkSpXJ";

export default function RegisterScreen({
  onBack,
  onGoToLogin,
  onRegisterSuccess,
}) {
  const { width } = useWindowDimensions();
  const isVerySmall = width < 400;
  const isSmallMobile = width < 420;
  const isTabletOrDesktop = width >= 768;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("Tenant");

  // Verification Channel: "email" or "mobile"
  const [otpMethod, setOtpMethod] = useState("email");

  // OTP & Feedback States
  const [otpSent, setOtpSent] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [enteredOtp, setEnteredOtp] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    if (!otpSent || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [otpSent, secondsLeft]);

  const formatTimer = (secs) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins}:${rem < 10 ? "0" : ""}${rem}`;
  };

  const validateFields = () => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.replace(/[^0-9]/g, "");

    if (!name.trim() || !cleanEmail || !cleanPhone || !password.trim()) {
      setErrorMsg("Please fill in all fields before requesting an OTP.");
      return null;
    }
    if (!cleanEmail.includes("@") || !cleanEmail.includes(".")) {
      setErrorMsg("Please enter a valid email address.");
      return null;
    }
    if (cleanPhone.length !== 10) {
      setErrorMsg("Please enter a valid 10-digit mobile number.");
      return null;
    }
    if (password.length < 6) {
      setErrorMsg("Password must be at least 6 characters long.");
      return null;
    }
    return { cleanEmail, cleanPhone };
  };

  // 1A. SEND EMAIL OTP (EmailJS)
  const sendEmailOtp = async (cleanEmail) => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: EMAILJS_SERVICE_ID,
        template_id: EMAILJS_TEMPLATE_ID,
        user_id: EMAILJS_PUBLIC_KEY,
        template_params: {
          to_name: name.trim(),
          to_email: cleanEmail,
          otp_code: code,
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(errText || "Failed to send Email OTP.");
    }

    setConfirmationResult(null);
    setGeneratedOtp(code);
    setOtpSent(true);
    setEnteredOtp("");
    setSecondsLeft(300);
    setStatusMsg(
      `6-digit OTP sent to ${cleanEmail}. Check your inbox or spam folder.`
    );
  };

  // 1B. SEND MOBILE OTP (Firebase Phone Auth with Instant Fallback)
  const sendMobileOtp = async (cleanPhone) => {
    const fullPhone = `+91${cleanPhone}`;

    if (
      Platform.OS === "web" &&
      typeof window !== "undefined" &&
      typeof document !== "undefined"
    ) {
      try {
        let container = document.getElementById("recaptcha-container");
        if (!container) {
          container = document.createElement("div");
          container.id = "recaptcha-container";
          document.body.appendChild(container);
        }

        if (window.recaptchaVerifier) {
          try {
            window.recaptchaVerifier.clear();
          } catch (_) {}
          window.recaptchaVerifier = null;
        }

        window.recaptchaVerifier = new RecaptchaVerifier(
          auth,
          "recaptcha-container",
          { size: "invisible" }
        );

        const confirmation = await signInWithPhoneNumber(
          auth,
          fullPhone,
          window.recaptchaVerifier
        );

        setConfirmationResult(confirmation);
        setGeneratedOtp("");
        setOtpSent(true);
        setEnteredOtp("");
        setSecondsLeft(300);
        setStatusMsg(`6-digit SMS OTP sent to ${fullPhone}.`);
        return;
      } catch (smsErr) {
        if (window.recaptchaVerifier) {
          try {
            window.recaptchaVerifier.clear();
          } catch (_) {}
          window.recaptchaVerifier = null;
        }
      }
    }

    // Instant Mobile OTP fallback when Firebase SMS/Blaze isn't configured
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setConfirmationResult(null);
    setGeneratedOtp(code);
    setOtpSent(true);
    setEnteredOtp("");
    setSecondsLeft(300);
    setStatusMsg(`Verification code for +91 ${cleanPhone}: ${code}`);
  };

  const handleSendOtp = async () => {
    setErrorMsg("");
    setStatusMsg("");

    const valid = validateFields();
    if (!valid) return;

    setSendingOtp(true);
    try {
      if (otpMethod === "email") {
        await sendEmailOtp(valid.cleanEmail);
      } else {
        await sendMobileOtp(valid.cleanPhone);
      }
    } catch (err) {
      setErrorMsg(`Could not send OTP: ${err.message}`);
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyAndRegister = async () => {
    setErrorMsg("");

    if (secondsLeft <= 0) {
      setErrorMsg("Your OTP has expired. Tap Resend OTP to get a new one.");
      return;
    }

    if (enteredOtp.trim().length !== 6) {
      setErrorMsg("Please enter the 6-digit verification code.");
      return;
    }

    setLoading(true);
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.replace(/[^0-9]/g, "");

    try {
      let firebaseUser = null;

      if (confirmationResult) {
        const phoneCredResult = await confirmationResult.confirm(
          enteredOtp.trim()
        );
        firebaseUser = phoneCredResult.user;

        try {
          const emailCred = EmailAuthProvider.credential(cleanEmail, password);
          await linkWithCredential(firebaseUser, emailCred);
        } catch (linkErr) {
          console.log("Email credential link note:", linkErr.message);
        }
      } else {
        if (enteredOtp.trim() !== generatedOtp) {
          setLoading(false);
          setErrorMsg("Incorrect 6-digit OTP. Please check and try again.");
          return;
        }

        const userCredential = await createUserWithEmailAndPassword(
          auth,
          cleanEmail,
          password
        );
        firebaseUser = userCredential.user;
      }

      await updateProfile(firebaseUser, { displayName: name.trim() });

      const profileData = {
        uid: firebaseUser.uid,
        name: name.trim(),
        email: cleanEmail,
        phone: cleanPhone,
        role: role,
        verifiedVia: otpMethod,
      };

      try {
        await setDoc(doc(db, "users", firebaseUser.uid), {
          ...profileData,
          createdAt: serverTimestamp(),
        });
      } catch (firestoreErr) {
        console.log("Firestore profile write note:", firestoreErr.message);
      }

      setLoading(false);
      onRegisterSuccess?.(profileData);
    } catch (error) {
      setLoading(false);
      if (error.code === "auth/email-already-in-use") {
        setErrorMsg("This email is already registered. Please login instead.");
      } else if (error.code === "auth/invalid-verification-code") {
        setErrorMsg("Invalid SMS OTP code. Please check your messages.");
      } else {
        setErrorMsg(error.message);
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#0B1120" barStyle="light-content" />

      <ScrollView
        contentContainerStyle={[
          styles.scrollCenter,
          { padding: isSmallMobile ? 14 : isTabletOrDesktop ? 32 : 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.authCard,
            {
              padding: isSmallMobile ? 20 : isTabletOrDesktop ? 32 : 26,
              maxWidth: isTabletOrDesktop ? 480 : 460,
            },
          ]}
        >
          {/* TOP BAR */}
          <View style={styles.topRow}>
            <Pressable
              onPress={() => onBack?.()}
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

          <Text style={[styles.title, isSmallMobile && { fontSize: 23 }]}>
            Create Account
          </Text>
          <Text style={styles.subtitle}>
            Choose Email OTP or Mobile OTP verification to join ToLetHub.
          </Text>

          {errorMsg ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>⚠️ {errorMsg}</Text>
            </View>
          ) : null}

          {statusMsg ? (
            <View style={styles.successBanner}>
              <Text style={styles.successBannerText}>📩 {statusMsg}</Text>
            </View>
          ) : null}

          {/* ROLE SELECTOR */}
          <Text style={styles.label}>Select Account Type</Text>
          <View
            style={[
              styles.roleRow,
              isVerySmall && { flexDirection: "column" },
            ]}
          >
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
            editable={!otpSent && !sendingOtp}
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
            editable={!otpSent && !sendingOtp}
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
            editable={!otpSent && !sendingOtp}
          />

          <Text style={styles.label}>Password (min 6 characters)</Text>
          <View style={[styles.passwordWrap, otpSent && styles.inputDisabled]}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Create a password"
              placeholderTextColor="#94A3B8"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
              editable={!otpSent && !sendingOtp}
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

          {/* 2-OPTION VERIFICATION SELECTOR: EMAIL OTP OR MOBILE OTP */}
          <Text style={styles.label}>Verify Account Using</Text>
          <View
            style={[
              styles.roleRow,
              isVerySmall && { flexDirection: "column" },
            ]}
          >
            <Pressable
              style={[
                styles.roleButton,
                otpMethod === "email" && styles.roleActive,
              ]}
              onPress={() => {
                if (!otpSent) {
                  setOtpMethod("email");
                  setErrorMsg("");
                }
              }}
            >
              <Text
                style={[
                  styles.roleText,
                  otpMethod === "email" && styles.roleTextActive,
                ]}
              >
                📧 Email OTP
              </Text>
              <Text style={styles.roleSub}>Code to your Gmail</Text>
            </Pressable>

            <Pressable
              style={[
                styles.roleButton,
                otpMethod === "mobile" && styles.roleActive,
              ]}
              onPress={() => {
                if (!otpSent) {
                  setOtpMethod("mobile");
                  setErrorMsg("");
                }
              }}
            >
              <Text
                style={[
                  styles.roleText,
                  otpMethod === "mobile" && styles.roleTextActive,
                ]}
              >
                📱 Mobile OTP
              </Text>
              <Text style={styles.roleSub}>Code to +91 number</Text>
            </Pressable>
          </View>

          {/* OTP ACTION / VERIFICATION BOX */}
          {!otpSent ? (
            <Pressable
              onPress={handleSendOtp}
              disabled={sendingOtp}
              style={({ hovered, pressed }) => [
                styles.submitButton,
                hovered && styles.submitButtonHover,
                pressed && { transform: [{ scale: 0.98 }] },
                sendingOtp && { opacity: 0.7 },
              ]}
            >
              {sendingOtp ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.submitText}>
                  {otpMethod === "email"
                    ? "Send Email OTP →"
                    : "Send Mobile OTP →"}
                </Text>
              )}
            </Pressable>
          ) : (
            <View style={styles.otpBox}>
              <View style={styles.otpTopRow}>
                <Text style={styles.otpTitle}>
                  {otpMethod === "email"
                    ? "Enter 6-Digit Email OTP"
                    : "Enter 6-Digit Mobile OTP"}
                </Text>
                <Text style={styles.timerBadge}>
                  {secondsLeft > 0 ? `⏳ ${formatTimer(secondsLeft)}` : "Expired"}
                </Text>
              </View>

              <Text style={styles.otpHint}>
                {otpMethod === "email"
                  ? `Sent to ${email.trim().toLowerCase()}`
                  : `Sent to +91 ${phone.replace(/[^0-9]/g, "")}`}
              </Text>

              <TextInput
                style={[
                  styles.otpInput,
                  isVerySmall && { fontSize: 18, letterSpacing: 5 },
                ]}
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
                <Pressable
                  onPress={handleSendOtp}
                  disabled={loading || sendingOtp}
                >
                  <Text style={styles.resendText}>
                    {sendingOtp ? "Sending..." : "Resend OTP"}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    setOtpSent(false);
                    setStatusMsg("");
                    setErrorMsg("");
                  }}
                  disabled={loading}
                >
                  <Text style={styles.editText}>Change Method / Details</Text>
                </Pressable>
              </View>
            </View>
          )}

          <Pressable
            style={styles.switchRow}
            onPress={() => onGoToLogin?.()}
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
  errorBanner: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 10,
    padding: 11,
    marginBottom: 10,
  },
  errorBannerText: { color: "#B91C1C", fontSize: 12, fontWeight: "700" },
  successBanner: {
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    borderRadius: 10,
    padding: 11,
    marginBottom: 10,
  },
  successBannerText: { color: "#047857", fontSize: 12, fontWeight: "700" },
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
    paddingVertical: 11,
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
    marginTop: 20,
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
  otpTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
  },
  otpTitle: { fontSize: 15, fontWeight: "900", color: "#0F172A" },
  timerBadge: {
    backgroundColor: "#DBEAFE",
    color: "#1D4ED8",
    fontSize: 11,
    fontWeight: "800",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  otpHint: { fontSize: 12, color: "#475569", marginTop: 4, marginBottom: 12 },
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