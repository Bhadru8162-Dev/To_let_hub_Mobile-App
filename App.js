import React, { useEffect, useState } from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  serverTimestamp,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { auth, db } from "./firebaseConfig";

import LandingScreen from "./screens/LandingScreen";
import LoginScreen from "./screens/LoginScreen";
import RegisterScreen from "./screens/RegisterScreen";
import HomeScreen from "./screens/HomeScreen";
import PropertyDetailsScreen from "./screens/PropertyDetailsScreen";
import PostPropertyScreen from "./screens/PostPropertyScreen";
import ProfileScreen from "./screens/ProfileScreen";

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

export default function App() {
  const [screen, setScreen] = useState("landing");
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [properties, setProperties] = useState(starterProperties);
  const [enquiries, setEnquiries] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          name:
            firebaseUser.displayName ||
            (firebaseUser.email ? firebaseUser.email.split("@")[0] : "Explorer"),
          email: firebaseUser.email || "",
          phone: firebaseUser.phoneNumber || "",
        });
        setScreen((prev) =>
          prev === "landing" || prev === "login" || prev === "register"
            ? "home"
            : prev
        );
      } else {
        setUser(null);
        setEnquiries([]);
        setFavorites([]);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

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
          list.sort((a, b) => {
            const ta = a.createdAt?.seconds || 0;
            const tb = b.createdAt?.seconds || 0;
            return tb - ta;
          });
          setEnquiries(list);
        },
        () => {
          setEnquiries([]);
        }
      );
      return () => unsubscribe();
    } catch (_) {
      setEnquiries([]);
    }
  }, [user?.uid]);

  // Listen to persistent favorites under users/{uid}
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

    // Update UI immediately
    setFavorites(updatedFavorites);

    // Persist to Firestore when signed in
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

  const handleSendEnquiry = async (enquiryData) => {
    await addDoc(collection(db, "enquiries"), {
      ...enquiryData,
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

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (_) {}
    setUser(null);
    setFavorites([]);
    setEnquiries([]);
    setSelectedProperty(null);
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

  return (
    <SafeAreaProvider>
      {screen === "landing" && (
        <LandingScreen
          onNavigate={(target) => {
            if (target === "login") setScreen("login");
            else if (target === "register") setScreen("register");
            else if (target === "home") setScreen("home");
          }}
        />
      )}

      {screen === "login" && (
        <LoginScreen
          onBack={() => setScreen("landing")}
          onGoToRegister={() => setScreen("register")}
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
          onRegisterSuccess={(newUser) => {
            setUser(newUser);
            setScreen("home");
          }}
        />
      )}

      {screen === "home" && (
        <HomeScreen
          user={user}
          properties={properties}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          onSelectProperty={(item) => {
            setSelectedProperty(item);
            setScreen("details");
          }}
          onOpenPostProperty={() => setScreen("post")}
          onOpenProfile={() => setScreen("profile")}
        />
      )}

      {screen === "details" && (
        <PropertyDetailsScreen
          property={selectedProperty}
          user={user}
          onSendEnquiry={handleSendEnquiry}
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

      {screen === "profile" && (
        <ProfileScreen
          user={user}
          savedCount={favorites.length}
          myListingsCount={myListings.length}
          myListings={myListings}
          myEnquiries={enquiries}
          onDeleteEnquiry={handleDeleteEnquiry}
          onUpdateListing={handleUpdateProperty}
          onDeleteListing={handleDeleteProperty}
          onBack={() => setScreen("home")}
          onOpenPostProperty={() => setScreen("post")}
          onLogout={handleLogout}
        />
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingWrap: {
    flex: 1,
    backgroundColor: "#0F172A",
    alignItems: "center",
    justifyContent: "center",
  },
});