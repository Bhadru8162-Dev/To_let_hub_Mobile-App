import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const stats = [
  { icon: "🏠", value: "1000+", label: "Properties" },
  { icon: "👥", value: "500+", label: "Property Owners" },
  { icon: "📍", value: "50+", label: "Areas Covered" },
  { icon: "🔒", value: "100%", label: "Secure Platform" },
];

const categories = [
  { icon: "🏢", title: "Apartments" },
  { icon: "🏡", title: "Independent House" },
  { icon: "🛏️", title: "Rooms" },
  { icon: "🎓", title: "Bachelor" },
  { icon: "👨‍👩‍👧", title: "Family" },
  { icon: "🏘️", title: "PG" },
];

const featuredPreview = [
  {
    id: "1",
    tag: "Family",
    title: "Modern 2 BHK Apartment",
    location: "Hyderabad, Dilsukhnagar",
    price: "₹12,000",
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800",
  },
  {
    id: "2",
    tag: "Bachelor",
    title: "Fully Furnished Room",
    location: "Hyderabad, LB Nagar",
    price: "₹6,500",
    image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800",
  },
  {
    id: "3",
    tag: "Family",
    title: "Spacious 3 BHK House",
    location: "Hyderabad, Jubilee Hills",
    price: "₹18,000",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800",
  },
];

export default function LandingScreen({ onNavigate }) {
  const [searchQuery, setSearchQuery] = useState("");

  const promptAuth = () => {
    Alert.alert(
      "Sign In Required",
      "Please Login or Sign Up to unlock full property details, contacts, and dashboards.",
      [
        { text: "Login", onPress: () => onNavigate("login") },
        { text: "Sign Up", onPress: () => onNavigate("register") },
        { text: "Cancel", style: "cancel" },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* TOP HEADER */}
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.logoIconBox}>
              <Text style={styles.logoEmoji}>🏠</Text>
            </View>
            <View>
              <Text style={styles.logo}>
                ToLet<Text style={styles.logoBlue}>Hub</Text>
              </Text>
              <Text style={styles.tagline}>Find Your Perfect Home</Text>
            </View>
          </View>

          <View style={styles.authButtons}>
            <TouchableOpacity
              style={styles.loginButton}
              onPress={() => onNavigate("login")}
            >
              <Text style={styles.loginText}>Login</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.signUpButton}
              onPress={() => onNavigate("register")}
            >
              <Text style={styles.signUpText}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* HERO SECTION */}
        <View style={styles.heroSection}>
          <View style={styles.trustPill}>
            <Text style={styles.trustPillText}>
              🛡️ Trusted platform for finding rental properties
            </Text>
          </View>

          <Text style={styles.heroTitle}>
            Find Your <Text style={styles.heroTitleBlue}>Perfect Home</Text>
          </Text>

          <Text style={styles.heroSubtitle}>
            Discover rental properties near you without searching street-by-street.
            Find a home that matches your budget, location and lifestyle.
          </Text>

          {/* SEARCH BAR */}
          <View style={styles.searchBox}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search by locality, area or city..."
              placeholderTextColor="#9299A5"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            <TouchableOpacity style={styles.searchBtn} onPress={promptAuth}>
              <Text style={styles.searchBtnText}>Search</Text>
            </TouchableOpacity>
          </View>

          {/* ACTION BUTTONS */}
          <View style={styles.heroBtnRow}>
            <TouchableOpacity style={styles.primaryHeroBtn} onPress={promptAuth}>
              <Text style={styles.primaryHeroBtnText}>🏠 Explore Properties</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.secondaryHeroBtn} onPress={promptAuth}>
              <Text style={styles.secondaryHeroBtnText}>📍 Find Nearby</Text>
            </TouchableOpacity>
          </View>

          {/* HERO IMAGE WITH RATING CARD */}
          <View style={styles.heroImageWrapper}>
            <Image
              source={{
                uri: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900",
              }}
              style={styles.heroImage}
            />
            <View style={styles.ratingBadge}>
              <Text style={styles.ratingScore}>⭐ 4.8/5</Text>
              <Text style={styles.ratingLabel}>Trusted by renters</Text>
            </View>
          </View>
        </View>

        {/* STATS BAR */}
        <View style={styles.statsCard}>
          {stats.map((item, idx) => (
            <View key={idx} style={styles.statItem}>
              <Text style={styles.statIcon}>{item.icon}</Text>
              <Text style={styles.statValue}>{item.value}</Text>
              <Text style={styles.statLabel}>{item.label}</Text>
            </View>
          ))}
        </View>

        {/* EXPLORE CATEGORIES */}
        <View style={styles.section}>
          <Text style={styles.sectionKicker}>EXPLORE</Text>
          <Text style={styles.sectionTitle}>Find What You're Looking For</Text>
          <Text style={styles.sectionSub}>
            Choose a category and discover properties that match your needs.
          </Text>

          <View style={styles.categoryGrid}>
            {categories.map((cat, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.categoryCard}
                onPress={promptAuth}
              >
                <View style={styles.catIconBox}>
                  <Text style={styles.catIcon}>{cat.icon}</Text>
                </View>
                <Text style={styles.catTitle}>{cat.title}</Text>
                <Text style={styles.catExplore}>Explore →</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* FEATURED PROPERTIES */}
        <View style={styles.section}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.sectionKicker}>FEATURED</Text>
              <Text style={styles.sectionTitle}>Featured Properties</Text>
              <Text style={styles.sectionSub}>
                Explore our available rental properties.
              </Text>
            </View>
            <TouchableOpacity style={styles.viewAllBtn} onPress={promptAuth}>
              <Text style={styles.viewAllText}>View All →</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginTop: 14 }}
          >
            {featuredPreview.map((item) => (
              <View key={item.id} style={styles.featuredCard}>
                <View>
                  <Image
                    source={{ uri: item.image }}
                    style={styles.featuredImage}
                  />
                  <View style={styles.tagPill}>
                    <Text style={styles.tagPillText}>{item.tag}</Text>
                  </View>
                  <TouchableOpacity style={styles.heartCircle} onPress={promptAuth}>
                    <Text style={styles.heartIcon}>♡</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.featuredBody}>
                  <Text style={styles.featuredTitle}>{item.title}</Text>
                  <Text style={styles.featuredLoc}>📍 {item.location}</Text>

                  <View style={styles.featuredFooter}>
                    <Text style={styles.featuredPrice}>
                      {item.price}
                      <Text style={styles.featuredMonth}>/month</Text>
                    </Text>
                    <TouchableOpacity
                      style={styles.detailsPill}
                      onPress={promptAuth}
                    >
                      <Text style={styles.detailsPillText}>View Details</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* NEARBY PROPERTIES PREVIEW */}
        <View style={styles.section}>
          <Text style={styles.sectionKicker}>NEARBY PROPERTIES</Text>
          <Text style={styles.sectionTitle}>
            Find a Home <Text style={{ color: "#2878F0" }}>Near You</Text>
          </Text>
          <Text style={styles.sectionSub}>
            Explore rentals in your area, save travel time and find your next home faster.
          </Text>

          <TouchableOpacity style={styles.nearbyBtn} onPress={promptAuth}>
            <Text style={styles.nearbyBtnText}>📍 Explore Nearby Properties</Text>
          </TouchableOpacity>

          <View style={styles.mapPlaceholder}>
            <Text style={{ fontSize: 32 }}>📍</Text>
            <Text style={styles.mapTitle}>Properties Near You</Text>
            <Text style={styles.mapSub}>Map view coming soon</Text>
          </View>
        </View>

        {/* BLUE OWNER BANNER */}
        <View style={styles.blueBanner}>
          <Text style={styles.blueBannerTitle}>Have a Property to Rent?</Text>
          <Text style={styles.blueBannerSub}>
            List your property on ToLetHub and reach potential tenants easily.
          </Text>
          <TouchableOpacity style={styles.bannerBtn} onPress={promptAuth}>
            <Text style={styles.bannerBtnText}>List Your Property →</Text>
          </TouchableOpacity>
        </View>

        {/* DARK FOOTER */}
        <View style={styles.darkFooter}>
          <View style={styles.brandRow}>
            <View style={styles.logoIconBox}>
              <Text style={styles.logoEmoji}>🏠</Text>
            </View>
            <View>
              <Text style={[styles.logo, { color: "#FFFFFF" }]}>ToLetHub</Text>
              <Text style={styles.tagline}>Find Your Perfect Home</Text>
            </View>
          </View>

          <Text style={styles.footerBio}>
            Making it easier for bachelors and families to find rental properties
            without the hassle of searching street-by-street.
          </Text>

          <View style={styles.footerLinksRow}>
            <View style={styles.footerCol}>
              <Text style={styles.footerHeading}>For Tenants</Text>
              <Text style={styles.footerLink}>Find Properties</Text>
              <Text style={styles.footerLink}>Search Nearby</Text>
              <Text style={styles.footerLink}>Favorites</Text>
              <Text style={styles.footerLink}>My Profile</Text>
            </View>

            <View style={styles.footerCol}>
              <Text style={styles.footerHeading}>For Owners</Text>
              <Text style={styles.footerLink}>List Property</Text>
              <Text style={styles.footerLink}>My Listings</Text>
              <Text style={styles.footerLink}>Owner Dashboard</Text>
              <Text style={styles.footerLink}>Premium Listings</Text>
            </View>

            <View style={styles.footerCol}>
              <Text style={styles.footerHeading}>Support</Text>
              <Text style={styles.footerLink}>Help & Support</Text>
              <Text style={styles.footerLink}>FAQs</Text>
              <Text style={styles.footerLink}>Contact Us</Text>
              <Text style={styles.footerLink}>Report Listing</Text>
            </View>
          </View>

          <Text style={styles.copyright}>
            © 2026 ToLetHub. All Rights Reserved.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  header: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  logoIconBox: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
  },
  logoEmoji: { fontSize: 18 },
  logo: { fontSize: 20, fontWeight: "900", color: "#0F172A" },
  logoBlue: { color: "#1D4ED8" },
  tagline: { fontSize: 9, color: "#64748B" },
  authButtons: { flexDirection: "row", gap: 8 },
  loginButton: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: "#FFFFFF",
  },
  loginText: { color: "#1D4ED8", fontWeight: "700", fontSize: 12 },
  signUpButton: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: "#1D4ED8",
  },
  signUpText: { color: "#FFFFFF", fontWeight: "700", fontSize: 12 },
  heroSection: { padding: 20, backgroundColor: "#F8FAFC" },
  trustPill: {
    alignSelf: "flex-start",
    backgroundColor: "#DBEAFE",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 14,
  },
  trustPillText: { color: "#1D4ED8", fontSize: 11, fontWeight: "700" },
  heroTitle: { fontSize: 32, fontWeight: "900", color: "#0F172A", lineHeight: 38 },
  heroTitleBlue: { color: "#1D4ED8" },
  heroSubtitle: {
    fontSize: 13,
    color: "#475569",
    lineHeight: 20,
    marginTop: 12,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingLeft: 12,
    paddingRight: 6,
    paddingVertical: 6,
    marginTop: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  searchIcon: { fontSize: 15 },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 12, color: "#0F172A" },
  searchBtn: {
    backgroundColor: "#1D4ED8",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  searchBtnText: { color: "#FFFFFF", fontWeight: "700", fontSize: 12 },
  heroBtnRow: { flexDirection: "row", gap: 10, marginTop: 14 },
  primaryHeroBtn: {
    backgroundColor: "#1D4ED8",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  primaryHeroBtnText: { color: "#FFFFFF", fontWeight: "700", fontSize: 12 },
  secondaryHeroBtn: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  secondaryHeroBtnText: { color: "#1D4ED8", fontWeight: "700", fontSize: 12 },
  heroImageWrapper: { marginTop: 22, position: "relative" },
  heroImage: { width: "100%", height: 210, borderRadius: 16 },
  ratingBadge: {
    position: "absolute",
    bottom: 12,
    left: 12,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    elevation: 4,
  },
  ratingScore: { fontSize: 13, fontWeight: "900", color: "#0F172A" },
  ratingLabel: { fontSize: 10, color: "#64748B" },
  statsCard: {
    marginHorizontal: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 8,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  statItem: { width: "48%", alignItems: "center", paddingVertical: 10 },
  statIcon: { fontSize: 20, marginBottom: 4 },
  statValue: { fontSize: 18, fontWeight: "900", color: "#1D4ED8" },
  statLabel: { fontSize: 11, color: "#64748B", marginTop: 2 },
  section: { paddingHorizontal: 18, paddingTop: 28 },
  sectionKicker: {
    fontSize: 10,
    fontWeight: "900",
    color: "#1D4ED8",
    letterSpacing: 1.5,
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: "900",
    color: "#0F172A",
    marginTop: 4,
  },
  sectionSub: { fontSize: 12, color: "#64748B", marginTop: 4, lineHeight: 18 },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 16,
  },
  categoryCard: {
    width: "31%",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 6,
    alignItems: "center",
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  catIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  catIcon: { fontSize: 18 },
  catTitle: {
    fontSize: 11,
    fontWeight: "800",
    color: "#0F172A",
    textAlign: "center",
  },
  catExplore: { fontSize: 10, color: "#1D4ED8", fontWeight: "700", marginTop: 4 },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  viewAllBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: "#FFFFFF",
  },
  viewAllText: { fontSize: 11, fontWeight: "700", color: "#1D4ED8" },
  featuredCard: {
    width: 250,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    marginRight: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  featuredImage: { width: "100%", height: 140 },
  tagPill: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagPillText: { fontSize: 10, fontWeight: "800", color: "#1D4ED8" },
  heartCircle: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  heartIcon: { fontSize: 15, color: "#EF4444" },
  featuredBody: { padding: 14 },
  featuredTitle: { fontSize: 15, fontWeight: "800", color: "#0F172A" },
  featuredLoc: { fontSize: 11, color: "#64748B", marginTop: 4 },
  featuredFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  featuredPrice: { fontSize: 15, fontWeight: "900", color: "#1D4ED8" },
  featuredMonth: { fontSize: 10, fontWeight: "400", color: "#64748B" },
  detailsPill: {
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  detailsPillText: { fontSize: 10, fontWeight: "700", color: "#1D4ED8" },
  nearbyBtn: {
    backgroundColor: "#1D4ED8",
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 10,
    alignSelf: "flex-start",
    marginTop: 14,
  },
  nearbyBtnText: { color: "#FFFFFF", fontWeight: "700", fontSize: 12 },
  mapPlaceholder: {
    marginTop: 16,
    backgroundColor: "#EFF6FF",
    borderRadius: 16,
    paddingVertical: 36,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#DBEAFE",
  },
  mapTitle: { fontSize: 15, fontWeight: "800", color: "#0F172A", marginTop: 8 },
  mapSub: { fontSize: 12, color: "#64748B", marginTop: 2 },
  blueBanner: {
    marginHorizontal: 16,
    marginTop: 28,
    backgroundColor: "#1D4ED8",
    borderRadius: 18,
    padding: 26,
    alignItems: "center",
  },
  blueBannerTitle: {
    fontSize: 21,
    fontWeight: "900",
    color: "#FFFFFF",
    textAlign: "center",
  },
  blueBannerSub: {
    fontSize: 12,
    color: "#DBEAFE",
    textAlign: "center",
    marginTop: 8,
    lineHeight: 18,
  },
  bannerBtn: {
    backgroundColor: "#2563EB",
    borderWidth: 1,
    borderColor: "#60A5FA",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginTop: 18,
  },
  bannerBtnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 12 },
  darkFooter: {
    marginTop: 30,
    backgroundColor: "#0F172A",
    padding: 24,
  },
  footerBio: {
    color: "#94A3B8",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 12,
  },
  footerLinksRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 22,
  },
  footerCol: { flex: 1 },
  footerHeading: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
    marginBottom: 8,
  },
  footerLink: { color: "#94A3B8", fontSize: 11, marginBottom: 6 },
  copyright: {
    color: "#64748B",
    fontSize: 11,
    textAlign: "center",
    marginTop: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#1E293B",
  },
});