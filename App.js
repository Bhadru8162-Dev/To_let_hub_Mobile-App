import React, { useEffect, useState } from "react";
import { View, ActivityIndicator, StyleSheet, Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import * as Sentry from "@sentry/react-native";
import {
  onAuthStateChanged,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  serverTimestamp,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  increment,
} from "firebase/firestore";
import { auth, db } from "./firebaseConfig";

import LandingScreen from "./screens/LandingScreen";
import LoginScreen from "./screens/LoginScreen";
import RegisterScreen from "./screens/RegisterScreen";
import HomeScreen from "./screens/HomeScreen";
import PropertyDetailsScreen from "./screens/PropertyDetailsScreen";
import PostPropertyScreen from "./screens/PostPropertyScreen";
import TenantDashboardScreen from "./screens/TenantDashboardScreen";
import OwnerDashboardScreen from "./screens/OwnerDashboardScreen";
import HotelsScreen from "./screens/HotelsScreen";
import HotelDetailsScreen from "./screens/HotelDetailsScreen";
import PostHotelScreen from "./screens/PostHotelScreen";
import SupportScreen from "./screens/SupportScreen";

// Replace with your real DSN from sentry.io before production build
const SENTRY_DSN = "YOUR_SENTRY_DSN_HERE";
if (SENTRY_DSN && SENTRY_DSN !== "YOUR_SENTRY_DSN_HERE") {
  Sentry.init({
    dsn: SENTRY_DSN,
    tracesSampleRate: 0.2,
    enableAutoSessionTracking: true,
  });
}

const starterProperties = [
  {
    id: "starter-1",
    title: "Modern 2 BHK Apartment",
    city: "Hyderabad",
    location: "Dilsukhnagar, Hyderabad",
    price: 12000,
    priceLabel: "₹12,000",
    maintenance: "Included",
    deposit: "2 Months Rent",
    listedBy: "Owner",
    type: "Family",
    furnishing: "Semi-Furnished",
    parking: "Bike & Car",
    availableFrom: "Immediately",
    bedrooms: "2 Beds",
    bathrooms: "2 Baths",
    area: "1,150 sq.ft",
    ownerName: "Srinivas Rao",
    ownerPhone: "+91 98480 11223",
    featured: true,
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800",
  },
  {
    id: "starter-2",
    title: "Fully Furnished Studio Room",
    city: "Bengaluru",
    location: "Koramangala, Bengaluru",
    price: 14500,
    priceLabel: "₹14,500",
    maintenance: "₹1,000/mo",
    deposit: "3 Months Rent",
    listedBy: "Owner",
    type: "Bachelor",
    furnishing: "Fully Furnished",
    parking: "Bike Only",
    availableFrom: "Immediately",
    bedrooms: "1 Bed",
    bathrooms: "1 Bath",
    area: "480 sq.ft",
    ownerName: "Karthik Nair",
    ownerPhone: "+91 98490 44556",
    featured: true,
    image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800",
  },
  {
    id: "starter-3",
    title: "Spacious 3 BHK Hill View House",
    city: "Shillong",
    location: "Laitumkhrah, Shillong",
    price: 18000,
    priceLabel: "₹18,000",
    maintenance: "Included",
    deposit: "2 Months Rent",
    listedBy: "Owner",
    type: "Family",
    furnishing: "Semi-Furnished",
    parking: "Bike & Car",
    availableFrom: "Immediately",
    bedrooms: "3 Beds",
    bathrooms: "3 Baths",
    area: "1,850 sq.ft",
    ownerName: "David Lyngdoh",
    ownerPhone: "+91 97001 77889",
    featured: true,
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800",
  },
  {
    id: "starter-4",
    title: "Executive Mens & Womens PG",
    city: "Pune",
    location: "Hinjewadi, Pune",
    price: 7500,
    priceLabel: "₹7,500",
    maintenance: "Included",
    deposit: "₹3,000",
    listedBy: "Owner",
    type: "PG",
    furnishing: "Fully Furnished",
    parking: "Bike Only",
    availableFrom: "Immediately",
    bedrooms: "2 Sharing",
    bathrooms: "Attached",
    area: "WiFi + Food",
    ownerName: "Anitha Kulkarni",
    ownerPhone: "+91 99890 33221",
    featured: false,
    image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800",
  },
  {
    id: "starter-5",
    title: "Compact 1 BHK Near Metro",
    city: "Mumbai",
    location: "Andheri West, Mumbai",
    price: 22000,
    priceLabel: "₹22,000",
    maintenance: "₹1,500/mo",
    deposit: "3 Months Rent",
    listedBy: "Owner",
    type: "Apartments",
    furnishing: "Semi-Furnished",
    parking: "Bike Only",
    availableFrom: "1st Next Month",
    bedrooms: "1 Bed",
    bathrooms: "1 Bath",
    area: "560 sq.ft",
    ownerName: "Rohan Deshmukh",
    ownerPhone: "+91 98201 55667",
    featured: true,
    image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800",
  },
  {
    id: "starter-6",
    title: "Sunlit 2 BHK Builder Floor",
    city: "Delhi NCR",
    location: "Saket, Delhi NCR",
    price: 16500,
    priceLabel: "₹16,500",
    maintenance: "Included",
    deposit: "2 Months Rent",
    listedBy: "Owner",
    type: "Family",
    furnishing: "Semi-Furnished",
    parking: "Car Only",
    availableFrom: "Immediately",
    bedrooms: "2 Beds",
    bathrooms: "2 Baths",
    area: "1,050 sq.ft",
    ownerName: "Amit Verma",
    ownerPhone: "+91 98110 99887",
    featured: false,
    image: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800",
  },
  {
    id: "starter-7",
    title: "Peaceful 2 BHK Independent Home",
    city: "Chennai",
    location: "Adyar, Chennai",
    price: 15000,
    priceLabel: "₹15,000",
    maintenance: "Included",
    deposit: "3 Months Rent",
    listedBy: "Owner",
    type: "Independent",
    furnishing: "Unfurnished",
    parking: "Bike & Car",
    availableFrom: "Immediately",
    bedrooms: "2 Beds",
    bathrooms: "2 Baths",
    area: "1,200 sq.ft",
    ownerName: "Priya Subramanian",
    ownerPhone: "+91 94440 22334",
    featured: false,
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800",
  },
  {
    id: "starter-8",
    title: "Modern 2 BHK IT Hub Flat",
    city: "Kolkata",
    location: "Salt Lake, Kolkata",
    price: 11000,
    priceLabel: "₹11,000",
    maintenance: "₹800/mo",
    deposit: "2 Months Rent",
    listedBy: "Owner",
    type: "Apartments",
    furnishing: "Semi-Furnished",
    parking: "Bike & Car",
    availableFrom: "Immediately",
    bedrooms: "2 Beds",
    bathrooms: "2 Baths",
    area: "980 sq.ft",
    ownerName: "Sourav Chatterjee",
    ownerPhone: "+91 98300 66778",
    featured: false,
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800",
  },
  {
    id: "starter-9",
    title: "Cozy 1 BHK Student & Tech Stay",
    city: "Guwahati",
    location: "Beltola, Guwahati",
    price: 8500,
    priceLabel: "₹8,500",
    maintenance: "Included",
    deposit: "1 Month Rent",
    listedBy: "Owner",
    type: "Bachelor",
    furnishing: "Semi-Furnished",
    parking: "Bike Only",
    availableFrom: "Immediately",
    bedrooms: "1 Bed",
    bathrooms: "1 Bath",
    area: "520 sq.ft",
    ownerName: "Bikash Das",
    ownerPhone: "+91 94350 44332",
    featured: false,
    image: "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800",
  },
  {
    id: "starter-10",
    title: "Airy 2 BHK Pink City Apartment",
    city: "Jaipur",
    location: "Malviya Nagar, Jaipur",
    price: 10500,
    priceLabel: "₹10,500",
    maintenance: "Included",
    deposit: "1 Month Rent",
    listedBy: "Owner",
    type: "Family",
    furnishing: "Fully Furnished",
    parking: "Bike & Car",
    availableFrom: "Immediately",
    bedrooms: "2 Beds",
    bathrooms: "2 Baths",
    area: "1,100 sq.ft",
    ownerName: "Rajesh Sharma",
    ownerPhone: "+91 98290 11229",
    featured: false,
    image: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800",
  },
];

const starterHotels = [
  {
    id: "hotel-1",
    name: "Deccan Comfort Inn",
    city: "Hyderabad",
    state: "Telangana",
    location: "Banjara Hills, Hyderabad",
    category: "Budget Hotel",
    pricePerNight: 1800,
    priceLabel: "₹1,800",
    roomTypes: ["Standard AC", "Deluxe Queen", "Family Suite"],
    amenities: ["Free Wi-Fi", "AC", "Breakfast", "Parking", "24/7 Check-in"],
    checkInTime: "12:00 PM",
    checkOutTime: "11:00 AM",
    rating: 4.5,
    ownerName: "Ramesh Reddy",
    ownerPhone: "+91 98480 11223",
    status: "available",
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
  },
  {
    id: "hotel-2",
    name: "Pine Mist Homestay",
    city: "Shillong",
    state: "Meghalaya",
    location: "Police Bazar, Shillong",
    category: "Homestay",
    pricePerNight: 2400,
    priceLabel: "₹2,400",
    roomTypes: ["Mountain View Room", "Deluxe Twin", "Family Cottage"],
    amenities: ["Free Wi-Fi", "Geyser", "Breakfast", "Hill View", "Parking"],
    checkInTime: "1:00 PM",
    checkOutTime: "11:00 AM",
    rating: 4.8,
    ownerName: "Wansuk Marbaniang",
    ownerPhone: "+91 97001 55667",
    status: "available",
    image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800",
  },
  {
    id: "hotel-3",
    name: "Palm Breeze Resort",
    city: "Goa",
    state: "Goa",
    location: "Calangute, Goa",
    category: "Resort",
    pricePerNight: 3600,
    priceLabel: "₹3,600",
    roomTypes: ["Poolside King", "Deluxe Balcony", "Villa Suite"],
    amenities: ["Swimming Pool", "Free Wi-Fi", "AC", "Breakfast", "Beach Access"],
    checkInTime: "2:00 PM",
    checkOutTime: "11:00 AM",
    rating: 4.7,
    ownerName: "Nikhil Kamat",
    ownerPhone: "+91 98220 33445",
    status: "available",
    image: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800",
  },
  {
    id: "hotel-4",
    name: "Tech Hub Urban Suites",
    city: "Bengaluru",
    state: "Karnataka",
    location: "Indiranagar, Bengaluru",
    category: "Boutique",
    pricePerNight: 2600,
    priceLabel: "₹2,600",
    roomTypes: ["Executive Room", "Studio Suite", "Deluxe King"],
    amenities: ["High-Speed Wi-Fi", "AC", "Work Desk", "Gym", "24/7 Check-in"],
    checkInTime: "12:00 PM",
    checkOutTime: "11:00 AM",
    rating: 4.6,
    ownerName: "Kavya Shetty",
    ownerPhone: "+91 98450 77889",
    status: "available",
    image: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800",
  },
  {
    id: "hotel-5",
    name: "Pink Haveli Stay",
    city: "Jaipur",
    state: "Rajasthan",
    location: "Bani Park, Jaipur",
    category: "Homestay",
    pricePerNight: 1950,
    priceLabel: "₹1,950",
    roomTypes: ["Heritage Room", "Courtyard Deluxe", "Royal Family"],
    amenities: ["Breakfast", "AC", "Free Wi-Fi", "Rooftop Cafe", "Parking"],
    checkInTime: "12:00 PM",
    checkOutTime: "10:30 AM",
    rating: 4.7,
    ownerName: "Vikram Singh",
    ownerPhone: "+91 98290 44551",
    status: "available",
    image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800",
  },
  {
    id: "hotel-6",
    name: "Backpacker Transit Hostel",
    city: "Guwahati",
    state: "Assam",
    location: "Paltan Bazar, Guwahati",
    category: "Hostel / Dorm",
    pricePerNight: 650,
    priceLabel: "₹650",
    roomTypes: ["Mixed Dorm Bed", "Female Dorm Bed", "Private Budget Room"],
    amenities: ["Free Wi-Fi", "Lockers", "Common Lounge", "24/7 Check-in"],
    checkInTime: "12:00 PM",
    checkOutTime: "11:00 AM",
    rating: 4.4,
    ownerName: "Anirban Bora",
    ownerPhone: "+91 94350 99881",
    status: "available",
    image: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800",
  },
];

function App() {
  const [screen, setScreen] = useState("landing");
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [properties, setProperties] = useState(starterProperties);
  const [hotels, setHotels] = useState(starterHotels);
  const [enquiries, setEnquiries] = useState([]);
  const [mySentEnquiries, setMySentEnquiries] = useState([]);
  const [hotelBookings, setHotelBookings] = useState([]);
  const [mySentBookings, setMySentBookings] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [supportTab, setSupportTab] = useState("help");
  const [supportBackScreen, setSupportBackScreen] = useState("home");

  // Listen to Firebase Auth state & hydrate profile from Firestore
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        let baseProfile = {
          uid: firebaseUser.uid,
          name:
            firebaseUser.displayName ||
            (firebaseUser.email ? firebaseUser.email.split("@")[0] : "Explorer"),
          email: firebaseUser.email || "",
          phone: firebaseUser.phoneNumber || "",
          role: "Tenant",
        };

        try {
          const snap = await getDoc(doc(db, "users", firebaseUser.uid));
          if (snap.exists()) {
            baseProfile = { ...baseProfile, ...snap.data() };
          }
        } catch (_) {}

        setUser(baseProfile);
        setScreen((prev) =>
          prev === "landing" || prev === "login" || prev === "register"
            ? "home"
            : prev
        );
      } else {
        setUser(null);
        setEnquiries([]);
        setMySentEnquiries([]);
        setHotelBookings([]);
        setMySentBookings([]);
        setFavorites([]);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Google Sign-In handler (Web popup; native requires dev/EAS build)
  const handleGoogleSignIn = async (extraProfile = {}) => {
    if (Platform.OS !== "web") {
      throw new Error(
        "Native Google Sign-In requires a dev/EAS build with @react-native-google-signin/google-signin. Use Email or OTP on mobile for now."
      );
    }

    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const cred = await signInWithPopup(auth, provider);
    const firebaseUser = cred.user;

    const userRef = doc(db, "users", firebaseUser.uid);
    const existingSnap = await getDoc(userRef);
    const existingData = existingSnap.exists() ? existingSnap.data() : {};

    const profileData = {
      uid: firebaseUser.uid,
      name:
        extraProfile.name?.trim() ||
        existingData.name ||
        firebaseUser.displayName ||
        firebaseUser.email?.split("@")[0] ||
        "ToLetHub User",
      email: (firebaseUser.email || existingData.email || "").toLowerCase(),
      phone: extraProfile.phone || existingData.phone || "",
      role: extraProfile.role || existingData.role || "Tenant",
      verifiedVia: "google",
    };

    await setDoc(
      userRef,
      {
        ...existingData,
        ...profileData,
        updatedAt: serverTimestamp(),
        ...(existingSnap.exists() ? {} : { createdAt: serverTimestamp() }),
      },
      { merge: true }
    );

    return profileData;
  };

  // Phone OTP hooks (ready for Cloud Function / SMS gateway integration)
  const handleRequestPhoneOtp = async (_fullPhone) => {
    // Wire your SMS/OTP backend endpoint here when ready.
  };

  const handleVerifyPhoneOtp = async (_fullPhone, _otpCode) => {
    return null;
  };

  // Listen to Firestore properties in real time
  useEffect(() => {
    try {
      const q = query(
        collection(db, "properties"),
        orderBy("createdAt", "desc")
      );
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const cloudListings = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...docSnap.data(),
          }));
          setProperties([...cloudListings, ...starterProperties]);
        },
        () => {
          setProperties(starterProperties);
        }
      );
      return () => unsubscribe();
    } catch (_) {
      setProperties(starterProperties);
    }
  }, []);

  // Listen to Firestore hotels in real time
  useEffect(() => {
    try {
      const q = query(collection(db, "hotels"), orderBy("createdAt", "desc"));
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const cloudHotels = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...docSnap.data(),
          }));
          setHotels([...cloudHotels, ...starterHotels]);
        },
        () => {
          setHotels(starterHotels);
        }
      );
      return () => unsubscribe();
    } catch (_) {
      setHotels(starterHotels);
    }
  }, []);

  // Listen to received enquiries for the logged-in owner
  useEffect(() => {
    if (!user?.uid) {
      setEnquiries([]);
      return;
    }

    try {
      const q = query(
        collection(db, "enquiries"),
        where("ownerId", "==", user.uid)
      );
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const list = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...docSnap.data(),
          }));
          list.sort(
            (a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)
          );
          setEnquiries(list);
        },
        () => setEnquiries([])
      );
      return () => unsubscribe();
    } catch (_) {
      setEnquiries([]);
    }
  }, [user?.uid]);

  // Listen to enquiries sent BY the logged-in tenant
  useEffect(() => {
    if (!user?.uid) {
      setMySentEnquiries([]);
      return;
    }

    try {
      const q = query(
        collection(db, "enquiries"),
        where("tenantId", "==", user.uid)
      );
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const list = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...docSnap.data(),
          }));
          list.sort(
            (a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)
          );
          setMySentEnquiries(list);
        },
        () => setMySentEnquiries([])
      );
      return () => unsubscribe();
    } catch (_) {
      setMySentEnquiries([]);
    }
  }, [user?.uid]);

  // Listen to hotel booking requests for the logged-in owner
  useEffect(() => {
    if (!user?.uid) {
      setHotelBookings([]);
      return;
    }

    try {
      const q = query(
        collection(db, "hotelBookings"),
        where("ownerId", "==", user.uid)
      );
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const list = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...docSnap.data(),
          }));
          list.sort(
            (a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)
          );
          setHotelBookings(list);
        },
        () => setHotelBookings([])
      );
      return () => unsubscribe();
    } catch (_) {
      setHotelBookings([]);
    }
  }, [user?.uid]);

  // Listen to hotel bookings sent BY the logged-in guest
  useEffect(() => {
    if (!user?.uid) {
      setMySentBookings([]);
      return;
    }

    try {
      const q = query(
        collection(db, "hotelBookings"),
        where("guestId", "==", user.uid)
      );
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const list = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...docSnap.data(),
          }));
          list.sort(
            (a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)
          );
          setMySentBookings(list);
        },
        () => setMySentBookings([])
      );
      return () => unsubscribe();
    } catch (_) {
      setMySentBookings([]);
    }
  }, [user?.uid]);

  // Listen to persistent favorites & phone under users/{uid}
  useEffect(() => {
    if (!user?.uid) {
      setFavorites([]);
      return;
    }

    try {
      const userDocRef = doc(db, "users", user.uid);
      const unsubscribe = onSnapshot(
        userDocRef,
        (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            if (Array.isArray(data.favorites)) {
              setFavorites(data.favorites);
            }
            if (data.phone) {
              setUser((prev) =>
                prev && prev.phone !== data.phone
                  ? { ...prev, phone: data.phone }
                  : prev
              );
            }
          }
        },
        () => {}
      );
      return () => unsubscribe();
    } catch (_) {}
  }, [user?.uid]);

  const handleToggleFavorite = async (propertyId) => {
    const updatedFavorites = favorites.includes(propertyId)
      ? favorites.filter((id) => id !== propertyId)
      : [...favorites, propertyId];

    setFavorites(updatedFavorites);

    if (user?.uid) {
      try {
        await setDoc(
          doc(db, "users", user.uid),
          {
            favorites: updatedFavorites,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch (_) {}
    }
  };

  const handleAddProperty = async (newProperty) => {
    const propertyPayload = {
      ...newProperty,
      ownerId: user?.uid || "guest",
      createdAt: serverTimestamp(),
    };

    try {
      await addDoc(collection(db, "properties"), propertyPayload);
    } catch (_) {
      setProperties((prev) => [newProperty, ...prev]);
    }
    setScreen("home");
  };

  const handleUpdateProperty = async (propertyId, updates) => {
    try {
      await updateDoc(doc(db, "properties", propertyId), updates);
    } catch (_) {
      setProperties((prev) =>
        prev.map((p) => (p.id === propertyId ? { ...p, ...updates } : p))
      );
    }
  };

  const handleDeleteProperty = async (propertyId) => {
    try {
      await deleteDoc(doc(db, "properties", propertyId));
    } catch (_) {
      setProperties((prev) => prev.filter((p) => p.id !== propertyId));
    }
  };

  const handleIncrementMetric = async (propertyId, field) => {
    if (!propertyId || String(propertyId).startsWith("starter-")) return;
    try {
      await updateDoc(doc(db, "properties", propertyId), {
        [field]: increment(1),
      });
    } catch (_) {
      setProperties((prev) =>
        prev.map((p) =>
          p.id === propertyId ? { ...p, [field]: (p[field] || 0) + 1 } : p
        )
      );
    }
  };

  const handleSendEnquiry = async (enquiryData) => {
    await addDoc(collection(db, "enquiries"), {
      ...enquiryData,
      tenantId: user?.uid || "guest",
      createdAt: serverTimestamp(),
    });
  };

  const handleDeleteEnquiry = async (enquiryId) => {
    try {
      await deleteDoc(doc(db, "enquiries", enquiryId));
    } catch (_) {
      setEnquiries((prev) => prev.filter((e) => e.id !== enquiryId));
    }
  };

  const handleAddHotel = async (newHotel) => {
    const hotelPayload = {
      ...newHotel,
      ownerId: user?.uid || "guest",
      createdAt: serverTimestamp(),
    };

    try {
      await addDoc(collection(db, "hotels"), hotelPayload);
    } catch (_) {
      setHotels((prev) => [{ id: `local-${Date.now()}`, ...newHotel }, ...prev]);
    }
    setScreen("hotels");
  };

  const handleUpdateHotel = async (hotelId, updates) => {
    try {
      await updateDoc(doc(db, "hotels", hotelId), updates);
    } catch (_) {
      setHotels((prev) =>
        prev.map((h) => (h.id === hotelId ? { ...h, ...updates } : h))
      );
    }
  };

  const handleDeleteHotel = async (hotelId) => {
    try {
      await deleteDoc(doc(db, "hotels", hotelId));
    } catch (_) {
      setHotels((prev) => prev.filter((h) => h.id !== hotelId));
    }
  };

  const handleAddHotelBooking = async (bookingData) => {
    await addDoc(collection(db, "hotelBookings"), {
      ...bookingData,
      guestId: user?.uid || "guest",
      status: "pending",
      createdAt: serverTimestamp(),
    });
  };

  const handleUpdateBookingStatus = async (bookingId, status) => {
    try {
      await updateDoc(doc(db, "hotelBookings", bookingId), { status });
    } catch (_) {
      setHotelBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status } : b))
      );
    }
  };

  const openSupport = (tab = "help", fromScreen = "home") => {
    setSupportTab(tab);
    setSupportBackScreen(fromScreen);
    setScreen("support");
  };

  const handleSubmitTicket = async (ticketData) => {
    await addDoc(collection(db, "supportTickets"), {
      ...ticketData,
      createdAt: serverTimestamp(),
    });
  };

  const handleReportListing = async (reportData) => {
    await addDoc(collection(db, "reports"), {
      ...reportData,
      createdAt: serverTimestamp(),
    });

    if (
      reportData?.propertyId &&
      !String(reportData.propertyId).startsWith("starter-")
    ) {
      const propRef = doc(db, "properties", reportData.propertyId);
      try {
        await updateDoc(propRef, {
          reportCount: increment(1),
        });
        const snap = await getDoc(propRef);
        if (snap.exists() && (snap.data().reportCount || 0) >= 3) {
          await updateDoc(propRef, { flagged: true });
        }
      } catch (_) {}
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (_) {}
    setUser(null);
    setFavorites([]);
    setEnquiries([]);
    setMySentEnquiries([]);
    setHotelBookings([]);
    setMySentBookings([]);
    setSelectedProperty(null);
    setSelectedHotel(null);
    setScreen("landing");
  };

  if (authLoading) {
    return (
      <SafeAreaProvider>
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      </SafeAreaProvider>
    );
  }

  const myListings = properties.filter(
    (p) =>
      (user?.uid && p.ownerId === user.uid) ||
      (user?.name && p.ownerName === user.name)
  );

  const myHotels = hotels.filter(
    (h) =>
      (user?.uid && h.ownerId === user.uid) ||
      (user?.name && h.ownerName === user.name)
  );

  return (
    <SafeAreaProvider>
      {screen === "landing" && (
        <LandingScreen
          onOpenSupport={(tab) => openSupport(tab, "landing")}
          onNavigate={(target) => {
            if (target === "login") setScreen("login");
            else if (target === "register") setScreen("register");
            else if (target === "hotels") setScreen("login");
            else if (target === "home") setScreen("home");
          }}
        />
      )}

      {screen === "login" && (
        <LoginScreen
          onBack={() => setScreen("landing")}
          onGoToRegister={() => setScreen("register")}
          onGoogleSignIn={handleGoogleSignIn}
          onRequestPhoneOtp={handleRequestPhoneOtp}
          onVerifyPhoneOtp={handleVerifyPhoneOtp}
          onLoginSuccess={(loggedInUser) => {
            setUser(loggedInUser);
            setScreen("home");
          }}
        />
      )}

      {screen === "register" && (
        <RegisterScreen
          onBack={() => setScreen("landing")}
          onGoToLogin={() => setScreen("login")}
          onGoogleSignIn={handleGoogleSignIn}
          onRegisterSuccess={(newUser) => {
            setUser(newUser);
            setScreen("home");
          }}
        />
      )}

      {screen === "home" && (
        <HomeScreen
          user={user}
          properties={properties.filter((p) => !p.flagged)}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          onSelectProperty={(item) => {
            setSelectedProperty(item);
            setScreen("details");
          }}
          onOpenHotels={() => setScreen("hotels")}
          onOpenPostProperty={() => setScreen("post")}
          onOpenProfile={() => setScreen("profile")}
          onOpenSupport={(tab) => openSupport(tab, "home")}
        />
      )}

      {screen === "hotels" && (
        <HotelsScreen
          hotels={hotels}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          onBack={() => setScreen("home")}
          onSelectHotel={(hotel) => {
            setSelectedHotel(hotel);
            setScreen("hotelDetails");
          }}
          onOpenProfile={() => setScreen("profile")}
          onOpenSupport={(tab) => openSupport(tab, "hotels")}
          onOpenPostHotel={() => setScreen("postHotel")}
        />
      )}

      {screen === "postHotel" && (
        <PostHotelScreen
          user={user}
          onBack={() => setScreen("hotels")}
          onAddHotel={handleAddHotel}
        />
      )}

      {screen === "hotelDetails" && (
        <HotelDetailsScreen
          hotel={selectedHotel}
          user={user}
          onBack={() => setScreen("hotels")}
          onBookHotel={handleAddHotelBooking}
        />
      )}

      {screen === "details" && (
        <PropertyDetailsScreen
          property={selectedProperty}
          user={user}
          onSendEnquiry={handleSendEnquiry}
          onReportListing={handleReportListing}
          onIncrementMetric={handleIncrementMetric}
          onBack={() => setScreen("home")}
          isSaved={
            selectedProperty ? favorites.includes(selectedProperty.id) : false
          }
          onToggleSave={handleToggleFavorite}
        />
      )}

      {screen === "post" && (
        <PostPropertyScreen
          user={user}
          onBack={() => setScreen("home")}
          onAddProperty={handleAddProperty}
        />
      )}

      {(screen === "profile" || screen === "tenantDashboard") && (
        <TenantDashboardScreen
          user={user}
          savedCount={favorites.length}
          mySentEnquiries={mySentEnquiries}
          mySentBookings={mySentBookings}
          onUpdateProfile={(updates) =>
            setUser((prev) => (prev ? { ...prev, ...updates } : prev))
          }
          onSwitchToOwner={() => setScreen("ownerDashboard")}
          onBack={() => setScreen("home")}
          onOpenHotels={() => setScreen("hotels")}
          onLogout={handleLogout}
        />
      )}

      {screen === "ownerDashboard" && (
        <OwnerDashboardScreen
          user={user}
          myListings={myListings}
          myHotels={myHotels}
          myEnquiries={enquiries}
          myHotelBookings={hotelBookings}
          onUpdateBookingStatus={handleUpdateBookingStatus}
          onDeleteEnquiry={handleDeleteEnquiry}
          onUpdateListing={handleUpdateProperty}
          onDeleteListing={handleDeleteProperty}
          onUpdateHotel={handleUpdateHotel}
          onDeleteHotel={handleDeleteHotel}
          onUpdateProfile={(updates) =>
            setUser((prev) => (prev ? { ...prev, ...updates } : prev))
          }
          onSwitchToTenant={() => setScreen("tenantDashboard")}
          onBack={() => setScreen("home")}
          onOpenPostProperty={() => setScreen("post")}
          onOpenPostHotel={() => setScreen("postHotel")}
          onLogout={handleLogout}
        />
      )}

      {screen === "support" && (
        <SupportScreen
          initialTab={supportTab}
          user={user}
          onBack={() => setScreen(supportBackScreen)}
          onSubmitTicket={handleSubmitTicket}
          onReportListing={handleReportListing}
        />
      )}
    </SafeAreaProvider>
  );
}

export default Sentry.wrap(App);

const styles = StyleSheet.create({
  loadingWrap: {
    flex: 1,
    backgroundColor: "#0F172A",
    alignItems: "center",
    justifyContent: "center",
  },
});