import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  Alert,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PropertyDetailsScreen({
  property,
  onBack,
  isSaved,
  onToggleSave,
}) {
  const { width } = useWindowDimensions();
  const isSmallMobile = width < 420;
  const isTablet = width >= 768 && width < 1024;
  const isDesktop = width >= 1024;

  const contentContainer = {
    width: "100%",
    maxWidth: 1100,
    alignSelf: "center",
  };

  const [enquiryMessage, setEnquiryMessage] = useState(
    `Hi, I am interested in "${property?.title}" in ${property?.location}. Is it still available?`
  );
  const [enquirySent, setEnquirySent] = useState(false);

  if (!property) return null;

  const amenities = property.amenities || [
    "24/7 Water Supply",
    "Power Backup",
    "Bike & Car Parking",
    "CCTV Security",
    "Near Metro / Bus Stop",
    "Wi-Fi Ready",
  ];

  const handleSendEnquiry = () => {
    if (!enquiryMessage.trim()) {
      Alert.alert("Empty Message", "Please write a short message for the owner.");
      return;
    }
    setEnquirySent(true);
    Alert.alert(
      "Enquiry Sent! 🎉",
      `Your message has been sent to ${property.ownerName || "the property owner"}. They will contact you shortly.`
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#0F172A" barStyle="light-content" />

      {/* TOP BAR */}
      <View style={styles.topBar}>
        <View style={[contentContainer, styles.topBarInner]}>
          <TouchableOpacity style={styles.backBtn} onPress={onBack}>
            <Text style={styles.backBtnText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>
            Property Details
          </Text>
          <TouchableOpacity
            style={styles.saveIconBtn}
            onPress={() => onToggleSave(property.id)}
          >
            <Text style={{ fontSize: 18 }}>{isSaved ? "❤️" : "🤍"}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View
          style={[
            contentContainer,
            isDesktop && styles.desktopLayout,
            isTablet && { paddingHorizontal: 20, paddingTop: 18 },
            isDesktop && { paddingHorizontal: 24, paddingTop: 22 },
          ]}
        >
          {/* LEFT COLUMN: IMAGE + DETAILS + DESCRIPTION + AMENITIES */}
          <View style={[isDesktop && styles.leftColumn]}>
            {/* MAIN PROPERTY IMAGE */}
            <View
              style={[
                styles.imageContainer,
                (isTablet || isDesktop) && styles.imageRounded,
              ]}
            >
              <Image
                source={{ uri: property.image }}
                style={[
                  styles.coverImage,
                  isTablet && { height: 300 },
                  isDesktop && { height: 340 },
                ]}
              />
              <View style={styles.typePill}>
                <Text style={styles.typePillText}>{property.type}</Text>
              </View>
              <View style={styles.verifiedPill}>
                <Text style={styles.verifiedPillText}>✓ Verified Listing</Text>
              </View>
            </View>

            {/* TITLE & RENT CARD */}
            <View
              style={[
                styles.mainCard,
                (isTablet || isDesktop) && styles.mainCardRounded,
              ]}
            >
              <Text style={styles.title}>{property.title}</Text>
              <Text style={styles.location}>📍 {property.location}</Text>

              <View
                style={[
                  styles.priceRow,
                  isSmallMobile && { flexDirection: "column", alignItems: "flex-start", gap: 10 },
                ]}
              >
                <View>
                  <Text style={styles.priceLabel}>MONTHLY RENT</Text>
                  <Text style={styles.priceValue}>
                    {property.priceLabel}
                    <Text style={styles.perMonth}> / month</Text>
                  </Text>
                </View>

                <View style={styles.depositBox}>
                  <Text style={styles.depositLabel}>SECURITY DEPOSIT</Text>
                  <Text style={styles.depositValue}>
                    {property.deposit || "2 Months Rent"}
                  </Text>
                </View>
              </View>

              {/* KEY SPECS */}
              <View style={styles.specsGrid}>
                <View style={styles.specItem}>
                  <Text style={styles.specIcon}>🛏️</Text>
                  <Text style={styles.specTitle}>{property.bedrooms}</Text>
                  <Text style={styles.specSub}>Bedrooms</Text>
                </View>

                <View style={styles.specItem}>
                  <Text style={styles.specIcon}>🚿</Text>
                  <Text style={styles.specTitle}>{property.bathrooms}</Text>
                  <Text style={styles.specSub}>Bathrooms</Text>
                </View>

                <View style={styles.specItem}>
                  <Text style={styles.specIcon}>📐</Text>
                  <Text style={styles.specTitle}>{property.area}</Text>
                  <Text style={styles.specSub}>Area / Info</Text>
                </View>
              </View>
            </View>

            {/* DESCRIPTION */}
            <View
              style={[
                styles.sectionCard,
                (isTablet || isDesktop) && { marginHorizontal: 0 },
              ]}
            >
              <Text style={styles.sectionHeading}>About This Property</Text>
              <Text style={styles.descriptionText}>
                {property.description ||
                  `Well-maintained ${property.title} located in a prime residential area of ${property.location}. Close to IT hubs, supermarkets, public transport, and daily essentials. Ideal for ${property.type.toLowerCase()} tenants looking for a peaceful stay.`}
              </Text>
            </View>

            {/* AMENITIES */}
            <View
              style={[
                styles.sectionCard,
                (isTablet || isDesktop) && { marginHorizontal: 0 },
              ]}
            >
              <Text style={styles.sectionHeading}>Amenities & Facilities</Text>
              <View style={styles.amenitiesWrap}>
                {amenities.map((item, index) => (
                  <View key={index} style={styles.amenityChip}>
                    <Text style={styles.amenityText}>✓ {item}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* RIGHT COLUMN: OWNER CARD + ENQUIRY FORM */}
          <View style={[isDesktop && styles.rightColumn]}>
            {/* OWNER CARD */}
            <View
              style={[
                styles.sectionCard,
                (isTablet || isDesktop) && { marginHorizontal: 0 },
                isDesktop && { marginTop: 0 },
              ]}
            >
              <Text style={styles.sectionHeading}>Property Owner</Text>
              <View style={styles.ownerRow}>
                <View style={styles.ownerAvatar}>
                  <Text style={styles.ownerAvatarText}>
                    {(property.ownerName || "R")[0]}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.ownerName}>
                    {property.ownerName || "Ramesh Reddy"}
                  </Text>
                  <Text style={styles.ownerRole}>
                    Verified Owner • Hyderabad
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.callBtn}
                  onPress={() =>
                    Alert.alert(
                      "Owner Contact",
                      `Phone: ${property.ownerPhone || "+91 98480 12345"}`
                    )
                  }
                >
                  <Text style={styles.callBtnText}>📞 Call</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* SEND ENQUIRY FORM */}
            <View
              style={[
                styles.sectionCard,
                (isTablet || isDesktop) && { marginHorizontal: 0 },
              ]}
            >
              <Text style={styles.sectionHeading}>Send Direct Enquiry</Text>
              <TextInput
                style={styles.enquiryInput}
                multiline
                numberOfLines={3}
                value={enquiryMessage}
                onChangeText={setEnquiryMessage}
                placeholder="Write your message to the owner..."
              />

              <TouchableOpacity
                style={[
                  styles.sendBtn,
                  enquirySent && { backgroundColor: "#10B981" },
                ]}
                onPress={handleSendEnquiry}
              >
                <Text style={styles.sendBtnText}>
                  {enquirySent
                    ? "✓ Enquiry Sent to Owner"
                    : "Send Enquiry Now →"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F1F5F9" },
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
  saveIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  desktopLayout: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 20,
  },
  leftColumn: {
    flex: 1.45,
  },
  rightColumn: {
    flex: 0.9,
  },
  imageContainer: { position: "relative" },
  imageRounded: { borderRadius: 18, overflow: "hidden" },
  coverImage: { width: "100%", height: 240, backgroundColor: "#CBD5E1" },
  typePill: {
    position: "absolute",
    top: 14,
    left: 14,
    backgroundColor: "#0F172A",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  typePillText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
  verifiedPill: {
    position: "absolute",
    bottom: 14,
    left: 14,
    backgroundColor: "#10B981",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
  },
  verifiedPillText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
  mainCard: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  mainCardRounded: {
    marginTop: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  title: { fontSize: 21, fontWeight: "900", color: "#0F172A" },
  location: { fontSize: 13, color: "#64748B", marginTop: 5 },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  priceLabel: { fontSize: 10, fontWeight: "800", color: "#64748B" },
  priceValue: { fontSize: 22, fontWeight: "900", color: "#1D4ED8", marginTop: 2 },
  perMonth: { fontSize: 12, fontWeight: "400", color: "#64748B" },
  depositBox: {
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  depositLabel: { fontSize: 9, fontWeight: "800", color: "#1D4ED8" },
  depositValue: { fontSize: 13, fontWeight: "800", color: "#0F172A", marginTop: 2 },
  specsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 18,
    gap: 10,
  },
  specItem: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  specIcon: { fontSize: 20, marginBottom: 4 },
  specTitle: { fontSize: 13, fontWeight: "800", color: "#0F172A" },
  specSub: { fontSize: 10, color: "#64748B", marginTop: 2 },
  sectionCard: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 14,
    marginTop: 14,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: "900",
    color: "#0F172A",
    marginBottom: 10,
  },
  descriptionText: { fontSize: 13, color: "#475569", lineHeight: 20 },
  amenitiesWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  amenityChip: {
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  amenityText: { fontSize: 12, fontWeight: "700", color: "#1D4ED8" },
  ownerRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  ownerAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#1D4ED8",
    alignItems: "center",
    justifyContent: "center",
  },
  ownerAvatarText: { color: "#FFFFFF", fontSize: 18, fontWeight: "900" },
  ownerName: { fontSize: 15, fontWeight: "800", color: "#0F172A" },
  ownerRole: { fontSize: 11, color: "#64748B", marginTop: 2 },
  callBtn: {
    backgroundColor: "#10B981",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  callBtnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 12 },
  enquiryInput: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 12,
    padding: 12,
    fontSize: 13,
    color: "#0F172A",
    textAlignVertical: "top",
    minHeight: 80,
  },
  sendBtn: {
    backgroundColor: "#1D4ED8",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 12,
  },
  sendBtnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 14 },
});