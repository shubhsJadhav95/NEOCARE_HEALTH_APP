import {Link, useNavigate} from "react-router-dom";
import logo from "../assets/logo.svg";
import {useContext, useRef, useState} from "react";
import axios from "axios";
import {toast} from "react-toastify";
import {AppContext} from "../context/AppContext.jsx";

axios.defaults.withCredentials = true;

const ResetPassword = () => {
  const [email, setEmail] = useState("");
  const [isEmailSent, setIsEmailSent] = useState(false);
  const [isOtpSubmitted, setIsOtpSubmitted] = useState(false);
  const inputRef = useRef([]);
  const [loading, setLoading] = useState(false);
  const { getUserData, backendURL, isLoggedIn, userData } = useContext(AppContext);
  const navigate = useNavigate();

  const handleChange = (e, index) => {
    const value = e.target.value.replace(/\D/, "");
    e.target.value = value;

    if (value && index < 5) {
      inputRef.current[index + 1].focus();
    }
  };

    const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !e.target.value && index > 0) {
      inputRef.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();

    const paste = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6)
      .split("");

    paste.forEach((digit, i) => {
      if (inputRef.current[i]) {
        inputRef.current[i].value = digit;
      }
    });

    inputRef.current[Math.min(paste.length, 5)]?.focus();
  };

    const handleSendPassword = async () => {
    const otp = inputRef.current.map((input) => input.value).join("");

    if (otp.length !== 6) {
      toast.error("Please enter the complete OTP");
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      console.log('Token exists:', !!token);
      console.log('Token value:', token?.substring(0, 20) + '...');
      console.log('User email:', userData?.email);

      // Try with email in body + auth
      const response = await axios.post(
        `${backendURL}/api/auth/verify-otp`,
        {
          otp,
          email: userData?.email
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      console.log('Verify response:', response);
      toast.success("OTP verified successfully!");
      await getUserData();
      navigate("/"); // ✅ success redirect only
    } catch (error) {
      console.log('Verify error:', error.response?.data);
      console.log('Verify error status:', error.response?.status);
      toast.error(
        error.response?.data?.message || "Failed to verify OTP"
      );
    } finally {
      setLoading(false);
    }
  };


  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Email submitted:", email);
    // call API here
    setIsEmailSent(true);
  };

  return (
      <div
          className="email-verify-container d-flex align-items-center justify-content-center vh-100 position-relative"
          style={{
            background: "linear-gradient(90deg, #6a5af9, #8268f9)",
          }}
      >
        {/* Logo + Brand */}
        <Link
            to="/"
            className="position-absolute top-0 start-0 p-4 d-flex align-items-center gap-2 text-decoration-none"
        >
          <div
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                overflow: "hidden",
                backgroundColor: "#fff",
              }}
          >
            <img
                src={logo}
                alt="NeoCare logo"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
          <span className="fs-4 fw-semibold text-light">NeoCare</span>
        </Link>

        {/* Reset Password Card */}
        {!isEmailSent && (
            <div
                className="bg-white rounded-4 p-5 text-center shadow"
                style={{ width: "100%", maxWidth: "400px" }}
            >
              <h4 className="mb-2">Reset Password</h4>
              <p className="mb-4 text-muted">
                Enter your registered email address
              </p>

              <form onSubmit={handleSubmit}>
                <div className="input-group mb-4 bg-secondary bg-opacity-10 rounded-pill">
              <span className="input-group-text bg-transparent border-0 ps-4">
                <i className="bi bi-envelope"></i>
              </span>

                  <input
                      type="email"
                      className="form-control bg-transparent border-0 ps-1 pe-4"
                      placeholder="Enter your email"
                      style={{ height: "50px" }}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                  />
                </div>

                <button
                    type="submit"
                    className="btn btn-primary w-100 py-2 fw-semibold"
                >
                  Send Reset Link
                </button>
              </form>
            </div>
        )}
        {!isOtpSubmitted && isEmailSent && (
            <div className="p-5 rounded-4 shadow bg-white" style={{ width: "400px" }}>
              <h4 className="text-center fw-bold mb-2">Email Verify OTP</h4>

              <p className="text-center text-muted mb-4">
                Enter the 6-digit code sent to your email
              </p>

              <div className="d-flex justify-content-between gap-2 mb-4">
                {[...Array(6)].map((_, i) => (
                    <input
                        key={i}
                        ref={(el) => (inputRef.current[i] = el)}
                        type="text"
                        maxLength={1}
                        className="form-control text-center fs-4 otp-input"
                        onChange={(e) => handleChange(e, i)}
                        onKeyDown={(e) => handleKeyDown(e, i)}
                        onPaste={handlePaste}
                    />
                ))}
              </div>

              <button
                  className="btn btn-primary w-100 fw-semibold"
                  disabled={loading}
                  onClick={handleSendPassword}
              >
                {loading ? "Verifying..." : "Verify Email"}
              </button>
            </div>
        )}
      </div>
  );
};

export default ResetPassword;
