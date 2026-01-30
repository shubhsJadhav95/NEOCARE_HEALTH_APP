/**
 * ============================================
 * CONFIGURATION FILE - Backend Connection URLs
 * ============================================
 * 
 * WHAT THIS FILE DOES:
 * This file contains all the backend server URLs and configuration.
 * It's the central place where we define where our frontend connects to the backend.
 * 
 * IMPORTANT: BACKEND CONNECTION POINTS
 * All API calls in the frontend use these URLs to communicate with the backend servers.
 * 
 * ============================================
 * MAIN BACKEND SERVER
 * ============================================
 * BASE_URL: Main backend server (port 8082)
 * - Handles: Authentication, User management, Doctor management, Appointments, etc.
 * - Used for: Login, Signup, User profiles, Doctor listings, Bookings
 * 
 * Example endpoints:
 * - POST ${BASE_URL}/auth/login          → User login
 * - POST ${BASE_URL}/auth/register       → User registration
 * - GET  ${BASE_URL}/doctors             → Get list of doctors
 * - GET  ${BASE_URL}/users/profile/me    → Get current user profile
 * 
 * ============================================
 * AI SERVICE BACKEND SERVER
 * ============================================
 * AI_BASE_URL: AI/ML service server (port 8085)
 * - Handles: AI chatbot, Image analysis, Prescription scanning, etc.
 * - Used for: Dr.NEO chatbot, PharmaScan, MedPredict, etc.
 * 
 * Example endpoints:
 * - POST ${AI_BASE_URL}/chat/message              → Chat with AI
 * - POST ${AI_BASE_URL}/openai/analyze-image      → Analyze medical images
 * - POST ${AI_BASE_URL}/pharma/analyze-prescription → Scan prescriptions
 * 
 * ============================================
 * AUTHENTICATION TOKEN
 * ============================================
 * token: Gets the authentication token from browser's localStorage
 * - This token is sent with API requests to prove the user is logged in
 * - Stored when user logs in, removed when user logs out
 */

// Main backend server URL - handles authentication, users, doctors, appointments
export const BASE_URL = "http://localhost:8082";

// AI service backend URL - handles AI chatbot, image analysis, ML predictions
export const AI_BASE_URL = "http://localhost:8085/api";

// Get authentication token from browser storage (if user is logged in)
export const token = localStorage.getItem("token");
