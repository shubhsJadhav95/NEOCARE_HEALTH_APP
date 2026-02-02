import React, { useContext, useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import logo from "../assets/logo.svg";
import { AppContext } from "../context/AppContext.jsx";
import { toast } from "react-toastify";

const Menubar = () => {
    const navigate = useNavigate();
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    const { backendURL, setUserData, setIsLoggedIn, userData } =
        useContext(AppContext);

    // 🔹 Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setDropdownOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    // 🔹 Send verification OTP
    const sendVerificationOtp = async () => {
        try {
            const token = localStorage.getItem('token');
            
            const response = await axios.post(
                `${backendURL}/api/auth/send-otp?email=${userData.email}`,
                {},
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );

            if (response.status === 200) {
                toast.success("OTP has been sent successfully.");
                setDropdownOpen(false);
                navigate("/email-verify");
            } else {
                toast.error("Unable to send OTP!");
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to send OTP");
        }
    };

    // 🔹 Logout handler
    const handleLogout = async () => {
        try {
            const token = localStorage.getItem("token");

            await axios.post(
                `${backendURL}/api/auth/logout`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );
        } catch (err) {
            // Backend failure shouldn't block logout
        } finally {
            localStorage.removeItem("token");
            setIsLoggedIn(false);
            setUserData(null);
            setDropdownOpen(false);
            navigate("/");
            toast.success("Logged out successfully");
        }
    };

    return (
        <nav className="navbar bg-white px-5 py-4 d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center gap-2">
                <img src={logo} alt="logo" width={120} height={120} />
                <span className="fw-bold fs-1 text-dark">NeoCare</span>
            </div>

            {userData ? (
                <div className="position-relative" ref={dropdownRef}>
                    <div
                        className="bg-dark text-white rounded-circle d-flex justify-content-center align-items-center"
                        style={{
                            width: "40px",
                            height: "40px",
                            cursor: "pointer",
                            userSelect: "none",
                        }}
                        onClick={() => setDropdownOpen((prev) => !prev)}
                    >
                        {userData.name?.[0]?.toUpperCase()}
                    </div>

                    {dropdownOpen && (
                        <div
                            className="position-absolute shadow bg-white rounded p-2"
                            style={{ top: "50px", right: 0, zIndex: 100 }}
                        >
                            {!userData.isAccountVerified && (
                                <div
                                    className="dropdown-item py-1 px-2"
                                    style={{ cursor: "pointer" }}
                                    onClick={sendVerificationOtp}
                                >
                                    Verify email
                                </div>
                            )}

                            <div
                                className="dropdown-item py-1 px-2 text-danger"
                                style={{ cursor: "pointer" }}
                                onClick={handleLogout}
                            >
                                Logout
                            </div>
                        </div>
                    )}
                </div>
            ) : (
                <div
                    className="btn btn-outline-dark rounded-pill px-3"
                    onClick={() => navigate("/login")}
                >
                    Login <i className="bi bi-arrow-right ms-2"></i>
                </div>
            )}
        </nav>
    );
};

export default Menubar;
