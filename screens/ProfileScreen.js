import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProfileScreen({
  user,
  onBack,
  onSwitchRole,
  onOpenPostProperty,
  onLogout,
  savedCount,
  myListingsCount,
}) {
  const { width } = useWindowDimensions();
  const isSmallMobile = width < 420;
  const isTabletOrDesktop = width >= 768;

  const contentContainer = {
    width: "100%",
    maxWidth: 680,
    alignSelf: "center",
  };

  const currentRole = user?.role || "Tenant";

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#0F172A" barStyle="light-content" />

      {/* TOP BAR */}
      <View style={styles.topBar}>
        <View style={[contentContainer, styles.topBarInner]}>
          <TouchableOpacity style={styles.backBtn} onPress={onBack}>
            <Text style={styles.backBtnText}>← Home</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My Profile</Text>
          <View style={{ width: 60 }} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { padding: isTabletOrDesktop ? 28 : 16 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={contentContainer}>
          {/* USER PROFILE CARD */}
          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {(user?.name || "U")[0].toUpperCase()}
              </Text>
            </View>
            <Text style={styles.userName}>{user?.name || "ToLetHub User"}</Text>
            <Text style={styles.userEmail}>
              {user?.email || "user@tolethub.com"}
            </Text>
            {user?.phone ? (
              <Text style={styles.userPhone}>📞 {user.phone}</Text>
            ) : null}

            <View style={styles.roleBadge}>
              <Text style={styles.roleBadgeText}>
                {currentRole === "Owner"
                  ? "🏡 Property Owner"
                  : "🔍 Tenant Account"}
              </Text>
            </View>
          </View>

          {/* STATS SUMMARY */}
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{savedCount}</Text>
              <Text style={styles.statLabel}>Saved Homes</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{myListingsCount}</Text>
              <Text style={styles.statLabel}>Posted Listings</Text>
            </View>
          </View>

          {/* SWITCH ACCOUNT MODE */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Account Mode</Text>
            <Text style={styles.cardSub}>
              Switch between Tenant mode (finding homes) and Owner mode (listing
              properties).
            </Text>

            <View
              style={[
                styles.switchRow,
                isSmallMobile && { flexDirection: "column" },
              ]}
            >
              <TouchableOpacity
                style={[
                  styles.modeBtn,
                  currentRole === "Tenant" && styles.modeBtnActive,
                ]}
                onPress={() => onSwitchRole("Tenant")}
              >
                <Text
                  style={[
                    styles.modeBtnText,
                    currentRole === "Tenant" && styles.modeBtnTextActive,
                  ]}
                >
                  🔍 Tenant Mode
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.modeBtn,
                  currentRole === "Owner" && styles.modeBtnActive,
                ]}
                onPress={() => onSwitchRole("Owner")}
              >
                <Text
                  style={[
                    styles.modeBtnText,
                    currentRole === "Owner" && styles.modeBtnTextActive,
                  ]}
                >
                  🏡 Owner Mode
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* QUICK ACTIONS */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Quick Actions</Text>

            <TouchableOpacity
              style={styles.actionRow}
              onPress={onOpenPostProperty}
            >
              <Text style={styles.actionText}>
                ➕ Post a New Rental Property
              </Text>
              <Text style={styles.arrow}>→</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionRow} onPress={onBack}>
              <Text style={styles.actionText}>
                🏠 Browse Hyderabad Listings
              </Text>
              <Text style={styles.arrow}>→</Text>
            </TouchableOpacity>
          </View>

          {/* LOGOUT */}
          <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
            <Text style={styles.logoutBtnText}>Logout from ToLetHub</Text>
          </TouchableOpacity>
        </View>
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
  content: { padding: 16 },
  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 22,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#1D4ED8",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarText: { color: "#FFFFFF", fontSize: 30, fontWeight: "900" },
  userName: { fontSize: 20, fontWeight: "900", color: "#0F172A" },
  userEmail: { fontSize: 13, color: "#64748B", marginTop: 3 },
  userPhone: { fontSize: 12, color: "#475569", marginTop: 3 },
  roleBadge: {
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 12,
  },
  roleBadgeText: { color: "#1D4ED8", fontSize: 12, fontWeight: "800" },
  statsRow: { flexDirection: "row", gap: 12, marginTop: 14 },
  statBox: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  statNum: { fontSize: 22, fontWeight: "900", color: "#1D4ED8" },
  statLabel: { fontSize: 11, color: "#64748B", marginTop: 3, fontWeight: "700" },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginTop: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cardTitle: { fontSize: 16, fontWeight: "900", color: "#0F172A" },
  cardSub: { fontSize: 12, color: "#64748B", marginTop: 4, lineHeight: 18 },
  switchRow: { flexDirection: "row", gap: 10, marginTop: 14 },
  modeBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    alignItems: "center",
  },
  modeBtnActive: { backgroundColor: "#1D4ED8", borderColor: "#1D4ED8" },
  modeBtnText: { fontSize: 12, fontWeight: "800", color: "#334155" },
  modeBtnTextActive: { color: "#FFFFFF" },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  actionText: { fontSize: 13, fontWeight: "700", color: "#0F172A" },
  arrow: { fontSize: 15, fontWeight: "900", color: "#1D4ED8" },
  logoutBtn: {
    backgroundColor: "#FEE2E2",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  logoutBtnText: { color: "#DC2626", fontWeight: "800", fontSize: 14 },
});