/**
 * ============================================
 * ROUTER CONFIGURATION - Page Navigation
 * ============================================
 * 
 * WHAT THIS FILE DOES:
 * This file defines all the routes (URLs) in the application.
 * It maps URLs to page components and controls which pages users can access.
 * 
 * HOW ROUTING WORKS:
 * - When user visits a URL (e.g., /login), React Router finds the matching Route
 * - The corresponding component is rendered (e.g., <Login />)
 * - ProtectedRoute checks if user is logged in before showing protected pages
 * 
 * ROUTE TYPES:
 * 1. Public Routes: Anyone can access (/, /login, /register)
 * 2. Protected Routes: Require login (wrapped in <ProtectedRoute>)
 * 3. Role-Based Routes: Require specific role (patient/doctor/admin)
 * 
 * BACKEND CONNECTION:
 * - Routes don't directly connect to backend
 * - Individual page components make API calls when they load
 * - ProtectedRoute checks authentication token before allowing access
 * 
 * EXAMPLE:
 * User visits /doctors → <Doctors /> component loads → Component fetches doctor list from backend
 */

import React from "react";
import Home from "../pages/Home";
import Services from "../pages/Services";
import Signup from "../pages/Signup";
import Symptomchk from "../pages/Symptomchk";
import Login from "../pages/Login";
import Contact from "../pages/Contact";
import Doctors from "../pages/Doctors/Doctors";
import DoctorDetails from "../pages/Doctors/DoctorDetails";
import { Routes, Route } from "react-router-dom";
import MyAccount from "../Dashboard/user-account/MyAccount";
import Dashboard from "../Dashboard/doctor-account/Dashboard";
import ProtectedRoute from "./ProtectedRoute";
import CheckoutSuccess from "../pages/CheckoutSuccess";
import { services } from "../assets/data/services.js";
import ForgotPassword from "../pages/ForgotPassword.jsx";
import ResetPassword from "../pages/ResetPassword.jsx";
import UserProfile from "../pages/UserProfile";
import DrNeoChatbot from "../components/DrNeoChatbot";
import PulseSummery from "../pages/PulseSummery";
import MedPredict from "../pages/MedPredict";
import MedRisk from "../pages/MedRisk";
import PulseReport from "../pages/PulseReport";
import PharmaScan from "../pages/PharmaScan";
import PharmaMedicine from "../pages/PharmaMedicine";
import PharmaFast from "../pages/PharmaFast";
import PharmaStore from "../pages/PharmaStore";
import DeliveryTracking from "../pages/DeliveryTracking";
import VirtualDoc from "../pages/VirtualDoc";

const Routers = () => {
  return (
    <Routes>
      {/* ============================================
          PUBLIC ROUTES - No login required
          ============================================ */}
      
      {/* Default route - redirects to login */}
      <Route path="/" element={<Login />} />
      
      {/* Home page - main landing page */}
      <Route path="/home" element={<Home />} />
      
      {/* Symptom checker page */}
      <Route path="/symptomchk" element={<Symptomchk />} />
      
      {/* Doctors listing page - shows all doctors */}
      <Route path="/doctors" element={<Doctors />} />
      
      {/* Doctor details page - shows individual doctor info */}
      {/* :id is a URL parameter (e.g., /doctors/123) */}
      <Route path="/doctors/:id" element={<DoctorDetails />} />
      
      {/* Login page - user authentication */}
      <Route path="/login" element={<Login />} />
      
      {/* Registration page - create new account */}
      <Route path="/register" element={<Signup />} />
      
      {/* Contact page - contact form */}
      <Route path="/contact" element={<Contact />} />
      
      {/* ============================================
          PROTECTED ROUTES - Login required
          ============================================ */}
      
      {/* User profile - accessible to all logged-in users */}
      <Route
        path="/profile"
        element={
          <ProtectedRoute allowedRoles={["patient", "doctor", "labassistant", "pharmacy"]}>
            <UserProfile />
          </ProtectedRoute>
        }
      />
      
      {/* AI Chatbot - Dr.NEO assistant */}
      <Route path="/user/chatbotdoctorassistant" element={<DrNeoChatbot />} />

      {/* ============================================
          USER SERVICE ROUTES - Healthcare services
          ============================================ */}
      
      {/* Pulse Summary service - health report analysis */}
      <Route path="/user/pulsesummery" element={<PulseSummery />} />
      
      {/* Pulse Report - detailed health report */}
      <Route path="/user/pulsesummery/report" element={<PulseReport />} />
      
      {/* MedPredict - medical prediction service */}
      <Route path="/user/medpredict" element={<MedPredict />} />
      
      {/* MedRisk - risk assessment service */}
      <Route path="/user/medrisk" element={<MedRisk />} />
      <Route path="/user/medrisk/hospital" element={<MedRisk />} />
      
      {/* PharmaScan - prescription scanning service */}
      <Route path="/user/pharmascan" element={<PharmaScan />} />
      
      {/* Medicine details from scanned prescription */}
      <Route path="/user/pharmascan/medicine" element={<PharmaMedicine />} />
      
      {/* PharmaFast - fast pharmacy service */}
      <Route path="/user/pharmafast" element={<PharmaFast />} />
      
      {/* Pharmacy store listing */}
      <Route path="/user/pharmafast/pharmastore" element={<PharmaStore />} />
      
      {/* Delivery tracking for pharmacy orders */}
      <Route path="/user/pharmafast/pharmastore/delivery" element={<DeliveryTracking />} />
      
      {/* Virtual Doctor consultation */}
      <Route path="/user/virtualdoc" element={<VirtualDoc />} />

      <Route path="/medrisk2" element={<div>MedRisk2 Service Page</div>} />
      <Route path="/medpredict2" element={<div>MedPredict2 Service Page</div>} />
      <Route path="/pulsesummery2" element={<div>PulseSummery2 Service Page</div>} />
      <Route path="/pharmafast2" element={<div>PharmaFast2 Service Page</div>} />
      <Route path="/pharmscan2" element={<div>PharmScan2 Service Page</div>} />

      {/* Services page - list of all healthcare services */}
      <Route
        path="/services"
        element={
          <ProtectedRoute allowedRoles={["patient", "doctor", "admin", "labassistant", "pharmacy"]}>
            <Services />
          </ProtectedRoute>
        }
      />
      
      {/* Payment success page - after Stripe checkout */}
      <Route path="/checkout-success" element={<CheckoutSuccess />} />
      
      {/* Patient account dashboard - only accessible to patients */}
      <Route
        path="/users/profile/me"
        element={
          <ProtectedRoute allowedRoles={["patient"]}>
            <MyAccount />
          </ProtectedRoute>
        }
      />
      
      {/* Doctor account dashboard - only accessible to doctors */}
      <Route
        path="/doctors/profile/me"
        element={
          <ProtectedRoute allowedRoles={["doctor"]}>
            <Dashboard />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
};

export default Routers;
