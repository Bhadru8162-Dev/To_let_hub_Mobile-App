import React, { useState } from "react";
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
import * as ImagePicker from "expo-image-picker";

const CITIES_DATA = [
  { city: "Hyderabad", state: "Telangana" },
  { city: "Bengaluru", state: "Karnataka" },
  { city: "Mumbai", state: "Maharashtra" },
  { city: "Delhi NCR", state: "Delhi / Haryana / UP" },
  { city: "Pune", state: "Maharashtra" },
  { city: "Chennai", state: "Tamil Nadu" },
  { city: "Kolkata", state: "West Bengal" },
  { city: "Jaipur", state: "Rajasthan" },
  { city: "Kochi", state: "Kerala" },
  { city: "Ahmedabad", state: "Gujarat" },
  { city: "Guwahati", state: "Assam" },
  { city: "Shillong", state: "Meghalaya" },
  { city: "Lucknow", state: "Uttar Pradesh" },
  { city: "Indore", state: "Madhya Pradesh" },
  { city: "Bhubaneswar", state: "Odisha" },
  { city: "Chandigarh", state: "Punjab / Haryana" },
  { city: "Goa", state: "Goa" },
  { city: "Patna", state: "Bihar" },
  { city: "Visakhapatnam", state: "Andhra Pradesh" },
  { city: "Dehradun", state: "Uttarakhand" },
];

const propertyTypes = [
  { label: "Family", icon: "🏡" },
  { label: "Bachelor", icon: "🎓" },
  { label: "Couples Friendly", icon: "💑" },
  { label: "PG", icon: "🛏️" },
  { label: "Apartments", icon: "🏢" },
  { label: "Independent", icon: "🏘️" },
  { label: "Rooms", icon: "🚪" },
];

const furnishingOptions = ["Unfurnished", "Semi-Furnished", "Fully Furnished"];
const parkingOptions = ["None", "Bike Only", "Car Only", "Bike & Car"];

const AMENITY_OPTIONS = [
  "24/7 Water Supply",
  "Power Backup",
  "Wi-Fi Ready",
  "CCTV Security",
  "Lift / Elevator",
  "Near Metro / Bus",
  "Balcony",
  "Geyser / Hot Water",
  "Washing Machine",
  "RO Drinking Water",
];

const sampleImages = [
  {
    label: "Modern Flat",
    url: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800",
  },
  {
    label: "Cozy Room",
    url: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800",
  },
  {
    label: "Spacious House",
    url: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800",
  },
  {
    label: "Furnished PG",
    url: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800",
  },
];

export default function PostPropertyScreen({ user, onBack, onAddProperty }) {
  const { width } = useWindowDimensions();
  const isSmallMobile = width < 520;
  const isDesktop = width >= 980;

  const [listedBy, setListedBy] = useState("Owner");
  const [title, setTitle] = useState("");
  const [selectedCityObj, setSelectedCityObj] = useState(CITIES_DATA[0]);
  const [cityModalVisible, setCityModalVisible] = useState(false);
  const [cityQuery, setCityQuery] = useState("");
  const [locality, setLocality] = useState("");
  const [ownerPhone, setOwnerPhone] = useState(user?.phone || "");
  const [rent, setRent] = useState("");
  const [deposit, setDeposit] = useState("2 Months Rent");
  const [maintenance, setMaintenance] = useState("Included");
  const [availableFrom, setAvailableFrom] = useState("Immediately");
  const [selectedType, setSelectedType] = useState("Family");
  const [furnishing, setFurnishing] = useState("Semi-Furnished");
  const [parking, setParking] = useState("Bike & Car");
  const [bedrooms, setBedrooms] = useState("2 Beds");
  const [bathrooms, setBathrooms] = useState("2 Baths");
  const [area, setArea] = useState("1,100 sq.ft");
  const [selectedAmenities, setSelectedAmenities] = useState([
    "24/7 Water Supply",
    "Power Backup",
    "Wi-Fi Ready",
  ]);
  const [selectedImage, setSelectedImage] = useState(sampleImages[0].url);
  const [pickedImageUri, setPickedImageUri] = useState("");
  const [customImageUrl, setCustomImageUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [description, setDescription] = useState("");

  // Web-safe Modal (replaces Alert.alert)
  const [infoModal, setInfoModal] = useState(null); // { title, msg, onConfirm? }

  const activeImage = pickedImageUri
    ? pickedImageUri
    : customImageUrl.trim().startsWith("http")
    ? customImageUrl.trim()
    : selectedImage;

  const numericRent = parseInt(rent.replace(/[^0-9]/g, ""), 10) || 0;
  const displayRent =
    numericRent > 0 ? `₹${numericRent.toLocaleString("en-IN")}` : "₹12,000";

  const previewLocation = locality.trim()
    ? `${locality.trim()}, ${selectedCityObj.city}`
    : `Your Locality, ${selectedCityObj.city}`;

  const phoneDigits = ownerPhone.replace(/\D/g, "");

  let score = 15;
  if (title.trim().length > 4) score += 15;
  if (locality.trim().length > 2) score += 15;
  if (phoneDigits.length >= 10) score += 15;
  if (numericRent > 0) score += 15;
  if (selectedAmenities.length > 0) score += 10;
  if (description.trim().length > 10) score += 15;

  const filteredCities = CITIES_DATA.filter(
    (c) =>
      c.city.toLowerCase().includes(cityQuery.toLowerCase()) ||
      c.state.toLowerCase().includes(cityQuery.toLowerCase())
  );

  const toggleAmenity = (item) => {
    setSelectedAmenities((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  };

  const handlePickImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        setInfoModal({
          title: "Permission Needed",
          msg: "Please allow gallery access so you can upload a photo of your property.",
        });
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.7,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setPickedImageUri(result.assets[0].uri);
        setCustomImageUrl("");
      }
    } catch (_) {
      setInfoModal({
        title: "Upload Error",
        msg: "Could not open your photo library. You can still paste an image link or pick a sample photo below.",
      });
    }
  };

  const handlePublish = () => {
    if (!title.trim() || !locality.trim() || !rent.trim() || !ownerPhone.trim()) {
      setInfoModal({
        title: "Missing Information",
        msg: "Please enter Property Title, Locality, Contact Phone, and Monthly Rent to publish.",
      });
      return;
    }

    if (phoneDigits.length < 10) {
      setInfoModal({
        title: "Invalid Phone Number",
        msg: "Please enter a valid 10-digit phone number so tenants can call or WhatsApp you.",
      });
      return;
    }

    const formattedPhone =
      phoneDigits.length === 10 ? `+91 ${phoneDigits}` : ownerPhone.trim();

    const fullLocation = locality
      .toLowerCase()
      .includes(selectedCityObj.city.toLowerCase())
      ? locality.trim()
      : `${locality.trim()}, ${selectedCityObj.city}`;

    const cleanVideoUrl = videoUrl.trim().startsWith("http")
      ? videoUrl.trim()
      : "";

    const newProperty = {
      id: Date.now().toString(),
      title: title.trim(),
      city: selectedCityObj.city,
      location: fullLocation,
      price: numericRent || 10000,
      priceLabel: `₹${(numericRent || 10000).toLocaleString("en-IN")}`,
      maintenance: maintenance.trim() || "Included",
      deposit: deposit.trim() || "2 Months Rent",
      listedBy,
      type: selectedType,
      furnishing,
      parking,
      availableFrom: availableFrom.trim() || "Immediately",
      bedrooms: bedrooms.trim() || "2 Beds",
      bathrooms: bathrooms.trim() || "2 Baths",
      area: area.trim() || "1,000 sq.ft",
      amenities: selectedAmenities,
      videoUrl: cleanVideoUrl,
      description:
        description.trim() ||
        `Well-maintained ${title.trim()} available for ${selectedType} in ${fullLocation}.`,
      ownerName: user?.name || "Property Owner",
      ownerPhone: formattedPhone,
      featured: true,
      status: "available",
      viewsCount: 0,
      callsCount: 0,
      reportCount: 0,
      flagged: false,
      image: activeImage,
    };

    onAddProperty(newProperty);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#0F172A" barStyle="light-content" />

      {/* TOP HEADER */}
      <View style={styles.topBar}>
        <View style={[styles.maxContainer, styles.topBarInner]}>
          <Pressable
            onPress={onBack}
            style={({ hovered }) => [
              styles.backBtn,
              hovered && { backgroundColor: "rgba(255,255,255,0.22)" },
            ]}
          >
            <Text style={styles.backBtnText}>← Back</Text>
          </Pressable>

          <View style={{ alignItems: "center" }}>
            <Text style={styles.headerTitle}>List Your Property</Text>
            <Text style={styles.headerSub}>Free listing • Pan-India reach</Text>
          </View>

          <View style={styles.scoreBadge}>
            <Text style={styles.scoreBadgeText}>{score}% Ready</Text>
          </View>
        </View>

        <View style={[styles.maxContainer, { marginTop: 10 }]}>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${score}%` }]} />
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollBody}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.maxContainer, isDesktop && styles.desktopGrid]}>
          {/* LEFT: FORM CARDS */}
          <View style={[isDesktop && { flex: 1.45 }]}>
            {/* CARD 1 */}
            <View style={styles.sectionCard}>
              <View style={styles.cardHeaderRow}>
                <View style={styles.stepCircle}>
                  <Text style={styles.stepNum}>1</Text>
                </View>
                <View>
                  <Text style={styles.cardHeading}>Basic Info & Location</Text>
                  <Text style={styles.cardSub}>
                    Who is listing and where is the property located?
                  </Text>
                </View>
              </View>

              <Text style={styles.label}>Listed By</Text>
              <View style={styles.rowTwo}>
                <Pressable
                  onPress={() => setListedBy("Owner")}
                  style={[
                    styles.roleCard,
                    listedBy === "Owner" && styles.roleCardOwnerActive,
                  ]}
                >
                  <Text style={{ fontSize: 16 }}>🔑</Text>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.roleCardTitle,
                        listedBy === "Owner" && { color: "#065F46" },
                      ]}
                    >
                      Direct Owner
                    </Text>
                    <Text style={styles.roleCardSub}>Zero Brokerage</Text>
                  </View>
                  {listedBy === "Owner" && (
                    <Text style={{ color: "#10B981", fontWeight: "900" }}>✓</Text>
                  )}
                </Pressable>

                <Pressable
                  onPress={() => setListedBy("Broker")}
                  style={[
                    styles.roleCard,
                    listedBy === "Broker" && styles.roleCardBrokerActive,
                  ]}
                >
                  <Text style={{ fontSize: 16 }}>🏢</Text>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.roleCardTitle,
                        listedBy === "Broker" && { color: "#92400E" },
                      ]}
                    >
                      Broker / Agent
                    </Text>
                    <Text style={styles.roleCardSub}>Agency Listing</Text>
                  </View>
                  {listedBy === "Broker" && (
                    <Text style={{ color: "#F59E0B", fontWeight: "900" }}>✓</Text>
                  )}
                </Pressable>
              </View>

              <Text style={styles.label}>Property Title *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Bright 2 BHK Flat near Metro Station"
                placeholderTextColor="#94A3B8"
                value={title}
                onChangeText={setTitle}
              />

              <View
                style={[
                  styles.rowTwo,
                  isSmallMobile && { flexDirection: "column" },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>City & State *</Text>
                  <Pressable
                    onPress={() => setCityModalVisible(true)}
                    style={({ hovered }) => [
                      styles.pickerBtn,
                      hovered && { borderColor: "#2563EB" },
                    ]}
                  >
                    <Text style={styles.pickerBtnText} numberOfLines={1}>
                      📍 {selectedCityObj.city}, {selectedCityObj.state}
                    </Text>
                    <Text style={{ color: "#64748B", fontWeight: "800" }}>⌄</Text>
                  </Pressable>
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Locality / Area *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder={`e.g., Area in ${selectedCityObj.city}`}
                    placeholderTextColor="#94A3B8"
                    value={locality}
                    onChangeText={setLocality}
                  />
                </View>
              </View>

              <Text style={styles.label}>
                Owner Contact Phone (For Calls & WhatsApp) *
              </Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., +91 98480 12345"
                placeholderTextColor="#94A3B8"
                keyboardType="phone-pad"
                value={ownerPhone}
                onChangeText={setOwnerPhone}
              />
            </View>

            {/* CARD 2 */}
            <View style={styles.sectionCard}>
              <View style={styles.cardHeaderRow}>
                <View style={styles.stepCircle}>
                  <Text style={styles.stepNum}>2</Text>
                </View>
                <View>
                  <Text style={styles.cardHeading}>Pricing & Availability</Text>
                  <Text style={styles.cardSub}>
                    Clear costs get more direct enquiries.
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.rowTwo,
                  isSmallMobile && { flexDirection: "column" },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Monthly Rent (₹) *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g., 14000"
                    placeholderTextColor="#94A3B8"
                    keyboardType="numeric"
                    value={rent}
                    onChangeText={setRent}
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Security Deposit</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g., 2 Months Rent"
                    placeholderTextColor="#94A3B8"
                    value={deposit}
                    onChangeText={setDeposit}
                  />
                </View>
              </View>

              <View
                style={[
                  styles.rowTwo,
                  isSmallMobile && { flexDirection: "column" },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Maintenance</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g., Included or ₹1,500/mo"
                    placeholderTextColor="#94A3B8"
                    value={maintenance}
                    onChangeText={setMaintenance}
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Available From</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g., Immediately or 1st Next Month"
                    placeholderTextColor="#94A3B8"
                    value={availableFrom}
                    onChangeText={setAvailableFrom}
                  />
                </View>
              </View>
            </View>

            {/* CARD 3 */}
            <View style={styles.sectionCard}>
              <View style={styles.cardHeaderRow}>
                <View style={styles.stepCircle}>
                  <Text style={styles.stepNum}>3</Text>
                </View>
                <View>
                  <Text style={styles.cardHeading}>Property Specifications</Text>
                  <Text style={styles.cardSub}>
                    Category, furnishing, parking, and room counts.
                  </Text>
                </View>
              </View>

              <Text style={styles.label}>Property Category / Tenant Type</Text>
              <View style={styles.chipWrap}>
                {propertyTypes.map((t) => {
                  const active = selectedType === t.label;
                  return (
                    <Pressable
                      key={t.label}
                      onPress={() => setSelectedType(t.label)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text
                        style={[styles.chipText, active && styles.chipTextActive]}
                      >
                        {t.icon} {t.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.label}>Furnishing Status</Text>
              <View style={styles.chipWrap}>
                {furnishingOptions.map((opt) => {
                  const active = furnishing === opt;
                  return (
                    <Pressable
                      key={opt}
                      onPress={() => setFurnishing(opt)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text
                        style={[styles.chipText, active && styles.chipTextActive]}
                      >
                        🪑 {opt}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.label}>Parking</Text>
              <View style={styles.chipWrap}>
                {parkingOptions.map((opt) => {
                  const active = parking === opt;
                  return (
                    <Pressable
                      key={opt}
                      onPress={() => setParking(opt)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text
                        style={[styles.chipText, active && styles.chipTextActive]}
                      >
                        🅿️ {opt}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View
                style={[
                  styles.rowThree,
                  isSmallMobile && { flexDirection: "column" },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Bedrooms</Text>
                  <TextInput
                    style={styles.input}
                    value={bedrooms}
                    onChangeText={setBedrooms}
                    placeholder="2 Beds"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Bathrooms</Text>
                  <TextInput
                    style={styles.input}
                    value={bathrooms}
                    onChangeText={setBathrooms}
                    placeholder="2 Baths"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Area</Text>
                  <TextInput
                    style={styles.input}
                    value={area}
                    onChangeText={setArea}
                    placeholder="1,100 sq.ft"
                  />
                </View>
              </View>
            </View>

            {/* CARD 4: AMENITIES */}
            <View style={styles.sectionCard}>
              <View style={styles.cardHeaderRow}>
                <View style={styles.stepCircle}>
                  <Text style={styles.stepNum}>4</Text>
                </View>
                <View>
                  <Text style={styles.cardHeading}>Amenities Checklist</Text>
                  <Text style={styles.cardSub}>
                    Select all facilities included with this property.
                  </Text>
                </View>
              </View>

              <View style={styles.chipWrap}>
                {AMENITY_OPTIONS.map((item) => {
                  const active = selectedAmenities.includes(item);
                  return (
                    <Pressable
                      key={item}
                      onPress={() => toggleAmenity(item)}
                      style={[
                        styles.amenityChip,
                        active && styles.amenityChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.amenityChipText,
                          active && styles.amenityChipTextActive,
                        ]}
                      >
                        {active ? "✓ " : "+ "}
                        {item}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* CARD 5: PHOTO, VIDEO & DESCRIPTION */}
            <View style={styles.sectionCard}>
              <View style={styles.cardHeaderRow}>
                <View style={styles.stepCircle}>
                  <Text style={styles.stepNum}>5</Text>
                </View>
                <View>
                  <Text style={styles.cardHeading}>
                    Cover Photo, Video & Description
                  </Text>
                  <Text style={styles.cardSub}>
                    Upload from your gallery, pick a sample, or paste a link.
                  </Text>
                </View>
              </View>

              {/* REAL GALLERY UPLOAD */}
              <Pressable
                onPress={handlePickImage}
                style={({ hovered }) => [
                  styles.uploadBtn,
                  hovered && { backgroundColor: "#DBEAFE" },
                ]}
              >
                <Text style={styles.uploadBtnText}>
                  {pickedImageUri
                    ? "📷 Change Uploaded Photo"
                    : "📷 Upload Photo from Gallery"}
                </Text>
              </Pressable>

              {pickedImageUri ? (
                <View style={styles.pickedWrap}>
                  <Image
                    source={{ uri: pickedImageUri }}
                    style={styles.pickedImg}
                  />
                  <Pressable
                    onPress={() => setPickedImageUri("")}
                    style={styles.removePickedBtn}
                  >
                    <Text style={styles.removePickedText}>✕ Remove</Text>
                  </Pressable>
                </View>
              ) : null}

              <Text style={styles.label}>Or Choose a Sample Photo</Text>
              <View style={styles.thumbGrid}>
                {sampleImages.map((img) => {
                  const active =
                    !pickedImageUri &&
                    !customImageUrl.trim() &&
                    selectedImage === img.url;
                  return (
                    <Pressable
                      key={img.label}
                      onPress={() => {
                        setPickedImageUri("");
                        setCustomImageUrl("");
                        setSelectedImage(img.url);
                      }}
                      style={[
                        styles.thumbCard,
                        active && styles.thumbCardActive,
                      ]}
                    >
                      <Image source={{ uri: img.url }} style={styles.thumbImg} />
                      <Text style={styles.thumbLabel}>{img.label}</Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.label}>
                Or Paste Custom Photo URL (Optional)
              </Text>
              <TextInput
                style={styles.input}
                placeholder="https://example.com/my-room-photo.jpg"
                placeholderTextColor="#94A3B8"
                value={customImageUrl}
                onChangeText={(text) => {
                  setCustomImageUrl(text);
                  if (text.trim()) setPickedImageUri("");
                }}
              />

              <Text style={styles.label}>
                Video Walkthrough Link (Optional)
              </Text>
              <TextInput
                style={styles.input}
                placeholder="YouTube, Google Drive, or Instagram Reel link (https://...)"
                placeholderTextColor="#94A3B8"
                autoCapitalize="none"
                value={videoUrl}
                onChangeText={setVideoUrl}
              />

              <Text style={styles.label}>Property Description</Text>
              <TextInput
                style={[styles.input, { height: 95, textAlignVertical: "top" }]}
                multiline
                placeholder="Mention nearby metro/bus stop, landmarks, floor number, water supply..."
                placeholderTextColor="#94A3B8"
                value={description}
                onChangeText={setDescription}
              />

              <Pressable
                onPress={handlePublish}
                style={({ hovered, pressed }) => [
                  styles.publishBtn,
                  hovered && { backgroundColor: "#1E40AF" },
                  pressed && { transform: [{ scale: 0.99 }] },
                ]}
              >
                <Text style={styles.publishBtnText}>
                  Publish Property Now →
                </Text>
              </Pressable>
            </View>
          </View>

          {/* RIGHT: LIVE PREVIEW CARD */}
          <View style={[isDesktop && { flex: 0.85 }]}>
            <View style={styles.previewWrap}>
              <Text style={styles.previewKicker}>LIVE TENANT PREVIEW</Text>
              <Text style={styles.previewSub}>
                This is how your listing will appear on ToLetHub.
              </Text>

              <View style={styles.previewCard}>
                <View>
                  <Image
                    source={{ uri: activeImage }}
                    style={styles.previewImg}
                  />
                  <View style={styles.previewTypePill}>
                    <Text style={styles.previewTypeText}>{selectedType}</Text>
                  </View>
                  <View
                    style={[
                      styles.previewOwnerPill,
                      listedBy !== "Owner" && { backgroundColor: "#F59E0B" },
                    ]}
                  >
                    <Text style={styles.previewOwnerText}>
                      {listedBy === "Owner" ? "✓ Direct Owner" : "Broker"}
                    </Text>
                  </View>
                </View>

                <View style={{ padding: 14 }}>
                  <View style={styles.previewTitleRow}>
                    <Text style={styles.previewTitle} numberOfLines={1}>
                      {title.trim() || "Your Property Title"}
                    </Text>
                    <Text style={styles.previewPrice}>
                      {displayRent}
                      <Text style={styles.previewPerMo}> /mo</Text>
                    </Text>
                  </View>

                  <Text style={styles.previewLocation} numberOfLines={1}>
                    📍 {previewLocation}
                  </Text>

                  <View style={styles.previewSpecs}>
                    <Text style={styles.previewSpecPill}>
                      🛏️ {bedrooms || "2 Beds"}
                    </Text>
                    <Text style={styles.previewSpecPill}>
                      🚿 {bathrooms || "2 Baths"}
                    </Text>
                    <Text style={styles.previewSpecPill}>
                      📐 {area || "1,100 sq.ft"}
                    </Text>
                    <Text style={styles.previewFurnPill}>🪑 {furnishing}</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </View>

        <View style={{ height: 32 }} />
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
              <Text style={styles.modalTitle}>Select City & State</Text>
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
              value={cityQuery}
              onChangeText={setCityQuery}
            />

            <ScrollView style={{ maxHeight: 330 }}>
              {filteredCities.map((item) => {
                const active = selectedCityObj.city === item.city;
                return (
                  <Pressable
                    key={item.city}
                    onPress={() => {
                      setSelectedCityObj(item);
                      setCityQuery("");
                      setCityModalVisible(false);
                    }}
                    style={[styles.cityRow, active && styles.cityRowActive]}
                  >
                    <View>
                      <Text
                        style={[
                          styles.cityRowTitle,
                          active && { color: "#1D4ED8" },
                        ]}
                      >
                        📍 {item.city}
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

      {/* WEB-SAFE INFO / VALIDATION MODAL */}
      <Modal
        visible={!!infoModal}
        transparent
        animationType="fade"
        onRequestClose={() => setInfoModal(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setInfoModal(null)}
        >
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={[styles.modalTitle, { marginBottom: 8 }]}>
              {infoModal?.title}
            </Text>
            <Text
              style={{
                fontSize: 13.5,
                color: "#475569",
                lineHeight: 20,
                marginBottom: 18,
              }}
            >
              {infoModal?.msg}
            </Text>
            <Pressable
              onPress={() => setInfoModal(null)}
              style={styles.modalOkBtn}
            >
              <Text style={styles.modalOkText}>Got It</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F1F5F9" },
  maxContainer: { width: "100%", maxWidth: 1180, alignSelf: "center" },
  topBar: {
    backgroundColor: "#0F172A",
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  topBarInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backBtn: {
    backgroundColor: "rgba(255,255,255,0.12)",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  backBtnText: { color: "#FFFFFF", fontWeight: "700", fontSize: 12 },
  headerTitle: { color: "#FFFFFF", fontSize: 17, fontWeight: "900" },
  headerSub: { color: "#94A3B8", fontSize: 10.5, fontWeight: "600" },
  scoreBadge: {
    backgroundColor: "#10B981",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  scoreBadgeText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
  progressTrack: {
    height: 5,
    borderRadius: 4,
    backgroundColor: "#1E293B",
    overflow: "hidden",
  },
  progressFill: { height: 5, backgroundColor: "#10B981", borderRadius: 4 },
  scrollBody: { padding: 18 },
  desktopGrid: { flexDirection: "row", alignItems: "flex-start", gap: 20 },

  sectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cardHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  stepCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
  },
  stepNum: { color: "#1D4ED8", fontWeight: "900", fontSize: 13 },
  cardHeading: { fontSize: 15.5, fontWeight: "900", color: "#0F172A" },
  cardSub: { fontSize: 11.5, color: "#64748B", marginTop: 1 },

  label: {
    fontSize: 12,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 12,
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 13,
    color: "#0F172A",
  },
  pickerBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  pickerBtnText: { fontSize: 13, fontWeight: "700", color: "#0F172A", flex: 1 },
  rowTwo: { flexDirection: "row", gap: 10 },
  rowThree: { flexDirection: "row", gap: 8 },

  roleCard: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#F8FAFC",
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    borderRadius: 12,
    padding: 12,
  },
  roleCardOwnerActive: { backgroundColor: "#ECFDF5", borderColor: "#10B981" },
  roleCardBrokerActive: { backgroundColor: "#FFFBEB", borderColor: "#F59E0B" },
  roleCardTitle: { fontSize: 13, fontWeight: "900", color: "#0F172A" },
  roleCardSub: { fontSize: 10.5, color: "#64748B", fontWeight: "600" },

  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 9,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  chipActive: { backgroundColor: "#1D4ED8", borderColor: "#1D4ED8" },
  chipText: { fontSize: 12, fontWeight: "700", color: "#334155" },
  chipTextActive: { color: "#FFFFFF" },

  amenityChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  amenityChipActive: { backgroundColor: "#EFF6FF", borderColor: "#2563EB" },
  amenityChipText: { fontSize: 11.5, fontWeight: "700", color: "#475569" },
  amenityChipTextActive: { color: "#1D4ED8" },

  // GALLERY UPLOAD
  uploadBtn: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1.5,
    borderColor: "#2563EB",
    borderStyle: "dashed",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 6,
  },
  uploadBtnText: { color: "#1D4ED8", fontSize: 13.5, fontWeight: "800" },
  pickedWrap: {
    position: "relative",
    marginTop: 10,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "#2563EB",
  },
  pickedImg: { width: "100%", height: 150 },
  removePickedBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(15, 23, 42, 0.82)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  removePickedText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },

  thumbGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 4,
  },
  thumbCard: {
    width: "48%",
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "#E2E8F0",
    backgroundColor: "#FFFFFF",
  },
  thumbCardActive: { borderColor: "#2563EB" },
  thumbImg: { width: "100%", height: 90 },
  thumbLabel: {
    fontSize: 11.5,
    fontWeight: "800",
    color: "#0F172A",
    paddingVertical: 6,
    textAlign: "center",
  },

  publishBtn: {
    backgroundColor: "#1D4ED8",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
  },
  publishBtnText: { color: "#FFFFFF", fontWeight: "900", fontSize: 15 },

  // PREVIEW PANEL
  previewWrap: {
    backgroundColor: "#0F172A",
    borderRadius: 18,
    padding: 18,
  },
  previewKicker: {
    color: "#93C5FD",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.4,
  },
  previewSub: {
    color: "#94A3B8",
    fontSize: 12,
    marginTop: 2,
    marginBottom: 14,
  },
  previewCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    overflow: "hidden",
  },
  previewImg: { width: "100%", height: 185 },
  previewTypePill: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "#0F172A",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 7,
  },
  previewTypeText: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },
  previewOwnerPill: {
    position: "absolute",
    bottom: 10,
    left: 10,
    backgroundColor: "#10B981",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 7,
  },
  previewOwnerText: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },
  previewTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  previewTitle: { fontSize: 15, fontWeight: "900", color: "#0F172A", flex: 1 },
  previewPrice: { fontSize: 16, fontWeight: "900", color: "#1D4ED8" },
  previewPerMo: { fontSize: 11, color: "#64748B", fontWeight: "400" },
  previewLocation: { fontSize: 12, color: "#64748B", marginTop: 4 },
  previewSpecs: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 10,
  },
  previewSpecPill: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    fontSize: 10.5,
    fontWeight: "700",
    color: "#334155",
  },
  previewFurnPill: {
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    fontSize: 10.5,
    fontWeight: "700",
    color: "#1D4ED8",
  },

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
  cityRowTitle: { fontSize: 14, fontWeight: "800", color: "#0F172A" },
  cityRowState: { fontSize: 11, color: "#64748B", marginTop: 2 },
  modalOkBtn: {
    backgroundColor: "#1D4ED8",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  modalOkText: { fontSize: 13, fontWeight: "800", color: "#FFFFFF" },
});