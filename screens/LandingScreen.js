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
  { name: "Madhapur", count: "24+ Properties", tag: "IT Hub" },
  { name: "Kukatpally", count: "31+ Properties", tag: "Family & PG" },
  { name: "Dilsukhnagar", count: "19+ Properties", tag: "Metro Access" },
  { name: "LB Nagar", count: "15+ Properties", tag: "Budget Friendly" },
];

const exploreCategories = [
  { icon: "🛏️", title: "Rooms / PG", sub: "Private, shared & hostels" },
  { icon: "🏡", title: "Homes", sub: "Flats, villas & builder floors" },
  { icon: "🏙️", title: "Apartments", sub: "Gated society 1/2/3 BHK" },
  { icon: "🏢", title: "Offices", sub: "Workspaces & coworking" },
  { icon: "🏬", title: "Shops", sub: "Retail & commercial spaces" },
  { icon: "🎓", title: "Bachelor Stays", sub: "Zero-restriction rentals" },
];

const ownerServices = [
  {
    icon: "🛡️",
    title: "OTP Tenant Verification",
    desc: "Every tenant and owner verifies via 6-digit OTP before connecting.",
  },
  {
    icon: "📋",
    title: "End-to-End Asset Management",
    desc: "Manage rent listings, tenant enquiries, and property visibility from one dashboard.",
  },
  {
    icon: "🤝",
    title: "Zero Brokerage Guarantee",
    desc: "Direct owner-to-tenant communication with transparent deposit terms.",
  },
];

const footerSections = [
  {
    heading: "For Tenants",
    links: [
      { label: "Popular Hyderabad Locations", desc: "Browse verified homes in Madhapur, Kukatpally & Dilsukhnagar." },
      { label: "Rooms, PG & Hostels", desc: "Find affordable single and shared stays with Wi-Fi and food." },
      { label: "Family Flats & Villas", desc: "Explore spacious 2 BHK and 3 BHK gated community apartments." },
      { label: "Zero Brokerage Homes", desc: "Connect directly with verified owners without paying middlemen." },
    ],
  },
  {
    heading: "For Owners & Management",
    links: [
      { label: "List Your Property Free", desc: "Create an Owner account and publish your listing in 60 seconds." },
      { label: "Property Asset Management", desc: "Track property views, manage enquiries, and switch tenant preferences." },
      { label: "Owner Verification Badge", desc: "Verify your property to rank higher in Hyderabad search results." },
      { label: "Commercial & Shop Rentals", desc: "List offices, retail shops, and workspaces across Telangana." },
    ],
  },
  {
    heading: "Company & Support",
    links: [
      { label: "About ToLetHub", desc: "Sign in or register to explore Hyderabad's direct rental ecosystem." },
      { label: "Vision & Trust Standards", desc: "Learn how we keep every listing authentic and fraud-free." },
      { label: "Help & Contact Support", desc: "Login or register to reach our Hyderabad support desk." },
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
      <StatusBar backgroundColor="#0F172A" barStyle="light-content" />

      {/* TOP HEADER (RentHubo Style Location Pill + Auth Buttons) */}
      <View style={styles.navbar}>
        <View style={styles.brandGroup}>
          <View style={styles.logoIconBox}>
            <Text style={{ fontSize: 18 }}>🏠</Text>
          </View>
          <View>
            <Text style={styles.brandName}>
              ToLet<Text style={{ color: "#3B82F6" }}>Hub</Text>
            </Text>
            <Pressable
              onPress={() =>
                openAuthPopup(
                  "Detect Your Nearby Area",
                  "Login or register with OTP to unlock GPS locality search across Hyderabad."
                )
              }
              style={({ hovered }) => [
                styles.locationChip,
                hovered && { backgroundColor: "#1E293B" },
              ]}
            >
              <Text style={styles.locationChipText}>⌖ Hyderabad ⌄</Text>
            </Pressable>
          </View>
        </View>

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
              <Text style={[styles.loginBtnText, hovered && { color: "#FFFFFF" }]}>
                ♙ Login
              </Text>
            )}
          </Pressable>

          <Pressable
            onPress={() => onNavigate("register")}
            style={({ hovered, pressed }) => [
              styles.postNavBtn,
              hovered && styles.postNavBtnHover,
              pressed && { transform: [{ scale: 0.97 }] },
            ]}
          >
            <Text style={styles.postNavBtnText}>＋ Register</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* HERO SECTION */}
        <View style={styles.heroBox}>
          {/* MODE SWITCHER PILLS */}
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
                    !active && hovered && { backgroundColor: "#334155" },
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

          <Text style={styles.heroTitle}>
            Find Rooms, Homes & Properties Across{" "}
            <Text style={{ color: "#60A5FA" }}>Hyderabad</Text>
          </Text>

          <Text style={styles.heroSub}>
            Zero brokerage marketplace & smart property management. Connect
            directly with verified owners and tenants.
          </Text>

          {/* FAKE SEARCH BAR TRIGGERING POPUP */}
          <Pressable
            onPress={() =>
              openAuthPopup(
                `Search ${selectedMode} Listings`,
                "Sign in or create a free account with OTP to search live listings, filter by budget, and contact owners."
              )
            }
            style={({ hovered }) => [
              styles.heroSearchTrigger,
              hovered && styles.heroSearchTriggerHover,
            ]}
          >
            <Text style={styles.heroSearchPlaceholder}>
              🔍 Search locality (Madhapur, Kukatpally, LB Nagar...)
            </Text>
            <View style={styles.heroSearchAction}>
              <Text style={styles.heroSearchActionText}>Explore →</Text>
            </View>
          </Pressable>

          {/* USE CURRENT LOCATION & POST PROPERTY */}
          <View style={styles.heroQuickRow}>
            <Pressable
              onPress={() =>
                openAuthPopup(
                  "Use Current Location",
                  "Login or register to automatically discover verified rentals near your current location."
                )
              }
              style={({ hovered }) => [
                styles.quickGhostBtn,
                hovered && styles.quickGhostBtnHover,
              ]}
            >
              <Text style={styles.quickGhostText}>◎ Use current location</Text>
            </Pressable>

            <Pressable
              onPress={() =>
                openAuthPopup(
                  "Post Your Property for Free",
                  "Register as an Owner with 6-digit OTP or login to list your room, home, shop, or office."
                )
              }
              style={({ hovered }) => [
                styles.quickBlueBtn,
                hovered && styles.quickBlueBtnHover,
              ]}
            >
              <Text style={styles.quickBlueText}>＋ Post Property Free</Text>
            </Pressable>
          </View>
        </View>

        {/* EXPLORE BY CATEGORY (RentHubo Style Grid with Hover Lift) */}
        <View style={styles.section}>
          <View style={styles.sectionHeadRow}>
            <View>
              <Text style={styles.kicker}>EXPLORE TOLETHUB</Text>
              <Text style={styles.sectionTitle}>All Property Categories</Text>
            </View>
            <Pressable
              onPress={() =>
                openAuthPopup(
                  "Browse All Properties",
                  "Login or create an account to view every verified rental property across Hyderabad."
                )
              }
              style={({ hovered }) => [
                styles.outlinePill,
                hovered && { backgroundColor: "#1D4ED8", borderColor: "#1D4ED8" },
              ]}
            >
              {({ hovered }) => (
                <Text
                  style={[
                    styles.outlinePillText,
                    hovered && { color: "#FFFFFF" },
                  ]}
                >
                  Browse all →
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
                    `Explore ${cat.title}`,
                    `${cat.sub}. Login or register with OTP to browse available ${cat.title.toLowerCase()} in Hyderabad.`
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
                        styles.catIconCircle,
                        hovered && { backgroundColor: "#1D4ED8" },
                      ]}
                    >
                      <Text style={{ fontSize: 20 }}>{cat.icon}</Text>
                    </View>
                    <Text style={styles.catTitle}>{cat.title} ›</Text>
                    <Text style={styles.catSub}>{cat.sub}</Text>
                  </>
                )}
              </Pressable>
            ))}
          </View>
        </View>

        {/* POPULAR LOCATIONS (RentHubo Style Locality Cards) */}
        <View style={styles.section}>
          <Text style={styles.kicker}>FIND A PLACE NEAR YOU</Text>
          <Text style={styles.sectionTitle}>Popular Hyderabad Locations</Text>

          <View style={styles.locGrid}>
            {popularLocalities.map((loc) => (
              <Pressable
                key={loc.name}
                onPress={() =>
                  openAuthPopup(
                    `Rentals in ${loc.name}`,
                    `View ${loc.count} (${loc.tag}) in ${loc.name}. Login or register to see full photos, rent, and owner contact.`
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
                    <View style={styles.locTopRow}>
                      <Text style={styles.locName}>⌖ {loc.name}</Text>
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

        {/* RENTO-HUB INSPIRED ASSET MANAGEMENT & TRUST SECTION */}
        <View style={styles.managementSection}>
          <Text style={styles.mgmtKicker}>SMART ASSET MANAGEMENT</Text>
          <Text style={styles.mgmtTitle}>
            Why Owners & Tenants Trust ToLetHub
          </Text>

          <View style={styles.mgmtList}>
            {ownerServices.map((srv) => (
              <Pressable
                key={srv.title}
                onPress={() =>
                  openAuthPopup(
                    srv.title,
                    `${srv.desc} Sign in or register to experience hassle-free property management.`
                  )
                }
                style={({ hovered }) => [
                  styles.mgmtCard,
                  hovered && styles.mgmtCardHover,
                ]}
              >
                <View style={styles.mgmtIconBox}>
                  <Text style={{ fontSize: 22 }}>{srv.icon}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.mgmtCardTitle}>{srv.title}</Text>
                  <Text style={styles.mgmtCardDesc}>{srv.desc}</Text>
                </View>
                <Text style={styles.mgmtArrow}>→</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* STYLISH HOVER FOOTER */}
        <View style={styles.footer}>
          <View style={styles.footerTop}>
            <Text style={styles.footerBrand}>
              Feel at Home with ToLet<Text style={{ color: "#60A5FA" }}>Hub</Text>
            </Text>
            <Text style={styles.footerDesc}>
              Hyderabad's modern rental marketplace & property management
              platform for Tenants, Bachelors, Families, and Property Owners.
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
                        {hovered ? "› " : "• "}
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

            <View style={styles.footerBottomActions}>
              <Pressable
                onPress={() => goToAuth("login")}
                style={({ hovered }) => [
                  styles.footerMiniBtn,
                  hovered && { backgroundColor: "#1E293B" },
                ]}
              >
                <Text style={styles.footerMiniText}>Login</Text>
              </Pressable>

              <Pressable
                onPress={() => goToAuth("register")}
                style={({ hovered }) => [
                  styles.footerMiniPrimary,
                  hovered && { backgroundColor: "#2563EB" },
                ]}
              >
                <Text style={styles.footerMiniPrimaryText}>Register Free →</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* LOGIN OR REGISTER POPUP MODAL */}
      <Modal
        visible={authModal.visible}
        transparent
        animationType="fade"
        onRequestClose={closeAuthPopup}
      >
        <Pressable style={styles.modalBackdrop} onPress={closeAuthPopup}>
          <Pressable style={styles.modalBox} onPress={() => {}}>
            <View style={styles.modalTopRow}>
              <View style={styles.modalBadge}>
                <Text style={styles.modalBadgeText}>🔐 Member Access</Text>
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
              <Text style={styles.modalPrimaryText}>
                ✨ Create Account (with 6-Digit OTP) →
              </Text>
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
                  Already have an account? Login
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
  navbar: {
    backgroundColor: "#0F172A",
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#1E293B",
  },
  brandGroup: { flexDirection: "row", alignItems: "center", gap: 10 },
  logoIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#1E293B",
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: { color: "#FFFFFF", fontSize: 18, fontWeight: "900" },
  locationChip: {
    marginTop: 2,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  locationChipText: { color: "#93C5FD", fontSize: 11, fontWeight: "700" },
  navButtons: { flexDirection: "row", alignItems: "center", gap: 8 },
  loginBtn: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: "#334155",
  },
  loginBtnHover: { backgroundColor: "#1E293B", borderColor: "#60A5FA" },
  loginBtnText: { color: "#CBD5E1", fontSize: 12, fontWeight: "700" },
  postNavBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 9,
    backgroundColor: "#1D4ED8",
  },
  postNavBtnHover: { backgroundColor: "#2563EB" },
  postNavBtnText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },

  // HERO
  heroBox: {
    backgroundColor: "#0F172A",
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 28,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  modeSwitchWrap: {
    flexDirection: "row",
    backgroundColor: "#1E293B",
    alignSelf: "flex-start",
    padding: 4,
    borderRadius: 12,
    marginBottom: 16,
  },
  modePill: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 9 },
  modePillActive: { backgroundColor: "#1D4ED8" },
  modePillText: { color: "#94A3B8", fontSize: 12, fontWeight: "700" },
  modePillTextActive: { color: "#FFFFFF", fontWeight: "800" },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "900",
    lineHeight: 34,
  },
  heroSub: {
    color: "#94A3B8",
    fontSize: 13,
    lineHeight: 19,
    marginTop: 10,
  },
  heroSearchTrigger: {
    marginTop: 18,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 2,
    borderColor: "transparent",
  },
  heroSearchTriggerHover: {
    borderColor: "#3B82F6",
    transform: [{ translateY: -2 }],
  },
  heroSearchPlaceholder: {
    color: "#64748B",
    fontSize: 12,
    flex: 1,
    marginRight: 8,
  },
  heroSearchAction: {
    backgroundColor: "#1D4ED8",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  heroSearchActionText: { color: "#FFFFFF", fontWeight: "800", fontSize: 12 },
  heroQuickRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 14,
  },
  quickGhostBtn: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: "#1E293B",
    borderWidth: 1,
    borderColor: "#334155",
  },
  quickGhostBtnHover: { borderColor: "#60A5FA", backgroundColor: "#273549" },
  quickGhostText: { color: "#93C5FD", fontSize: 12, fontWeight: "700" },
  quickBlueBtn: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: "rgba(37, 99, 235, 0.22)",
    borderWidth: 1,
    borderColor: "#3B82F6",
  },
  quickBlueBtnHover: { backgroundColor: "#1D4ED8" },
  quickBlueText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },

  // CATEGORIES
  section: { paddingHorizontal: 16, marginTop: 24 },
  sectionHeadRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  kicker: {
    fontSize: 10,
    fontWeight: "900",
    color: "#1D4ED8",
    letterSpacing: 1.4,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "900",
    color: "#0F172A",
    marginTop: 2,
  },
  outlinePill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: "#FFFFFF",
  },
  outlinePillText: { fontSize: 11, fontWeight: "800", color: "#1D4ED8" },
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
    padding: 14,
    marginBottom: 11,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
  },
  catCardHover: {
    borderColor: "#2563EB",
    backgroundColor: "#F8FAFF",
    transform: [{ translateY: -3 }],
    elevation: 3,
  },
  catIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 11,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  catTitle: { fontSize: 14, fontWeight: "900", color: "#0F172A" },
  catSub: { fontSize: 11, color: "#64748B", marginTop: 3 },

  // POPULAR LOCALITIES
  locGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 12,
  },
  locCard: {
    width: "48.5%",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
  },
  locCardHover: {
    borderColor: "#1D4ED8",
    backgroundColor: "#EFF6FF",
    transform: [{ translateY: -2 }],
  },
  locTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 4,
  },
  locName: { fontSize: 13, fontWeight: "900", color: "#0F172A" },
  locTag: {
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  locTagText: { fontSize: 9, fontWeight: "800", color: "#1D4ED8" },
  locCount: {
    fontSize: 11,
    color: "#1D4ED8",
    fontWeight: "700",
    marginTop: 8,
  },

  // ASSET MANAGEMENT
  managementSection: {
    marginHorizontal: 16,
    marginTop: 22,
    backgroundColor: "#EFF6FF",
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: "#DBEAFE",
  },
  mgmtKicker: {
    fontSize: 10,
    fontWeight: "900",
    color: "#1D4ED8",
    letterSpacing: 1.4,
  },
  mgmtTitle: {
    fontSize: 19,
    fontWeight: "900",
    color: "#0F172A",
    marginTop: 3,
    marginBottom: 14,
  },
  mgmtList: { gap: 10 },
  mgmtCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
  },
  mgmtCardHover: {
    borderColor: "#2563EB",
    transform: [{ translateX: 4 }],
  },
  mgmtIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
  },
  mgmtCardTitle: { fontSize: 14, fontWeight: "900", color: "#0F172A" },
  mgmtCardDesc: { fontSize: 11, color: "#475569", marginTop: 2, lineHeight: 16 },
  mgmtArrow: { fontSize: 16, fontWeight: "900", color: "#1D4ED8" },

  // FOOTER
  footer: {
    backgroundColor: "#0F172A",
    marginTop: 28,
    paddingHorizontal: 18,
    paddingTop: 26,
    paddingBottom: 24,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
  },
  footerTop: {
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#1E293B",
  },
  footerBrand: { color: "#FFFFFF", fontSize: 20, fontWeight: "900" },
  footerDesc: { color: "#94A3B8", fontSize: 12, lineHeight: 18, marginTop: 6 },
  footerGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 18,
    gap: 16,
  },
  footerCol: { minWidth: 150, flex: 1 },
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
    backgroundColor: "rgba(59, 130, 246, 0.18)",
    transform: [{ translateX: 4 }],
  },
  footerLinkText: { color: "#94A3B8", fontSize: 12, fontWeight: "600" },
  footerLinkTextHover: { color: "#60A5FA", fontWeight: "800" },
  footerBottom: {
    marginTop: 22,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#1E293B",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
  },
  footerCopy: { color: "#64748B", fontSize: 11 },
  footerBottomActions: { flexDirection: "row", gap: 8 },
  footerMiniBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#334155",
  },
  footerMiniText: { color: "#CBD5E1", fontSize: 11, fontWeight: "700" },
  footerMiniPrimary: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: "#1D4ED8",
  },
  footerMiniPrimaryText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },

  // MODAL
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.72)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalBox: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 22,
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
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  closeX: { color: "#475569", fontWeight: "900", fontSize: 13 },
  modalTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#0F172A",
    marginTop: 14,
  },
  modalDesc: {
    fontSize: 13,
    color: "#64748B",
    lineHeight: 19,
    marginTop: 6,
    marginBottom: 20,
  },
  modalPrimaryBtn: {
    backgroundColor: "#1D4ED8",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  modalPrimaryBtnHover: { backgroundColor: "#2563EB" },
  modalPrimaryText: { color: "#FFFFFF", fontWeight: "800", fontSize: 14 },
  modalSecondaryBtn: {
    marginTop: 10,
    backgroundColor: "#EFF6FF",
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#BFDBFE",
  },
  modalSecondaryBtnHover: {
    backgroundColor: "#0F172A",
    borderColor: "#0F172A",
  },
  modalSecondaryText: { color: "#1D4ED8", fontWeight: "800", fontSize: 13 },
});