import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Image,
  Pressable,
  Modal,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const categories = [
  { icon: "🏠", name: "Apartments" },
  { icon: "🏡", name: "Independent House" },
  { icon: "🛏️", name: "Rooms" },
  { icon: "👨‍🎓", name: "Bachelor" },
  { icon: "👨‍👩‍👧", name: "Family" },
  { icon: "🏢", name: "PG" },
];

const whyToLetHubItems = [
  {
    badge: "₹0",
    title: "True Zero Brokerage",
    desc: "Talk directly with owners and keep your move-in budget for rent and deposit—never commission.",
    accent: "#10B981",
  },
  {
    badge: "🏨",
    title: "Rentals & Stays Together",
    desc: "Switch from flats, PGs, and family homes to verified short-stay hotels in one place.",
    accent: "#2563EB",
  },
  {
    badge: "🇮🇳",
    title: "Built for Indian Cities",
    desc: "Discover homes across Hyderabad, Bengaluru, Mumbai, Delhi NCR, Shillong, Guwahati, and Goa.",
    accent: "#F97316",
  },
  {
    badge: "🛡️",
    title: "Trust & Safety First",
    desc: "Clear owner labels, direct call and WhatsApp actions, enquiry tracking, and automatic report flagging.",
    accent: "#0EA5E9",
  },
];

const properties = [
  {
    id: "1",
    image:
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800",
    title: "Modern 2 BHK Apartment",
    city: "Hyderabad",
    location: "Dilsukhnagar, Hyderabad",
    rent: "₹12,000",
    type: "Family",
    furnishing: "Semi-Furnished",
  },
  {
    id: "2",
    image:
      "https://images.unsplash.com/photo-1502672023488-70e25813eb80?w=800",
    title: "Fully Furnished Studio Room",
    city: "Bengaluru",
    location: "Koramangala, Bengaluru",
    rent: "₹11,500",
    type: "Bachelor",
    furnishing: "Fully Furnished",
  },
  {
    id: "3",
    image:
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800",
    title: "Spacious 3 BHK House",
    city: "Shillong",
    location: "Laitumkhrah, Shillong",
    rent: "₹18,000",
    type: "Family",
    furnishing: "Semi-Furnished",
  },
];

export default function LandingScreen({ onNavigate, onOpenSupport }) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isDesktop = width >= 1024;

  const contentContainer = {
    width: "100%",
    maxWidth: 1200,
    alignSelf: "center",
  };

  const statWidth = isMobile ? "48.5%" : "23.5%";
  const whyCardWidth = isDesktop ? "23.5%" : isTablet ? "48.5%" : "100%";
  const categoryWidth = isDesktop ? "15.5%" : isTablet ? "31.8%" : "48.5%";
  const propertyCardWidth = isDesktop ? "31.8%" : isTablet ? "48.5%" : "100%";

  const scrollViewRef = useRef(null);
  const [sectionOffsets, setSectionOffsets] = useState({});
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [favorites, setFavorites] = useState([]);
  const [authModal, setAuthModal] = useState({
    visible: false,
    title: "",
    subtitle: "",
  });

  const goToPage = (screenName) => {
    setMenuOpen(false);
    setAuthModal({ visible: false, title: "", subtitle: "" });
    if (typeof onNavigate === "function") {
      onNavigate(screenName);
    }
  };

  const scrollToSection = (key) => {
    setMenuOpen(false);
    if (key === "home") {
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }
    const targetY = sectionOffsets[key];
    if (targetY !== undefined) {
      scrollViewRef.current?.scrollTo({ y: targetY, animated: true });
    }
  };

  const openAuthModal = (title, subtitle) => {
    setMenuOpen(false);
    setAuthModal({ visible: true, title, subtitle });
  };

  const openHotelsPrompt = () => {
    openAuthModal(
      "🏨 Hotels & Short Stays",
      "Login or sign up to browse verified hotels, homestays, hostels, and resorts across India with direct host booking."
    );
  };

  const closeAuthModal = () => {
    setAuthModal({ visible: false, title: "", subtitle: "" });
  };

  const toggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filteredProperties = properties.filter((property) => {
    const matchesCategory =
      activeCategory === "All" || property.type === activeCategory;

    const matchesSearch =
      property.title.toLowerCase().includes(search.toLowerCase()) ||
      property.location.toLowerCase().includes(search.toLowerCase()) ||
      property.type.toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#0F172A" barStyle="light-content" />

      {/* HEADER */}
      <View style={styles.header}>
        <View
          style={[
            contentContainer,
            styles.headerInner,
            { paddingHorizontal: isMobile ? 14 : 24 },
          ]}
        >
          <Pressable
            style={styles.logo}
            onPress={() => scrollToSection("home")}
          >
            <View style={styles.logoIcon}>
              <Text style={{ fontSize: 17 }}>🏠</Text>
            </View>
            <View>
              <Text style={styles.logoTitle}>ToLetHub</Text>
              <Text style={styles.logoSub}>Find Your Perfect Home</Text>
            </View>
          </Pressable>

          {/* DESKTOP INLINE NAV */}
          {isDesktop && (
            <View style={styles.desktopNav}>
              {[
                { label: "Home", key: "home" },
                { label: "Why ToLetHub", key: "why" },
                { label: "Properties", key: "properties" },
                { label: "About Us", key: "about" },
                { label: "Contact", key: "contact" },
              ].map((nav) => (
                <Pressable
                  key={nav.key}
                  onPress={() => scrollToSection(nav.key)}
                  style={({ hovered }) => [
                    styles.desktopNavLink,
                    hovered && { backgroundColor: "#1E293B" },
                  ]}
                >
                  <Text style={styles.desktopNavText}>{nav.label}</Text>
                </Pressable>
              ))}

              <Pressable
                onPress={openHotelsPrompt}
                style={({ hovered }) => [
                  styles.navHotelBtn,
                  hovered && { backgroundColor: "rgba(37, 99, 235, 0.35)" },
                ]}
              >
                <Text style={styles.navHotelText}>🏨 Hotels & Stays</Text>
              </Pressable>
            </View>
          )}

          <View style={styles.headerRight}>
            <Pressable
              onPress={() => goToPage("login")}
              hitSlop={8}
              style={({ hovered, pressed }) => [
                styles.loginBtn,
                hovered && styles.loginBtnHover,
                pressed && { opacity: 0.8 },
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
              onPress={() => goToPage("register")}
              hitSlop={8}
              style={({ hovered, pressed }) => [
                styles.signupBtn,
                hovered && styles.signupBtnHover,
                pressed && { transform: [{ scale: 0.97 }] },
              ]}
            >
              <Text style={styles.signupBtnText}>Sign Up</Text>
            </Pressable>

            {!isDesktop && (
              <Pressable
                onPress={() => setMenuOpen(!menuOpen)}
                hitSlop={8}
                style={({ hovered }) => [
                  styles.menuToggle,
                  hovered && { backgroundColor: "#1E293B" },
                ]}
                accessibilityLabel="Toggle navigation"
              >
                <Text style={styles.menuToggleText}>
                  {menuOpen ? "✕" : "☰"}
                </Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>

      {/* DROPDOWN MOBILE MENU */}
      {!isDesktop && menuOpen && (
        <View style={styles.mobileDrawer}>
          {[
            { label: "Home", key: "home" },
            { label: "Why ToLetHub", key: "why" },
            { label: "Properties", key: "properties" },
            { label: "About Us", key: "about" },
            { label: "Contact", key: "contact" },
          ].map((nav) => (
            <Pressable
              key={nav.key}
              onPress={() => scrollToSection(nav.key)}
              style={({ hovered }) => [
                styles.drawerLink,
                hovered && { backgroundColor: "#1E293B" },
              ]}
            >
              <Text style={styles.drawerLinkText}>{nav.label}</Text>
            </Pressable>
          ))}

          <Pressable
            onPress={openHotelsPrompt}
            style={({ hovered }) => [
              styles.drawerHotelLink,
              hovered && { backgroundColor: "rgba(37, 99, 235, 0.3)" },
            ]}
          >
            <Text style={styles.drawerHotelText}>🏨 Hotels & Short Stays</Text>
          </Pressable>

          <View style={styles.drawerAuthRow}>
            <Pressable
              onPress={() => goToPage("login")}
              style={styles.drawerLoginBtn}
            >
              <Text style={styles.loginBtnText}>Login</Text>
            </Pressable>
            <Pressable
              onPress={() => goToPage("register")}
              style={styles.drawerSignupBtn}
            >
              <Text style={styles.signupBtnText}>Sign Up</Text>
            </Pressable>
          </View>
        </View>
      )}

      <ScrollView ref={scrollViewRef} showsVerticalScrollIndicator={false}>
        {/* HERO SECTION */}
        <View style={styles.hero}>
          <View
            style={[
              contentContainer,
              { paddingHorizontal: isMobile ? 16 : 24 },
              isDesktop && styles.heroRowDesktop,
            ]}
          >
            <View style={[isDesktop && { flex: 1.1, paddingRight: 32 }]}>
              <View style={styles.trustBadge}>
                <Text style={styles.trustBadgeText}>
                  🛡️ Trusted platform for finding rentals & short stays
                </Text>
              </View>

              <Text
                style={[
                  styles.heroTitle,
                  isDesktop && { fontSize: 42, lineHeight: 50 },
                ]}
              >
                Find Your{" "}
                <Text style={styles.heroHighlight}>Perfect Home</Text>
              </Text>

              <Text
                style={[
                  styles.heroDesc,
                  isDesktop && { fontSize: 15, lineHeight: 23 },
                ]}
              >
                Discover rental properties, PGs, and short-stay hotels across
                India without searching street-by-street. Find a stay that
                matches your budget, location, and lifestyle.
              </Text>

              {/* SEARCH BOX */}
              <View style={styles.searchBox}>
                <View style={styles.searchInputWrap}>
                  <Text style={{ fontSize: 15 }}>🔍</Text>
                  <TextInput
                    style={styles.searchInput}
                    value={search}
                    onChangeText={setSearch}
                    onSubmitEditing={() => scrollToSection("properties")}
                    placeholder="Search by city, locality, or area..."
                    placeholderTextColor="#94A3B8"
                  />
                </View>

                <Pressable
                  onPress={() => scrollToSection("properties")}
                  style={({ hovered, pressed }) => [
                    styles.searchBtn,
                    hovered && { backgroundColor: "#1D4ED8" },
                    pressed && { transform: [{ scale: 0.97 }] },
                  ]}
                >
                  <Text style={styles.searchBtnText}>Search</Text>
                </Pressable>
              </View>

              {/* HERO BUTTONS */}
              <View style={styles.heroButtons}>
                <Pressable
                  onPress={() => scrollToSection("properties")}
                  style={({ hovered, pressed }) => [
                    styles.primaryBtn,
                    hovered && { backgroundColor: "#1D4ED8" },
                    pressed && { transform: [{ scale: 0.98 }] },
                  ]}
                >
                  <Text style={styles.primaryBtnText}>
                    🏠 Explore Properties
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => scrollToSection("nearby")}
                  style={({ hovered, pressed }) => [
                    styles.secondaryBtn,
                    hovered && {
                      backgroundColor: "#1E293B",
                      borderColor: "#60A5FA",
                    },
                    pressed && { transform: [{ scale: 0.98 }] },
                  ]}
                >
                  <Text style={styles.secondaryBtnText}>📍 Find Nearby</Text>
                </Pressable>
              </View>

              {/* PAN-INDIA HOTELS & SHORT STAYS CARD */}
              <Pressable
                onPress={openHotelsPrompt}
                style={({ hovered, pressed }) => [
                  styles.hotelFeatureCard,
                  hovered && {
                    borderColor: "#60A5FA",
                    backgroundColor: "rgba(30, 41, 59, 1)",
                    transform: [{ translateY: -2 }],
                  },
                  pressed && { transform: [{ scale: 0.99 }] },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.hotelFeatureKicker}>
                    NEW • PAN-INDIA STAYS
                  </Text>
                  <Text style={styles.hotelFeatureTitle}>
                    🏨 Hotels, Homestays & Resorts
                  </Text>
                  <Text style={styles.hotelFeatureSub}>
                    Book verified nightly & weekly stays across India. Login or
                    sign up to browse & book.
                  </Text>
                </View>
                <Text style={styles.hotelFeatureArrow}>→</Text>
              </Pressable>
            </View>

            {/* HERO IMAGE + RATING CARD */}
            <View
              style={[
                styles.heroImageWrap,
                isDesktop && { flex: 0.9, marginTop: 0 },
              ]}
            >
              <Image
                source={{
                  uri: "https://images.unsplash.com/photo-1560185008-b033106af5c3?w=1000",
                }}
                style={[styles.heroImage, isDesktop && { height: 340 }]}
              />
              <View style={styles.ratingCard}>
                <Text style={styles.ratingTitle}>⭐ 4.8/5</Text>
                <Text style={styles.ratingSub}>Trusted platform</Text>
              </View>
            </View>
          </View>
        </View>

        {/* STATS */}
        <View
          style={[
            contentContainer,
            styles.stats,
            { paddingHorizontal: isMobile ? 16 : 24 },
          ]}
        >
          {[
            { icon: "🏠", num: "1000+", label: "Properties" },
            { icon: "🏨", num: "18+", label: "Hotel Cities" },
            { icon: "👥", num: "500+", label: "Property Owners" },
            { icon: "🔒", num: "OTP", label: "Secure Platform" },
          ].map((stat) => (
            <Pressable
              key={stat.label}
              onPress={() =>
                openAuthModal(
                  `${stat.num} ${stat.label}`,
                  "Login or sign up to explore verified rentals and hotels across India on ToLetHub."
                )
              }
              style={({ hovered }) => [
                styles.statCard,
                { width: statWidth },
                hovered && styles.statCardHover,
              ]}
            >
              <Text style={{ fontSize: 18 }}>{stat.icon}</Text>
              <Text style={styles.statNum}>{stat.num}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </Pressable>
          ))}
        </View>

        {/* WHY TOLET HUB */}
        <View
          style={[
            contentContainer,
            styles.whySection,
            { paddingHorizontal: isMobile ? 16 : 24 },
          ]}
          onLayout={(e) => {
            const y = e.nativeEvent.layout.y;
            setSectionOffsets((prev) => ({ ...prev, why: y }));
          }}
        >
          <View style={styles.whyBanner}>
            <Text style={styles.smallTitle}>WHY TOLETHUB</Text>
            <Text style={styles.sectionTitle}>
              Why ToLetHub is the smartest way to rent
            </Text>
            <Text style={styles.sectionDesc}>
              Skip middlemen markups and scattered listings—connect straight with
              owners, compare stays, and move in with confidence.
            </Text>

            <View style={styles.whyGrid}>
              {whyToLetHubItems.map((item) => (
                <View
                  key={item.title}
                  style={[styles.whyCard, { width: whyCardWidth }]}
                >
                  <View
                    style={[
                      styles.whyBadge,
                      {
                        backgroundColor: `${item.accent}18`,
                        borderColor: `${item.accent}40`,
                      },
                    ]}
                  >
                    <Text style={[styles.whyBadgeText, { color: item.accent }]}>
                      {item.badge}
                    </Text>
                  </View>
                  <Text style={styles.whyTitle}>{item.title}</Text>
                  <Text style={styles.whyDesc}>{item.desc}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* CATEGORIES */}
        <View
          style={[
            contentContainer,
            styles.section,
            { paddingHorizontal: isMobile ? 16 : 24 },
          ]}
        >
          <Text style={styles.smallTitle}>EXPLORE</Text>
          <Text style={styles.sectionTitle}>Find What You're Looking For</Text>
          <Text style={styles.sectionDesc}>
            Choose a category and discover properties that match your needs.
          </Text>

          <View style={styles.categoriesGrid}>
            {categories.map((category) => {
              const isSelected = activeCategory === category.name;
              return (
                <Pressable
                  key={category.name}
                  onPress={() =>
                    setActiveCategory(isSelected ? "All" : category.name)
                  }
                  style={({ hovered, pressed }) => [
                    styles.categoryCard,
                    { width: categoryWidth },
                    isSelected && styles.categoryCardSelected,
                    !isSelected && hovered && styles.categoryCardHover,
                    pressed && { transform: [{ scale: 0.98 }] },
                  ]}
                >
                  <View
                    style={[
                      styles.categoryIconBox,
                      isSelected && { backgroundColor: "#2563EB" },
                    ]}
                  >
                    <Text style={{ fontSize: 20 }}>{category.icon}</Text>
                  </View>
                  <Text style={styles.categoryName}>{category.name}</Text>
                  <Text
                    style={[
                      styles.categoryExplore,
                      isSelected && { color: "#1D4ED8" },
                    ]}
                  >
                    {isSelected ? "Selected ✓" : "Explore →"}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* FEATURED PROPERTIES */}
        <View
          style={[styles.lightSection]}
          onLayout={(e) => {
            const y = e.nativeEvent.layout.y;
            setSectionOffsets((prev) => ({ ...prev, properties: y }));
          }}
        >
          <View
            style={[
              contentContainer,
              { paddingHorizontal: isMobile ? 16 : 24 },
            ]}
          >
            <View style={styles.sectionHeadingRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.smallTitle}>FEATURED</Text>
                <Text style={styles.sectionTitle}>Featured Properties</Text>
                <Text style={styles.filterInfo}>
                  {activeCategory === "All"
                    ? "Explore available rental properties across India."
                    : `Showing ${activeCategory} properties.`}
                </Text>
              </View>

              <Pressable
                onPress={() => {
                  setActiveCategory("All");
                  setSearch("");
                }}
                style={({ hovered }) => [
                  styles.viewAllBtn,
                  hovered && {
                    backgroundColor: "#2563EB",
                    borderColor: "#2563EB",
                  },
                ]}
              >
                {({ hovered }) => (
                  <Text
                    style={[
                      styles.viewAllText,
                      hovered && { color: "#FFFFFF" },
                    ]}
                  >
                    View All →
                  </Text>
                )}
              </Pressable>
            </View>

            {filteredProperties.length > 0 ? (
              <View
                style={[
                  styles.propertiesGrid,
                  !isMobile && styles.propertiesGridMulti,
                ]}
              >
                {filteredProperties.map((property) => {
                  const isFav = favorites.includes(property.id);
                  return (
                    <View
                      key={property.id}
                      style={[
                        styles.propertyCard,
                        { width: propertyCardWidth },
                      ]}
                    >
                      <View style={styles.propertyImageWrap}>
                        <Image
                          source={{ uri: property.image }}
                          style={styles.propertyImage}
                        />
                        <View style={styles.propertyTag}>
                          <Text style={styles.propertyTagText}>
                            {property.type}
                          </Text>
                        </View>

                        <Pressable
                          onPress={() => toggleFavorite(property.id)}
                          style={({ hovered }) => [
                            styles.favoriteBtn,
                            hovered && { transform: [{ scale: 1.08 }] },
                          ]}
                          accessibilityLabel="Add to favorites"
                        >
                          <Text style={{ fontSize: 16 }}>
                            {isFav ? "❤️" : "♡"}
                          </Text>
                        </Pressable>
                      </View>

                      <View style={styles.propertyContent}>
                        <Text style={styles.propertyTitle} numberOfLines={1}>
                          {property.title}
                        </Text>
                        <Text style={styles.locationText}>
                          📍 {property.location}
                        </Text>

                        <View style={styles.metaRow}>
                          <Text style={styles.metaPill}>
                            🪑 {property.furnishing}
                          </Text>
                        </View>

                        <View style={styles.propertyBottom}>
                          <View style={styles.rentRow}>
                            <Text style={styles.rentPrice}>
                              {property.rent}
                            </Text>
                            <Text style={styles.rentPeriod}>/month</Text>
                          </View>

                          <Pressable
                            onPress={() =>
                              openAuthModal(
                                property.title,
                                `Login or sign up to view full photos, amenities, and contact details for ${property.title} (${property.rent}/month).`
                              )
                            }
                            style={({ hovered, pressed }) => [
                              styles.detailsBtn,
                              hovered && { backgroundColor: "#1D4ED8" },
                              pressed && { transform: [{ scale: 0.97 }] },
                            ]}
                          >
                            <Text style={styles.detailsBtnText}>
                              View Details
                            </Text>
                          </Pressable>
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>
            ) : (
              <View style={styles.noProperties}>
                <Text style={styles.noPropertiesTitle}>
                  No properties found
                </Text>
                <Text style={styles.noPropertiesSub}>
                  Try another search or select a different category.
                </Text>
                <Pressable
                  onPress={() => {
                    setSearch("");
                    setActiveCategory("All");
                  }}
                  style={styles.ctaBtn}
                >
                  <Text style={styles.primaryBtnText}>Clear Filters</Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>

        {/* NEARBY */}
        <View
          style={[
            contentContainer,
            { paddingHorizontal: isMobile ? 16 : 24 },
          ]}
          onLayout={(e) => {
            const y = e.nativeEvent.layout.y;
            setSectionOffsets((prev) => ({ ...prev, nearby: y }));
          }}
        >
          <View style={[styles.nearby, isDesktop && styles.nearbyDesktop]}>
            <View style={[isDesktop && { flex: 1 }]}>
              <Text style={styles.smallTitle}>PAN-INDIA DISCOVERY</Text>
              <Text style={styles.nearbyTitle}>
                Find a Home <Text style={{ color: "#2563EB" }}>Near You</Text>
              </Text>
              <Text style={styles.nearbyDesc}>
                Explore rentals and short-stay hotels in Hyderabad, Bengaluru,
                Mumbai, Delhi NCR, Pune, Chennai, Kolkata, Jaipur, Kochi,
                Guwahati, Shillong, and more.
              </Text>

              <Pressable
                onPress={() =>
                  openAuthModal(
                    "Explore Pan-India Rentals & Hotels",
                    "Login or sign up to unlock city-wise and locality discovery across India."
                  )
                }
                style={({ hovered, pressed }) => [
                  styles.ctaBtn,
                  { alignSelf: "flex-start" },
                  hovered && { backgroundColor: "#1D4ED8" },
                  pressed && { transform: [{ scale: 0.98 }] },
                ]}
              >
                <Text style={styles.primaryBtnText}>
                  📍 Explore Nearby Properties
                </Text>
              </Pressable>
            </View>

            <View
              style={[
                styles.mapPlaceholder,
                isDesktop && { flex: 0.8, marginTop: 0 },
              ]}
            >
              <Text style={{ fontSize: 28 }}>📍</Text>
              <Text style={styles.mapTitle}>Properties Across India</Text>
              <Text style={styles.mapSub}>
                Interactive map view coming soon
              </Text>
            </View>
          </View>
        </View>

        {/* CTA */}
        <View
          style={[
            contentContainer,
            { paddingHorizontal: isMobile ? 16 : 24 },
          ]}
        >
          <View style={styles.cta}>
            <Text style={styles.ctaTitle}>Have a Property to Rent?</Text>
            <Text style={styles.ctaDesc}>
              List your property or hotel on ToLetHub and reach potential
              tenants and guests across India easily.
            </Text>

            <Pressable
              onPress={() => goToPage("register")}
              style={({ hovered, pressed }) => [
                styles.ctaBtn,
                hovered && { backgroundColor: "#1D4ED8" },
                pressed && { transform: [{ scale: 0.98 }] },
              ]}
            >
              <Text style={styles.primaryBtnText}>List Your Property →</Text>
            </Pressable>
          </View>
        </View>

        {/* FOOTER */}
        <View
          style={styles.footer}
          onLayout={(e) => {
            const y = e.nativeEvent.layout.y;
            setSectionOffsets((prev) => ({
              ...prev,
              about: y,
              contact: y,
            }));
          }}
        >
          <View
            style={[
              contentContainer,
              { paddingHorizontal: isMobile ? 18 : 24 },
            ]}
          >
            <View style={styles.footerBrand}>
              <View style={styles.logo}>
                <View style={styles.logoIcon}>
                  <Text style={{ fontSize: 18 }}>🏠</Text>
                </View>
                <View>
                  <Text style={styles.logoTitle}>ToLetHub</Text>
                  <Text style={styles.logoSub}>Find Your Perfect Home</Text>
                </View>
              </View>

              <Text style={styles.footerBrandDesc}>
                Making it easier for bachelors, students, families, and
                travellers across India to find rentals and verified short stays
                without the hassle of searching street-by-street.
              </Text>
            </View>

            <View
              style={[
                styles.footerColumns,
                !isMobile && styles.footerColumnsRow,
              ]}
            >
              <View style={[styles.footerCol, !isMobile && { flex: 1 }]}>
                <Text style={styles.footerColTitle}>For Tenants & Guests</Text>
                {[
                  {
                    label: "Find Properties",
                    action: () => scrollToSection("properties"),
                  },
                  {
                    label: "Hotels & Short Stays",
                    action: openHotelsPrompt,
                  },
                  {
                    label: "Search Nearby",
                    action: () => scrollToSection("nearby"),
                  },
                  {
                    label: "Favorites",
                    action: () =>
                      openAuthModal(
                        "Saved Favorites",
                        "Login or create an account to sync your favorite properties."
                      ),
                  },
                  {
                    label: "My Profile",
                    action: () =>
                      openAuthModal(
                        "Tenant Profile",
                        "Login or sign up to access your personal ToLetHub profile."
                      ),
                  },
                ].map((item) => (
                  <Pressable
                    key={item.label}
                    onPress={item.action}
                    style={({ hovered }) => [
                      styles.footerLinkWrap,
                      hovered && styles.footerLinkHover,
                    ]}
                  >
                    {({ hovered }) => (
                      <Text
                        style={[
                          styles.footerLink,
                          hovered && { color: "#60A5FA" },
                        ]}
                      >
                        {item.label}
                      </Text>
                    )}
                  </Pressable>
                ))}
              </View>

              <View style={[styles.footerCol, !isMobile && { flex: 1 }]}>
                <Text style={styles.footerColTitle}>For Owners</Text>
                {[
                  { label: "List Property Free", screen: "register" },
                  { label: "My Listings", screen: "login" },
                  { label: "Owner Dashboard", screen: "login" },
                  { label: "Premium Listings", screen: "register" },
                ].map((item) => (
                  <Pressable
                    key={item.label}
                    onPress={() => goToPage(item.screen)}
                    style={({ hovered }) => [
                      styles.footerLinkWrap,
                      hovered && styles.footerLinkHover,
                    ]}
                  >
                    {({ hovered }) => (
                      <Text
                        style={[
                          styles.footerLink,
                          hovered && { color: "#60A5FA" },
                        ]}
                      >
                        {item.label}
                      </Text>
                    )}
                  </Pressable>
                ))}
              </View>

              <View style={[styles.footerCol, !isMobile && { flex: 1 }]}>
                <Text style={styles.footerColTitle}>Support</Text>
                {[
                  { label: "Help & Support", tab: "help" },
                  { label: "FAQs", tab: "faqs" },
                  { label: "Contact Us", tab: "contact" },
                  { label: "Report Listing", tab: "report" },
                ].map((item) => (
                  <Pressable
                    key={item.label}
                    onPress={() => onOpenSupport?.(item.tab)}
                    style={({ hovered }) => [
                      styles.footerLinkWrap,
                      hovered && styles.footerLinkHover,
                    ]}
                  >
                    {({ hovered }) => (
                      <Text
                        style={[
                          styles.footerLink,
                          hovered && { color: "#60A5FA" },
                        ]}
                      >
                        {item.label}
                      </Text>
                    )}
                  </Pressable>
                ))}
              </View>
            </View>

            <View
              style={[
                styles.footerBottom,
                !isMobile && styles.footerBottomRow,
              ]}
            >
              <Text style={styles.copyright}>
                © 2026 ToLetHub. All rights reserved.
              </Text>

              <View style={styles.legalLinks}>
                <Pressable
                  onPress={() =>
                    openAuthModal(
                      "Privacy Policy",
                      "ToLetHub protects your personal contact details and verifies users via OTP."
                    )
                  }
                >
                  <Text style={styles.legalLinkText}>Privacy Policy</Text>
                </Pressable>
                <Pressable
                  onPress={() =>
                    openAuthModal(
                      "Terms & Conditions",
                      "Standard rental marketplace guidelines for tenants and owners across India."
                    )
                  }
                >
                  <Text style={styles.legalLinkText}>Terms & Conditions</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* LOGIN / REGISTER POPUP MODAL */}
      <Modal
        visible={authModal.visible}
        transparent
        animationType="fade"
        onRequestClose={closeAuthModal}
      >
        <Pressable style={styles.modalBackdrop} onPress={closeAuthModal}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.modalTop}>
              <View style={styles.modalPill}>
                <Text style={styles.modalPillText}>🏠 ToLetHub</Text>
              </View>
              <Pressable onPress={closeAuthModal} style={styles.modalCloseBtn}>
                <Text style={styles.modalCloseText}>✕</Text>
              </Pressable>
            </View>

            <Text style={styles.modalTitle}>{authModal.title}</Text>
            <Text style={styles.modalSubtitle}>{authModal.subtitle}</Text>

            <Pressable
              onPress={() => goToPage("register")}
              style={({ hovered, pressed }) => [
                styles.modalPrimaryBtn,
                hovered && { backgroundColor: "#1D4ED8" },
                pressed && { transform: [{ scale: 0.98 }] },
              ]}
            >
              <Text style={styles.modalPrimaryText}>Sign Up →</Text>
            </Pressable>

            <Pressable
              onPress={() => goToPage("login")}
              style={({ hovered, pressed }) => [
                styles.modalSecondaryBtn,
                hovered && { backgroundColor: "#0F172A" },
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

  // HEADER
  header: {
    backgroundColor: "#0F172A",
    borderBottomWidth: 1,
    borderBottomColor: "#1E293B",
    zIndex: 20,
  },
  headerInner: {
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  desktopNav: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  desktopNavLink: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  desktopNavText: {
    color: "#E2E8F0",
    fontSize: 13,
    fontWeight: "700",
  },
  navHotelBtn: {
    backgroundColor: "rgba(37, 99, 235, 0.18)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: "rgba(96, 165, 250, 0.45)",
    marginLeft: 4,
  },
  navHotelText: {
    color: "#FFFFFF",
    fontSize: 12.5,
    fontWeight: "800",
  },
  logo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexShrink: 1,
  },
  logoIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#1E293B",
    alignItems: "center",
    justifyContent: "center",
  },
  logoTitle: { color: "#FFFFFF", fontSize: 16, fontWeight: "900" },
  logoSub: { color: "#94A3B8", fontSize: 9.5, fontWeight: "600" },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    zIndex: 30,
  },
  loginBtn: {
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#334155",
    backgroundColor: "#0F172A",
  },
  loginBtnHover: { backgroundColor: "#1E293B", borderColor: "#60A5FA" },
  loginBtnText: { color: "#E2E8F0", fontSize: 12, fontWeight: "700" },
  signupBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#2563EB",
  },
  signupBtnHover: { backgroundColor: "#1D4ED8" },
  signupBtnText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
  menuToggle: {
    width: 34,
    height: 34,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#334155",
    alignItems: "center",
    justifyContent: "center",
  },
  menuToggleText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },

  // MOBILE DRAWER
  mobileDrawer: {
    backgroundColor: "#0F172A",
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#1E293B",
    zIndex: 25,
  },
  drawerLink: {
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  drawerLinkText: { color: "#E2E8F0", fontSize: 14, fontWeight: "700" },
  drawerHotelLink: {
    marginTop: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 9,
    backgroundColor: "rgba(37, 99, 235, 0.18)",
    borderWidth: 1,
    borderColor: "rgba(96, 165, 250, 0.45)",
  },
  drawerHotelText: { color: "#FFFFFF", fontSize: 14, fontWeight: "800" },
  drawerAuthRow: { flexDirection: "row", gap: 10, marginTop: 10 },
  drawerLoginBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: "#334155",
    alignItems: "center",
  },
  drawerSignupBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    backgroundColor: "#2563EB",
    alignItems: "center",
  },

  // HERO
  hero: {
    backgroundColor: "#0F172A",
    paddingTop: 24,
    paddingBottom: 32,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  heroRowDesktop: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 18,
  },
  trustBadge: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(37, 99, 235, 0.18)",
    borderWidth: 1,
    borderColor: "rgba(96, 165, 250, 0.35)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 14,
  },
  trustBadgeText: { color: "#93C5FD", fontSize: 11, fontWeight: "700" },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "900",
    lineHeight: 35,
  },
  heroHighlight: { color: "#60A5FA" },
  heroDesc: {
    color: "#94A3B8",
    fontSize: 13.5,
    lineHeight: 20,
    marginTop: 10,
  },
  searchBox: {
    marginTop: 18,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingLeft: 12,
    paddingRight: 5,
    paddingVertical: 5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  searchInputWrap: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: "#0F172A",
    paddingVertical: 6,
  },
  searchBtn: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  searchBtnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 12.5 },
  heroButtons: { flexDirection: "row", gap: 10, marginTop: 14 },
  primaryBtn: {
    flex: 1,
    backgroundColor: "#2563EB",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 12.5 },
  secondaryBtn: {
    flex: 1,
    backgroundColor: "#1E293B",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: "#334155",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryBtnText: { color: "#F8FAFC", fontWeight: "800", fontSize: 12.5 },

  // HOTEL FEATURE CARD
  hotelFeatureCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(30, 41, 59, 0.9)",
    borderWidth: 1.5,
    borderColor: "#334155",
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    gap: 12,
  },
  hotelFeatureKicker: {
    color: "#60A5FA",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.2,
  },
  hotelFeatureTitle: {
    color: "#FFFFFF",
    fontSize: 15.5,
    fontWeight: "900",
    marginTop: 3,
  },
  hotelFeatureSub: {
    color: "#CBD5E1",
    fontSize: 12,
    marginTop: 3,
    lineHeight: 17,
  },
  hotelFeatureArrow: {
    color: "#60A5FA",
    fontSize: 22,
    fontWeight: "900",
  },

  heroImageWrap: { marginTop: 20, position: "relative" },
  heroImage: { width: "100%", height: 195, borderRadius: 18 },
  ratingCard: {
    position: "absolute",
    bottom: 12,
    left: 12,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 12,
    elevation: 4,
  },
  ratingTitle: { fontSize: 13, fontWeight: "900", color: "#0F172A" },
  ratingSub: { fontSize: 10.5, color: "#64748B", fontWeight: "600" },

  // STATS
  stats: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 20,
  },
  statCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  statCardHover: { borderColor: "#2563EB", transform: [{ translateY: -2 }] },
  statNum: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0F172A",
    marginTop: 4,
  },
  statLabel: { fontSize: 11.5, color: "#64748B", fontWeight: "600" },

  // WHY TOLET HUB
  whySection: { marginTop: 12 },
  whyBanner: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  whyGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 14,
    gap: 12,
  },
  whyCard: {
    backgroundColor: "#F8FAFC",
    borderRadius: 15,
    padding: 15,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  whyBadge: {
    minWidth: 42,
    height: 36,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  whyBadgeText: { fontSize: 14, fontWeight: "900" },
  whyTitle: { fontSize: 14.5, fontWeight: "900", color: "#0F172A" },
  whyDesc: {
    fontSize: 12,
    color: "#475569",
    lineHeight: 18,
    marginTop: 4,
  },

  // SECTIONS & CATEGORIES
  section: { marginTop: 22 },
  lightSection: {
    backgroundColor: "#F1F5F9",
    paddingVertical: 26,
    marginTop: 22,
  },
  smallTitle: {
    fontSize: 10,
    fontWeight: "900",
    color: "#2563EB",
    letterSpacing: 1.4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#0F172A",
    marginTop: 2,
  },
  sectionDesc: { fontSize: 12.5, color: "#64748B", marginTop: 4 },
  categoriesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 14,
  },
  categoryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
  },
  categoryCardSelected: {
    backgroundColor: "#EFF6FF",
    borderColor: "#2563EB",
  },
  categoryCardHover: {
    borderColor: "#2563EB",
    transform: [{ translateY: -2 }],
  },
  categoryIconBox: {
    width: 40,
    height: 40,
    borderRadius: 11,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  categoryName: { fontSize: 13.5, fontWeight: "900", color: "#0F172A" },
  categoryExplore: {
    fontSize: 11,
    fontWeight: "700",
    color: "#64748B",
    marginTop: 4,
  },

  // FEATURED PROPERTIES
  sectionHeadingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 14,
  },
  filterInfo: { fontSize: 12, color: "#64748B", marginTop: 2 },
  viewAllBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: "#FFFFFF",
  },
  viewAllText: { fontSize: 11.5, fontWeight: "800", color: "#2563EB" },
  propertiesGrid: {},
  propertiesGridMulti: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  propertyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  propertyImageWrap: { position: "relative" },
  propertyImage: { width: "100%", height: 185 },
  propertyTag: {
    position: "absolute",
    top: 12,
    left: 12,
    backgroundColor: "#0F172A",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  propertyTagText: { color: "#FFFFFF", fontSize: 10.5, fontWeight: "800" },
  favoriteBtn: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  propertyContent: { padding: 15 },
  propertyTitle: { fontSize: 16, fontWeight: "900", color: "#0F172A" },
  locationText: { fontSize: 12, color: "#64748B", marginTop: 4 },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 8,
  },
  metaPill: {
    fontSize: 10.5,
    fontWeight: "700",
    color: "#334155",
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  propertyBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  rentRow: { flexDirection: "row", alignItems: "baseline", gap: 3 },
  rentPrice: { fontSize: 17, fontWeight: "900", color: "#2563EB" },
  rentPeriod: { fontSize: 11.5, color: "#64748B", fontWeight: "600" },
  detailsBtn: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 9,
  },
  detailsBtnText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
  noProperties: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
  },
  noPropertiesTitle: { fontSize: 16, fontWeight: "900", color: "#0F172A" },
  noPropertiesSub: {
    fontSize: 12.5,
    color: "#64748B",
    marginTop: 4,
    marginBottom: 14,
    textAlign: "center",
  },

  // NEARBY
  nearby: {
    marginTop: 24,
    backgroundColor: "#EFF6FF",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "#DBEAFE",
  },
  nearbyDesktop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 28,
    padding: 28,
  },
  nearbyTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#0F172A",
    marginTop: 3,
  },
  nearbyDesc: {
    fontSize: 12.5,
    color: "#475569",
    lineHeight: 19,
    marginTop: 6,
    marginBottom: 14,
  },
  mapPlaceholder: {
    marginTop: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  mapTitle: {
    fontSize: 14,
    fontWeight: "900",
    color: "#0F172A",
    marginTop: 6,
  },
  mapSub: { fontSize: 11.5, color: "#64748B", marginTop: 2 },

  // CTA
  cta: {
    marginTop: 22,
    backgroundColor: "#0F172A",
    borderRadius: 20,
    padding: 26,
    alignItems: "center",
  },
  ctaTitle: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "900",
    textAlign: "center",
  },
  ctaDesc: {
    color: "#94A3B8",
    fontSize: 13,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 16,
    lineHeight: 19,
  },
  ctaBtn: {
    backgroundColor: "#2563EB",
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
  },

  // FOOTER
  footer: {
    backgroundColor: "#0F172A",
    marginTop: 26,
    paddingTop: 26,
    paddingBottom: 24,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
  },
  footerBrand: {
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#1E293B",
  },
  footerBrandDesc: {
    color: "#94A3B8",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 10,
    maxWidth: 460,
  },
  footerColumns: { marginTop: 16, gap: 16 },
  footerColumnsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 24,
  },
  footerCol: { width: "100%" },
  footerColTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "900",
    marginBottom: 8,
  },
  footerLinkWrap: {
    paddingVertical: 5,
    paddingHorizontal: 6,
    borderRadius: 7,
  },
  footerLinkHover: {
    backgroundColor: "rgba(37, 99, 235, 0.2)",
    transform: [{ translateX: 4 }],
  },
  footerLink: { color: "#94A3B8", fontSize: 12.5, fontWeight: "600" },
  footerBottom: {
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#1E293B",
    gap: 10,
  },
  footerBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  copyright: { color: "#64748B", fontSize: 11.5 },
  legalLinks: { flexDirection: "row", gap: 16 },
  legalLinkText: { color: "#94A3B8", fontSize: 11.5, fontWeight: "600" },

  // MODAL
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.75)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 22,
  },
  modalTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalPill: {
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 20,
  },
  modalPillText: { color: "#1D4ED8", fontSize: 11, fontWeight: "800" },
  modalCloseBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  modalCloseText: { color: "#475569", fontWeight: "900", fontSize: 12 },
  modalTitle: {
    fontSize: 19,
    fontWeight: "900",
    color: "#0F172A",
    marginTop: 14,
  },
  modalSubtitle: {
    fontSize: 12.5,
    color: "#64748B",
    lineHeight: 19,
    marginTop: 6,
    marginBottom: 18,
  },
  modalPrimaryBtn: {
    backgroundColor: "#2563EB",
    paddingVertical: 14,
    borderRadius: 11,
    alignItems: "center",
  },
  modalPrimaryText: { color: "#FFFFFF", fontWeight: "800", fontSize: 13.5 },
  modalSecondaryBtn: {
    marginTop: 10,
    backgroundColor: "#F8FAFC",
    paddingVertical: 13,
    borderRadius: 11,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
  },
  modalSecondaryText: { color: "#0F172A", fontWeight: "800", fontSize: 13 },
});