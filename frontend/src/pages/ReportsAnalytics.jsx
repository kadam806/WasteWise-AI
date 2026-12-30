import React, { useEffect, useState } from "react";

import {
  BarChart3,
  TrendingUp,
  Recycle,
  Trash2,
  Download,
  Leaf,
  FileText,
  Activity,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
} from "recharts";

import "./ReportsAnalytics.css";


const API_URL = "http://https://wastewise-ai-backend-dm2u.onrender.com/api/predictions/analytics";

const COLORS = ["#22c55e", "#f59e0b", "#3b82f6"];


function ReportsAnalytics() {

  const [analytics, setAnalytics] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");


  // =====================================
  // FETCH REAL ANALYTICS
  // =====================================

  const fetchAnalytics = async () => {

    try {

      setLoading(true);
      setError("");

      const token = localStorage.getItem("access_token");

      if (!token) {
        throw new Error("Please login again to view analytics.");
      }

      const response = await fetch(API_URL, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to fetch analytics."
        );
      }

      setAnalytics(data);

    } catch (err) {

      console.error("Analytics Error:", err);

      setError(err.message);

    } finally {

      setLoading(false);

    }

  };


  useEffect(() => {

    fetchAnalytics();

  }, []);


  // =====================================
  // PREPARE CHART DATA
  // =====================================

  const priorityData = analytics
    ? [
        {
          name: "High",
          value: analytics.priority_summary.high,
        },
        {
          name: "Medium",
          value: analytics.priority_summary.medium,
        },
        {
          name: "Low",
          value: analytics.priority_summary.low,
        },
      ].filter((item) => item.value > 0)
    : [];


  const areaData = analytics?.area_wise_analytics || [];


  const recentData = analytics?.recent_predictions
    ? [...analytics.recent_predictions]
        .reverse()
        .map((item, index) => {

          const date = new Date(item.generated_at);

          return {
            prediction: `P${index + 1}`,
            area: item.area_name || "Unknown",
            waste: Number(item.predicted_waste_tpd || 0),
            date: date.toLocaleString(),
          };

        })
    : [];


  const totalAreas = areaData.filter(
    (area) => area.area_name !== "Manual Prediction"
  ).length;


  // =====================================
  // EXPORT REAL ANALYTICS CSV
  // =====================================

  const handleExportCSV = () => {

    if (!analytics) return;

    const headers = [
      "Area",
      "City",
      "Total Predictions",
      "Total Predicted Waste (TPD)",
      "Latest Priority",
    ];

    const rows = areaData.map((item) => [
      item.area_name,
      item.city,
      item.total_predictions,
      item.total_predicted_waste_tpd,
      item.latest_priority,
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) =>
        row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const link = document.createElement("a");

    const url = URL.createObjectURL(blob);

    link.href = url;

    link.download = "WasteWise_Real_Analytics.csv";

    link.click();

    URL.revokeObjectURL(url);

  };


  // =====================================
  // LOADING
  // =====================================

  if (loading) {

    return (
      <div className="reports-page">

        <h1>Reports & Analytics</h1>

        <div className="reports-demo-notice">
          <RefreshCw size={18} />
          Loading real analytics from MongoDB...
        </div>

      </div>
    );

  }


  // =====================================
  // ERROR
  // =====================================

  if (error) {

    return (
      <div className="reports-page">

        <h1>Reports & Analytics</h1>

        <div className="reports-demo-notice">
          <AlertCircle size={18} />

          {error}

          <button onClick={fetchAnalytics}>
            Retry
          </button>

        </div>

      </div>
    );

  }


  if (!analytics) return null;


  // =====================================
  // MAIN UI
  // =====================================

  return (

    <div className="reports-page">

      {/* HEADER */}

      <div className="reports-header">

        <div>

          <span className="reports-label">
            AI DATA INSIGHTS
          </span>

          <h1>Reports & Analytics</h1>

          <p>
            Monitor real-time waste prediction performance
            using Machine Learning and MongoDB.
          </p>

        </div>


        <div className="reports-header-actions">

          <button
            className="reports-period-select"
            onClick={fetchAnalytics}
          >
            <RefreshCw size={16} />
            Refresh
          </button>


          <button
            className="reports-export-btn"
            onClick={handleExportCSV}
          >
            <Download size={17} />
            Export CSV
          </button>

        </div>

      </div>


      {/* STATISTICS CARDS */}

      <div className="reports-stats">


        <div className="report-stat-card">

          <div className="report-stat-icon green">
            <Trash2 size={23} />
          </div>

          <div>

            <span>Total Predicted Waste</span>

            <h2>
              {analytics.total_predicted_waste_tpd}
              <small> TPD</small>
            </h2>

            <p>
              <TrendingUp size={14} />
              From saved predictions
            </p>

          </div>

        </div>



        <div className="report-stat-card">

          <div className="report-stat-icon blue">
            <Recycle size={23} />
          </div>

          <div>

            <span>Total Predictions</span>

            <h2>
              {analytics.total_predictions}
            </h2>

            <p>
              <Activity size={14} />
              MongoDB records
            </p>

          </div>

        </div>



        <div className="report-stat-card">

          <div className="report-stat-icon purple">
            <Leaf size={23} />
          </div>

          <div>

            <span>Average Predicted Waste</span>

            <h2>
              {analytics.average_predicted_waste_tpd}
              <small> TPD</small>
            </h2>

            <p>
              <TrendingUp size={14} />
              Average per prediction
            </p>

          </div>

        </div>



        <div className="report-stat-card">

          <div className="report-stat-icon orange">
            <Activity size={23} />
          </div>

          <div>

            <span>Registered Areas Predicted</span>

            <h2>
              {totalAreas.toString().padStart(2, "0")}
            </h2>

            <p>
              <Activity size={14} />
              Area-wise records
            </p>

          </div>

        </div>


      </div>



      {/* MAIN CHARTS */}

      <div className="reports-main-grid">


        {/* PRIORITY DISTRIBUTION */}

        <div className="report-chart-card">

          <div className="report-card-heading">

            <div>

              <h2>Collection Priority Distribution</h2>

              <p>
                High, medium and low priority predictions
              </p>

            </div>

            <BarChart3 size={22} />

          </div>


          <div className="report-pie-chart">

            {priorityData.length > 0 ? (

              <ResponsiveContainer width="100%" height={270}>

                <PieChart>

                  <Pie
                    data={priorityData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={4}
                  >

                    {priorityData.map((entry, index) => (

                      <Cell
                        key={entry.name}
                        fill={
                          entry.name === "High"
                            ? "#ef4444"
                            : entry.name === "Medium"
                            ? "#f59e0b"
                            : "#22c55e"
                        }
                      />

                    ))}

                  </Pie>


                  <Tooltip />

                  <Legend />

                </PieChart>

              </ResponsiveContainer>

            ) : (

              <p>No priority data available.</p>

            )}

          </div>

        </div>



        {/* HIGHEST WASTE AREA */}

        <div className="report-chart-card">

          <div className="report-card-heading">

            <div>

              <h2>Highest Waste Area</h2>

              <p>
                Area with highest cumulative saved predictions
              </p>

            </div>

            <TrendingUp size={22} />

          </div>


          <div className="report-pie-chart">

            {analytics.highest_waste_area ? (

              <div style={{
                padding: "30px 15px",
                textAlign: "center"
              }}>

                <h2 style={{
                  fontSize: "28px",
                  marginBottom: "10px"
                }}>

                  {analytics.highest_waste_area.area_name}

                </h2>


                <p>
                  {analytics.highest_waste_area.city}
                </p>


                <h1 style={{
                  fontSize: "38px",
                  margin: "20px 0",
                  color: "#22c55e"
                }}>

                  {analytics.highest_waste_area.total_predicted_waste_tpd}
                  <small style={{ fontSize: "16px" }}>
                    {" "}TPD
                  </small>

                </h1>


                <p>
                  {analytics.highest_waste_area.total_predictions}
                  {" "}saved predictions
                </p>


                <span className="reports-label">
                  {analytics.highest_waste_area.latest_priority}
                  {" "}PRIORITY
                </span>

              </div>

            ) : (

              <p>No area prediction available.</p>

            )}

          </div>

        </div>


      </div>



      {/* AREA-WISE ANALYSIS */}

      <div className="report-chart-card area-report-card">

        <div className="report-card-heading">

          <div>

            <h2>Area-wise Waste Analysis</h2>

            <p>
              Cumulative predicted waste from saved records (TPD)
            </p>

          </div>

          <Activity size={22} />

        </div>


        <div className="report-chart">

          {areaData.length > 0 ? (

            <ResponsiveContainer width="100%" height={280}>

              <BarChart
                data={areaData}
                layout="vertical"
              >

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#254333"
                />


                <XAxis
                  type="number"
                  stroke="#9aafa3"
                />


                <YAxis
                  type="category"
                  dataKey="area_name"
                  stroke="#9aafa3"
                  tick={{ fontSize: 12 }}
                  width={120}
                />


                <Tooltip
                  formatter={(value) => [
                    `${value} TPD`,
                    "Cumulative predictions"
                  ]}
                />


                <Bar
                  dataKey="total_predicted_waste_tpd"
                  name="Predicted Waste"
                  fill="#22c55e"
                  radius={[0, 6, 6, 0]}
                />

              </BarChart>

            </ResponsiveContainer>

          ) : (

            <p>No area data available.</p>

          )}

        </div>

      </div>



      {/* RECENT PREDICTION TREND */}

      <div className="report-chart-card sustainability-card">

        <div className="report-card-heading">

          <div>

            <h2>Recent Prediction Trend</h2>

            <p>
              Latest saved ML prediction records
            </p>

          </div>

          <TrendingUp size={22} />

        </div>


        <div className="report-chart">

          {recentData.length > 0 ? (

            <ResponsiveContainer width="100%" height={270}>

              <AreaChart data={recentData}>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#254333"
                />


                <XAxis
                  dataKey="prediction"
                  stroke="#9aafa3"
                />


                <YAxis
                  stroke="#9aafa3"
                />


                <Tooltip
                  formatter={(value) => [
                    `${value} TPD`,
                    "Predicted Waste"
                  ]}
                  labelFormatter={(label, payload) => {

                    const item = payload?.[0]?.payload;

                    return item
                      ? `${item.area} | ${item.date}`
                      : label;

                  }}
                />


                <Area
                  type="monotone"
                  dataKey="waste"
                  name="Predicted Waste"
                  stroke="#4ade80"
                  fill="#166534"
                  fillOpacity={0.35}
                />

              </AreaChart>

            </ResponsiveContainer>

          ) : (

            <p>No recent prediction records available.</p>

          )}

        </div>

      </div>



      {/* REPORT INFORMATION */}

      <div className="reports-bottom-card">

        <div className="reports-bottom-icon">

          <FileText size={25} />

        </div>


        <div>

          <h3>
            Waste Prediction Performance Report
          </h3>

          <p>
            Review ML predictions, collection priority,
            area-wise analysis and prediction history.
          </p>

        </div>


        <button onClick={handleExportCSV}>

          <Download size={16} />

          Download Report

        </button>

      </div>



      {/* LIVE DATA NOTICE */}

      <div className="reports-demo-notice">

        <Activity size={17} />

        Live Analytics: Data retrieved from FastAPI
        and MongoDB prediction records.

      </div>


      <div className="reports-demo-notice">

        <AlertCircle size={17} />

        Note: These values represent saved model predictions.
        They are not verified actual waste collection measurements.
        The recent chart shows prediction records, not a daily forecast.

      </div>


    </div>

  );

}


export default ReportsAnalytics;