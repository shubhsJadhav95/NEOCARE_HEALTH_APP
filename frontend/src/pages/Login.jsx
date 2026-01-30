/**
 * ============================================
 * LOGIN PAGE - User Authentication
 * ============================================
 * 
 * WHAT THIS COMPONENT DOES:
 * This page allows users to log in to their account.
 * It collects email and password, sends them to the backend,
 * and updates the authentication state if login is successful.
 * 
 * BACKEND CONNECTION POINT:
 * ⚡ MAIN BACKEND CONNECTION: POST request to ${BASE_URL}/auth/login
 * - Endpoint: http://localhost:8082/auth/login
 * - Method: POST
 * - Sends: { email, password }
 * - Receives: { user, token, role, message }
 * 
 * AUTHENTICATION FLOW:
 * 1. User enters email and password
 * 2. Form submits → submitHandler() runs
 * 3. POST request sent to backend with credentials
 * 4. Backend validates credentials and returns user data + token
 * 5. Token and user data saved to localStorage
 * 6. AuthContext updated with LOGIN_SUCCESS action
 * 7. User redirected to home page
 * 
 * HOW IT WORKS:
 * - useState: Manages form data (email, password) and loading state
 * - useContext: Accesses dispatch function to update global auth state
 * - fetch API: Makes HTTP POST request to backend server
 * - localStorage: Stores token and user data (persists after page refresh)
 */

import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BASE_URL } from "../config";
import { toast } from "react-toastify";
import HashLoader from "react-spinners/HashLoader";
import { authContext } from "../context/AuthContext.jsx";

const Login = () => {
  // State to show loading spinner while login request is processing
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  
  // Get dispatch function from AuthContext to update global auth state
  const { dispatch } = useContext(authContext);

  // State to store form input values (email and password)
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  /**
   * Handle input field changes
   * Updates formData state whenever user types in email/password fields
   */
  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  /**
   * ============================================
   * BACKEND CONNECTION: Login API Call
   * ============================================
   * This function connects to the backend to authenticate the user
   */
  const submitHandler = async (event) => {
    event.preventDefault(); // Prevent page refresh
    setLoading(true); // Show loading spinner

    try {
      // ⚡ BACKEND CONNECTION: POST request to login endpoint
      // URL: http://localhost:8082/auth/login
      // This sends user credentials to the backend server
      const res = await fetch(`${BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData), // Send email and password
      });

      // Parse response from backend
      let result;
      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        result = await res.json();
      } else {
        result = { message: await res.text() };
      }

      // Check if login was successful
      if (!res.ok) {
        throw new Error(result.message || 'Login failed');
      }

      // ✅ LOGIN SUCCESS: Save data to browser storage
      // This allows user to stay logged in after page refresh
      localStorage.setItem('token', result.token);      // Auth token for API requests
      localStorage.setItem('role', result.role);         // User role (patient/doctor/admin)
      localStorage.setItem('user', JSON.stringify(result.user)); // User profile data

      // Update global authentication state
      // This makes user data available to ALL components in the app
      dispatch({
        type: "LOGIN_SUCCESS",
        payload: {
          user: result.user,        // User object from backend
          token: result.token || null,  // Authentication token
          role: result.role,        // User role
        },
      });

      setLoading(false);
      toast.success(result.message || 'Login successful!');

      // Redirect user to home page after successful login
      window.location.href = '/home';
    } catch (err) {
      // Handle errors (wrong password, network error, etc.)
      console.error('Login error:', err);
      toast.error(err.message || 'Failed to login');
      setLoading(false);
    }
  };

  return (
    <section className="px-5 lg:px-0">
      <div className="w-full max-w-[570px] mx-auto rounded-lg shadow-md md:p-10">
        <h3 className="text-headingColor text-[22px] leading-9 font-bold mb-10">
          Hello
          <span className="text-primaryColor"> Welcome </span> Back 👋
        </h3>
        <form action="" className="py-4 md:py-0" onSubmit={submitHandler}>
          <div className="mb-5">
            <input
              type="email"
              placeholder="Enter Your Email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className="w-full py-3 border-b border-solid border-[#0066ff61] focus:outline-none focus:border-b-primaryColor text-[16px] leading-7 text-headingColor placeholder:text-textColor cursor-pointer"
              required
            />
          </div>
          <div className="mb-5">
            <input
              type="password"
              placeholder="Enter Your Password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              className="w-full py-3 border-b border-solid border-[#0066ff61] focus:outline-none focus:border-b-primaryColor text-[16px] leading-7 text-headingColor placeholder:text-textColor cursor-pointer"
              required
            />
          </div>
          <div className="mb-5">
            <Link to="/forgot-password" className="text-primaryColor">
              Forgot Password?
            </Link>
          </div>
          <div className="mt-7">
            <button
              type="submit"
              className="w-full bg-primaryColor text-white text-[18px] leading-[30px] rounded-lg px-4 py-4"
            >
              {loading ? <HashLoader size={25} color="#ffffff" /> : "Login"}
            </button>
          </div>
          <p className="mt-5 text-textColor text-center">
            Don't have an account?{" "}
            <Link to="/register" className="text-primaryColor font-medium ml-1">
              Register
            </Link>
          </p>
        </form>
      </div>
    </section>
  );
};

export default Login;
