import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Register from "./pages/Register";
import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ForgotPassword from "./pages/ForgotPassword";

import CitizenDashboard from "./pages/CitizenDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import StaffDashboard from "./pages/StaffDashboard";

import ComplaintManagement from "./pages/ComplaintManagement";
import AreaManagement from "./pages/AreaManagement";

import WastePrediction from "./pages/WastePrediction";
import WasteMap from "./pages/WasteMap";
import RouteOptimization from "./pages/RouteOptimization";
import AIChatbot from "./pages/AIChatbot";
import ReportsAnalytics from "./pages/ReportsAnalytics";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/reports-analytics" element={<ReportsAnalytics />} />
        <Route path="/ai-chatbot" element={<AIChatbot />} />
        <Route path="/route-optimization" element={<RouteOptimization />} />
        <Route path="/waste-map" element={<WasteMap />} />
        <Route path="/predictions" element={<WastePrediction />} />

        <Route path="/complaints" element={<ComplaintManagement />} />
        <Route path="/areas" element={<AreaManagement />} />

        <Route path="/staff" element={<StaffDashboard />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/citizen" element={<CitizenDashboard />} />

        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/register" element={<Register />} />

        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;