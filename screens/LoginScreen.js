import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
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
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebaseConfig";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200";

export default function LoginScreen({
  onBack,
  onGoToRegister,
  onLoginSuccess,
}) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [focusedField, setFocusedField] = useState(null);

  const isEmailValid = email.includes("@") && email.includes(".");
  const isPasswordValid = password.length >= 6;

  const handleLogin = async () => {
    setErrorMsg("");
    setSuccessMsg("");
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password.trim()) {
      setErrorMsg("Please enter your registered email and password.");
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

      try {
        const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
        if (userDoc.exists()) {
          userData = { ...userData, ...userDoc.data() };
        }
      } catch (firestoreErr) {
        console.log("Profile fetch fallback used:", firestoreErr.message);
      }

      setLoading(false);
      onLoginSuccess?.(userData);
    } catch (error) {
      setLoading(false);
      if (
        error.code === "auth/user-not-found" ||
        error.code === "auth/invalid-credential" ||
        error.code === "auth/wrong-password"
      ) {
        setErrorMsg("Incorrect email or password. Please check and try again.");
      } else if (error.code === "auth/invalid-email") {
        setErrorMsg("Please enter a valid email address.");
      } else if (error.code === "auth/too-many-requests") {
        setErrorMsg("Too many attempts. Please wait a moment and try again.");
      } else {
        setErrorMsg(error.message);
      }
    }
  };

  const handleResetPassword = async () => {
    setErrorMsg("");
    setSuccessMsg("");
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !cleanEmail.includes("@")) {
      setErrorMsg("Please enter your registered email address.");
      return;
    }

    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      setLoading(false);
      setSuccessMsg(
        `Password reset link sent to ${cleanEmail}. Check your inbox or spam folder.`
      );
    } catch (error) {
      setLoading(false);
      if (error.code === "auth/user-not-found") {
        setErrorMsg("No account found with this email address.");
      } else if (error.code === "auth/invalid-email") {
        setErrorMsg("Please enter a valid email address.");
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
                    <Text style={styles.livePillText}>18+ Cities Live</Text>
                  </View>
                </View>

                <View style={styles.heroBottom}>
                  <Text style={styles.heroQuote}>
                    Find your next home or verified stay—with zero brokerage.
                  </Text>
                  <Text style={styles.heroSubQuote}>
                    Connect directly with property owners across Hyderabad,
                    Bengaluru, Shillong, Goa, and more.
                  </Text>

                  {/* FLOATING TRUST CARDS (Reference 2 inspired) */}
                  <View style={styles.floatingStatsRow}>
                    <View style={styles.floatingStatCard}>
                      <Text style={styles.floatingStatVal}>₹0</Text>
                      <Text style={styles.floatingStatLabel}>Brokerage Fee</Text>
                    </View>
                    <View style={styles.floatingStatCard}>
                      <Text style={styles.floatingStatVal}>100%</Text>
                      <Text style={styles.floatingStatLabel}>Direct Owners</Text>
                    </View>
                    <View style={styles.floatingStatCard}>
                      <Text style={styles.floatingStatVal}>24/7</Text>
                      <Text style={styles.floatingStatLabel}>WhatsApp Chat</Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* RIGHT FORM PANEL (Reference 1 & 2 Dark UI) */}
          <ScrollView
            contentContainerStyle={[
              styles.formPanel,
              !isDesktop && styles.formPanelMobile,
            ]}
            showsVerticalScrollIndicator={false}
          >
            {/* TOP NAV */}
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

            {/* GLOWING ORB ICON (Reference 1 inspired) */}
            <View style={styles.orbWrap}>
              <View style={styles.orbGlow}>
                <View style={styles.orbInner}>
                  <Text style={{ fontSize: 22 }}>
                    {forgotMode ? "🔑" : "✨"}
                  </Text>
                </View>
              </View>
            </View>

            {!forgotMode ? (
              <>
                <Text style={styles.title}>Welcome Back</Text>
                <Text style={styles.subtitle}>
                  Sign in to access verified rentals, hotels, and saved homes.
                </Text>

                {/* SEGMENTED TAB SWITCHER (Reference 2 inspired) */}
                <View style={styles.tabSwitch}>
                  <View style={[styles.tabBtn, styles.tabBtnActive]}>
                    <Text style={[styles.tabText, styles.tabTextActive]}>
                      Sign In
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => onGoToRegister?.()}
                    style={styles.tabBtn}
                  >
                    <Text style={styles.tabText}>Sign Up</Text>
                  </Pressable>
                </View>

                {errorMsg ? (
                  <View style={styles.errorBanner}>
                    <Text style={styles.errorBannerText}>⚠️ {errorMsg}</Text>
                  </View>
                ) : null}

                {/* EMAIL INPUT */}
                <Text style={styles.label}>Email Address</Text>
                <View
                  style={[
                    styles.inputWrap,
                    focusedField === "email" && styles.inputWrapFocus,
                    email.length > 0 &&
                      (isEmailValid
                        ? styles.inputWrapValid
                        : styles.inputWrapError),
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
                    editable={!loading}
                  />
                  {email.length > 0 && (
                    <View
                      style={[
                        styles.validBadge,
                        isEmailValid
                          ? styles.validBadgeOk
                          : styles.validBadgeErr,
                      ]}
                    >
                      <Text style={styles.validBadgeText}>
                        {isEmailValid ? "✓" : "!"}
                      </Text>
                    </View>
                  )}
                </View>

                {/* PASSWORD INPUT */}
                <View style={styles.labelRow}>
                  <Text style={styles.label}>Password</Text>
                  <Pressable
                    onPress={() => {
                      setErrorMsg("");
                      setSuccessMsg("");
                      setForgotMode(true);
                    }}
                  >
                    <Text style={styles.forgotLink}>Forgot Password?</Text>
                  </Pressable>
                </View>
                <View
                  style={[
                    styles.inputWrap,
                    focusedField === "password" && styles.inputWrapFocus,
                    password.length > 0 &&
                      (isPasswordValid
                        ? styles.inputWrapValid
                        : styles.inputWrapError),
                  ]}
                >
                  <Text style={styles.inputIcon}>🔒</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter your password"
                    placeholderTextColor="#64748B"
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={setPassword}
                    onFocus={() => setFocusedField("password")}
                    onBlur={() => setFocusedField(null)}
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

                {/* PRIMARY ACTION BUTTON */}
                <Pressable
                  onPress={handleLogin}
                  disabled={loading}
                  style={({ hovered, pressed }) => [
                    styles.primaryBtn,
                    hovered && styles.primaryBtnHover,
                    pressed && { transform: [{ scale: 0.985 }] },
                    loading && { opacity: 0.7 },
                  ]}
                >
                  {loading ? (
                    <ActivityIndicator color="#052E16" />
                  ) : (
                    <Text style={styles.primaryBtnText}>
                      Continue with Email →
                    </Text>
                  )}
                </Pressable>

                <Text style={styles.helperNote}>
                  You can add or update your mobile number anytime in Profile.
                </Text>

                <View style={styles.switchRow}>
                  <Text style={styles.switchText}>New to ToLetHub? </Text>
                  <Pressable onPress={() => onGoToRegister?.()}>
                    <Text style={styles.switchLink}>Create free account</Text>
                  </Pressable>
                </View>
              </>
            ) : (
              <>
                <Text style={styles.title}>Reset Password</Text>
                <Text style={styles.subtitle}>
                  Enter your registered email and we will send a password reset
                  link instantly.
                </Text>

                {errorMsg ? (
                  <View style={styles.errorBanner}>
                    <Text style={styles.errorBannerText}>⚠️ {errorMsg}</Text>
                  </View>
                ) : null}

                {successMsg ? (
                  <View style={styles.successBanner}>
                    <Text style={styles.successBannerText}>📩 {successMsg}</Text>
                  </View>
                ) : null}

                <Text style={styles.label}>Registered Email Address</Text>
                <View
                  style={[
                    styles.inputWrap,
                    focusedField === "email" && styles.inputWrapFocus,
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
                    editable={!loading}
                  />
                </View>

                <Pressable
                  onPress={handleResetPassword}
                  disabled={loading}
                  style={({ hovered, pressed }) => [
                    styles.primaryBtn,
                    hovered && styles.primaryBtnHover,
                    pressed && { transform: [{ scale: 0.985 }] },
                    loading && { opacity: 0.7 },
                  ]}
                >
                  {loading ? (
                    <ActivityIndicator color="#052E16" />
                  ) : (
                    <Text style={styles.primaryBtnText}>Send Reset Link →</Text>
                  )}
                </Pressable>

                <Pressable
                  onPress={() => {
                    setErrorMsg("");
                    setSuccessMsg("");
                    setForgotMode(false);
                  }}
                  style={styles.backToLoginBtn}
                >
                  <Text style={styles.switchLink}>← Back to Sign In</Text>
                </Pressable>
              </>
            )}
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
    minHeight: 620,
  },

  // LEFT HERO PANEL
  heroPanel: {
    flex: 1.08,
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
    padding: 32,
    justifyContent: "center",
  },
  formPanelMobile: {
    padding: 22,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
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

  // GLOWING ORB
  orbWrap: { alignItems: "center", marginBottom: 14 },
  orbGlow: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(16, 185, 129, 0.12)",
    borderWidth: 1.5,
    borderColor: "rgba(52, 211, 153, 0.55)",
    alignItems: "center",
    justifyContent: "center",
  },
  orbInner: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#111924",
    alignItems: "center",
    justifyContent: "center",
  },

  title: {
    fontSize: 25,
    fontWeight: "900",
    color: "#FFFFFF",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 13,
    color: "#94A3B8",
    textAlign: "center",
    marginTop: 5,
    marginBottom: 18,
    lineHeight: 19,
  },

  // TAB SWITCHER
  tabSwitch: {
    flexDirection: "row",
    backgroundColor: "#141C27",
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: "#1F2A3B",
    marginBottom: 16,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 9,
    alignItems: "center",
  },
  tabBtnActive: {
    backgroundColor: "#223044",
  },
  tabText: { color: "#64748B", fontSize: 13, fontWeight: "800" },
  tabTextActive: { color: "#FFFFFF" },

  errorBanner: {
    backgroundColor: "rgba(239, 68, 68, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(248, 113, 113, 0.45)",
    borderRadius: 10,
    padding: 11,
    marginBottom: 12,
  },
  errorBannerText: { color: "#FCA5A5", fontSize: 12, fontWeight: "700" },
  successBanner: {
    backgroundColor: "rgba(16, 185, 129, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(52, 211, 153, 0.45)",
    borderRadius: 10,
    padding: 11,
    marginBottom: 12,
  },
  successBannerText: { color: "#6EE7B7", fontSize: 12, fontWeight: "700" },

  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    color: "#CBD5E1",
    marginBottom: 6,
    marginTop: 6,
  },
  forgotLink: { fontSize: 12, fontWeight: "700", color: "#34D399" },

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
  inputIcon: { fontSize: 14, marginRight: 8 },
  input: {
    flex: 1,
    paddingVertical: 12,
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
    marginTop: 22,
  },
  primaryBtnHover: { backgroundColor: "#34D399" },
  primaryBtnText: { color: "#052E16", fontWeight: "900", fontSize: 14.5 },

  helperNote: {
    color: "#64748B",
    fontSize: 11.5,
    textAlign: "center",
    marginTop: 10,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 18,
  },
  switchText: { color: "#94A3B8", fontSize: 13 },
  switchLink: { color: "#34D399", fontWeight: "800", fontSize: 13 },
  backToLoginBtn: { marginTop: 18, alignItems: "center" },
});