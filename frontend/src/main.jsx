/**
 * ============================================
 * MAIN ENTRY POINT - Application Bootstrap
 * ============================================
 * 
 * WHAT THIS FILE DOES:
 * This is the FIRST file that runs when the React app starts.
 * It sets up the entire application structure and wraps everything
 * with necessary providers and routers.
 * 
 * HOW IT WORKS:
 * 1. ReactDOM creates the root element and renders the app
 * 2. BrowserRouter enables routing (navigation between pages)
 * 3. AuthContextProvider provides authentication state to all components
 * 4. ToastContainer shows notification messages (success/error alerts)
 * 5. App component is the main application component
 * 
 * COMPONENT HIERARCHY:
 * React.StrictMode (development mode checks)
 *   └─ BrowserRouter (enables routing/navigation)
 *       └─ AuthContextProvider (provides auth state globally)
 *           └─ ToastContainer (notification system)
 *               └─ App (main application component)
 */

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { BrowserRouter } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AuthContextProvider } from "./context/AuthContext.jsx";

// Create the root element and render the entire application
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {/* BrowserRouter: Enables client-side routing (navigation between pages) */}
    <BrowserRouter>
      {/* AuthContextProvider: Makes authentication state available to ALL components */}
      <AuthContextProvider>
        {/* ToastContainer: Shows notification popups (success/error messages) */}
        <ToastContainer
          theme="dark"
          position="top-right"
          autoClose={3000}
          closeOnClick
          pauseOnHover={false}
        />
        {/* App: The main application component that contains all pages */}
        <App />
      </AuthContextProvider>
    </BrowserRouter>
  </React.StrictMode>
);
