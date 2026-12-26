import React, { useState, useEffect, useRef } from "react";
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
  Image,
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

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200";

const ROLES = [
  { id: "Tenant", label: "Tenant / Guest" },
  { id: "Owner", label: "Owner / Host" },
  { id: "PG Owner", label: "PG Owner" },
  { id: "Agent", label: "Agent" },
  { id: "Service Provider", label: "Service Provider" },
];

export default function RegisterScreen({
  onBack,
  onGoToLogin,
  onRegisterSuccess,
  onGoogleSignIn,
}) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 960;

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [role, setRole] = useState("Tenant");
  const [focusedField, setFocusedField] = useState(null);

  const [otpMethod, setOtpMethod] = useState("mobile");
  const [otpSent, setOtpSent] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [enteredOtp, setEnteredOtp] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [directLoading, setDirectLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const recaptchaRef = useRef(null);

  const cleanPhone = phone.replace(/\D/g, "").slice(0, 10);
  const isPhoneValid = cleanPhone.length === 10;
  const isEmailValid = email.includes("@") && email.includes(".");
  const isPasswordValid = password.length >= 6;
  const isNameValid = name.trim().length >= 2;

  useEffect(() => {
    if (!otpSent || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [otpSent, secondsLeft]);

  useEffect(() => {
    return () => {
      if (recaptchaRef.current) {
        try {
          recaptchaRef.current.clear();
        } catch (_) {}
        recaptchaRef.current = null;
      }
    };
  }, []);

  const resetFeedback = () => {
    setErrorMsg("");
    setStatusMsg("");
  };

  const formatTimer = (secs) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins}:${rem < 10 ? "0" : ""}${rem}`;
  };

  const sendMobileOtp = async () => {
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

        if (recaptchaRef.current) {
          try {
            recaptchaRef.current.clear();
          } catch (_) {}
          recaptchaRef.current = null;
        }

        recaptchaRef.current = new RecaptchaVerifier(
          auth,
          "recaptcha-container",
          { size: "invisible" }
        );

        const confirmation = await signInWithPhoneNumber(
          auth,
          fullPhone,
          recaptchaRef.current
        );

        setConfirmationResult(confirmation);
        setGeneratedOtp("");
        setOtpMethod("mobile");
        setOtpSent(true);
        setEnteredOtp("");
        setSecondsLeft(300);
        setStatusMsg(`6-digit SMS OTP sent to ${fullPhone}.`);
        return;
      } catch (_) {
        if (recaptchaRef.current) {
          try {
            recaptchaRef.current.clear();
          } catch (_) {}
          recaptchaRef.current = null;
        }
      }
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setConfirmationResult(null);
    setGeneratedOtp(code);
    setOtpMethod("mobile");
    setOtpSent(true);
    setEnteredOtp("");
    setSecondsLeft(300);
    setStatusMsg(`Sandbox code for ${fullPhone}: ${code}`);
  };

  const handleSendMobileOtp = async () => {
    resetFeedback();
    if (!isNameValid) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (!isPhoneValid) {
      setErrorMsg("Please enter a valid 10-digit mobile number.");
      return;
    }
    const cleanEmail = email.trim().toLowerCase();
    if (cleanEmail && !isEmailValid) {
      setErrorMsg("Please enter a valid email address or leave it blank.");
      return;
    }

    setSendingOtp(true);
    try {
      await sendMobileOtp();
    } catch (err) {
      setErrorMsg(`Could not send Mobile OTP: ${err.message}`);
    } finally {
      setSendingOtp(false);
    }
  };

  const handleGoogleContinue = async () => {
    resetFeedback();
    if (!isNameValid) {
      setErrorMsg("Please enter your full name first.");
      return;
    }
    if (!onGoogleSignIn) {
      setErrorMsg(
        "Google Sign-In is not enabled in this build yet. Use Continue with Email below."
      );
      return;
    }

    setDirectLoading(true);
    try {
      const profile = await onGoogleSignIn({
        name: name.trim(),
        phone: isPhoneValid ? `+91 ${cleanPhone}` : "",
        role,
      });
      if (profile) onRegisterSuccess?.(profile);
    } catch (err) {
      setErrorMsg(err?.message || "Google sign-up failed.");
    } finally {
      setDirectLoading(false);
    }
  };

  const handleEmailContinue = async () => {
    resetFeedback();
    if (!showEmailForm) {
      setShowEmailForm(true);
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!isNameValid || !cleanEmail || !password.trim()) {
      setErrorMsg("Please enter your full name, email address, and password.");
      return;
    }
    if (!isEmailValid) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (!isPasswordValid) {
      setErrorMsg("Password must be at least 6 characters long.");
      return;
    }

    setDirectLoading(true);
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
        phone: isPhoneValid ? `+91 ${cleanPhone}` : "",
        role,
        verifiedVia: "email_direct",
      };

      try {
        await setDoc(doc(db, "users", firebaseUser.uid), {
          ...profileData,
          createdAt: serverTimestamp(),
        });
      } catch (firestoreErr) {
        console.log("Firestore profile write note:", firestoreErr.message);
      }

      // Optional EmailJS confirmation/OTP notice if configured
      try {
        await fetch("https://api.emailjs.com/api/v1.0/email/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            service_id: EMAILJS_SERVICE_ID,
            template_id: EMAILJS_TEMPLATE_ID,
            user_id: EMAILJS_PUBLIC_KEY,
            template_params: {
              to_name: name.trim(),
              to_email: cleanEmail,
              otp_code: "WELCOME",
            },
          }),
        });
      } catch (_) {}

      onRegisterSuccess?.(profileData);
    } catch (error) {
      if (error.code === "auth/email-already-in-use") {
        setErrorMsg("This email is already registered. Please sign in instead.");
      } else if (error.code === "auth/invalid-email") {
        setErrorMsg("Please enter a valid email address.");
      } else if (error.code === "auth/weak-password") {
        setErrorMsg("Password should be at least 6 characters long.");
      } else {
        setErrorMsg(error.message || "Could not create account.");
      }
    } finally {
      setDirectLoading(false);
    }
  };

  const handleVerifyAndRegister = async () => {
    setErrorMsg("");
    if (secondsLeft <= 0) {
      setErrorMsg("Your OTP has expired. Tap Resend OTP.");
      return;
    }
    if (enteredOtp.trim().length !== 6) {
      setErrorMsg("Please enter the 6-digit verification code.");
      return;
    }

    setLoading(true);
    const cleanEmail = email.trim().toLowerCase();

    try {
      let firebaseUser = null;
      if (confirmationResult) {
        const phoneCredResult = await confirmationResult.confirm(
          enteredOtp.trim()
        );
        firebaseUser = phoneCredResult.user;
        if (cleanEmail && isPasswordValid) {
          try {
            const emailCred = EmailAuthProvider.credential(cleanEmail, password);
            await linkWithCredential(firebaseUser, emailCred);
          } catch (linkErr) {
            console.log("Email credential link note:", linkErr.message);
          }
        }
      } else {
        if (enteredOtp.trim() !== generatedOtp) {
          setErrorMsg("Incorrect 6-digit OTP. Please try again.");
          return;
        }
      }

      if (firebaseUser) {
        try {
          await updateProfile(firebaseUser, { displayName: name.trim() });
        } catch (_) {}
      }

      const profileData = {
        uid: firebaseUser?.uid || `phone_${cleanPhone}`,
        name: name.trim(),
        email: cleanEmail,
        phone: cleanPhone ? `+91 ${cleanPhone}` : "",
        role,
        verifiedVia: otpMethod,
      };

      if (firebaseUser?.uid) {
        try {
          await setDoc(doc(db, "users", firebaseUser.uid), {
            ...profileData,
            createdAt: serverTimestamp(),
          });
        } catch (firestoreErr) {
          console.log("Firestore profile write note:", firestoreErr.message);
        }
      }

      onRegisterSuccess?.(profileData);
    } catch (error) {
      if (error.code === "auth/invalid-verification-code") {
        setErrorMsg("Invalid OTP code. Please check and try again.");
      } else {
        setErrorMsg(error.message || "Verification failed.");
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
                      ✦ FREE LISTING • ZERO BROKERAGE
                    </Text>
                  </View>
                  <Text style={styles.heroTitle}>
                    List or rent without middlemen.
                  </Text>
                  <Text style={styles.heroSub}>
                    Join tenants, PG owners, and hosts across India with instant
                    direct contact.
                  </Text>

                  <View style={styles.statsRow}>
                    <View style={styles.statCard}>
                      <Text style={styles.statVal}>Free</Text>
                      <Text style={styles.statLbl}>Posting</Text>
                    </View>
                    <View style={styles.statCard}>
                      <Text style={styles.statVal}>21+</Text>
                      <Text style={styles.statLbl}>Cities</Text>
                    </View>
                    <View style={styles.statCard}>
                      <Text style={styles.statVal}>OTP</Text>
                      <Text style={styles.statLbl}>Verified</Text>
                    </View>
                  </View>
                </View>
              ) : (
                <View style={styles.mobileHeroMeta}>
                  <Text style={styles.mobileHeroTitle}>
                    Create <Text style={{ color: "#FB923C" }}>account</Text>
                  </Text>
                  <Text style={styles.mobileHeroSub}>
                    Browsing is always free • Zero brokerage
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
              <Pressable
                onPress={() => {
                  resetFeedback();
                  onGoToLogin?.();
                }}
                style={styles.segTab}
              >
                <Text style={styles.segText}>Sign In</Text>
              </Pressable>
              <View style={[styles.segTab, styles.segTabActive]}>
                <Text style={[styles.segText, styles.segTextActive]}>
                  Sign Up
                </Text>
              </View>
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

            {/* I AM A ROLE CHIPS */}
            <Text style={styles.label}>I am a</Text>
            <View style={styles.roleWrap}>
              {ROLES.map((item) => {
                const active = role === item.id;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => !otpSent && setRole(item.id)}
                    style={[styles.roleChip, active && styles.roleChipActive]}
                  >
                    <Text
                      style={[
                        styles.roleText,
                        active && styles.roleTextActive,
                      ]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* FULL NAME */}
            <Text style={styles.label}>Full name</Text>
            <View
              style={[
                styles.inputBox,
                focusedField === "name" && styles.inputFocus,
                name.length > 0 &&
                  (isNameValid ? styles.inputValid : styles.inputErr),
                otpSent && styles.disabledBox,
              ]}
            >
              <TextInput
                style={styles.input}
                placeholder="Enter your full name"
                placeholderTextColor="#64748B"
                value={name}
                onChangeText={setName}
                onFocus={() => setFocusedField("name")}
                onBlur={() => setFocusedField(null)}
                editable={!otpSent && !sendingOtp && !directLoading}
              />
            </View>

            {/* MOBILE NUMBER * */}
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
                  phone.length > 0 &&
                    (isPhoneValid ? styles.inputValid : styles.inputErr),
                  otpSent && styles.disabledBox,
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
                  editable={!otpSent && !sendingOtp && !directLoading}
                />
              </View>
            </View>

            {/* EMAIL ADDRESS (OPTIONAL) */}
            <Text style={styles.label}>Email address (optional)</Text>
            <View
              style={[
                styles.inputBox,
                focusedField === "email" && styles.inputFocus,
                email.length > 0 &&
                  (isEmailValid ? styles.inputValid : styles.inputErr),
                otpSent && styles.disabledBox,
              ]}
            >
              <TextInput
                style={styles.input}
                placeholder="For receipts & account recovery"
                placeholderTextColor="#64748B"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
                onFocus={() => setFocusedField("email")}
                onBlur={() => setFocusedField(null)}
                editable={!otpSent && !sendingOtp && !directLoading}
              />
            </View>

            {/* INLINE PASSWORD FIELD ONLY WHEN USER TAPS "CONTINUE WITH EMAIL" */}
            {showEmailForm && !otpSent && (
              <>
                <Text style={styles.label}>Password (min 6 characters)</Text>
                <View
                  style={[
                    styles.inputBox,
                    styles.passBox,
                    focusedField === "password" && styles.inputFocus,
                    password.length > 0 &&
                      (isPasswordValid ? styles.inputValid : styles.inputErr),
                  ]}
                >
                  <TextInput
                    style={[styles.input, { flex: 1 }]}
                    placeholder="Create a strong password"
                    placeholderTextColor="#64748B"
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={setPassword}
                    onFocus={() => setFocusedField("password")}
                    onBlur={() => setFocusedField(null)}
                    editable={!directLoading}
                  />
                  <Pressable onPress={() => setShowPassword((s) => !s)}>
                    <Text style={styles.showLabel}>
                      {showPassword ? "Hide" : "Show"}
                    </Text>
                  </Pressable>
                </View>
              </>
            )}

            {/* PRIMARY SEND MOBILE OTP BUTTON */}
            {!otpSent ? (
              <Pressable
                onPress={handleSendMobileOtp}
                disabled={sendingOtp || directLoading}
                style={({ hovered, pressed }) => [
                  styles.ctaOrange,
                  !isPhoneValid && styles.ctaOrangeMuted,
                  hovered && isPhoneValid && { backgroundColor: "#EA580C" },
                  pressed && { transform: [{ scale: 0.99 }] },
                  sendingOtp && { opacity: 0.7 },
                ]}
              >
                {sendingOtp ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.ctaOrangeText}>➤ Send Mobile OTP</Text>
                )}
              </Pressable>
            ) : (
              <View style={styles.otpCard}>
                <View style={styles.otpMetaRow}>
                  <Text style={styles.mutedText}>
                    6-digit code sent to +91 {cleanPhone}
                  </Text>
                  <Text style={styles.timerPill}>
                    {secondsLeft > 0
                      ? `⏳ ${formatTimer(secondsLeft)}`
                      : "Expired"}
                  </Text>
                </View>
                <TextInput
                  style={styles.otpInput}
                  placeholder="000000"
                  placeholderTextColor="#64748B"
                  keyboardType="number-pad"
                  maxLength={6}
                  value={enteredOtp}
                  onChangeText={setEnteredOtp}
                  editable={!loading}
                />
                <Pressable
                  onPress={handleVerifyAndRegister}
                  disabled={loading}
                  style={styles.ctaBlue}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.ctaBlueText}>
                      Verify & Create Account ✓
                    </Text>
                  )}
                </Pressable>
                <View style={styles.otpFooterRow}>
                  <Pressable onPress={handleSendMobileOtp} disabled={sendingOtp}>
                    <Text style={styles.linkBlue}>Resend OTP</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      setOtpSent(false);
                      resetFeedback();
                    }}
                  >
                    <Text style={styles.mutedText}>Edit Number</Text>
                  </Pressable>
                </View>
              </View>
            )}

            {/* OR DIVIDER + GOOGLE & EMAIL BUTTONS BELOW */}
            <View style={styles.dividerRow}>
              <View style={styles.line} />
              <Text style={styles.orLabel}>OR</Text>
              <View style={styles.line} />
            </View>

            <Pressable
              onPress={handleGoogleContinue}
              disabled={directLoading || sendingOtp}
              style={({ hovered }) => [
                styles.glassBtn,
                hovered && { borderColor: "#60A5FA" },
              ]}
            >
              {directLoading && !showEmailForm ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Text style={styles.gBadge}>G</Text>
                  <Text style={styles.glassBtnText}>Continue with Google</Text>
                </>
              )}
            </Pressable>

            <Pressable
              onPress={handleEmailContinue}
              disabled={directLoading || sendingOtp}
              style={({ hovered }) => [
                styles.glassBtn,
                hovered && { borderColor: "#FB923C" },
              ]}
            >
              {directLoading && showEmailForm ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Text style={styles.mailBadge}>✉</Text>
                  <Text style={styles.glassBtnText}>
                    {showEmailForm
                      ? "Create Account with Email"
                      : "Continue with Email"}
                  </Text>
                </>
              )}
            </Pressable>
          </ScrollView>
        </View>
      </View>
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
  shellDesktop: { flexDirection: "row", maxWidth: 1020, minHeight: 640 },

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

  formBody: { flexGrow: 1, padding: 24, justifyContent: "center" },

  segTabs: {
    flexDirection: "row",
    backgroundColor: "#131E34",
    borderRadius: 14,
    padding: 4,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.16)",
  },
  segTab: { flex: 1, paddingVertical: 10, borderRadius: 11, alignItems: "center" },
  segTabActive: { backgroundColor: "#2563EB" },
  segText: { color: "#94A3B8", fontSize: 13, fontWeight: "800" },
  segTextActive: { color: "#FFFFFF" },

  label: {
    color: "#E2E8F0",
    fontSize: 12,
    fontWeight: "800",
    marginTop: 10,
    marginBottom: 6,
  },
  roleWrap: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  roleChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: "#131E34",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.24)",
  },
  roleChipActive: { backgroundColor: "#2563EB", borderColor: "#3B82F6" },
  roleText: { color: "#CBD5E1", fontSize: 11.5, fontWeight: "700" },
  roleTextActive: { color: "#FFFFFF" },

  phoneRow: { flexDirection: "row", gap: 8 },
  codeBox: {
    backgroundColor: "#131E34",
    borderWidth: 1.5,
    borderColor: "rgba(148, 163, 184, 0.25)",
    borderRadius: 13,
    paddingHorizontal: 12,
    justifyContent: "center",
  },
  codeText: { color: "#FFFFFF", fontWeight: "800", fontSize: 13 },

  inputBox: {
    backgroundColor: "#131E34",
    borderWidth: 1.5,
    borderColor: "rgba(148, 163, 184, 0.25)",
    borderRadius: 13,
    paddingHorizontal: 14,
  },
  inputFocus: { borderColor: "#3B82F6" },
  inputValid: { borderColor: "#10B981" },
  inputErr: { borderColor: "#EF4444" },
  disabledBox: { opacity: 0.55 },
  input: { color: "#FFFFFF", paddingVertical: 12, fontSize: 13.5 },
  passBox: { flexDirection: "row", alignItems: "center", gap: 10 },
  showLabel: { color: "#93C5FD", fontWeight: "700", fontSize: 12.5 },

  ctaOrange: {
    marginTop: 16,
    backgroundColor: "#F97316",
    paddingVertical: 14.5,
    borderRadius: 14,
    alignItems: "center",
  },
  ctaOrangeMuted: { backgroundColor: "rgba(249, 115, 22, 0.45)" },
  ctaOrangeText: { color: "#FFFFFF", fontWeight: "900", fontSize: 14.5 },

  ctaBlue: {
    marginTop: 12,
    backgroundColor: "#2563EB",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  ctaBlueText: { color: "#FFFFFF", fontWeight: "900", fontSize: 14 },

  otpCard: {
    marginTop: 14,
    backgroundColor: "#111A2E",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.24)",
    borderRadius: 16,
    padding: 14,
  },
  otpMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  mutedText: { color: "#94A3B8", fontSize: 12, fontWeight: "600" },
  timerPill: {
    backgroundColor: "rgba(249, 115, 22, 0.2)",
    color: "#FDBA74",
    fontSize: 11,
    fontWeight: "800",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  otpInput: {
    backgroundColor: "#0B1120",
    borderWidth: 1.5,
    borderColor: "#FB923C",
    borderRadius: 12,
    paddingVertical: 10,
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: 8,
    textAlign: "center",
    color: "#FFFFFF",
  },
  otpFooterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  linkBlue: { color: "#60A5FA", fontWeight: "800", fontSize: 12.5 },

  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginVertical: 14,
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
    borderRadius: 13,
    paddingVertical: 13,
    marginBottom: 10,
  },
  gBadge: { color: "#60A5FA", fontSize: 16, fontWeight: "900" },
  mailBadge: { color: "#FB923C", fontSize: 15, fontWeight: "900" },
  glassBtnText: { color: "#F8FAFC", fontSize: 13.5, fontWeight: "800" },

  errBox: {
    backgroundColor: "rgba(239, 68, 68, 0.16)",
    borderWidth: 1,
    borderColor: "rgba(248, 113, 113, 0.45)",
    borderRadius: 12,
    padding: 11,
    marginBottom: 10,
  },
  errText: { color: "#FCA5A5", fontSize: 12.5, fontWeight: "700" },
  okBox: {
    backgroundColor: "rgba(16, 185, 129, 0.16)",
    borderWidth: 1,
    borderColor: "rgba(52, 211, 153, 0.45)",
    borderRadius: 12,
    padding: 11,
    marginBottom: 10,
  },
  okText: { color: "#6EE7B7", fontSize: 12.5, fontWeight: "700" },
});