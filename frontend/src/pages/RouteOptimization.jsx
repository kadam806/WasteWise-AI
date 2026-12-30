import React, { useState } from "react";
import {
  MapPin,
  Truck,
  Navigation,
  Clock,
  Route,
  Play,
  RotateCcw,
  CheckCircle,
  Fuel,
  AlertCircle,
} from "lucide-react";

import "./RouteOptimization.css";

function RouteOptimization() {
  const [routes, setRoutes] = useState([]);
  const [vehicle, setVehicle] = useState("MH12 AB 1234");
  const [optimized, setOptimized] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [stats, setStats] = useState({
    distance: 0,
    time: 0,
    areas: 0,
  });

  // ACTUAL OR-TOOLS ROUTE OPTIMIZATION
  const optimizeRoute = async () => {
    setLoading(true);
    setError("");
    setOptimized(false);

    try {
      const token = localStorage.getItem("access_token");

      if (!token) {
        throw new Error("Please login again. Access token not found.");
      }

      const response = await fetch(
        "http://https://wastewise-ai-backend-dm2u.onrender.com/api/routes/optimize",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            start_latitude: 18.5204,
            start_longitude: 73.8567,
            return_to_start: true,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to optimize route."
        );
      }

     const routeData = data.route || [];

const summaryData = {
  totalAreas: data.total_areas || 0,
  distance: data.total_distance_km || 0,
  time: data.estimated_time_minutes || 0,
};

setRoutes(routeData);

setStats({
  distance: summaryData.distance,
  time: summaryData.time,
  areas: summaryData.totalAreas,
});

// Share optimized route with WasteMap
localStorage.setItem(
  "wastewise_optimized_route",
  JSON.stringify(routeData)
);

localStorage.setItem(
  "wastewise_route_summary",
  JSON.stringify(summaryData)
);

setOptimized(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // RESET ROUTE

  const resetRoute = () => {
    setRoutes([]);
    setOptimized(false);
    setError("");

    setStats({
      distance: 0,
      time: 0,
      areas: 0,
    });
    
localStorage.removeItem("wastewise_optimized_route");
localStorage.removeItem("wastewise_route_summary");
  };

  return (
    <div className="route-page">

      {/* HEADER */}
      <div className="route-header">
        <div>
          <span className="route-label">SMART LOGISTICS</span>

          <h1>Route Optimization</h1>

          <p>
            Plan efficient waste collection routes using Google OR-Tools.
          </p>
        </div>

        <div className="route-header-icon">
          <Navigation size={30} />
        </div>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="route-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* STATISTICS */}
      <div className="route-stats">

        <div className="route-stat-card">
          <div className="route-stat-icon">
            <MapPin />
          </div>

          <div>
            <h3>{stats.areas}</h3>
            <p>Collection Areas</p>
          </div>
        </div>

        <div className="route-stat-card">
          <div className="route-stat-icon">
            <Truck />
          </div>

          <div>
            <h3>01</h3>
            <p>Assigned Vehicle</p>
          </div>
        </div>

        <div className="route-stat-card">
          <div className="route-stat-icon">
            <Clock />
          </div>

          <div>
            <h3>{stats.time} min</h3>
            <p>Estimated Time</p>
          </div>
        </div>

        <div className="route-stat-card">
          <div className="route-stat-icon">
            <Fuel />
          </div>

          <div>
            <h3>{stats.distance} km</h3>
            <p>Estimated Distance</p>
          </div>
        </div>

      </div>

      {/* MAIN CONTENT */}
      <div className="route-content">

        {/* ROUTE CONFIGURATION */}
        <div className="route-control-card">

          <div className="route-section-heading">
            <div>
              <h2>Route Configuration</h2>
              <p>Configure your collection vehicle.</p>
            </div>

            <Truck size={23} />
          </div>

          <label>Select Vehicle</label>

          <select
            value={vehicle}
            onChange={(e) => setVehicle(e.target.value)}
          >
            <option value="MH12 AB 1234">MH12 AB 1234</option>
            <option value="MH12 CD 5678">MH12 CD 5678</option>
            <option value="MH12 EF 9012">MH12 EF 9012</option>
          </select>

          <div className="route-info-box">
            <span>Starting Location</span>

            <strong>
              <MapPin size={16} />
              Waste Management Center, Pune
            </strong>
          </div>

          <div className="route-info-box">
            <span>Optimization Algorithm</span>

            <strong>
              <Navigation size={16} />
              OR-Tools Guided Local Search
            </strong>
          </div>

          <button
            className="optimize-btn"
            onClick={optimizeRoute}
            disabled={loading}
          >
            {loading ? (
              <>
                <RotateCcw size={18} className="spin" />
                Optimizing Route...
              </>
            ) : (
              <>
                <Play size={18} />
                Optimize Route
              </>
            )}
          </button>

          <button
            className="reset-route-btn"
            onClick={resetRoute}
            disabled={loading}
          >
            <RotateCcw size={17} />
            Reset Route
          </button>

          {optimized && (
            <div className="route-success">
              <CheckCircle size={18} />
              Route optimized successfully using OR-Tools!
            </div>
          )}

        </div>

        {/* COLLECTION ROUTE */}
        <div className="route-list-card">

          <div className="route-section-heading">
            <div>
              <h2>Collection Route</h2>
              <p>OR-Tools optimized area-wise collection sequence.</p>
            </div>

            <Route size={23} />
          </div>

          {!optimized && (
            <div className="route-empty">
              <Route size={40} />

              <h3>No Optimized Route Yet</h3>

              <p>
                Click Optimize Route to generate the best collection
                sequence from your registered areas.
              </p>
            </div>
          )}

          {optimized && routes.length === 0 && (
            <div className="route-empty">
              <MapPin size={40} />

              <h3>No Collection Areas Found</h3>

              <p>
                Please register areas with valid coordinates first.
              </p>
            </div>
          )}

          {optimized && routes.length > 0 && (
            <div className="route-timeline">

              {routes.map((item, index) => (
                <div
                  className="route-item"
                  key={item.area_id || index}
                >

                  <div className="route-number">
                    {item.sequence}
                  </div>

                  <div className="route-item-details">
                    <h3>{item.area}</h3>

                    <p>
                      <MapPin size={14} />
                      {item.latitude}, {item.longitude}
                    </p>

                    <p>
                      {item.number_of_bins} Waste Bins
                    </p>
                  </div>

                  <span className="priority-badge">
                    Stop {item.sequence}
                  </span>

                </div>
              ))}

            </div>
          )}

          {optimized && routes.length > 0 && (
            <div className="route-footer">
              <span>Total Collection Areas</span>
              <strong>{stats.areas}</strong>
            </div>
          )}

        </div>

      </div>

      {/* ROUTE SUMMARY */}
      {optimized && (
        <div className="route-summary-card">

          <div>
            <h3>Route Summary</h3>
            <p>Optimization completed successfully.</p>
          </div>

          <div className="summary-item">
            <Navigation size={20} />
            <span>{stats.distance} km</span>
          </div>

          <div className="summary-item">
            <Clock size={20} />
            <span>{stats.time} minutes</span>
          </div>

          <div className="summary-item">
            <Fuel size={20} />
            <span>{stats.areas} areas</span>
          </div>

        </div>
      )}

      {/* INFORMATION NOTE */}
      <div className="route-note">
        <strong>Note:</strong> Routes are optimized using Google OR-Tools
        Guided Local Search. Distance is calculated using geographical
        coordinates, not actual road distances. Estimated time assumes
        an average speed of 20 km/h.
      </div>

    </div>
  );
}

export default RouteOptimization;