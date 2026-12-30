
import { useState, useEffect, useCallback } from "react";

import {
  LayoutDashboard,
  FilePlus,
  ClipboardList,
  MapPin,
  Bell,
  MessageCircle,
  Recycle,
  Menu,
  CheckCircle,
  Clock,
  AlertCircle,
  ArrowUpRight,
  Send,
  Leaf,
  LogOut,
  Brain,
  BarChart3,
} from "lucide-react";

import { Link } from "react-router-dom";
import "./CitizenDashboard.css";

const API_URL = "http://https://wastewise-ai-backend-dm2u.onrender.com";

function CitizenDashboard() {
  const [activeSection, setActiveSection] = useState("overview");
  const [menuOpen, setMenuOpen] = useState(false);

  const [complaint, setComplaint] = useState({
    category: "Overflowing Garbage",
    location: "",
    description: "",
  });

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState("");
  const [error, setError] = useState("");

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  });

  const getToken = () => {
    return localStorage.getItem("access_token");
  };

  // --------------------------------
  // ERROR MESSAGE HANDLER
  // --------------------------------

  const getErrorMessage = (detail, fallback) => {
    if (typeof detail === "string") {
      return detail;
    }

    if (detail && typeof detail === "object") {
      return (
        detail.message ||
        detail.error ||
        detail.detail ||
        JSON.stringify(detail)
      );
    }

    return fallback;
  };

  // --------------------------------
  // FETCH CITIZEN COMPLAINTS
  // --------------------------------

  const fetchComplaints = useCallback(async () => {
    const token = getToken();

    if (!token) {
      setError("Please login first to view your complaints.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/complaints/my`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data.detail, "Unable to fetch complaints.")
        );
      }

      setComplaints(data.complaints || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  // --------------------------------
  // NAVIGATION
  // --------------------------------

  const navigateSection = (section) => {
    setActiveSection(section);
    setMenuOpen(false);

    document
      .getElementById(section)
      ?.scrollIntoView({ behavior: "smooth" });

    if (section === "my-complaints") {
      fetchComplaints();
    }
  };

  // --------------------------------
  // SUBMIT COMPLAINT
  // --------------------------------

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = getToken();

    if (!token) {
      setError("Please login first before submitting a complaint.");
      setSubmitted("");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSubmitted("");

      const response = await fetch(`${API_URL}/api/complaints/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(complaint),
      });

      const data = await response.json();

      if (!response.ok) {
        const message = getErrorMessage(
          data.detail,
          "Complaint submission failed."
        );

        throw new Error(message);
      }

      setSubmitted(
        `Complaint ${data.complaint.complaint_id} submitted successfully!`
      );

      setComplaint({
        category: "Overflowing Garbage",
        location: "",
        description: "",
      });

      await fetchComplaints();

    } catch (err) {
      setError(err.message || "Unable to submit complaint.");
    } finally {
      setSubmitting(false);
    }
  };

  // --------------------------------
  // DASHBOARD STATISTICS
  // --------------------------------

  const stats = [
    {
      title: "Total Complaints",
      value: complaints.length,
      icon: ClipboardList,
      color: "blue",
    },
    {
      title: "Pending",
      value: complaints.filter(
        (item) => item.status === "Pending"
      ).length,
      icon: Clock,
      color: "orange",
    },
    {
      title: "In Progress",
      value: complaints.filter(
        (item) => item.status === "In Progress"
      ).length,
      icon: AlertCircle,
      color: "purple",
    },
    {
      title: "Resolved",
      value: complaints.filter(
        (item) => item.status === "Resolved"
      ).length,
      icon: CheckCircle,
      color: "green",
    },
  ];

  // --------------------------------
  // FORMAT DATE
  // --------------------------------

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // --------------------------------
  // UI
  // --------------------------------

  return (
    <div className="citizen-layout">

      {/* SIDEBAR */}

      <aside
        className={`citizen-sidebar ${
          menuOpen ? "show-sidebar" : ""
        }`}
      >
        <Link to="/" className="citizen-brand">
          <div className="citizen-brand-icon">
            <Recycle />
          </div>

          <h2>
            WasteWise <span>AI</span>
          </h2>
        </Link>

        <p className="citizen-menu-label">MAIN MENU</p>

        <button
          className={
            activeSection === "overview"
              ? "citizen-nav active"
              : "citizen-nav"
          }
          onClick={() => navigateSection("overview")}
        >
          <LayoutDashboard size={19} />
          Overview
        </button>

        <button
          className={
            activeSection === "submit-complaint"
              ? "citizen-nav active"
              : "citizen-nav"
          }
          onClick={() => navigateSection("submit-complaint")}
        >
          <FilePlus size={19} />
          Submit Complaint
        </button>

        <button
          className={
            activeSection === "my-complaints"
              ? "citizen-nav active"
              : "citizen-nav"
          }
          onClick={() => navigateSection("my-complaints")}
        >
          <ClipboardList size={19} />
          My Complaints
        </button>

        <button
          className={
            activeSection === "nearby-areas"
              ? "citizen-nav active"
              : "citizen-nav"
          }
          onClick={() => navigateSection("nearby-areas")}
        >
          <MapPin size={19} />
          Nearby Areas
        </button>

        <button
          className={
            activeSection === "ai-assistant"
              ? "citizen-nav active"
              : "citizen-nav"
          }
          onClick={() => navigateSection("ai-assistant")}
        >
          <MessageCircle size={19} />
          AI Assistant
        </button>

        <div className="citizen-sidebar-bottom">
          <div className="citizen-help-box">
            <Leaf size={23} />
            <h4>Keep Your City Clean!</h4>
            <p>Small actions create a cleaner future.</p>
          </div>

          <Link to="/" className="citizen-logout">
            <LogOut size={18} />
            Back to Home
          </Link>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="citizen-main">

        {/* TOPBAR */}

        <header className="citizen-topbar">
          <button
            className="citizen-mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <Menu />
          </button>

          <div>
            <h3>Citizen Portal</h3>
            <p>Manage your waste complaints and updates</p>
          </div>

          <div className="citizen-top-actions">

            <button
              type="button"
              className="citizen-notification"
              aria-label="View my complaints"
              onClick={() => navigateSection("my-complaints")}
            >
              <Bell size={20} />
              <span />
            </button>

            <div className="citizen-user">
              <div className="citizen-avatar">
                {user?.name?.charAt(0)?.toUpperCase() || "C"}
              </div>

              <div>
                <strong>{user?.name || "Citizen User"}</strong>
                <small>Resident</small>
              </div>
            </div>
          </div>
        </header>

        {/* OVERVIEW */}

        <section id="overview" className="citizen-section">
          <div className="citizen-welcome">
            <div>
              <span className="citizen-tag">
                CITIZEN DASHBOARD
              </span>

              <h1>Welcome Back! 👋</h1>

              <p>
                Help us make your city cleaner, greener and smarter.
              </p>
            </div>

            <button
              onClick={() => navigateSection("submit-complaint")}
            >
              <FilePlus size={18} />
              Report Waste
            </button>
          </div>

          {/* STATISTICS */}

          <div className="citizen-stats">
            {stats.map((stat, index) => {
              const Icon = stat.icon;

              return (
                <div className="citizen-stat-card" key={index}>
                  <div
                    className={`citizen-stat-icon ${stat.color}`}
                  >
                    <Icon size={22} />
                  </div>

                  <div>
                    <p>{stat.title}</p>
                    <h2>{String(stat.value).padStart(2, "0")}</h2>
                  </div>

                  <ArrowUpRight
                    className="citizen-stat-arrow"
                    size={18}
                  />
                </div>
              );
            })}
          </div>

          {/* QUICK ACCESS */}

          <div className="citizen-content-section">
            <div className="citizen-section-heading">
              <div>
                <h2>Quick Access</h2>
                <p>Explore WasteWise AI services.</p>
              </div>

              <ArrowUpRight size={23} />
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "12px",
              }}
            >
              <Link
                to="/waste-map"
                className="citizen-submit-btn"
                style={{ textDecoration: "none" }}
              >
                <MapPin size={17} />
                Explore Waste Map
              </Link>

              <Link
                to="/ai-chatbot"
                className="citizen-submit-btn"
                style={{ textDecoration: "none" }}
              >
                <Brain size={17} />
                Ask AI Assistant
              </Link>

              <Link
                to="/reports-analytics"
                className="citizen-submit-btn"
                style={{ textDecoration: "none" }}
              >
                <BarChart3 size={17} />
                View Analytics
              </Link>
            </div>
          </div>
        </section>

        {/* SUBMIT COMPLAINT */}

        <section
          id="submit-complaint"
          className="citizen-content-section"
        >
          <div className="citizen-section-heading">
            <div>
              <h2>Submit a Complaint</h2>
              <p>
                Report waste-related problems in your area.
              </p>
            </div>

            <FilePlus size={23} />
          </div>

          {submitted && (
            <div className="citizen-success">
              <CheckCircle size={20} />
              {submitted}

              <button onClick={() => setSubmitted("")}>
                ×
              </button>
            </div>
          )}

          {error && (
            <div className="citizen-success">
              <AlertCircle size={20} />
              {error}

              <button onClick={() => setError("")}>
                ×
              </button>
            </div>
          )}

          <form
            className="citizen-complaint-form"
            onSubmit={handleSubmit}
          >
            <div className="citizen-form-group">
              <label>Complaint Category</label>

              <select
                value={complaint.category}
                onChange={(e) =>
                  setComplaint({
                    ...complaint,
                    category: e.target.value,
                  })
                }
              >
                <option>Overflowing Garbage</option>
                <option>Roadside Waste</option>
                <option>Uncollected Waste</option>
                <option>Illegal Dumping</option>
                <option>Bad Odour</option>
                <option>Other</option>
              </select>
            </div>

            <div className="citizen-form-group">
              <label>Area / Location</label>

              <input
                type="text"
                placeholder="Enter your area name"
                value={complaint.location}
                onChange={(e) =>
                  setComplaint({
                    ...complaint,
                    location: e.target.value,
                  })
                }
                required
              />
            </div>

            <div className="citizen-form-group full-width">
              <label>Complaint Description</label>

              <textarea
                placeholder="Describe the waste-related problem..."
                rows="4"
                value={complaint.description}
                onChange={(e) =>
                  setComplaint({
                    ...complaint,
                    description: e.target.value,
                  })
                }
                required
              />
            </div>

            <button
              type="submit"
              className="citizen-submit-btn"
              disabled={submitting}
            >
              <Send size={17} />
              {submitting ? "Submitting..." : "Submit Complaint"}
            </button>
          </form>
        </section>

        {/* MY COMPLAINTS */}

        <section
          id="my-complaints"
          className="citizen-content-section"
        >
          <div className="citizen-section-heading">
            <div>
              <h2>My Complaints</h2>
              <p>
                Track the progress of your submitted complaints.
              </p>
            </div>

            <ClipboardList size={23} />
          </div>

          <div className="citizen-table-wrapper">
            <table className="citizen-table">
              <thead>
                <tr>
                  <th>Complaint ID</th>
                  <th>Category</th>
                  <th>Area</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: "center" }}>
                      Loading complaints...
                    </td>
                  </tr>
                ) : complaints.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: "center" }}>
                      No complaints found.
                    </td>
                  </tr>
                ) : (
                  complaints.map((item) => (
                    <tr key={item.complaint_id}>
                      <td>{item.complaint_id}</td>
                      <td>{item.category}</td>
                      <td>{item.location}</td>
                      <td>{formatDate(item.created_at)}</td>

                      <td>
                        <span
                          className={`complaint-status ${
                            item.status
                              .toLowerCase()
                              .replace(" ", "-")
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <button
            className="citizen-submit-btn"
            onClick={fetchComplaints}
            disabled={loading}
            style={{ marginTop: "15px" }}
          >
            Refresh Complaints
          </button>

          <p className="citizen-demo-note">
            Complaint records are fetched from the WasteWise AI database.
          </p>

          <Link
            to="/complaints"
            className="citizen-submit-btn"
            style={{
              textDecoration: "none",
              display: "inline-flex",
              marginTop: "15px",
            }}
          >
            View Complaint Management
            <ArrowUpRight size={17} />
          </Link>
        </section>

        {/* NEARBY AREAS */}

        <section
          id="nearby-areas"
          className="citizen-content-section"
        >
          <div className="citizen-section-heading">
            <div>
              <h2>Nearby Waste Areas</h2>
              <p>
                Explore waste-related information in Pune areas.
              </p>
            </div>

            <MapPin size={23} />
          </div>

          <div className="citizen-area-grid">
            {[
              {
                name: "Kothrud",
                status: "Moderate Waste",
                level: "medium",
              },
              {
                name: "Karve Nagar",
                status: "High Waste",
                level: "high",
              },
              {
                name: "Warje",
                status: "Low Waste",
                level: "low",
              },
            ].map((area) => (
              <div
                className="citizen-area-card"
                key={area.name}
              >
                <MapPin size={21} />
                <h3>{area.name}</h3>

                <span className={`area-level ${area.level}`}>
                  {area.status}
                </span>
              </div>
            ))}
          </div>

          <p className="citizen-demo-note">
            Illustrative area data. Live map and area records
            will be connected later.
          </p>

          <Link
            to="/waste-map"
            className="citizen-submit-btn"
            style={{
              textDecoration: "none",
              display: "inline-flex",
              marginTop: "15px",
            }}
          >
            Explore Full Waste Map
            <MapPin size={17} />
          </Link>
        </section>

        {/* AI ASSISTANT */}

        <section
          id="ai-assistant"
          className="citizen-content-section citizen-ai-card"
        >
          <div className="citizen-ai-icon">
            <MessageCircle size={27} />
          </div>

          <div>
            <span className="citizen-tag">
              AI POWERED
            </span>

            <h2>WasteWise AI Assistant</h2>

            <p>
              Get help with waste management, complaint categories
              and recycling information.
            </p>
          </div>

          <Link
            to="/ai-chatbot"
            className="citizen-submit-btn"
            style={{ textDecoration: "none" }}
          >
            Ask AI
            <ArrowUpRight size={17} />
          </Link>
        </section>

        {/* FOOTER */}

        <footer className="citizen-footer">
          <p>
            © 2026 WasteWise AI. Building a cleaner tomorrow.
          </p>
        </footer>

      </main>
    </div>
  );
}

export default CitizenDashboard;
