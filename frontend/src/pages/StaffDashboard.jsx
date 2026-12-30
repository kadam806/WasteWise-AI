import { useState, useEffect } from "react";

import {
  LayoutDashboard,
  ClipboardList,
  MapPin,
  CheckCircle,
  Clock,
  Bell,
  Menu,
  Recycle,
  LogOut,
  Truck,
  CalendarDays,
  CheckCheck,
  Brain,
  MessageCircle,
  X,
  RefreshCw,
} from "lucide-react";

import { Link } from "react-router-dom";
import "./StaffDashboard.css";

const API_URL = "http://https://wastewise-ai-backend-dm2u.onrender.com";

function StaffDashboard() {
  const [menuOpen, setMenuOpen] = useState(false);

  // NOTIFICATION STATES
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationError, setNotificationError] = useState("");

  // AI COMPLAINT STATES
  const [complaints, setComplaints] = useState([]);
  const [complaintError, setComplaintError] = useState("");
  const [loadingComplaints, setLoadingComplaints] = useState(false);

  // LOAD OPTIMIZED ROUTE AND TASK STATUSES
  const [tasks, setTasks] = useState(() => {
    try {
      const savedRoute = JSON.parse(
        localStorage.getItem("wastewise_optimized_route") || "[]"
      );

      const savedStatuses = JSON.parse(
        localStorage.getItem("wastewise_task_statuses") || "{}"
      );

      return savedRoute.map((item, index) => {
        const taskId = item.area_id || `TASK${index + 1}`;

        return {
          id: taskId,
          area: item.area || item.name || "Unknown Area",
          type: "Waste Collection",
          priority: item.priority || "Medium",
          status: savedStatuses[taskId] || "Pending",
          sequence: item.sequence || index + 1,
          bins: item.number_of_bins || 0,
        };
      });
    } catch (error) {
      console.error("Route loading error:", error);
      return [];
    }
  });

  // =====================================
  // FETCH NOTIFICATIONS
  // =====================================

  const fetchNotifications = async () => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      setNotificationError("Please login again.");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/notifications/my`,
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

  // =====================================
  // FETCH AI PRIORITY COMPLAINTS
  // =====================================

  const fetchComplaints = async () => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      setComplaintError("Please login again.");
      return;
    }

    setLoadingComplaints(true);

    try {
      const response = await fetch(
        `${API_URL}/api/complaints/all`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Unable to load complaints");
      }

      const data = await response.json();

      const complaintList = data.complaints || [];

      // HIGH -> MEDIUM -> LOW
      const urgencyOrder = {
        high: 1,
        medium: 2,
        low: 3,
      };

      const sortedComplaints = [...complaintList].sort(
        (a, b) => {
          const urgencyA =
            urgencyOrder[
              (a.urgency || "").toLowerCase()
            ] || 4;

          const urgencyB =
            urgencyOrder[
              (b.urgency || "").toLowerCase()
            ] || 4;

          return urgencyA - urgencyB;
        }
      );

      setComplaints(sortedComplaints);
      setComplaintError("");

    } catch (error) {
      console.error("Complaint Fetch Error:", error);
      setComplaintError("Unable to load complaints.");
    } finally {
      setLoadingComplaints(false);
    }
  };

  // =====================================
  // WEBSOCKET CONNECTION
  // =====================================

  useEffect(() => {
    const token = localStorage.getItem("access_token");

    if (!token) return;

    fetchNotifications();
    fetchComplaints();

    const socket = new WebSocket(
      `ws://https://wastewise-ai-backend-dm2u.onrender.com/ws/notifications?token=${encodeURIComponent(token)}`
    );

    socket.onopen = () => {
      console.log("Staff WebSocket Connected");
    };

    socket.onmessage = (event) => {
      try {
        const newNotification = JSON.parse(event.data);

        setNotifications((previous) => {
          const alreadyExists = previous.some(
            (item) =>
              item.notification_id ===
              newNotification.notification_id
          );

          if (alreadyExists) return previous;

          return [newNotification, ...previous];
        });

        if (!newNotification.is_read) {
          setUnreadCount((previous) => previous + 1);
        }

        // Refresh complaints when a new notification arrives
        fetchComplaints();

      } catch (error) {
        console.error("Notification parsing error:", error);
      }
    };

    socket.onerror = (error) => {
      console.error("Staff WebSocket Error:", error);
    };

    socket.onclose = () => {
      console.log("Staff WebSocket Disconnected");
    };

    return () => {
      socket.close();
    };
  }, []);

  // =====================================
  // MARK NOTIFICATION AS READ
  // =====================================

  const markNotificationRead = async (notificationId) => {
    const token = localStorage.getItem("access_token");

    try {
      const response = await fetch(
        `${API_URL}/api/notifications/${notificationId}/read`,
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
        previous.map((notification) =>
          notification.notification_id === notificationId
            ? { ...notification, is_read: true }
            : notification
        )
      );

      setUnreadCount((previous) =>
        Math.max(0, previous - 1)
      );

    } catch (error) {
      console.error("Mark Read Error:", error);
    }
  };

  // =====================================
  // UPDATE TASK STATUS
  // =====================================

  const updateTask = (id, status) => {
    setTasks((previous) => {
      const updatedTasks = previous.map((task) =>
        task.id === id
          ? { ...task, status }
          : task
      );

      const savedStatuses = {};

      updatedTasks.forEach((task) => {
        savedStatuses[task.id] = task.status;
      });

      localStorage.setItem(
        "wastewise_task_statuses",
        JSON.stringify(savedStatuses)
      );

      return updatedTasks;
    });
  };

  // =====================================
  // TASK COUNTERS
  // =====================================

  const pending = tasks.filter(
    (task) => task.status === "Pending"
  ).length;

  const progress = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const completed = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  // =====================================
  // COMPLAINT COUNTERS
  // =====================================

  const highUrgency = complaints.filter(
    (complaint) =>
      (complaint.urgency || "").toLowerCase() === "high"
  ).length;

  const mediumUrgency = complaints.filter(
    (complaint) =>
      (complaint.urgency || "").toLowerCase() === "medium"
  ).length;

  const lowUrgency = complaints.filter(
    (complaint) =>
      (complaint.urgency || "").toLowerCase() === "low"
  ).length;

  // =====================================
  // SIDEBAR SCROLL
  // =====================================

  const navigateSection = (section) => {
    setMenuOpen(false);

    document
      .getElementById(section)
      ?.scrollIntoView({ behavior: "smooth" });
  };

  // =====================================
  // TOGGLE NOTIFICATIONS
  // =====================================

  const toggleNotifications = (event) => {
    event.preventDefault();
    event.stopPropagation();

    setShowNotifications((previous) => !previous);
    fetchNotifications();
  };

  // =====================================
  // URGENCY CLASS
  // =====================================

  const getUrgencyClass = (urgency) => {
    return (urgency || "Not analyzed")
      .toLowerCase()
      .replace(" ", "-");
  };

  return (
    <div className="staff-layout">

      {/* SIDEBAR */}

      <aside
        className={`staff-sidebar ${
          menuOpen ? "staff-sidebar-open" : ""
        }`}
      >
        <Link to="/" className="staff-brand">
          <div className="staff-brand-icon">
            <Recycle />
          </div>

          <h2>
            WasteWise <span>AI</span>
          </h2>
        </Link>

        <p className="staff-menu-label">STAFF PANEL</p>

        <a
          href="#staff-overview"
          onClick={() => navigateSection("staff-overview")}
        >
          <LayoutDashboard size={19} />
          Overview
        </a>

        <a
          href="#staff-tasks"
          onClick={() => navigateSection("staff-tasks")}
        >
          <ClipboardList size={19} />
          My Tasks
        </a>

        <a
          href="#staff-complaints"
          onClick={() => navigateSection("staff-complaints")}
        >
          <Brain size={19} />
          AI Priority Complaints
        </a>

        <a
          href="#staff-areas"
          onClick={() => navigateSection("staff-areas")}
        >
          <MapPin size={19} />
          Assigned Areas
        </a>

        <a
          href="#staff-history"
          onClick={() => navigateSection("staff-history")}
        >
          <CheckCircle size={19} />
          Task History
        </a>

        <p className="staff-menu-label">QUICK ACCESS</p>

        <Link to="/waste-map" onClick={() => setMenuOpen(false)}>
          <MapPin size={19} />
          Waste Map
        </Link>

        <Link
          to="/route-optimization"
          onClick={() => setMenuOpen(false)}
        >
          <Truck size={19} />
          Route Optimization
        </Link>

        <Link to="/ai-chatbot" onClick={() => setMenuOpen(false)}>
          <Brain size={19} />
          AI Assistant
        </Link>

        <Link to="/complaints" onClick={() => setMenuOpen(false)}>
          <MessageCircle size={19} />
          Complaints
        </Link>

        <div className="staff-sidebar-bottom">
          <div className="staff-sidebar-note">
            <Truck size={24} />

            <h4>Keep Moving!</h4>

            <p>
              Every completed task makes the city cleaner.
            </p>
          </div>

          <Link to="/" className="staff-logout">
            <LogOut size={18} />
            Back to Home
          </Link>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="staff-main">

        {/* TOPBAR */}

        <header className="staff-topbar">

          <button
            className="staff-menu-btn"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <Menu />
          </button>

          <div>
            <h3>Staff Dashboard</h3>
            <p>Manage your daily collection activities</p>
          </div>

          <div className="staff-profile">

            {/* NOTIFICATION BELL */}

            <div
              style={{
                position: "relative",
                zIndex: 9999,
                pointerEvents: "auto",
              }}
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                className="staff-bell"
                aria-label="Notifications"
                aria-expanded={showNotifications}
                onClick={toggleNotifications}
                style={{
                  position: "relative",
                  zIndex: 10000,
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  pointerEvents: "auto",
                }}
              >
                <Bell size={20} />

                {unreadCount > 0 && (
                  <span
                    style={{
                      position: "absolute",
                      top: "-7px",
                      right: "-7px",
                      background: "#ef4444",
                      color: "white",
                      borderRadius: "50%",
                      minWidth: "19px",
                      height: "19px",
                      fontSize: "11px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "0 4px",
                    }}
                  >
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {/* NOTIFICATION DROPDOWN */}

              {showNotifications && (
                <div
                  onClick={(event) => event.stopPropagation()}
                  style={{
                    position: "absolute",
                    top: "45px",
                    right: "0",
                    width: "340px",
                    maxWidth: "85vw",
                    maxHeight: "420px",
                    overflowY: "auto",
                    background: "#ffffff",
                    color: "#1f2937",
                    borderRadius: "12px",
                    boxShadow: "0 8px 30px rgba(0,0,0,0.18)",
                    zIndex: 10001,
                    padding: "15px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "12px",
                    }}
                  >
                    <strong>
                      Notifications ({unreadCount} unread)
                    </strong>

                    <button
                      type="button"
                      onClick={() => setShowNotifications(false)}
                      style={{
                        border: "none",
                        background: "transparent",
                        cursor: "pointer",
                      }}
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {notificationError && (
                    <p style={{ color: "red", fontSize: "13px" }}>
                      {notificationError}
                    </p>
                  )}

                  {notifications.length === 0 ? (
                    <p
                      style={{
                        textAlign: "center",
                        padding: "20px 5px",
                        color: "#6b7280",
                      }}
                    >
                      No notifications yet.
                    </p>
                  ) : (
                    notifications.map((notification) => (
                      <div
                        key={notification.notification_id}
                        style={{
                          padding: "12px",
                          marginBottom: "9px",
                          borderRadius: "9px",
                          background: notification.is_read
                            ? "#f3f4f6"
                            : "#ecfdf5",
                          borderLeft: notification.is_read
                            ? "3px solid #d1d5db"
                            : "3px solid #10b981",
                        }}
                      >
                        <strong style={{ fontSize: "14px" }}>
                          {notification.title}
                        </strong>

                        <p
                          style={{
                            fontSize: "13px",
                            margin: "7px 0",
                            lineHeight: "1.5",
                          }}
                        >
                          {notification.message}
                        </p>

                        <small style={{ color: "#6b7280" }}>
                          {notification.created_at
                            ? new Date(
                                notification.created_at
                              ).toLocaleString()
                            : ""}
                        </small>

                        {!notification.is_read && (
                          <div>
                            <button
                              type="button"
                              onClick={() =>
                                markNotificationRead(
                                  notification.notification_id
                                )
                              }
                              style={{
                                marginTop: "8px",
                                border: "none",
                                background: "#059669",
                                color: "white",
                                borderRadius: "5px",
                                padding: "6px 10px",
                                fontSize: "12px",
                                cursor: "pointer",
                              }}
                            >
                              Mark as Read
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="staff-avatar">S</div>

            <div className="staff-profile-info">
              <strong>Staff Member</strong>
              <small>Collection Staff</small>
            </div>

          </div>
        </header>

        {/* OVERVIEW */}

        <section id="staff-overview" className="staff-section">

          <div className="staff-welcome">
            <div>
              <span>STAFF WORKSPACE</span>

              <h1>Hello, Staff Member! 👋</h1>

              <p>
                Here are your collection activities for today.
              </p>
            </div>

            <div className="staff-date">
              <CalendarDays size={18} />

              {new Date().toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </div>
          </div>

          {/* STATISTICS */}

          <div className="staff-stats">

            <div className="staff-stat-card">
              <div className="staff-stat-icon blue">
                <ClipboardList />
              </div>

              <div>
                <p>Total Tasks</p>
                <h2>{tasks.length}</h2>
              </div>
            </div>

            <div className="staff-stat-card">
              <div className="staff-stat-icon orange">
                <Clock />
              </div>

              <div>
                <p>Pending Tasks</p>
                <h2>{pending}</h2>
              </div>
            </div>

            <div className="staff-stat-card">
              <div className="staff-stat-icon purple">
                <Truck />
              </div>

              <div>
                <p>In Progress</p>
                <h2>{progress}</h2>
              </div>
            </div>

            <div className="staff-stat-card">
              <div className="staff-stat-icon green">
                <CheckCircle />
              </div>

              <div>
                <p>Completed</p>
                <h2>{completed}</h2>
              </div>
            </div>

          </div>

          {/* QUICK ACCESS */}

          <div className="staff-panel">

            <div className="staff-panel-heading">
              <div>
                <h2>Quick Access</h2>
                <p>Useful tools for collection activities.</p>
              </div>

              <Truck size={23} />
            </div>

            <div className="staff-area-grid">

              <Link
                to="/waste-map"
                className="staff-area-card"
                style={{ textDecoration: "none" }}
              >
                <MapPin size={21} />
                <h3>Waste Map</h3>
                <p>Explore waste collection areas</p>
              </Link>

              <Link
                to="/route-optimization"
                className="staff-area-card"
                style={{ textDecoration: "none" }}
              >
                <Truck size={21} />
                <h3>Optimize Routes</h3>
                <p>View optimized collection routes</p>
              </Link>

              <Link
                to="/ai-chatbot"
                className="staff-area-card"
                style={{ textDecoration: "none" }}
              >
                <Brain size={21} />
                <h3>AI Assistant</h3>
                <p>Get waste management assistance</p>
              </Link>

            </div>
          </div>
        </section>

        {/* ================================= */}
        {/* AI PRIORITY COMPLAINTS */}
        {/* ================================= */}

        <section
          id="staff-complaints"
          className="staff-panel"
        >

          <div className="staff-panel-heading">
            <div>
              <h2>AI Priority Complaints</h2>
              <p>
                Complaints classified according to AI-detected urgency.
              </p>
            </div>

            <Brain size={23} />
          </div>

          {/* URGENCY SUMMARY */}

          <div className="staff-urgency-summary">

            <div className="staff-urgency-card high">
              <span>High Urgency</span>
              <strong>{highUrgency}</strong>
            </div>

            <div className="staff-urgency-card medium">
              <span>Medium Urgency</span>
              <strong>{mediumUrgency}</strong>
            </div>

            <div className="staff-urgency-card low">
              <span>Low Urgency</span>
              <strong>{lowUrgency}</strong>
            </div>

          </div>

          {/* ERROR */}

          {complaintError && (
            <p className="staff-demo-note">
              {complaintError}
            </p>
          )}

          {/* LOADING */}

          {loadingComplaints ? (
            <p className="staff-demo-note">
              Loading AI complaints...
            </p>
          ) : complaints.length === 0 ? (
            <p className="staff-demo-note">
              No complaints available.
            </p>
          ) : (

            <div className="staff-task-list">

              {complaints.map((complaint) => {

                const urgency =
                  complaint.urgency || "Not analyzed";

                return (
                  <div
                    className="staff-task-card staff-ai-complaint"
                    key={complaint.complaint_id}
                  >

                    <div className="staff-task-info">

                      <span className="staff-task-id">
                        {complaint.complaint_id}
                      </span>

                      <h3>
                        {complaint.category || "General Complaint"}
                      </h3>

                      <p>
                        <MapPin size={14} />
                        {complaint.location || "Location unavailable"}
                      </p>

                      <p>
                        <MessageCircle size={14} />
                        {complaint.description || "No description available"}
                      </p>

                      {/* URGENCY */}

                      <span
                        className={`staff-ai-urgency ${getUrgencyClass(
                          urgency
                        )}`}
                      >
                        {urgency} Urgency
                      </span>

                      {/* AI CATEGORY */}

                      <p>
                        <strong>AI Category:</strong>{" "}
                        {complaint.ai_category || "Not analyzed"}
                      </p>

                      {/* SENTIMENT */}

                      <p>
                        <strong>Sentiment:</strong>{" "}
                        {complaint.sentiment || "Not analyzed"}
                      </p>

                      {/* AI SUMMARY */}

                      {complaint.ai_summary && (
                        <p className="staff-ai-summary">
                          <strong>AI Summary:</strong>{" "}
                          {complaint.ai_summary}
                        </p>
                      )}

                      {/* KEYWORDS */}

                      {complaint.keywords?.length > 0 && (
                        <div className="staff-complaint-keywords">

                          <strong>Keywords:</strong>

                          <div>
                            {complaint.keywords.map((keyword, index) => (
                              <span key={index}>
                                {keyword}
                              </span>
                            ))}
                          </div>

                        </div>
                      )}

                    </div>

                    {/* STATUS */}

                    <div className="staff-task-action">

                      <span
                        className={`staff-task-status ${
                          (complaint.status || "Pending")
                            .toLowerCase()
                            .replace(" ", "-")
                        }`}
                      >
                        {complaint.status || "Pending"}
                      </span>

                    </div>

                  </div>
                );
              })}

            </div>
          )}

          {/* REFRESH */}

          <button
            type="button"
            onClick={fetchComplaints}
            className="staff-refresh-btn"
            disabled={loadingComplaints}
          >
            <RefreshCw size={16} />

            {loadingComplaints
              ? "Refreshing..."
              : "Refresh Complaints"}
          </button>

        </section>

        {/* MY TASKS */}

        <section id="staff-tasks" className="staff-panel">

          <div className="staff-panel-heading">
            <div>
              <h2>My Assigned Tasks</h2>
              <p>
                Tasks generated from the optimized collection route.
              </p>
            </div>

            <ClipboardList size={23} />
          </div>

          <div className="staff-task-list">

            {tasks.length === 0 ? (
              <p className="staff-demo-note">
                No optimized route available. Please generate a route
                from Route Optimization first.
              </p>
            ) : (
              tasks.map((task) => (
                <div className="staff-task-card" key={task.id}>

                  <div className="staff-task-info">

                    <span className="staff-task-id">
                      Stop {task.sequence} · {task.id}
                    </span>

                    <h3>{task.type}</h3>

                    <p>
                      <MapPin size={14} />
                      {task.area}
                    </p>

                    <p>
                      <Truck size={14} />
                      {task.bins} Waste Bins
                    </p>

                    <span
                      className={`staff-priority ${task.priority.toLowerCase()}`}
                    >
                      {task.priority} Priority
                    </span>

                  </div>

                  <div className="staff-task-action">

                    <span
                      className={`staff-task-status ${
                        task.status.toLowerCase().replace(" ", "-")
                      }`}
                    >
                      {task.status}
                    </span>

                    <select
                      value={task.status}
                      onChange={(event) =>
                        updateTask(task.id, event.target.value)
                      }
                    >
                      <option>Pending</option>
                      <option>In Progress</option>
                      <option>Completed</option>
                    </select>

                  </div>

                </div>
              ))
            )}

          </div>

          <p className="staff-demo-note">
            Route assignments are loaded from the optimized route.
            Task status changes are saved in this browser.
          </p>

          <Link
            to="/route-optimization"
            className="staff-area-card"
            style={{
              display: "inline-flex",
              textDecoration: "none",
              marginTop: "15px",
            }}
          >
            <Truck size={19} />
            View Collection Routes
          </Link>

        </section>

        {/* ASSIGNED AREAS */}

        <section id="staff-areas" className="staff-panel">

          <div className="staff-panel-heading">
            <div>
              <h2>Assigned Areas</h2>
              <p>
                Areas included in your optimized collection route.
              </p>
            </div>

            <MapPin size={23} />
          </div>

          <div className="staff-area-grid">

            {tasks.length === 0 ? (
              <p className="staff-demo-note">
                No assigned areas available.
              </p>
            ) : (
              tasks.map((task) => (
                <div className="staff-area-card" key={task.id}>

                  <MapPin size={21} />

                  <h3>{task.area}</h3>

                  <p>
                    Stop {task.sequence} · {task.bins} Waste Bins
                  </p>

                </div>
              ))
            )}

          </div>

          <Link
            to="/waste-map"
            className="staff-area-card"
            style={{
              display: "inline-flex",
              textDecoration: "none",
              marginTop: "15px",
            }}
          >
            <MapPin size={19} />
            Open Full Waste Map
          </Link>

        </section>

        {/* TASK HISTORY */}

        <section id="staff-history" className="staff-panel">

          <div className="staff-panel-heading">
            <div>
              <h2>Task History</h2>
              <p>
                Recently completed collection activities.
              </p>
            </div>

            <CheckCheck size={23} />
          </div>

          {tasks.filter(
            (task) => task.status === "Completed"
          ).length === 0 ? (
            <p className="staff-demo-note">
              No completed tasks yet. Update a task status to Completed
              to see it here.
            </p>
          ) : (
            tasks
              .filter((task) => task.status === "Completed")
              .map((task) => (
                <div className="staff-history-card" key={task.id}>

                  <CheckCircle size={21} />

                  <div>
                    <h4>Waste Collection – {task.area}</h4>
                    <p>
                      {task.id} · Stop {task.sequence}
                    </p>
                  </div>

                  <span>Completed</span>

                </div>
              ))
          )}

          <div className="staff-history-card">

            <CheckCircle size={21} />

            <div>
              <h4>Completed Tasks</h4>
              <p>
                Total completed tasks in current session.
              </p>
            </div>

            <span>{completed}</span>

          </div>

        </section>

        <footer className="staff-footer">
          © 2026 WasteWise AI. Staff Workspace.
        </footer>

      </main>
    </div>
  );
}

export default StaffDashboard;