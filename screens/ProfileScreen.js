import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Switch,
  StatusBar,
  Image,
  Modal,
  TextInput,
  Linking,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProfileScreen({
  user,
  savedCount = 0,
  myListingsCount = 0,
  myListings = [],
  myEnquiries = [],
  myHotelBookings = [],
  onUpdateBookingStatus,
  onDeleteEnquiry,
  onUpdateListing,
  onDeleteListing,
  onBack,
  onOpenPostProperty,
  onLogout,
}) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const isDesktop = width >= 980;

  const [accountMode, setAccountMode] = useState("tenant"); // "tenant" | "owner"
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [whatsappContact, setWhatsappContact] = useState(true);

  // Edit Listing Modal State
  const [editingItem, setEditingItem] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editRent, setEditRent] = useState("");
  const [editPhone, setEditPhone] = useState("");

  // Web-safe Modals (replaces Alert.alert)
  const [infoModal, setInfoModal] = useState(null); // { title, msg }
  const [deleteTarget, setDeleteTarget] = useState(null); // listing to delete
  const [deleteEnquiryTarget, setDeleteEnquiryTarget] = useState(null); // enquiry to delete

  const displayName = user?.name || "Explorer";
  const displayEmail = user?.email || "Not provided";
  const displayPhone = user?.phone || "";
  const initial = displayName[0].toUpperCase();

  const totalListings =
    myListings.length > 0 ? myListings.length : myListingsCount;

  const handleInfoPopup = (title, msg) => {
    setInfoModal({ title, msg });
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setEditTitle(item.title || "");
    setEditRent(String(item.price || ""));
    setEditPhone(item.ownerPhone || user?.phone || "");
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

  const handleToggleStatus = (item) => {
    const nextStatus = item.status === "rented" ? "available" : "rented";
    onUpdateListing?.(item.id, { status: nextStatus });
  };

  const handleConfirmDelete = (item) => {
    setDeleteTarget(item);
  };

  const executeDelete = () => {
    if (deleteTarget) {
      onDeleteListing?.(deleteTarget.id);
      setDeleteTarget(null);
    }
  };

  const executeDeleteEnquiry = () => {
    if (deleteEnquiryTarget) {
      onDeleteEnquiry?.(deleteEnquiryTarget.id);
      setDeleteEnquiryTarget(null);
    }
  };

  const handleCallNumber = async (phone, label = "Phone") => {
    const digits = (phone || "").replace(/[^0-9]/g, "");
    if (!digits) {
      setInfoModal({
        title: "No Phone Provided",
        msg: `No contact number was provided for this ${label.toLowerCase()}.`,
      });
      return;
    }
    const number = digits.length === 10 ? `91${digits}` : digits;
    const telUrl = `tel:+${number}`;
    try {
      const supported = await Linking.canOpenURL(telUrl);
      if (supported) {
        await Linking.openURL(telUrl);
      } else {
        setInfoModal({ title: label, msg: `Phone: +${number}` });
      }
    } catch (_) {
      setInfoModal({ title: label, msg: `Phone: +${number}` });
    }
  };

  const handleWhatsAppTenant = async (enq) => {
    const digits = (enq.tenantPhone || "").replace(/[^0-9]/g, "");
    if (!digits) {
      setInfoModal({
        title: "No Phone Provided",
        msg: "This tenant did not leave a WhatsApp number.",
      });
      return;
    }
    const number = digits.length === 10 ? `91${digits}` : digits;
    const text = encodeURIComponent(
      `Hi ${enq.tenantName || "there"}, thanks for your enquiry on ToLetHub about "${enq.propertyTitle}".`
    );
    const waUrl = `https://wa.me/${number}?text=${text}`;
    try {
      await Linking.openURL(waUrl);
    } catch (_) {
      setInfoModal({
        title: "WhatsApp Unavailable",
        msg: `Message manually on: +${number}`,
      });
    }
  };

  const handleWhatsAppGuest = async (booking) => {
    const digits = (booking.guestPhone || "").replace(/[^0-9]/g, "");
    if (!digits) {
      setInfoModal({
        title: "No Phone Provided",
        msg: "This guest did not leave a WhatsApp number.",
      });
      return;
    }
    const number = digits.length === 10 ? `91${digits}` : digits;
    const text = encodeURIComponent(
      `Hi ${booking.guestName || "there"}, regarding your ToLetHub stay request at "${booking.hotelName}" (${booking.checkInDate} to ${booking.checkOutDate}, ${booking.roomType || "Room"}).`
    );
    const waUrl = `https://wa.me/${number}?text=${text}`;
    try {
      await Linking.openURL(waUrl);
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
      <StatusBar backgroundColor="#0F172A" barStyle="light-content" />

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

          <Text style={styles.headerTitle}>My Account</Text>

          <Pressable
            onPress={onOpenPostProperty}
            style={({ hovered }) => [
              styles.topPostBtn,
              hovered && { backgroundColor: "#2563EB" },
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
          {/* LEFT COLUMN: IDENTITY + STATS + MODE */}
          <View style={[isDesktop && { flex: 1.05 }]}>
            {/* HERO PROFILE CARD */}
            <View style={styles.profileCard}>
              <View style={styles.coverBanner}>
                <View style={styles.coverBadge}>
                  <Text style={styles.coverBadgeText}>🇮🇳 ToLetHub Member</Text>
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
                {displayPhone ? (
                  <Text style={styles.userPhone}>📞 {displayPhone}</Text>
                ) : null}

                <View
                  style={[
                    styles.roleBadge,
                    accountMode === "owner" && styles.roleBadgeOwner,
                  ]}
                >
                  <Text
                    style={[
                      styles.roleBadgeText,
                      accountMode === "owner" && { color: "#065F46" },
                    ]}
                  >
                    {accountMode === "owner"
                      ? "🏡 Owner Account • Zero Brokerage"
                      : "🔍 Tenant Account • Verified"}
                  </Text>
                </View>
              </View>
            </View>

            {/* STATS ROW */}
            <View style={styles.statsRow}>
              <Pressable
                onPress={onBack}
                style={({ hovered }) => [
                  styles.statCard,
                  hovered && styles.statCardHover,
                ]}
              >
                <Text style={styles.statIcon}>❤️</Text>
                <Text style={styles.statNum}>{savedCount}</Text>
                <Text style={styles.statLabel}>Saved</Text>
              </Pressable>

              <Pressable
                onPress={onOpenPostProperty}
                style={({ hovered }) => [
                  styles.statCard,
                  hovered && styles.statCardHover,
                ]}
              >
                <Text style={styles.statIcon}>🏠</Text>
                <Text style={styles.statNum}>{totalListings}</Text>
                <Text style={styles.statLabel}>Listings</Text>
              </Pressable>

              <View style={styles.statCard}>
                <Text style={styles.statIcon}>📩</Text>
                <Text style={[styles.statNum, { color: "#10B981" }]}>
                  {myEnquiries.length}
                </Text>
                <Text style={styles.statLabel}>Enquiries</Text>
              </View>

              <View style={styles.statCard}>
                <Text style={styles.statIcon}>🏨</Text>
                <Text style={[styles.statNum, { color: "#2563EB" }]}>
                  {myHotelBookings.length}
                </Text>
                <Text style={styles.statLabel}>Bookings</Text>
              </View>
            </View>

            {/* ACCOUNT MODE SWITCHER */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionHeading}>Account Mode</Text>
              <Text style={styles.sectionSub}>
                Switch anytime between finding rentals and listing properties.
              </Text>

              <View
                style={[
                  styles.modeRow,
                  isMobile && { flexDirection: "column" },
                ]}
              >
                <Pressable
                  onPress={() => setAccountMode("tenant")}
                  style={[
                    styles.modeCard,
                    accountMode === "tenant" && styles.modeCardTenantActive,
                  ]}
                >
                  <View style={styles.modeCardTop}>
                    <Text style={{ fontSize: 18 }}>🔍</Text>
                    {accountMode === "tenant" && (
                      <Text style={styles.modeCheckBlue}>✓</Text>
                    )}
                  </View>
                  <Text
                    style={[
                      styles.modeTitle,
                      accountMode === "tenant" && { color: "#1D4ED8" },
                    ]}
                  >
                    Tenant Mode
                  </Text>
                  <Text style={styles.modeDesc}>
                    Browse homes, save favorites & contact owners.
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setAccountMode("owner")}
                  style={[
                    styles.modeCard,
                    accountMode === "owner" && styles.modeCardOwnerActive,
                  ]}
                >
                  <View style={styles.modeCardTop}>
                    <Text style={{ fontSize: 18 }}>🏡</Text>
                    {accountMode === "owner" && (
                      <Text style={styles.modeCheckGreen}>✓</Text>
                    )}
                  </View>
                  <Text
                    style={[
                      styles.modeTitle,
                      accountMode === "owner" && { color: "#065F46" },
                    ]}
                  >
                    Owner Mode
                  </Text>
                  <Text style={styles.modeDesc}>
                    Post properties free & manage your listings.
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>

          {/* RIGHT COLUMN: MY LISTINGS + ENQUIRIES + HOTEL BOOKINGS + QUICK ACTIONS */}
          <View style={[isDesktop && { flex: 1.15 }]}>
            {/* MY LISTINGS MANAGER */}
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeaderRow}>
                <View>
                  <Text style={styles.sectionHeading}>My Posted Listings</Text>
                  <Text style={styles.sectionSub}>
                    Edit rent, mark as rented out, or remove listings.
                  </Text>
                </View>
                <Pressable
                  onPress={onOpenPostProperty}
                  style={styles.smallAddBtn}
                >
                  <Text style={styles.smallAddBtnText}>＋ New</Text>
                </Pressable>
              </View>

              {myListings.length === 0 ? (
                <View style={styles.emptyBox}>
                  <Text style={{ fontSize: 24, marginBottom: 4 }}>🏘️</Text>
                  <Text style={styles.emptyTitle}>No properties posted yet</Text>
                  <Text style={styles.emptySub}>
                    List your flat, room, or PG for free across India.
                  </Text>
                </View>
              ) : (
                myListings.map((item) => {
                  const isRented = item.status === "rented";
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
                        <Text style={styles.listingMeta} numberOfLines={1}>
                          📍 {item.location || item.city} •{" "}
                          {item.priceLabel || `₹${item.price}`} /mo
                        </Text>

                        <View style={styles.listingActionsRow}>
                          <Pressable
                            onPress={() => openEditModal(item)}
                            style={styles.miniActionBtn}
                          >
                            <Text style={styles.miniActionText}>✏️ Edit</Text>
                          </Pressable>

                          <Pressable
                            onPress={() => handleToggleStatus(item)}
                            style={[
                              styles.miniActionBtn,
                              isRented
                                ? { backgroundColor: "#ECFDF5" }
                                : { backgroundColor: "#FEF3C7" },
                            ]}
                          >
                            <Text
                              style={[
                                styles.miniActionText,
                                isRented
                                  ? { color: "#065F46" }
                                  : { color: "#92400E" },
                              ]}
                            >
                              {isRented ? "✓ Mark Available" : "🔒 Mark Rented"}
                            </Text>
                          </Pressable>

                          <Pressable
                            onPress={() => handleConfirmDelete(item)}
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

            {/* RECEIVED ENQUIRIES INBOX */}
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
                  <View key={enq.id} style={styles.enquiryItem}>
                    <View style={styles.enquiryTopRow}>
                      <Text style={styles.enquiryTenant}>
                        👤 {enq.tenantName || "Interested Tenant"}
                      </Text>
                      <Text style={styles.enquiryProperty} numberOfLines={1}>
                        {enq.propertyTitle}
                      </Text>
                    </View>

                    {enq.tenantPhone ? (
                      <Text style={styles.enquiryPhone}>
                        📞 {enq.tenantPhone}
                      </Text>
                    ) : null}

                    <Text style={styles.enquiryMessage}>{enq.message}</Text>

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
                            onPress={() => handleWhatsAppTenant(enq)}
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

            {/* HOTEL BOOKING REQUESTS INBOX */}
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeaderRow}>
                <View>
                  <Text style={styles.sectionHeading}>
                    Hotel Booking Requests
                  </Text>
                  <Text style={styles.sectionSub}>
                    Manage check-in requests for your hotels, homestays & resorts.
                  </Text>
                </View>
                <View
                  style={[styles.countBadge, { backgroundColor: "#EFF6FF" }]}
                >
                  <Text
                    style={[styles.countBadgeText, { color: "#1D4ED8" }]}
                  >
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
                    <View key={booking.id} style={styles.enquiryItem}>
                      <View style={styles.enquiryTopRow}>
                        <Text style={styles.enquiryTenant} numberOfLines={1}>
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

                      <Text style={styles.enquiryPhone}>
                        👤 {booking.guestName || "Guest"}
                        {booking.guestPhone ? ` • 📞 ${booking.guestPhone}` : ""}
                      </Text>

                      <Text style={styles.bookingMeta}>
                        📅 {booking.checkInDate} → {booking.checkOutDate} (
                        {booking.nights || 1}{" "}
                        {Number(booking.nights || 1) === 1 ? "night" : "nights"})
                      </Text>

                      <Text style={styles.bookingMeta}>
                        🛏️ {booking.roomType || "Standard Room"} •{" "}
                        {booking.guestsCount || 1} Guests •{" "}
                        {booking.roomsCount || 1} Room(s)
                      </Text>

                      <Text style={styles.bookingTotal}>
                        Estimated Total: ₹
                        {Number(booking.estimatedTotal || 0).toLocaleString(
                          "en-IN"
                        )}
                      </Text>

                      <View style={styles.listingActionsRow}>
                        {booking.guestPhone ? (
                          <>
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

                            <Pressable
                              onPress={() => handleWhatsAppGuest(booking)}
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

            {/* QUICK ACTIONS */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionHeading}>Quick Actions</Text>
              <Text style={styles.sectionSub}>
                Jump straight to what you need on ToLetHub.
              </Text>

              <Pressable
                onPress={onOpenPostProperty}
                style={({ hovered }) => [
                  styles.actionRow,
                  hovered && styles.actionRowHover,
                ]}
              >
                <View
                  style={[styles.actionIconBox, { backgroundColor: "#EFF6FF" }]}
                >
                  <Text style={{ fontSize: 16 }}>➕</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.actionTitle}>
                    Post a New Rental Property
                  </Text>
                  <Text style={styles.actionSub}>
                    Free listing across any Indian city or state
                  </Text>
                </View>
                <Text style={styles.actionArrow}>→</Text>
              </Pressable>

              <Pressable
                onPress={onBack}
                style={({ hovered }) => [
                  styles.actionRow,
                  { borderBottomWidth: 0 },
                  hovered && styles.actionRowHover,
                ]}
              >
                <View
                  style={[styles.actionIconBox, { backgroundColor: "#ECFDF5" }]}
                >
                  <Text style={{ fontSize: 16 }}>🇮🇳</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.actionTitle}>
                    Explore Pan-India Rentals
                  </Text>
                  <Text style={styles.actionSub}>
                    Browse flats, rooms, PGs & homes near you
                  </Text>
                </View>
                <Text style={styles.actionArrow}>→</Text>
              </Pressable>
            </View>

            {/* PREFERENCES & SETTINGS */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionHeading}>Preferences</Text>

              <View style={styles.toggleRow}>
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text style={styles.toggleTitle}>Property & Price Alerts</Text>
                  <Text style={styles.toggleSub}>
                    Get notified when new rentals match your city
                  </Text>
                </View>
                <Switch
                  value={alertsEnabled}
                  onValueChange={setAlertsEnabled}
                  trackColor={{ false: "#CBD5E1", true: "#93C5FD" }}
                  thumbColor={alertsEnabled ? "#1D4ED8" : "#F8FAFC"}
                />
              </View>

              <View style={[styles.toggleRow, { borderBottomWidth: 0 }]}>
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text style={styles.toggleTitle}>
                    Allow WhatsApp Enquiries
                  </Text>
                  <Text style={styles.toggleSub}>
                    Let tenants or owners reach you directly on WhatsApp
                  </Text>
                </View>
                <Switch
                  value={whatsappContact}
                  onValueChange={setWhatsappContact}
                  trackColor={{ false: "#CBD5E1", true: "#86EFAC" }}
                  thumbColor={whatsappContact ? "#10B981" : "#F8FAFC"}
                />
              </View>
            </View>

            {/* HELP & SUPPORT */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionHeading}>Support & Safety</Text>

              <Pressable
                onPress={() =>
                  handleInfoPopup(
                    "Safety Guidelines",
                    "Always visit a property or verify via video call before paying any token or advance amount."
                  )
                }
                style={({ hovered }) => [
                  styles.actionRow,
                  hovered && styles.actionRowHover,
                ]}
              >
                <View
                  style={[styles.actionIconBox, { backgroundColor: "#F1F5F9" }]}
                >
                  <Text style={{ fontSize: 15 }}>🛡️</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.actionTitle}>
                    Safety & Scam Prevention
                  </Text>
                </View>
                <Text style={styles.actionArrow}>→</Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  handleInfoPopup(
                    "Help & Support",
                    "Need assistance? Reach us at tolethub.verify@gmail.com anytime."
                  )
                }
                style={({ hovered }) => [
                  styles.actionRow,
                  { borderBottomWidth: 0 },
                  hovered && styles.actionRowHover,
                ]}
              >
                <View
                  style={[styles.actionIconBox, { backgroundColor: "#F1F5F9" }]}
                >
                  <Text style={{ fontSize: 15 }}>💬</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.actionTitle}>Help & Contact Support</Text>
                </View>
                <Text style={styles.actionArrow}>→</Text>
              </Pressable>
            </View>

            {/* LOGOUT BUTTON */}
            <Pressable
              onPress={onLogout}
              style={({ hovered, pressed }) => [
                styles.logoutBtn,
                hovered && styles.logoutBtnHover,
                pressed && { transform: [{ scale: 0.99 }] },
              ]}
            >
              <Text style={styles.logoutBtnText}>Log Out from ToLetHub</Text>
            </Pressable>

            <Text style={styles.versionText}>
              ToLetHub • Pan-India Rental Marketplace
            </Text>
          </View>
        </View>

        <View style={{ height: 28 }} />
      </ScrollView>

      {/* EDIT LISTING MODAL */}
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

            <Text style={styles.modalLabel}>Property Title</Text>
            <TextInput
              style={styles.modalInput}
              value={editTitle}
              onChangeText={setEditTitle}
              placeholder="e.g., Modern 2 BHK Flat"
            />

            <Text style={styles.modalLabel}>Monthly Rent (₹)</Text>
            <TextInput
              style={styles.modalInput}
              value={editRent}
              onChangeText={setEditRent}
              keyboardType="numeric"
              placeholder="e.g., 14000"
            />

            <Text style={styles.modalLabel}>Owner Contact Phone</Text>
            <TextInput
              style={styles.modalInput}
              value={editPhone}
              onChangeText={setEditPhone}
              keyboardType="phone-pad"
              placeholder="e.g., +91 98480 12345"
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

      {/* DELETE LISTING CONFIRMATION MODAL */}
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
              Are you sure you want to permanently remove{" "}
              <Text style={{ fontWeight: "800", color: "#0F172A" }}>
                "{deleteTarget?.title}"
              </Text>
              ?
            </Text>

            <View style={styles.modalBtnsRow}>
              <Pressable
                onPress={() => setDeleteTarget(null)}
                style={styles.modalCancelBtn}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable onPress={executeDelete} style={styles.modalDeleteBtn}>
                <Text style={styles.modalSaveText}>Delete</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* DELETE ENQUIRY CONFIRMATION MODAL */}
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
              Remove this enquiry from{" "}
              <Text style={{ fontWeight: "800", color: "#0F172A" }}>
                "{deleteEnquiryTarget?.tenantName || "Tenant"}"
              </Text>
              ?
            </Text>

            <View style={styles.modalBtnsRow}>
              <Pressable
                onPress={() => setDeleteEnquiryTarget(null)}
                style={styles.modalCancelBtn}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={executeDeleteEnquiry}
                style={styles.modalDeleteBtn}
              >
                <Text style={styles.modalSaveText}>Delete</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* INFO MODAL (Safety, Support, & Validation) */}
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

  // TOP BAR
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
  topPostBtn: {
    backgroundColor: "#1D4ED8",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  topPostText: { color: "#FFFFFF", fontWeight: "800", fontSize: 12 },

  scrollBody: { padding: 18 },
  desktopGrid: { flexDirection: "row", alignItems: "flex-start", gap: 20 },

  // HERO PROFILE CARD
  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  coverBanner: {
    height: 92,
    backgroundColor: "#0F172A",
    padding: 14,
    alignItems: "flex-end",
  },
  coverBadge: {
    backgroundColor: "rgba(255,255,255,0.14)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  coverBadgeText: { color: "#E2E8F0", fontSize: 10.5, fontWeight: "700" },
  profileBody: {
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 22,
  },
  avatarWrap: {
    marginTop: -42,
    position: "relative",
  },
  avatar: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: "#1D4ED8",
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
  userName: {
    fontSize: 21,
    fontWeight: "900",
    color: "#0F172A",
    marginTop: 10,
  },
  userEmail: { fontSize: 13, color: "#64748B", marginTop: 2 },
  userPhone: { fontSize: 12, color: "#475569", marginTop: 4, fontWeight: "600" },
  roleBadge: {
    marginTop: 12,
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  roleBadgeOwner: { backgroundColor: "#ECFDF5" },
  roleBadgeText: { fontSize: 12, fontWeight: "800", color: "#1D4ED8" },

  // STATS ROW
  statsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 14,
  },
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
  statCardHover: { borderColor: "#2563EB", transform: [{ translateY: -2 }] },
  statIcon: { fontSize: 17, marginBottom: 4 },
  statNum: { fontSize: 17, fontWeight: "900", color: "#1D4ED8" },
  statLabel: {
    fontSize: 10.5,
    color: "#64748B",
    fontWeight: "700",
    marginTop: 2,
    textAlign: "center",
  },

  // SECTIONS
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
  sectionSub: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
    marginBottom: 12,
  },
  smallAddBtn: {
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  smallAddBtnText: { color: "#1D4ED8", fontSize: 11.5, fontWeight: "800" },
  countBadge: {
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  countBadgeText: { color: "#065F46", fontSize: 12, fontWeight: "900" },

  // MY LISTINGS
  emptyBox: {
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 18,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  emptyTitle: { fontSize: 13.5, fontWeight: "800", color: "#0F172A" },
  emptySub: {
    fontSize: 11.5,
    color: "#64748B",
    marginTop: 2,
    textAlign: "center",
  },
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
  listingTitle: {
    fontSize: 13.5,
    fontWeight: "800",
    color: "#0F172A",
    flex: 1,
  },
  statusPill: {
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusPillRented: { backgroundColor: "#FEE2E2" },
  statusPillText: { fontSize: 10, fontWeight: "800", color: "#065F46" },
  listingMeta: { fontSize: 11.5, color: "#64748B", marginTop: 2 },
  listingActionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 8,
  },
  miniActionBtn: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 7,
  },
  miniActionText: { fontSize: 11, fontWeight: "700", color: "#0F172A" },

  // ENQUIRIES & HOTEL BOOKINGS
  enquiryItem: {
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  enquiryTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  enquiryTenant: { fontSize: 13.5, fontWeight: "800", color: "#0F172A", flex: 1 },
  enquiryProperty: {
    fontSize: 11,
    fontWeight: "700",
    color: "#1D4ED8",
    maxWidth: "50%",
  },
  enquiryPhone: {
    fontSize: 11.5,
    color: "#475569",
    fontWeight: "600",
    marginTop: 3,
  },
  enquiryMessage: {
    fontSize: 12.5,
    color: "#334155",
    lineHeight: 18,
    marginTop: 5,
  },
  bookingMeta: {
    fontSize: 12,
    color: "#334155",
    marginTop: 3,
    fontWeight: "600",
  },
  bookingTotal: {
    fontSize: 12.5,
    color: "#1D4ED8",
    fontWeight: "900",
    marginTop: 4,
  },

  // ACCOUNT MODE
  modeRow: { flexDirection: "row", gap: 10 },
  modeCard: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
  },
  modeCardTenantActive: { backgroundColor: "#EFF6FF", borderColor: "#2563EB" },
  modeCardOwnerActive: { backgroundColor: "#ECFDF5", borderColor: "#10B981" },
  modeCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  modeCheckBlue: { color: "#1D4ED8", fontWeight: "900", fontSize: 14 },
  modeCheckGreen: { color: "#10B981", fontWeight: "900", fontSize: 14 },
  modeTitle: { fontSize: 14, fontWeight: "900", color: "#0F172A" },
  modeDesc: {
    fontSize: 11.5,
    color: "#64748B",
    marginTop: 3,
    lineHeight: 16,
  },

  // QUICK ACTIONS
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
  actionArrow: { fontSize: 16, fontWeight: "800", color: "#2563EB" },

  // PREFERENCES
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  toggleTitle: { fontSize: 13.5, fontWeight: "800", color: "#0F172A" },
  toggleSub: { fontSize: 11.5, color: "#64748B", marginTop: 2 },

  // LOGOUT
  logoutBtn: {
    marginTop: 16,
    backgroundColor: "#FEF2F2",
    borderWidth: 1.5,
    borderColor: "#FECACA",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  logoutBtnHover: { backgroundColor: "#FEE2E2", borderColor: "#FCA5A5" },
  logoutBtnText: { color: "#DC2626", fontSize: 14, fontWeight: "900" },
  versionText: {
    textAlign: "center",
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 12,
    fontWeight: "600",
  },

  // MODALS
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
  modalTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: "#0F172A",
    marginBottom: 10,
  },
  modalMessage: {
    fontSize: 13.5,
    color: "#475569",
    lineHeight: 20,
    marginBottom: 18,
  },
  modalLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#334155",
    marginTop: 10,
    marginBottom: 4,
  },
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
  modalBtnsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 18,
  },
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
    backgroundColor: "#1D4ED8",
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