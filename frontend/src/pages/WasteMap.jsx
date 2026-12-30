import React, { useState, useEffect } from "react";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  ZoomControl,
  Polyline
} from "react-leaflet";

import L from "leaflet";

import {
  MapPin,
  Search,
  Filter,
  Recycle,
  AlertTriangle,
  CheckCircle,
  Navigation,
  Route,
  RefreshCw
} from "lucide-react";

import "leaflet/dist/leaflet.css";
import "./WasteMap.css";

import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const API_URL = "http://https://wastewise-ai-backend-dm2u.onrender.com";

const defaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Existing demo information.
// Coordinates and bin counts will come from the backend.
const areaDetails = {
  Kothrud: {
    waste: 620,
    priority: "High",
    status: "Collection Required",
    complaints: 12
  },
  Baner: {
    waste: 480,
    priority: "Medium",
    status: "Scheduled",
    complaints: 6
  },
  Wakad: {
    waste: 710,
    priority: "High",
    status: "Collection Required",
    complaints: 15
  },
  Aundh: {
    waste: 320,
    priority: "Low",
    status: "Normal",
    complaints: 2
  },
  Hinjewadi: {
    waste: 550,
    priority: "Medium",
    status: "Scheduled",
    complaints: 8
  },
  Shivajinagar: {
    waste: 390,
    priority: "Low",
    status: "Normal",
    complaints: 3
  },
  Hadapsar: {
    waste: 680,
    priority: "High",
    status: "Collection Required",
    complaints: 11
  }
};

const priorityColors = {
  High: "#ef4444",
  Medium: "#f59e0b",
  Low: "#22c55e"
};

const createPriorityIcon = (priority, sequence = null) => {
  const color = priorityColors[priority] || "#22c55e";

  return L.divIcon({
    className: "waste-map-marker",

    html: `
      <div class="custom-map-pin" style="--marker-color:${color}">
        <span>${sequence ?? ""}</span>
      </div>
    `,

    iconSize: [30, 38],
    iconAnchor: [15, 35],
    popupAnchor: [0, -34]
  });
};

const createRouteIcon = (sequence) => {
  return L.divIcon({
    className: "route-map-marker",

    html: `
      <div style="
        width:32px;
        height:32px;
        background:#14532d;
        color:white;
        border:3px solid white;
        border-radius:50%;
        display:flex;
        align-items:center;
        justify-content:center;
        font-weight:bold;
        font-size:13px;
        box-shadow:0 2px 8px rgba(0,0,0,0.4);
      ">
        ${sequence}
      </div>
    `,

    iconSize: [32, 32],
    iconAnchor: [16, 16]
  });
};

export default function WasteMap() {

  const [locations, setLocations] = useState([]);

  const [priorityFilter, setPriorityFilter] = useState("All");

  const [search, setSearch] = useState("");

  const [selectedLocation, setSelectedLocation] = useState(null);

  const [loading, setLoading] = useState(true);

  const [routeLoading, setRouteLoading] = useState(false);

 const [optimizedRoute, setOptimizedRoute] = useState(() => {
  try {
    return JSON.parse(
      localStorage.getItem("wastewise_optimized_route") || "[]"
    );
  } catch {
    return [];
  }
});

 const [routeSummary, setRouteSummary] = useState(() => {
  try {
    return JSON.parse(
      localStorage.getItem("wastewise_route_summary") || "null"
    );
  } catch {
    return null;
  }
});

  const [error, setError] = useState("");

  // Fetch registered areas from MongoDB through the authenticated FastAPI endpoint.
  const fetchAreas = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("access_token");

      if (!token) {
        throw new Error("Please log in as Admin to load registered areas.");
      }

      const response = await fetch(`${API_URL}/api/areas/all`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to load registered areas.");
      }

      const formattedAreas = (data.areas || []).map((area, index) => {
        const details = areaDetails[area.name] || {};
        const latitude = Number(area.latitude);
        const longitude = Number(area.longitude);

        return {
          id: area.area_id || index + 1,
          area_id: area.area_id,
          name: area.name,
          position: [latitude, longitude],
          number_of_bins: Number(area.number_of_bins) || 0,
          waste: details.waste || 0,
          priority: details.priority || "Low",
          status: details.status || "Normal",
          complaints: details.complaints || 0
        };
      }).filter(area =>
        Number.isFinite(area.position[0]) &&
        Number.isFinite(area.position[1])
      );

      setLocations(formattedAreas);
      console.log("Registered areas loaded:", formattedAreas);
    } catch (err) {
      console.error("Area loading error:", err);
      setError(err.message || "Unable to load registered areas.");
      setLocations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAreas();
  }, []);

  // Generate optimized route using OR-Tools backend.
  const handleOptimizeRoute = async () => {

    try {

      setRouteLoading(true);
      setError("");

      const token = localStorage.getItem("access_token");

      if (!token) {
        throw new Error("Please log in as Admin or Staff to optimize the route.");
      }

      const response = await fetch(`${API_URL}/api/routes/optimize`, {

        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },

        body: JSON.stringify({
          start_latitude: 18.5204,
          start_longitude: 73.8567,
          return_to_start: true
        })

      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Route optimization failed.");
      }

      setOptimizedRoute(data.route || []);

      setRouteSummary({
        totalAreas: data.total_areas,
        distance: data.total_distance_km,
        time: data.estimated_time_minutes
      });

    } catch (err) {

      setError(err.message);

    } finally {

      setRouteLoading(false);

    }

  };

  const filteredLocations = locations.filter(location => {

    const matchesPriority =
      priorityFilter === "All" ||
      location.priority === priorityFilter;

    const matchesSearch =
      location.name.toLowerCase().includes(search.toLowerCase());

    return matchesPriority && matchesSearch;

  });

  const totalWaste = locations.reduce(
    (sum, item) => sum + item.waste,
    0
  );

  const highCount = locations.filter(
    item => item.priority === "High"
  ).length;

  const mediumCount = locations.filter(
    item => item.priority === "Medium"
  ).length;

  const lowCount = locations.filter(
    item => item.priority === "Low"
  ).length;

  // Starting location + optimized areas + return to starting location.
  const routeCoordinates = optimizedRoute.length > 0
    ? [
        [18.5204, 73.8567],
        ...optimizedRoute.map(area => [
          area.latitude,
          area.longitude
        ]),
        [18.5204, 73.8567]
      ]
    : [];

  return (

    <div className="waste-map-page">

      <header className="waste-map-header">

        <div>
          <span className="waste-map-eyebrow">
            WASTEWISE AI / LOCATION INTELLIGENCE
          </span>

          <h1>Waste Monitoring Map</h1>

          <p>
            Monitor area-wise waste records and collection priorities across Pune.
          </p>
        </div>

        <div className="map-live-badge">
          <span></span> LIVE AREA DATA
        </div>

      </header>

      {/* ERROR MESSAGE */}

      {error && (
        <div style={{
          padding: "12px",
          marginBottom: "15px",
          background: "#fee2e2",
          color: "#991b1b",
          borderRadius: "8px"
        }}>
          {error}
        </div>
      )}

      {/* STATISTICS */}

      <section className="map-stat-grid">

        <div className="map-stat-card">
          <div className="map-stat-icon">
            <MapPin />
          </div>

          <span>Monitored Areas</span>

          <h2>{locations.length}</h2>
        </div>

        <div className="map-stat-card">
          <div className="map-stat-icon green-map-icon">
            <Recycle />
          </div>

          <span>Predicted Waste</span>

          <h2>
            {totalWaste.toLocaleString()}
            <small> kg</small>
          </h2>
        </div>

        <div className="map-stat-card">
          <div className="map-stat-icon red-map-icon">
            <AlertTriangle />
          </div>

          <span>High Priority</span>

          <h2>{highCount}</h2>
        </div>

        <div className="map-stat-card">
          <div className="map-stat-icon blue-map-icon">
            <CheckCircle />
          </div>

          <span>Normal Priority</span>

          <h2>{lowCount}</h2>
        </div>

      </section>

      {/* ROUTE OPTIMIZATION */}

      <section style={{
        background: "#ffffff",
        padding: "20px",
        borderRadius: "12px",
        marginBottom: "20px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "15px"
      }}>

        <div>
          <h3 style={{ margin: "0 0 8px" }}>
            <Route
              size={19}
              style={{
                display: "inline",
                marginRight: "8px"
              }}
            />
            OR-Tools Route Optimization
          </h3>

          <p style={{ margin: 0, color: "#64748b" }}>
            Generate an optimized collection sequence for registered areas.
          </p>
        </div>

        <button
          onClick={handleOptimizeRoute}
          disabled={routeLoading || locations.length === 0}
          style={{
            background: "#166534",
            color: "white",
            border: "none",
            padding: "12px 20px",
            borderRadius: "8px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            opacity: routeLoading ? 0.6 : 1
          }}
        >

          {routeLoading
            ? "Optimizing..."
            : "Show Optimized Route"}

          <Navigation size={17} />

        </button>

      </section>

      {/* ROUTE SUMMARY */}

      {routeSummary && (

        <section style={{
          background: "#dcfce7",
          padding: "18px",
          borderRadius: "10px",
          marginBottom: "20px",
          display: "flex",
          justifyContent: "space-around",
          flexWrap: "wrap",
          gap: "15px"
        }}>

          <div>
            <strong>{routeSummary.totalAreas}</strong>
            <p>Collection Areas</p>
          </div>

          <div>
            <strong>{routeSummary.distance} km</strong>
            <p>Estimated Distance</p>
          </div>

          <div>
            <strong>{routeSummary.time} min</strong>
            <p>Estimated Time</p>
          </div>

          <div>
            <strong>OR-Tools</strong>
            <p>Guided Local Search</p>
          </div>

        </section>

      )}

      {/* MAP LAYOUT */}

      <section className="waste-map-layout">

        <aside className="map-sidebar">

          <div className="map-sidebar-heading">

            <div>
              <h3>Area Monitoring</h3>

              <p>
                {filteredLocations.length} areas displayed
              </p>
            </div>

            <Navigation size={19} />

          </div>

          <div className="map-search-box">

            <Search size={17} />

            <input
              type="text"
              placeholder="Search area..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

          </div>

          <div className="map-filter-section">

            <span>
              <Filter size={15} />
              Filter by priority
            </span>

            <div className="map-filter-buttons">

              {["All", "High", "Medium", "Low"].map(priority => (

                <button
                  key={priority}
                  className={
                    priorityFilter === priority ? "active" : ""
                  }
                  onClick={() => setPriorityFilter(priority)}
                >
                  {priority}
                </button>

              ))}

            </div>

          </div>

          <div className="map-area-list">

            {loading ? (

              <p>Loading registered areas...</p>

            ) : (

              filteredLocations.map(location => (

                <button
                  key={location.id}
                  className={`map-area-item ${
                    selectedLocation?.id === location.id
                      ? "selected"
                      : ""
                  }`}
                  onClick={() => setSelectedLocation(location)}
                >

                  <div
                    className="area-priority-dot"
                    style={{
                      background: priorityColors[location.priority]
                    }}
                  />

                  <div className="map-area-info">

                    <strong>{location.name}</strong>

                    <span>
                      {location.waste} kg predicted waste
                    </span>

                  </div>

                  <span className={`area-priority-label ${
                    location.priority.toLowerCase()
                  }`}>
                    {location.priority}
                  </span>

                </button>

              ))

            )}

          </div>

          <div className="map-legend">

            <h4>Priority Legend</h4>

            <p>
              <i className="legend-dot high-dot"></i>
              High Priority
            </p>

            <p>
              <i className="legend-dot medium-dot"></i>
              Medium Priority
            </p>

            <p>
              <i className="legend-dot low-dot"></i>
              Low Priority
            </p>

          </div>

        </aside>

        {/* MAP */}

        <div className="map-display">

          <MapContainer
            center={[18.5204, 73.8567]}
            zoom={12}
            scrollWheelZoom={true}
            zoomControl={false}
            className="leaflet-map"
          >

            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <ZoomControl position="bottomright" />

            {/* STARTING LOCATION */}

            <Marker
              position={[18.5204, 73.8567]}
              icon={defaultIcon}
            >
              <Popup>
                <strong>Waste Management Center</strong>
                <p>Starting and ending location</p>
              </Popup>
            </Marker>

            {/* OPTIMIZED ROUTE LINE */}

            {routeCoordinates.length > 0 && (

              <Polyline
                positions={routeCoordinates}
                pathOptions={{
                  color: "#15803d",
                  weight: 5,
                  opacity: 0.8,
                  dashArray: "10, 8"
                }}
              />

            )}

            {/* REGISTERED AREA MARKERS */}

            {filteredLocations.map(location => {

              const routeStop = optimizedRoute.find(
                item => item.area_id === location.area_id
              );

              return (

                <Marker
                  key={location.id}
                  position={location.position}
                  icon={
                    routeStop
                      ? createRouteIcon(routeStop.sequence)
                      : createPriorityIcon(location.priority)
                  }
                  eventHandlers={{
                    click: () => setSelectedLocation(location)
                  }}
                >

                  <Popup>

                    <div className="map-popup">

                      <h3>{location.name}</h3>

                      <p>
                        Predicted Waste:
                        <strong> {location.waste} kg</strong>
                      </p>

                      <p>
                        Priority:
                        <strong> {location.priority}</strong>
                      </p>

                      <p>Status: {location.status}</p>

                      <p>Waste Bins: {location.number_of_bins}</p>

                      <p>Complaints: {location.complaints}</p>

                      {routeStop && (
                        <p>
                          <strong>
                            Collection Stop: {routeStop.sequence}
                          </strong>
                        </p>
                      )}

                    </div>

                  </Popup>

                </Marker>

              );

            })}

          </MapContainer>

          <div className="map-overlay-label">
            <MapPin size={15} />
            Pune, Maharashtra
          </div>

        </div>

      </section>

      {/* OPTIMIZED ROUTE ORDER */}

      {optimizedRoute.length > 0 && (

        <section style={{
          background: "#ffffff",
          padding: "20px",
          borderRadius: "12px",
          marginTop: "20px"
        }}>

          <h3>Optimized Collection Sequence</h3>

          {optimizedRoute.map(area => (

            <div
              key={area.area_id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "15px",
                padding: "12px",
                borderBottom: "1px solid #e2e8f0"
              }}
            >

              <div style={{
                background: "#166534",
                color: "white",
                borderRadius: "50%",
                width: "32px",
                height: "32px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: "bold"
              }}>
                {area.sequence}
              </div>

              <div>
                <strong>{area.area}</strong>

                <p style={{
                  margin: "4px 0",
                  color: "#64748b"
                }}>
                  {area.number_of_bins} Waste Bins
                </p>
              </div>

            </div>

          ))}

        </section>

      )}

      {/* SELECTED AREA DETAILS */}

      {selectedLocation && (

        <section className="selected-area-details">

          <div>
            <span>SELECTED AREA</span>

            <h3>{selectedLocation.name}, Pune</h3>

            <p>Software-managed waste monitoring record</p>
          </div>

          <div className="selected-detail">
            <span>Predicted Waste</span>
            <strong>{selectedLocation.waste} kg</strong>
          </div>

          <div className="selected-detail">
            <span>Waste Bins</span>
            <strong>{selectedLocation.number_of_bins}</strong>
          </div>

          <div className="selected-detail">
            <span>Priority</span>

            <strong style={{
              color: priorityColors[selectedLocation.priority]
            }}>
              {selectedLocation.priority}
            </strong>
          </div>

          <button onClick={() => setSelectedLocation(null)}>
            Close
          </button>

        </section>

      )}

      <footer className="waste-map-footer">

        <span>WasteWise AI · Geographic Monitoring</span>

        <span>
          Medium priority areas: {mediumCount}
        </span>

      </footer>

    </div>

  );

}