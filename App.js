import React, { useState, useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  doc,
  getDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "./firebaseConfig";

import LandingScreen from "./screens/LandingScreen";
import RegisterScreen from "./screens/RegisterScreen";
import LoginScreen from "./screens/LoginScreen";
import HomeScreen from "./screens/HomeScreen";
import PropertyDetailsScreen from "./screens/PropertyDetailsScreen";
import PostPropertyScreen from "./screens/PostPropertyScreen";
import ProfileScreen from "./screens/ProfileScreen";

const starterProperties = [
  {
    id: "starter-1",
    title: "Modern 2 BHK Apartment",
    location: "Dilsukhnagar, Hyderabad",
    price: 12000,
    priceLabel: "₹12,000",
    deposit: "2 Months Rent",
    type: "Family",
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
    title: "Fully Furnished Room",
    location: "LB Nagar, Hyderabad",
    price: 6500,
    priceLabel: "₹6,500",
    deposit: "1 Month Rent",
    type: "Bachelor",
    bedrooms: "1 Bed",
    bathrooms: "1 Bath",
    area: "450 sq.ft",
    ownerName: "Karthik Sharma",
    ownerPhone: "+91 98490 44556",
    featured: true,
    image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800",
  },
  {
    id: "starter-3",
    title: "Spacious 3 BHK House",
    location: "Jubilee Hills, Hyderabad",
    price: 18000,
    priceLabel: "₹18,000",
    deposit: "2 Months Rent",
    type: "Family",
    bedrooms: "3 Beds",
    bathrooms: "3 Baths",
    area: "1,850 sq.ft",
    ownerName: "Venkat Reddy",
    ownerPhone: "+91 97001 77889",
    featured: true,
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800",
  },
  {
    id: "starter-4",
    title: "Executive Mens & Womens PG",
    location: "Madhapur, Hyderabad",
    price: 7500,
    priceLabel: "₹7,500",
    deposit: "₹3,000",
    type: "PG",
    bedrooms: "2 Sharing",
    bathrooms: "Attached",
    area: "WiFi + Food",
    ownerName: "Anitha Devi",
    ownerPhone: "+91 99890 33221",
    featured: false,
    image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800",
  },
];

export default function App() {
  const [currentScreen, setCurrentScreen] = useState("landing");
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [properties, setProperties] = useState(starterProperties);
  const [favorites, setFavorites] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);

  // 1. Listen for Firebase Auth session persistence safely
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const fallbackUser = {
          uid: firebaseUser.uid,
          name:
            firebaseUser.displayName ||
            (firebaseUser.email ? firebaseUser.email.split("@")[0] : "Explorer"),
          email: firebaseUser.email || "",
          phone: "",
          role: "Tenant",
        };

        // Set user & route to Home immediately so Firestore rules never block login
        setUser((prev) => prev || fallbackUser);
        setCurrentScreen("home");

        try {
          const userSnap = await getDoc(doc(db, "users", firebaseUser.uid));
          if (userSnap.exists()) {
            setUser({ ...fallbackUser, ...userSnap.data() });
          }
        } catch (err) {
          console.log("Firestore profile read skipped:", err.message);
        }
      } else {
        setUser(null);
      }
      setAuthLoading(false);
    });

    return () => unsubscribeAuth();
  }, []);

  // 2. Real-time listener for Cloud Firestore properties
  useEffect(() => {
    const q = query(collection(db, "properties"), orderBy("createdAt", "desc"));
    const unsubscribeProps = onSnapshot(
      q,
      (snapshot) => {
        const cloudListings = snapshot.docs.map((docItem) => ({
          id: docItem.id,
          ...docItem.data(),
        }));
        setProperties([...cloudListings, ...starterProperties]);
      },
      (error) => {
        console.log("Firestore properties listener:", error.message);
      }
    );

    return () => unsubscribeProps();
  }, []);

  const handleAuthSuccess = (userData) => {
    setUser(userData);
    setCurrentScreen("home");
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.log("Sign out error:", err.message);
    }
    setUser(null);
    setSelectedProperty(null);
    setCurrentScreen("landing");
  };

  const handleToggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectProperty = (property) => {
    setSelectedProperty(property);
    setCurrentScreen("details");
  };

  const handleAddProperty = async (newProperty) => {
    try {
      const { id, ...propertyPayload } = newProperty;
      await addDoc(collection(db, "properties"), {
        ...propertyPayload,
        ownerId: user?.uid || "anonymous",
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      console.log("Error saving property to Firestore:", err.message);
      setProperties((prev) => [newProperty, ...prev]);
    }
    setCurrentScreen("home");
  };

  const handleSwitchRole = async (newRole) => {
    setUser((prev) => (prev ? { ...prev, role: newRole } : prev));
    if (user?.uid) {
      try {
        await updateDoc(doc(db, "users", user.uid), { role: newRole });
      } catch (err) {
        console.log("Error updating role in Firestore:", err.message);
      }
    }
  };

  const myListingsCount = properties.filter(
    (p) => user?.uid && p.ownerId === user.uid
  ).length;

  if (authLoading) {
    return (
      <SafeAreaProvider>
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "#0B1120",
          }}
        >
          <ActivityIndicator size="large" color="#3B82F6" />
        </View>
      </SafeAreaProvider>
    );
  }

  const renderScreen = () => {
    if (user) {
      if (currentScreen === "details" && selectedProperty) {
        return (
          <PropertyDetailsScreen
            property={selectedProperty}
            onBack={() => setCurrentScreen("home")}
            isSaved={favorites.includes(selectedProperty.id)}
            onToggleSave={handleToggleFavorite}
          />
        );
      }

      if (currentScreen === "post") {
        return (
          <PostPropertyScreen
            user={user}
            onBack={() => setCurrentScreen("home")}
            onAddProperty={handleAddProperty}
          />
        );
      }

      if (currentScreen === "profile") {
        return (
          <ProfileScreen
            user={user}
            onBack={() => setCurrentScreen("home")}
            onSwitchRole={handleSwitchRole}
            onOpenPostProperty={() => setCurrentScreen("post")}
            onLogout={handleLogout}
            savedCount={favorites.length}
            myListingsCount={myListingsCount}
          />
        );
      }

      return (
        <HomeScreen
          user={user}
          properties={properties}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          onSelectProperty={handleSelectProperty}
          onOpenPostProperty={() => setCurrentScreen("post")}
          onOpenProfile={() => setCurrentScreen("profile")}
        />
      );
    }

    if (currentScreen === "register") {
      return (
        <RegisterScreen
          onNavigate={setCurrentScreen}
          onAuthSuccess={handleAuthSuccess}
        />
      );
    }

    if (currentScreen === "login") {
      return (
        <LoginScreen
          onNavigate={setCurrentScreen}
          onAuthSuccess={handleAuthSuccess}
        />
      );
    }

    return <LandingScreen onNavigate={setCurrentScreen} />;
  };

  return <SafeAreaProvider>{renderScreen()}</SafeAreaProvider>;
}