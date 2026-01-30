/**
 * ============================================
 * AUTHENTICATION CONTEXT - Global Auth State
 * ============================================
 * 
 * WHAT THIS FILE DOES:
 * This file manages authentication state for the ENTIRE application.
 * It stores user information, login status, and user role (patient/doctor/admin).
 * 
 * HOW IT WORKS:
 * 1. Uses React Context API to share auth state across all components
 * 2. Stores user data in browser's localStorage (persists after page refresh)
 * 3. Provides dispatch function to update auth state (login/logout)
 * 
 * AUTHENTICATION FLOW:
 * 1. User logs in → Login page calls dispatch with LOGIN_SUCCESS
 * 2. Auth state updates → User data saved to localStorage
 * 3. All components can access user data via useContext(authContext)
 * 4. User logs out → dispatch with LOGOUT clears all data
 * 
 * BACKEND CONNECTION:
 * - This file doesn't directly connect to backend
 * - Login/Signup pages connect to backend and update this context
 * - Token stored here is used in API requests (see config.js)
 * 
 * USAGE IN COMPONENTS:
 * const { user, token, role, dispatch } = useContext(authContext);
 */

import { createContext, useContext, useEffect, useReducer } from "react";

/**
 * Helper function to safely parse JSON from localStorage
 * Returns null if parsing fails (prevents app crash)
 */
const parseJSON = (value) => {
  try {
    return JSON.parse(value);
  } catch (e) {
    return null;
  }
};

/**
 * Helper function to get user data from browser's localStorage
 * localStorage persists data even after browser is closed
 */
const getUserFromLocalStorage = () => {
  const user = localStorage.getItem("user");
  return user ? parseJSON(user) : null;
};

/**
 * Initial state: Try to load user data from localStorage on app start
 * This allows users to stay logged in even after refreshing the page
 */
const initialState = {
  user: getUserFromLocalStorage(),  // User object (name, email, photo, etc.)
  role: localStorage.getItem("role") || null,  // User role: "patient", "doctor", "admin", etc.
  token: localStorage.getItem("token") || null,  // Authentication token for API requests
};

// Create the context that will hold authentication state
export const authContext = createContext(initialState);

/**
 * Reducer function: Updates auth state based on actions
 * This is called when dispatch() is used (e.g., on login/logout)
 */
const authReducer = (state, action) => {
  switch (action.type) {
    case "LOGIN_START":
      // Clear all auth data (used when starting login process)
      return {
        user: null,
        role: null,
        token: null,
      };
    case "LOGIN_SUCCESS":
      // Set user data after successful login
      // action.payload contains: { user, token, role }
      return {
        user: action.payload.user,
        token: action.payload.token,
        role: action.payload.role,
      };
    case "LOGOUT":
      // Clear all auth data when user logs out
      return {
        user: null,
        role: null,
        token: null,
      };

    default:
      // Return current state if action type doesn't match
      return state;
  }
};

/**
 * AuthContextProvider: Wraps the entire app and provides auth state
 * All child components can access auth data using useContext(authContext)
 */
export const AuthContextProvider = ({ children }) => {
  // useReducer manages state and provides dispatch function to update it
  const [state, dispatch] = useReducer(authReducer, initialState);

  /**
   * useEffect: Automatically save auth state to localStorage whenever it changes
   * This ensures user stays logged in even after page refresh
   */
  useEffect(() => {
    localStorage.setItem("user", JSON.stringify(state.user));
    localStorage.setItem("token", state.token);
    localStorage.setItem("role", state.role);
  }, [state]); // Run whenever state changes

  /**
   * Provide auth state and dispatch function to all child components
   * Any component can access these using: useContext(authContext)
   */
  return (
    <authContext.Provider
      value={{
        user: state.user,        // Current logged-in user data
        token: state.token,      // Authentication token
        role: state.role,        // User role (patient/doctor/admin)
        dispatch,                // Function to update auth state (login/logout)
      }}
    >
      {children}
    </authContext.Provider>
  );
};
