import React, { useState, useEffect } from "react";
import "./VerifyOtp.scss";
import newRequest from "../../utils/newRequest";
import { useLocation, useNavigate, Link } from "react-router-dom";

function VerifyOtp() {
  const location = useLocation();
  const navigate = useNavigate();

  // Read email passed from Register or Login page
  const initialEmail = location.state?.email || "";

  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(60);

  // Countdown timer for resend button
  useEffect(() => {
    let timer;
    if (resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleOtpChange = (e) => {
    const val = e.target.value.replace(/\D/g, "").slice(0, 6);
    setOtp(val);
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!email.trim() || otp.length !== 6) {
      setError("Please enter your university email and the 6-digit verification code.");
      return;
    }

    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const res = await newRequest.post("/auth/verify-otp", {
        email: email.trim(),
        otp: otp.trim(),
      });
      setSuccessMsg(res.data.message || "University email successfully verified!");
      // Automatically redirect to login after a short delay
      setTimeout(() => {
        navigate("/login");
      }, 3000);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Verification failed. Please check your code or request a new one."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || resending || !email.trim()) return;

    setError(null);
    setSuccessMsg(null);
    setResending(true);

    try {
      const res = await newRequest.post("/auth/resend-otp", {
        email: email.trim(),
      });
      setSuccessMsg(res.data.message || "A new verification code has been sent!");
      setResendCooldown(60);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Failed to resend code. Please wait a moment and try again."
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="verifyOtp">
      <form onSubmit={handleVerify}>
        <div className="header">
          <div className="brand">CampusExchange<span>.</span></div>
          <h1>Verify Your Email</h1>
          <p className="subtitle">
            Enter the 6-digit code sent to your university email address.
          </p>
        </div>

        {successMsg && (
          <div className="alert success">
            <span>{successMsg}</span>
            <div className="redirect-note">Redirecting to login in 3 seconds... or <Link to="/login">Click here to log in</Link></div>
          </div>
        )}

        {error && <div className="alert error">{error}</div>}

        <label htmlFor="email">University Email</label>
        <input
          id="email"
          type="email"
          placeholder="your.name@university.edu"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label htmlFor="otp">6-Digit Verification Code</label>
        <input
          id="otp"
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={6}
          placeholder="123456"
          value={otp}
          onChange={handleOtpChange}
          className="otp-input"
          autoFocus
          required
        />

        <button
          type="submit"
          className="verify-btn"
          disabled={loading || otp.length !== 6 || !email.trim()}
        >
          {loading ? "Verifying Code..." : "Verify Email"}
        </button>

        <div className="resend-section">
          <span>Didn't receive the email?</span>
          <button
            type="button"
            className="resend-btn"
            onClick={handleResend}
            disabled={resendCooldown > 0 || resending || !email.trim()}
          >
            {resending
              ? "Sending..."
              : resendCooldown > 0
              ? `Resend Code (${resendCooldown}s)`
              : "Resend Code"}
          </button>
        </div>

        <div className="footer-links">
          <Link to="/login">Return to Sign in</Link>
          <span>•</span>
          <Link to="/register">Create new account</Link>
        </div>

        <div className="disclaimer">
          <strong>Notice:</strong> University email-domain verification confirms access to an authorized institutional email address. It does not independently prove current student enrollment.
        </div>
      </form>
    </div>
  );
}

export default VerifyOtp;
