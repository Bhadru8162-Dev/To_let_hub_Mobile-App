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
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";

const HOTEL_CATEGORIES = [
  "Budget Hotel",
  "Boutique",
  "Homestay",
  "Resort",
  "Hostel / Dorm",
];

const AMENITY_OPTIONS = [
  "Free Wi-Fi",
  "AC",
  "Breakfast",
  "Parking",
  "24/7 Check-in",
  "Geyser",
  "Swimming Pool",
  "Work Desk",
  "Gym",
  "Rooftop Cafe",
  "Lockers",
];

const FALLBACK_HOTEL_IMAGE =
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800";

export default function PostHotelScreen({ user, onBack, onAddHotel }) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 920;

  const [name, setName] = useState("");
  const [category, setCategory] = useState("Budget Hotel");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [location, setLocation] = useState("");
  const [pricePerNight, setPricePerNight] = useState("");
  const [roomTypesInput, setRoomTypesInput] = useState(
    "Standard AC, Deluxe Queen"
  );
  const [selectedAmenities, setSelectedAmenities] = useState([
    "Free Wi-Fi",
    "AC",
  ]);
  const [checkInTime, setCheckInTime] = useState("12:00 PM");
  const [checkOutTime, setCheckOutTime] = useState("11:00 AM");
  const [ownerName, setOwnerName] = useState(user?.name || "");
  const [ownerPhone, setOwnerPhone] = useState(user?.phone || "");
  const [imageUri, setImageUri] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [infoModal, setInfoModal] = useState(null);

  const toggleAmenity = (item) => {
    setSelectedAmenities((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  };

  const handlePickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.75,
      });

      if (!result.canceled && result.assets?.length > 0) {
        setImageUri(result.assets[0].uri);
      }
    } catch (_) {
      setInfoModal({
        title: "Photo Picker Unavailable",
        msg: "Could not open the image library. You can paste a direct image URL below or use the default photo.",
      });
    }
  };

  const handleSubmit = async () => {
    const numericPrice = parseInt(pricePerNight.replace(/[^0-9]/g, ""), 10) || 0;
    const cleanPhone = ownerPhone.replace(/[^0-9]/g, "");

    if (!name.trim() || !city.trim() || numericPrice <= 0) {
      setInfoModal({
        title: "Missing Details",
        msg: "Please enter a property name, city, and a valid nightly rate (₹).",
      });
      return;
    }

    if (cleanPhone.length < 10) {
      setInfoModal({
        title: "Contact Number Required",
        msg: "Please enter a valid 10-digit phone or WhatsApp number so guests can reach you directly.",
      });
      return;
    }

    const formattedPhone =
      cleanPhone.length === 10 ? `+91 ${cleanPhone}` : ownerPhone.trim();

    const parsedRoomTypes = roomTypesInput
      .split(",")
      .map((r) => r.trim())
      .filter(Boolean);

    const newHotel = {
      name: name.trim(),
      category,
      city: city.trim(),
      state: stateName.trim() || "India",
      location:
        location.trim() ||
        `${city.trim()}${stateName.trim() ? `, ${stateName.trim()}` : ""}`,
      pricePerNight: numericPrice,
      priceLabel: `₹${numericPrice.toLocaleString("en-IN")}`,
      roomTypes:
        parsedRoomTypes.length > 0 ? parsedRoomTypes : ["Standard Room"],
      amenities: selectedAmenities,
      checkInTime: checkInTime.trim() || "12:00 PM",
      checkOutTime: checkOutTime.trim() || "11:00 AM",
      rating: 4.5,
      ownerName: ownerName.trim() || user?.name || "Property Manager",
      ownerPhone: formattedPhone,
      ownerId: user?.uid || "guest",
      status: "available",
      image: imageUri.trim() || FALLBACK_HOTEL_IMAGE,
    };

    setSubmitting(true);
    try {
      await onAddHotel?.(newHotel);
    } catch (_) {
      setInfoModal({
        title: "Could Not Publish",
        msg: "Something went wrong while publishing your hotel. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#0F172A" barStyle="light-content" />

      {/* HEADER */}
      <View style={styles.topBar}>
        <View style={styles.maxContainer}>
          <View style={styles.topBarInner}>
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
              <Text style={styles.headerTitle}>List Your Hotel / Stay</Text>
              <Text style={styles.headerSub}>ToLetHub • Zero Listing Fee</Text>
            </View>

            <View style={{ width: 64 }} />
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollBody}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.maxContainer}>
          <View style={[isDesktop && styles.splitRow]}>
            {/* LEFT COLUMN: BASIC INFO */}
            <View style={[styles.card, isDesktop && { flex: 1.1 }]}>
              <Text style={styles.cardTitle}>🏨 Property Details</Text>
              <Text style={styles.cardSub}>
                Add accurate details so guests can book directly with you.
              </Text>

              <Text style={styles.label}>Hotel / Homestay Name *</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="e.g., Pine Mist Homestay"
                placeholderTextColor="#94A3B8"
              />

              <Text style={styles.label}>Category</Text>
              <View style={styles.chipWrap}>
                {HOTEL_CATEGORIES.map((cat) => {
                  const active = category === cat;
                  return (
                    <Pressable
                      key={cat}
                      onPress={() => setCategory(cat)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          active && styles.chipTextActive,
                        ]}
                      >
                        {cat}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.row2}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>City *</Text>
                  <TextInput
                    style={styles.input}
                    value={city}
                    onChangeText={setCity}
                    placeholder="e.g., Shillong"
                    placeholderTextColor="#94A3B8"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>State</Text>
                  <TextInput
                    style={styles.input}
                    value={stateName}
                    onChangeText={setStateName}
                    placeholder="e.g., Meghalaya"
                    placeholderTextColor="#94A3B8"
                  />
                </View>
              </View>

              <Text style={styles.label}>Full Locality / Address</Text>
              <TextInput
                style={styles.input}
                value={location}
                onChangeText={setLocation}
                placeholder="e.g., Police Bazar, Shillong"
                placeholderTextColor="#94A3B8"
              />

              <Text style={styles.label}>Starting Price Per Night (₹) *</Text>
              <TextInput
                style={styles.input}
                value={pricePerNight}
                onChangeText={setPricePerNight}
                keyboardType="numeric"
                placeholder="e.g., 2200"
                placeholderTextColor="#94A3B8"
              />

              <Text style={styles.label}>
                Room Types (comma-separated)
              </Text>
              <TextInput
                style={styles.input}
                value={roomTypesInput}
                onChangeText={setRoomTypesInput}
                placeholder="Standard AC, Deluxe Queen, Family Suite"
                placeholderTextColor="#94A3B8"
              />
            </View>

            {/* RIGHT COLUMN: AMENITIES, PHOTO & HOST */}
            <View style={[styles.card, isDesktop && { flex: 1 }]}>
              <Text style={styles.cardTitle}>✨ Amenities & Photo</Text>
              <Text style={styles.cardSub}>
                Select everything included in the stay.
              </Text>

              <View style={styles.chipWrap}>
                {AMENITY_OPTIONS.map((am) => {
                  const active = selectedAmenities.includes(am);
                  return (
                    <Pressable
                      key={am}
                      onPress={() => toggleAmenity(am)}
                      style={[
                        styles.chip,
                        active && styles.chipActiveDark,
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          active && styles.chipTextActive,
                        ]}
                      >
                        {am}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.row2}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Check-in Time</Text>
                  <TextInput
                    style={styles.input}
                    value={checkInTime}
                    onChangeText={setCheckInTime}
                    placeholder="12:00 PM"
                    placeholderTextColor="#94A3B8"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Check-out Time</Text>
                  <TextInput
                    style={styles.input}
                    value={checkOutTime}
                    onChangeText={setCheckOutTime}
                    placeholder="11:00 AM"
                    placeholderTextColor="#94A3B8"
                  />
                </View>
              </View>

              <Text style={styles.label}>Cover Photo</Text>
              <View style={styles.photoRow}>
                <Pressable onPress={handlePickImage} style={styles.pickBtn}>
                  <Text style={styles.pickBtnText}>📷 Pick Photo</Text>
                </Pressable>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  value={imageUri}
                  onChangeText={setImageUri}
                  placeholder="...or paste image URL"
                  placeholderTextColor="#94A3B8"
                />
              </View>

              <Image
                source={{ uri: imageUri.trim() || FALLBACK_HOTEL_IMAGE }}
                style={styles.previewImg}
              />

              <View style={styles.row2}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Host / Manager Name</Text>
                  <TextInput
                    style={styles.input}
                    value={ownerName}
                    onChangeText={setOwnerName}
                    placeholder="Your name"
                    placeholderTextColor="#94A3B8"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Phone / WhatsApp *</Text>
                  <TextInput
                    style={styles.input}
                    value={ownerPhone}
                    onChangeText={setOwnerPhone}
                    keyboardType="phone-pad"
                    placeholder="+91 98480 12345"
                    placeholderTextColor="#94A3B8"
                  />
                </View>
              </View>

              <Pressable
                onPress={handleSubmit}
                disabled={submitting}
                style={[styles.submitBtn, submitting && { opacity: 0.7 }]}
              >
                {submitting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.submitBtnText}>
                    Publish Hotel / Stay →
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>

      {/* WEB-SAFE INFO MODAL */}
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
            <Text style={styles.modalTitle}>{infoModal?.title}</Text>
            <Text style={styles.modalMsg}>{infoModal?.msg}</Text>
            <Pressable
              onPress={() => setInfoModal(null)}
              style={styles.submitBtn}
            >
              <Text style={styles.submitBtnText}>Got It</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F1F5F9" },
  maxContainer: { width: "100%", maxWidth: 1120, alignSelf: "center" },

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
  headerTitle: { color: "#FFFFFF", fontSize: 16.5, fontWeight: "900" },
  headerSub: { color: "#94A3B8", fontSize: 10.5, fontWeight: "600" },

  scrollBody: { padding: 18 },
  splitRow: { flexDirection: "row", alignItems: "flex-start", gap: 16 },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 14,
  },
  cardTitle: { fontSize: 17.5, fontWeight: "900", color: "#0F172A" },
  cardSub: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
    marginBottom: 12,
  },

  label: {
    fontSize: 12,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 10,
    marginBottom: 5,
  },
  input: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: "#0F172A",
  },
  row2: { flexDirection: "row", gap: 10 },

  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 },
  chip: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
  },
  chipActive: { backgroundColor: "#1D4ED8", borderColor: "#1D4ED8" },
  chipActiveDark: { backgroundColor: "#0F172A", borderColor: "#0F172A" },
  chipText: { fontSize: 11.5, fontWeight: "700", color: "#334155" },
  chipTextActive: { color: "#FFFFFF" },

  photoRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  pickBtn: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#2563EB",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
  },
  pickBtnText: { color: "#1D4ED8", fontSize: 12, fontWeight: "800" },
  previewImg: {
    width: "100%",
    height: 140,
    borderRadius: 12,
    marginTop: 10,
    backgroundColor: "#E2E8F0",
  },

  submitBtn: {
    backgroundColor: "#1D4ED8",
    paddingVertical: 14,
    borderRadius: 11,
    alignItems: "center",
    marginTop: 18,
  },
  submitBtnText: { color: "#FFFFFF", fontSize: 14, fontWeight: "900" },

  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.72)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 20,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: "#0F172A",
    marginBottom: 6,
  },
  modalMsg: {
    fontSize: 13,
    color: "#475569",
    lineHeight: 19,
    marginBottom: 16,
  },
});