import { useState } from "react";
import { Link } from "react-router-dom";
import { UserPlus, Mail, Phone, Lock, User, Eye, EyeOff } from "lucide-react";
import "./Register.css";

function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegister = (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    if (formData.password.length < 6) {
      alert("Password must contain at least 6 characters!");
      return;
    }

    alert("Registration UI is working! Backend connection is pending.");
  };

  return (
    <div className="register-container">
      <div className="register-card">

        <div className="register-logo">
          <div className="register-logo-icon">♻</div>
          <h2>WasteWise <span>AI</span></h2>
        </div>

        <div className="register-heading">
          <h1>Create Account</h1>
          <p>Join us in building a cleaner and smarter future.</p>
        </div>

        <form onSubmit={handleRegister}>

          <label>Full Name</label>
          <div className="register-input">
            <User size={18} />
            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <label>Email Address</label>
          <div className="register-input">
            <Mail size={18} />
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <label>Mobile Number</label>
          <div className="register-input">
            <Phone size={18} />
            <input
              type="tel"
              name="phone"
              placeholder="Enter mobile number"
              value={formData.phone}
              onChange={handleChange}
              pattern="[0-9]{10}"
              maxLength="10"
              required
            />
          </div>

          <label>Password</label>
          <div className="register-input">
            <Lock size={18} />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Create password"
              value={formData.password}
              onChange={handleChange}
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <label>Confirm Password</label>
          <div className="register-input">
            <Lock size={18} />
            <input
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
            >
              {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <button type="submit" className="register-button">
            <UserPlus size={18} />
            Create Account
          </button>

        </form>

        <div className="register-footer">
          Already have an account?
          <Link to="/login"> Sign In</Link>
        </div>

        <p className="register-security">
          ♢ Your information will be securely protected.
        </p>

      </div>
    </div>
  );
}

export default Register;