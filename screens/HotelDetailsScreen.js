import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  Image,
  Modal,
  Linking,
  Share,
  StatusBar,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const FALLBACK_HOTEL_IMAGE =
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800";

function parseLocalDate(yyyyMmDd) {
  if (typeof yyyyMmDd !== "string") return null;
  const parts = yyyyMmDd.trim().split("-");
  if (parts.length !== 3) return null;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return null;
  }
  const d = new Date(year, month - 1, day);
  if (
    d.getFullYear() !== year ||
    d.getMonth() !== month - 1 ||
    d.getDate() !== day
  ) {
    return null;
  }
  return d;
}

function formatLocalDate(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function HotelDetailsScreen({
  hotel,
  user,
  onBack,
  onBookHotel,
}) {
  const { width } = useWindowDimensions();
  const isMobile = width < 920;
  const isDesktop = width >= 920;

  const scrollRef = useRef(null);

  const defaultCheckIn = useMemo(() => formatLocalDate(new Date()), []);
  const defaultCheckOut = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return formatLocalDate(d);
  }, []);

  const roomOptions = useMemo(
    () =>
      Array.isArray(hotel?.roomTypes) && hotel.roomTypes.length > 0
        ? hotel.roomTypes
        : ["Standard AC", "Deluxe Room"],
    [hotel?.roomTypes]
  );

  const galleryImages = useMemo(() => {
    if (!hotel) return [FALLBACK_HOTEL_IMAGE];
    const imgs = Array.isArray(hotel.images)
      ? hotel.images.filter((u) => typeof u === "string" && u.trim().length > 0)
      : [];
    if (imgs.length > 0) return imgs;
    if (hotel.image && hotel.image.trim().length > 0) return [hotel.image];
    return [FALLBACK_HOTEL_IMAGE];
  }, [hotel]);

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [selectedRoom, setSelectedRoom] = useState(roomOptions[0]);
  const [checkInDate, setCheckInDate] = useState(defaultCheckIn);
  const [checkOutDate, setCheckOutDate] = useState(defaultCheckOut);
  const [guestsCount, setGuestsCount] = useState(2);
  const [roomsCount, setRoomsCount] = useState(1);
  const [guestName, setGuestName] = useState(user?.name || "");
  const [guestPhone, setGuestPhone] = useState(user?.phone || "");
  const [specialRequest, setSpecialRequest] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [bookingSent, setBookingSent] = useState(false);
  const [infoModal, setInfoModal] = useState(null);

  useEffect(() => {
    setActivePhotoIndex(0);
    setSelectedRoom(roomOptions[0]);
    setBookingSent(false);
  }, [hotel?.id, roomOptions]);

  useEffect(() => {
    if (user?.name && !guestName) setGuestName(user.name);
    if (user?.phone && !guestPhone) setGuestPhone(user.phone);
  }, [user?.name, user?.phone]);

  const dateValidation = useMemo(() => {
    const start = parseLocalDate(checkInDate);
    const end = parseLocalDate(checkOutDate);
    if (!start || !end) {
      return {
        valid: false,
        nights: 1,
        warning: "Use YYYY-MM-DD format for check-in and check-out dates.",
      };
    }
    const diffDays = Math.round(
      (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diffDays <= 0) {
      return {
        valid: false,
        nights: 1,
        warning: "Check-out date must be after check-in date.",
      };
    }
    return { valid: true, nights: diffDays, warning: "" };
  }, [checkInDate, checkOutDate]);

  if (!hotel) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyText}>Hotel not found.</Text>
          <Pressable onPress={onBack} style={styles.backBtnDark}>
            <Text style={styles.backBtnText}>← Back to Hotels</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const pricePerNight = Number(hotel.pricePerNight) || 1500;
  const nights = dateValidation.nights;
  const estimatedTotal = pricePerNight * nights * roomsCount;
  const displayLocation = hotel.location || `${hotel.city || "India"}${hotel.state ? `, ${hotel.state}` : ""}`;

  const handleOpenMaps = async () => {
    const query = encodeURIComponent(`${hotel.name || ""} ${displayLocation}`);
    const url = `https://www.google.com/maps/search/?api=1&query=${query}`;
    try {
      await Linking.openURL(url);
    } catch (_) {
      setInfoModal({
        title: "Maps Unavailable",
        msg: `Location: ${displayLocation}`,
      });
    }
  };

  const handleShareStay = async () => {
    try {
      await Share.share({
        title: hotel.name,
        message: `🏨 ${hotel.name}\n📍 ${displayLocation}\n💰 ₹${pricePerNight.toLocaleString(
          "en-IN"
        )} / night (${selectedRoom})\n\nBook on ToLetHub (Zero Brokerage)`,
      });
    } catch (_) {
      setInfoModal({
        title: "Could Not Share",
        msg: "Sharing is not available on this device right now.",
      });
    }
  };

  const handleConfirmBooking = async () => {
    const cleanPhone = guestPhone.replace(/\D/g, "");
    if (!guestName.trim() || cleanPhone.length < 10) {
      setInfoModal({
        title: "Missing Details",
        msg: "Please enter your full name and a valid 10-digit mobile number to send a booking request.",
      });
      return;
    }

    if (!dateValidation.valid) {
      setInfoModal({
        title: "Invalid Dates",
        msg: dateValidation.warning,
      });
      return;
    }

    setSubmitting(true);
    try {
      await onBookHotel?.({
        hotelId: hotel.id,
        hotelName: hotel.name,
        city: hotel.city || "",
        ownerId: hotel.ownerId || "starter-owner",
        guestName: guestName.trim(),
        guestPhone: guestPhone.trim(),
        checkInDate: checkInDate.trim(),
        checkOutDate: checkOutDate.trim(),
        nights,
        guestsCount,
        roomsCount,
        roomType: selectedRoom,
        specialRequest: specialRequest.trim(),
        estimatedTotal,
      });

      setBookingSent(true);
      setInfoModal({
        title: "Booking Request Sent! 🎉",
        msg: `Your request for ${hotel.name} (${nights} ${
          nights === 1 ? "night" : "nights"
        }, ₹${estimatedTotal.toLocaleString(
          "en-IN"
        )}) has been sent to the property owner.`,
        closeToBack: true,
      });
    } catch (_) {
      setInfoModal({
        title: "Booking Error",
        msg: "Could not send booking request right now. Please try WhatsApp below or try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleWhatsAppBooking = () => {
    const digits = (hotel.ownerPhone || "").replace(/\D/g, "");
    const phoneWithCode =
      digits.length === 10 ? `91${digits}` : digits || "919848011223";

    const msg = `Hi ${hotel.ownerName || "there"}, I would like to book *${
      hotel.name
    }* (${hotel.city || "India"}) via ToLetHub.\n\n• Room: ${selectedRoom}\n• Check-in: ${checkInDate}\n• Check-out: ${checkOutDate} (${nights} ${
      nights === 1 ? "night" : "nights"
    })\n• Guests: ${guestsCount} | Rooms: ${roomsCount}\n• Estimated Total: ₹${estimatedTotal.toLocaleString(
      "en-IN"
    )}\n• Name: ${guestName.trim() || "Guest"}\n• Phone: ${
      guestPhone.trim() || "Not provided"
    }`;

    const url = `https://wa.me/${phoneWithCode}?text=${encodeURIComponent(msg)}`;
    Linking.openURL(url).catch(() => {
      setInfoModal({
        title: "WhatsApp Unavailable",
        msg: `Please call or message the hotel directly at ${
          hotel.ownerPhone || "their listed number"
        }.`,
      });
    });
  };

  const handleCallHotel = () => {
    const tel = (hotel.ownerPhone || "+919848011223").replace(/[^0-9+]/g, "");
    Linking.openURL(`tel:${tel}`).catch(() => {
      setInfoModal({
        title: "Hotel Contact",
        msg: `Phone: ${hotel.ownerPhone || "+91 98480 11223"}`,
      });
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <StatusBar backgroundColor="#0F172A" barStyle="light-content" />

      {/* TOP BAR */}
      <View style={styles.topBar}>
        <View style={[styles.maxContainer, styles.topBarInner]}>
          <Pressable
            onPress={onBack}
            style={({ hovered }) => [
              styles.backBtn,
              hovered && { backgroundColor: "rgba(255,255,255,0.22)" },
            ]}
          >
            <Text style={styles.backBtnText}>← Hotels</Text>
          </Pressable>
          <Text style={styles.topTitle} numberOfLines={1}>
            {hotel.name}
          </Text>
          <View style={styles.catTopPill}>
            <Text style={styles.catTopText}>{hotel.category || "Stay"}</Text>
          </View>
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.scrollBody}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.maxContainer, isDesktop && styles.desktopGrid]}>
          {/* LEFT: PHOTO & HOTEL DETAILS */}
          <View style={[isDesktop && { flex: 1.35 }]}>
            <View style={styles.heroCard}>
              <Image
                source={{ uri: galleryImages[activePhotoIndex] || FALLBACK_HOTEL_IMAGE }}
                style={styles.heroImg}
              />
              {hotel.rating ? (
                <View style={styles.ratingBadge}>
                  <Text style={styles.ratingText}>★ {hotel.rating}</Text>
                </View>
              ) : null}
              {galleryImages.length > 1 && (
                <View style={styles.photoBadge}>
                  <Text style={styles.photoBadgeText}>
                    {activePhotoIndex + 1} / {galleryImages.length} photos
                  </Text>
                </View>
              )}
            </View>

            {galleryImages.length > 1 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.thumbRow}
                contentContainerStyle={{ gap: 8 }}
              >
                {galleryImages.map((uri, idx) => (
                  <Pressable
                    key={`${uri}-${idx}`}
                    onPress={() => setActivePhotoIndex(idx)}
                    style={[
                      styles.thumbWrap,
                      idx === activePhotoIndex && styles.thumbWrapActive,
                    ]}
                  >
                    <Image source={{ uri }} style={styles.thumbImg} />
                  </Pressable>
                ))}
              </ScrollView>
            )}

            <View style={styles.infoCard}>
              <Text style={styles.hotelName}>{hotel.name}</Text>
              <Text style={styles.hotelLoc}>📍 {displayLocation}</Text>

              <View style={styles.quickRow}>
                <Pressable onPress={handleOpenMaps} style={styles.quickChip}>
                  <Text style={styles.quickChipText}>🗺️ Open in Maps</Text>
                </Pressable>
                <Pressable onPress={handleShareStay} style={styles.quickChip}>
                  <Text style={styles.quickChipText}>📤 Share Stay</Text>
                </Pressable>
              </View>

              <View style={styles.checkRow}>
                <View style={styles.checkPill}>
                  <Text style={styles.checkLabel}>Check-in</Text>
                  <Text style={styles.checkValue}>
                    {hotel.checkInTime || "12:00 PM"}
                  </Text>
                </View>
                <View style={styles.checkPill}>
                  <Text style={styles.checkLabel}>Check-out</Text>
                  <Text style={styles.checkValue}>
                    {hotel.checkOutTime || "11:00 AM"}
                  </Text>
                </View>
                <View style={styles.checkPill}>
                  <Text style={styles.checkLabel}>Base Rate</Text>
                  <Text style={[styles.checkValue, { color: "#1D4ED8" }]}>
                    ₹{pricePerNight.toLocaleString("en-IN")}/night
                  </Text>
                </View>
              </View>

              {Array.isArray(hotel.amenities) && hotel.amenities.length > 0 && (
                <>
                  <Text style={styles.sectionTitle}>Amenities Included</Text>
                  <View style={styles.amenityWrap}>
                    {hotel.amenities.map((item) => (
                      <View key={item} style={styles.amenityChip}>
                        <Text style={styles.amenityChipText}>✓ {item}</Text>
                      </View>
                    ))}
                  </View>
                </>
              )}

              <Text style={styles.sectionTitle}>Host / Property Contact</Text>
              <View style={styles.hostRow}>
                <View>
                  <Text style={styles.hostName}>
                    {hotel.ownerName || "Property Manager"}
                  </Text>
                  <Text style={styles.hostPhone}>
                    📞 {hotel.ownerPhone || "+91 98480 11223"}
                  </Text>
                </View>
                <Pressable onPress={handleCallHotel} style={styles.callBtn}>
                  <Text style={styles.callBtnText}>Call</Text>
                </Pressable>
              </View>
            </View>
          </View>

          {/* RIGHT: BOOKING REQUEST CARD */}
          <View style={[isDesktop && { flex: 0.95 }]}>
            <View style={styles.bookingCard}>
              <View style={styles.bookingHeader}>
                <Text style={styles.bookingPrice}>
                  ₹{pricePerNight.toLocaleString("en-IN")}
                  <Text style={styles.bookingPerNight}> / night</Text>
                </Text>
                <Text style={styles.bookingSub}>
                  Instant request • Zero platform fees
                </Text>
              </View>

              <Text style={styles.label}>Select Room Type</Text>
              <View style={styles.roomWrap}>
                {roomOptions.map((rt) => {
                  const active = selectedRoom === rt;
                  return (
                    <Pressable
                      key={rt}
                      onPress={() => setSelectedRoom(rt)}
                      style={[styles.roomChip, active && styles.roomChipActive]}
                    >
                      <Text
                        style={[
                          styles.roomChipText,
                          active && styles.roomChipTextActive,
                        ]}
                      >
                        {rt}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.rowTwo}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Check-in (YYYY-MM-DD)</Text>
                  <TextInput
                    style={styles.input}
                    value={checkInDate}
                    onChangeText={setCheckInDate}
                    placeholder="2026-12-26"
                    placeholderTextColor="#94A3B8"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Check-out (YYYY-MM-DD)</Text>
                  <TextInput
                    style={styles.input}
                    value={checkOutDate}
                    onChangeText={setCheckOutDate}
                    placeholder="2026-12-27"
                    placeholderTextColor="#94A3B8"
                  />
                </View>
              </View>

              {dateValidation.warning ? (
                <Text style={styles.dateWarning}>⚠ {dateValidation.warning}</Text>
              ) : null}

              <View style={styles.rowTwo}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Guests</Text>
                  <View style={styles.counterBox}>
                    <Pressable
                      onPress={() =>
                        setGuestsCount((g) => (g > 1 ? g - 1 : 1))
                      }
                      style={styles.counterBtn}
                    >
                      <Text style={styles.counterBtnText}>−</Text>
                    </Pressable>
                    <Text style={styles.counterVal}>{guestsCount}</Text>
                    <Pressable
                      onPress={() =>
                        setGuestsCount((g) => (g < 12 ? g + 1 : 12))
                      }
                      style={styles.counterBtn}
                    >
                      <Text style={styles.counterBtnText}>+</Text>
                    </Pressable>
                  </View>
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Rooms</Text>
                  <View style={styles.counterBox}>
                    <Pressable
                      onPress={() => setRoomsCount((r) => (r > 1 ? r - 1 : 1))}
                      style={styles.counterBtn}
                    >
                      <Text style={styles.counterBtnText}>−</Text>
                    </Pressable>
                    <Text style={styles.counterVal}>{roomsCount}</Text>
                    <Pressable
                      onPress={() => setRoomsCount((r) => (r < 6 ? r + 1 : 6))}
                      style={styles.counterBtn}
                    >
                      <Text style={styles.counterBtnText}>+</Text>
                    </Pressable>
                  </View>
                </View>
              </View>

              <Text style={styles.label}>Your Full Name *</Text>
              <TextInput
                style={styles.input}
                value={guestName}
                onChangeText={setGuestName}
                placeholder="Enter your name"
                placeholderTextColor="#94A3B8"
              />

              <Text style={styles.label}>10-Digit Mobile Number *</Text>
              <TextInput
                style={styles.input}
                value={guestPhone}
                onChangeText={setGuestPhone}
                placeholder="9876543210"
                placeholderTextColor="#94A3B8"
                keyboardType="phone-pad"
              />

              <Text style={styles.label}>Special Request (Optional)</Text>
              <TextInput
                style={styles.input}
                value={specialRequest}
                onChangeText={setSpecialRequest}
                placeholder="Early check-in, extra bed..."
                placeholderTextColor="#94A3B8"
              />

              {/* PRICE BREAKDOWN */}
              <View style={styles.priceBox}>
                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>
                    ₹{pricePerNight.toLocaleString("en-IN")} × {nights}{" "}
                    {nights === 1 ? "night" : "nights"} × {roomsCount}{" "}
                    {roomsCount === 1 ? "room" : "rooms"}
                  </Text>
                  <Text style={styles.priceVal}>
                    ₹{estimatedTotal.toLocaleString("en-IN")}
                  </Text>
                </View>
                <View style={styles.priceDivider} />
                <View style={styles.priceRow}>
                  <Text style={styles.totalLabel}>Estimated Total</Text>
                  <Text style={styles.totalVal}>
                    ₹{estimatedTotal.toLocaleString("en-IN")}
                  </Text>
                </View>
                <Text style={styles.taxNote}>
                  Final room taxes (if applicable) are settled directly at check-in.
                </Text>
              </View>

              <Pressable
                onPress={handleConfirmBooking}
                disabled={submitting || bookingSent}
                style={({ hovered }) => [
                  styles.submitBtn,
                  bookingSent && { backgroundColor: "#10B981" },
                  hovered && !bookingSent && { backgroundColor: "#1E40AF" },
                  submitting && { opacity: 0.7 },
                ]}
              >
                {submitting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.submitBtnText}>
                    {bookingSent
                      ? "✓ Booking Request Sent"
                      : "Send Booking Request →"}
                  </Text>
                )}
              </Pressable>

              <Pressable
                onPress={handleWhatsAppBooking}
                style={({ hovered }) => [
                  styles.whatsappBtn,
                  hovered && { backgroundColor: "#047857" },
                ]}
              >
                <Text style={styles.whatsappBtnText}>💬 Book via WhatsApp</Text>
              </Pressable>
            </View>
          </View>
        </View>

        <View style={{ height: isMobile ? 92 : 36 }} />
      </ScrollView>

      {/* STICKY MOBILE BAR */}
      {isMobile && (
        <View style={styles.stickyBar}>
          <Pressable onPress={handleWhatsAppBooking} style={styles.stickyWaBtn}>
            <Text style={styles.stickyBtnText}>💬 WhatsApp</Text>
          </Pressable>
          <Pressable
            onPress={() => scrollRef.current?.scrollToEnd({ animated: true })}
            style={styles.stickyBookBtn}
          >
            <Text style={styles.stickyBtnText}>
              {bookingSent ? "✓ Requested" : "Request Stay →"}
            </Text>
          </Pressable>
        </View>
      )}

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
              onPress={() => {
                const goBack = infoModal?.closeToBack;
                setInfoModal(null);
                if (goBack) onBack?.();
              }}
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
  maxContainer: { width: "100%", maxWidth: 1160, alignSelf: "center" },
  topBar: {
    backgroundColor: "#0F172A",
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  topBarInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  backBtn: {
    backgroundColor: "rgba(255,255,255,0.12)",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  backBtnDark: {
    backgroundColor: "#0F172A",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 12,
  },
  backBtnText: { color: "#FFFFFF", fontWeight: "700", fontSize: 12 },
  topTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "900",
    flex: 1,
    textAlign: "center",
  },
  catTopPill: {
    backgroundColor: "#1E293B",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  catTopText: { color: "#93C5FD", fontSize: 11, fontWeight: "800" },

  emptyWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyText: { fontSize: 16, fontWeight: "800", color: "#334155" },

  scrollBody: { padding: 18 },
  desktopGrid: { flexDirection: "row", alignItems: "flex-start", gap: 20 },

  heroCard: {
    borderRadius: 18,
    overflow: "hidden",
    position: "relative",
    marginBottom: 10,
    backgroundColor: "#CBD5E1",
  },
  heroImg: { width: "100%", height: 280 },
  ratingBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: "#F59E0B",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  ratingText: { color: "#FFFFFF", fontSize: 12, fontWeight: "900" },
  photoBadge: {
    position: "absolute",
    bottom: 12,
    left: 12,
    backgroundColor: "rgba(15, 23, 42, 0.78)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  photoBadgeText: { color: "#FFFFFF", fontSize: 11, fontWeight: "700" },
  thumbRow: { marginBottom: 14 },
  thumbWrap: {
    width: 68,
    height: 48,
    borderRadius: 8,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "transparent",
  },
  thumbWrapActive: { borderColor: "#2563EB" },
  thumbImg: { width: "100%", height: "100%" },

  infoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 16,
  },
  hotelName: { fontSize: 22, fontWeight: "900", color: "#0F172A" },
  hotelLoc: { fontSize: 13.5, color: "#64748B", marginTop: 4 },

  quickRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  quickChip: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
  },
  quickChipText: { color: "#1D4ED8", fontSize: 11.5, fontWeight: "800" },

  checkRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 16,
  },
  checkPill: {
    flex: 1,
    minWidth: 100,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 11,
  },
  checkLabel: { fontSize: 10.5, fontWeight: "700", color: "#64748B" },
  checkValue: {
    fontSize: 13.5,
    fontWeight: "900",
    color: "#0F172A",
    marginTop: 2,
  },

  sectionTitle: {
    fontSize: 14.5,
    fontWeight: "900",
    color: "#0F172A",
    marginTop: 18,
    marginBottom: 8,
  },
  amenityWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  amenityChip: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 20,
  },
  amenityChipText: { color: "#1D4ED8", fontSize: 12, fontWeight: "700" },

  hostRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 12,
  },
  hostName: { fontSize: 14, fontWeight: "900", color: "#0F172A" },
  hostPhone: { fontSize: 12.5, color: "#475569", marginTop: 2 },
  callBtn: {
    backgroundColor: "#0F172A",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  callBtnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 12 },

  // BOOKING CARD
  bookingCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  bookingHeader: {
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    paddingBottom: 10,
    marginBottom: 4,
  },
  bookingPrice: { fontSize: 22, fontWeight: "900", color: "#1D4ED8" },
  bookingPerNight: { fontSize: 13, fontWeight: "500", color: "#64748B" },
  bookingSub: {
    fontSize: 11.5,
    color: "#10B981",
    fontWeight: "700",
    marginTop: 2,
  },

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
    paddingVertical: 10,
    fontSize: 13,
    color: "#0F172A",
  },
  dateWarning: {
    fontSize: 11.5,
    color: "#B45309",
    fontWeight: "700",
    marginTop: 6,
  },
  rowTwo: { flexDirection: "row", gap: 10 },
  roomWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  roomChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 9,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  roomChipActive: { backgroundColor: "#1D4ED8", borderColor: "#1D4ED8" },
  roomChipText: { fontSize: 12, fontWeight: "700", color: "#334155" },
  roomChipTextActive: { color: "#FFFFFF" },

  counterBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  counterBtn: {
    width: 28,
    height: 28,
    borderRadius: 7,
    backgroundColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
  },
  counterBtnText: { fontSize: 16, fontWeight: "900", color: "#0F172A" },
  counterVal: { fontSize: 14, fontWeight: "900", color: "#0F172A" },

  priceBox: {
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 12,
    marginTop: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  priceLabel: { fontSize: 12, color: "#475569", fontWeight: "600" },
  priceVal: { fontSize: 13, color: "#0F172A", fontWeight: "800" },
  priceDivider: {
    height: 1,
    backgroundColor: "#E2E8F0",
    marginVertical: 8,
  },
  totalLabel: { fontSize: 14, fontWeight: "900", color: "#0F172A" },
  totalVal: { fontSize: 17, fontWeight: "900", color: "#1D4ED8" },
  taxNote: { fontSize: 10.5, color: "#64748B", marginTop: 6 },

  submitBtn: {
    backgroundColor: "#1D4ED8",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 14,
  },
  submitBtnText: { color: "#FFFFFF", fontWeight: "900", fontSize: 14.5 },
  whatsappBtn: {
    backgroundColor: "#059669",
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  whatsappBtnText: { color: "#FFFFFF", fontWeight: "900", fontSize: 14 },

  stickyBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: "row",
    gap: 10,
  },
  stickyWaBtn: {
    flex: 1,
    backgroundColor: "#059669",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  stickyBookBtn: {
    flex: 1.3,
    backgroundColor: "#1D4ED8",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  stickyBtnText: { color: "#FFFFFF", fontWeight: "900", fontSize: 13 },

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
    borderRadius: 20,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0F172A",
    marginBottom: 8,
  },
  modalMsg: {
    fontSize: 13.5,
    color: "#475569",
    lineHeight: 20,
    marginBottom: 18,
  },
  modalOkBtn: {
    backgroundColor: "#1D4ED8",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  modalOkText: { color: "#FFFFFF", fontWeight: "800", fontSize: 13.5 },
});