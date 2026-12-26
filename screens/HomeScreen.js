import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
  TextInput,
  Image,
  Pressable,
  Modal,
  Alert,
  Platform,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Location from "expo-location";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800";

const categories = [
  { name: "All", icon: "⌂", sub: "Every listing" },
  { name: "Family", icon: "🏡", sub: "Homes & Flats" },
  { name: "Bachelor", icon: "🎓", sub: "Bachelor stays" },
  { name: "Couples Friendly", icon: "💑", sub: "Couples welcome" },
  { name: "PG", icon: "🛏️", sub: "Rooms & PG" },
  { name: "Apartments", icon: "🏢", sub: "Society flats" },
  { name: "Independent", icon: "🏘️", sub: "Independent" },
];

const CITIES_DATA = [
  {
    city: "All India",
    state: "Pan-India",
    localities: ["Hyderabad", "Bengaluru", "Mumbai", "Delhi", "Pune", "Shillong"],
  },
  {
    city: "Hyderabad",
    state: "Telangana",
    localities: ["Madhapur", "Kukatpally", "Dilsukhnagar", "LB Nagar", "Jubilee Hills"],
  },
  {
    city: "Bengaluru",
    state: "Karnataka",
    localities: ["Koramangala", "Indiranagar", "Whitefield", "HSR Layout", "BTM Layout"],
  },
  {
    city: "Mumbai",
    state: "Maharashtra",
    localities: ["Andheri", "Bandra", "Powai", "Thane", "Malad"],
  },
  {
    city: "Delhi NCR",
    state: "Delhi / Haryana / UP",
    localities: ["Saket", "Gurgaon", "Noida", "Hauz Khas", "Dwarka"],
  },
  {
    city: "Pune",
    state: "Maharashtra",
    localities: ["Hinjewadi", "Kothrud", "Viman Nagar", "Baner", "Wakad"],
  },
  {
    city: "Chennai",
    state: "Tamil Nadu",
    localities: ["Adyar", "Velachery", "Anna Nagar", "OMR", "T Nagar"],
  },
  {
    city: "Kolkata",
    state: "West Bengal",
    localities: ["Salt Lake", "New Town", "Ballygunge", "Park Street", "Garia"],
  },
  {
    city: "Jaipur",
    state: "Rajasthan",
    localities: ["Malviya Nagar", "Vaishali Nagar", "Mansarovar", "C Scheme"],
  },
  {
    city: "Kochi",
    state: "Kerala",
    localities: ["Kakkanad", "Edappally", "Aluva", "Fort Kochi"],
  },
  {
    city: "Ahmedabad",
    state: "Gujarat",
    localities: ["Navrangpura", "SG Highway", "Satellite", "Bopal"],
  },
  {
    city: "Guwahati",
    state: "Assam",
    localities: ["Dispur", "Beltola", "GS Road", "Zoo Road", "Paltan Bazar"],
  },
  {
    city: "Shillong",
    state: "Meghalaya",
    localities: ["Laitumkhrah", "Police Bazar", "Rynjah", "Nongthymmai", "Laban"],
  },
  {
    city: "Lucknow",
    state: "Uttar Pradesh",
    localities: ["Gomti Nagar", "Hazratganj", "Indira Nagar", "Aliganj"],
  },
  {
    city: "Indore",
    state: "Madhya Pradesh",
    localities: ["Vijay Nagar", "Palasia", "Bhawarkuan", "Rau"],
  },
  {
    city: "Bhubaneswar",
    state: "Odisha",
    localities: ["Patia", "Chandrasekharpur", "Saheed Nagar", "Khandagiri"],
  },
  {
    city: "Chandigarh",
    state: "Punjab / Haryana",
    localities: ["Sector 17", "Sector 22", "Sector 35", "Mohali", "Panchkula"],
  },
  {
    city: "Goa",
    state: "Goa",
    localities: ["Panaji", "Margao", "Calangute", "Vasco", "Mapusa"],
  },
  {
    city: "Patna",
    state: "Bihar",
    localities: ["Boring Road", "Kankarbagh", "Bailey Road", "Fraser Road"],
  },
  {
    city: "Visakhapatnam",
    state: "Andhra Pradesh",
    localities: ["MVP Colony", "Madhurawada", "Gajuwaka", "Seethammadhara"],
  },
  {
    city: "Dehradun",
    state: "Uttarakhand",
    localities: ["Rajpur Road", "Clement Town", "Prem Nagar", "Ballupur"],
  },
];

const budgetFilters = [
  "Any Budget",
  "Under ₹8k",
  "₹8k - ₹15k",
  "₹15k - ₹25k",
  "₹25k+",
];
const furnishingFilters = [
  "Any Furnishing",
  "Fully Furnished",
  "Semi-Furnished",
  "Unfurnished",
];
const parkingFilters = ["Any Parking", "Bike Only", "Car Only", "Bike & Car"];

export default function HomeScreen({
  user,
  properties,
  favorites,
  onToggleFavorite,
  onSelectProperty,
  onOpenHotels,
  onOpenPostProperty,
  onOpenProfile,
  onOpenSupport,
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

  const cardWidth = isDesktop ? "32%" : isTablet ? "48.8%" : "100%";

  const scrollViewRef = useRef(null);
  const [selectedCityObj, setSelectedCityObj] = useState(CITIES_DATA[0]);
  const [cityModalVisible, setCityModalVisible] = useState(false);
  const [cityQuery, setCityQuery] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedBudget, setSelectedBudget] = useState("Any Budget");
  const [selectedFurnishing, setSelectedFurnishing] = useState("Any Furnishing");
  const [selectedParking, setSelectedParking] = useState("Any Parking");
  const [ownerOnly, setOwnerOnly] = useState(false);
  const [activeTab, setActiveTab] = useState("Home");
  const [locating, setLocating] = useState(false);
  const [locationNotice, setLocationNotice] = useState("");

  const filteredCities = CITIES_DATA.filter(
    (c) =>
      c.city.toLowerCase().includes(cityQuery.toLowerCase()) ||
      c.state.toLowerCase().includes(cityQuery.toLowerCase())
  );

  const filteredProperties = properties.filter((item) => {
    const locStr = (item.location || "").toLowerCase();
    const titleStr = (item.title || "").toLowerCase();
    const itemFurnishing = item.furnishing || "Semi-Furnished";
    const itemParking = item.parking || "Bike & Car";
    const isDirectOwner = (item.listedBy || "Owner") === "Owner";

    const matchesCity =
      selectedCityObj.city === "All India" ||
      locStr.includes(selectedCityObj.city.toLowerCase()) ||
      (selectedCityObj.city === "Delhi NCR" &&
        (locStr.includes("delhi") ||
          locStr.includes("gurgaon") ||
          locStr.includes("noida")));

    const matchesSearch =
      titleStr.includes(search.toLowerCase()) ||
      locStr.includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" || item.type === selectedCategory;

    const matchesFurnishing =
      selectedFurnishing === "Any Furnishing" ||
      itemFurnishing === selectedFurnishing;

    const matchesParking =
      selectedParking === "Any Parking" || itemParking === selectedParking;

    const matchesOwner = !ownerOnly || isDirectOwner;

    const numericPrice = Number(item.price) || 0;
    let matchesBudget = true;
    if (selectedBudget === "Under ₹8k") matchesBudget = numericPrice < 8000;
    if (selectedBudget === "₹8k - ₹15k")
      matchesBudget = numericPrice >= 8000 && numericPrice <= 15000;
    if (selectedBudget === "₹15k - ₹25k")
      matchesBudget = numericPrice > 15000 && numericPrice <= 25000;
    if (selectedBudget === "₹25k+") matchesBudget = numericPrice > 25000;

    if (activeTab === "Saved") {
      return favorites.includes(item.id) && matchesSearch;
    }

    return (
      matchesCity &&
      matchesSearch &&
      matchesCategory &&
      matchesBudget &&
      matchesFurnishing &&
      matchesParking &&
      matchesOwner
    );
  });

  const handleSelectCity = (cityObj) => {
    setSelectedCityObj(cityObj);
    setSearch("");
    setCityQuery("");
    setLocationNotice("");
    setCityModalVisible(false);
  };

  const handleUseCurrentLocation = async () => {
    setLocating(true);
    setLocationNotice("");

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setLocationNotice(
          "Location permission denied. Please allow access or select a city manually."
        );
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const { latitude, longitude } = position.coords;

      let detectedCity = "";
      let detectedState = "";

      if (Platform.OS === "web") {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
        );
        const data = await res.json();
        detectedCity =
          data?.address?.city ||
          data?.address?.town ||
          data?.address?.state_district ||
          data?.address?.county ||
          "";
        detectedState = data?.address?.state || "";
      } else {
        const places = await Location.reverseGeocodeAsync({
          latitude,
          longitude,
        });
        if (places && places.length > 0) {
          detectedCity =
            places[0].city || places[0].subregion || places[0].district || "";
          detectedState = places[0].region || "";
        }
      }

      if (!detectedCity) {
        setLocationNotice(
          "Could not detect your city automatically. Please select it manually."
        );
        return;
      }

      const match = CITIES_DATA.find(
        (c) =>
          c.city.toLowerCase() === detectedCity.toLowerCase() ||
          detectedCity.toLowerCase().includes(c.city.toLowerCase()) ||
          c.city.toLowerCase().includes(detectedCity.toLowerCase())
      );

      if (match) {
        setSelectedCityObj(match);
        setSearch("");
        setLocationNotice(`Showing homes in ${match.city}`);
      } else {
        setSelectedCityObj(CITIES_DATA[0]); // All India fallback
        setSearch(detectedCity);
        setLocationNotice(
          `Detected ${detectedCity}${detectedState ? `, ${detectedState}` : ""} — searching nearby`
        );
      }

      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
    } catch (_) {
      setLocationNotice(
        "Unable to fetch location right now. Check GPS/browser permissions and try again."
      );
    } finally {
      setLocating(false);
    }
  };

  const resetAllFilters = () => {
    handleSelectCity(CITIES_DATA[0]);
    setSelectedCategory("All");
    setSelectedBudget("Any Budget");
    setSelectedFurnishing("Any Furnishing");
    setSelectedParking("Any Parking");
    setOwnerOnly(false);
  };

  const scrollToTop = () => {
    setActiveTab("Home");
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#0F172A" barStyle="light-content" />

      {/* TOP HEADER */}
      <View style={styles.topHeader}>
        <View style={[contentContainer, { paddingHorizontal: isMobile ? 2 : 12 }]}>
          <View style={styles.headerRow}>
            <Pressable onPress={() => setCityModalVisible(true)}>
              <Text style={styles.locationKicker}>
                ⌖ {selectedCityObj.city.toUpperCase()}
                {selectedCityObj.city !== "All India"
                  ? `, ${selectedCityObj.state.toUpperCase()}`
                  : ""}{" "}
                ⌄
              </Text>
              <Text style={styles.greeting}>
                Hi, {user?.name || "Explorer"} 👋
              </Text>
            </Pressable>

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
              placeholder={
                selectedCityObj.city === "All India"
                  ? "Search city, locality, or landmark..."
                  : `Search area or landmark in ${selectedCityObj.city}...`
              }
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

          {/* RENTALS / HOTELS SWITCHER */}
          <View style={styles.modeSwitchRow}>
            <Pressable style={[styles.modePill, styles.modePillActive]}>
              <Text style={[styles.modePillText, styles.modePillTextActive]}>
                🏠 Rentals & PGs
              </Text>
            </Pressable>
            <Pressable
              onPress={() => onOpenHotels?.()}
              style={({ hovered }) => [
                styles.modePill,
                hovered && { backgroundColor: "rgba(255,255,255,0.22)" },
              ]}
            >
              <Text style={styles.modePillText}>🏨 Hotels & Stays →</Text>
            </Pressable>
          </View>
        </View>
      </View>

      <ScrollView ref={scrollViewRef} showsVerticalScrollIndicator={false}>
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
                    <Text style={styles.sectionTitle}>
                      {selectedCityObj.city === "All India"
                        ? "Top Cities in India"
                        : `Top ${selectedCityObj.city} Areas`}
                    </Text>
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
                  {selectedCityObj.localities.map((loc) => {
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

              {/* OWNER ONLY + BUDGET FILTER PILLS */}
              <View style={styles.budgetRow}>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingHorizontal: isMobile ? 16 : 24 }}
                >
                  <Pressable
                    onPress={() => setOwnerOnly(!ownerOnly)}
                    style={({ hovered }) => [
                      styles.ownerTogglePill,
                      ownerOnly && styles.ownerTogglePillActive,
                      !ownerOnly && hovered && { borderColor: "#10B981" },
                    ]}
                  >
                    <Text
                      style={[
                        styles.ownerToggleText,
                        ownerOnly && { color: "#FFFFFF" },
                      ]}
                    >
                      {ownerOnly ? "✓ Owner Only" : "🔑 Owner Only"}
                    </Text>
                  </Pressable>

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

              {/* FURNISHING & PARKING FILTER PILLS */}
              <View style={{ marginTop: 10 }}>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingHorizontal: isMobile ? 16 : 24 }}
                >
                  {furnishingFilters.map((furn) => {
                    const active = selectedFurnishing === furn;
                    return (
                      <Pressable
                        key={furn}
                        onPress={() => setSelectedFurnishing(furn)}
                        style={({ hovered }) => [
                          styles.furnPill,
                          active && styles.furnPillActive,
                          !active && hovered && { borderColor: "#1D4ED8" },
                        ]}
                      >
                        <Text
                          style={[
                            styles.furnText,
                            active && styles.furnTextActive,
                          ]}
                        >
                          🪑 {furn}
                        </Text>
                      </Pressable>
                    );
                  })}

                  {parkingFilters.map((park) => {
                    const active = selectedParking === park;
                    return (
                      <Pressable
                        key={park}
                        onPress={() => setSelectedParking(park)}
                        style={({ hovered }) => [
                          styles.furnPill,
                          active && styles.furnPillActive,
                          !active && hovered && { borderColor: "#1D4ED8" },
                        ]}
                      >
                        <Text
                          style={[
                            styles.furnText,
                            active && styles.furnTextActive,
                          ]}
                        >
                          🅿️ {park}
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
                <Text style={styles.emptyTitle}>
                  No properties matched
                  {selectedCityObj.city !== "All India"
                    ? ` in ${selectedCityObj.city}`
                    : ""}
                </Text>
                <Text style={styles.emptySub}>
                  {activeTab === "Saved"
                    ? "Tap ♡ on any property card to save it here."
                    : "Try switching city to All India or resetting your filters."}
                </Text>
                {activeTab !== "Saved" && (
                  <Pressable onPress={resetAllFilters} style={styles.showAllBtn}>
                    <Text style={styles.showAllBtnText}>Reset All Filters</Text>
                  </Pressable>
                )}
              </View>
            ) : (
              <View
                style={[
                  styles.cardsGrid,
                  !isMobile && styles.cardsGridMulti,
                ]}
              >
                {filteredProperties.map((item, index) => {
                  const isSaved = favorites.includes(item.id);
                  const displayImage =
                    item.image && item.image.trim().length > 0
                      ? item.image
                      : FALLBACK_IMAGE;
                  const displayPrice =
                    item.priceLabel && item.priceLabel.trim().length > 0
                      ? item.priceLabel
                      : item.price
                      ? `₹${Number(item.price).toLocaleString("en-IN")}`
                      : "On Request";
                  const displayType =
                    item.type && item.type.trim().length > 0
                      ? item.type
                      : "Rental";
                  const displayBeds =
                    item.bedrooms && String(item.bedrooms).trim() !== "0"
                      ? item.bedrooms
                      : "1 Bed";
                  const displayBaths =
                    item.bathrooms && String(item.bathrooms).trim().length > 0
                      ? item.bathrooms
                      : "1 Bath";
                  const displayArea =
                    item.area && String(item.area).trim().length > 0
                      ? item.area
                      : "Standard";
                  const displayFurnishing = item.furnishing || "Semi-Furnished";

                  const normalizedItem = {
                    ...item,
                    image: displayImage,
                    priceLabel: displayPrice,
                    type: displayType,
                    bedrooms: displayBeds,
                    bathrooms: displayBaths,
                    area: displayArea,
                    furnishing: displayFurnishing,
                  };

                  return (
                    <React.Fragment key={item.id}>
                      <Pressable
                        onPress={() => onSelectProperty(normalizedItem)}
                        style={({ hovered, pressed }) => [
                          styles.card,
                          { width: cardWidth },
                          hovered && styles.cardHover,
                          pressed && { transform: [{ scale: 0.99 }] },
                        ]}
                      >
                        <View>
                          <Image
                            source={{ uri: displayImage }}
                            style={styles.cardImage}
                          />
                          <View style={styles.badgeLeft}>
                            <Text style={styles.badgeLeftText}>
                              {displayType}
                            </Text>
                          </View>
                          <View style={styles.photoBadge}>
                            <Text style={styles.photoBadgeText}>
                              {(item.listedBy || "Owner") === "Owner"
                                ? "✓ Direct Owner"
                                : "Broker"}
                            </Text>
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
                          <View>
                            <View style={styles.titlePriceRow}>
                              <Text style={styles.cardTitle} numberOfLines={1}>
                                {item.title || "Rental Property"}
                              </Text>
                              <Text style={styles.cardPrice}>
                                {displayPrice}
                                {displayPrice !== "On Request" && (
                                  <Text style={styles.perMo}> / month</Text>
                                )}
                              </Text>
                            </View>

                            <Text style={styles.cardLocation} numberOfLines={1}>
                              ⌖ {item.location || "India"}
                            </Text>

                            <View style={styles.specsRow}>
                              <View style={styles.specPill}>
                                <Text style={styles.specText}>🛏️ {displayBeds}</Text>
                              </View>
                              <View style={styles.specPill}>
                                <Text style={styles.specText}>🚿 {displayBaths}</Text>
                              </View>
                              <View style={styles.specPill}>
                                <Text style={styles.specText}>📐 {displayArea}</Text>
                              </View>
                              <View style={styles.furnSpecPill}>
                                <Text style={styles.furnSpecText}>
                                  🪑 {displayFurnishing}
                                </Text>
                              </View>
                            </View>
                          </View>

                          <Pressable
                            onPress={() => onSelectProperty(normalizedItem)}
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

                      {/* NATIVE SPONSORED AD SLOT (EVERY 6 LISTINGS) */}
                      {(index + 1) % 6 === 0 && (
                        <View
                          style={[
                            styles.sponsoredCard,
                            { width: cardWidth },
                          ]}
                        >
                          <View style={styles.sponsoredBadge}>
                            <Text style={styles.sponsoredBadgeText}>
                              SPONSORED
                            </Text>
                          </View>
                          <Text style={styles.sponsoredIcon}>📢</Text>
                          <Text style={styles.sponsoredTitle}>
                            Advertise Your Business Here
                          </Text>
                          <Text style={styles.sponsoredSub}>
                            Reach local tenants & families — Packers & Movers,
                            Wi-Fi, Furniture Rentals & more.
                          </Text>
                          <Pressable
                            onPress={() => onOpenSupport?.("contact")}
                            style={styles.sponsoredBtn}
                          >
                            <Text style={styles.sponsoredBtnText}>
                              Partner With ToLetHub →
                            </Text>
                          </Pressable>
                        </View>
                      )}
                    </React.Fragment>
                  );
                })}
              </View>
            )}
          </View>

          {/* NEARBY PROPERTIES SECTION */}
          <View style={{ paddingHorizontal: isMobile ? 16 : 24 }}>
            <View style={[styles.nearby, isDesktop && styles.nearbyDesktop]}>
              <View style={[isDesktop && { flex: 1 }]}>
                <Text style={styles.kicker}>NEARBY PROPERTIES</Text>
                <Text style={styles.nearbyTitle}>
                  Find a Home <Text style={{ color: "#2563EB" }}>Near You</Text>
                </Text>
                <Text style={styles.nearbyDesc}>
                  Use your current location or choose any city across India to
                  discover available rental properties around you.
                </Text>

                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
                  <Pressable
                    onPress={handleUseCurrentLocation}
                    disabled={locating}
                    style={({ hovered, pressed }) => [
                      styles.ctaBtn,
                      { alignSelf: "flex-start" },
                      hovered && { backgroundColor: "#1D4ED8" },
                      pressed && { transform: [{ scale: 0.98 }] },
                      locating && { opacity: 0.75 },
                    ]}
                  >
                    {locating ? (
                      <ActivityIndicator color="#FFFFFF" size="small" />
                    ) : (
                      <Text style={styles.ctaBtnText}>
                        🎯 Use My Current Location
                      </Text>
                    )}
                  </Pressable>

                  <Pressable
                    onPress={() => setCityModalVisible(true)}
                    style={({ hovered }) => [
                      styles.selectCityOutlineBtn,
                      hovered && { backgroundColor: "#DBEAFE" },
                    ]}
                  >
                    <Text style={styles.selectCityOutlineText}>
                      Select City Manually
                    </Text>
                  </Pressable>
                </View>

                {locationNotice ? (
                  <Text style={styles.locationNoticeText}>{locationNotice}</Text>
                ) : null}
              </View>

              <Pressable
                onPress={handleUseCurrentLocation}
                style={[
                  styles.mapPlaceholder,
                  isDesktop && { flex: 0.8, marginTop: 0 },
                ]}
              >
                <Text style={{ fontSize: 28 }}>📍</Text>
                <Text style={styles.mapTitle}>Properties Near You</Text>
                <Text style={styles.mapSub}>Tap to detect your city</Text>
              </Pressable>
            </View>
          </View>

          {/* HAVE A PROPERTY TO RENT CTA */}
          <View style={{ paddingHorizontal: isMobile ? 16 : 24 }}>
            <View style={styles.cta}>
              <Text style={styles.ctaTitle}>Have a Property to Rent?</Text>
              <Text style={styles.ctaDesc}>
                List your property on ToLetHub and reach potential tenants
                across India easily.
              </Text>

              <Pressable
                onPress={onOpenPostProperty}
                style={({ hovered, pressed }) => [
                  styles.ctaBtn,
                  hovered && { backgroundColor: "#1D4ED8" },
                  pressed && { transform: [{ scale: 0.98 }] },
                ]}
              >
                <Text style={styles.ctaBtnText}>List Your Property →</Text>
              </Pressable>
            </View>
          </View>

          <View style={{ height: 24 }} />
        </View>

        {/* FULL FOOTER */}
        <View style={styles.footer}>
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
                Making it easier for bachelors, students, and families across
                India to find rental properties without the hassle of searching
                street-by-street.
              </Text>
            </View>

            <View
              style={[
                styles.footerColumns,
                !isMobile && styles.footerColumnsRow,
              ]}
            >
              <View style={[styles.footerCol, !isMobile && { flex: 1 }]}>
                <Text style={styles.footerColTitle}>For Tenants</Text>
                {[
                  { label: "Find Properties", action: scrollToTop },
                  {
                    label: "Hotels & Short Stays",
                    action: () => onOpenHotels?.(),
                  },
                  {
                    label: "Search Nearby",
                    action: handleUseCurrentLocation,
                  },
                  {
                    label: "Favorites",
                    action: () => {
                      setActiveTab("Saved");
                      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
                    },
                  },
                  { label: "My Profile", action: onOpenProfile },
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
                  { label: "List Property", action: onOpenPostProperty },
                  { label: "My Listings", action: onOpenProfile },
                  { label: "Owner Dashboard", action: onOpenProfile },
                  {
                    label: "Premium Listings",
                    action: () =>
                      Alert.alert(
                        "Coming Soon",
                        "Featured listing boosts are coming soon on ToLetHub."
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
                <Pressable onPress={() => onOpenSupport?.("legal")}>
                  <Text style={styles.legalLinkText}>Privacy Policy</Text>
                </Pressable>
                <Pressable onPress={() => onOpenSupport?.("legal")}>
                  <Text style={styles.legalLinkText}>Terms & Conditions</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* BOTTOM NAVIGATION BAR */}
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

          <Pressable
            style={styles.navTab}
            onPress={() => onOpenHotels?.()}
          >
            <Text style={styles.navIcon}>🏨</Text>
            <Text style={styles.navLabel}>Hotels</Text>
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

      {/* PAN-INDIA CITY & STATE SELECTOR MODAL */}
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
              <Text style={styles.modalTitle}>Select State or City</Text>
              <Pressable
                onPress={() => setCityModalVisible(false)}
                style={styles.modalCloseBtn}
              >
                <Text style={styles.modalCloseText}>✕</Text>
              </Pressable>
            </View>

            <TextInput
              style={styles.modalSearch}
              placeholder="Search any city or state..."
              placeholderTextColor="#94A3B8"
              value={cityQuery}
              onChangeText={setCityQuery}
            />

            <ScrollView style={{ maxHeight: 340 }}>
              {filteredCities.map((item) => {
                const isSelected = selectedCityObj.city === item.city;
                return (
                  <Pressable
                    key={item.city}
                    onPress={() => handleSelectCity(item)}
                    style={({ hovered }) => [
                      styles.cityRow,
                      isSelected && styles.cityRowActive,
                      !isSelected && hovered && { backgroundColor: "#F1F5F9" },
                    ]}
                  >
                    <View>
                      <Text
                        style={[
                          styles.cityRowTitle,
                          isSelected && { color: "#1D4ED8" },
                        ]}
                      >
                        {item.city === "All India" ? "🇮🇳 " : "📍 "}
                        {item.city}
                      </Text>
                      <Text style={styles.cityRowState}>{item.state}</Text>
                    </View>
                    {isSelected && (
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
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  topHeader: {
    backgroundColor: "#0F172A",
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 16,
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
    fontSize: 10.5,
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

  modeSwitchRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },
  modePill: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  modePillActive: {
    backgroundColor: "#2563EB",
  },
  modePillText: {
    color: "#E2E8F0",
    fontSize: 12.5,
    fontWeight: "800",
  },
  modePillTextActive: {
    color: "#FFFFFF",
  },

  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  kicker: {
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
  resetText: { fontSize: 12, fontWeight: "800", color: "#EF4444" },

  catPillCard: {
    width: 124,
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
  catName: { fontSize: 12.5, fontWeight: "900", color: "#0F172A" },
  catNameActive: { color: "#FFFFFF" },
  catSub: { fontSize: 10, color: "#64748B", marginTop: 2 },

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
  ownerTogglePill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    marginRight: 8,
  },
  ownerTogglePillActive: {
    backgroundColor: "#10B981",
    borderColor: "#10B981",
  },
  ownerToggleText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#065F46",
  },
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

  furnPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    marginRight: 8,
  },
  furnPillActive: { backgroundColor: "#0F172A", borderColor: "#0F172A" },
  furnText: { fontSize: 11, fontWeight: "700", color: "#334155" },
  furnTextActive: { color: "#FFFFFF" },

  feedSection: { paddingHorizontal: 16, marginTop: 20 },
  cardsGrid: { marginTop: 14, gap: 16 },
  cardsGridMulti: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
    alignItems: "stretch",
    gap: 18,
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
  showAllBtn: {
    marginTop: 12,
    backgroundColor: "#1D4ED8",
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 9,
  },
  showAllBtnText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    display: "flex",
    flexDirection: "column",
  },
  cardHover: {
    borderColor: "#2563EB",
    transform: [{ translateY: -3 }],
    elevation: 4,
  },
  cardImage: { width: "100%", height: 190, backgroundColor: "#E2E8F0" },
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
    backgroundColor: "rgba(16, 185, 129, 0.92)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  photoBadgeText: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },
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
  cardContent: { padding: 16, flex: 1, justifyContent: "space-between" },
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
  specsRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 12 },
  specPill: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
  },
  specText: { fontSize: 11, fontWeight: "700", color: "#334155" },
  furnSpecPill: {
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
  },
  furnSpecText: { fontSize: 11, fontWeight: "700", color: "#1D4ED8" },
  contactBtn: {
    backgroundColor: "#1D4ED8",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 14,
  },
  contactBtnHover: { backgroundColor: "#0F172A" },
  contactBtnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 13 },

  sponsoredCard: {
    backgroundColor: "#FFFBEB",
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: "#FDE68A",
    borderStyle: "dashed",
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  sponsoredBadge: {
    backgroundColor: "#F59E0B",
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 10,
  },
  sponsoredBadgeText: {
    color: "#FFFFFF",
    fontSize: 9.5,
    fontWeight: "900",
    letterSpacing: 1,
  },
  sponsoredIcon: { fontSize: 28, marginBottom: 6 },
  sponsoredTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: "#0F172A",
    textAlign: "center",
  },
  sponsoredSub: {
    fontSize: 12,
    color: "#475569",
    textAlign: "center",
    lineHeight: 18,
    marginTop: 4,
    marginBottom: 14,
  },
  sponsoredBtn: {
    backgroundColor: "#0F172A",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
  },
  sponsoredBtnText: {
    color: "#FFFFFF",
    fontSize: 11.5,
    fontWeight: "800",
  },

  nearby: {
    marginTop: 26,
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
  selectCityOutlineBtn: {
    borderWidth: 1.5,
    borderColor: "#2563EB",
    backgroundColor: "#FFFFFF",
    paddingVertical: 13,
    paddingHorizontal: 18,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  selectCityOutlineText: {
    color: "#1D4ED8",
    fontWeight: "800",
    fontSize: 12.5,
  },
  locationNoticeText: {
    marginTop: 10,
    fontSize: 12,
    fontWeight: "700",
    color: "#065F46",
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
  ctaBtnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 12.5 },

  footer: {
    backgroundColor: "#0F172A",
    marginTop: 10,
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
  logo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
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
  cityRowTitle: { fontSize: 14, fontWeight: "800", color: "#0F172A" },
  cityRowState: { fontSize: 11, color: "#64748B", marginTop: 2 },
});