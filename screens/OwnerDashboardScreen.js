import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Image,
  Modal,
  TextInput,
  Linking,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebaseConfig";

export default function OwnerDashboardScreen({
  user,
  myListings = [],
  myHotels = [],
  myEnquiries = [],
  myHotelBookings = [],
  onUpdateBookingStatus,
  onDeleteEnquiry,
  onUpdateListing,
  onDeleteListing,
  onUpdateHotel,
  onDeleteHotel,
  onUpdateProfile,
  onSwitchToTenant,
  onBack,
  onOpenPostProperty,
  onOpenPostHotel,
  onLogout,
}) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const isDesktop = width >= 980;

  const [currentPhone, setCurrentPhone] = useState(user?.phone || "");
  const [phoneModalVisible, setPhoneModalVisible] = useState(false);
  const [phoneInput, setPhoneInput] = useState(user?.phone || "");
  const [savingPhone, setSavingPhone] = useState(false);

  const [editingItem, setEditingItem] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editRent, setEditRent] = useState("");
  const [editPhone, setEditPhone] = useState("");

  const [editingHotel, setEditingHotel] = useState(null);
  const [editHotelName, setEditHotelName] = useState("");
  const [editHotelPrice, setEditHotelPrice] = useState("");
  const [editHotelPhone, setEditHotelPhone] = useState("");

  const [infoModal, setInfoModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteHotelTarget, setDeleteHotelTarget] = useState(null);
  const [deleteEnquiryTarget, setDeleteEnquiryTarget] = useState(null);

  useEffect(() => {
    setCurrentPhone(user?.phone || "");
    setPhoneInput(user?.phone || "");
  }, [user?.phone]);

  const displayName = user?.name || "Owner";
  const displayEmail = user?.email || "Not provided";
  const initial = displayName[0].toUpperCase();

  const handleSavePhone = async () => {
    const cleanPhone = phoneInput.replace(/[^0-9]/g, "");
    if (cleanPhone.length !== 10) {
      setInfoModal({
        title: "Invalid Number",
        msg: "Please enter a valid 10-digit mobile number.",
      });
      return;
    }

    setSavingPhone(true);
    try {
      if (user?.uid) {
        await setDoc(
          doc(db, "users", user.uid),
          { phone: cleanPhone, updatedAt: serverTimestamp() },
          { merge: true }
        );
      }
      setCurrentPhone(cleanPhone);
      onUpdateProfile?.({ phone: cleanPhone });
      setPhoneModalVisible(false);
      setInfoModal({
        title: "Mobile Number Saved",
        msg: `Your contact number (+91 ${cleanPhone}) has been updated.`,
      });
    } catch (_) {
      setInfoModal({
        title: "Could Not Save",
        msg: "Something went wrong while updating your mobile number.",
      });
    } finally {
      setSavingPhone(false);
    }
  };

  const handleSaveEdit = () => {
    if (!editingItem) return;
    const numericRent = parseInt(editRent.replace(/[^0-9]/g, ""), 10) || 0;
    if (!editTitle.trim() || numericRent <= 0) {
      setInfoModal({
        title: "Invalid Details",
        msg: "Please enter a valid property title and monthly rent.",
      });
      return;
    }
    onUpdateListing?.(editingItem.id, {
      title: editTitle.trim(),
      price: numericRent,
      priceLabel: `₹${numericRent.toLocaleString("en-IN")}`,
      ownerPhone: editPhone.trim(),
    });
    setEditingItem(null);
  };

  const handleSaveHotelEdit = () => {
    if (!editingHotel) return;
    const numericPrice =
      parseInt(editHotelPrice.replace(/[^0-9]/g, ""), 10) || 0;
    if (!editHotelName.trim() || numericPrice <= 0) {
      setInfoModal({
        title: "Invalid Details",
        msg: "Please enter a valid hotel name and nightly rate (₹).",
      });
      return;
    }
    onUpdateHotel?.(editingHotel.id, {
      name: editHotelName.trim(),
      pricePerNight: numericPrice,
      priceLabel: `₹${numericPrice.toLocaleString("en-IN")}`,
      ownerPhone: editHotelPhone.trim(),
    });
    setEditingHotel(null);
  };

  const handleCallNumber = async (phone, label = "Phone") => {
    const digits = (phone || "").replace(/[^0-9]/g, "");
    if (!digits) return;
    const number = digits.length === 10 ? `91${digits}` : digits;
    try {
      await Linking.openURL(`tel:+${number}`);
    } catch (_) {
      setInfoModal({ title: label, msg: `Phone: +${number}` });
    }
  };

  const handleWhatsApp = async (phone, message) => {
    const digits = (phone || "").replace(/[^0-9]/g, "");
    if (!digits) return;
    const number = digits.length === 10 ? `91${digits}` : digits;
    try {
      await Linking.openURL(
        `https://wa.me/${number}?text=${encodeURIComponent(message)}`
      );
    } catch (_) {
      setInfoModal({
        title: "WhatsApp Unavailable",
        msg: `Message manually on: +${number}`,
      });
    }
  };

  const getBookingBadgeStyle = (status) => {
    if (status === "confirmed") {
      return { bg: "#ECFDF5", color: "#065F46", label: "Confirmed" };
    }
    if (status === "cancelled") {
      return { bg: "#FEE2E2", color: "#991B1B", label: "Cancelled" };
    }
    return { bg: "#FEF3C7", color: "#92400E", label: "Pending" };
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#064E3B" barStyle="light-content" />

      {/* TOP BAR */}
      <View style={styles.topBar}>
        <View style={[styles.maxContainer, styles.topBarInner]}>
          <Pressable
            onPress={onBack}
            style={({ hovered }) => [
              styles.backBtn,
              hovered && { backgroundColor: "rgba(255,255,255,0.2)" },
            ]}
          >
            <Text style={styles.backBtnText}>← Home</Text>
          </Pressable>

          <Text style={styles.headerTitle}>Owner Dashboard</Text>

          <Pressable
            onPress={onOpenPostProperty}
            style={({ hovered }) => [
              styles.topPostBtn,
              hovered && { backgroundColor: "#059669" },
            ]}
          >
            <Text style={styles.topPostText}>
              {isMobile ? "＋ Post" : "＋ Post Property"}
            </Text>
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollBody}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.maxContainer, isDesktop && styles.desktopGrid]}>
          {/* LEFT COLUMN */}
          <View style={[isDesktop && { flex: 1 }]}>
            <View style={styles.profileCard}>
              <View style={styles.coverBanner}>
                <View style={styles.coverBadge}>
                  <Text style={styles.coverBadgeText}>🏡 Owner / Host Hub</Text>
                </View>
              </View>

              <View style={styles.profileBody}>
                <View style={styles.avatarWrap}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{initial}</Text>
                  </View>
                  <View style={styles.verifiedDot}>
                    <Text style={styles.verifiedDotText}>✓</Text>
                  </View>
                </View>

                <Text style={styles.userName}>{displayName}</Text>
                <Text style={styles.userEmail}>{displayEmail}</Text>

                {currentPhone ? (
                  <View style={styles.phoneRow}>
                    <Text style={styles.userPhone}>📞 +91 {currentPhone}</Text>
                    <Pressable
                      onPress={() => {
                        setPhoneInput(currentPhone);
                        setPhoneModalVisible(true);
                      }}
                    >
                      <Text style={styles.editPhoneLink}>Edit</Text>
                    </Pressable>
                  </View>
                ) : (
                  <Pressable
                    onPress={() => {
                      setPhoneInput("");
                      setPhoneModalVisible(true);
                    }}
                    style={styles.addPhoneBtn}
                  >
                    <Text style={styles.addPhoneBtnText}>
                      ＋ Add Mobile Number
                    </Text>
                  </Pressable>
                )}

                <View style={styles.roleBadge}>
                  <Text style={styles.roleBadgeText}>
                    🏡 Owner Account • Zero Brokerage
                  </Text>
                </View>
              </View>
            </View>

            {/* OWNER STATS */}
            <View style={styles.statsRow}>
              <Pressable onPress={onOpenPostProperty} style={styles.statCard}>
                <Text style={styles.statIcon}>🏠</Text>
                <Text style={styles.statNum}>{myListings.length}</Text>
                <Text style={styles.statLabel}>Rentals</Text>
              </Pressable>
              <Pressable onPress={onOpenPostHotel} style={styles.statCard}>
                <Text style={styles.statIcon}>🏨</Text>
                <Text style={styles.statNum}>{myHotels.length}</Text>
                <Text style={styles.statLabel}>Hotels</Text>
              </Pressable>
              <View style={styles.statCard}>
                <Text style={styles.statIcon}>📩</Text>
                <Text style={styles.statNum}>{myEnquiries.length}</Text>
                <Text style={styles.statLabel}>Enquiries</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statIcon}>🛎️</Text>
                <Text style={[styles.statNum, { color: "#1D4ED8" }]}>
                  {myHotelBookings.length}
                </Text>
                <Text style={styles.statLabel}>Requests</Text>
              </View>
            </View>

            {/* OWNER QUICK ACTIONS */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionHeading}>Quick Actions</Text>
              <Text style={styles.sectionSub}>
                Post listings free across any Indian city.
              </Text>

              <Pressable
                onPress={onOpenPostProperty}
                style={({ hovered }) => [
                  styles.actionRow,
                  hovered && styles.actionRowHover,
                ]}
              >
                <View
                  style={[styles.actionIconBox, { backgroundColor: "#ECFDF5" }]}
                >
                  <Text style={{ fontSize: 16 }}>➕</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.actionTitle}>
                    Post New Rental Property
                  </Text>
                  <Text style={styles.actionSub}>Flats, rooms, PGs & homes</Text>
                </View>
                <Text style={styles.actionArrow}>→</Text>
              </Pressable>

              <Pressable
                onPress={onOpenPostHotel}
                style={({ hovered }) => [
                  styles.actionRow,
                  { borderBottomWidth: 0 },
                  hovered && styles.actionRowHover,
                ]}
              >
                <View
                  style={[styles.actionIconBox, { backgroundColor: "#FEF3C7" }]}
                >
                  <Text style={{ fontSize: 16 }}>🏨</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.actionTitle}>
                    List a Hotel or Homestay
                  </Text>
                  <Text style={styles.actionSub}>
                    Short stays, resorts & dorms
                  </Text>
                </View>
                <Text style={styles.actionArrow}>→</Text>
              </Pressable>
            </View>

            {/* SWITCH BACK TO TENANT */}
            <Pressable
              onPress={onSwitchToTenant}
              style={({ hovered }) => [
                styles.switchPromoCard,
                hovered && { borderColor: "#2563EB" },
              ]}
            >
              <View style={styles.switchPromoIcon}>
                <Text style={{ fontSize: 20 }}>🔍</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.switchPromoTitle}>
                  Looking for a home or stay?
                </Text>
                <Text style={styles.switchPromoSub}>
                  Switch to your Tenant Dashboard to track bookings & sent
                  enquiries.
                </Text>
              </View>
              <Text style={styles.switchPromoArrow}>Open →</Text>
            </Pressable>
          </View>

          {/* RIGHT COLUMN */}
          <View style={[isDesktop && { flex: 1.2 }]}>
            {/* MY POSTED LISTINGS */}
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeaderRow}>
                <View>
                  <Text style={styles.sectionHeading}>My Posted Listings</Text>
                  <Text style={styles.sectionSub}>
                    Edit rent, mark as rented out, or track views & calls.
                  </Text>
                </View>
                <Pressable
                  onPress={onOpenPostProperty}
                  style={styles.smallAddBtn}
                >
                  <Text style={styles.smallAddBtnText}>＋ Post</Text>
                </Pressable>
              </View>

              {myListings.length === 0 ? (
                <View style={styles.emptyBox}>
                  <Text style={{ fontSize: 24, marginBottom: 4 }}>🏘️</Text>
                  <Text style={styles.emptyTitle}>
                    No properties posted yet
                  </Text>
                  <Text style={styles.emptySub}>
                    List your flat, room, or PG for free across India.
                  </Text>
                </View>
              ) : (
                myListings.map((item) => {
                  const isRented = item.status === "rented";
                  const isFlagged = !!item.flagged;
                  return (
                    <View key={item.id} style={styles.listingItem}>
                      <Image
                        source={{ uri: item.image }}
                        style={styles.listingThumb}
                      />
                      <View style={{ flex: 1 }}>
                        <View style={styles.listingTopRow}>
                          <Text style={styles.listingTitle} numberOfLines={1}>
                            {item.title}
                          </Text>
                          <View style={{ flexDirection: "row", gap: 4 }}>
                            {isFlagged && (
                              <View style={styles.statusPillFlagged}>
                                <Text style={styles.statusPillFlaggedText}>
                                  Flagged
                                </Text>
                              </View>
                            )}
                            <View
                              style={[
                                styles.statusPill,
                                isRented && styles.statusPillRented,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.statusPillText,
                                  isRented && { color: "#991B1B" },
                                ]}
                              >
                                {isRented ? "Rented Out" : "Available"}
                              </Text>
                            </View>
                          </View>
                        </View>
                        <Text style={styles.listingMeta} numberOfLines={1}>
                          📍 {item.location || item.city} •{" "}
                          {item.priceLabel || `₹${item.price}`} /mo
                        </Text>

                        {/* ENGAGEMENT STATS */}
                        <View style={styles.metricsRow}>
                          <Text style={styles.metricText}>
                            👁️ {item.viewsCount || 0} views
                          </Text>
                          <Text style={styles.metricDot}>•</Text>
                          <Text style={styles.metricText}>
                            📞 {item.callsCount || 0} calls/WhatsApp
                          </Text>
                        </View>

                        <View style={styles.listingActionsRow}>
                          <Pressable
                            onPress={() => {
                              setEditingItem(item);
                              setEditTitle(item.title || "");
                              setEditRent(String(item.price || ""));
                              setEditPhone(
                                item.ownerPhone || currentPhone || ""
                              );
                            }}
                            style={styles.miniActionBtn}
                          >
                            <Text style={styles.miniActionText}>✏️ Edit</Text>
                          </Pressable>
                          <Pressable
                            onPress={() =>
                              onUpdateListing?.(item.id, {
                                status: isRented ? "available" : "rented",
                              })
                            }
                            style={[
                              styles.miniActionBtn,
                              {
                                backgroundColor: isRented
                                  ? "#ECFDF5"
                                  : "#FEF3C7",
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.miniActionText,
                                { color: isRented ? "#065F46" : "#92400E" },
                              ]}
                            >
                              {isRented ? "✓ Mark Available" : "🔒 Mark Rented"}
                            </Text>
                          </Pressable>
                          <Pressable
                            onPress={() => setDeleteTarget(item)}
                            style={[
                              styles.miniActionBtn,
                              { backgroundColor: "#FEF2F2" },
                            ]}
                          >
                            <Text
                              style={[
                                styles.miniActionText,
                                { color: "#DC2626" },
                              ]}
                            >
                              🗑️ Delete
                            </Text>
                          </Pressable>
                        </View>
                      </View>
                    </View>
                  );
                })
              )}
            </View>

            {/* MY LISTED HOTELS */}
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeaderRow}>
                <View>
                  <Text style={styles.sectionHeading}>My Listed Hotels</Text>
                  <Text style={styles.sectionSub}>
                    Edit nightly rate, mark sold out, or remove stays.
                  </Text>
                </View>
                <Pressable
                  onPress={onOpenPostHotel}
                  style={styles.smallAddBtn}
                >
                  <Text style={styles.smallAddBtnText}>＋ Add</Text>
                </Pressable>
              </View>

              {myHotels.length === 0 ? (
                <View style={styles.emptyBox}>
                  <Text style={{ fontSize: 24, marginBottom: 4 }}>🏨</Text>
                  <Text style={styles.emptyTitle}>No hotels listed yet</Text>
                  <Text style={styles.emptySub}>
                    List your hotel, homestay, or resort for free across India.
                  </Text>
                </View>
              ) : (
                myHotels.map((hotel) => {
                  const isUnavailable = hotel.status === "unavailable";
                  return (
                    <View key={hotel.id} style={styles.listingItem}>
                      <Image
                        source={{ uri: hotel.image }}
                        style={styles.listingThumb}
                      />
                      <View style={{ flex: 1 }}>
                        <View style={styles.listingTopRow}>
                          <Text style={styles.listingTitle} numberOfLines={1}>
                            {hotel.name}
                          </Text>
                          <View
                            style={[
                              styles.statusPill,
                              isUnavailable && styles.statusPillRented,
                            ]}
                          >
                            <Text
                              style={[
                                styles.statusPillText,
                                isUnavailable && { color: "#991B1B" },
                              ]}
                            >
                              {isUnavailable ? "Sold Out" : "Available"}
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.listingMeta} numberOfLines={1}>
                          📍 {hotel.location || hotel.city} •{" "}
                          {hotel.priceLabel || `₹${hotel.pricePerNight}`} /night
                        </Text>
                        <View style={styles.listingActionsRow}>
                          <Pressable
                            onPress={() => {
                              setEditingHotel(hotel);
                              setEditHotelName(hotel.name || "");
                              setEditHotelPrice(
                                String(hotel.pricePerNight || "")
                              );
                              setEditHotelPhone(
                                hotel.ownerPhone || currentPhone || ""
                              );
                            }}
                            style={styles.miniActionBtn}
                          >
                            <Text style={styles.miniActionText}>✏️ Edit</Text>
                          </Pressable>
                          <Pressable
                            onPress={() =>
                              onUpdateHotel?.(hotel.id, {
                                status: isUnavailable
                                  ? "available"
                                  : "unavailable",
                              })
                            }
                            style={[
                              styles.miniActionBtn,
                              {
                                backgroundColor: isUnavailable
                                  ? "#ECFDF5"
                                  : "#FEF3C7",
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.miniActionText,
                                {
                                  color: isUnavailable ? "#065F46" : "#92400E",
                                },
                              ]}
                            >
                              {isUnavailable
                                ? "✓ Mark Available"
                                : "🔒 Mark Sold Out"}
                            </Text>
                          </Pressable>
                          <Pressable
                            onPress={() => setDeleteHotelTarget(hotel)}
                            style={[
                              styles.miniActionBtn,
                              { backgroundColor: "#FEF2F2" },
                            ]}
                          >
                            <Text
                              style={[
                                styles.miniActionText,
                                { color: "#DC2626" },
                              ]}
                            >
                              🗑️ Delete
                            </Text>
                          </Pressable>
                        </View>
                      </View>
                    </View>
                  );
                })
              )}
            </View>

            {/* RECEIVED ENQUIRIES */}
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeaderRow}>
                <View>
                  <Text style={styles.sectionHeading}>Received Enquiries</Text>
                  <Text style={styles.sectionSub}>
                    Messages sent by tenants for your posted properties.
                  </Text>
                </View>
                <View style={styles.countBadge}>
                  <Text style={styles.countBadgeText}>
                    {myEnquiries.length}
                  </Text>
                </View>
              </View>

              {myEnquiries.length === 0 ? (
                <View style={styles.emptyBox}>
                  <Text style={{ fontSize: 24, marginBottom: 4 }}>📭</Text>
                  <Text style={styles.emptyTitle}>No enquiries yet</Text>
                  <Text style={styles.emptySub}>
                    When a tenant sends an enquiry, it will show up here.
                  </Text>
                </View>
              ) : (
                myEnquiries.map((enq) => (
                  <View key={enq.id} style={styles.itemRow}>
                    <View style={styles.listingTopRow}>
                      <Text style={styles.listingTitle}>
                        👤 {enq.tenantName || "Interested Tenant"}
                      </Text>
                      <Text style={styles.itemPropTag} numberOfLines={1}>
                        {enq.propertyTitle}
                      </Text>
                    </View>
                    {enq.tenantPhone ? (
                      <Text style={styles.itemMeta}>📞 {enq.tenantPhone}</Text>
                    ) : null}
                    <Text style={styles.itemMessage}>{enq.message}</Text>
                    <View style={styles.listingActionsRow}>
                      {enq.tenantPhone ? (
                        <>
                          <Pressable
                            onPress={() =>
                              handleCallNumber(enq.tenantPhone, "Tenant Phone")
                            }
                            style={[
                              styles.miniActionBtn,
                              { backgroundColor: "#EFF6FF" },
                            ]}
                          >
                            <Text
                              style={[
                                styles.miniActionText,
                                { color: "#1D4ED8" },
                              ]}
                            >
                              📞 Call
                            </Text>
                          </Pressable>
                          <Pressable
                            onPress={() =>
                              handleWhatsApp(
                                enq.tenantPhone,
                                `Hi ${enq.tenantName || "there"}, thanks for your enquiry on ToLetHub about "${enq.propertyTitle}".`
                              )
                            }
                            style={[
                              styles.miniActionBtn,
                              { backgroundColor: "#ECFDF5" },
                            ]}
                          >
                            <Text
                              style={[
                                styles.miniActionText,
                                { color: "#065F46" },
                              ]}
                            >
                              💬 WhatsApp
                            </Text>
                          </Pressable>
                        </>
                      ) : null}
                      <Pressable
                        onPress={() => setDeleteEnquiryTarget(enq)}
                        style={[
                          styles.miniActionBtn,
                          { backgroundColor: "#FEF2F2" },
                        ]}
                      >
                        <Text
                          style={[styles.miniActionText, { color: "#DC2626" }]}
                        >
                          🗑️ Delete
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                ))
              )}
            </View>

            {/* HOTEL BOOKING REQUESTS */}
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeaderRow}>
                <View>
                  <Text style={styles.sectionHeading}>
                    Hotel Booking Requests
                  </Text>
                  <Text style={styles.sectionSub}>
                    Confirm or cancel incoming check-in requests.
                  </Text>
                </View>
                <View
                  style={[styles.countBadge, { backgroundColor: "#EFF6FF" }]}
                >
                  <Text style={[styles.countBadgeText, { color: "#1D4ED8" }]}>
                    {myHotelBookings.length}
                  </Text>
                </View>
              </View>

              {myHotelBookings.length === 0 ? (
                <View style={styles.emptyBox}>
                  <Text style={{ fontSize: 24, marginBottom: 4 }}>🏨</Text>
                  <Text style={styles.emptyTitle}>No hotel bookings yet</Text>
                  <Text style={styles.emptySub}>
                    Incoming short-stay booking requests will appear here.
                  </Text>
                </View>
              ) : (
                myHotelBookings.map((booking) => {
                  const badge = getBookingBadgeStyle(booking.status);
                  return (
                    <View key={booking.id} style={styles.itemRow}>
                      <View style={styles.listingTopRow}>
                        <Text style={styles.listingTitle} numberOfLines={1}>
                          🏨 {booking.hotelName || "Hotel Stay"}
                        </Text>
                        <View
                          style={[
                            styles.statusPill,
                            { backgroundColor: badge.bg },
                          ]}
                        >
                          <Text
                            style={[
                              styles.statusPillText,
                              { color: badge.color },
                            ]}
                          >
                            {badge.label}
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.itemMeta}>
                        👤 {booking.guestName || "Guest"}
                        {booking.guestPhone ? ` • 📞 ${booking.guestPhone}` : ""}
                      </Text>
                      <Text style={styles.itemMeta}>
                        📅 {booking.checkInDate} → {booking.checkOutDate} (
                        {booking.nights || 1} night(s))
                      </Text>
                      <Text style={styles.itemTotal}>
                        Estimated Total: ₹
                        {Number(booking.estimatedTotal || 0).toLocaleString(
                          "en-IN"
                        )}
                      </Text>
                      <View style={styles.listingActionsRow}>
                        {booking.guestPhone ? (
                          <Pressable
                            onPress={() =>
                              handleCallNumber(
                                booking.guestPhone,
                                "Guest Phone"
                              )
                            }
                            style={[
                              styles.miniActionBtn,
                              { backgroundColor: "#EFF6FF" },
                            ]}
                          >
                            <Text
                              style={[
                                styles.miniActionText,
                                { color: "#1D4ED8" },
                              ]}
                            >
                              📞 Call
                            </Text>
                          </Pressable>
                        ) : null}
                        {booking.status !== "confirmed" && (
                          <Pressable
                            onPress={() =>
                              onUpdateBookingStatus?.(booking.id, "confirmed")
                            }
                            style={[
                              styles.miniActionBtn,
                              { backgroundColor: "#ECFDF5" },
                            ]}
                          >
                            <Text
                              style={[
                                styles.miniActionText,
                                { color: "#065F46" },
                              ]}
                            >
                              ✓ Confirm
                            </Text>
                          </Pressable>
                        )}
                        {booking.status !== "cancelled" && (
                          <Pressable
                            onPress={() =>
                              onUpdateBookingStatus?.(booking.id, "cancelled")
                            }
                            style={[
                              styles.miniActionBtn,
                              { backgroundColor: "#FEF2F2" },
                            ]}
                          >
                            <Text
                              style={[
                                styles.miniActionText,
                                { color: "#DC2626" },
                              ]}
                            >
                              ✕ Cancel
                            </Text>
                          </Pressable>
                        )}
                      </View>
                    </View>
                  );
                })
              )}
            </View>

            <Pressable
              onPress={onLogout}
              style={({ hovered }) => [
                styles.logoutBtn,
                hovered && { backgroundColor: "#FEE2E2" },
              ]}
            >
              <Text style={styles.logoutBtnText}>Log Out from ToLetHub</Text>
            </Pressable>
          </View>
        </View>
        <View style={{ height: 28 }} />
      </ScrollView>

      {/* PHONE MODAL */}
      <Modal
        visible={phoneModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPhoneModalVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setPhoneModalVisible(false)}
        >
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalTitle}>
              {currentPhone ? "Update Mobile Number" : "Add Mobile Number"}
            </Text>
            <TextInput
              style={styles.modalInput}
              value={phoneInput}
              onChangeText={setPhoneInput}
              keyboardType="phone-pad"
              maxLength={10}
              placeholder="e.g., 9876543210"
              editable={!savingPhone}
            />
            <View style={styles.modalBtnsRow}>
              <Pressable
                onPress={() => setPhoneModalVisible(false)}
                style={styles.modalCancelBtn}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable onPress={handleSavePhone} style={styles.modalSaveBtn}>
                {savingPhone ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.modalSaveText}>Save Number</Text>
                )}
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* EDIT RENTAL MODAL */}
      <Modal
        visible={!!editingItem}
        transparent
        animationType="fade"
        onRequestClose={() => setEditingItem(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setEditingItem(null)}
        >
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalTitle}>Edit Property Listing</Text>
            <Text style={styles.modalLabel}>Title</Text>
            <TextInput
              style={styles.modalInput}
              value={editTitle}
              onChangeText={setEditTitle}
            />
            <Text style={styles.modalLabel}>Monthly Rent (₹)</Text>
            <TextInput
              style={styles.modalInput}
              value={editRent}
              onChangeText={setEditRent}
              keyboardType="numeric"
            />
            <Text style={styles.modalLabel}>Contact Phone</Text>
            <TextInput
              style={styles.modalInput}
              value={editPhone}
              onChangeText={setEditPhone}
              keyboardType="phone-pad"
            />
            <View style={styles.modalBtnsRow}>
              <Pressable
                onPress={() => setEditingItem(null)}
                style={styles.modalCancelBtn}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable onPress={handleSaveEdit} style={styles.modalSaveBtn}>
                <Text style={styles.modalSaveText}>Save Changes</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* EDIT HOTEL MODAL */}
      <Modal
        visible={!!editingHotel}
        transparent
        animationType="fade"
        onRequestClose={() => setEditingHotel(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setEditingHotel(null)}
        >
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalTitle}>Edit Hotel Listing</Text>
            <Text style={styles.modalLabel}>Hotel Name</Text>
            <TextInput
              style={styles.modalInput}
              value={editHotelName}
              onChangeText={setEditHotelName}
            />
            <Text style={styles.modalLabel}>Price Per Night (₹)</Text>
            <TextInput
              style={styles.modalInput}
              value={editHotelPrice}
              onChangeText={setEditHotelPrice}
              keyboardType="numeric"
            />
            <Text style={styles.modalLabel}>Contact Phone</Text>
            <TextInput
              style={styles.modalInput}
              value={editHotelPhone}
              onChangeText={setEditHotelPhone}
              keyboardType="phone-pad"
            />
            <View style={styles.modalBtnsRow}>
              <Pressable
                onPress={() => setEditingHotel(null)}
                style={styles.modalCancelBtn}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleSaveHotelEdit}
                style={styles.modalSaveBtn}
              >
                <Text style={styles.modalSaveText}>Save Changes</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* DELETE MODALS */}
      <Modal
        visible={!!deleteTarget}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteTarget(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setDeleteTarget(null)}
        >
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalTitle}>Delete Listing</Text>
            <Text style={styles.modalMessage}>
              Permanently remove "{deleteTarget?.title}"?
            </Text>
            <View style={styles.modalBtnsRow}>
              <Pressable
                onPress={() => setDeleteTarget(null)}
                style={styles.modalCancelBtn}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  onDeleteListing?.(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                style={styles.modalDeleteBtn}
              >
                <Text style={styles.modalSaveText}>Delete</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={!!deleteHotelTarget}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteHotelTarget(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setDeleteHotelTarget(null)}
        >
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalTitle}>Delete Hotel</Text>
            <Text style={styles.modalMessage}>
              Permanently remove "{deleteHotelTarget?.name}"?
            </Text>
            <View style={styles.modalBtnsRow}>
              <Pressable
                onPress={() => setDeleteHotelTarget(null)}
                style={styles.modalCancelBtn}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  onDeleteHotel?.(deleteHotelTarget.id);
                  setDeleteHotelTarget(null);
                }}
                style={styles.modalDeleteBtn}
              >
                <Text style={styles.modalSaveText}>Delete</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={!!deleteEnquiryTarget}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteEnquiryTarget(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setDeleteEnquiryTarget(null)}
        >
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalTitle}>Delete Enquiry</Text>
            <Text style={styles.modalMessage}>
              Remove this enquiry from "{deleteEnquiryTarget?.tenantName}"?
            </Text>
            <View style={styles.modalBtnsRow}>
              <Pressable
                onPress={() => setDeleteEnquiryTarget(null)}
                style={styles.modalCancelBtn}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  onDeleteEnquiry?.(deleteEnquiryTarget.id);
                  setDeleteEnquiryTarget(null);
                }}
                style={styles.modalDeleteBtn}
              >
                <Text style={styles.modalSaveText}>Delete</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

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
            <Text style={styles.modalMessage}>{infoModal?.msg}</Text>
            <Pressable
              onPress={() => setInfoModal(null)}
              style={styles.modalSaveBtn}
            >
              <Text style={styles.modalSaveText}>Got It</Text>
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
    backgroundColor: "#064E3B",
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  topBarInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backBtn: {
    backgroundColor: "rgba(255,255,255,0.14)",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  backBtnText: { color: "#FFFFFF", fontWeight: "700", fontSize: 12 },
  headerTitle: { color: "#FFFFFF", fontSize: 17, fontWeight: "900" },
  topPostBtn: {
    backgroundColor: "#10B981",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  topPostText: { color: "#FFFFFF", fontWeight: "800", fontSize: 12 },
  scrollBody: { padding: 18 },
  desktopGrid: { flexDirection: "row", alignItems: "flex-start", gap: 20 },
  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  coverBanner: {
    height: 92,
    backgroundColor: "#064E3B",
    padding: 14,
    alignItems: "flex-end",
  },
  coverBadge: {
    backgroundColor: "rgba(255,255,255,0.16)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  coverBadgeText: { color: "#ECFDF5", fontSize: 10.5, fontWeight: "700" },
  profileBody: { alignItems: "center", paddingHorizontal: 20, paddingBottom: 22 },
  avatarWrap: { marginTop: -42, position: "relative" },
  avatar: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: "#059669",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 4,
    borderColor: "#FFFFFF",
  },
  avatarText: { color: "#FFFFFF", fontSize: 32, fontWeight: "900" },
  verifiedDot: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#10B981",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  verifiedDotText: { color: "#FFFFFF", fontSize: 11, fontWeight: "900" },
  userName: { fontSize: 21, fontWeight: "900", color: "#0F172A", marginTop: 10 },
  userEmail: { fontSize: 13, color: "#64748B", marginTop: 2 },
  phoneRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 6 },
  userPhone: { fontSize: 12.5, color: "#334155", fontWeight: "700" },
  editPhoneLink: { fontSize: 12, color: "#059669", fontWeight: "800" },
  addPhoneBtn: {
    marginTop: 8,
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  addPhoneBtnText: { color: "#065F46", fontSize: 11.5, fontWeight: "800" },
  roleBadge: {
    marginTop: 12,
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  roleBadgeText: { fontSize: 12, fontWeight: "800", color: "#065F46" },
  statsRow: { flexDirection: "row", gap: 8, marginTop: 14 },
  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  statIcon: { fontSize: 17, marginBottom: 4 },
  statNum: { fontSize: 17, fontWeight: "900", color: "#059669" },
  statLabel: {
    fontSize: 10.5,
    color: "#64748B",
    fontWeight: "700",
    marginTop: 2,
    textAlign: "center",
  },
  switchPromoCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#EFF6FF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1.5,
    borderColor: "#BFDBFE",
  },
  switchPromoIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  switchPromoTitle: { fontSize: 13.5, fontWeight: "900", color: "#1D4ED8" },
  switchPromoSub: {
    fontSize: 11.5,
    color: "#1E40AF",
    marginTop: 2,
    lineHeight: 16,
  },
  switchPromoArrow: { fontSize: 12, fontWeight: "900", color: "#1D4ED8" },
  sectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 18,
    marginTop: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
  },
  sectionHeading: { fontSize: 16, fontWeight: "900", color: "#0F172A" },
  sectionSub: { fontSize: 12, color: "#64748B", marginTop: 2, marginBottom: 12 },
  smallAddBtn: {
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  smallAddBtnText: { color: "#065F46", fontSize: 11.5, fontWeight: "800" },
  countBadge: {
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  countBadgeText: { color: "#065F46", fontSize: 12, fontWeight: "900" },
  emptyBox: {
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 18,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  emptyTitle: { fontSize: 13.5, fontWeight: "800", color: "#0F172A" },
  emptySub: { fontSize: 11.5, color: "#64748B", marginTop: 2, textAlign: "center" },
  listingItem: {
    flexDirection: "row",
    gap: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  listingThumb: {
    width: 68,
    height: 68,
    borderRadius: 10,
    backgroundColor: "#E2E8F0",
  },
  listingTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  listingTitle: { fontSize: 13.5, fontWeight: "800", color: "#0F172A", flex: 1 },
  statusPill: {
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusPillRented: { backgroundColor: "#FEE2E2" },
  statusPillText: { fontSize: 10, fontWeight: "800", color: "#065F46" },
  statusPillFlagged: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusPillFlaggedText: { fontSize: 10, fontWeight: "800", color: "#92400E" },
  listingMeta: { fontSize: 11.5, color: "#64748B", marginTop: 2 },
  metricsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 5,
    backgroundColor: "#F8FAFC",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  metricText: { fontSize: 11, fontWeight: "700", color: "#334155" },
  metricDot: { fontSize: 11, color: "#94A3B8" },
  listingActionsRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 8 },
  miniActionBtn: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 7,
  },
  miniActionText: { fontSize: 11, fontWeight: "700", color: "#0F172A" },
  itemRow: {
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  itemPropTag: {
    fontSize: 11,
    fontWeight: "700",
    color: "#1D4ED8",
    maxWidth: "50%",
  },
  itemMeta: { fontSize: 12, color: "#334155", marginTop: 3, fontWeight: "600" },
  itemTotal: { fontSize: 12.5, color: "#1D4ED8", fontWeight: "900", marginTop: 4 },
  itemMessage: { fontSize: 12.5, color: "#334155", lineHeight: 18, marginTop: 5 },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    borderRadius: 10,
  },
  actionRowHover: { backgroundColor: "#F8FAFC" },
  actionIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  actionTitle: { fontSize: 13.5, fontWeight: "800", color: "#0F172A" },
  actionSub: { fontSize: 11.5, color: "#64748B", marginTop: 1 },
  actionArrow: { fontSize: 16, fontWeight: "800", color: "#059669" },
  logoutBtn: {
    marginTop: 14,
    backgroundColor: "#FEF2F2",
    borderWidth: 1.5,
    borderColor: "#FECACA",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  logoutBtnText: { color: "#DC2626", fontSize: 14, fontWeight: "900" },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,0.7)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 20,
  },
  modalTitle: { fontSize: 17, fontWeight: "900", color: "#0F172A", marginBottom: 8 },
  modalMessage: { fontSize: 13.5, color: "#475569", lineHeight: 20, marginBottom: 14 },
  modalLabel: { fontSize: 12, fontWeight: "700", color: "#334155", marginTop: 10, marginBottom: 4 },
  modalInput: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: "#0F172A",
  },
  modalBtnsRow: { flexDirection: "row", gap: 10, marginTop: 16 },
  modalCancelBtn: {
    flex: 1,
    backgroundColor: "#F1F5F9",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  modalCancelText: { fontSize: 13, fontWeight: "800", color: "#475569" },
  modalSaveBtn: {
    flex: 1,
    backgroundColor: "#059669",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  modalDeleteBtn: {
    flex: 1,
    backgroundColor: "#DC2626",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  modalSaveText: { fontSize: 13, fontWeight: "800", color: "#FFFFFF" },
});