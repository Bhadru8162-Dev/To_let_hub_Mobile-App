import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  Image,
  Modal,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const HOTEL_CATEGORIES = [
  { label: "All", icon: "✨", desc: "Every stay" },
  { label: "Budget Hotel", icon: "🏨", desc: "Smart value" },
  { label: "Boutique", icon: "🛎️", desc: "Design stays" },
  { label: "Homestay", icon: "🏡", desc: "Local warmth" },
  { label: "Resort", icon: "🌴", desc: "Leisure & pool" },
  { label: "Hostel / Dorm", icon: "🛏️", desc: "Solo & groups" },
];

const QUICK_AMENITIES = [
  { label: "Free Wi-Fi", icon: "📶" },
  { label: "AC", icon: "❄️" },
  { label: "Breakfast", icon: "🍳" },
  { label: "Parking", icon: "🅿️" },
  { label: "24/7 Check-in", icon: "🕒" },
];

const SORT_OPTIONS = [
  { key: "recommended", label: "Recommended" },
  { key: "rating", label: "Top Rated" },
  { key: "price_low", label: "Price: Low → High" },
  { key: "price_high", label: "Price: High → Low" },
];

const CITIES_LIST = [
  { city: "All India", state: "Pan-India" },
  { city: "Hyderabad", state: "Telangana" },
  { city: "Bengaluru", state: "Karnataka" },
  { city: "Shillong", state: "Meghalaya" },
  { city: "Goa", state: "Goa" },
  { city: "Jaipur", state: "Rajasthan" },
  { city: "Guwahati", state: "Assam" },
  { city: "Mumbai", state: "Maharashtra" },
  { city: "Delhi NCR", state: "Delhi / Haryana / UP" },
  { city: "Pune", state: "Maharashtra" },
  { city: "Chennai", state: "Tamil Nadu" },
  { city: "Kolkata", state: "West Bengal" },
  { city: "Kochi", state: "Kerala" },
  { city: "Ahmedabad", state: "Gujarat" },
  { city: "Lucknow", state: "Uttar Pradesh" },
  { city: "Bhubaneswar", state: "Odisha" },
  { city: "Visakhapatnam", state: "Andhra Pradesh" },
  { city: "Dehradun", state: "Uttarakhand" },
  { city: "Chandigarh", state: "Punjab / Haryana" },
];

export default function HotelsScreen({
  hotels = [],
  favorites = [],
  onToggleFavorite,
  onBack,
  onSelectHotel,
  onOpenProfile,
  onOpenSupport,
  onOpenPostHotel,
}) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;
  const isTablet = width >= 680 && width < 1024;

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("All India");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [sortBy, setSortBy] = useState("recommended");
  const [cityModalVisible, setCityModalVisible] = useState(false);
  const [citySearch, setCitySearch] = useState("");

  const toggleAmenity = (amenity) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity)
        ? prev.filter((a) => a !== amenity)
        : [...prev, amenity]
    );
  };

  const featuredHotels = useMemo(() => {
    return [...hotels]
      .filter((h) => Number(h.rating || 0) >= 4.5)
      .sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))
      .slice(0, 5);
  }, [hotels]);

  const filteredHotels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = hotels.filter((h) => {
      const matchesCity =
        selectedCity === "All India" ||
        (h.city && h.city.toLowerCase() === selectedCity.toLowerCase());

      const matchesCategory =
        selectedCategory === "All" ||
        (h.category &&
          h.category.toLowerCase() === selectedCategory.toLowerCase());

      const matchesSearch =
        !q ||
        (h.name && h.name.toLowerCase().includes(q)) ||
        (h.city && h.city.toLowerCase().includes(q)) ||
        (h.state && h.state.toLowerCase().includes(q)) ||
        (h.location && h.location.toLowerCase().includes(q)) ||
        (h.category && h.category.toLowerCase().includes(q));

      const hotelAmenities = Array.isArray(h.amenities)
        ? h.amenities.map((a) => a.toLowerCase())
        : [];
      const matchesAmenities =
        selectedAmenities.length === 0 ||
        selectedAmenities.every((req) =>
          hotelAmenities.some((ha) => ha.includes(req.toLowerCase()))
        );

      return (
        matchesCity && matchesCategory && matchesSearch && matchesAmenities
      );
    });

    if (sortBy === "rating") {
      return [...list].sort(
        (a, b) => Number(b.rating || 0) - Number(a.rating || 0)
      );
    }
    if (sortBy === "price_low") {
      return [...list].sort(
        (a, b) => Number(a.pricePerNight || 0) - Number(b.pricePerNight || 0)
      );
    }
    if (sortBy === "price_high") {
      return [...list].sort(
        (a, b) => Number(b.pricePerNight || 0) - Number(a.pricePerNight || 0)
      );
    }
    return list;
  }, [
    hotels,
    searchQuery,
    selectedCity,
    selectedCategory,
    selectedAmenities,
    sortBy,
  ]);

  const filteredCities = CITIES_LIST.filter(
    (c) =>
      c.city.toLowerCase().includes(citySearch.trim().toLowerCase()) ||
      c.state.toLowerCase().includes(citySearch.trim().toLowerCase())
  );

  const hasActiveFilters =
    selectedCity !== "All India" ||
    selectedCategory !== "All" ||
    selectedAmenities.length > 0 ||
    searchQuery.trim() !== "" ||
    sortBy !== "recommended";

  const resetAllFilters = () => {
    setSelectedCity("All India");
    setSelectedCategory("All");
    setSelectedAmenities([]);
    setSearchQuery("");
    setSortBy("recommended");
  };

  const cardWidth = isDesktop ? "31.8%" : isTablet ? "48.3%" : "100%";

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#0F172A" barStyle="light-content" />

      {/* HERO HEADER */}
      <View style={styles.heroWrap}>
        <View style={styles.maxContainer}>
          <View style={styles.topNavRow}>
            <Pressable
              onPress={onBack}
              style={({ hovered }) => [
                styles.navPillBtn,
                hovered && { backgroundColor: "rgba(255,255,255,0.22)" },
              ]}
            >
              <Text style={styles.navPillText}>← Rentals</Text>
            </Pressable>

            {(isDesktop || isTablet) && (
              <View style={styles.modeBadge}>
                <Text style={styles.modeBadgeText}>🇮🇳 Pan-India Stays</Text>
              </View>
            )}

            <View style={styles.topNavRight}>
              <Pressable
                onPress={onOpenPostHotel}
                style={({ hovered }) => [
                  styles.postStayBtn,
                  hovered && { backgroundColor: "#2563EB" },
                ]}
              >
                <Text style={styles.postStayText}>＋ List Stay</Text>
              </Pressable>

              <Pressable
                onPress={onOpenProfile}
                style={({ hovered }) => [
                  styles.navPillBtn,
                  hovered && { backgroundColor: "rgba(255,255,255,0.22)" },
                ]}
              >
                <Text style={styles.navPillText}>Profile</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.heroCopy}>
            <Text style={styles.heroKicker}>TOLETHUB HOTELS & SHORT STAYS</Text>
            <Text
              style={[
                styles.heroTitle,
                isDesktop && { fontSize: 32, lineHeight: 38 },
              ]}
            >
              Book Verified Hotels, Homestays & Resorts
            </Text>
            <Text style={styles.heroSub}>
              Handpicked nightly & weekly stays across India with direct host
              contact, transparent pricing, and zero hidden platform fees.
            </Text>
          </View>

          {/* INTEGRATED SEARCH & CITY BAR */}
          <View
            style={[
              styles.searchBarCard,
              !isDesktop && !isTablet && { flexDirection: "column" },
            ]}
          >
            <View style={styles.searchInputWrap}>
              <Text style={styles.searchIcon}>⌕</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Search hotel name, city, state, or locality..."
                placeholderTextColor="#94A3B8"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery.length > 0 && (
                <Pressable onPress={() => setSearchQuery("")}>
                  <Text style={styles.clearX}>✕</Text>
                </Pressable>
              )}
            </View>

            <Pressable
              onPress={() => setCityModalVisible(true)}
              style={({ hovered }) => [
                styles.citySelectBtn,
                hovered && { backgroundColor: "#EFF6FF", borderColor: "#2563EB" },
              ]}
            >
              <Text style={styles.citySelectText} numberOfLines={1}>
                📍 {selectedCity}
              </Text>
              <Text style={styles.chevron}>⌄</Text>
            </Pressable>
          </View>

          {/* STATS STRIP */}
          <View style={styles.statsRow}>
            <View style={styles.statChip}>
              <Text style={styles.statVal}>{hotels.length}+</Text>
              <Text style={styles.statLabel}>Verified Stays</Text>
            </View>
            <View style={styles.statChip}>
              <Text style={styles.statVal}>18</Text>
              <Text style={styles.statLabel}>Indian Cities</Text>
            </View>
            <View style={styles.statChip}>
              <Text style={styles.statVal}>₹0</Text>
              <Text style={styles.statLabel}>Booking Fee</Text>
            </View>
            <View style={styles.statChip}>
              <Text style={styles.statVal}>24/7</Text>
              <Text style={styles.statLabel}>Direct WhatsApp</Text>
            </View>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollBody}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.maxContainer}>
          {/* CATEGORY CARDS */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryScroll}
          >
            {HOTEL_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.label;
              return (
                <Pressable
                  key={cat.label}
                  onPress={() => setSelectedCategory(cat.label)}
                  style={({ hovered }) => [
                    styles.catCard,
                    active && styles.catCardActive,
                    !active && hovered && { borderColor: "#2563EB" },
                  ]}
                >
                  <Text style={styles.catIcon}>{cat.icon}</Text>
                  <Text
                    style={[
                      styles.catLabel,
                      active && styles.catLabelActive,
                    ]}
                  >
                    {cat.label}
                  </Text>
                  <Text
                    style={[
                      styles.catDesc,
                      active && { color: "#DBEAFE" },
                    ]}
                  >
                    {cat.desc}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* AMENITY QUICK FILTERS + SORT */}
          <View style={styles.controlsCard}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.amenityFilterRow}
            >
              {QUICK_AMENITIES.map((am) => {
                const active = selectedAmenities.includes(am.label);
                return (
                  <Pressable
                    key={am.label}
                    onPress={() => toggleAmenity(am.label)}
                    style={[
                      styles.amFilterChip,
                      active && styles.amFilterChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.amFilterText,
                        active && styles.amFilterTextActive,
                      ]}
                    >
                      {am.icon} {am.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.sortDivider} />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.sortRow}
            >
              <Text style={styles.sortLabel}>Sort:</Text>
              {SORT_OPTIONS.map((opt) => {
                const active = sortBy === opt.key;
                return (
                  <Pressable
                    key={opt.key}
                    onPress={() => setSortBy(opt.key)}
                    style={[
                      styles.sortChip,
                      active && styles.sortChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.sortChipText,
                        active && styles.sortChipTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* FEATURED TOP-RATED STRIP */}
          {featuredHotels.length > 0 && !hasActiveFilters && (
            <View style={styles.sectionWrap}>
              <View style={styles.sectionHeader}>
                <View>
                  <Text style={styles.sectionKicker}>TOP RATED PICKS</Text>
                  <Text style={styles.sectionTitle}>
                    Traveller Favourites Across India
                  </Text>
                </View>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.featuredScroll}
              >
                {featuredHotels.map((item) => (
                  <Pressable
                    key={`feat-${item.id}`}
                    onPress={() => onSelectHotel?.(item)}
                    style={({ hovered }) => [
                      styles.featuredCard,
                      hovered && {
                        borderColor: "#2563EB",
                        transform: [{ translateY: -2 }],
                      },
                    ]}
                  >
                    <Image
                      source={{
                        uri:
                          item.image ||
                          "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
                      }}
                      style={styles.featuredImg}
                    />
                    <View style={styles.featuredOverlay}>
                      <View style={styles.featRatingBadge}>
                        <Text style={styles.featRatingText}>★ {item.rating}</Text>
                      </View>
                      <Text style={styles.featName} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={styles.featMeta} numberOfLines={1}>
                        📍 {item.city} •{" "}
                        {item.priceLabel ||
                          `₹${Number(item.pricePerNight || 0).toLocaleString("en-IN")}`}
                        /night
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          )}

          {/* ALL STAYS RESULTS HEADER */}
          <View style={styles.resultsBar}>
            <View>
              <Text style={styles.resultsTitle}>
                {selectedCity === "All India"
                  ? "All Stays Across India"
                  : `Stays in ${selectedCity}`}
              </Text>
              <Text style={styles.resultsSub}>
                Showing {filteredHotels.length}{" "}
                {filteredHotels.length === 1 ? "property" : "properties"}
                {selectedCategory !== "All" ? ` in ${selectedCategory}` : ""}
              </Text>
            </View>

            {hasActiveFilters && (
              <Pressable onPress={resetAllFilters} style={styles.resetBtn}>
                <Text style={styles.resetBtnText}>Reset All</Text>
              </Pressable>
            )}
          </View>

          {/* HOTEL CARDS GRID */}
          {filteredHotels.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyIcon}>🏨</Text>
              <Text style={styles.emptyTitle}>No stays match your filters</Text>
              <Text style={styles.emptySub}>
                Try switching back to All India or removing a quick amenity
                filter.
              </Text>
              <Pressable onPress={resetAllFilters} style={styles.emptyResetBtn}>
                <Text style={styles.emptyResetText}>Show All Stays</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.grid}>
              {filteredHotels.map((hotel) => {
                const isSaved = favorites.includes(hotel.id);
                const nightly = Number(hotel.pricePerNight || 0);
                const roomCount = Array.isArray(hotel.roomTypes)
                  ? hotel.roomTypes.length
                  : 0;

                return (
                  <Pressable
                    key={hotel.id}
                    onPress={() => onSelectHotel?.(hotel)}
                    style={({ hovered }) => [
                      styles.card,
                      { width: cardWidth },
                      hovered && styles.cardHover,
                    ]}
                  >
                    <View style={styles.imgWrap}>
                      <Image
                        source={{
                          uri:
                            hotel.image ||
                            "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
                        }}
                        style={styles.cardImg}
                      />
                      <View style={styles.imgTopRow}>
                        <View style={styles.catBadge}>
                          <Text style={styles.catBadgeText}>
                            {hotel.category || "Hotel"}
                          </Text>
                        </View>

                        <Pressable
                          onPress={() => onToggleFavorite?.(hotel.id)}
                          style={styles.heartBtn}
                        >
                          <Text style={styles.heartIcon}>
                            {isSaved ? "❤️" : "♡"}
                          </Text>
                        </Pressable>
                      </View>

                      <View style={styles.imgBottomRow}>
                        {hotel.rating ? (
                          <View style={styles.ratingBadge}>
                            <Text style={styles.ratingText}>
                              ★ {hotel.rating}
                            </Text>
                          </View>
                        ) : (
                          <View />
                        )}
                        <View style={styles.verifiedBadge}>
                          <Text style={styles.verifiedText}>✓ Verified Stay</Text>
                        </View>
                      </View>
                    </View>

                    <View style={styles.cardBody}>
                      <Text style={styles.hotelName} numberOfLines={1}>
                        {hotel.name}
                      </Text>
                      <Text style={styles.hotelLoc} numberOfLines={1}>
                        📍 {hotel.location || `${hotel.city}, ${hotel.state}`}
                      </Text>

                      {/* CHECK-IN / ROOMS META */}
                      <View style={styles.metaRow}>
                        <Text style={styles.metaText}>
                          🕒 In {hotel.checkInTime || "12:00 PM"} • Out{" "}
                          {hotel.checkOutTime || "11:00 AM"}
                        </Text>
                        {roomCount > 0 && (
                          <Text style={styles.metaRoomText}>
                            {roomCount} room {roomCount === 1 ? "type" : "types"}
                          </Text>
                        )}
                      </View>

                      {/* AMENITY CHIPS */}
                      {Array.isArray(hotel.amenities) &&
                        hotel.amenities.length > 0 && (
                          <View style={styles.amenityRow}>
                            {hotel.amenities.slice(0, 4).map((a) => (
                              <View key={a} style={styles.amenityPill}>
                                <Text style={styles.amenityPillText}>{a}</Text>
                              </View>
                            ))}
                          </View>
                        )}

                      {/* HOST LINE */}
                      <Text style={styles.hostLine} numberOfLines={1}>
                        Hosted by {hotel.ownerName || "Property Manager"}
                      </Text>

                      {/* FOOTER PRICE & CTA */}
                      <View style={styles.cardFooter}>
                        <View>
                          <Text style={styles.priceText}>
                            {hotel.priceLabel ||
                              `₹${nightly.toLocaleString("en-IN")}`}
                            <Text style={styles.perNight}> / night</Text>
                          </Text>
                          <Text style={styles.taxNote}>
                            Pay directly at property
                          </Text>
                        </View>

                        <View style={styles.bookBtn}>
                          <Text style={styles.bookBtnText}>View & Book →</Text>
                        </View>
                      </View>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>

        {/* TRUST & WHY BOOK DIRECT STRIP */}
        <View style={[styles.maxContainer, styles.trustWrap]}>
          <View style={styles.trustGrid}>
            <View style={styles.trustCard}>
              <Text style={styles.trustIcon}>🛡️</Text>
              <Text style={styles.trustTitle}>Verified Stays</Text>
              <Text style={styles.trustSub}>Checked hosts across India</Text>
            </View>
            <View style={styles.trustCard}>
              <Text style={styles.trustIcon}>💬</Text>
              <Text style={styles.trustTitle}>Direct WhatsApp</Text>
              <Text style={styles.trustSub}>Chat with owners directly</Text>
            </View>
            <View style={styles.trustCard}>
              <Text style={styles.trustIcon}>₹0</Text>
              <Text style={styles.trustTitle}>Zero Booking Fee</Text>
              <Text style={styles.trustSub}>Pay directly at the property</Text>
            </View>
            <View style={styles.trustCard}>
              <Text style={styles.trustIcon}>🇮🇳</Text>
              <Text style={styles.trustTitle}>Pan-India Reach</Text>
              <Text style={styles.trustSub}>18+ major cities & towns</Text>
            </View>
          </View>
        </View>

        {/* FULL FOOTER */}
        <View style={styles.footer}>
          <View style={styles.maxContainer}>
            <View style={styles.footerBrand}>
              <View style={styles.logo}>
                <View style={styles.logoIcon}>
                  <Text style={{ fontSize: 18 }}>🏨</Text>
                </View>
                <View>
                  <Text style={styles.logoTitle}>ToLetHub Stays</Text>
                  <Text style={styles.logoSub}>
                    Pan-India Hotels, Homestays & Resorts
                  </Text>
                </View>
              </View>
              <Text style={styles.footerBrandDesc}>
                Discover verified nightly and weekly stays across India—from
                budget transit rooms and backpacker hostels to scenic hill
                homestays and beachside resorts.
              </Text>
            </View>

            <View
              style={[
                styles.footerColumns,
                (isDesktop || isTablet) && styles.footerColumnsRow,
              ]}
            >
              {/* Column 1: Explore Stays */}
              <View style={styles.footerCol}>
                <Text style={styles.footerColTitle}>Explore Stays</Text>
                {[
                  { label: "All Stays", cat: "All" },
                  { label: "Budget Hotels", cat: "Budget Hotel" },
                  { label: "Homestays", cat: "Homestay" },
                  { label: "Resorts", cat: "Resort" },
                  { label: "Hostels & Dorms", cat: "Hostel / Dorm" },
                ].map((item) => (
                  <Pressable
                    key={item.label}
                    onPress={() => setSelectedCategory(item.cat)}
                    style={({ hovered }) => [
                      styles.footerLinkWrap,
                      hovered && styles.footerLinkHover,
                    ]}
                  >
                    <Text style={styles.footerLink}>{item.label}</Text>
                  </Pressable>
                ))}
              </View>

              {/* Column 2: Quick Links */}
              <View style={styles.footerCol}>
                <Text style={styles.footerColTitle}>Platform</Text>
                {[
                  { label: "List Your Hotel / Stay", action: onOpenPostHotel },
                  { label: "Long-Term Rentals & PGs", action: onBack },
                  { label: "Host / Owner Dashboard", action: onOpenProfile },
                  {
                    label: "Choose Destination",
                    action: () => setCityModalVisible(true),
                  },
                  { label: "Reset All Filters", action: resetAllFilters },
                ].map((item) => (
                  <Pressable
                    key={item.label}
                    onPress={item.action}
                    style={({ hovered }) => [
                      styles.footerLinkWrap,
                      hovered && styles.footerLinkHover,
                    ]}
                  >
                    <Text style={styles.footerLink}>{item.label}</Text>
                  </Pressable>
                ))}
              </View>

              {/* Column 3: Support */}
              <View style={styles.footerCol}>
                <Text style={styles.footerColTitle}>Support & Contact</Text>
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
                    <Text style={styles.footerLink}>{item.label}</Text>
                  </Pressable>
                ))}
                <Text style={[styles.footerInfoText, { marginTop: 6 }]}>
                  📧 tolethub.verify@gmail.com
                </Text>
                <Text style={styles.footerInfoText}>
                  🕒 24/7 Booking Assistance
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.footerBottom,
                (isDesktop || isTablet) && styles.footerBottomRow,
              ]}
            >
              <Text style={styles.copyright}>
                © 2026 ToLetHub Stays. All rights reserved.
              </Text>
              <View style={styles.legalLinks}>
                <Pressable onPress={() => onOpenSupport?.("legal")}>
                  <Text style={styles.legalLinkText}>Privacy Policy</Text>
                </Pressable>
                <Pressable onPress={() => onOpenSupport?.("legal")}>
                  <Text style={styles.legalLinkText}>Guest Guidelines</Text>
                </Pressable>
                <Pressable onPress={() => onOpenSupport?.("legal")}>
                  <Text style={styles.legalLinkText}>Terms of Service</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* CITY PICKER MODAL */}
      <Modal
        visible={cityModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCityModalVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setCityModalVisible(false)}
        >
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Choose Destination</Text>
              <Pressable
                onPress={() => setCityModalVisible(false)}
                style={styles.modalCloseBtn}
              >
                <Text style={styles.modalCloseText}>✕</Text>
              </Pressable>
            </View>

            <TextInput
              style={styles.modalSearch}
              placeholder="Search city or state..."
              placeholderTextColor="#94A3B8"
              value={citySearch}
              onChangeText={setCitySearch}
            />

            <ScrollView style={{ maxHeight: 340 }}>
              {filteredCities.map((item) => {
                const active = selectedCity === item.city;
                return (
                  <Pressable
                    key={item.city}
                    onPress={() => {
                      setSelectedCity(item.city);
                      setCitySearch("");
                      setCityModalVisible(false);
                    }}
                    style={[styles.cityRow, active && styles.cityRowActive]}
                  >
                    <View>
                      <Text
                        style={[
                          styles.cityRowText,
                          active && { color: "#1D4ED8" },
                        ]}
                      >
                        {item.city === "All India" ? "🇮🇳 " : "📍 "}
                        {item.city}
                      </Text>
                      <Text style={styles.cityRowState}>{item.state}</Text>
                    </View>
                    {active && (
                      <Text style={{ color: "#1D4ED8", fontWeight: "900" }}>
                        ✓
                      </Text>
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F1F5F9" },
  maxContainer: { width: "100%", maxWidth: 1180, alignSelf: "center" },

  // HERO HEADER
  heroWrap: {
    backgroundColor: "#0F172A",
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 22,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  topNavRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  topNavRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  postStayBtn: {
    backgroundColor: "#1D4ED8",
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 9,
  },
  postStayText: { color: "#FFFFFF", fontWeight: "800", fontSize: 12 },
  navPillBtn: {
    backgroundColor: "rgba(255,255,255,0.12)",
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 9,
  },
  navPillText: { color: "#FFFFFF", fontWeight: "700", fontSize: 12 },
  modeBadge: {
    backgroundColor: "rgba(37,99,235,0.28)",
    borderWidth: 1,
    borderColor: "rgba(147,197,253,0.45)",
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 20,
  },
  modeBadgeText: { color: "#BFDBFE", fontSize: 11, fontWeight: "800" },

  heroCopy: { marginTop: 18, marginBottom: 16 },
  heroKicker: {
    color: "#60A5FA",
    fontSize: 10.5,
    fontWeight: "900",
    letterSpacing: 1.4,
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "900",
    lineHeight: 30,
    marginTop: 5,
  },
  heroSub: {
    color: "#CBD5E1",
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
    maxWidth: 660,
  },

  searchBarCard: {
    flexDirection: "row",
    gap: 10,
    backgroundColor: "#FFFFFF",
    padding: 8,
    borderRadius: 16,
  },
  searchInputWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 11,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  searchIcon: { fontSize: 16, color: "#1D4ED8", fontWeight: "900" },
  searchInput: {
    flex: 1,
    paddingHorizontal: 9,
    paddingVertical: 10,
    fontSize: 13,
    color: "#0F172A",
  },
  clearX: { color: "#64748B", fontWeight: "900", paddingHorizontal: 4 },
  citySelectBtn: {
    minWidth: 170,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 11,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  citySelectText: { fontSize: 13, fontWeight: "800", color: "#0F172A" },
  chevron: { color: "#64748B", fontWeight: "900", marginLeft: 8 },

  statsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 14,
  },
  statChip: {
    backgroundColor: "rgba(255,255,255,0.08)",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statVal: { color: "#FFFFFF", fontSize: 12.5, fontWeight: "900" },
  statLabel: { color: "#94A3B8", fontSize: 11, fontWeight: "600" },

  scrollBody: { paddingHorizontal: 18, paddingTop: 18 },

  // CATEGORY CARDS
  categoryScroll: { gap: 10, paddingBottom: 4 },
  catCard: {
    width: 122,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 12,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
  },
  catCardActive: {
    backgroundColor: "#1D4ED8",
    borderColor: "#1D4ED8",
  },
  catIcon: { fontSize: 20, marginBottom: 5 },
  catLabel: { fontSize: 12.5, fontWeight: "900", color: "#0F172A" },
  catLabelActive: { color: "#FFFFFF" },
  catDesc: { fontSize: 10.5, color: "#64748B", marginTop: 2 },

  // CONTROLS CARD
  controlsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginTop: 14,
  },
  amenityFilterRow: { gap: 8 },
  amFilterChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  amFilterChipActive: { backgroundColor: "#0F172A", borderColor: "#0F172A" },
  amFilterText: { fontSize: 11.5, fontWeight: "700", color: "#334155" },
  amFilterTextActive: { color: "#FFFFFF" },
  sortDivider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginVertical: 10,
  },
  sortRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  sortLabel: {
    fontSize: 11.5,
    fontWeight: "800",
    color: "#64748B",
    marginRight: 2,
  },
  sortChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: "#F1F5F9",
  },
  sortChipActive: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#2563EB",
  },
  sortChipText: { fontSize: 11.5, fontWeight: "700", color: "#475569" },
  sortChipTextActive: { color: "#1D4ED8", fontWeight: "800" },

  // FEATURED STRIP
  sectionWrap: { marginTop: 22 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 12,
  },
  sectionKicker: {
    fontSize: 10,
    fontWeight: "900",
    color: "#2563EB",
    letterSpacing: 1.4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0F172A",
    marginTop: 2,
  },
  featuredScroll: { gap: 14, paddingBottom: 4 },
  featuredCard: {
    width: 250,
    height: 170,
    borderRadius: 16,
    overflow: "hidden",
    position: "relative",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    backgroundColor: "#0F172A",
  },
  featuredImg: { width: "100%", height: "100%" },
  featuredOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    padding: 12,
    backgroundColor: "rgba(15, 23, 42, 0.72)",
  },
  featRatingBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#F59E0B",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 4,
  },
  featRatingText: { color: "#FFFFFF", fontSize: 10, fontWeight: "900" },
  featName: { color: "#FFFFFF", fontSize: 14.5, fontWeight: "900" },
  featMeta: {
    color: "#E2E8F0",
    fontSize: 11.5,
    fontWeight: "600",
    marginTop: 2,
  },

  // RESULTS HEADER
  resultsBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 22,
    marginBottom: 14,
  },
  resultsTitle: { fontSize: 19, fontWeight: "900", color: "#0F172A" },
  resultsSub: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
    fontWeight: "600",
  },
  resetBtn: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  resetBtnText: { color: "#B91C1C", fontSize: 12, fontWeight: "800" },

  // GRID & CARDS
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
  },
  cardHover: {
    borderColor: "#2563EB",
    transform: [{ translateY: -3 }],
    elevation: 4,
  },
  imgWrap: { position: "relative" },
  cardImg: { width: "100%", height: 195 },
  imgTopRow: {
    position: "absolute",
    top: 10,
    left: 10,
    right: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  catBadge: {
    backgroundColor: "rgba(15, 23, 42, 0.85)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  catBadgeText: { color: "#FFFFFF", fontSize: 10.5, fontWeight: "800" },
  heartBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.95)",
    alignItems: "center",
    justifyContent: "center",
  },
  heartIcon: { fontSize: 16 },
  imgBottomRow: {
    position: "absolute",
    bottom: 10,
    left: 10,
    right: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  ratingBadge: {
    backgroundColor: "#F59E0B",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 7,
  },
  ratingText: { color: "#FFFFFF", fontSize: 11, fontWeight: "900" },
  verifiedBadge: {
    backgroundColor: "rgba(5, 150, 105, 0.92)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 7,
  },
  verifiedText: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },

  cardBody: { padding: 15 },
  hotelName: { fontSize: 16.5, fontWeight: "900", color: "#0F172A" },
  hotelLoc: { fontSize: 12.5, color: "#64748B", marginTop: 3 },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
    backgroundColor: "#F8FAFC",
    borderRadius: 8,
  },
  metaText: { fontSize: 10.5, fontWeight: "700", color: "#475569" },
  metaRoomText: { fontSize: 10.5, fontWeight: "800", color: "#1D4ED8" },

  amenityRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 10,
  },
  amenityPill: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  amenityPillText: { fontSize: 10.5, fontWeight: "700", color: "#475569" },
  hostLine: {
    fontSize: 11.5,
    color: "#64748B",
    fontWeight: "600",
    marginTop: 10,
  },

  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  priceText: { fontSize: 18, fontWeight: "900", color: "#1D4ED8" },
  perNight: { fontSize: 11, color: "#64748B", fontWeight: "600" },
  taxNote: { fontSize: 10, color: "#10B981", fontWeight: "700", marginTop: 1 },
  bookBtn: {
    backgroundColor: "#1D4ED8",
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 9,
  },
  bookBtnText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },

  // EMPTY STATE
  emptyBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 36,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  emptyIcon: { fontSize: 38, marginBottom: 8 },
  emptyTitle: { fontSize: 16, fontWeight: "900", color: "#0F172A" },
  emptySub: {
    fontSize: 12.5,
    color: "#64748B",
    marginTop: 4,
    textAlign: "center",
  },
  emptyResetBtn: {
    marginTop: 14,
    backgroundColor: "#1D4ED8",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  emptyResetText: { color: "#FFFFFF", fontSize: 12.5, fontWeight: "800" },

  // TRUST STRIP
  trustWrap: {
    marginTop: 28,
    marginBottom: 8,
  },
  trustGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  trustCard: {
    flex: 1,
    minWidth: 150,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
  },
  trustIcon: { fontSize: 22, marginBottom: 4 },
  trustTitle: { fontSize: 13, fontWeight: "900", color: "#0F172A" },
  trustSub: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
    textAlign: "center",
  },

  // FOOTER
  footer: {
    backgroundColor: "#0F172A",
    marginTop: 24,
    marginHorizontal: -18,
    paddingHorizontal: 22,
    paddingTop: 28,
    paddingBottom: 26,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
  },
  footerBrand: {
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#1E293B",
  },
  logo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logoIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#1E293B",
    alignItems: "center",
    justifyContent: "center",
  },
  logoTitle: { color: "#FFFFFF", fontSize: 17, fontWeight: "900" },
  logoSub: { color: "#94A3B8", fontSize: 10, fontWeight: "600" },
  footerBrandDesc: {
    color: "#94A3B8",
    fontSize: 12.5,
    lineHeight: 19,
    marginTop: 10,
    maxWidth: 480,
  },
  footerColumns: { marginTop: 18, gap: 18 },
  footerColumnsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 24,
  },
  footerCol: { flex: 1, minWidth: 160 },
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
    alignSelf: "flex-start",
  },
  footerLinkHover: {
    backgroundColor: "rgba(37, 99, 235, 0.2)",
  },
  footerLink: { color: "#94A3B8", fontSize: 12.5, fontWeight: "600" },
  footerInfoText: {
    color: "#94A3B8",
    fontSize: 12.5,
    lineHeight: 20,
    marginBottom: 4,
  },
  footerBottom: {
    marginTop: 22,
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
    backgroundColor: "rgba(15, 23, 42, 0.72)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 18,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  modalTitle: { fontSize: 18, fontWeight: "900", color: "#0F172A" },
  modalCloseBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  modalCloseText: { color: "#475569", fontWeight: "900", fontSize: 12 },
  modalSearch: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: "#0F172A",
    marginBottom: 10,
  },
  cityRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  cityRowActive: { backgroundColor: "#EFF6FF" },
  cityRowText: { fontSize: 14, fontWeight: "800", color: "#0F172A" },
  cityRowState: { fontSize: 11, color: "#64748B", marginTop: 2 },
});