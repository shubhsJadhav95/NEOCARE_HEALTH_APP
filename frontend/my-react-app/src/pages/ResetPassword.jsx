import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/logo.svg";
import { useState, useRef, useContext, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { AppContext } from "../context/AppContext.jsx";

const ResetPassword = () => {
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isEmailSent, setIsEmailSent] = useState(false);
  const [isOtpStep, setIsOtpStep] = useState(false);
  const [loading, setLoading] = useState(false);
  const [otpTimer, setOtpTimer] = useState(300); // 5 minutes in seconds
  const inputRef = useRef([]);

  const { backendURL } = useContext(AppContext);
  const navigate = useNavigate();

  // --- OTP handlers ---
  const handleChange = (e, index) => {
    const value = e.target.value.replace(/\D/, "");
    e.target.value = value;
    if (value && index < 5) inputRef.current[index + 1]?.focus();
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !e.target.value && index > 0)
      inputRef.current[index - 1]?.focus();
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const paste = e.clipboardData
        .getData("text")
        .replace(/\D/g, "")
        .slice(0, 6)
        .split("");
    paste.forEach((digit, i) => (inputRef.current[i].value = digit));
    inputRef.current[Math.min(paste.length, 5)]?.focus();
  };

  // --- OTP Countdown Timer ---
  useEffect(() => {
    if (!isOtpStep) return;

    if (otpTimer <= 0) return; // stop at 0

    const interval = setInterval(() => {
      setOtpTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isOtpStep, otpTimer]);

  const formatTimer = () => {
    const minutes = Math.floor(otpTimer / 60);
    const seconds = otpTimer % 60;
    return `${minutes.toString().padStart(2, "0")}:${seconds
        .toString()
        .padStart(2, "0")}`;
  };

  // --- Step 1: Send reset email ---
  const handleSendEmail = async (e) => {
    e.preventDefault();
    if (!email) return toast.error("Email is required");
    setLoading(true);
    try {
      await axios.post(`${backendURL}/api/auth/send-reset-otp?email=${email}`);
      toast.success("OTP sent to your email");
      setIsEmailSent(true);
      setIsOtpStep(true);
      setOtpTimer(300); // reset 5 minutes
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  // --- Resend OTP ---
  const handleResendOtp = async () => {
    setLoading(true);
    try {
      await axios.post(`${backendURL}/api/auth/send-reset-otp?email=${email}`);
      toast.success("OTP resent to your email");
      setOtpTimer(300); // reset timer
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to resend OTP");
    } finally {
      setLoading(false);
    }
  };

  // --- Step 2: Verify OTP & Reset Password ---
  const handleResetPassword = async (e) => {
    e.preventDefault();
    const otp = inputRef.current.map((i) => i.value).join("");
    if (otp.length !== 6) return toast.error("Enter complete OTP");
    if (newPassword.length < 6)
      return toast.error("Password must be at least 6 characters");

    if (otpTimer <= 0) return toast.error("OTP expired! Please resend.");

    setLoading(true);
    try {
      await axios.post(`${backendURL}/api/auth/reset-password`, {
        otp,
        email,
        newPassword,
      });
      toast.success("Password reset successful!");
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  return (
      <div
          className="d-flex align-items-center justify-content-center vh-100"
          style={{ background: "linear-gradient(90deg, #6a5af9, #8268f9)" }}
      >
        {/* Logo */}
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

        <div className="bg-white rounded-4 p-5 shadow" style={{ width: 400 }}>
          {/* Step 1: Email input */}
          {!isEmailSent && (
              <>
                <h4 className="text-center mb-2">Reset Password</h4>
                <p className="text-center text-muted mb-4">
                  Enter your registered email
                </p>
                <form onSubmit={handleSendEmail}>
                  <input
                      type="email"
                      className="form-control mb-4"
                      placeholder="Enter email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                  />
                  <button
                      type="submit"
                      className="btn btn-primary w-100 fw-semibold"
                      disabled={loading}
                  >
                    {loading ? "Sending..." : "Send OTP"}
                  </button>
                </form>
              </>
          )}

          {/* Step 2: OTP + New Password */}
          {isOtpStep && (
              <>
                <h4 className="text-center mb-2">Verify OTP & Set New Password</h4>
                <p className="text-center text-muted mb-4">
                  Enter the 6-digit OTP sent to your email and choose a new password
                </p>

                <form onSubmit={handleResetPassword}>
                  <div className="d-flex gap-2 mb-2">
                    {[...Array(6)].map((_, i) => (
                        <input
                            key={i}
                            ref={(el) => (inputRef.current[i] = el)}
                            maxLength={1}
                            className="form-control text-center fs-4"
                            onChange={(e) => handleChange(e, i)}
                            onKeyDown={(e) => handleKeyDown(e, i)}
                            onPaste={handlePaste}
                        />
                    ))}
                  </div>

                  <div className="mb-2 text-center text-muted">
                    {otpTimer > 0 ? (
                        <>OTP expires in: {formatTimer()}</>
                    ) : (
                        <>
                          OTP expired!{" "}
                          <button
                              type="button"
                              className="btn btn-link p-0"
                              onClick={handleResendOtp}
                              disabled={loading}
                          >
                            Resend OTP
                          </button>
                        </>
                    )}
                  </div>

                  <input
                      type="password"
                      className="form-control mb-4"
                      placeholder="New password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                  />

                  <button
                      type="submit"
                      className="btn btn-primary w-100 fw-semibold"
                      disabled={loading || otpTimer <= 0}
                  >
                    {loading ? "Resetting..." : "Reset Password"}
                  </button>
                </form>
              </>
          )}
        </div>
      </div>
  );
};

export default ResetPassword;
