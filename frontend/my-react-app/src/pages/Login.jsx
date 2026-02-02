import React, { useContext, useState } from "react";
import {Link, useNavigate} from "react-router-dom";
import axios from "axios";
import logo from "../assets/logo.svg";
import { AppContext } from "../context/AppContext";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";




const Login = () => {
    const { backendURL  , getUserData} = useContext(AppContext);
    const [isCreateAccount, setIsCreateAccount] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();


    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        role: "Patient",
        phoneNumber: "",
        bloodGroup: "",
        specialization: "",
        licenseNumber: "",
        labName: "",
        labRegNumber: "",
        pharmacyName: "",
        pharmacyRegNo: "",
    });

    // Generic input handler
    const handleChange = (e) =>
        setFormData({ ...formData, [e.target.name]: e.target.value });

    // Handle role changes separately to reset irrelevant fields
    const handleRoleChange = (e) => {
        const role = e.target.value;
        setFormData((prev) => ({
            ...prev,
            role,
            // Reset fields for all roles
            phoneNumber: "",
            bloodGroup: "",
            specialization: "",
            licenseNumber: "",
            labName: "",
            labRegNumber: "",
            pharmacyName: "",
            pharmacyRegNo: "",
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (isCreateAccount) {
                // REGISTER
                const response = await axios.post(
                    `${backendURL}/api/auth/register`,
                    formData
                );

                if (response.status === 201) {
                    toast.success("Account created successfully!");
                    navigate("/");
                }else if(response.status===401){
                    toast.error("Account already exists!");
                }
            } else {
                // LOGIN
                const response = await axios.post(
                    `${backendURL}/api/auth/login`,
                    {
                        email: formData.email,
                        password: formData.password,
                    }
                );

                if (response.status === 200) {
                    const { token } = response.data;
                    if (token) {
                        localStorage.setItem('token', token);
                    }
                    toast.success("Login successful!");
                    getUserData();
                    navigate("/");
                }
                else if (response.status === 401){
                    toast.error("Login failed.");
                }
            }
        } catch (error) {
            const status = error.response?.status;

            if (status === 409) {
                toast.error("Email already exists!");
            } else if (status === 401) {
                toast.error("Email or Incorrect password!");
            }  else if (status === 400) {
                toast.error("Invalid input. Please check your details.");
            }
        } finally {
            setLoading(false);
        }
    };


    return (
        <div className="min-vh-100 d-flex justify-content-center align-items-center bg-light px-2">
            <Link
                to="/"
                className="position-absolute top-0 start-0 p-3 text-decoration-none"
            >
                <img src={logo} alt="NeoCare logo" height={40} />
            </Link>

            <div className="card shadow-sm p-3 p-md-4 w-100" style={{ maxWidth: 420 }}>
                <h4 className="fw-bold text-center">
                    {isCreateAccount ? "Create Account" : "Welcome Back"}
                </h4>

                <form onSubmit={handleSubmit}>
                    {isCreateAccount && (
                        <input
                            name="name"
                            placeholder="Full Name"
                            className="form-control form-control-lg mb-3"
                            required
                            onChange={handleChange}
                        />
                    )}

                    <input
                        name="email"
                        type="email"
                        placeholder="Email"
                        className="form-control form-control-lg mb-3"
                        required
                        onChange={handleChange}
                    />

                    <input
                        name="password"
                        type="password"
                        placeholder="Password"
                        className="form-control form-control-lg mb-3"
                        required
                        onChange={handleChange}
                    />
                    {/* ✅ Forgot Password Link */}
                    {!isCreateAccount && (
                        <div className="text-end mb-3">
                            <Link to="/forgot-password" className="text-decoration-none small">
                                Forgot password?
                            </Link>
                        </div>
                    )}


                    {isCreateAccount && (
                        <select
                            name="role"
                            className="form-select form-select-lg mb-3"
                            value={formData.role}
                            onChange={handleRoleChange}
                        >
                            <option>Patient</option>
                            <option>Doctor</option>
                            <option>LabAssistant</option>
                            <option>Pharmacy</option>
                        </select>
                    )}

                    {/* Role-specific fields */}
                    {isCreateAccount && formData.role === "Patient" && (
                        <>
                            <input
                                name="phoneNumber"
                                type="tel"
                                inputMode="numeric"
                                pattern="[0-9]{10}"
                                maxLength={10}
                                placeholder="Phone Number"
                                className="form-control form-control-lg mb-3"
                                required
                                onChange={handleChange}
                            />
                            <input
                                name="bloodGroup"
                                placeholder="Blood Group"
                                className="form-control form-control-lg mb-3"
                                onChange={handleChange}
                            />
                        </>
                    )}

                    {isCreateAccount && formData.role === "Doctor" && (
                        <>
                            <input
                                name="specialization"
                                placeholder="Specialization"
                                className="form-control form-control-lg mb-3"
                                required
                                onChange={handleChange}
                            />
                            <input
                                name="licenseNumber"
                                placeholder="License Number"
                                className="form-control form-control-lg mb-3"
                                required
                                onChange={handleChange}
                            />
                        </>
                    )}

                    {isCreateAccount && formData.role === "LabAssistant" && (
                        <>
                            <input
                                name="labName"
                                placeholder="Lab Name"
                                className="form-control form-control-lg mb-3"
                                required
                                onChange={handleChange}
                            />
                            <input
                                name="labRegNumber"
                                placeholder="Lab Registration Number"
                                className="form-control form-control-lg mb-3"
                                required
                                onChange={handleChange}
                            />
                        </>
                    )}

                    {isCreateAccount && formData.role === "Pharmacy" && (
                        <>
                            <input
                                name="pharmacyName"
                                placeholder="Pharmacy Name"
                                className="form-control form-control-lg mb-3"
                                required
                                onChange={handleChange}
                            />
                            <input
                                name="pharmacyRegNo"
                                placeholder="Pharmacy Registration Number"
                                className="form-control form-control-lg mb-3"
                                required
                                onChange={handleChange}
                            />
                        </>
                    )}

                    <button
                        className="btn btn-primary btn-lg w-100 rounded-pill"
                        disabled={loading}
                    >
                        {loading
                            ? "Please wait..."
                            : isCreateAccount
                                ? "Sign Up"
                                : "Login"}
                    </button>
                </form>

                <p className="text-center mt-3">
                    {isCreateAccount
                        ? "Already have an account?"
                        : "Don't have an account?"}{" "}
                    <span
                        className="text-primary fw-bold"
                        style={{ cursor: "pointer" }}
                        onClick={() => setIsCreateAccount(!isCreateAccount)}
                    >
            {isCreateAccount ? "Login" : "Sign up"}
          </span>
                </p>
            </div>
        </div>
    );
};

export default Login;
