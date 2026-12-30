
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Recycle,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Leaf,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

import "./Auth.css";

const API_URL = "http://https://wastewise-ai-backend-dm2u.onrender.com";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter email and password.");
      return;
    }

    try {
      setLoading(true);

      // Clear previous login session
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");

      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Invalid email or password.");
      }

      if (!data.access_token || !data.user) {
        throw new Error("Invalid login response from server.");
      }

      const role = String(data.user.role || "")
        .trim()
        .toLowerCase();

      console.log("LOGIN EMAIL:", data.user.email);
      console.log("LOGIN ROLE:", role);

      if (!["admin", "staff", "citizen"].includes(role)) {
        throw new Error("Invalid user role. Contact administrator.");
      }

      // Save new session
      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("user", JSON.stringify({
        ...data.user,
        role,
      }));

      // Role-based navigation
      const dashboardRoutes = {
        admin: "/admin",
        staff: "/staff",
        citizen: "/citizen",
      };

      navigate(dashboardRoutes[role], { replace: true });

    } catch (err) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");

      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Link to="/" className="auth-logo">
        <div className="auth-logo-icon">
          <Recycle />
        </div>
        <span>
          WasteWise<span>AI</span>
        </span>
      </Link>

      <div className="auth-container">
        <div className="auth-left">
          <div className="auth-tag">
            <Leaf size={15} />
            SMART WASTE MANAGEMENT
          </div>

          <h1>
            Welcome Back to a{" "}
            <span>Greener Future.</span>
          </h1>

          <p>
            Sign in to access intelligent waste management,
            AI-powered predictions and smart collection insights.
          </p>

          <div className="auth-benefits">
            <div><ShieldCheck /> Secure Access</div>
            <div><Leaf /> Sustainable Solutions</div>
            <div><Recycle /> Intelligent Management</div>
          </div>

          <div className="auth-decoration">
            <Recycle size={155} strokeWidth={0.7} />
          </div>
        </div>

        <div className="auth-card">
          <div className="auth-card-heading">
            <span className="section-tag">WELCOME BACK</span>
            <h2>Sign In</h2>
            <p>Enter your credentials to continue.</p>
          </div>

          <form onSubmit={handleLogin}>
            <label>Email Address</label>

            <div className="auth-input">
              <Mail size={19} />
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <label>Password</label>

            <div className="auth-input">
              <Lock size={19} />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            {error && (
              <div
                style={{
                  color: "#dc2626",
                  background: "#fee2e2",
                  padding: "11px",
                  borderRadius: "8px",
                  marginTop: "15px",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontSize: "13px",
                }}
              >
                <AlertCircle size={18} />
                {error}
              </div>
            )}

            <div className="auth-options">
              <label className="remember-label">
                <input type="checkbox" />
                Remember me
              </label>

              <Link to="/forgot-password">Forgot Password?</Link>
            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
              style={{
                opacity: loading ? 0.7 : 1,
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              {loading ? "Signing In..." : "Sign In"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="auth-divider">
            <span>OR</span>
          </div>

          <p className="auth-switch">
            Don't have an account?
            <Link to="/register"> Create Account</Link>
          </p>

          <div className="auth-security">
            <ShieldCheck size={15} />
            Your information is protected.
          </div>
        </div>
      </div>

      <footer className="auth-footer">
        © 2026 WasteWise AI | Smart Waste Collection Prediction System
      </footer>
    </div>
  );
}

export default Login;
