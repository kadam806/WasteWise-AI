import React from "react";
import {
  LayoutDashboard,
  Trash2,
  MapPin,
  AlertTriangle,
  Truck,
  BrainCircuit,
  Users,
  Bell,
  Search,
  FileBarChart,
  Bot,
  LogOut,
} from "lucide-react";

import { Link } from "react-router-dom";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const weeklyData = [
  { day: "Mon", waste: 420 },
  { day: "Tue", waste: 560 },
  { day: "Wed", waste: 480 },
  { day: "Thu", waste: 690 },
  { day: "Fri", waste: 590 },
  { day: "Sat", waste: 750 },
  { day: "Sun", waste: 620 },
];

const stats = [
  {
    title: "Total Waste",
    value: "12,450 kg",
    change: "+12.5%",
    icon: Trash2,
  },
  {
    title: "Active Areas",
    value: "24",
    change: "+4.2%",
    icon: MapPin,
  },
  {
    title: "Pending Complaints",
    value: "18",
    change: "-8.4%",
    icon: AlertTriangle,
  },
  {
    title: "Active Collections",
    value: "12",
    change: "+6.8%",
    icon: Truck,
  },
];

const areas = [
  {
    name: "Kothrud",
    waste: "850 kg",
    priority: "High",
    status: "Pending",
  },
  {
    name: "Hinjawadi",
    waste: "620 kg",
    priority: "Medium",
    status: "In Progress",
  },
  {
    name: "Baner",
    waste: "430 kg",
    priority: "Low",
    status: "Completed",
  },
  {
    name: "Wakad",
    waste: "780 kg",
    priority: "High",
    status: "Pending",
  },
];

function Dashboard() {
  return (
    <div className="dashboard">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <Link to="/" className="logo">
          ♻ WasteWise <span>AI</span>
        </Link>

        <p className="menu-title">MAIN MENU</p>

        <Link to="/dashboard" className="nav-item active">
          <LayoutDashboard size={19} />
          Dashboard
        </Link>

        <Link to="/predictions" className="nav-item">
          <Trash2 size={19} />
          Waste Monitoring
        </Link>

        <Link to="/waste-map" className="nav-item">
          <MapPin size={19} />
          Area Management
        </Link>

        <Link to="/complaints" className="nav-item">
          <AlertTriangle size={19} />
          Complaints
        </Link>

        <Link to="/route-optimization" className="nav-item">
          <Truck size={19} />
          Collection Routes
        </Link>

        <Link to="/predictions" className="nav-item">
          <BrainCircuit size={19} />
          AI Predictions
        </Link>

        <Link to="/admin" className="nav-item">
          <Users size={19} />
          Users & Admin
        </Link>

        <p className="menu-title">AI & ANALYTICS</p>

        <Link to="/ai-chatbot" className="nav-item">
          <Bot size={19} />
          AI Assistant
        </Link>

        <Link to="/reports-analytics" className="nav-item">
          <FileBarChart size={19} />
          Reports & Analytics
        </Link>

        <div className="sidebar-bottom">
          <Link to="/login" className="nav-item">
            <LogOut size={19} />
            Logout
          </Link>
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* TOPBAR */}
        <header className="topbar">

          <div>
            <h2>Dashboard Overview</h2>
            <p>Smart Waste Management System</p>
          </div>

          <div className="top-actions">

            <Search />

            <Link to="/complaints" aria-label="Notifications">
              <Bell />
            </Link>

            <Link to="/admin" className="profile">
              VK
            </Link>

          </div>

        </header>

        {/* WELCOME SECTION */}
        <section className="welcome">

          <div>
            <p>SMART CITY • INTELLIGENT WASTE MANAGEMENT</p>

            <h1>Welcome to WasteWise AI 👋</h1>

            <span>
              Monitor waste, predict collection needs and manage city cleanliness.
            </span>
          </div>

          <div className="welcome-icon">
            <BrainCircuit size={75} />
          </div>

        </section>

        {/* STATISTICS */}
        <section className="stats-grid">

          {stats.map((item, index) => {
            const Icon = item.icon;

            return (
              <div className="stat-card" key={index}>

                <div className="stat-top">

                  <div className="stat-icon">
                    <Icon size={23} />
                  </div>

                  <span>{item.change}</span>

                </div>

                <p>{item.title}</p>

                <h2>{item.value}</h2>

              </div>
            );
          })}

        </section>

        {/* CHART AND AI PREDICTION */}
        <section className="content-grid">

          <div className="panel chart-panel">

            <div className="panel-heading">

              <div>
                <h3>Weekly Waste Generation</h3>
                <p>Waste generation overview (kg)</p>
              </div>

              <span className="badge">This Week</span>

            </div>

            <ResponsiveContainer width="100%" height={280}>

              <BarChart data={weeklyData}>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#263342"
                />

                <XAxis dataKey="day" stroke="#9ca3af" />

                <YAxis stroke="#9ca3af" />

                <Tooltip />

                <Bar
                  dataKey="waste"
                  fill="#38d39f"
                  radius={[6, 6, 0, 0]}
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

          <div className="panel ai-panel">

            <div className="ai-icon">
              <BrainCircuit size={35} />
            </div>

            <h3>AI Waste Prediction</h3>

            <p>
              Machine learning analyzes historical waste data to predict
              future collection requirements.
            </p>

            <div className="prediction">

              <span>Tomorrow's predicted waste</span>

              <h1>1,240 kg</h1>

              <small>Sample prediction • Demo data</small>

            </div>

            <Link to="/predictions" className="primary-btn">
              View AI Insights
            </Link>

          </div>

        </section>

        {/* AREA MONITORING */}
        <section className="panel area-panel">

          <div className="panel-heading">

            <div>
              <h3>Area-wise Waste Monitoring</h3>
              <p>Collection priority across city areas</p>
            </div>

            <Link to="/waste-map" className="secondary-btn">
              View All
            </Link>

          </div>

          <div className="table-wrapper">

            <table>

              <thead>
                <tr>
                  <th>Area Name</th>
                  <th>Predicted Waste</th>
                  <th>Priority</th>
                  <th>Collection Status</th>
                </tr>
              </thead>

              <tbody>

                {areas.map((area, index) => (

                  <tr key={index}>

                    <td>{area.name}</td>

                    <td>{area.waste}</td>

                    <td>
                      <span
                        className={`priority ${area.priority.toLowerCase()}`}
                      >
                        {area.priority}
                      </span>
                    </td>

                    <td>{area.status}</td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </section>

        {/* QUICK ACCESS */}
        <section className="panel">

          <div className="panel-heading">
            <div>
              <h3>Quick Access</h3>
              <p>Explore WasteWise AI features</p>
            </div>
          </div>

          <div className="quick-access-grid">

            <Link to="/ai-chatbot" className="nav-item">
              <Bot size={20} />
              AI Assistant
            </Link>

            <Link to="/reports-analytics" className="nav-item">
              <FileBarChart size={20} />
              Reports & Analytics
            </Link>

            <Link to="/complaints" className="nav-item">
              <AlertTriangle size={20} />
              Manage Complaints
            </Link>

            <Link to="/route-optimization" className="nav-item">
              <Truck size={20} />
              Optimize Routes
            </Link>

          </div>

        </section>

        {/* FOOTER */}
        <footer>
          WasteWise AI © 2026 | Smart Waste Collection Prediction System
        </footer>

      </main>

    </div>
  );
}

export default Dashboard;