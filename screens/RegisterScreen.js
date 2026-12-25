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

export default function RegisterScreen({
  onBack,
  onGoToLogin,
  onRegisterSuccess,
}) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("Tenant");
  const [focusedField, setFocusedField] = useState(null);

  // Verification Channel: "email" or "mobile"
  const [otpMethod, setOtpMethod] = useState("email");
  const [showOtpSection, setShowOtpSection] = useState(false);

  // OTP & Feedback States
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

  const formatTimer = (secs) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins}:${rem < 10 ? "0" : ""}${rem}`;
  };

  const validateEmailSignup = () => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.replace(/[^0-9]/g, "");

    if (!name.trim() || !cleanEmail || !password.trim()) {
      setErrorMsg("Please enter your full name, email address, and password.");
      return null;
    }
    if (!isEmailValid) {
      setErrorMsg("Please enter a valid email address.");
      return null;
    }
    if (cleanPhone.length > 0 && cleanPhone.length !== 10) {
      setErrorMsg(
        "Please enter a valid 10-digit mobile number or leave it blank."
      );
      return null;
    }
    if (!isPasswordValid) {
      setErrorMsg("Password must be at least 6 characters long.");
      return null;
    }
    return { cleanEmail, cleanPhone };
  };

  const validateFields = () => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.replace(/[^0-9]/g, "");

    if (!name.trim() || !cleanEmail || !cleanPhone || !password.trim()) {
      setErrorMsg("Please fill in all fields including your 10-digit mobile.");
      return null;
    }
    if (!isEmailValid) {
      setErrorMsg("Please enter a valid email address.");
      return null;
    }
    if (cleanPhone.length !== 10) {
      setErrorMsg("Please enter a valid 10-digit mobile number.");
      return null;
    }
    if (!isPasswordValid) {
      setErrorMsg("Password must be at least 6 characters long.");
      return null;
    }
    return { cleanEmail, cleanPhone };
  };

  // DIRECT "CONTINUE WITH EMAIL" SIGNUP
  const handleContinueWithEmail = async () => {
    setErrorMsg("");
    setStatusMsg("");

    const valid = validateEmailSignup();
    if (!valid) return;

    setDirectLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        valid.cleanEmail,
        password
      );
      const firebaseUser = userCredential.user;

      await updateProfile(firebaseUser, { displayName: name.trim() });

      const profileData = {
        uid: firebaseUser.uid,
        name: name.trim(),
        email: valid.cleanEmail,
        phone: valid.cleanPhone || "",
        role: role,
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

      setDirectLoading(false);
      onRegisterSuccess?.(profileData);
    } catch (error) {
      setDirectLoading(false);
      if (error.code === "auth/email-already-in-use") {
        setErrorMsg("This email is already registered. Please sign in instead.");
      } else if (error.code === "auth/invalid-email") {
        setErrorMsg("Please enter a valid email address.");
      } else if (error.code === "auth/weak-password") {
        setErrorMsg("Password should be at least 6 characters long.");
      } else {
        setErrorMsg(error.message);
      }
    }
  };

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
        setErrorMsg("This email is already registered. Please sign in instead.");
      } else if (error.code === "auth/invalid-verification-code") {
        setErrorMsg("Invalid SMS OTP code. Please check your messages.");
      } else {
        setErrorMsg(error.message);
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#070A0F" barStyle="light-content" />

      <View style={[styles.outerWrap, isDesktop && styles.outerWrapDesktop]}>
        <View style={[styles.shell, isDesktop && styles.shellDesktop]}>
          {/* LEFT HERO VISUAL PANEL (Desktop & Tablet) */}
          {isDesktop && (
            <View style={styles.heroPanel}>
              <Image source={{ uri: HERO_IMAGE }} style={styles.heroImg} />
              <View style={styles.heroOverlay}>
                <View style={styles.heroTopRow}>
                  <Pressable onPress={() => onBack?.()} style={styles.heroBrand}>
                    <View style={styles.heroLogoOrb}>
                      <Text style={{ fontSize: 15 }}>🏠</Text>
                    </View>
                    <Text style={styles.heroBrandText}>ToLetHub</Text>
                  </Pressable>
                  <View style={styles.livePill}>
                    <View style={styles.liveDot} />
                    <Text style={styles.livePillText}>Pan-India</Text>
                  </View>
                </View>

                <View style={styles.heroBottom}>
                  <Text style={styles.heroQuote}>
                    List your property free or book verified stays in seconds.
                  </Text>
                  <Text style={styles.heroSubQuote}>
                    Join tenants, travellers, and homeowners across India on one
                    fast, clutter-free platform.
                  </Text>

                  <View style={styles.floatingStatsRow}>
                    <View style={styles.floatingStatCard}>
                      <Text style={styles.floatingStatVal}>Free</Text>
                      <Text style={styles.floatingStatLabel}>
                        Property Listing
                      </Text>
                    </View>
                    <View style={styles.floatingStatCard}>
                      <Text style={styles.floatingStatVal}>18+</Text>
                      <Text style={styles.floatingStatLabel}>Major Cities</Text>
                    </View>
                    <View style={styles.floatingStatCard}>
                      <Text style={styles.floatingStatVal}>Instant</Text>
                      <Text style={styles.floatingStatLabel}>
                        Owner Contact
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* RIGHT FORM PANEL */}
          <ScrollView
            contentContainerStyle={[
              styles.formPanel,
              !isDesktop && styles.formPanelMobile,
            ]}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.topRow}>
              <Pressable
                onPress={() => onBack?.()}
                style={({ hovered }) => [
                  styles.backPill,
                  hovered && { backgroundColor: "#1E293B" },
                ]}
              >
                <Text style={styles.backText}>← Home</Text>
              </Pressable>

              {!isDesktop && (
                <View style={styles.mobileBrand}>
                  <Text style={styles.mobileBrandText}>🏠 ToLetHub</Text>
                </View>
              )}
            </View>

            {/* GLOWING ORB */}
            <View style={styles.orbWrap}>
              <View style={styles.orbGlow}>
                <View style={styles.orbInner}>
                  <Text style={{ fontSize: 21 }}>🏡</Text>
                </View>
              </View>
            </View>

            <Text style={styles.title}>Create Your Account</Text>
            <Text style={styles.subtitle}>
              Start in seconds with email—add your mobile number later in
              Profile.
            </Text>

            {/* SEGMENTED TAB SWITCHER */}
            <View style={styles.tabSwitch}>
              <Pressable onPress={() => onGoToLogin?.()} style={styles.tabBtn}>
                <Text style={styles.tabText}>Sign In</Text>
              </Pressable>
              <View style={[styles.tabBtn, styles.tabBtnActive]}>
                <Text style={[styles.tabText, styles.tabTextActive]}>
                  Sign Up
                </Text>
              </View>
            </View>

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
            <View style={styles.roleRow}>
              <Pressable
                style={[
                  styles.roleButton,
                  role === "Tenant" && styles.roleActive,
                ]}
                onPress={() => !otpSent && setRole("Tenant")}
              >
                <Text
                  style={[
                    styles.roleText,
                    role === "Tenant" && styles.roleTextActive,
                  ]}
                >
                  🔍 Tenant / Guest
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.roleButton,
                  role === "Owner" && styles.roleActive,
                ]}
                onPress={() => !otpSent && setRole("Owner")}
              >
                <Text
                  style={[
                    styles.roleText,
                    role === "Owner" && styles.roleTextActive,
                  ]}
                >
                  🏡 Owner / Host
                </Text>
              </Pressable>
            </View>

            {/* FULL NAME */}
            <Text style={styles.label}>Full Name</Text>
            <View
              style={[
                styles.inputWrap,
                focusedField === "name" && styles.inputWrapFocus,
                name.length > 0 &&
                  (isNameValid ? styles.inputWrapValid : styles.inputWrapError),
                otpSent && styles.inputDisabled,
              ]}
            >
              <Text style={styles.inputIcon}>👤</Text>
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

            {/* EMAIL */}
            <Text style={styles.label}>Email Address</Text>
            <View
              style={[
                styles.inputWrap,
                focusedField === "email" && styles.inputWrapFocus,
                email.length > 0 &&
                  (isEmailValid ? styles.inputWrapValid : styles.inputWrapError),
                otpSent && styles.inputDisabled,
              ]}
            >
              <Text style={styles.inputIcon}>✉️</Text>
              <TextInput
                style={styles.input}
                placeholder="example@email.com"
                placeholderTextColor="#64748B"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
                onFocus={() => setFocusedField("email")}
                onBlur={() => setFocusedField(null)}
                editable={!otpSent && !sendingOtp && !directLoading}
              />
              {email.length > 0 && (
                <View
                  style={[
                    styles.validBadge,
                    isEmailValid ? styles.validBadgeOk : styles.validBadgeErr,
                  ]}
                >
                  <Text style={styles.validBadgeText}>
                    {isEmailValid ? "✓" : "!"}
                  </Text>
                </View>
              )}
            </View>

            {/* PASSWORD */}
            <Text style={styles.label}>Password (min 6 characters)</Text>
            <View
              style={[
                styles.inputWrap,
                focusedField === "password" && styles.inputWrapFocus,
                password.length > 0 &&
                  (isPasswordValid
                    ? styles.inputWrapValid
                    : styles.inputWrapError),
                otpSent && styles.inputDisabled,
              ]}
            >
              <Text style={styles.inputIcon}>🔒</Text>
              <TextInput
                style={styles.input}
                placeholder="Create a strong password"
                placeholderTextColor="#64748B"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                onFocus={() => setFocusedField("password")}
                onBlur={() => setFocusedField(null)}
                editable={!otpSent && !sendingOtp && !directLoading}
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

            {/* PRIMARY QUICK ACTION */}
            {!otpSent && (
              <Pressable
                onPress={handleContinueWithEmail}
                disabled={directLoading || sendingOtp}
                style={({ hovered, pressed }) => [
                  styles.primaryBtn,
                  hovered && styles.primaryBtnHover,
                  pressed && { transform: [{ scale: 0.985 }] },
                  directLoading && { opacity: 0.7 },
                ]}
              >
                {directLoading ? (
                  <ActivityIndicator color="#052E16" />
                ) : (
                  <Text style={styles.primaryBtnText}>
                    Continue with Email →
                  </Text>
                )}
              </Pressable>
            )}

            {/* OPTIONAL OTP TOGGLE (keeps the form ultra clean!) */}
            {!otpSent && !showOtpSection && (
              <Pressable
                onPress={() => setShowOtpSection(true)}
                style={styles.otpToggleLink}
              >
                <Text style={styles.otpToggleText}>
                  Prefer verifying with Email or Mobile OTP?
                </Text>
              </Pressable>
            )}

            {(showOtpSection || otpSent) && (
              <View style={styles.otpContainer}>
                <Text style={styles.otpHeaderLabel}>
                  VERIFY WITH 6-DIGIT OTP
                </Text>

                <TextInput
                  style={[
                    styles.otpPhoneInput,
                    otpSent && styles.inputDisabled,
                  ]}
                  placeholder="10-digit mobile number"
                  placeholderTextColor="#64748B"
                  keyboardType="phone-pad"
                  maxLength={10}
                  value={phone}
                  onChangeText={setPhone}
                  editable={!otpSent && !sendingOtp && !directLoading}
                />

                <View style={styles.roleRow}>
                  <Pressable
                    style={[
                      styles.roleButton,
                      otpMethod === "email" && styles.roleActive,
                    ]}
                    onPress={() => !otpSent && setOtpMethod("email")}
                  >
                    <Text
                      style={[
                        styles.roleText,
                        otpMethod === "email" && styles.roleTextActive,
                      ]}
                    >
                      📧 Email OTP
                    </Text>
                  </Pressable>

                  <Pressable
                    style={[
                      styles.roleButton,
                      otpMethod === "mobile" && styles.roleActive,
                    ]}
                    onPress={() => !otpSent && setOtpMethod("mobile")}
                  >
                    <Text
                      style={[
                        styles.roleText,
                        otpMethod === "mobile" && styles.roleTextActive,
                      ]}
                    >
                      📱 Mobile OTP
                    </Text>
                  </Pressable>
                </View>

                {!otpSent ? (
                  <Pressable
                    onPress={handleSendOtp}
                    disabled={sendingOtp}
                    style={styles.secondaryBtn}
                  >
                    {sendingOtp ? (
                      <ActivityIndicator color="#34D399" />
                    ) : (
                      <Text style={styles.secondaryBtnText}>
                        Send {otpMethod === "email" ? "Email" : "Mobile"} OTP →
                      </Text>
                    )}
                  </Pressable>
                ) : (
                  <View style={{ marginTop: 10 }}>
                    <View style={styles.otpTopRow}>
                      <Text style={styles.otpTimerLabel}>Enter OTP Code</Text>
                      <Text style={styles.timerBadge}>
                        {secondsLeft > 0
                          ? `⏳ ${formatTimer(secondsLeft)}`
                          : "Expired"}
                      </Text>
                    </View>
                    <TextInput
                      style={styles.otpCodeInput}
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
                      style={styles.primaryBtn}
                    >
                      {loading ? (
                        <ActivityIndicator color="#052E16" />
                      ) : (
                        <Text style={styles.primaryBtnText}>
                          Verify & Create Account ✓
                        </Text>
                      )}
                    </Pressable>
                    <View style={styles.otpActionsRow}>
                      <Pressable onPress={handleSendOtp} disabled={sendingOtp}>
                        <Text style={styles.switchLink}>Resend OTP</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => {
                          setOtpSent(false);
                          setStatusMsg("");
                          setErrorMsg("");
                        }}
                      >
                        <Text style={styles.editText}>Change Details</Text>
                      </Pressable>
                    </View>
                  </View>
                )}
              </View>
            )}

            <View style={styles.switchRow}>
              <Text style={styles.switchText}>Already have an account? </Text>
              <Pressable onPress={() => onGoToLogin?.()}>
                <Text style={styles.switchLink}>Sign In</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#070A0F" },
  outerWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  outerWrapDesktop: {
    padding: 28,
  },
  shell: {
    width: "100%",
    maxWidth: 460,
    backgroundColor: "#0D121A",
    borderRadius: 26,
    borderWidth: 1,
    borderColor: "#1E293B",
    overflow: "hidden",
    maxHeight: "100%",
  },
  shellDesktop: {
    flexDirection: "row",
    maxWidth: 1020,
    minHeight: 640,
  },

  // LEFT HERO PANEL
  heroPanel: {
    flex: 1.05,
    position: "relative",
    backgroundColor: "#0B1120",
  },
  heroImg: {
    width: "100%",
    height: "100%",
    position: "absolute",
  },
  heroOverlay: {
    flex: 1,
    backgroundColor: "rgba(7, 10, 15, 0.72)",
    padding: 28,
    justifyContent: "space-between",
  },
  heroTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  heroBrand: { flexDirection: "row", alignItems: "center", gap: 10 },
  heroLogoOrb: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(16, 185, 129, 0.18)",
    borderWidth: 1,
    borderColor: "rgba(52, 211, 153, 0.55)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroBrandText: { color: "#FFFFFF", fontSize: 18, fontWeight: "900" },
  livePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(15, 23, 42, 0.75)",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.3)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#34D399",
  },
  livePillText: { color: "#E2E8F0", fontSize: 11, fontWeight: "700" },
  heroBottom: { marginTop: "auto" },
  heroQuote: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "900",
    lineHeight: 35,
  },
  heroSubQuote: {
    color: "#CBD5E1",
    fontSize: 13.5,
    lineHeight: 20,
    marginTop: 10,
    marginBottom: 20,
  },
  floatingStatsRow: { flexDirection: "row", gap: 10 },
  floatingStatCard: {
    flex: 1,
    backgroundColor: "rgba(13, 18, 26, 0.78)",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.22)",
    borderRadius: 14,
    padding: 12,
  },
  floatingStatVal: { color: "#34D399", fontSize: 18, fontWeight: "900" },
  floatingStatLabel: { color: "#94A3B8", fontSize: 11, marginTop: 2 },

  // RIGHT FORM PANEL
  formPanel: {
    flexGrow: 1,
    padding: 30,
    justifyContent: "center",
  },
  formPanelMobile: { padding: 20 },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  backPill: {
    backgroundColor: "#161E2B",
    borderWidth: 1,
    borderColor: "#263244",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9,
  },
  backText: { color: "#E2E8F0", fontWeight: "700", fontSize: 12 },
  mobileBrand: {
    backgroundColor: "rgba(16, 185, 129, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(52, 211, 153, 0.4)",
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 20,
  },
  mobileBrandText: { color: "#34D399", fontWeight: "800", fontSize: 12 },

  orbWrap: { alignItems: "center", marginBottom: 10 },
  orbGlow: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "rgba(16, 185, 129, 0.12)",
    borderWidth: 1.5,
    borderColor: "rgba(52, 211, 153, 0.55)",
    alignItems: "center",
    justifyContent: "center",
  },
  orbInner: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#111924",
    alignItems: "center",
    justifyContent: "center",
  },

  title: {
    fontSize: 24,
    fontWeight: "900",
    color: "#FFFFFF",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 12.5,
    color: "#94A3B8",
    textAlign: "center",
    marginTop: 4,
    marginBottom: 14,
  },

  tabSwitch: {
    flexDirection: "row",
    backgroundColor: "#141C27",
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: "#1F2A3B",
    marginBottom: 14,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 9,
    alignItems: "center",
  },
  tabBtnActive: { backgroundColor: "#223044" },
  tabText: { color: "#64748B", fontSize: 13, fontWeight: "800" },
  tabTextActive: { color: "#FFFFFF" },

  errorBanner: {
    backgroundColor: "rgba(239, 68, 68, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(248, 113, 113, 0.45)",
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },
  errorBannerText: { color: "#FCA5A5", fontSize: 12, fontWeight: "700" },
  successBanner: {
    backgroundColor: "rgba(16, 185, 129, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(52, 211, 153, 0.45)",
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },
  successBannerText: { color: "#6EE7B7", fontSize: 12, fontWeight: "700" },

  roleRow: { flexDirection: "row", gap: 8, marginBottom: 8 },
  roleButton: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#233043",
    backgroundColor: "#111824",
    alignItems: "center",
  },
  roleActive: {
    backgroundColor: "rgba(16, 185, 129, 0.14)",
    borderColor: "#10B981",
  },
  roleText: { fontSize: 12, fontWeight: "700", color: "#94A3B8" },
  roleTextActive: { color: "#34D399" },

  label: {
    fontSize: 12,
    fontWeight: "700",
    color: "#CBD5E1",
    marginBottom: 5,
    marginTop: 8,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111824",
    borderWidth: 1.5,
    borderColor: "#233043",
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  inputWrapFocus: { borderColor: "#3B82F6" },
  inputWrapValid: { borderColor: "#10B981" },
  inputWrapError: { borderColor: "#EF4444" },
  inputDisabled: { opacity: 0.55 },
  inputIcon: { fontSize: 14, marginRight: 8 },
  input: {
    flex: 1,
    paddingVertical: 11,
    fontSize: 13.5,
    color: "#FFFFFF",
  },
  validBadge: {
    width: 22,
    height: 22,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  validBadgeOk: { backgroundColor: "#10B981" },
  validBadgeErr: { backgroundColor: "#EF4444" },
  validBadgeText: { color: "#FFFFFF", fontSize: 12, fontWeight: "900" },
  eyeBtn: { paddingHorizontal: 6, paddingVertical: 6 },
  eyeText: { color: "#94A3B8", fontWeight: "700", fontSize: 12 },

  primaryBtn: {
    backgroundColor: "#10B981",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 18,
  },
  primaryBtnHover: { backgroundColor: "#34D399" },
  primaryBtnText: { color: "#052E16", fontWeight: "900", fontSize: 14.5 },

  otpToggleLink: {
    marginTop: 12,
    alignItems: "center",
  },
  otpToggleText: {
    color: "#94A3B8",
    fontSize: 12,
    fontWeight: "600",
    textDecorationLine: "underline",
  },
  otpContainer: {
    marginTop: 14,
    backgroundColor: "#111824",
    borderWidth: 1,
    borderColor: "#233043",
    borderRadius: 14,
    padding: 12,
  },
  otpHeaderLabel: {
    fontSize: 10.5,
    fontWeight: "900",
    color: "#64748B",
    letterSpacing: 1,
    marginBottom: 8,
  },
  otpPhoneInput: {
    backgroundColor: "#0D121A",
    borderWidth: 1,
    borderColor: "#233043",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: "#FFFFFF",
    marginBottom: 8,
  },
  secondaryBtn: {
    borderWidth: 1.5,
    borderColor: "#10B981",
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: "center",
    marginTop: 4,
  },
  secondaryBtnText: { color: "#34D399", fontWeight: "800", fontSize: 13 },
  otpTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  otpTimerLabel: { color: "#CBD5E1", fontSize: 12, fontWeight: "700" },
  timerBadge: {
    backgroundColor: "rgba(16, 185, 129, 0.16)",
    color: "#34D399",
    fontSize: 11,
    fontWeight: "800",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  otpCodeInput: {
    backgroundColor: "#0D121A",
    borderWidth: 1.5,
    borderColor: "#10B981",
    borderRadius: 10,
    paddingVertical: 10,
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: 8,
    textAlign: "center",
    color: "#FFFFFF",
  },
  otpActionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  editText: { color: "#94A3B8", fontWeight: "700", fontSize: 12 },

  switchRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 16,
  },
  switchText: { color: "#94A3B8", fontSize: 13 },
  switchLink: { color: "#34D399", fontWeight: "800", fontSize: 13 },
});