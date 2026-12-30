import React, { useState, useEffect, useCallback } from "react";

import {
  Search,
  Filter,
  Eye,
  MapPin,
  Calendar,
  AlertCircle,
  CheckCircle,
  Clock,
  MessageSquare,
  Download,
  RefreshCw,
  Brain,
  Sparkles
} from "lucide-react";

import "./ComplaintManagement.css";

const API_URL = "http://https://wastewise-ai-backend-dm2u.onrender.com";

export default function ComplaintManagement() {
  const [complaints, setComplaints] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("access_token");

  // FETCH COMPLAINTS
  const fetchComplaints = useCallback(async () => {
    if (!token) {
      setError("Please login first.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/complaints/all`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Failed to fetch complaints."
        );
      }

      setComplaints(
        (data.complaints || []).map(item => ({
          ...item,
          id: item.complaint_id,
          citizen: item.user_name,
          date: item.created_at
            ? new Date(item.created_at).toLocaleString()
            : "N/A",
          priority: item.urgency || "Not analyzed",
          ai_category: item.ai_category || "Not analyzed",
          sentiment: item.sentiment || "Not analyzed",
          keywords: item.keywords || [],
          ai_summary: item.ai_summary || ""
        }))
      );

    } catch (err) {
      setError(
        typeof err.message === "string"
          ? err.message
          : "Failed to fetch complaints."
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  // UPDATE STATUS
  const updateStatus = async (id, newStatus) => {
    if (!token) {
      setError("Please login first.");
      return;
    }

    try {
      setUpdatingId(id);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/api/complaints/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            status: newStatus
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to update complaint status."
        );
      }

      setComplaints(prev =>
        prev.map(item =>
          item.id === id
            ? { ...item, status: newStatus }
            : item
        )
      );

      setSelected(prev =>
        prev && prev.id === id
          ? { ...prev, status: newStatus }
          : prev
      );

      setSuccess("Complaint status updated successfully!");

    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  // SEARCH AND FILTER
  const filteredComplaints = complaints.filter(item => {
    const text = `
      ${item.id}
      ${item.citizen}
      ${item.user_email}
      ${item.category}
      ${item.ai_category}
      ${item.location}
      ${item.sentiment}
      ${item.keywords.join(" ")}
    `.toLowerCase();

    return (
      text.includes(search.toLowerCase()) &&
      (
        statusFilter === "All" ||
        item.status === statusFilter
      ) &&
      (
        priorityFilter === "All" ||
        item.priority === priorityFilter
      )
    );
  });

  // DASHBOARD COUNTS
  const counts = {
    total: complaints.length,
    pending: complaints.filter(
      c => c.status === "Pending"
    ).length,
    progress: complaints.filter(
      c => c.status === "In Progress"
    ).length,
    resolved: complaints.filter(
      c => c.status === "Resolved"
    ).length,
    high: complaints.filter(
      c => c.priority === "High"
    ).length
  };

  // CSV EXPORT
  const exportCSV = () => {
    const headers = [
      "Complaint ID",
      "Citizen",
      "Email",
      "Category",
      "AI Category",
      "Sentiment",
      "Urgency",
      "Keywords",
      "AI Summary",
      "Location",
      "Date",
      "Status"
    ];

    const rows = filteredComplaints.map(c => [
      c.id,
      c.citizen,
      c.user_email,
      c.category,
      c.ai_category,
      c.sentiment,
      c.priority,
      c.keywords.join("; "),
      c.ai_summary,
      c.location,
      c.date,
      c.status
    ]);

    const csv = [headers, ...rows]
      .map(row =>
        row.map(value =>
          `"${String(value ?? "").replace(/"/g, '""')}"`
        ).join(",")
      )
      .join("\n");

    const blob = new Blob(
      ["\uFEFF" + csv],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "wastewise-ai-complaints.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // RESET FILTERS
  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setPriorityFilter("All");
  };

  // URGENCY BADGE
  const urgencyClass = value =>
    `ai-badge urgency-${String(value || "not-analyzed")
      .toLowerCase()}`;

  // SENTIMENT BADGE
  const sentimentClass = value =>
    `ai-badge sentiment-${String(value || "not-analyzed")
      .toLowerCase()}`;

  return (
    <div className="complaint-page">

      {/* HEADER */}
      <header className="complaint-header">
        <div>
          <span className="complaint-label">
            WASTEWISE AI / ADMIN
          </span>

          <h1>Complaint Management</h1>

          <p>
            Review, monitor and manage citizen waste complaints
            using AI-powered analysis.
          </p>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <button
            className="reset-filter"
            onClick={fetchComplaints}
            title="Refresh complaints"
          >
            <RefreshCw size={17} />
          </button>

          <button
            className="export-btn"
            onClick={exportCSV}
            disabled={filteredComplaints.length === 0}
          >
            <Download size={17} />
            Export CSV
          </button>
        </div>
      </header>

      {/* MESSAGES */}
      {error && (
        <div className="complaint-error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {success && (
        <div className="complaint-success">
          <CheckCircle size={18} />
          {success}
        </div>
      )}

      {/* STATISTICS */}
      <section className="complaint-stats">
        <div className="complaint-stat">
          <MessageSquare />
          <span>Total Complaints</span>
          <strong>{counts.total}</strong>
        </div>

        <div className="complaint-stat pending-stat">
          <AlertCircle />
          <span>Pending</span>
          <strong>{counts.pending}</strong>
        </div>

        <div className="complaint-stat progress-stat">
          <Clock />
          <span>In Progress</span>
          <strong>{counts.progress}</strong>
        </div>

        <div className="complaint-stat resolved-stat">
          <CheckCircle />
          <span>Resolved</span>
          <strong>{counts.resolved}</strong>
        </div>

        <div className="complaint-stat">
          <Brain />
          <span>High Urgency</span>
          <strong>{counts.high}</strong>
        </div>
      </section>

      {/* CONTENT */}
      <section className="complaint-content">

        {/* TOOLBAR */}
        <div className="complaint-toolbar">
          <div className="complaint-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search ID, citizen, category or area..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="complaint-filter">
            <Filter size={17} />

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>

          <div className="complaint-filter">
            <select
              value={priorityFilter}
              onChange={e => setPriorityFilter(e.target.value)}
            >
              <option value="All">All Urgency</option>
              <option value="High">High Urgency</option>
              <option value="Medium">Medium Urgency</option>
              <option value="Low">Low Urgency</option>
              <option value="Not analyzed">Not Analyzed</option>
            </select>
          </div>

          <button
            className="reset-filter"
            onClick={resetFilters}
            title="Reset filters"
          >
            <RefreshCw size={17} />
          </button>
        </div>

        {/* TABLE */}
        <div className="complaint-table-wrap">
          <table className="complaint-table">
            <thead>
              <tr>
                <th>Complaint ID</th>
                <th>Citizen</th>
                <th>Category</th>
                <th>AI Category</th>
                <th>Location</th>
                <th>Urgency</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="no-complaints">
                    Loading complaints...
                  </td>
                </tr>
              ) : filteredComplaints.length > 0 ? (
                filteredComplaints.map(item => (
                  <tr key={item.id}>
                    <td className="complaint-id">
                      {item.id}
                    </td>

                    <td>{item.citizen}</td>

                    <td>{item.category}</td>

                    <td>
                      <span className="ai-category-badge">
                        {item.ai_category}
                      </span>
                    </td>

                    <td>
                      <MapPin size={13} />
                      {" "}{item.location}
                    </td>

                    <td>
                      <span className={urgencyClass(item.priority)}>
                        {item.priority}
                      </span>
                    </td>

                    <td>
                      <select
                        className={`status-select ${item.status.toLowerCase().replace(" ", "-")}`}
                        value={item.status}
                        disabled={updatingId === item.id}
                        onChange={e =>
                          updateStatus(item.id, e.target.value)
                        }
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </td>

                    <td>
                      <button
                        className="view-complaint"
                        onClick={() => setSelected(item)}
                      >
                        <Eye size={16} />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="no-complaints">
                    No complaints found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="complaint-footer">
          Showing {filteredComplaints.length} of {complaints.length} complaints
        </div>
      </section>

      {/* DETAILS MODAL */}
      {selected && (
        <div
          className="complaint-modal-overlay"
          onClick={() => setSelected(null)}
        >
          <div
            className="complaint-modal"
            onClick={e => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setSelected(null)}
            >
              ×
            </button>

            <span className="complaint-label">
              COMPLAINT DETAILS
            </span>

            <h2>{selected.id}</h2>

            <p><strong>Citizen:</strong> {selected.citizen}</p>
            <p><strong>Email:</strong> {selected.user_email}</p>
            <p><strong>Category:</strong> {selected.category}</p>
            <p><strong>Location:</strong> {selected.location}</p>
            <p><strong>Date:</strong> {selected.date}</p>
            <p><strong>Status:</strong> {selected.status}</p>

            <div className="complaint-description">
              <strong>Description</strong>
              <p>{selected.description}</p>
            </div>

            {/* AI ANALYSIS */}
            <div className="ai-analysis-panel">
              <h3>
                <Sparkles size={19} />
                AI Complaint Analysis
              </h3>

              <div className="ai-detail-row">
                <strong>Predicted Category</strong>
                <span className="ai-category-badge">
                  {selected.ai_category}
                </span>
              </div>

              <div className="ai-detail-row">
                <strong>Sentiment</strong>
                <span className={sentimentClass(selected.sentiment)}>
                  {selected.sentiment}
                </span>
              </div>

              <div className="ai-detail-row">
                <strong>Urgency</strong>
                <span className={urgencyClass(selected.priority)}>
                  {selected.priority}
                </span>
              </div>

              <div className="ai-detail-row">
                <strong>Keywords</strong>
                <div className="ai-keywords">
                  {selected.keywords.length > 0
                    ? selected.keywords.map((word, index) => (
                        <span key={index}>{word}</span>
                      ))
                    : "No keywords available"}
                </div>
              </div>

              <div className="ai-summary">
                <strong>AI Summary</strong>
                <p>
                  {selected.ai_summary || "No AI summary available."}
                </p>
              </div>
            </div>

            <button
              className="export-btn"
              onClick={() => setSelected(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}