/**
 * ============================================
 * PROTECTED ROUTE - Access Control Component
 * ============================================
 * 
 * WHAT THIS COMPONENT DOES:
 * This component protects routes (pages) that require authentication.
 * It checks if the user is logged in and has the correct role before
 * allowing access to protected pages.
 * 
 * HOW IT WORKS:
 * 1. Checks if user has authentication token (is logged in)
 * 2. If no token → redirects to login page
 * 3. If token exists → checks if user role matches allowed roles
 * 4. If role matches → shows the protected page
 * 5. If role doesn't match → redirects to login page
 * 
 * BACKEND CONNECTION:
 * - Doesn't directly connect to backend
 * - Uses token from AuthContext (which comes from localStorage)
 * - Token was originally received from backend during login
 * 
 * USAGE:
 * <ProtectedRoute allowedRoles={["patient", "doctor"]}>
 *   <MyAccount />
 * </ProtectedRoute>
 * 
 * This ensures only patients and doctors can access MyAccount page.
 */

import React from "react";
import { Navigate } from "react-router-dom";
import { useContext } from "react";
import { authContext } from "../context/AuthContext";

const ProtectedRoute = ({ children, allowedRoles }) => {
  // Get authentication data from global context
  const { token, role } = useContext(authContext);

  /**
   * STEP 1: Check if user is logged in
   * If no token exists, user is not authenticated
   */
  if (!token) {
    // Redirect to login page
    return <Navigate to="/login" replace={true} />;
  }

  /**
   * STEP 2: Check if specific roles are required
   * If no allowedRoles specified, any logged-in user can access
   */
  if (!allowedRoles || allowedRoles.length === 0) {
    return children; // Allow access
  }

  /**
   * STEP 3: Check if user's role matches allowed roles
   * Normalize role names (remove underscores, lowercase)
   */
  const userRole = role?.toLowerCase().replace('_', '');
  const isAllowed = allowedRoles.some(allowedRole =>
    allowedRole.toLowerCase() === userRole
  );

  /**
   * STEP 4: If role doesn't match, deny access
   */
  if (!isAllowed) {
    // Redirect to login page (user doesn't have permission)
    return <Navigate to="/login" replace={true} />;
  }

  /**
   * STEP 5: User is authenticated and has correct role
   * Show the protected page/component
   */
  return children;
};

export default ProtectedRoute;
