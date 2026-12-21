import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
  TextInput,
  Image,
  Pressable,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const categories = [
  { name: "All", icon: "⌂", sub: "Every listing" },
  { name: "PG", icon: "🛏️", sub: "Rooms & PG" },
  { name: "Family", icon: "🏡", sub: "Homes & Flats" },
  { name: "Bachelor", icon: "🎓", sub: "Bachelor stays" },
  { name: "Apartments", icon: "🏢", sub: "Society flats" },
  { name: "Independent", icon: "🏘️", sub: "Independent" },
];

const popularLocations = [
  "Madhapur",
  "Kukatpally",
  "Dilsukhnagar",
  "LB Nagar",
  "Jubilee Hills",
];

const budgetFilters = ["Any Budget", "Under ₹8k", "₹8k - ₹15k", "₹15k+"];

export default function HomeScreen({
  user,
  properties,
  favorites,
  onToggleFavorite,
  onSelectProperty,
  onOpenPostProperty,
  onOpenProfile,
}) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isDesktop = width >= 1024;

  const contentContainer = {
    width: "100%",
    maxWidth: 1200,
    alignSelf: "center",
  };

  const cardWidth = isDesktop ? "31.8%" : isTablet ? "48.2%" : "100%";

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedBudget, setSelectedBudget] = useState("Any Budget");
  const [activeTab, setActiveTab] = useState("Home");

  const filteredProperties = properties.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.location.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" || item.type === selectedCategory;

    let matchesBudget = true;
    if (selectedBudget === "Under ₹8k") matchesBudget = item.price < 8000;
    if (selectedBudget === "₹8k - ₹15k")
      matchesBudget = item.price >= 8000 && item.price <= 15000;
    if (selectedBudget === "₹15k+") matchesBudget = item.price > 15000;

    if (activeTab === "Saved") {
      return favorites.includes(item.id) && matchesSearch;
    }

    return matchesSearch && matchesCategory && matchesBudget;
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#0F172A" barStyle="light-content" />

      {/* TOP HEADER (RentHubo Style) */}
      <View style={styles.topHeader}>
        <View style={[contentContainer, { paddingHorizontal: isMobile ? 2 : 12 }]}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.locationKicker}>⌖ HYDERABAD, TELANGANA ⌄</Text>
              <Text style={styles.greeting}>
                Hi, {user?.name || "Explorer"} 👋
              </Text>
            </View>

            <View style={styles.headerRightActions}>
              <Pressable
                onPress={onOpenPostProperty}
                style={({ hovered }) => [
                  styles.headerPostBtn,
                  hovered && { backgroundColor: "#2563EB" },
                ]}
              >
                <Text style={styles.headerPostText}>
                  {isMobile ? "＋ Post" : "＋ Post Property"}
                </Text>
              </Pressable>

              <Pressable
                onPress={onOpenProfile}
                style={({ hovered }) => [
                  styles.profileAvatarBtn,
                  hovered && { borderColor: "#FFFFFF", transform: [{ scale: 1.05 }] },
                ]}
              >
                <Text style={styles.profileAvatarText}>
                  {(user?.name || "U")[0].toUpperCase()}
                </Text>
              </Pressable>
            </View>
          </View>

          {/* SEARCH BAR */}
          <View style={styles.searchBar}>
            <Text style={styles.searchEmoji}>⌕</Text>
            <TextInput
              style={styles.searchField}
              placeholder="Find a place in Hyderabad..."
              placeholderTextColor="#94A3B8"
              value={search}
              onChangeText={setSearch}
            />
            {search.length > 0 && (
              <Pressable onPress={() => setSearch("")}>
                <Text style={{ color: "#64748B", fontWeight: "800" }}>✕</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={contentContainer}>
          {activeTab !== "Saved" && (
            <>
              {/* EXPLORE BY CATEGORY */}
              <View style={[styles.section, { paddingHorizontal: isMobile ? 16 : 24 }]}>
                <Text style={styles.kicker}>EXPLORE BY CATEGORY</Text>
                <Text style={styles.sectionTitle}>Find What You Need</Text>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={{ marginTop: 12 }}
                >
                  {categories.map((cat) => {
                    const active = selectedCategory === cat.name;
                    return (
                      <Pressable
                        key={cat.name}
                        onPress={() => setSelectedCategory(cat.name)}
                        style={({ hovered }) => [
                          styles.catPillCard,
                          active && styles.catPillCardActive,
                          !active && hovered && styles.catPillCardHover,
                        ]}
                      >
                        <Text style={styles.catEmoji}>{cat.icon}</Text>
                        <Text
                          style={[
                            styles.catName,
                            active && styles.catNameActive,
                          ]}
                        >
                          {cat.name}
                        </Text>
                        <Text
                          style={[
                            styles.catSub,
                            active && { color: "#DBEAFE" },
                          ]}
                        >
                          {cat.sub}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>

              {/* POPULAR LOCATIONS */}
              <View style={[styles.section, { paddingHorizontal: isMobile ? 16 : 24 }]}>
                <View style={styles.sectionHeaderRow}>
                  <View>
                    <Text style={styles.kicker}>POPULAR LOCATIONS</Text>
                    <Text style={styles.sectionTitle}>Top Hyderabad Areas</Text>
                  </View>
                  {search.length > 0 && (
                    <Pressable onPress={() => setSearch("")}>
                      <Text style={styles.resetText}>Clear Area</Text>
                    </Pressable>
                  )}
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={{ marginTop: 10 }}
                >
                  {popularLocations.map((loc) => {
                    const isSelected =
                      search.toLowerCase() === loc.toLowerCase();
                    return (
                      <Pressable
                        key={loc}
                        onPress={() => setSearch(isSelected ? "" : loc)}
                        style={({ hovered }) => [
                          styles.locChip,
                          isSelected && styles.locChipActive,
                          !isSelected && hovered && styles.locChipHover,
                        ]}
                      >
                        <Text
                          style={[
                            styles.locChipText,
                            isSelected && { color: "#FFFFFF" },
                          ]}
                        >
                          ⌖ {loc}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>

              {/* BUDGET FILTER PILLS */}
              <View style={styles.budgetRow}>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingHorizontal: isMobile ? 16 : 24 }}
                >
                  {budgetFilters.map((budget) => {
                    const active = selectedBudget === budget;
                    return (
                      <Pressable
                        key={budget}
                        onPress={() => setSelectedBudget(budget)}
                        style={({ hovered }) => [
                          styles.budgetPill,
                          active && styles.budgetPillActive,
                          !active && hovered && { backgroundColor: "#CBD5E1" },
                        ]}
                      >
                        <Text
                          style={[
                            styles.budgetText,
                            active && styles.budgetTextActive,
                          ]}
                        >
                          {budget}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            </>
          )}

          {/* LATEST PROPERTIES FEED */}
          <View style={[styles.feedSection, { paddingHorizontal: isMobile ? 16 : 24 }]}>
            <Text style={styles.kicker}>
              {activeTab === "Saved" ? "WISHLIST" : "LATEST PROPERTIES"}
            </Text>
            <Text style={styles.sectionTitle}>
              {activeTab === "Saved"
                ? `Saved Properties (${filteredProperties.length})`
                : `Available Listings (${filteredProperties.length})`}
            </Text>

            {filteredProperties.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={{ fontSize: 32 }}>🏡</Text>
                <Text style={styles.emptyTitle}>No properties matched</Text>
                <Text style={styles.emptySub}>
                  {activeTab === "Saved"
                    ? "Tap ♡ on any property card to save it here."
                    : "Try resetting your location, category, or budget filter."}
                </Text>
              </View>
            ) : (
              <View
                style={[
                  styles.cardsGrid,
                  !isMobile && styles.cardsGridMulti,
                ]}
              >
                {filteredProperties.map((item) => {
                  const isSaved = favorites.includes(item.id);
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => onSelectProperty(item)}
                      style={({ hovered, pressed }) => [
                        styles.card,
                        { width: cardWidth },
                        hovered && styles.cardHover,
                        pressed && { transform: [{ scale: 0.99 }] },
                      ]}
                    >
                      <View>
                        <Image
                          source={{ uri: item.image }}
                          style={styles.cardImage}
                        />
                        <View style={styles.badgeLeft}>
                          <Text style={styles.badgeLeftText}>{item.type}</Text>
                        </View>
                        <View style={styles.photoBadge}>
                          <Text style={styles.photoBadgeText}>▧ 1 photo</Text>
                        </View>
                        <Pressable
                          style={({ hovered }) => [
                            styles.favBtn,
                            hovered && { transform: [{ scale: 1.1 }] },
                          ]}
                          onPress={() => onToggleFavorite(item.id)}
                        >
                          <Text style={{ fontSize: 17 }}>
                            {isSaved ? "❤️" : "♡"}
                          </Text>
                        </Pressable>
                      </View>

                      <View style={styles.cardContent}>
                        <View style={styles.titlePriceRow}>
                          <Text style={styles.cardTitle} numberOfLines={1}>
                            {item.title}
                          </Text>
                          <Text style={styles.cardPrice}>
                            {item.priceLabel}
                            <Text style={styles.perMo}> / month</Text>
                          </Text>
                        </View>

                        <Text style={styles.cardLocation}>⌖ {item.location}</Text>

                        <View style={styles.specsRow}>
                          <View style={styles.specPill}>
                            <Text style={styles.specText}>🛏️ {item.bedrooms}</Text>
                          </View>
                          <View style={styles.specPill}>
                            <Text style={styles.specText}>🚿 {item.bathrooms}</Text>
                          </View>
                          <View style={styles.specPill}>
                            <Text style={styles.specText}>📐 {item.area}</Text>
                          </View>
                        </View>

                        <Pressable
                          onPress={() => onSelectProperty(item)}
                          style={({ hovered }) => [
                            styles.contactBtn,
                            hovered && styles.contactBtnHover,
                          ]}
                        >
                          <Text style={styles.contactBtnText}>
                            View Details & Contact Owner ↗
                          </Text>
                        </Pressable>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>

          {/* POST YOUR PROPERTY CTA CARD */}
          {activeTab !== "Saved" && (
            <View
              style={[
                styles.blueBanner,
                { marginHorizontal: isMobile ? 16 : 24 },
              ]}
            >
              <Text style={styles.blueBannerTitle}>＋ Post Your Property</Text>
              <Text style={styles.blueBannerSub}>
                List your room, home, shop, or office for free and connect with
                verified Hyderabad tenants.
              </Text>
              <Pressable
                onPress={onOpenPostProperty}
                style={({ hovered }) => [
                  styles.bannerBtn,
                  hovered && { backgroundColor: "#FFFFFF" },
                ]}
              >
                {({ hovered }) => (
                  <Text
                    style={[
                      styles.bannerBtnText,
                      hovered && { color: "#1D4ED8" },
                    ]}
                  >
                    Post free →
                  </Text>
                )}
              </Pressable>
            </View>
          )}

          <View style={{ height: 28 }} />
        </View>
      </ScrollView>

      {/* BOTTOM NAVIGATION BAR (RentHubo Clean Tab Style) */}
      <View style={styles.bottomBar}>
        <View style={[contentContainer, styles.bottomBarInner]}>
          <Pressable
            style={styles.navTab}
            onPress={() => setActiveTab("Home")}
          >
            <Text style={styles.navIcon}>⌂</Text>
            <Text
              style={[
                styles.navLabel,
                activeTab === "Home" && styles.navLabelActive,
              ]}
            >
              Home
            </Text>
          </Pressable>

          <Pressable
            style={styles.navTab}
            onPress={() => setActiveTab("Saved")}
          >
            <Text style={styles.navIcon}>♡</Text>
            <Text
              style={[
                styles.navLabel,
                activeTab === "Saved" && styles.navLabelActive,
              ]}
            >
              Saved ({favorites.length})
            </Text>
          </Pressable>

          <Pressable style={styles.navTab} onPress={onOpenPostProperty}>
            <Text style={styles.navIcon}>＋</Text>
            <Text style={styles.navLabel}>Post</Text>
          </Pressable>

          <Pressable style={styles.navTab} onPress={onOpenProfile}>
            <Text style={styles.navIcon}>♙</Text>
            <Text style={styles.navLabel}>Account</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  topHeader: {
    backgroundColor: "#0F172A",
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  locationKicker: {
    color: "#93C5FD",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },
  greeting: { color: "#FFFFFF", fontSize: 20, fontWeight: "900", marginTop: 2 },
  headerRightActions: { flexDirection: "row", alignItems: "center", gap: 10 },
  headerPostBtn: {
    backgroundColor: "#1D4ED8",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  headerPostText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
  profileAvatarBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#1E293B",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#60A5FA",
  },
  profileAvatarText: { color: "#FFFFFF", fontSize: 15, fontWeight: "900" },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 46,
    marginTop: 14,
  },
  searchEmoji: { fontSize: 18, color: "#1D4ED8", fontWeight: "900" },
  searchField: { flex: 1, marginLeft: 10, fontSize: 13, color: "#0F172A" },

  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionHeaderRow: {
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
    fontSize: 18,
    fontWeight: "900",
    color: "#0F172A",
    marginTop: 2,
  },
  resetText: { fontSize: 12, fontWeight: "800", color: "#EF4444" },

  // CATEGORY CARDS
  catPillCard: {
    width: 118,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 12,
    marginRight: 10,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
  },
  catPillCardActive: {
    backgroundColor: "#1D4ED8",
    borderColor: "#1D4ED8",
  },
  catPillCardHover: {
    borderColor: "#2563EB",
    transform: [{ translateY: -2 }],
  },
  catEmoji: { fontSize: 20, marginBottom: 6 },
  catName: { fontSize: 13, fontWeight: "900", color: "#0F172A" },
  catNameActive: { color: "#FFFFFF" },
  catSub: { fontSize: 10, color: "#64748B", marginTop: 2 },

  // POPULAR LOCATIONS
  locChip: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  locChipActive: { backgroundColor: "#0F172A", borderColor: "#0F172A" },
  locChipHover: { borderColor: "#1D4ED8", backgroundColor: "#EFF6FF" },
  locChipText: { fontSize: 12, fontWeight: "700", color: "#0F172A" },

  budgetRow: { marginTop: 16 },
  budgetPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: "#E2E8F0",
    marginRight: 8,
  },
  budgetPillActive: { backgroundColor: "#1D4ED8" },
  budgetText: { fontSize: 11, fontWeight: "700", color: "#475569" },
  budgetTextActive: { color: "#FFFFFF" },

  feedSection: { paddingHorizontal: 16, marginTop: 20 },
  cardsGrid: {
    marginTop: 4,
  },
  cardsGridMulti: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  emptyBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 32,
    alignItems: "center",
    marginTop: 12,
  },
  emptyTitle: { fontSize: 16, fontWeight: "800", color: "#0F172A", marginTop: 8 },
  emptySub: {
    fontSize: 12,
    color: "#64748B",
    textAlign: "center",
    marginTop: 4,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    marginTop: 14,
    overflow: "hidden",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
  },
  cardHover: {
    borderColor: "#2563EB",
    transform: [{ translateY: -3 }],
    elevation: 4,
  },
  cardImage: { width: "100%", height: 190 },
  badgeLeft: {
    position: "absolute",
    top: 12,
    left: 12,
    backgroundColor: "#0F172A",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  badgeLeftText: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },
  photoBadge: {
    position: "absolute",
    bottom: 12,
    left: 12,
    backgroundColor: "rgba(15, 23, 42, 0.82)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  photoBadgeText: { color: "#FFFFFF", fontSize: 10, fontWeight: "700" },
  favBtn: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  cardContent: { padding: 16 },
  titlePriceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  cardTitle: { fontSize: 16, fontWeight: "900", color: "#0F172A", flex: 1 },
  cardPrice: { fontSize: 17, fontWeight: "900", color: "#1D4ED8" },
  perMo: { fontSize: 11, fontWeight: "400", color: "#64748B" },
  cardLocation: { fontSize: 12, color: "#64748B", marginTop: 4 },
  specsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  specPill: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  specText: { fontSize: 11, fontWeight: "700", color: "#334155" },
  contactBtn: {
    backgroundColor: "#1D4ED8",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 14,
  },
  contactBtnHover: { backgroundColor: "#0F172A" },
  contactBtnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 13 },

  blueBanner: {
    marginHorizontal: 16,
    marginTop: 24,
    backgroundColor: "#0F172A",
    borderRadius: 18,
    padding: 22,
  },
  blueBannerTitle: { fontSize: 19, fontWeight: "900", color: "#FFFFFF" },
  blueBannerSub: {
    fontSize: 12,
    color: "#94A3B8",
    marginTop: 6,
    lineHeight: 18,
  },
  bannerBtn: {
    backgroundColor: "#1D4ED8",
    paddingVertical: 11,
    paddingHorizontal: 18,
    borderRadius: 10,
    alignSelf: "flex-start",
    marginTop: 14,
  },
  bannerBtnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 12 },

  bottomBar: {
    height: 62,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    justifyContent: "center",
  },
  bottomBarInner: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  navTab: { alignItems: "center", justifyContent: "center" },
  navIcon: { fontSize: 19, color: "#0F172A" },
  navLabel: { fontSize: 10, color: "#64748B", fontWeight: "700", marginTop: 2 },
  navLabelActive: { color: "#1D4ED8", fontWeight: "900" },
});