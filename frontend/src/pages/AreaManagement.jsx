import React, { useState, useEffect, useCallback } from "react";
import {
  MapPin,
  Plus,
  Search,
  Edit,
  Trash2,
  RefreshCw,
  X,
  MapPinned,
  Building2,
  AlertCircle,
  Trash
} from "lucide-react";

import "./AreaManagement.css";

const API_URL = "http://https://wastewise-ai-backend-dm2u.onrender.com";

const emptyForm = {
  name: "",
  city: "",
  pincode: "",
  latitude: "",
  longitude: "",
  number_of_bins: "0"
};

export default function AreaManagement() {
  const [areas, setAreas] = useState([]);
  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingArea, setEditingArea] = useState(null);

  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("access_token");

  // FETCH ALL AREAS
  const fetchAreas = useCallback(async () => {
    if (!token) {
      setError("Please login first.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/areas/all`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to fetch areas.");
      }

      setAreas(data.areas || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchAreas();
  }, [fetchAreas]);

  // FORM INPUT HANDLER
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // OPEN ADD MODAL
  const openAddModal = () => {
    setEditingArea(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // OPEN EDIT MODAL
  const openEditModal = (area) => {
    setEditingArea(area);

    setForm({
      name: area.name,
      city: area.city,
      pincode: area.pincode,
      latitude: String(area.latitude),
      longitude: String(area.longitude),
      number_of_bins: String(area.number_of_bins ?? 0)
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // SAVE AREA
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      setError("Please login first.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        name: form.name.trim(),
        city: form.city.trim(),
        pincode: form.pincode.trim(),
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        number_of_bins: Number(form.number_of_bins)
      };

      if (
        !Number.isInteger(payload.number_of_bins) ||
        payload.number_of_bins < 0
      ) {
        throw new Error("Enter a valid number of street bins.");
      }

      const isEditing = Boolean(editingArea);

      const url = isEditing
        ? `${API_URL}/api/areas/${editingArea.area_id}`
        : `${API_URL}/api/areas/create`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to save area.");
      }

      setShowModal(false);
      setForm(emptyForm);
      setEditingArea(null);

      setSuccess(
        isEditing
          ? "Area updated successfully!"
          : "New area added successfully!"
      );

      await fetchAreas();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // DELETE AREA
  const deleteArea = async (area) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${area.name}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/api/areas/${area.area_id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to delete area.");
      }

      setSuccess("Area deleted successfully!");
      await fetchAreas();
    } catch (err) {
      setError(err.message);
    }
  };

  // SEARCH
  const filteredAreas = areas.filter((area) => {
    const text =
      `${area.name} ${area.city} ${area.pincode}`.toLowerCase();

    return text.includes(search.toLowerCase());
  });

  // TOTAL BINS
  const totalBins = areas.reduce(
    (total, area) => total + Number(area.number_of_bins || 0),
    0
  );

  return (
    <div className="area-page">

      {/* HEADER */}
      <header className="area-header">
        <div>
          <span className="area-label">WASTEWISE AI / ADMIN</span>
          <h1>Area Management</h1>
          <p>Manage waste collection areas and their geographical details.</p>
        </div>

        <div className="area-header-actions">
          <button
            className="area-refresh-btn"
            onClick={fetchAreas}
            title="Refresh Areas"
          >
            <RefreshCw size={17} />
          </button>

          <button className="area-add-btn" onClick={openAddModal}>
            <Plus size={18} />
            Add New Area
          </button>
        </div>
      </header>

      {/* MESSAGES */}
      {error && (
        <div className="area-alert area-error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {success && (
        <div className="area-alert area-success">
          {success}
        </div>
      )}

      {/* STATISTICS */}
      <section className="area-stats">

        <div className="area-stat-card">
          <div className="area-stat-icon">
            <MapPinned />
          </div>
          <div>
            <span>Total Areas</span>
            <h2>{areas.length}</h2>
          </div>
        </div>

        <div className="area-stat-card">
          <div className="area-stat-icon">
            <Building2 />
          </div>
          <div>
            <span>Cities Covered</span>
            <h2>
              {new Set(areas.map((a) => a.city.toLowerCase())).size}
            </h2>
          </div>
        </div>

        <div className="area-stat-card">
          <div className="area-stat-icon">
            <MapPin />
          </div>
          <div>
            <span>Mapped Areas</span>
            <h2>
              {areas.filter(
                (a) => a.latitude !== null && a.longitude !== null
              ).length}
            </h2>
          </div>
        </div>

        <div className="area-stat-card">
          <div className="area-stat-icon">
            <Trash />
          </div>
          <div>
            <span>Total Street Bins</span>
            <h2>{totalBins.toLocaleString("en-IN")}</h2>
          </div>
        </div>

      </section>

      {/* AREA CONTENT */}
      <section className="area-content">

        <div className="area-toolbar">
          <div className="area-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search area, city or pincode..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* TABLE */}
        <div className="area-table-wrapper">
          <table className="area-table">

            <thead>
              <tr>
                <th>Area ID</th>
                <th>Area Name</th>
                <th>City</th>
                <th>Pincode</th>
                <th>Street Bins</th>
                <th>Latitude</th>
                <th>Longitude</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="area-empty">
                    Loading areas...
                  </td>
                </tr>
              ) : filteredAreas.length > 0 ? (
                filteredAreas.map((area) => (
                  <tr key={area.area_id}>
                    <td className="area-id">{area.area_id}</td>

                    <td>
                      <MapPin size={14} />
                      {" "}{area.name}
                    </td>

                    <td>{area.city}</td>
                    <td>{area.pincode}</td>

                    <td>
                      <strong>
                        {Number(area.number_of_bins || 0).toLocaleString("en-IN")}
                      </strong>
                    </td>

                    <td>{area.latitude}</td>
                    <td>{area.longitude}</td>

                    <td>
                      <div className="area-actions">
                        <button
                          className="area-edit-btn"
                          onClick={() => openEditModal(area)}
                          title="Edit Area"
                        >
                          <Edit size={16} />
                        </button>

                        <button
                          className="area-delete-btn"
                          onClick={() => deleteArea(area)}
                          title="Delete Area"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="area-empty">
                    No areas found. Add your first area!
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>

        <div className="area-footer">
          Showing {filteredAreas.length} of {areas.length} areas
        </div>

      </section>

      {/* ADD / EDIT MODAL */}
      {showModal && (
        <div
          className="area-modal-overlay"
          onClick={() => setShowModal(false)}
        >
          <div
            className="area-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="area-modal-header">
              <div>
                <span className="area-label">AREA MANAGEMENT</span>
                <h2>
                  {editingArea ? "Edit Area" : "Add New Area"}
                </h2>
              </div>

              <button
                className="area-close-btn"
                onClick={() => setShowModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="area-form-group">
                <label>Area Name</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Kothrud"
                  required
                  minLength="2"
                  maxLength="100"
                />
              </div>

              <div className="area-form-group">
                <label>City</label>
                <input
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="e.g. Pune"
                  required
                />
              </div>

              <div className="area-form-group">
                <label>Pincode</label>
                <input
                  name="pincode"
                  value={form.pincode}
                  onChange={handleChange}
                  placeholder="e.g. 411038"
                  required
                  minLength="6"
                  maxLength="10"
                />
              </div>

              <div className="area-form-group">
                <label>Number of Street Bins</label>
                <input
                  type="number"
                  name="number_of_bins"
                  value={form.number_of_bins}
                  onChange={handleChange}
                  placeholder="e.g. 170"
                  min="0"
                  step="1"
                  required
                />
              </div>

              <div className="area-form-row">

                <div className="area-form-group">
                  <label>Latitude</label>
                  <input
                    type="number"
                    name="latitude"
                    value={form.latitude}
                    onChange={handleChange}
                    placeholder="18.5074"
                    step="any"
                    min="-90"
                    max="90"
                    required
                  />
                </div>

                <div className="area-form-group">
                  <label>Longitude</label>
                  <input
                    type="number"
                    name="longitude"
                    value={form.longitude}
                    onChange={handleChange}
                    placeholder="73.8077"
                    step="any"
                    min="-180"
                    max="180"
                    required
                  />
                </div>

              </div>

              <div className="area-form-actions">

                <button
                  type="button"
                  className="area-cancel-btn"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="area-add-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingArea
                    ? "Update Area"
                    : "Add Area"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}