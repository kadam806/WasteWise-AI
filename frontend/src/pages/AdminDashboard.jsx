import { useState, useEffect } from "react";

import {
  LayoutDashboard,
  ClipboardList,
  MapPin,
  Users,
  Brain,
  Truck,
  BarChart3,
  Bell,
  Search,
  Menu,
  Recycle,
  CheckCircle,
  Clock,
  AlertTriangle,
  ArrowUpRight,
  LogOut,
  Download,
  Filter,
  CalendarDays,
  FileText,
  Sparkles,
  RefreshCw,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";

import { Link } from "react-router-dom";
import "./AdminDashboard.css";

function AdminDashboard() {
  const [active, setActive] = useState("overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [filter, setFilter] = useState("All");

  // NOTIFICATION STATES
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationError, setNotificationError] = useState("");

  // AI REPORT STATES
  const [aiReport, setAiReport] = useState("");
  const [reportData, setReportData] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState("");
  const [reportHistory, setReportHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // LOAD NOTIFICATIONS FROM BACKEND
  const fetchNotifications = async () => {
    const token = localStorage.getItem("access_token");

    if (!token) return;

    try {
      const response = await fetch(
        "http://https://wastewise-ai-backend-dm2u.onrender.com/api/notifications/my",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Unable to load notifications");
      }

      const data = await response.json();

      setNotifications(data.notifications || []);
      setUnreadCount(data.unread_count || 0);
      setNotificationError("");
    } catch (error) {
      console.error("Notification Error:", error);
      setNotificationError("Unable to load notifications.");
    }
  };

  // WEBSOCKET REAL-TIME CONNECTION
  useEffect(() => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      setNotificationError("Please login to receive notifications.");
      return;
    }

    fetchNotifications();

    const socket = new WebSocket(
      `ws://https://wastewise-ai-backend-dm2u.onrender.com/ws/notifications?token=${encodeURIComponent(token)}`
    );

    socket.onopen = () => {
      console.log("Admin WebSocket Connected Successfully");
    };

    socket.onmessage = (event) => {
      try {
        const notification = JSON.parse(event.data);

        setNotifications((previous) => [
          notification,
          ...previous.filter(
            (item) =>
              item.notification_id !== notification.notification_id
          ),
        ]);

        if (!notification.is_read) {
          setUnreadCount((previous) => previous + 1);
        }
      } catch (error) {
        console.error("Notification Parsing Error:", error);
      }
    };

    socket.onerror = (error) => {
      console.error("WebSocket Error:", error);
    };

    socket.onclose = () => {
      console.log("Admin WebSocket Disconnected");
    };

    return () => {
      socket.close();
    };
  }, []);

  // MARK NOTIFICATION AS READ
  const markNotificationRead = async (notificationId) => {
    const token = localStorage.getItem("access_token");

    if (!token) return;

    try {
      const response = await fetch(
        `http://https://wastewise-ai-backend-dm2u.onrender.com/api/notifications/${notificationId}/read`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Unable to mark notification as read");
      }

      setNotifications((previous) =>
        previous.map((item) =>
          item.notification_id === notificationId
            ? { ...item, is_read: true }
            : item
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (error) {
      console.error("Mark Read Error:", error);
    }
  };

  // =====================================
  // AI REPORT GENERATION
  // =====================================

  const generateAIReport = async () => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      setReportError("Please login as admin.");
      return;
    }

    setReportLoading(true);
    setReportError("");
    setAiReport("");
    setReportData(null);

    try {
      const response = await fetch(
        "http://https://wastewise-ai-backend-dm2u.onrender.com/api/ai-reports/generate",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Unable to generate AI report."
        );
      }

      setAiReport(data.ai_report || "No AI report was returned.");
      setReportData(data.report_data || {});

      await fetchReportHistory();

    } catch (error) {
      console.error("AI Report Error:", error);
      setReportError(
        error.message || "Failed to generate AI report."
      );
    } finally {
      setReportLoading(false);
    }
  };

  // =====================================
  // LOAD AI REPORT HISTORY
  // =====================================

  const fetchReportHistory = async () => {
    const token = localStorage.getItem("access_token");

    if (!token) return;

    setHistoryLoading(true);

    try {
      const response = await fetch(
        "http://https://wastewise-ai-backend-dm2u.onrender.com/api/ai-reports/history",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Unable to load report history.");
      }

      const data = await response.json();

      setReportHistory(data.reports || []);

    } catch (error) {
      console.error("Report History Error:", error);
    } finally {
      setHistoryLoading(false);
    }
  };

  // =====================================
  // DOWNLOAD AI REPORT
  // =====================================

  const downloadAIReport = () => {
    if (!aiReport) return;

    const content = `
WASTEWISE AI
AI-GENERATED WASTE MANAGEMENT REPORT

Generated: ${new Date().toLocaleString()}

${aiReport}
`;

    const blob = new Blob([content], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "WasteWise_AI_Report.txt";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  const weeklyData = [
    { day: "Mon", waste: 420 },
    { day: "Tue", waste: 520 },
    { day: "Wed", waste: 460 },
    { day: "Thu", waste: 650 },
    { day: "Fri", waste: 580 },
    { day: "Sat", waste: 720 },
    { day: "Sun", waste: 610 },
  ];

  const areaData = [
    { area: "Kothrud", waste: 80 },
    { area: "Warje", waste: 65 },
    { area: "Hadapsar", waste: 95 },
    { area: "Baner", waste: 45 },
    { area: "Wakad", waste: 70 },
  ];

  const [complaints, setComplaints] = useState([
    {
      id: "WW1024",
      citizen: "Citizen 01",
      category: "Garbage Overflow",
      area: "Kothrud",
      status: "Pending",
    },
    {
      id: "WW1025",
      citizen: "Citizen 02",
      category: "Roadside Waste",
      area: "Warje",
      status: "In Progress",
    },
    {
      id: "WW1026",
      citizen: "Citizen 03",
      category: "Illegal Dumping",
      area: "Hadapsar",
      status: "Resolved",
    },
    {
      id: "WW1027",
      citizen: "Citizen 04",
      category: "Uncollected Waste",
      area: "Baner",
      status: "Pending",
    },
    {
      id: "WW1028",
      citizen: "Citizen 05",
      category: "Bad Odour",
      area: "Wakad",
      status: "In Progress",
    },
  ]);

  const stats = [
    {
      title: "Total Complaints",
      value: "1,248",
      icon: ClipboardList,
      color: "blue",
    },
    {
      title: "Pending Complaints",
      value: "186",
      icon: Clock,
      color: "orange",
    },
    {
      title: "Resolved Complaints",
      value: "942",
      icon: CheckCircle,
      color: "green",
    },
    {
      title: "Active Staff",
      value: "48",
      icon: Users,
      color: "purple",
    },
  ];

  // SIDEBAR NAVIGATION
  const navigate = (section) => {
    setActive(section);
    setMenuOpen(false);

    document
      .getElementById(section)
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });

    if (section === "ai-reports") {
      fetchReportHistory();
    }
  };

  // UPDATE DEMO COMPLAINT STATUS
  const updateStatus = (id, status) => {
    setComplaints((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, status } : item
      )
    );
  };

  // FILTER COMPLAINTS
  const filteredComplaints = complaints.filter(
    (item) => filter === "All" || item.status === filter
  );

  const navigationItems = [
    ["overview", "Overview", LayoutDashboard],
    ["complaints", "Complaints", ClipboardList],
    ["areas", "Area Management", MapPin],
    ["prediction", "AI Predictions", Brain],
    ["staff", "Staff Management", Users],
    ["routes", "Route Optimization", Truck],
    ["analytics", "Analytics", BarChart3],
    ["ai-reports", "AI Waste Reports", FileText],
  ];

  return (
    <div className="admin-layout">

      {/* SIDEBAR */}
      <aside
        className={`admin-sidebar ${
          menuOpen ? "admin-sidebar-open" : ""
        }`}
      >
        <Link to="/" className="admin-brand">
          <div className="admin-brand-icon">
            <Recycle />
          </div>

          <h2>
            WasteWise <span>AI</span>
          </h2>
        </Link>

        <p className="admin-menu-label">ADMIN PANEL</p>

        {navigationItems.map(([id, label, Icon]) => (
          <button
            key={id}
            className={`admin-nav ${
              active === id ? "active" : ""
            }`}
            onClick={() => navigate(id)}
          >
            <Icon size={19} />
            {label}
          </button>
        ))}

        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-note">
            <Brain size={23} />

            <h4>AI Waste Intelligence</h4>

            <p>Smarter decisions for cleaner cities.</p>
          </div>

          <Link to="/" className="admin-logout">
            <LogOut size={18} />
            Back to Home
          </Link>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-main">

        {/* TOPBAR */}
        <header className="admin-topbar">

          <button
            className="admin-mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <Menu />
          </button>

          <div>
            <h3>Admin Dashboard</h3>
            <p>Waste management control center</p>
          </div>

          <div className="admin-top-actions">

            <button
              className="admin-search-btn"
              aria-label="Search"
            >
              <Search size={19} />
            </button>

            {/* REAL-TIME NOTIFICATION BELL */}
            <div style={{ position: "relative" }}>

              <button
                className="admin-bell"
                aria-label="Notifications"
                aria-expanded={showNotifications}
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  fetchNotifications();
                }}
                style={{
                  position: "relative",
                  cursor: "pointer",
                  border: "none",
                }}
              >
                <Bell size={19} />

                {unreadCount > 0 && (
                  <span
                    style={{
                      position: "absolute",
                      top: "-6px",
                      right: "-6px",
                      background: "#ef4444",
                      color: "white",
                      borderRadius: "50%",
                      minWidth: "18px",
                      height: "18px",
                      fontSize: "11px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {/* NOTIFICATION DROPDOWN */}
              {showNotifications && (
                <div
                  style={{
                    position: "absolute",
                    right: 0,
                    top: "45px",
                    width: "340px",
                    maxHeight: "400px",
                    overflowY: "auto",
                    background: "#102018",
                    border: "1px solid #36513e",
                    borderRadius: "12px",
                    padding: "15px",
                    zIndex: 1000,
                    color: "white",
                    boxShadow: "0 8px 25px rgba(0,0,0,0.3)",
                  }}
                >
                  <h3 style={{ marginBottom: "12px" }}>
                    Notifications ({unreadCount} unread)
                  </h3>

                  {notificationError && (
                    <p>{notificationError}</p>
                  )}

                  {notifications.length === 0 ? (
                    <p>No notifications yet.</p>
                  ) : (
                    notifications.map((item) => (
                      <div
                        key={item.notification_id}
                        onClick={() => {
                          if (!item.is_read) {
                            markNotificationRead(
                              item.notification_id
                            );
                          }
                        }}
                        style={{
                          padding: "12px",
                          marginTop: "10px",
                          borderRadius: "8px",
                          background: item.is_read
                            ? "#172c20"
                            : "#254832",
                          cursor: item.is_read
                            ? "default"
                            : "pointer",
                          borderLeft: item.is_read
                            ? "3px solid #64748b"
                            : "3px solid #38d77b",
                        }}
                      >
                        <strong>{item.title}</strong>

                        <p
                          style={{
                            fontSize: "13px",
                            margin: "7px 0",
                          }}
                        >
                          {item.message}
                        </p>

                        <small style={{ color: "#a7b8aa" }}>
                          {item.created_at
                            ? new Date(
                                item.created_at
                              ).toLocaleString()
                            : ""}
                        </small>

                        {!item.is_read && (
                          <small
                            style={{
                              display: "block",
                              color: "#38d77b",
                              marginTop: "5px",
                            }}
                          >
                            ● Unread
                          </small>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            <Link to="/admin" className="admin-profile">
              <div className="admin-avatar">A</div>

              <div>
                <strong>Administrator</strong>
                <small>Super Admin</small>
              </div>
            </Link>

          </div>
        </header>

        {/* OVERVIEW */}
        <section
          id="overview"
          className="admin-section"
        >

          <div className="admin-welcome">
            <div>
              <span className="admin-tag">
                SYSTEM OVERVIEW
              </span>

              <h1>Welcome, Administrator 👋</h1>

              <p>
                Monitor complaints, waste predictions and collection
                operations.
              </p>
            </div>

            <button className="admin-date">
              <CalendarDays size={17} />
              December 2026
            </button>
          </div>

          {/* STATISTICS */}
          <div className="admin-stats">

            {stats.map((stat, index) => {
              const Icon = stat.icon;

              return (
                <div
                  className="admin-stat-card"
                  key={index}
                >
                  <div className={`admin-stat-icon ${stat.color}`}>
                    <Icon size={22} />
                  </div>

                  <div>
                    <p>{stat.title}</p>
                    <h2>{stat.value}</h2>
                  </div>

                  <ArrowUpRight
                    className="admin-stat-arrow"
                    size={18}
                  />
                </div>
              );
            })}

          </div>

          {/* CHARTS */}
          <div className="admin-chart-grid">

            <div className="admin-panel">
              <div className="admin-panel-heading">
                <div>
                  <h3>Weekly Waste Generation</h3>
                  <p>Sample waste data (in kg)</p>
                </div>

                <BarChart3 size={21} />
              </div>

              <div className="admin-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weeklyData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#294032"
                    />

                    <XAxis dataKey="day" stroke="#91a497" />
                    <YAxis stroke="#91a497" />

                    <Tooltip
                      contentStyle={{
                        background: "#102018",
                        border: "1px solid #36513e",
                      }}
                    />

                    <Area
                      type="monotone"
                      dataKey="waste"
                      stroke="#38d77b"
                      fill="#38d77b"
                      fillOpacity={0.15}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="admin-panel">
              <div className="admin-panel-heading">
                <div>
                  <h3>Area-wise Waste</h3>
                  <p>Sample comparison (kg)</p>
                </div>

                <MapPin size={21} />
              </div>

              <div className="admin-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={areaData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#294032"
                    />

                    <XAxis dataKey="area" stroke="#91a497" />
                    <YAxis stroke="#91a497" />

                    <Tooltip
                      contentStyle={{
                        background: "#102018",
                        border: "1px solid #36513e",
                      }}
                    />

                    <Bar
                      dataKey="waste"
                      fill="#38d77b"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>
        </section>

        {/* COMPLAINT MANAGEMENT */}
        <section
          id="complaints"
          className="admin-panel admin-content-section"
        >
          <div className="admin-panel-heading">
            <div>
              <h3>Complaint Management</h3>
              <p>Review and update citizen complaints.</p>
            </div>

            <Filter size={21} />
          </div>

          <div className="admin-filter">
            {["All", "Pending", "In Progress", "Resolved"].map(
              (item) => (
                <button
                  key={item}
                  className={filter === item ? "selected" : ""}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              )
            )}
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Citizen</th>
                  <th>Category</th>
                  <th>Area</th>
                  <th>Status</th>
                  <th>Update Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredComplaints.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{item.citizen}</td>
                    <td>{item.category}</td>
                    <td>{item.area}</td>

                    <td>
                      <span
                        className={`admin-status ${item.status
                          .toLowerCase()
                          .replace(" ", "-")}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td>
                      <select
                        value={item.status}
                        onChange={(e) =>
                          updateStatus(item.id, e.target.value)
                        }
                      >
                        <option>Pending</option>
                        <option>In Progress</option>
                        <option>Resolved</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="admin-demo-note">
            Demonstration records only. Real complaints will be loaded
            from MongoDB.
          </p>

          <Link
            to="/complaints"
            className="admin-report-btn"
          >
            Open Complaint Management
            <ArrowUpRight size={17} />
          </Link>
        </section>

        {/* AREA MANAGEMENT */}
        <section
          id="areas"
          className="admin-panel admin-content-section"
        >
          <div className="admin-panel-heading">
            <div>
              <h3>Area Management</h3>
              <p>Sample waste monitoring by area.</p>
            </div>

            <MapPin size={21} />
          </div>

          <div className="admin-area-grid">
            {[
              ["Kothrud", "High", "1250 kg"],
              ["Warje", "Medium", "850 kg"],
              ["Hadapsar", "High", "1480 kg"],
              ["Baner", "Low", "420 kg"],
            ].map(([name, level, amount]) => (
              <div
                className="admin-area-card"
                key={name}
              >
                <MapPin size={21} />
                <h3>{name}</h3>
                <p>Estimated waste: {amount}</p>

                <span
                  className={`admin-area-level ${level.toLowerCase()}`}
                >
                  {level} Priority
                </span>
              </div>
            ))}
          </div>

          <Link
            to="/waste-map"
            className="admin-report-btn"
          >
            Open Waste Map
            <MapPin size={17} />
          </Link>
        </section>

        {/* AI PREDICTIONS */}
        <section
          id="prediction"
          className="admin-panel admin-content-section"
        >
          <div className="admin-panel-heading">
            <div>
              <h3>AI Waste Predictions</h3>
              <p>Prediction module preview.</p>
            </div>

            <Brain size={22} />
          </div>

          <div className="admin-feature-box">
            <Brain size={32} />

            <div>
              <h3>Machine Learning Prediction Engine</h3>

              <p>
                Predict area-wise waste generation and collection
                priority using historical records and
                software-managed area data.
              </p>

              <span>ML MODEL INTEGRATED</span>
            </div>
          </div>

          <Link
            to="/predictions"
            className="admin-report-btn"
          >
            Open Prediction Module
            <ArrowUpRight size={17} />
          </Link>
        </section>

        {/* STAFF MANAGEMENT */}
        <section
          id="staff"
          className="admin-panel admin-content-section"
        >
          <div className="admin-panel-heading">
            <div>
              <h3>Staff Management</h3>
              <p>Sample staff records.</p>
            </div>

            <Users size={22} />
          </div>

          <div className="admin-staff-grid">
            {[
              ["Rahul Patil", "Collection Staff", "Available"],
              ["Amit Shinde", "Collection Staff", "On Duty"],
              ["Sneha More", "Area Supervisor", "Available"],
            ].map(([name, role, status]) => (
              <div
                className="admin-staff-card"
                key={name}
              >
                <div className="admin-staff-avatar">
                  {name[0]}
                </div>

                <div>
                  <h4>{name}</h4>
                  <p>{role}</p>
                  <span>{status}</span>
                </div>
              </div>
            ))}
          </div>

          <Link
            to="/staff"
            className="admin-report-btn"
          >
            Open Staff Dashboard
            <Users size={17} />
          </Link>
        </section>

        {/* ROUTE OPTIMIZATION */}
        <section
          id="routes"
          className="admin-panel admin-content-section"
        >
          <div className="admin-panel-heading">
            <div>
              <h3>Route Optimization</h3>
              <p>Smart collection route planning.</p>
            </div>

            <Truck size={22} />
          </div>

          <div className="admin-feature-box">
            <Truck size={32} />

            <div>
              <h3>Optimized Collection Routes</h3>

              <p>
                Plan efficient collection routes using area coordinates,
                collection priority and OR-Tools.
              </p>

              <span>OR-TOOLS ROUTE OPTIMIZATION INTEGRATED</span>
            </div>
          </div>

          <Link
            to="/route-optimization"
            className="admin-report-btn"
          >
            Optimize Routes
            <Truck size={17} />
          </Link>
        </section>

        {/* ANALYTICS */}
        <section
          id="analytics"
          className="admin-panel admin-content-section"
        >
          <div className="admin-panel-heading">
            <div>
              <h3>Analytics & Reports</h3>
              <p>System performance overview.</p>
            </div>

            <BarChart3 size={22} />
          </div>

          <div className="admin-analytics-grid">
            <div>
              <CheckCircle />
              <h3>75.5%</h3>
              <p>Sample Resolution Rate</p>
            </div>

            <div>
              <ClipboardList />
              <h3>1,248</h3>
              <p>Sample Total Complaints</p>
            </div>

            <div>
              <AlertTriangle />
              <h3>186</h3>
              <p>Sample Pending Cases</p>
            </div>
          </div>

          <div className="admin-module-actions">
            <Link
              to="/reports-analytics"
              className="admin-report-btn"
            >
              View Full Analytics
              <BarChart3 size={17} />
            </Link>

            <button
              className="admin-report-btn"
              onClick={() => window.print()}
            >
              <Download size={17} />
              Print Dashboard Report
            </button>
          </div>
        </section>

        {/* =====================================
            AI WASTE REPORT GENERATION
        ===================================== */}

        <section
          id="ai-reports"
          className="admin-panel admin-content-section"
        >
          <div className="admin-panel-heading">
            <div>
              <h3>AI Waste Report Generation</h3>

              <p>
                Generate intelligent waste management reports
                using complaint records and ML predictions.
              </p>
            </div>

            <Sparkles size={25} />
          </div>

          <div className="admin-feature-box">
            <FileText size={35} />

            <div>
              <h3>AI-Powered Waste Analysis</h3>

              <p>
                Generate reports containing complaint analysis,
                status analysis, area-wise waste predictions,
                high-priority areas and recommendations.
              </p>

              <span>GEMINI AI REPORT GENERATION</span>
            </div>
          </div>

          {/* GENERATE BUTTON */}
          <button
            className="admin-report-btn"
            onClick={generateAIReport}
            disabled={reportLoading}
            style={{
              border: "none",
              cursor: reportLoading ? "not-allowed" : "pointer",
              opacity: reportLoading ? 0.7 : 1,
              marginTop: "20px",
            }}
          >
            {reportLoading ? (
              <>
                <RefreshCw size={18} />
                Generating Report...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Generate AI Waste Report
              </>
            )}
          </button>

          {/* ERROR MESSAGE */}
          {reportError && (
            <div
              style={{
                marginTop: "15px",
                padding: "12px",
                background: "#3b1c1c",
                color: "#fecaca",
                borderRadius: "8px",
              }}
            >
              {reportError}
            </div>
          )}

          {/* GENERATED REPORT */}
          {aiReport && (
            <div
              style={{
                marginTop: "25px",
                padding: "22px",
                background: "#102018",
                border: "1px solid #36513e",
                borderRadius: "12px",
                color: "#e5eee7",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "12px",
                }}
              >
                <h3>
                  <FileText
                    size={20}
                    style={{ verticalAlign: "middle" }}
                  />{" "}
                  Generated AI Report
                </h3>

                <button
                  className="admin-report-btn"
                  onClick={downloadAIReport}
                  style={{
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  <Download size={17} />
                  Download Report
                </button>
              </div>

              {/* REPORT STATISTICS */}
              {reportData && (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fit, minmax(130px, 1fr))",
                    gap: "12px",
                    margin: "20px 0",
                  }}
                >
                  {[
                    {
                      label: "Total Complaints",
                      value: reportData.total_complaints,
                    },
                    {
                      label: "Pending",
                      value: reportData.pending_complaints,
                    },
                    {
                      label: "In Progress",
                      value: reportData.in_progress_complaints,
                    },
                    {
                      label: "Resolved",
                      value: reportData.resolved_complaints,
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      style={{
                        background: "#1b3325",
                        padding: "15px",
                        borderRadius: "8px",
                      }}
                    >
                      <p
                        style={{
                          fontSize: "12px",
                          color: "#a7b8aa",
                        }}
                      >
                        {item.label}
                      </p>

                      <h2 style={{ marginTop: "6px" }}>
                        {item.value ?? 0}
                      </h2>
                    </div>
                  ))}
                </div>
              )}

              {/* AI REPORT TEXT */}
              <div
                style={{
                  whiteSpace: "pre-wrap",
                  lineHeight: "1.8",
                  fontSize: "14px",
                  marginTop: "20px",
                  overflowWrap: "anywhere",
                }}
              >
                {aiReport}
              </div>

              <p
                style={{
                  marginTop: "20px",
                  fontSize: "12px",
                  color: "#a7b8aa",
                }}
              >
                Generated by WasteWise AI using available system data.
              </p>
            </div>
          )}

          {/* REPORT HISTORY */}
          <div style={{ marginTop: "30px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "10px",
              }}
            >
              <h3>Previous AI Reports</h3>

              <button
                className="admin-report-btn"
                onClick={fetchReportHistory}
                disabled={historyLoading}
                style={{
                  border: "none",
                  cursor: "pointer",
                }}
              >
                <RefreshCw size={16} />

                {historyLoading
                  ? "Loading..."
                  : "Refresh History"}
              </button>
            </div>

            {reportHistory.length === 0 ? (
              <p
                style={{
                  marginTop: "15px",
                  color: "#a7b8aa",
                }}
              >
                No previous reports found.
              </p>
            ) : (
              reportHistory.map((report, index) => (
                <div
                  key={
                    report.report_id ||
                    report._id ||
                    `${report.generated_at}-${index}`
                  }
                  style={{
                    padding: "14px",
                    marginTop: "12px",
                    background: "#172c20",
                    borderRadius: "8px",
                    borderLeft: "3px solid #38d77b",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "10px",
                    }}
                  >
                    <strong>
                      <FileText
                        size={16}
                        style={{ verticalAlign: "middle" }}
                      />{" "}
                      {report.report_type ||
                        "AI Waste Management Report"}
                    </strong>

                    <span
                      style={{
                        fontSize: "12px",
                        color: "#a7b8aa",
                      }}
                    >
                      {report.generated_at
                        ? new Date(
                            report.generated_at
                          ).toLocaleString()
                        : "Date unavailable"}
                    </span>
                  </div>

                  {report.generated_by && (
                    <p
                      style={{
                        fontSize: "12px",
                        marginTop: "7px",
                        color: "#a7b8aa",
                      }}
                    >
                      Generated by: {report.generated_by}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="admin-footer">
          © 2026 WasteWise AI. Admin Control Center.
        </footer>

      </main>
    </div>
  );
}

export default AdminDashboard;