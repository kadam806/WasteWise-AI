import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, KeyRound } from "lucide-react";
import "./ForgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="forgot-container">
      <div className="forgot-card">

        <div className="forgot-icon">
          <KeyRound size={30} />
        </div>

        <h1>Forgot Password?</h1>

        <p className="forgot-description">
          Don't worry! Enter your registered email address.
          We will help you reset your password.
        </p>

        {!submitted ? (
          <form onSubmit={handleSubmit}>
            <label>Email Address</label>

            <div className="forgot-input">
              <Mail size={19} />
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="forgot-button">
              Send Reset Link
            </button>
          </form>
        ) : (
          <div className="forgot-success">
            <h3>Request Submitted!</h3>
            <p>
              This is a demo screen. Password reset email
              functionality will be connected with the backend later.
            </p>
          </div>
        )}

        <Link to="/login" className="back-login">
          <ArrowLeft size={17} />
          Back to Login
        </Link>

        <div className="forgot-brand">
          ♻ WasteWise <span>AI</span>
        </div>

      </div>
    </div>
  );
}

export default ForgotPassword;