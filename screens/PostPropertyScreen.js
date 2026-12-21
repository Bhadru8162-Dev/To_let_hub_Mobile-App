import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const propertyTypes = [
  "Family",
  "Bachelor",
  "PG",
  "Apartments",
  "Independent",
  "Rooms",
];

const sampleImages = [
  {
    label: "Modern Apartment",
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
];

export default function PostPropertyScreen({ user, onBack, onAddProperty }) {
  const { width } = useWindowDimensions();
  const isSmallMobile = width < 520;
  const isTabletOrDesktop = width >= 768;

  const contentContainer = {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
  };

  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [rent, setRent] = useState("");
  const [deposit, setDeposit] = useState("2 Months Rent");
  const [selectedType, setSelectedType] = useState("Family");
  const [bedrooms, setBedrooms] = useState("2 Beds");
  const [bathrooms, setBathrooms] = useState("2 Baths");
  const [area, setArea] = useState("1,100 sq.ft");
  const [description, setDescription] = useState("");
  const [selectedImage, setSelectedImage] = useState(sampleImages[0].url);

  const handlePublish = () => {
    if (!title.trim() || !location.trim() || !rent.trim()) {
      Alert.alert(
        "Missing Information",
        "Please enter Property Title, Location, and Monthly Rent."
      );
      return;
    }

    const numericRent = parseInt(rent.replace(/[^0-9]/g, ""), 10) || 10000;

    const newProperty = {
      id: Date.now().toString(),
      title: title.trim(),
      location: location.includes("Hyderabad")
        ? location.trim()
        : `${location.trim()}, Hyderabad`,
      price: numericRent,
      priceLabel: `₹${numericRent.toLocaleString("en-IN")}`,
      deposit: deposit.trim() || "2 Months Rent",
      type: selectedType,
      bedrooms: bedrooms.trim() || "2 Beds",
      bathrooms: bathrooms.trim() || "2 Baths",
      area: area.trim() || "1,000 sq.ft",
      description:
        description.trim() ||
        `Newly listed ${title.trim()} available for ${selectedType} in ${location.trim()}.`,
      ownerName: user?.name || "Property Owner",
      ownerPhone: user?.phone || "+91 98480 12345",
      featured: true,
      image: selectedImage,
    };

    onAddProperty(newProperty);
    Alert.alert(
      "Property Published! 🎉",
      "Your rental property is now live on the ToLetHub Home feed."
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#0F172A" barStyle="light-content" />

      {/* TOP BAR */}
      <View style={styles.topBar}>
        <View style={[contentContainer, styles.topBarInner]}>
          <TouchableOpacity style={styles.backBtn} onPress={onBack}>
            <Text style={styles.backBtnText}>← Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Post Rental Property</Text>
          <View style={{ width: 60 }} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.formContent,
          { padding: isTabletOrDesktop ? 28 : 18 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={contentContainer}>
          <Text style={styles.sectionNote}>
            Fill in your property details to connect directly with tenants in
            Hyderabad.
          </Text>

          {/* PROPERTY TITLE */}
          <Text style={styles.label}>Property Title *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Spacious 2 BHK Flat near Metro"
            value={title}
            onChangeText={setTitle}
          />

          {/* LOCATION */}
          <Text style={styles.label}>Locality / Area in Hyderabad *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Kukatpally, Madhapur, Dilsukhnagar"
            value={location}
            onChangeText={setLocation}
          />

          {/* RENT & DEPOSIT */}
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
                value={deposit}
                onChangeText={setDeposit}
              />
            </View>
          </View>

          {/* CATEGORY / TENANT TYPE */}
          <Text style={styles.label}>Property Category / Preferred Tenant</Text>
          <View style={styles.chipWrap}>
            {propertyTypes.map((type) => {
              const active = selectedType === type;
              return (
                <TouchableOpacity
                  key={type}
                  style={[styles.typeChip, active && styles.typeChipActive]}
                  onPress={() => setSelectedType(type)}
                >
                  <Text
                    style={[
                      styles.typeChipText,
                      active && styles.typeChipTextActive,
                    ]}
                  >
                    {type}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* SPECS ROW */}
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
                placeholder="2 Beds"
                value={bedrooms}
                onChangeText={setBedrooms}
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Bathrooms</Text>
              <TextInput
                style={styles.input}
                placeholder="2 Baths"
                value={bathrooms}
                onChangeText={setBathrooms}
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Area</Text>
              <TextInput
                style={styles.input}
                placeholder="1100 sq.ft"
                value={area}
                onChangeText={setArea}
              />
            </View>
          </View>

          {/* SAMPLE PHOTO SELECTOR */}
          <Text style={styles.label}>Select Property Cover Photo</Text>
          <View style={styles.chipWrap}>
            {sampleImages.map((img) => {
              const active = selectedImage === img.url;
              return (
                <TouchableOpacity
                  key={img.label}
                  style={[styles.typeChip, active && styles.typeChipActive]}
                  onPress={() => setSelectedImage(img.url)}
                >
                  <Text
                    style={[
                      styles.typeChipText,
                      active && styles.typeChipTextActive,
                    ]}
                  >
                    📷 {img.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* DESCRIPTION */}
          <Text style={styles.label}>Property Description</Text>
          <TextInput
            style={[styles.input, { height: 85, textAlignVertical: "top" }]}
            multiline
            placeholder="Mention parking, water supply, nearby landmarks, floor number..."
            value={description}
            onChangeText={setDescription}
          />

          <TouchableOpacity style={styles.publishBtn} onPress={handlePublish}>
            <Text style={styles.publishBtnText}>Publish Property Now →</Text>
          </TouchableOpacity>

          <View style={{ height: 30 }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  topBar: {
    backgroundColor: "#0F172A",
    paddingHorizontal: 16,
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
  headerTitle: { color: "#FFFFFF", fontSize: 16, fontWeight: "800" },
  formContent: { padding: 18 },
  sectionNote: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 10,
    lineHeight: 18,
  },
  label: {
    fontSize: 12,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 14,
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 13,
    color: "#0F172A",
  },
  rowTwo: { flexDirection: "row", gap: 10 },
  rowThree: { flexDirection: "row", gap: 8 },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  typeChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  typeChipActive: { backgroundColor: "#1D4ED8", borderColor: "#1D4ED8" },
  typeChipText: { fontSize: 12, fontWeight: "700", color: "#334155" },
  typeChipTextActive: { color: "#FFFFFF" },
  publishBtn: {
    backgroundColor: "#1D4ED8",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 24,
  },
  publishBtnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 15 },
});