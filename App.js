import React, { useState } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import LandingScreen from "./screens/LandingScreen";
import RegisterScreen from "./screens/RegisterScreen";
import LoginScreen from "./screens/LoginScreen";
import HomeScreen from "./screens/HomeScreen";

export default function App() {
  const [currentScreen, setCurrentScreen] = useState("landing");
  const [user, setUser] = useState(null);

  const handleAuthSuccess = (userData) => {
    setUser(userData);
    setCurrentScreen("home");
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentScreen("landing");
  };

  const renderScreen = () => {
    if (currentScreen === "home" && user) {
      return <HomeScreen user={user} onLogout={handleLogout} />;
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