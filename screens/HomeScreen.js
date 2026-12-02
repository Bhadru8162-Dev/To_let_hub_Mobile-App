import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
  TextInput,
  Image,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const categories = [
  { name: "Apartments", icon: "🏢" },
  { name: "Independent", icon: "🏡" },
  { name: "Rooms", icon: "🛏️" },
  { name: "Bachelor", icon: "🎓" },
  { name: "Family", icon: "👨‍👩‍👧" },
  { name: "PG", icon: "🏘️" },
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

  const featuredList = properties.filter((item) => item.featured);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#0F172A" barStyle="light-content" />

      {/* TOP APP HEADER (Logout removed, Profile Avatar added) */}
      <View style={styles.topHeader}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.greeting}>
              Welcome, {user?.name || "Explorer"} 👋
            </Text>
            <Text style={styles.locationBadge}>
              📍 Hyderabad, Telangana • {user?.role || "Tenant"}
            </Text>
          </View>

          <TouchableOpacity style={styles.profileAvatarBtn} onPress={onOpenProfile}>
            <Text style={styles.profileAvatarText}>
              {(user?.name || "U")[0].toUpperCase()}
            </Text>
          </TouchableOpacity>
        </View>

        {/* SEARCH BAR */}
        <View style={styles.searchBar}>
          <Text style={styles.searchEmoji}>🔍</Text>
          <TextInput
            style={styles.searchField}
            placeholder="Search by locality, area or city..."
            placeholderTextColor="#94A3B8"
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Text style={{ color: "#64748B", fontWeight: "800" }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {activeTab !== "Saved" && (
          <>
            {/* EXPLORE CATEGORIES GRID */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <View>
                  <Text style={styles.kicker}>EXPLORE</Text>
                  <Text style={styles.sectionTitle}>
                    Find What You're Looking For
                  </Text>
                </View>
                {selectedCategory !== "All" && (
                  <TouchableOpacity onPress={() => setSelectedCategory("All")}>
                    <Text style={styles.resetText}>Reset</Text>
                  </TouchableOpacity>
                )}
              </View>

              <View style={styles.categoryGrid}>
                {categories.map((cat) => {
                  const active = selectedCategory === cat.name;
                  return (
                    <TouchableOpacity
                      key={cat.name}
                      style={[styles.catCard, active && styles.catCardActive]}
                      onPress={() =>
                        setSelectedCategory(active ? "All" : cat.name)
                      }
                    >
                      <View
                        style={[
                          styles.catIconBox,
                          active && styles.catIconBoxActive,
                        ]}
                      >
                        <Text style={styles.catIcon}>{cat.icon}</Text>
                      </View>
                      <Text
                        style={[
                          styles.catTitle,
                          active && styles.catTitleActive,
                        ]}
                      >
                        {cat.name}
                      </Text>
                      <Text
                        style={[
                          styles.catExplore,
                          active && { color: "#DBEAFE" },
                        ]}
                      >
                        {active ? "Selected ✓" : "Explore →"}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* FEATURED PROPERTIES CAROUSEL */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <View>
                  <Text style={styles.kicker}>FEATURED</Text>
                  <Text style={styles.sectionTitle}>Featured Properties</Text>
                </View>
                <TouchableOpacity
                  style={styles.viewAllBtn}
                  onPress={() => {
                    setSelectedCategory("All");
                    setSelectedBudget("Any Budget");
                  }}
                >
                  <Text style={styles.viewAllText}>View All →</Text>
                </TouchableOpacity>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginTop: 12 }}
              >
                {featuredList.map((item) => {
                  const isSaved = favorites.includes(item.id);
                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={styles.featuredCard}
                      activeOpacity={0.9}
                      onPress={() => onSelectProperty(item)}
                    >
                      <View>
                        <Image
                          source={{ uri: item.image }}
                          style={styles.featuredImage}
                        />
                        <View style={styles.tagPill}>
                          <Text style={styles.tagPillText}>{item.type}</Text>
                        </View>
                        <TouchableOpacity
                          style={styles.heartCircle}
                          onPress={() => onToggleFavorite(item.id)}
                        >
                          <Text style={{ fontSize: 15 }}>
                            {isSaved ? "❤️" : "🤍"}
                          </Text>
                        </TouchableOpacity>
                      </View>

                      <View style={styles.featuredBody}>
                        <Text style={styles.featuredTitle} numberOfLines={1}>
                          {item.title}
                        </Text>
                        <Text style={styles.featuredLoc}>📍 {item.location}</Text>

                        <View style={styles.featuredFooter}>
                          <Text style={styles.featuredPrice}>
                            {item.priceLabel}
                            <Text style={styles.featuredMonth}>/month</Text>
                          </Text>
                          <View style={styles.detailsPill}>
                            <Text style={styles.detailsPillText}>
                              View Details
                            </Text>
                          </View>
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            {/* NEARBY PROPERTIES CARD */}
            <View style={styles.nearbyCard}>
              <Text style={styles.kicker}>NEARBY PROPERTIES</Text>
              <Text style={styles.nearbyTitle}>
                Find a Home <Text style={{ color: "#1D4ED8" }}>Near You</Text>
              </Text>
              <Text style={styles.nearbySub}>
                Explore rentals around your current Hyderabad area faster.
              </Text>
              <TouchableOpacity
                style={styles.nearbyBtn}
                onPress={() => setSearch("Hyderabad")}
              >
                <Text style={styles.nearbyBtnText}>
                  📍 Explore Nearby Properties
                </Text>
              </TouchableOpacity>
            </View>

            {/* BUDGET FILTER PILLS */}
            <View style={styles.budgetRow}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 16 }}
              >
                {budgetFilters.map((budget) => {
                  const active = selectedBudget === budget;
                  return (
                    <TouchableOpacity
                      key={budget}
                      style={[
                        styles.budgetPill,
                        active && styles.budgetPillActive,
                      ]}
                      onPress={() => setSelectedBudget(budget)}
                    >
                      <Text
                        style={[
                          styles.budgetText,
                          active && styles.budgetTextActive,
                        ]}
                      >
                        {budget}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          </>
        )}

        {/* ALL / FILTERED LISTINGS FEED */}
        <View style={styles.feedSection}>
          <Text style={styles.sectionTitle}>
            {activeTab === "Saved"
              ? `Saved Properties (${filteredProperties.length})`
              : `All Available Listings (${filteredProperties.length})`}
          </Text>

          {filteredProperties.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={{ fontSize: 32 }}>🏡</Text>
              <Text style={styles.emptyTitle}>No properties matched</Text>
              <Text style={styles.emptySub}>
                {activeTab === "Saved"
                  ? "Tap the heart icon on any property to save it here."
                  : "Try resetting your category or budget filter."}
              </Text>
            </View>
          ) : (
            filteredProperties.map((item) => {
              const isSaved = favorites.includes(item.id);
              return (
                <TouchableOpacity
                  key={item.id}
                  style={styles.card}
                  activeOpacity={0.92}
                  onPress={() => onSelectProperty(item)}
                >
                  <View>
                    <Image
                      source={{ uri: item.image }}
                      style={styles.cardImage}
                    />
                    <View style={styles.badgeLeft}>
                      <Text style={styles.badgeLeftText}>{item.type}</Text>
                    </View>
                    <View style={styles.verifiedBadge}>
                      <Text style={styles.verifiedText}>✓ Verified</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.favBtn}
                      onPress={() => onToggleFavorite(item.id)}
                    >
                      <Text style={{ fontSize: 18 }}>
                        {isSaved ? "❤️" : "🤍"}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.cardContent}>
                    <View style={styles.titlePriceRow}>
                      <Text style={styles.cardTitle}>{item.title}</Text>
                      <Text style={styles.cardPrice}>
                        {item.priceLabel}
                        <Text style={styles.perMo}>/mo</Text>
                      </Text>
                    </View>

                    <Text style={styles.cardLocation}>📍 {item.location}</Text>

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

                    <TouchableOpacity
                      style={styles.contactBtn}
                      onPress={() => onSelectProperty(item)}
                    >
                      <Text style={styles.contactBtnText}>
                        View Details & Contact →
                      </Text>
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        {/* BLUE OWNER CTA BANNER */}
        {activeTab !== "Saved" && (
          <View style={styles.blueBanner}>
            <Text style={styles.blueBannerTitle}>Have a Property to Rent?</Text>
            <Text style={styles.blueBannerSub}>
              List your property on ToLetHub and reach potential tenants easily.
            </Text>
            <TouchableOpacity
              style={styles.bannerBtn}
              onPress={onOpenPostProperty}
            >
              <Text style={styles.bannerBtnText}>List Your Property →</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* BOTTOM NAVIGATION BAR */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.navTab}
          onPress={() => setActiveTab("Home")}
        >
          <Text style={styles.navIcon}>🏠</Text>
          <Text
            style={[
              styles.navLabel,
              activeTab === "Home" && styles.navLabelActive,
            ]}
          >
            Home
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navTab}
          onPress={() => setActiveTab("Saved")}
        >
          <Text style={styles.navIcon}>❤️</Text>
          <Text
            style={[
              styles.navLabel,
              activeTab === "Saved" && styles.navLabelActive,
            ]}
          >
            Saved ({favorites.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navTab} onPress={onOpenPostProperty}>
          <Text style={styles.navIcon}>➕</Text>
          <Text style={styles.navLabel}>Post Home</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navTab} onPress={onOpenProfile}>
          <Text style={styles.navIcon}>👤</Text>
          <Text style={styles.navLabel}>Profile</Text>
        </TouchableOpacity>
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
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  greeting: { color: "#FFFFFF", fontSize: 20, fontWeight: "900" },
  locationBadge: {
    color: "#93C5FD",
    fontSize: 11,
    marginTop: 3,
    fontWeight: "600",
  },
  profileAvatarBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#1D4ED8",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#60A5FA",
  },
  profileAvatarText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "900",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 48,
    marginTop: 16,
  },
  searchEmoji: { fontSize: 16 },
  searchField: { flex: 1, marginLeft: 10, fontSize: 13, color: "#0F172A" },
  section: { paddingHorizontal: 16, marginTop: 22 },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  kicker: {
    fontSize: 10,
    fontWeight: "900",
    color: "#1D4ED8",
    letterSpacing: 1.5,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "900",
    color: "#0F172A",
    marginTop: 2,
  },
  resetText: { fontSize: 12, fontWeight: "800", color: "#EF4444" },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 14,
  },
  catCard: {
    width: "31%",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 6,
    alignItems: "center",
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  catCardActive: {
    backgroundColor: "#1D4ED8",
    borderColor: "#1D4ED8",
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
  catIconBoxActive: {
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  catIcon: { fontSize: 18 },
  catTitle: {
    fontSize: 11,
    fontWeight: "800",
    color: "#0F172A",
    textAlign: "center",
  },
  catTitleActive: { color: "#FFFFFF" },
  catExplore: {
    fontSize: 10,
    color: "#1D4ED8",
    fontWeight: "700",
    marginTop: 4,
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
    width: 245,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    marginRight: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  featuredImage: { width: "100%", height: 135 },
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
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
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
  nearbyCard: {
    marginHorizontal: 16,
    marginTop: 22,
    backgroundColor: "#EFF6FF",
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: "#DBEAFE",
  },
  nearbyTitle: {
    fontSize: 19,
    fontWeight: "900",
    color: "#0F172A",
    marginTop: 2,
  },
  nearbySub: {
    fontSize: 12,
    color: "#475569",
    marginTop: 4,
    lineHeight: 18,
  },
  nearbyBtn: {
    backgroundColor: "#1D4ED8",
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignSelf: "flex-start",
    marginTop: 12,
  },
  nearbyBtnText: { color: "#FFFFFF", fontWeight: "700", fontSize: 12 },
  budgetRow: { marginTop: 18 },
  budgetPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: "#E2E8F0",
    marginRight: 8,
  },
  budgetPillActive: { backgroundColor: "#0F172A" },
  budgetText: { fontSize: 11, fontWeight: "700", color: "#475569" },
  budgetTextActive: { color: "#FFFFFF" },
  feedSection: { paddingHorizontal: 16, marginTop: 18 },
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
    borderWidth: 1,
    borderColor: "#E2E8F0",
    elevation: 2,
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
  verifiedBadge: {
    position: "absolute",
    bottom: 12,
    left: 12,
    backgroundColor: "#10B981",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  verifiedText: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },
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
  },
  cardTitle: { fontSize: 16, fontWeight: "900", color: "#0F172A", flex: 1 },
  cardPrice: { fontSize: 17, fontWeight: "900", color: "#1D4ED8" },
  perMo: { fontSize: 11, fontWeight: "400", color: "#64748B" },
  cardLocation: { fontSize: 12, color: "#64748B", marginTop: 4 },
  specsRow: { flexDirection: "row", gap: 8, marginTop: 12 },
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
  contactBtnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 13 },
  blueBanner: {
    marginHorizontal: 16,
    marginTop: 24,
    backgroundColor: "#1D4ED8",
    borderRadius: 18,
    padding: 24,
    alignItems: "center",
  },
  blueBannerTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#FFFFFF",
    textAlign: "center",
  },
  blueBannerSub: {
    fontSize: 12,
    color: "#DBEAFE",
    textAlign: "center",
    marginTop: 6,
    lineHeight: 18,
  },
  bannerBtn: {
    backgroundColor: "#2563EB",
    borderWidth: 1,
    borderColor: "#60A5FA",
    paddingVertical: 11,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginTop: 16,
  },
  bannerBtnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 12 },
  bottomBar: {
    height: 64,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  navTab: { alignItems: "center", justifyContent: "center" },
  navIcon: { fontSize: 20 },
  navLabel: { fontSize: 10, color: "#64748B", fontWeight: "700", marginTop: 2 },
  navLabelActive: { color: "#1D4ED8", fontWeight: "900" },
});