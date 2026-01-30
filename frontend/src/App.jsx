/**
 * ============================================
 * MAIN APP COMPONENT - Application Root
 * ============================================
 * 
 * WHAT THIS COMPONENT DOES:
 * This is the root component that decides which layout to show
 * based on the user's authentication status and role.
 * 
 * HOW IT WORKS:
 * 1. Gets user authentication data from AuthContext
 * 2. Checks if user is logged in and what their role is
 * 3. Shows Admin layout if user is admin
 * 4. Shows regular Layout for all other users (including guests)
 * 
 * COMPONENT HIERARCHY:
 * App
 *   ├─ Admin Layout (if admin user)
 *   │   └─ Admin pages (user management, doctor management, etc.)
 *   └─ Regular Layout (for patients, doctors, guests)
 *       └─ Public pages + Protected pages based on role
 * 
 * BACKEND CONNECTION:
 * - This component doesn't directly connect to backend
 * - It uses authentication state from AuthContext
 * - Individual pages within layouts make API calls
 */

import React, { useContext, useEffect } from "react";
import Layout from "./layout/Layout";
import Admin from "./layout/Admin-Layout.jsx";
import { authContext } from "./context/AuthContext";

function App() {
  // Get authentication data from global context
  // This is available to ALL components in the app
  const { user, role, token } = useContext(authContext);

  // Debug logging (can be removed in production)
  useEffect(() => {
    console.log("User: ", user);
    console.log("role: ", role);
    console.log("token: ", token);
  }, [user, role, token]);

  /**
   * Conditional rendering based on user role:
   * - If user is logged in AND role is "admin" → Show Admin layout
   * - Otherwise → Show regular Layout (for patients, doctors, or guests)
   */
  return <>{token && role === "admin" ? <Admin /> : <Layout />}</>;
}

export default App;
