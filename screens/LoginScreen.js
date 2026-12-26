import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  Modal,
  ActivityIndicator,
  ScrollView,
  StatusBar,
  Image,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
} from "firebase/firestore";
import { auth, db } from "../firebaseConfig";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200";

export default function LoginScreen({
  onBack,
  onGoToRegister,
  onLoginSuccess,
  onGoogleSignIn,
  onRequestPhoneOtp,
  onVerifyPhoneOtp,
}) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 960;

  // "phone" | "otp" | "email" | "forgot"
  const [step, setStep] = useState("phone");

  const [phone, setPhone] = useState("");
  const [otpDigits, setOtpDigits] = useState(["", "", "", ""]);
  const [resendTimer, setResendTimer] = useState(25);
  const otpRefs = useRef([]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [focusedField, setFocusedField] = useState(null);
  const [userNotFoundModal, setUserNotFoundModal] = useState(false);

  useEffect(() => {
    if (step !== "otp" || resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [step, resendTimer]);

  const cleanPhone = phone.replace(/\D/g, "").slice(0, 10);
  const isPhoneValid = cleanPhone.length === 10;
  const otpCode = otpDigits.join("");

  const resetFeedback = () => {
    setErrorMsg("");
    setStatusMsg("");
  };

  const findRegisteredUserByPhone = async (tenDigits) => {
    const candidates = [`+91 ${tenDigits}`, `+91${tenDigits}`, tenDigits];

    try {
      const directSnap = await getDoc(doc(db, "users", `phone_${tenDigits}`));
      if (directSnap.exists()) {
        return { uid: directSnap.id, ...directSnap.data() };
      }
    } catch (_) {}

    for (const candidate of candidates) {
      try {
        const q = query(
          collection(db, "users"),
          where("phone", "==", candidate)
        );
        const snap = await getDocs(q);
        if (!snap.empty) {
          const firstDoc = snap.docs[0];
          return { uid: firstDoc.id, ...firstDoc.data() };
        }
      } catch (_) {}
    }

    return null;
  };

  const handleRequestOtp = async () => {
    resetFeedback();
    if (!isPhoneValid) {
      setErrorMsg("Enter a valid 10-digit Indian mobile number.");
      return;
    }

    setLoading(true);
    try {
      const existingUser = await findRegisteredUserByPhone(cleanPhone);
      if (!existingUser) {
        setUserNotFoundModal(true);
        return;
      }

      if (onRequestPhoneOtp) {
        await onRequestPhoneOtp(`+91${cleanPhone}`);
      }
      setOtpDigits(["", "", "", ""]);
      setResendTimer(25);
      setStatusMsg(`4-digit OTP sent to +91 ${cleanPhone}.`);
      setStep("otp");
      setTimeout(() => otpRefs.current[0]?.focus?.(), 120);
    } catch (err) {
      setErrorMsg(err?.message || "Could not verify mobile number right now.");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...otpDigits];
    next[index] = digit;
    setOtpDigits(next);
    if (digit && index < 3) {
      otpRefs.current[index + 1]?.focus?.();
    }
  };

  const handleOtpKeyPress = (index, e) => {
    if (e.nativeEvent.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus?.();
    }
  };

  const handleVerifyOtp = async () => {
    resetFeedback();
    if (otpCode.length < 4) {
      setErrorMsg("Enter the 4-digit OTP code.");
      return;
    }

    setLoading(true);
    try {
      const existingUser = await findRegisteredUserByPhone(cleanPhone);
      if (!existingUser) {
        setStep("phone");
        setUserNotFoundModal(true);
        return;
      }

      let profile = null;
      if (onVerifyPhoneOtp) {
        profile = await onVerifyPhoneOtp(`+91${cleanPhone}`, otpCode);
      }

      const finalProfile = {
        uid: existingUser.uid || `phone_${cleanPhone}`,
        name: existingUser.name || `User ${cleanPhone.slice(-4)}`,
        email: existingUser.email || "",
        phone: existingUser.phone || `+91 ${cleanPhone}`,
        role: existingUser.role || "Tenant",
        verifiedVia: "mobile_otp",
        ...(profile || {}),
      };

      onLoginSuccess?.(finalProfile);
    } catch (err) {
      setErrorMsg(err?.message || "Invalid OTP. Please check and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    resetFeedback();
    if (!onGoogleSignIn) {
      setErrorMsg(
        "Google Sign-In is not enabled in this build yet. Use Email Sign In below."
      );
      return;
    }

    setLoading(true);
    try {
      const profile = await onGoogleSignIn();
      if (profile) onLoginSuccess?.(profile);
    } catch (err) {
      setErrorMsg(err?.message || "Google sign-in failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async () => {
    resetFeedback();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password.trim()) {
      setErrorMsg("Please enter your registered email and password.");
      return;
    }

    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
      const fbUser = cred.user;

      let userData = {
        uid: fbUser.uid,
        name: fbUser.displayName || cleanEmail.split("@")[0],
        email: fbUser.email,
        phone: "",
        role: "Tenant",
        verifiedVia: "email",
      };

      try {
        const snap = await getDoc(doc(db, "users", fbUser.uid));
        if (snap.exists()) {
          userData = { ...userData, ...snap.data() };
        }
      } catch (_) {}

      onLoginSuccess?.(userData);
    } catch (error) {
      if (
        error.code === "auth/user-not-found" ||
        error.code === "auth/invalid-credential" ||
        error.code === "auth/wrong-password"
      ) {
        setErrorMsg("Incorrect email or password. Please check and try again.");
      } else if (error.code === "auth/invalid-email") {
        setErrorMsg("Please enter a valid email address.");
      } else if (error.code === "auth/too-many-requests") {
        setErrorMsg("Too many attempts. Please wait and try again.");
      } else {
        setErrorMsg(error.message || "Sign in failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    resetFeedback();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setErrorMsg("Please enter your registered email address.");
      return;
    }

    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      setStatusMsg(
        `Password reset link sent to ${cleanEmail}. Check inbox or spam.`
      );
    } catch (error) {
      if (error.code === "auth/user-not-found") {
        setErrorMsg("No account found with this email address.");
      } else if (error.code === "auth/invalid-email") {
        setErrorMsg("Please enter a valid email address.");
      } else {
        setErrorMsg(error.message || "Could not send reset link.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <StatusBar backgroundColor="#060A14" barStyle="light-content" />

      <View pointerEvents="none" style={styles.glowOrbOrange} />
      <View pointerEvents="none" style={styles.glowOrbBlue} />

      <View style={[styles.outerWrap, isDesktop && styles.outerWrapDesktop]}>
        <View style={[styles.shell, isDesktop && styles.shellDesktop]}>
          {/* HERO PANEL */}
          <View
            style={[
              styles.heroPanel,
              isDesktop ? styles.heroDesktop : styles.heroMobile,
            ]}
          >
            <Image source={{ uri: HERO_IMAGE }} style={styles.heroImg} />
            <View style={styles.heroOverlay}>
              <View style={styles.heroTopRow}>
                <View style={styles.brandChip}>
                  <Text style={{ fontSize: 15 }}>🏠</Text>
                  <Text style={styles.brandText}>
                    ToLet<Text style={{ color: "#FB923C" }}>Hub</Text>
                  </Text>
                </View>

                <Pressable
                  onPress={() => onBack?.()}
                  style={({ hovered }) => [
                    styles.closeBtn,
                    hovered && { backgroundColor: "rgba(255,255,255,0.25)" },
                  ]}
                >
                  <Text style={styles.closeText}>✕</Text>
                </Pressable>
              </View>

              {isDesktop ? (
                <View>
                  <View style={styles.trustTag}>
                    <Text style={styles.trustTagText}>
                      ✦ ZERO BROKERAGE PLATFORM
                    </Text>
                  </View>
                  <Text style={styles.heroTitle}>
                    Homes & stays directly from owners.
                  </Text>
                  <Text style={styles.heroSub}>
                    Sign in with Mobile OTP, Google, or Email to chat, call, or
                    manage listings across India.
                  </Text>

                  <View style={styles.statsRow}>
                    <View style={styles.statCard}>
                      <Text style={styles.statVal}>₹0</Text>
                      <Text style={styles.statLbl}>Brokerage</Text>
                    </View>
                    <View style={styles.statCard}>
                      <Text style={styles.statVal}>21+</Text>
                      <Text style={styles.statLbl}>Cities</Text>
                    </View>
                    <View style={styles.statCard}>
                      <Text style={styles.statVal}>100%</Text>
                      <Text style={styles.statLbl}>Direct Chat</Text>
                    </View>
                  </View>
                </View>
              ) : (
                <View style={styles.mobileHeroMeta}>
                  <Text style={styles.mobileHeroTitle}>
                    Sign <Text style={{ color: "#FB923C" }}>in</Text>
                  </Text>
                  <Text style={styles.mobileHeroSub}>
                    Mobile OTP • Google • Email
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* FORM PANEL */}
          <ScrollView
            contentContainerStyle={styles.formBody}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* SIGN IN / SIGN UP TABS */}
            <View style={styles.segTabs}>
              <View style={[styles.segTab, styles.segTabActive]}>
                <Text style={[styles.segText, styles.segTextActive]}>
                  Sign In
                </Text>
              </View>
              <Pressable
                onPress={() => {
                  resetFeedback();
                  onGoToRegister?.();
                }}
                style={styles.segTab}
              >
                <Text style={styles.segText}>Sign Up</Text>
              </Pressable>
            </View>

            {errorMsg ? (
              <View style={styles.errBox}>
                <Text style={styles.errText}>⚠️ {errorMsg}</Text>
              </View>
            ) : null}
            {statusMsg ? (
              <View style={styles.okBox}>
                <Text style={styles.okText}>📩 {statusMsg}</Text>
              </View>
            ) : null}

            {step === "phone" && (
              <>
                <Text style={styles.formTitle}>Welcome back</Text>
                <Text style={styles.formSub}>
                  Enter your registered 10-digit mobile number to receive a login
                  OTP.
                </Text>

                <Text style={styles.label}>Mobile number *</Text>
                <View style={styles.phoneRow}>
                  <View style={styles.codeBox}>
                    <Text style={styles.codeText}>IN +91</Text>
                  </View>
                  <View
                    style={[
                      styles.inputBox,
                      { flex: 1 },
                      focusedField === "phone" && styles.inputFocus,
                    ]}
                  >
                    <TextInput
                      style={styles.input}
                      placeholder="10-digit mobile number"
                      placeholderTextColor="#64748B"
                      keyboardType="phone-pad"
                      maxLength={10}
                      value={phone}
                      onChangeText={(t) => setPhone(t.replace(/\D/g, ""))}
                      onFocus={() => setFocusedField("phone")}
                      onBlur={() => setFocusedField(null)}
                      editable={!loading}
                    />
                  </View>
                </View>

                <Pressable
                  onPress={handleRequestOtp}
                  disabled={loading}
                  style={({ hovered, pressed }) => [
                    styles.ctaOrange,
                    !isPhoneValid && styles.ctaOrangeMuted,
                    hovered && isPhoneValid && { backgroundColor: "#EA580C" },
                    pressed && { transform: [{ scale: 0.99 }] },
                    loading && { opacity: 0.7 },
                  ]}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.ctaOrangeText}>➤ Send OTP</Text>
                  )}
                </Pressable>

                {/* OR + GOOGLE & EMAIL */}
                <View style={styles.dividerRow}>
                  <View style={styles.line} />
                  <Text style={styles.orLabel}>OR</Text>
                  <View style={styles.line} />
                </View>

                <Pressable
                  onPress={handleGoogleLogin}
                  disabled={loading}
                  style={({ hovered }) => [
                    styles.glassBtn,
                    hovered && { borderColor: "#60A5FA" },
                  ]}
                >
                  <Text style={styles.gBadge}>G</Text>
                  <Text style={styles.glassBtnText}>Continue with Google</Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    resetFeedback();
                    setStep("email");
                  }}
                  disabled={loading}
                  style={({ hovered }) => [
                    styles.glassBtn,
                    hovered && { borderColor: "#FB923C" },
                  ]}
                >
                  <Text style={styles.mailBadge}>✉</Text>
                  <Text style={styles.glassBtnText}>Continue with Email</Text>
                </Pressable>
              </>
            )}

            {step === "otp" && (
              <>
                <Pressable
                  onPress={() => {
                    resetFeedback();
                    setStep("phone");
                  }}
                  style={styles.backLink}
                >
                  <Text style={styles.backLinkText}>← Edit mobile number</Text>
                </Pressable>

                <Text style={styles.formTitle}>Enter the code</Text>
                <Text style={styles.formSub}>
                  4-digit OTP sent to +91 {cleanPhone}
                </Text>

                <View style={styles.otpGrid}>
                  {[0, 1, 2, 3].map((idx) => (
                    <TextInput
                      key={idx}
                      ref={(el) => {
                        otpRefs.current[idx] = el;
                      }}
                      style={[
                        styles.otpCell,
                        otpDigits[idx] && styles.otpCellActive,
                      ]}
                      keyboardType="number-pad"
                      maxLength={1}
                      value={otpDigits[idx]}
                      onChangeText={(val) => handleOtpChange(idx, val)}
                      onKeyPress={(e) => handleOtpKeyPress(idx, e)}
                      editable={!loading}
                    />
                  ))}
                </View>

                <Pressable
                  onPress={handleVerifyOtp}
                  disabled={loading || otpCode.length < 4}
                  style={[
                    styles.ctaBlue,
                    otpCode.length < 4 && { opacity: 0.5 },
                  ]}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.ctaBlueText}>Verify & Sign In →</Text>
                  )}
                </Pressable>

                <Pressable
                  disabled={resendTimer > 0 || loading}
                  onPress={handleRequestOtp}
                  style={{ marginTop: 16, alignItems: "center" }}
                >
                  <Text style={styles.mutedText}>
                    {resendTimer > 0
                      ? `Resend code in ${resendTimer}s`
                      : "Resend OTP"}
                  </Text>
                </Pressable>
              </>
            )}

            {step === "email" && (
              <>
                <Pressable
                  onPress={() => {
                    resetFeedback();
                    setStep("phone");
                  }}
                  style={styles.backLink}
                >
                  <Text style={styles.backLinkText}>← Back to Mobile OTP</Text>
                </Pressable>

                <Text style={styles.formTitle}>Sign in with Email</Text>
                <Text style={styles.formSub}>
                  Use your registered email and password.
                </Text>

                <Text style={styles.label}>Email address *</Text>
                <View
                  style={[
                    styles.inputBox,
                    focusedField === "email" && styles.inputFocus,
                  ]}
                >
                  <TextInput
                    style={styles.input}
                    placeholder="you@example.com"
                    placeholderTextColor="#64748B"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                    onFocus={() => setFocusedField("email")}
                    onBlur={() => setFocusedField(null)}
                    editable={!loading}
                  />
                </View>

                <View style={styles.passRow}>
                  <Text style={styles.label}>Password *</Text>
                  <Pressable
                    onPress={() => {
                      resetFeedback();
                      setStep("forgot");
                    }}
                  >
                    <Text style={styles.linkOrange}>Forgot password?</Text>
                  </Pressable>
                </View>

                <View
                  style={[
                    styles.inputBox,
                    styles.passBox,
                    focusedField === "pass" && styles.inputFocus,
                  ]}
                >
                  <TextInput
                    style={[styles.input, { flex: 1 }]}
                    placeholder="Enter password"
                    placeholderTextColor="#64748B"
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={setPassword}
                    onFocus={() => setFocusedField("pass")}
                    onBlur={() => setFocusedField(null)}
                    editable={!loading}
                  />
                  <Pressable onPress={() => setShowPassword((s) => !s)}>
                    <Text style={styles.showLabel}>
                      {showPassword ? "Hide" : "Show"}
                    </Text>
                  </Pressable>
                </View>

                <Pressable
                  onPress={handleEmailLogin}
                  disabled={loading}
                  style={styles.ctaBlue}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.ctaBlueText}>Sign In →</Text>
                  )}
                </Pressable>
              </>
            )}

            {step === "forgot" && (
              <>
                <Pressable
                  onPress={() => {
                    resetFeedback();
                    setStep("email");
                  }}
                  style={styles.backLink}
                >
                  <Text style={styles.backLinkText}>← Back to Email Sign In</Text>
                </Pressable>

                <Text style={styles.formTitle}>Reset password</Text>
                <Text style={styles.formSub}>
                  We will send a reset link to your registered email.
                </Text>

                <Text style={styles.label}>Email address *</Text>
                <View style={styles.inputBox}>
                  <TextInput
                    style={styles.input}
                    placeholder="you@example.com"
                    placeholderTextColor="#64748B"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                    editable={!loading}
                  />
                </View>

                <Pressable
                  onPress={handleResetPassword}
                  disabled={loading}
                  style={styles.ctaBlue}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.ctaBlueText}>Send Reset Link →</Text>
                  )}
                </Pressable>
              </>
            )}
          </ScrollView>
        </View>
      </View>

      {/* POP-UP: USER NOT FOUND */}
      <Modal
        visible={userNotFoundModal}
        transparent
        animationType="fade"
        onRequestClose={() => setUserNotFoundModal(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setUserNotFoundModal(false)}
        >
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalIcon}>🔍</Text>
            <Text style={styles.modalTitle}>User Not Found</Text>
            <Text style={styles.modalMsg}>
              +91 {cleanPhone} is not registered with ToLetHub yet. Please
              register first to continue.
            </Text>

            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setUserNotFoundModal(false)}
                style={styles.modalCancelBtn}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setUserNotFoundModal(false);
                  resetFeedback();
                  onGoToRegister?.();
                }}
                style={styles.modalRegisterBtn}
              >
                <Text style={styles.modalRegisterText}>Register First →</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#060A14" },
  glowOrbOrange: {
    position: "absolute",
    top: -120,
    right: -90,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "rgba(249, 115, 22, 0.16)",
  },
  glowOrbBlue: {
    position: "absolute",
    bottom: -140,
    left: -100,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: "rgba(59, 130, 246, 0.14)",
  },
  outerWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 14,
  },
  outerWrapDesktop: { padding: 28 },
  shell: {
    width: "100%",
    maxWidth: 460,
    backgroundColor: "#0D1526",
    borderRadius: 28,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.2)",
    maxHeight: "100%",
  },
  shellDesktop: { flexDirection: "row", maxWidth: 980, minHeight: 590 },

  heroPanel: { position: "relative", backgroundColor: "#0B1120" },
  heroMobile: { height: 150, width: "100%" },
  heroDesktop: { flex: 1.05 },
  heroImg: { width: "100%", height: "100%", position: "absolute" },
  heroOverlay: {
    flex: 1,
    backgroundColor: "rgba(6, 10, 20, 0.68)",
    padding: 20,
    justifyContent: "space-between",
  },
  heroTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brandChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(15, 23, 42, 0.72)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.16)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  brandText: { color: "#FFFFFF", fontSize: 15, fontWeight: "900" },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  closeText: { color: "#FFFFFF", fontWeight: "800", fontSize: 13 },

  trustTag: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(249, 115, 22, 0.2)",
    borderWidth: 1,
    borderColor: "rgba(251, 146, 60, 0.5)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    marginBottom: 12,
  },
  trustTagText: {
    color: "#FDBA74",
    fontSize: 10.5,
    fontWeight: "900",
    letterSpacing: 1,
  },
  heroTitle: { color: "#FFFFFF", fontSize: 30, fontWeight: "900", lineHeight: 36 },
  heroSub: { color: "#CBD5E1", fontSize: 13.5, lineHeight: 20, marginTop: 10 },
  statsRow: { flexDirection: "row", gap: 10, marginTop: 22 },
  statCard: {
    flex: 1,
    backgroundColor: "rgba(13, 21, 38, 0.82)",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.22)",
    borderRadius: 14,
    padding: 12,
  },
  statVal: { color: "#FB923C", fontSize: 18, fontWeight: "900" },
  statLbl: { color: "#94A3B8", fontSize: 11, marginTop: 2 },

  mobileHeroMeta: { marginTop: "auto" },
  mobileHeroTitle: { color: "#FFFFFF", fontSize: 24, fontWeight: "900" },
  mobileHeroSub: { color: "#CBD5E1", fontSize: 12, marginTop: 2 },

  formBody: { flexGrow: 1, padding: 26, justifyContent: "center" },

  segTabs: {
    flexDirection: "row",
    backgroundColor: "#131E34",
    borderRadius: 14,
    padding: 4,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.16)",
  },
  segTab: { flex: 1, paddingVertical: 10, borderRadius: 11, alignItems: "center" },
  segTabActive: { backgroundColor: "#2563EB" },
  segText: { color: "#94A3B8", fontSize: 13, fontWeight: "800" },
  segTextActive: { color: "#FFFFFF" },

  formTitle: { color: "#FFFFFF", fontSize: 25, fontWeight: "900" },
  formSub: { color: "#94A3B8", fontSize: 13, marginTop: 5, marginBottom: 14 },

  label: {
    color: "#E2E8F0",
    fontSize: 12,
    fontWeight: "800",
    marginTop: 8,
    marginBottom: 6,
  },
  phoneRow: { flexDirection: "row", gap: 8 },
  codeBox: {
    backgroundColor: "#131E34",
    borderWidth: 1.5,
    borderColor: "rgba(148, 163, 184, 0.25)",
    borderRadius: 13,
    paddingHorizontal: 13,
    justifyContent: "center",
  },
  codeText: { color: "#FFFFFF", fontWeight: "800", fontSize: 13.5 },
  inputBox: {
    backgroundColor: "#131E34",
    borderWidth: 1.5,
    borderColor: "rgba(148, 163, 184, 0.25)",
    borderRadius: 13,
    paddingHorizontal: 14,
  },
  inputFocus: { borderColor: "#3B82F6" },
  input: { color: "#FFFFFF", paddingVertical: 12.5, fontSize: 14 },

  passRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  passBox: { flexDirection: "row", alignItems: "center", gap: 10 },
  showLabel: { color: "#93C5FD", fontWeight: "700", fontSize: 12.5 },
  linkOrange: { color: "#FB923C", fontWeight: "800", fontSize: 12 },

  ctaOrange: {
    marginTop: 14,
    backgroundColor: "#F97316",
    paddingVertical: 14.5,
    borderRadius: 14,
    alignItems: "center",
  },
  ctaOrangeMuted: { backgroundColor: "rgba(249, 115, 22, 0.45)" },
  ctaOrangeText: { color: "#FFFFFF", fontWeight: "900", fontSize: 14.5 },

  ctaBlue: {
    marginTop: 14,
    backgroundColor: "#2563EB",
    paddingVertical: 14.5,
    borderRadius: 14,
    alignItems: "center",
  },
  ctaBlueText: { color: "#FFFFFF", fontWeight: "900", fontSize: 14.5 },

  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginVertical: 16,
  },
  line: { flex: 1, height: 1, backgroundColor: "rgba(148, 163, 184, 0.2)" },
  orLabel: { color: "#64748B", fontSize: 11, fontWeight: "800" },

  glassBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#131E34",
    borderWidth: 1.5,
    borderColor: "rgba(148, 163, 184, 0.24)",
    borderRadius: 14,
    paddingVertical: 13.5,
    marginBottom: 10,
  },
  gBadge: { color: "#60A5FA", fontSize: 16, fontWeight: "900" },
  mailBadge: { color: "#FB923C", fontSize: 15, fontWeight: "900" },
  glassBtnText: { color: "#F8FAFC", fontSize: 13.5, fontWeight: "800" },

  mutedText: { color: "#94A3B8", fontSize: 12.5, fontWeight: "600" },
  backLink: { alignSelf: "flex-start", marginBottom: 10 },
  backLinkText: { color: "#93C5FD", fontWeight: "700", fontSize: 12.5 },

  otpGrid: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
    marginVertical: 10,
  },
  otpCell: {
    width: 56,
    height: 60,
    borderRadius: 14,
    backgroundColor: "#131E34",
    borderWidth: 1.5,
    borderColor: "rgba(148, 163, 184, 0.3)",
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "900",
    textAlign: "center",
  },
  otpCellActive: { borderColor: "#FB923C", backgroundColor: "#1A2640" },

  errBox: {
    backgroundColor: "rgba(239, 68, 68, 0.16)",
    borderWidth: 1,
    borderColor: "rgba(248, 113, 113, 0.45)",
    borderRadius: 12,
    padding: 11,
    marginBottom: 12,
  },
  errText: { color: "#FCA5A5", fontSize: 12.5, fontWeight: "700" },
  okBox: {
    backgroundColor: "rgba(16, 185, 129, 0.16)",
    borderWidth: 1,
    borderColor: "rgba(52, 211, 153, 0.45)",
    borderRadius: 12,
    padding: 11,
    marginBottom: 12,
  },
  okText: { color: "#6EE7B7", fontSize: 12.5, fontWeight: "700" },

  // POP-UP MODAL
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(2, 6, 23, 0.78)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: "#0F172A",
    borderRadius: 20,
    padding: 22,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.25)",
    alignItems: "center",
  },
  modalIcon: { fontSize: 30, marginBottom: 8 },
  modalTitle: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "900",
    marginBottom: 6,
  },
  modalMsg: {
    color: "#CBD5E1",
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
    marginBottom: 18,
  },
  modalActions: { flexDirection: "row", gap: 10, width: "100%" },
  modalCancelBtn: {
    flex: 1,
    backgroundColor: "#1E293B",
    paddingVertical: 12,
    borderRadius: 11,
    alignItems: "center",
  },
  modalCancelText: { color: "#E2E8F0", fontWeight: "800", fontSize: 13 },
  modalRegisterBtn: {
    flex: 1.4,
    backgroundColor: "#F97316",
    paddingVertical: 12,
    borderRadius: 11,
    alignItems: "center",
  },
  modalRegisterText: { color: "#FFFFFF", fontWeight: "900", fontSize: 13 },
});