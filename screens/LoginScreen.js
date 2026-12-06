import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Modal,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const popularLocalities = [
  { name: "Madhapur", count: "24+ Homes", tag: "IT Corridor" },
  { name: "Kukatpally", count: "31+ Homes", tag: "Family & PG" },
  { name: "Dilsukhnagar", count: "19+ Homes", tag: "Metro Hub" },
  { name: "LB Nagar", count: "15+ Homes", tag: "Value Stays" },
];

const exploreCategories = [
  { icon: "🛏️", title: "Rooms & PG", sub: "Single, shared & hostels" },
  { icon: "🏡", title: "Family Homes", sub: "2 & 3 BHK independent floors" },
  { icon: "🏢", title: "Apartments", sub: "Gated community flats" },
  { icon: "🎓", title: "Bachelor Stays", sub: "Zero-restriction rentals" },
  { icon: "🏬", title: "Commercial", sub: "Offices & retail shops" },
  { icon: "✨", title: "Verified Direct", sub: "Zero brokerage owners" },
];

const trustPillars = [
  {
    icon: "🤝",
    title: "0% Brokerage Fee",
    desc: "Speak directly with verified property owners—no middlemen or hidden commissions.",
  },
  {
    icon: "🛡️",
    title: "Verified Accounts & Listings",
    desc: "Every member verifies via OTP before listing or contacting property owners.",
  },
  {
    icon: "⚡",
    title: "60-Second Property Listing",
    desc: "Owners can publish flats, rooms, or PGs and switch modes anytime from Profile.",
  },
];

const footerSections = [
  {
    heading: "For Tenants",
    links: [
      {
        label: "Browse Hyderabad Flats",
        desc: "Explore verified 1, 2, and 3 BHK apartments across top localities.",
      },
      {
        label: "Rooms, PG & Hostels",
        desc: "Find budget-friendly single and shared stays with Wi-Fi and food.",
      },
      {
        label: "Bachelor Friendly Homes",
        desc: "Discover welcoming homes for students and working professionals.",
      },
      {
        label: "Zero Brokerage Guarantee",
        desc: "Connect directly with owners without paying brokerage fees.",
      },
    ],
  },
  {
    heading: "For Owners",
    links: [
      {
        label: "List Your Property",
        desc: "Create an Owner account and publish your rental listing in seconds.",
      },
      {
        label: "Manage Enquiries",
        desc: "Receive direct calls and messages from genuine tenants.",
      },
      {
        label: "Owner Verification",
        desc: "Build trust and get faster tenant responses on your listings.",
      },
      {
        label: "Commercial Rentals",
        desc: "List offices, shops, and workspaces across Hyderabad.",
      },
    ],
  },
  {
    heading: "Company",
    links: [
      {
        label: "About ToLetHub",
        desc: "Register or login to explore Hyderabad's rental marketplace.",
      },
      {
        label: "Safety & Trust",
        desc: "Learn how we keep every property and user interaction secure.",
      },
      {
        label: "Contact Support",
        desc: "Register or login to reach our Hyderabad support desk.",
      },
    ],
  },
];

export default function LandingScreen({ onNavigate }) {
  const [selectedMode, setSelectedMode] = useState("Rent");
  const [authModal, setAuthModal] = useState({
    visible: false,
    title: "",
    subtitle: "",
  });

  const openAuthPopup = (title, subtitle) => {
    setAuthModal({ visible: true, title, subtitle });
  };

  const closeAuthPopup = () => {
    setAuthModal({ visible: false, title: "", subtitle: "" });
  };

  const goToAuth = (screen) => {
    closeAuthPopup();
    onNavigate(screen);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#0B1120" barStyle="light-content" />

      {/* TOP NAVBAR */}
      <View style={styles.navbarWrapper}>
        <View style={styles.navbar}>
          <Pressable
            onPress={() =>
              openAuthPopup(
                "Welcome to ToLetHub Hyderabad",
                "Register a new account or login to browse verified rentals and list properties."
              )
            }
            style={({ hovered }) => [
              styles.brandGroup,
              hovered && { opacity: 0.9, transform: [{ scale: 1.01 }] },
            ]}
          >
            <View style={styles.logoIconBox}>
              <Text style={{ fontSize: 18 }}>🏠</Text>
            </View>
            <View>
              <Text style={styles.brandName}>
                ToLet<Text style={{ color: "#3B82F6" }}>Hub</Text>
              </Text>
              <Text style={styles.brandCity}>HYDERABAD • INDIA</Text>
            </View>
          </Pressable>

          <View style={styles.navButtons}>
            <Pressable
              onPress={() => onNavigate("login")}
              style={({ hovered, pressed }) => [
                styles.loginBtn,
                hovered && styles.loginBtnHover,
                pressed && { opacity: 0.85 },
              ]}
            >
              {({ hovered }) => (
                <Text
                  style={[styles.loginBtnText, hovered && { color: "#FFFFFF" }]}
                >
                  Login
                </Text>
              )}
            </Pressable>

            <Pressable
              onPress={() => onNavigate("register")}
              style={({ hovered, pressed }) => [
                styles.registerNavBtn,
                hovered && styles.registerNavBtnHover,
                pressed && { transform: [{ scale: 0.97 }] },
              ]}
            >
              <Text style={styles.registerNavBtnText}>Register</Text>
            </Pressable>
          </View>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* HERO SECTION */}
        <View style={styles.heroOuter}>
          <View style={styles.heroInner}>
            <View style={styles.heroBadgeRow}>
              <Pressable
                onPress={() =>
                  openAuthPopup(
                    "Direct Owner-to-Tenant Platform",
                    "Register or login to connect directly with verified Hyderabad property owners."
                  )
                }
                style={({ hovered }) => [
                  styles.heroPill,
                  hovered && {
                    backgroundColor: "rgba(37, 99, 235, 0.32)",
                    borderColor: "#60A5FA",
                  },
                ]}
              >
                <Text style={styles.heroPillText}>
                  ✦ DIRECT OWNER-TO-TENANT RENTAL PLATFORM
                </Text>
              </Pressable>
            </View>

            <Text style={styles.heroTitle}>
              Discover Your Ideal Home in{" "}
              <Text style={{ color: "#60A5FA" }}>Hyderabad</Text> Without
              Brokerage
            </Text>

            <Text style={styles.heroSub}>
              Verified apartments, independent houses, bachelor rooms, and PGs
              across Madhapur, Kukatpally, Dilsukhnagar, LB Nagar & Jubilee
              Hills.
            </Text>

            {/* MODE TABS */}
            <View style={styles.modeSwitchWrap}>
              {["Rent", "PG / Hostel", "Commercial"].map((mode) => {
                const active = selectedMode === mode;
                return (
                  <Pressable
                    key={mode}
                    onPress={() => setSelectedMode(mode)}
                    style={({ hovered }) => [
                      styles.modePill,
                      active && styles.modePillActive,
                      !active && hovered && styles.modePillHover,
                    ]}
                  >
                    <Text
                      style={[
                        styles.modePillText,
                        active && styles.modePillTextActive,
                      ]}
                    >
                      {mode}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* INTERACTIVE SEARCH CARD */}
            <Pressable
              onPress={() =>
                openAuthPopup(
                  `Explore ${selectedMode} Listings`,
                  "Register or login to browse verified listings, filter by budget, and contact owners directly."
                )
              }
              style={({ hovered, pressed }) => [
                styles.heroSearchBar,
                hovered && styles.heroSearchBarHover,
                pressed && { transform: [{ scale: 0.99 }] },
              ]}
            >
              {({ hovered }) => (
                <>
                  <View style={styles.searchLeft}>
                    <Text style={styles.searchPin}>📍 Hyderabad</Text>
                    <View style={styles.searchDivider} />
                    <Text style={styles.searchPlaceholder} numberOfLines={1}>
                      Search Madhapur, Kukatpally, LB Nagar...
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.searchCta,
                      hovered && { backgroundColor: "#1D4ED8" },
                    ]}
                  >
                    <Text style={styles.searchCtaText}>Search →</Text>
                  </View>
                </>
              )}
            </Pressable>

            {/* SECONDARY QUICK ACTIONS */}
            <View style={styles.heroActionsRow}>
              <Pressable
                onPress={() =>
                  openAuthPopup(
                    "Find Rentals Near You",
                    "Register or login to unlock instant locality and budget filters."
                  )
                }
                style={({ hovered, pressed }) => [
                  styles.ghostAction,
                  hovered && styles.ghostActionHover,
                  pressed && { transform: [{ scale: 0.98 }] },
                ]}
              >
                <Text style={styles.ghostActionText}>🔍 Browse All Homes</Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  openAuthPopup(
                    "List Your Property Free",
                    "Register as an Owner or login to publish your rental property in 60 seconds."
                  )
                }
                style={({ hovered, pressed }) => [
                  styles.outlineBlueAction,
                  hovered && styles.outlineBlueActionHover,
                  pressed && { transform: [{ scale: 0.98 }] },
                ]}
              >
                <Text style={styles.outlineBlueText}>＋ Post Property</Text>
              </Pressable>
            </View>

            {/* METRICS STRIP */}
            <View style={styles.metricsRow}>
              <Pressable
                onPress={() =>
                  openAuthPopup(
                    "Zero Brokerage Guarantee",
                    "Register or login to connect with owners without paying any brokerage."
                  )
                }
                style={({ hovered }) => [
                  styles.metricBox,
                  hovered && styles.metricBoxHover,
                ]}
              >
                <Text style={styles.metricNum}>₹0</Text>
                <Text style={styles.metricLabel}>Brokerage Fees</Text>
              </Pressable>
              <View style={styles.metricDivider} />
              <Pressable
                onPress={() =>
                  openAuthPopup(
                    "Direct Verified Owners",
                    "Register or login to view verified owner phone numbers and details."
                  )
                }
                style={({ hovered }) => [
                  styles.metricBox,
                  hovered && styles.metricBoxHover,
                ]}
              >
                <Text style={styles.metricNum}>100%</Text>
                <Text style={styles.metricLabel}>Direct Owners</Text>
              </Pressable>
              <View style={styles.metricDivider} />
              <Pressable
                onPress={() =>
                  openAuthPopup(
                    "50+ Hyderabad Localities",
                    "Register or login to search homes across every major Hyderabad neighborhood."
                  )
                }
                style={({ hovered }) => [
                  styles.metricBox,
                  hovered && styles.metricBoxHover,
                ]}
              >
                <Text style={styles.metricNum}>50+</Text>
                <Text style={styles.metricLabel}>Hyd Localities</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* MAIN CONTENT CONTAINER */}
        <View style={styles.mainContent}>
          {/* CATEGORIES */}
          <View style={styles.section}>
            <View style={styles.sectionHeadRow}>
              <View>
                <Text style={styles.kicker}>CURATED CATEGORIES</Text>
                <Text style={styles.sectionTitle}>
                  Every Rental Need Covered
                </Text>
              </View>
              <Pressable
                onPress={() =>
                  openAuthPopup(
                    "View All Categories",
                    "Register or login to browse every property category in Hyderabad."
                  )
                }
                style={({ hovered, pressed }) => [
                  styles.viewAllChip,
                  hovered && {
                    backgroundColor: "#1D4ED8",
                    borderColor: "#1D4ED8",
                    transform: [{ translateY: -1 }],
                  },
                  pressed && { opacity: 0.85 },
                ]}
              >
                {({ hovered }) => (
                  <Text
                    style={[
                      styles.viewAllChipText,
                      hovered && { color: "#FFFFFF" },
                    ]}
                  >
                    Explore all →
                  </Text>
                )}
              </Pressable>
            </View>

            <View style={styles.catGrid}>
              {exploreCategories.map((cat) => (
                <Pressable
                  key={cat.title}
                  onPress={() =>
                    openAuthPopup(
                      cat.title,
                      `${cat.sub}. Register or login to view available listings in Hyderabad.`
                    )
                  }
                  style={({ hovered, pressed }) => [
                    styles.catCard,
                    hovered && styles.catCardHover,
                    pressed && { transform: [{ scale: 0.98 }] },
                  ]}
                >
                  {({ hovered }) => (
                    <>
                      <View
                        style={[
                          styles.catIconWrap,
                          hovered && { backgroundColor: "#1D4ED8" },
                        ]}
                      >
                        <Text style={{ fontSize: 20 }}>{cat.icon}</Text>
                      </View>
                      <Text style={styles.catTitle}>{cat.title}</Text>
                      <Text style={styles.catSub}>{cat.sub}</Text>
                      <Text
                        style={[
                          styles.catLink,
                          hovered && { color: "#1D4ED8" },
                        ]}
                      >
                        View listings →
                      </Text>
                    </>
                  )}
                </Pressable>
              ))}
            </View>
          </View>

          {/* POPULAR LOCALITIES */}
          <View style={styles.section}>
            <Text style={styles.kicker}>NEIGHBORHOODS</Text>
            <Text style={styles.sectionTitle}>Popular Hyderabad Locations</Text>

            <View style={styles.locGrid}>
              {popularLocalities.map((loc) => (
                <Pressable
                  key={loc.name}
                  onPress={() =>
                    openAuthPopup(
                      `Rentals in ${loc.name}`,
                      `Browse ${loc.count} (${loc.tag}) in ${loc.name}. Register or login to view full details.`
                    )
                  }
                  style={({ hovered, pressed }) => [
                    styles.locCard,
                    hovered && styles.locCardHover,
                    pressed && { transform: [{ scale: 0.98 }] },
                  ]}
                >
                  {({ hovered }) => (
                    <>
                      <View style={styles.locHeader}>
                        <Text style={styles.locName}>📍 {loc.name}</Text>
                        <View
                          style={[
                            styles.locTag,
                            hovered && { backgroundColor: "#1D4ED8" },
                          ]}
                        >
                          <Text
                            style={[
                              styles.locTagText,
                              hovered && { color: "#FFFFFF" },
                            ]}
                          >
                            {loc.tag}
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.locCount}>{loc.count} →</Text>
                    </>
                  )}
                </Pressable>
              ))}
            </View>
          </View>

          {/* WHY TOLETHUB */}
          <View style={styles.trustBanner}>
            <Text style={styles.kicker}>SMART PROPERTY EXPERIENCE</Text>
            <Text style={styles.sectionTitle}>
              Built for Tenants & Property Owners
            </Text>

            <View style={styles.trustGrid}>
              {trustPillars.map((item) => (
                <Pressable
                  key={item.title}
                  onPress={() =>
                    openAuthPopup(
                      item.title,
                      `${item.desc} Register or login to get started.`
                    )
                  }
                  style={({ hovered, pressed }) => [
                    styles.trustCard,
                    hovered && styles.trustCardHover,
                    pressed && { transform: [{ scale: 0.99 }] },
                  ]}
                >
                  {({ hovered }) => (
                    <>
                      <View
                        style={[
                          styles.trustIconBox,
                          hovered && { backgroundColor: "#1D4ED8" },
                        ]}
                      >
                        <Text style={{ fontSize: 22 }}>{item.icon}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.trustTitle}>{item.title}</Text>
                        <Text style={styles.trustDesc}>{item.desc}</Text>
                      </View>
                    </>
                  )}
                </Pressable>
              ))}
            </View>
          </View>
        </View>

        {/* FOOTER */}
        <View style={styles.footerOuter}>
          <View style={styles.footerInner}>
            <View style={styles.footerTop}>
              <Text style={styles.footerBrand}>
                ToLet<Text style={{ color: "#60A5FA" }}>Hub</Text> Hyderabad
              </Text>
              <Text style={styles.footerTagline}>
                A direct, transparent rental marketplace connecting Hyderabad
                tenants and verified property owners.
              </Text>
            </View>

            <View style={styles.footerGrid}>
              {footerSections.map((sec) => (
                <View key={sec.heading} style={styles.footerCol}>
                  <Text style={styles.footerColTitle}>{sec.heading}</Text>
                  {sec.links.map((item) => (
                    <Pressable
                      key={item.label}
                      onPress={() => openAuthPopup(item.label, item.desc)}
                      style={({ hovered, pressed }) => [
                        styles.footerLinkItem,
                        hovered && styles.footerLinkItemHover,
                        pressed && { opacity: 0.75 },
                      ]}
                    >
                      {({ hovered }) => (
                        <Text
                          style={[
                            styles.footerLinkText,
                            hovered && styles.footerLinkTextHover,
                          ]}
                        >
                          {hovered ? "→ " : "• "}
                          {item.label}
                        </Text>
                      )}
                    </Pressable>
                  ))}
                </View>
              ))}
            </View>

            <View style={styles.footerBottom}>
              <Text style={styles.footerCopy}>
                © 2026 ToLetHub Hyderabad. All rights reserved.
              </Text>

              <View style={styles.footerActions}>
                <Pressable
                  onPress={() => goToAuth("login")}
                  style={({ hovered, pressed }) => [
                    styles.footerLoginBtn,
                    hovered && {
                      backgroundColor: "#1E293B",
                      borderColor: "#60A5FA",
                    },
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  <Text style={styles.footerLoginText}>Login</Text>
                </Pressable>

                <Pressable
                  onPress={() => goToAuth("register")}
                  style={({ hovered, pressed }) => [
                    styles.footerCreateBtn,
                    hovered && {
                      backgroundColor: "#1D4ED8",
                      transform: [{ translateY: -1 }],
                    },
                    pressed && { transform: [{ scale: 0.97 }] },
                  ]}
                >
                  <Text style={styles.footerCreateText}>Register →</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* REGISTER / LOGIN POPUP MODAL */}
      <Modal
        visible={authModal.visible}
        transparent
        animationType="fade"
        onRequestClose={closeAuthPopup}
      >
        <Pressable style={styles.modalBackdrop} onPress={closeAuthPopup}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.modalTopRow}>
              <View style={styles.modalBadge}>
                <Text style={styles.modalBadgeText}>🏠 ToLetHub Access</Text>
              </View>
              <Pressable
                onPress={closeAuthPopup}
                style={({ hovered }) => [
                  styles.closeCircle,
                  hovered && { backgroundColor: "#E2E8F0" },
                ]}
              >
                <Text style={styles.closeX}>✕</Text>
              </Pressable>
            </View>

            <Text style={styles.modalTitle}>{authModal.title}</Text>
            <Text style={styles.modalDesc}>{authModal.subtitle}</Text>

            <Pressable
              onPress={() => goToAuth("register")}
              style={({ hovered, pressed }) => [
                styles.modalPrimaryBtn,
                hovered && styles.modalPrimaryBtnHover,
                pressed && { transform: [{ scale: 0.98 }] },
              ]}
            >
              <Text style={styles.modalPrimaryText}>Register →</Text>
            </Pressable>

            <Pressable
              onPress={() => goToAuth("login")}
              style={({ hovered, pressed }) => [
                styles.modalSecondaryBtn,
                hovered && styles.modalSecondaryBtnHover,
                pressed && { transform: [{ scale: 0.98 }] },
              ]}
            >
              {({ hovered }) => (
                <Text
                  style={[
                    styles.modalSecondaryText,
                    hovered && { color: "#FFFFFF" },
                  ]}
                >
                  Login
                </Text>
              )}
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },

  // NAVBAR
  navbarWrapper: {
    backgroundColor: "#0B1120",
    borderBottomWidth: 1,
    borderBottomColor: "#1E293B",
  },
  navbar: {
    maxWidth: 1080,
    width: "100%",
    alignSelf: "center",
    paddingHorizontal: 18,
    paddingVertical: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brandGroup: { flexDirection: "row", alignItems: "center", gap: 10 },
  logoIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#172554",
    borderWidth: 1,
    borderColor: "#1D4ED8",
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: { color: "#FFFFFF", fontSize: 20, fontWeight: "900" },
  brandCity: {
    color: "#93C5FD",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  navButtons: { flexDirection: "row", alignItems: "center", gap: 10 },
  loginBtn: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#334155",
  },
  loginBtnHover: {
    backgroundColor: "#1E293B",
    borderColor: "#60A5FA",
    transform: [{ translateY: -1 }],
  },
  loginBtnText: { color: "#E2E8F0", fontSize: 12, fontWeight: "700" },
  registerNavBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: "#2563EB",
  },
  registerNavBtnHover: {
    backgroundColor: "#1D4ED8",
    transform: [{ translateY: -1 }],
  },
  registerNavBtnText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },

  // HERO
  heroOuter: {
    backgroundColor: "#0B1120",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    paddingBottom: 34,
  },
  heroInner: {
    maxWidth: 1080,
    width: "100%",
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 26,
  },
  heroBadgeRow: { flexDirection: "row", marginBottom: 14 },
  heroPill: {
    backgroundColor: "rgba(37, 99, 235, 0.18)",
    borderWidth: 1,
    borderColor: "rgba(96, 165, 250, 0.4)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  heroPillText: {
    color: "#93C5FD",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "900",
    lineHeight: 38,
    maxWidth: 720,
  },
  heroSub: {
    color: "#94A3B8",
    fontSize: 14,
    lineHeight: 21,
    marginTop: 12,
    maxWidth: 640,
  },
  modeSwitchWrap: {
    flexDirection: "row",
    backgroundColor: "#111827",
    alignSelf: "flex-start",
    padding: 4,
    borderRadius: 12,
    marginTop: 22,
    borderWidth: 1,
    borderColor: "#1E293B",
  },
  modePill: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 9 },
  modePillActive: { backgroundColor: "#2563EB" },
  modePillHover: { backgroundColor: "#1E293B" },
  modePillText: { color: "#94A3B8", fontSize: 12, fontWeight: "700" },
  modePillTextActive: { color: "#FFFFFF", fontWeight: "800" },

  heroSearchBar: {
    marginTop: 14,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 2,
    borderColor: "#E2E8F0",
    maxWidth: 760,
  },
  heroSearchBarHover: {
    borderColor: "#3B82F6",
    transform: [{ translateY: -2 }],
  },
  searchLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 8,
  },
  searchPin: { fontSize: 12, fontWeight: "800", color: "#0F172A" },
  searchDivider: {
    width: 1,
    height: 18,
    backgroundColor: "#CBD5E1",
    marginHorizontal: 10,
  },
  searchPlaceholder: { color: "#64748B", fontSize: 12, flex: 1 },
  searchCta: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 11,
  },
  searchCtaText: { color: "#FFFFFF", fontWeight: "800", fontSize: 12 },

  heroActionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 16,
  },
  ghostAction: {
    backgroundColor: "#1E293B",
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: "#334155",
  },
  ghostActionHover: {
    borderColor: "#60A5FA",
    backgroundColor: "#273549",
    transform: [{ translateY: -2 }],
  },
  ghostActionText: { color: "#E2E8F0", fontSize: 12, fontWeight: "800" },
  outlineBlueAction: {
    backgroundColor: "rgba(37, 99, 235, 0.2)",
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: "#3B82F6",
  },
  outlineBlueActionHover: {
    backgroundColor: "#2563EB",
    transform: [{ translateY: -2 }],
  },
  outlineBlueText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },

  metricsRow: {
    flexDirection: "row",
    backgroundColor: "#111827",
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 10,
    marginTop: 26,
    borderWidth: 1,
    borderColor: "#1E293B",
    maxWidth: 760,
    justifyContent: "space-around",
    alignItems: "center",
  },
  metricBox: {
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 10,
  },
  metricBoxHover: {
    backgroundColor: "#1E293B",
    transform: [{ translateY: -2 }],
  },
  metricNum: { color: "#60A5FA", fontSize: 20, fontWeight: "900" },
  metricLabel: { color: "#94A3B8", fontSize: 11, fontWeight: "700", marginTop: 2 },
  metricDivider: { width: 1, height: 28, backgroundColor: "#1E293B" },

  // CONTENT
  mainContent: {
    maxWidth: 1080,
    width: "100%",
    alignSelf: "center",
    paddingHorizontal: 18,
  },
  section: { marginTop: 28 },
  sectionHeadRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  kicker: {
    fontSize: 10,
    fontWeight: "900",
    color: "#2563EB",
    letterSpacing: 1.5,
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: "900",
    color: "#0F172A",
    marginTop: 3,
  },
  viewAllChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: "#FFFFFF",
  },
  viewAllChipText: { fontSize: 11, fontWeight: "800", color: "#1D4ED8" },

  catGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 14,
  },
  catCard: {
    width: "48.5%",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
  },
  catCardHover: {
    borderColor: "#2563EB",
    backgroundColor: "#F8FAFF",
    transform: [{ translateY: -3 }],
    elevation: 3,
  },
  catIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  catTitle: { fontSize: 15, fontWeight: "900", color: "#0F172A" },
  catSub: { fontSize: 12, color: "#64748B", marginTop: 3 },
  catLink: { fontSize: 11, fontWeight: "800", color: "#475569", marginTop: 10 },

  locGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 14,
  },
  locCard: {
    width: "48.5%",
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
  },
  locCardHover: {
    borderColor: "#2563EB",
    backgroundColor: "#EFF6FF",
    transform: [{ translateY: -3 }],
  },
  locHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 4,
  },
  locName: { fontSize: 14, fontWeight: "900", color: "#0F172A" },
  locTag: {
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  locTagText: { fontSize: 9, fontWeight: "800", color: "#1D4ED8" },
  locCount: { fontSize: 12, color: "#2563EB", fontWeight: "800", marginTop: 10 },

  trustBanner: {
    marginTop: 24,
    backgroundColor: "#EFF6FF",
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: "#DBEAFE",
  },
  trustGrid: { gap: 12, marginTop: 14 },
  trustCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
  },
  trustCardHover: {
    borderColor: "#2563EB",
    backgroundColor: "#F8FAFF",
    transform: [{ translateX: 4 }],
  },
  trustIconBox: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
  },
  trustTitle: { fontSize: 15, fontWeight: "900", color: "#0F172A" },
  trustDesc: { fontSize: 12, color: "#475569", marginTop: 3, lineHeight: 18 },

  // FOOTER
  footerOuter: {
    backgroundColor: "#0B1120",
    marginTop: 34,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 30,
    paddingBottom: 26,
  },
  footerInner: {
    maxWidth: 1080,
    width: "100%",
    alignSelf: "center",
    paddingHorizontal: 20,
  },
  footerTop: {
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#1E293B",
  },
  footerBrand: { color: "#FFFFFF", fontSize: 21, fontWeight: "900" },
  footerTagline: {
    color: "#94A3B8",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 6,
    maxWidth: 540,
  },
  footerGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 20,
    gap: 18,
  },
  footerCol: { minWidth: 160, flex: 1 },
  footerColTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "900",
    marginBottom: 10,
  },
  footerLinkItem: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginBottom: 3,
  },
  footerLinkItemHover: {
    backgroundColor: "rgba(37, 99, 235, 0.2)",
    transform: [{ translateX: 4 }],
  },
  footerLinkText: { color: "#94A3B8", fontSize: 12, fontWeight: "600" },
  footerLinkTextHover: { color: "#60A5FA", fontWeight: "800" },
  footerBottom: {
    marginTop: 24,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: "#1E293B",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 12,
  },
  footerCopy: { color: "#64748B", fontSize: 11 },
  footerActions: { flexDirection: "row", gap: 10 },
  footerLoginBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: "#334155",
  },
  footerLoginText: { color: "#E2E8F0", fontSize: 12, fontWeight: "700" },
  footerCreateBtn: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 9,
    backgroundColor: "#2563EB",
  },
  footerCreateText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },

  // MODAL
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(11, 17, 32, 0.76)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: {
    width: "100%",
    maxWidth: 410,
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 24,
  },
  modalTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalBadge: {
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  modalBadgeText: { color: "#1D4ED8", fontSize: 11, fontWeight: "800" },
  closeCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  closeX: { color: "#475569", fontWeight: "900", fontSize: 13 },
  modalTitle: {
    fontSize: 21,
    fontWeight: "900",
    color: "#0F172A",
    marginTop: 16,
  },
  modalDesc: {
    fontSize: 13,
    color: "#64748B",
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 22,
  },
  modalPrimaryBtn: {
    backgroundColor: "#2563EB",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  modalPrimaryBtnHover: {
    backgroundColor: "#1D4ED8",
    transform: [{ translateY: -1 }],
  },
  modalPrimaryText: { color: "#FFFFFF", fontWeight: "800", fontSize: 14 },
  modalSecondaryBtn: {
    marginTop: 10,
    backgroundColor: "#F8FAFC",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
  },
  modalSecondaryBtnHover: {
    backgroundColor: "#0F172A",
    borderColor: "#0F172A",
    transform: [{ translateY: -1 }],
  },
  modalSecondaryText: { color: "#0F172A", fontWeight: "800", fontSize: 13 },
});