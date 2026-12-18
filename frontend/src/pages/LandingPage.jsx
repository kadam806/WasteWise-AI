import React from "react";
import {
  Leaf,
  Recycle,
  BrainCircuit,
  MapPin,
  BarChart3,
  ArrowRight,
  Menu,
  CheckCircle2,
  Globe,
  Sparkles,
  Truck,
  ShieldCheck,
} from "lucide-react";

import { Link } from "react-router-dom";
import "./LandingPage.css";

const features = [
  {
    icon: BrainCircuit,
    title: "AI Waste Prediction",
    description:
      "Predict waste generation using machine learning and historical waste collection data.",
    path: "/predictions",
  },
  {
    icon: Recycle,
    title: "Smart Waste Monitoring",
    description:
      "Monitor waste collection status and area-wise waste management information.",
    path: "/waste-map",
  },
  {
    icon: MapPin,
    title: "Route Optimization",
    description:
      "Find optimized collection routes using location data and intelligent algorithms.",
    path: "/route-optimization",
  },
  {
    icon: Sparkles,
    title: "AI Complaint Analysis",
    description:
      "Analyze citizen complaints using NLP and identify urgency and category.",
    path: "/complaints",
  },
  {
    icon: BarChart3,
    title: "Advanced Analytics",
    description:
      "Understand waste trends through interactive charts and AI-generated reports.",
    path: "/reports-analytics",
  },
  {
    icon: Globe,
    title: "Multilingual AI Assistant",
    description:
      "Get waste management assistance through an intelligent multilingual chatbot.",
    path: "/ai-chatbot",
  },
];

function LandingPage() {
  return (
    <div className="landing-page">

      {/* NAVBAR */}
      <nav className="landing-navbar">

        <Link to="/" className="landing-logo">
          <div className="logo-icon">
            <Recycle size={25} />
          </div>
          <span>
            WasteWise<span className="green-text">AI</span>
          </span>
        </Link>

        <div className="landing-nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <a href="#technology">Technology</a>
          <Link to="/dashboard">Dashboard</Link>
        </div>

        <div className="landing-nav-actions">
          <Link to="/ai-chatbot" className="nav-login">
            AI Assistant
          </Link>

          <Link to="/reports-analytics" className="nav-login">
            Reports
          </Link>

          <Link to="/login" className="nav-login">
            Login
          </Link>

          <Link to="/login" className="nav-get-started">
            Get Started <ArrowRight size={16} />
          </Link>
        </div>

        <button
          className="mobile-menu"
          aria-label="Menu"
          onClick={() => {
            document
              .querySelector(".landing-nav-links")
              ?.classList.toggle("active");
          }}
        >
          <Menu />
        </button>

      </nav>

      {/* HERO SECTION */}
      <section className="hero-section" id="home">

        <div className="hero-content">

          <div className="hero-badge">
            <Sparkles size={15} />
            AI POWERED SMART WASTE MANAGEMENT
          </div>

          <h1>
            Building a <span className="gradient-text">Cleaner</span>
            <br />
            & Smarter Future
          </h1>

          <p className="hero-description">
            Transforming waste management with Artificial Intelligence.
            Predict waste generation, optimize collection routes and
            create cleaner communities with WasteWise AI.
          </p>

          <div className="hero-buttons">

            <Link to="/login" className="primary-button">
              Get Started <ArrowRight size={18} />
            </Link>

            <a href="#features" className="secondary-button">
              Explore Features
            </a>

          </div>

          <div className="hero-trust">
            <div className="trust-icon">
              <ShieldCheck size={19} />
            </div>
            <span>Intelligent • Sustainable • Data Driven</span>
          </div>

        </div>

        {/* HERO VISUAL */}
        <div className="hero-visual">

          <div className="visual-glow"></div>

          <div className="hero-main-card">

            <div className="card-top">
              <div>
                <span className="small-label">WASTEWISE AI</span>
                <h3>Smart City Overview</h3>
              </div>

              <div className="live-indicator">
                <span></span> DEMO
              </div>
            </div>

            <div className="eco-illustration">

              <div className="eco-circle">
                <Recycle size={88} strokeWidth={1.2} />
              </div>

              <div className="floating-leaf leaf-one">
                <Leaf size={27} />
              </div>

              <div className="floating-leaf leaf-two">
                <Leaf size={20} />
              </div>

            </div>

            <div className="visual-stats">
              <div>
                <span>AI Prediction</span>
                <strong>Enabled</strong>
              </div>

              <div>
                <span>Smart Monitoring</span>
                <strong>Active</strong>
              </div>
            </div>

          </div>

          <div className="floating-card floating-card-one">
            <BrainCircuit size={22} />
            <div>
              <strong>AI Intelligence</strong>
              <span>Smart Predictions</span>
            </div>
          </div>

          <div className="floating-card floating-card-two">
            <Truck size={22} />
            <div>
              <strong>Smart Routes</strong>
              <span>Optimized Collection</span>
            </div>
          </div>

        </div>

      </section>

      {/* ABOUT / STATS */}
      <section className="stats-section" id="about">

        <div className="stats-heading">
          <span className="section-tag">OUR VISION</span>

          <h2>Smarter Decisions. Cleaner Cities.</h2>

          <p>
            A software-driven platform designed to make waste management
            more intelligent, efficient and sustainable.
          </p>
        </div>

        <div className="stats-grid">

          <div className="stat-box">
            <BrainCircuit />
            <h3>AI Powered</h3>
            <p>Intelligent waste prediction</p>
          </div>

          <div className="stat-box">
            <MapPin />
            <h3>Location Based</h3>
            <p>Area-wise monitoring</p>
          </div>

          <div className="stat-box">
            <BarChart3 />
            <h3>Data Driven</h3>
            <p>Insights and analytics</p>
          </div>

          <div className="stat-box">
            <Globe />
            <h3>Multilingual</h3>
            <p>Accessible AI assistance</p>
          </div>

        </div>

      </section>

      {/* FEATURES */}
      <section className="features-section" id="features">

        <div className="section-heading">

          <span className="section-tag">WHAT WE OFFER</span>

          <h2>
            Powerful Features for a <span>Smarter Tomorrow</span>
          </h2>

          <p>
            Everything you need to make waste management intelligent
            and efficient.
          </p>

        </div>

        <div className="features-grid">

          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <Link
                to={feature.path}
                className="feature-card"
                key={index}
              >

                <div className="feature-icon">
                  <Icon size={27} />
                </div>

                <h3>{feature.title}</h3>

                <p>{feature.description}</p>

                <div className="feature-arrow">
                  <ArrowRight size={18} />
                </div>

              </Link>
            );
          })}

        </div>

      </section>

      {/* HOW IT WORKS */}
      <section className="how-section">

        <div className="section-heading">

          <span className="section-tag">HOW IT WORKS</span>

          <h2>
            From Data to <span>Smart Action</span>
          </h2>

          <p>
            A simple intelligent workflow for better waste management.
          </p>

        </div>

        <div className="steps-grid">

          <div className="step-card">
            <span className="step-number">01</span>
            <div className="step-icon"><BarChart3 /></div>
            <h3>Collect Data</h3>
            <p>
              Gather historical records, area details and citizen complaints.
            </p>
          </div>

          <div className="step-card">
            <span className="step-number">02</span>
            <div className="step-icon"><BrainCircuit /></div>
            <h3>AI Analysis</h3>
            <p>
              Use machine learning and NLP to analyze waste information.
            </p>
          </div>

          <div className="step-card">
            <span className="step-number">03</span>
            <div className="step-icon"><MapPin /></div>
            <h3>Smart Planning</h3>
            <p>
              Generate collection priorities and optimized routes.
            </p>
          </div>

          <div className="step-card">
            <span className="step-number">04</span>
            <div className="step-icon"><CheckCircle2 /></div>
            <h3>Take Action</h3>
            <p>
              Track collection activities and monitor operational progress.
            </p>
          </div>

        </div>

      </section>

      {/* TECHNOLOGY */}
      <section className="technology-section" id="technology">

        <div className="technology-content">

          <span className="section-tag">OUR TECHNOLOGY</span>

          <h2>Powered by Modern Technologies</h2>

          <p>
            Combining AI, machine learning, data analytics and modern
            web technologies to build an intelligent waste management system.
          </p>

        </div>

        <div className="tech-tags">

          {[
            "React.js",
            "Python",
            "FastAPI",
            "MongoDB",
            "Machine Learning",
            "NLP",
            "Generative AI",
            "RAG",
            "WebSockets",
            "OpenStreetMap",
            "OR-Tools",
          ].map((tech) => (
            <span key={tech}>{tech}</span>
          ))}

        </div>

      </section>

      {/* CTA */}
      <section className="cta-section">

        <div className="cta-content">

          <div className="cta-icon">
            <Leaf size={30} />
          </div>

          <h2>Let's Build a Greener Tomorrow</h2>

          <p>
            Discover how intelligent technology can transform
            waste management for a cleaner future.
          </p>

          <Link to="/login" className="primary-button">
            Get Started <ArrowRight size={18} />
          </Link>

        </div>

      </section>

      {/* FOOTER */}
      <footer className="landing-footer">

        <Link to="/" className="landing-logo">
          <div className="logo-icon">
            <Recycle size={22} />
          </div>

          <span>
            WasteWise<span className="green-text">AI</span>
          </span>
        </Link>

        <p>Smart Waste Collection Prediction System</p>

        <span>© 2026 WasteWise AI. All rights reserved.</span>

      </footer>

    </div>
  );
}

export default LandingPage;