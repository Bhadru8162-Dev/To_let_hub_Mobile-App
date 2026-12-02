import React, { useState } from "react";
import { Alert } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import LandingScreen from "./screens/LandingScreen";
import RegisterScreen from "./screens/RegisterScreen";
import LoginScreen from "./screens/LoginScreen";
import HomeScreen from "./screens/HomeScreen";
import PropertyDetailsScreen from "./screens/PropertyDetailsScreen";
import PostPropertyScreen from "./screens/PostPropertyScreen";
import ProfileScreen from "./screens/ProfileScreen";

const initialProperties = [
  {
    id: "1",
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
    id: "2",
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
    id: "3",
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
    id: "4",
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
  const [registeredUsers, setRegisteredUsers] = useState([]);
  const [user, setUser] = useState(null);
  const [properties, setProperties] = useState(initialProperties);
  const [favorites, setFavorites] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [myListingsCount, setMyListingsCount] = useState(0);

  const handleRegisterAccount = (newUser) => {
    setRegisteredUsers((prev) => [...prev, newUser]);
    setUser(newUser);
    setCurrentScreen("home");
    Alert.alert(
      "Account Verified! 🎉",
      `Welcome to ToLetHub, ${newUser.name}! Your account is active.`
    );
  };

  const handleAuthSuccess = (userData) => {
    setUser(userData);
    setCurrentScreen("home");
  };

  const handleLogout = () => {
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

  const handleAddProperty = (newProperty) => {
    setProperties((prev) => [newProperty, ...prev]);
    setMyListingsCount((prev) => prev + 1);
    setCurrentScreen("home");
  };

  const handleSwitchRole = (newRole) => {
    setUser((prev) => (prev ? { ...prev, role: newRole } : prev));
  };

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
          onRegisterAccount={handleRegisterAccount}
          existingUsers={registeredUsers}
        />
      );
    }

    if (currentScreen === "login") {
      return (
        <LoginScreen
          onNavigate={setCurrentScreen}
          onAuthSuccess={handleAuthSuccess}
          registeredUsers={registeredUsers}
        />
      );
    }

    return <LandingScreen onNavigate={setCurrentScreen} />;
  };

  return <SafeAreaProvider>{renderScreen()}</SafeAreaProvider>;
}