

// src/context/AppContextProvider.jsx
import React, { useState, useEffect } from "react";
import { AppContext } from "./AppContext";
import { BACKEND_URL } from "../services/constants";
import axios from "axios";
import {toast} from "react-toastify";

const AppContextProvider = ({ children }) => {
    const backendURL = BACKEND_URL;

    const [isLoading, setIsLoading] = useState(false);
    const [userData, setUserData] = useState(null);
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    const getUserData = async () => {
        try {
            const token = localStorage.getItem("token");
            if (!token) {
                console.log("No token found - user not logged in");
                return;
            }

            const response = await axios.get(`${backendURL}/api/auth/profile`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (response.status === 200) {
                setUserData(response.data);
                setIsLoggedIn(true);
            } else {
                toast.error("Unable to get user data!");
            }
        } catch (err) {
            console.log("getUserData error:", err);
            toast.error("Unable to get user data!");
        }
    };

    const getAuthState = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                setIsLoggedIn(false);
                return;
            }

            const response = await axios.get(`${backendURL}/api/auth/is-authenticated`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (response.status === 200 && response.data === true) {
                setIsLoggedIn(true);
                await getUserData(); // fetch user info if logged in
            } else {
                setIsLoggedIn(false);
            }
        } catch (error) {
            console.log('getAuthState error:', error);
            setIsLoggedIn(false);
        }
    };

    // ✅ Check auth state on app load
    useEffect(() => {
        getAuthState();
    }, []);

    return (
        <AppContext.Provider
            value={{
                backendURL,
                getAuthState,
                isLoading,
                setIsLoading,
                userData,
                setUserData,
                getUserData,
                isLoggedIn,
                setIsLoggedIn,
            }}
        >
            {children}
        </AppContext.Provider>
    );
};

export default AppContextProvider;
