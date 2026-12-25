import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  Modal,
  Linking,
  StatusBar,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const TABS = [
  { key: "help", label: "Help & Support", icon: "🛟" },
  { key: "faqs", label: "FAQs", icon: "❓" },
  { key: "contact", label: "Contact Us", icon: "📩" },
  { key: "report", label: "Report Listing", icon: "🚩" },
  { key: "legal", label: "Policies", icon: "📜" },
];

const FAQ_ITEMS = [
  {
    q: "Is there any brokerage or booking fee on ToLetHub?",
    a: "ToLetHub connects tenants, guests, and owners directly with zero platform brokerage. Rent or stay payments are settled directly with the property owner.",
  },
  {
    q: "How do I edit or mark my property as Rented Out?",
    a: "Open your Profile from the top header or bottom bar, scroll to My Posted Listings, and tap Edit, Mark Rented, or Delete on any of your listings.",
  },
  {
    q: "How do hotel & short-stay bookings work?",
    a: "Select a hotel, homestay, or resort, choose your room type and dates, and tap Send Booking Request or Book via WhatsApp. The owner can confirm or cancel your request directly from their Profile inbox.",
  },
  {
    q: "How do I stay safe from rental scams?",
    a: "Always visit the property in person or verify via a live video call before paying any token, deposit, or booking advance. Report any suspicious listing using the Report Listing tab.",
  },
  {
    q: "Why do I need to login or register to view full details?",
    a: "Verifying accounts with email or mobile OTP helps protect owner contact numbers from spam and keeps enquiries genuine.",
  },
  {
    q: "Which cities are supported on ToLetHub?",
    a: "ToLetHub supports pan-India rentals and short stays across 18+ major cities including Hyderabad, Bengaluru, Shillong, Goa, Jaipur, Guwahati, Mumbai, Delhi NCR, Pune, Chennai, Kolkata, and more.",
  },
];

const REPORT_REASONS = [
  "Fake Photos / Misleading Info",
  "Already Rented / Unavailable",
  "Incorrect Price / Hidden Charges",
  "Suspicious / Scam Request",
  "Wrong Contact Number",
  "Other",
];

export default function SupportScreen({
  initialTab = "help",
  user,
  onBack,
  onSubmitTicket,
  onReportListing,
}) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 920;

  const [activeTab, setActiveTab] = useState(initialTab);
  const [expandedFaq, setExpandedFaq] = useState(0);

  // Contact Us Form State
  const [contactName, setContactName] = useState(user?.name || "");
  const [contactEmail, setContactEmail] = useState(user?.email || "");
  const [contactSubject, setContactSubject] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactSending, setContactSending] = useState(false);

  // Report Listing Form State
  const [reportListingTitle, setReportListingTitle] = useState("");
  const [reportReason, setReportReason] = useState(REPORT_REASONS[0]);
  const [reportDetails, setReportDetails] = useState("");
  const [reportContact, setReportContact] = useState(
    user?.phone || user?.email || ""
  );
  const [reportSending, setReportSending] = useState(false);

  // Web-safe Info Modal
  const [infoModal, setInfoModal] = useState(null);

  useEffect(() => {
    if (initialTab) setActiveTab(initialTab);
  }, [initialTab]);

  const handleSendContact = async () => {
    if (!contactName.trim() || !contactMessage.trim()) {
      setInfoModal({
        title: "Missing Details",
        msg: "Please enter your name and message before submitting.",
      });
      return;
    }

    setContactSending(true);
    try {
      if (onSubmitTicket) {
        await onSubmitTicket({
          name: contactName.trim(),
          email: contactEmail.trim(),
          subject: contactSubject.trim() || "General Support",
          message: contactMessage.trim(),
          userId: user?.uid || "guest",
        });
      }
      setContactSubject("");
      setContactMessage("");
      setInfoModal({
        title: "Message Received",
        msg: "Thanks for reaching out. Our ToLetHub support team will review your message shortly.",
      });
    } catch (_) {
      setInfoModal({
        title: "Could Not Send",
        msg: "Something went wrong while sending your message. You can also email us at tolethub.verify@gmail.com.",
      });
    } finally {
      setContactSending(false);
    }
  };

  const handleSendReport = async () => {
    if (!reportListingTitle.trim() || !reportDetails.trim()) {
      setInfoModal({
        title: "Missing Details",
        msg: "Please enter the listing name/location and describe the issue.",
      });
      return;
    }

    setReportSending(true);
    try {
      if (onReportListing) {
        await onReportListing({
          listingTitle: reportListingTitle.trim(),
          reason: reportReason,
          details: reportDetails.trim(),
          reporterContact: reportContact.trim(),
          reporterId: user?.uid || "guest",
        });
      }
      setReportListingTitle("");
      setReportDetails("");
      setInfoModal({
        title: "Report Submitted",
        msg: "Thank you for helping keep ToLetHub safe. Our team will review this listing and take action if needed.",
      });
    } catch (_) {
      setInfoModal({
        title: "Submission Error",
        msg: "Could not submit your report right now. Please try again or email tolethub.verify@gmail.com.",
      });
    } finally {
      setReportSending(false);
    }
  };

  const openEmailSupport = () => {
    Linking.openURL("mailto:tolethub.verify@gmail.com?subject=ToLetHub%20Support").catch(
      () => {
        setInfoModal({
          title: "Email Support",
          msg: "Write to us at tolethub.verify@gmail.com.",
        });
      }
    );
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
              <Text style={styles.headerTitle}>Help & Support Center</Text>
              <Text style={styles.headerSub}>ToLetHub • Pan-India</Text>
            </View>

            <View style={{ width: 64 }} />
          </View>

          {/* TAB SWITCHER */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabRow}
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <Pressable
                  key={tab.key}
                  onPress={() => setActiveTab(tab.key)}
                  style={[styles.tabPill, active && styles.tabPillActive]}
                >
                  <Text
                    style={[
                      styles.tabPillText,
                      active && styles.tabPillTextActive,
                    ]}
                  >
                    {tab.icon} {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollBody}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.maxContainer}>
          {/* TAB 1: HELP & SUPPORT */}
          {activeTab === "help" && (
            <View>
              <View style={styles.bannerCard}>
                <Text style={styles.bannerKicker}>HOW CAN WE HELP?</Text>
                <Text style={styles.bannerTitle}>
                  Guides & Safety Tips for Every User
                </Text>
                <Text style={styles.bannerSub}>
                  Whether you are renting a flat, booking a hotel stay, or
                  listing your property, here is everything you need to know.
                </Text>
              </View>

              <View style={[styles.guideGrid, isDesktop && styles.guideGridRow]}>
                <View style={styles.guideCard}>
                  <Text style={styles.guideIcon}>🔍</Text>
                  <Text style={styles.guideTitle}>For Tenants & Guests</Text>
                  <Text style={styles.guideText}>
                    • Filter by city, budget, furnishing, or amenities.{"\n"}
                    • Tap ♡ to save favourite rentals across sessions.{"\n"}
                    • Use Call or WhatsApp to reach verified owners directly.
                  </Text>
                </View>

                <View style={styles.guideCard}>
                  <Text style={styles.guideIcon}>🏡</Text>
                  <Text style={styles.guideTitle}>For Property Owners</Text>
                  <Text style={styles.guideText}>
                    • List flats, PGs, or rooms for free via ＋ Post Property.{"\n"}
                    • Manage rent, edit details, or mark listings as Rented Out.{"\n"}
                    • Review tenant enquiries and hotel bookings in Profile.
                  </Text>
                </View>

                <View style={styles.guideCard}>
                  <Text style={styles.guideIcon}>🛡️</Text>
                  <Text style={styles.guideTitle}>Safety Checklist</Text>
                  <Text style={styles.guideText}>
                    • Visit the property or request a live video tour first.{"\n"}
                    • Avoid paying advance tokens before confirming ownership.{"\n"}
                    • Flag suspicious listings immediately in Report Listing.
                  </Text>
                </View>
              </View>

              <View style={styles.quickActionRow}>
                <Pressable
                  onPress={() => setActiveTab("faqs")}
                  style={styles.secondaryBtn}
                >
                  <Text style={styles.secondaryBtnText}>Browse FAQs →</Text>
                </Pressable>
                <Pressable
                  onPress={() => setActiveTab("contact")}
                  style={styles.primaryBtn}
                >
                  <Text style={styles.primaryBtnText}>Contact Support →</Text>
                </Pressable>
              </View>
            </View>
          )}

          {/* TAB 2: FAQs */}
          {activeTab === "faqs" && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Frequently Asked Questions</Text>
              <Text style={styles.cardSub}>
                Tap any question below to expand the answer.
              </Text>

              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = expandedFaq === idx;
                return (
                  <Pressable
                    key={item.q}
                    onPress={() => setExpandedFaq(isOpen ? -1 : idx)}
                    style={[styles.faqItem, isOpen && styles.faqItemOpen]}
                  >
                    <View style={styles.faqHeader}>
                      <Text style={styles.faqQuestion}>{item.q}</Text>
                      <Text style={styles.faqToggle}>{isOpen ? "−" : "+"}</Text>
                    </View>
                    {isOpen && (
                      <Text style={styles.faqAnswer}>{item.a}</Text>
                    )}
                  </Pressable>
                );
              })}
            </View>
          )}

          {/* TAB 3: CONTACT US */}
          {activeTab === "contact" && (
            <View style={[isDesktop && styles.splitRow]}>
              <View style={[styles.card, isDesktop && { flex: 1.3 }]}>
                <Text style={styles.cardTitle}>Send Us a Message</Text>
                <Text style={styles.cardSub}>
                  Questions about listings, bookings, or your account? Drop a
                  note below.
                </Text>

                <Text style={styles.label}>Your Name *</Text>
                <TextInput
                  style={styles.input}
                  value={contactName}
                  onChangeText={setContactName}
                  placeholder="Enter your full name"
                  placeholderTextColor="#94A3B8"
                />

                <Text style={styles.label}>Email Address</Text>
                <TextInput
                  style={styles.input}
                  value={contactEmail}
                  onChangeText={setContactEmail}
                  placeholder="you@example.com"
                  placeholderTextColor="#94A3B8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />

                <Text style={styles.label}>Subject</Text>
                <TextInput
                  style={styles.input}
                  value={contactSubject}
                  onChangeText={setContactSubject}
                  placeholder="e.g., Issue with a booking request"
                  placeholderTextColor="#94A3B8"
                />

                <Text style={styles.label}>Message *</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={contactMessage}
                  onChangeText={setContactMessage}
                  placeholder="Describe how we can help..."
                  placeholderTextColor="#94A3B8"
                  multiline
                  numberOfLines={4}
                />

                <Pressable
                  onPress={handleSendContact}
                  disabled={contactSending}
                  style={[
                    styles.primaryBtn,
                    { marginTop: 16 },
                    contactSending && { opacity: 0.7 },
                  ]}
                >
                  {contactSending ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.primaryBtnText}>Send Message →</Text>
                  )}
                </Pressable>
              </View>

              <View style={[styles.card, isDesktop && { flex: 0.85 }]}>
                <Text style={styles.cardTitle}>Direct Contact</Text>
                <Text style={styles.cardSub}>
                  Prefer reaching out directly?
                </Text>

                <Pressable
                  onPress={openEmailSupport}
                  style={styles.contactInfoBox}
                >
                  <Text style={styles.contactInfoIcon}>📧</Text>
                  <View>
                    <Text style={styles.contactInfoLabel}>Email Support</Text>
                    <Text style={styles.contactInfoValue}>
                      tolethub.verify@gmail.com
                    </Text>
                  </View>
                </Pressable>

                <View style={styles.contactInfoBox}>
                  <Text style={styles.contactInfoIcon}>🕒</Text>
                  <View>
                    <Text style={styles.contactInfoLabel}>Support Hours</Text>
                    <Text style={styles.contactInfoValue}>
                      9:00 AM – 9:00 PM IST (Mon–Sun)
                    </Text>
                  </View>
                </View>

                <View style={styles.contactInfoBox}>
                  <Text style={styles.contactInfoIcon}>🇮🇳</Text>
                  <View>
                    <Text style={styles.contactInfoLabel}>Coverage</Text>
                    <Text style={styles.contactInfoValue}>
                      Pan-India Rentals & Short Stays
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* TAB 4: REPORT LISTING */}
          {activeTab === "report" && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>🚩 Report a Listing</Text>
              <Text style={styles.cardSub}>
                Flag misleading photos, incorrect pricing, already-rented homes,
                or suspicious activity so we can review it promptly.
              </Text>

              <Text style={styles.label}>Listing Name / City / ID *</Text>
              <TextInput
                style={styles.input}
                value={reportListingTitle}
                onChangeText={setReportListingTitle}
                placeholder="e.g., Modern 2 BHK Apartment, Hyderabad"
                placeholderTextColor="#94A3B8"
              />

              <Text style={styles.label}>Reason for Reporting</Text>
              <View style={styles.reasonWrap}>
                {REPORT_REASONS.map((r) => {
                  const active = reportReason === r;
                  return (
                    <Pressable
                      key={r}
                      onPress={() => setReportReason(r)}
                      style={[
                        styles.reasonChip,
                        active && styles.reasonChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.reasonChipText,
                          active && styles.reasonChipTextActive,
                        ]}
                      >
                        {r}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.label}>Additional Details *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={reportDetails}
                onChangeText={setReportDetails}
                placeholder="Share what happened or what looks incorrect..."
                placeholderTextColor="#94A3B8"
                multiline
                numberOfLines={4}
              />

              <Text style={styles.label}>Your Phone or Email (Optional)</Text>
              <TextInput
                style={styles.input}
                value={reportContact}
                onChangeText={setReportContact}
                placeholder="In case we need follow-up info"
                placeholderTextColor="#94A3B8"
              />

              <Pressable
                onPress={handleSendReport}
                disabled={reportSending}
                style={[
                  styles.dangerBtn,
                  { marginTop: 16 },
                  reportSending && { opacity: 0.7 },
                ]}
              >
                {reportSending ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.primaryBtnText}>Submit Report →</Text>
                )}
              </Pressable>
            </View>
          )}

          {/* TAB 5: LEGAL & POLICIES */}
          {activeTab === "legal" && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>📜 Privacy Policy & Terms</Text>
              <Text style={styles.cardSub}>
                Last updated: December 2026 • ToLetHub Pan-India Marketplace
              </Text>

              <Text style={styles.legalHeading}>1. Privacy Policy</Text>
              <Text style={styles.legalBody}>
                ToLetHub collects only the information needed to connect tenants,
                hotel guests, and property owners (name, email, phone number,
                and listing details). Your contact details are never sold to
                third-party brokers.
              </Text>

              <Text style={styles.legalHeading}>2. Guest & Tenant Guidelines</Text>
              <Text style={styles.legalBody}>
                Always inspect a rental property in person or via a live video
                call before paying any advance or security deposit. Report
                suspicious listings using the Report Listing tab.
              </Text>

              <Text style={styles.legalHeading}>3. Terms of Service</Text>
              <Text style={styles.legalBody}>
                ToLetHub acts as a direct discovery platform. Rental agreements,
                nightly stay payments, and house rules are agreed directly
                between the owner and the tenant or guest. Owners must post
                accurate photos, pricing, and availability.
              </Text>
            </View>
          )}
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
              style={styles.primaryBtn}
            >
              <Text style={styles.primaryBtnText}>Got It</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F1F5F9" },
  maxContainer: { width: "100%", maxWidth: 1080, alignSelf: "center" },

  topBar: {
    backgroundColor: "#0F172A",
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 14,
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

  tabRow: { gap: 8, paddingTop: 14 },
  tabPill: {
    backgroundColor: "rgba(255,255,255,0.1)",
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
  },
  tabPillActive: { backgroundColor: "#2563EB" },
  tabPillText: { color: "#CBD5E1", fontSize: 12.5, fontWeight: "700" },
  tabPillTextActive: { color: "#FFFFFF", fontWeight: "800" },

  scrollBody: { padding: 18 },
  splitRow: { flexDirection: "row", alignItems: "flex-start", gap: 16 },

  bannerCard: {
    backgroundColor: "#0F172A",
    borderRadius: 18,
    padding: 20,
    marginBottom: 14,
  },
  bannerKicker: {
    color: "#60A5FA",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.4,
  },
  bannerTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "900",
    marginTop: 4,
  },
  bannerSub: {
    color: "#CBD5E1",
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
  },

  guideGrid: { gap: 12 },
  guideGridRow: { flexDirection: "row" },
  guideCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  guideIcon: { fontSize: 22, marginBottom: 6 },
  guideTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: "#0F172A",
    marginBottom: 6,
  },
  guideText: { fontSize: 12.5, color: "#475569", lineHeight: 20 },

  quickActionRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 14,
  },
  cardTitle: { fontSize: 18, fontWeight: "900", color: "#0F172A" },
  cardSub: {
    fontSize: 12.5,
    color: "#64748B",
    marginTop: 3,
    marginBottom: 14,
  },

  // FAQs
  faqItem: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    backgroundColor: "#F8FAFC",
  },
  faqItemOpen: {
    borderColor: "#2563EB",
    backgroundColor: "#EFF6FF",
  },
  faqHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  faqQuestion: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: "800",
    color: "#0F172A",
  },
  faqToggle: { fontSize: 18, fontWeight: "900", color: "#1D4ED8" },
  faqAnswer: {
    fontSize: 12.5,
    color: "#334155",
    lineHeight: 19,
    marginTop: 8,
  },

  // FORMS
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
  textArea: {
    minHeight: 96,
    textAlignVertical: "top",
  },

  reasonWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  reasonChip: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  reasonChipActive: { backgroundColor: "#DC2626", borderColor: "#DC2626" },
  reasonChipText: { fontSize: 11.5, fontWeight: "700", color: "#334155" },
  reasonChipTextActive: { color: "#FFFFFF" },

  contactInfoBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  contactInfoIcon: { fontSize: 20 },
  contactInfoLabel: { fontSize: 11, fontWeight: "700", color: "#64748B" },
  contactInfoValue: { fontSize: 13, fontWeight: "800", color: "#0F172A" },

  // LEGAL
  legalHeading: {
    fontSize: 14,
    fontWeight: "900",
    color: "#0F172A",
    marginTop: 14,
    marginBottom: 4,
  },
  legalBody: {
    fontSize: 12.5,
    color: "#475569",
    lineHeight: 19,
  },

  primaryBtn: {
    flex: 1,
    backgroundColor: "#1D4ED8",
    paddingVertical: 13,
    borderRadius: 11,
    alignItems: "center",
  },
  primaryBtnText: { color: "#FFFFFF", fontSize: 13.5, fontWeight: "800" },
  secondaryBtn: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    paddingVertical: 13,
    borderRadius: 11,
    alignItems: "center",
  },
  secondaryBtnText: { color: "#0F172A", fontSize: 13.5, fontWeight: "800" },
  dangerBtn: {
    backgroundColor: "#DC2626",
    paddingVertical: 13,
    borderRadius: 11,
    alignItems: "center",
  },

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