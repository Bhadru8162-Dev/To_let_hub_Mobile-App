import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Switch,
  StatusBar,
  Modal,
  TextInput,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { doc, setDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { deleteUser } from "firebase/auth";
import { auth, db } from "../firebaseConfig";

export default function TenantDashboardScreen({
  user,
  savedCount = 0,
  mySentEnquiries = [],
  mySentBookings = [],
  onUpdateProfile,
  onSwitchToOwner,
  onBack,
  onOpenHotels,
  onLogout,
}) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 980;

  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [whatsappContact, setWhatsappContact] = useState(true);

  const [currentPhone, setCurrentPhone] = useState(user?.phone || "");
  const [phoneModalVisible, setPhoneModalVisible] = useState(false);
  const [phoneInput, setPhoneInput] = useState(user?.phone || "");
  const [savingPhone, setSavingPhone] = useState(false);

  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  const [infoModal, setInfoModal] = useState(null);

  useEffect(() => {
    setCurrentPhone(user?.phone || "");
    setPhoneInput(user?.phone || "");
  }, [user?.phone]);

  const displayName = user?.name || "Explorer";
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
        msg: "Something went wrong while updating your mobile number. Please try again.",
      });
    } finally {
      setSavingPhone(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeletingAccount(true);
    try {
      if (user?.uid) {
        try {
          await deleteDoc(doc(db, "users", user.uid));
        } catch (_) {}
      }

      if (auth.currentUser) {
        await deleteUser(auth.currentUser);
      }

      setDeleteModalVisible(false);
      onLogout?.();
    } catch (error) {
      setDeleteModalVisible(false);
      if (error?.code === "auth/requires-recent-login") {
        setInfoModal({
          title: "Please Sign In Again",
          msg: "For your security, please log out, log back in, and then try deleting your account.",
        });
      } else {
        setInfoModal({
          title: "Could Not Delete Account",
          msg: "Something went wrong while deleting your account. Please try again or contact support.",
        });
      }
    } finally {
      setDeletingAccount(false);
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

          <Text style={styles.headerTitle}>Tenant Dashboard</Text>

          <Pressable
            onPress={onSwitchToOwner}
            style={({ hovered }) => [
              styles.switchTopBtn,
              hovered && { backgroundColor: "#059669" },
            ]}
          >
            <Text style={styles.switchTopBtnText}>Owner Mode →</Text>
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
                  <Text style={styles.coverBadgeText}>🇮🇳 ToLetHub Tenant</Text>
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
                    🔍 Tenant Account • Zero Brokerage
                  </Text>
                </View>
              </View>
            </View>

            {/* TENANT STATS */}
            <View style={styles.statsRow}>
              <Pressable onPress={onBack} style={styles.statCard}>
                <Text style={styles.statIcon}>❤️</Text>
                <Text style={styles.statNum}>{savedCount}</Text>
                <Text style={styles.statLabel}>Saved Homes</Text>
              </Pressable>

              <View style={styles.statCard}>
                <Text style={styles.statIcon}>✉️</Text>
                <Text style={[styles.statNum, { color: "#10B981" }]}>
                  {mySentEnquiries.length}
                </Text>
                <Text style={styles.statLabel}>Sent Enquiries</Text>
              </View>

              <View style={styles.statCard}>
                <Text style={styles.statIcon}>🧳</Text>
                <Text style={[styles.statNum, { color: "#2563EB" }]}>
                  {mySentBookings.length}
                </Text>
                <Text style={styles.statLabel}>My Bookings</Text>
              </View>
            </View>

            {/* SWITCH TO OWNER BANNER */}
            <Pressable
              onPress={onSwitchToOwner}
              style={({ hovered }) => [
                styles.switchPromoCard,
                hovered && { borderColor: "#10B981" },
              ]}
            >
              <View style={styles.switchPromoIcon}>
                <Text style={{ fontSize: 20 }}>🏡</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.switchPromoTitle}>
                  Have a property or hotel to rent?
                </Text>
                <Text style={styles.switchPromoSub}>
                  Open your separate Owner Dashboard to list free and manage
                  incoming requests.
                </Text>
              </View>
              <Text style={styles.switchPromoArrow}>Open →</Text>
            </Pressable>
          </View>

          {/* RIGHT COLUMN */}
          <View style={[isDesktop && { flex: 1.2 }]}>
            {/* MY SENT HOTEL BOOKINGS */}
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeaderRow}>
                <View>
                  <Text style={styles.sectionHeading}>
                    My Sent Hotel Bookings
                  </Text>
                  <Text style={styles.sectionSub}>
                    Track the status of your stay requests and check-in dates.
                  </Text>
                </View>
                <View
                  style={[styles.countBadge, { backgroundColor: "#EFF6FF" }]}
                >
                  <Text style={[styles.countBadgeText, { color: "#1D4ED8" }]}>
                    {mySentBookings.length}
                  </Text>
                </View>
              </View>

              {mySentBookings.length === 0 ? (
                <View style={styles.emptyBox}>
                  <Text style={{ fontSize: 24, marginBottom: 4 }}>🧳</Text>
                  <Text style={styles.emptyTitle}>No stays requested yet</Text>
                  <Text style={styles.emptySub}>
                    When you request a hotel or homestay, its status appears
                    here.
                  </Text>
                </View>
              ) : (
                mySentBookings.map((booking) => {
                  const badge = getBookingBadgeStyle(booking.status);
                  return (
                    <View key={booking.id} style={styles.itemRow}>
                      <View style={styles.itemTopRow}>
                        <Text style={styles.itemTitle} numberOfLines={1}>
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
                        📅 {booking.checkInDate} → {booking.checkOutDate} (
                        {booking.nights || 1}{" "}
                        {Number(booking.nights || 1) === 1 ? "night" : "nights"})
                      </Text>
                      <Text style={styles.itemMeta}>
                        🛏️ {booking.roomType || "Standard Room"} •{" "}
                        {booking.guestsCount || 1} Guests •{" "}
                        {booking.roomsCount || 1} Room(s)
                      </Text>
                      <Text style={styles.itemTotal}>
                        Estimated Total: ₹
                        {Number(booking.estimatedTotal || 0).toLocaleString(
                          "en-IN"
                        )}
                      </Text>
                    </View>
                  );
                })
              )}
            </View>

            {/* MY SENT RENTAL ENQUIRIES */}
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeaderRow}>
                <View>
                  <Text style={styles.sectionHeading}>
                    My Sent Rental Enquiries
                  </Text>
                  <Text style={styles.sectionSub}>
                    Rental properties you have contacted owners about.
                  </Text>
                </View>
                <View style={styles.countBadge}>
                  <Text style={styles.countBadgeText}>
                    {mySentEnquiries.length}
                  </Text>
                </View>
              </View>

              {mySentEnquiries.length === 0 ? (
                <View style={styles.emptyBox}>
                  <Text style={{ fontSize: 24, marginBottom: 4 }}>✉️</Text>
                  <Text style={styles.emptyTitle}>No enquiries sent yet</Text>
                  <Text style={styles.emptySub}>
                    Messages you send to property owners will appear here.
                  </Text>
                </View>
              ) : (
                mySentEnquiries.map((enq) => (
                  <View key={enq.id} style={styles.itemRow}>
                    <View style={styles.itemTopRow}>
                      <Text style={styles.itemTitle} numberOfLines={1}>
                        🏠 {enq.propertyTitle || "Rental Property"}
                      </Text>
                      <View
                        style={[
                          styles.statusPill,
                          { backgroundColor: "#EFF6FF" },
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusPillText,
                            { color: "#1D4ED8" },
                          ]}
                        >
                          Sent
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.itemMessage}>{enq.message}</Text>
                  </View>
                ))
              )}
            </View>

            {/* TENANT QUICK ACTIONS */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionHeading}>Quick Actions</Text>
              <Text style={styles.sectionSub}>
                Explore rentals and short stays across India.
              </Text>

              <Pressable
                onPress={onBack}
                style={({ hovered }) => [
                  styles.actionRow,
                  hovered && styles.actionRowHover,
                ]}
              >
                <View
                  style={[styles.actionIconBox, { backgroundColor: "#EFF6FF" }]}
                >
                  <Text style={{ fontSize: 16 }}>🏠</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.actionTitle}>
                    Explore Pan-India Rentals
                  </Text>
                  <Text style={styles.actionSub}>
                    Browse flats, rooms, PGs & independent homes
                  </Text>
                </View>
                <Text style={styles.actionArrow}>→</Text>
              </Pressable>

              <Pressable
                onPress={onOpenHotels}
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
                    Browse Hotels & Homestays
                  </Text>
                  <Text style={styles.actionSub}>
                    Verified short stays for trips and weekends
                  </Text>
                </View>
                <Text style={styles.actionArrow}>→</Text>
              </Pressable>
            </View>

            {/* PREFERENCES */}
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
                  <Text style={styles.toggleTitle}>Allow WhatsApp Updates</Text>
                  <Text style={styles.toggleSub}>
                    Let property owners reach you directly on WhatsApp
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

            <Pressable
              onPress={onLogout}
              style={({ hovered }) => [
                styles.logoutBtn,
                hovered && { backgroundColor: "#FEE2E2" },
              ]}
            >
              <Text style={styles.logoutBtnText}>Log Out from ToLetHub</Text>
            </Pressable>

            <Pressable
              onPress={() => setDeleteModalVisible(true)}
              style={({ hovered }) => [
                styles.deleteAccountBtn,
                hovered && { opacity: 0.7 },
              ]}
            >
              <Text style={styles.deleteAccountText}>
                Delete My Account Permanently
              </Text>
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
            <Text style={styles.modalMessage}>
              Add your 10-digit mobile number so property owners can contact you
              quickly.
            </Text>
            <TextInput
              style={styles.modalInput}
              value={phoneInput}
              onChangeText={setPhoneInput}
              keyboardType="phone-pad"
              maxLength={10}
              placeholder="e.g., 9876543210"
              placeholderTextColor="#94A3B8"
              editable={!savingPhone}
            />
            <View style={styles.modalBtnsRow}>
              <Pressable
                onPress={() => setPhoneModalVisible(false)}
                style={styles.modalCancelBtn}
                disabled={savingPhone}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleSavePhone}
                style={styles.modalSaveBtn}
                disabled={savingPhone}
              >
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

      {/* DELETE ACCOUNT CONFIRMATION MODAL */}
      <Modal
        visible={deleteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => !deletingAccount && setDeleteModalVisible(false)}
        >
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalTitle}>Delete Account?</Text>
            <Text style={styles.modalMessage}>
              This will permanently delete your ToLetHub account, saved homes,
              and profile data. This action cannot be undone.
            </Text>
            <View style={styles.modalBtnsRow}>
              <Pressable
                onPress={() => setDeleteModalVisible(false)}
                style={styles.modalCancelBtn}
                disabled={deletingAccount}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleDeleteAccount}
                style={styles.modalDeleteBtn}
                disabled={deletingAccount}
              >
                {deletingAccount ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.modalSaveText}>Delete Forever</Text>
                )}
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* INFO MODAL */}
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
  switchTopBtn: {
    backgroundColor: "#10B981",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  switchTopBtnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 12 },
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
  profileBody: { alignItems: "center", paddingHorizontal: 20, paddingBottom: 22 },
  avatarWrap: { marginTop: -42, position: "relative" },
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
  userName: { fontSize: 21, fontWeight: "900", color: "#0F172A", marginTop: 10 },
  userEmail: { fontSize: 13, color: "#64748B", marginTop: 2 },
  phoneRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 6 },
  userPhone: { fontSize: 12.5, color: "#334155", fontWeight: "700" },
  editPhoneLink: { fontSize: 12, color: "#2563EB", fontWeight: "800" },
  addPhoneBtn: {
    marginTop: 8,
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  addPhoneBtnText: { color: "#1D4ED8", fontSize: 11.5, fontWeight: "800" },
  roleBadge: {
    marginTop: 12,
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  roleBadgeText: { fontSize: 12, fontWeight: "800", color: "#1D4ED8" },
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
  statNum: { fontSize: 17, fontWeight: "900", color: "#1D4ED8" },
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
    backgroundColor: "#ECFDF5",
    borderRadius: 16,
    padding: 16,
    marginTop: 14,
    borderWidth: 1.5,
    borderColor: "#A7F3D0",
  },
  switchPromoIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  switchPromoTitle: { fontSize: 13.5, fontWeight: "900", color: "#065F46" },
  switchPromoSub: {
    fontSize: 11.5,
    color: "#047857",
    marginTop: 2,
    lineHeight: 16,
  },
  switchPromoArrow: { fontSize: 12, fontWeight: "900", color: "#065F46" },
  sectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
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
  itemRow: {
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  itemTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  itemTitle: { fontSize: 13.5, fontWeight: "800", color: "#0F172A", flex: 1 },
  statusPill: {
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusPillText: { fontSize: 10, fontWeight: "800", color: "#065F46" },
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
  actionArrow: { fontSize: 16, fontWeight: "800", color: "#2563EB" },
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
  logoutBtn: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1.5,
    borderColor: "#FECACA",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  logoutBtnText: { color: "#DC2626", fontSize: 14, fontWeight: "900" },
  deleteAccountBtn: {
    marginTop: 12,
    paddingVertical: 10,
    alignItems: "center",
  },
  deleteAccountText: {
    color: "#94A3B8",
    fontSize: 12.5,
    fontWeight: "700",
    textDecorationLine: "underline",
  },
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