import React, { useState, useEffect } from "react";

import {
  BrainCircuit,
  TrendingUp,
  Recycle,
  AlertTriangle,
  MapPin,
  RefreshCw,
  Download,
  CheckCircle,
  Activity,
  History,
  Clock,
  Building2,
  BarChart3,
  Trophy,
  Layers,
  Play,
  ArrowUpDown
} from "lucide-react";

import "./WastePrediction.css";

const API_URL = "http://https://wastewise-ai-backend-dm2u.onrender.com";

export default function WastePrediction() {

  const [areas, setAreas] = useState([]);
  const [selectedArea, setSelectedArea] = useState("");

  const [prediction, setPrediction] = useState(null);
  const [bulkResults, setBulkResults] = useState(null);

  const [predictionHistory, setPredictionHistory] = useState([]);

  const [loading, setLoading] = useState(false);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [areasLoading, setAreasLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [error, setError] = useState("");
  const [historyError, setHistoryError] = useState("");

  const [lastUpdated, setLastUpdated] = useState("Not generated yet");


  // =====================================
  // AUTH TOKEN
  // =====================================

  const getToken = () => {
    return localStorage.getItem("access_token");
  };


  // =====================================
  // FETCH AREAS
  // =====================================

  const fetchAreas = async () => {

    const token = getToken();

    if (!token) {
      setError("Please login as Admin or Staff.");
      return;
    }

    setAreasLoading(true);
    setError("");

    try {

      const response = await fetch(
        `${API_URL}/api/areas/all`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || "Unable to fetch areas.");
      }

      const areaList = result.areas || [];

      setAreas(areaList);

      if (areaList.length > 0) {

        setSelectedArea(previous => {

          const exists = areaList.some(
            area => area.area_id === previous
          );

          return exists ? previous : areaList[0].area_id;

        });

      } else {

        setSelectedArea("");

      }

    } catch (err) {

      setError(err.message);

    } finally {

      setAreasLoading(false);

    }

  };


  // =====================================
  // FETCH PREDICTION HISTORY
  // =====================================

  const fetchPredictionHistory = async () => {

    const token = getToken();

    if (!token) {
      setHistoryError("Please login as Admin or Staff.");
      return;
    }

    setHistoryLoading(true);
    setHistoryError("");

    try {

      const response = await fetch(
        `${API_URL}/api/predictions/history`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail || "Unable to fetch prediction history."
        );
      }

      setPredictionHistory(result.predictions || []);

    } catch (err) {

      setHistoryError(err.message);

    } finally {

      setHistoryLoading(false);

    }

  };


  // =====================================
  // GENERATE SINGLE AREA PREDICTION
  // =====================================

  const generatePrediction = async (e) => {

    if (e) e.preventDefault();

    setError("");
    setPrediction(null);

    if (!selectedArea) {
      setError("Please select an area first.");
      return;
    }

    const token = getToken();

    if (!token) {
      setError("Authentication required. Please login again.");
      return;
    }

    setLoading(true);

    try {

      const response = await fetch(
        `${API_URL}/api/predictions/predict-area`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            area_id: selectedArea
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail || "Unable to generate area prediction."
        );
      }

      if (!result.success || !result.data) {
        throw new Error("Invalid prediction response.");
      }

      setPrediction(result.data);

      setLastUpdated(
        result.data.generated_at
          ? new Date(result.data.generated_at).toLocaleString()
          : new Date().toLocaleString()
      );

      await fetchPredictionHistory();

    } catch (err) {

      setError(err.message || "Something went wrong.");

    } finally {

      setLoading(false);

    }

  };


  // =====================================
  // GENERATE BULK PREDICTIONS
  // =====================================

  const generateBulkPredictions = async () => {

    const token = getToken();

    setError("");
    setBulkResults(null);

    if (!token) {
      setError("Authentication required. Please login again.");
      return;
    }

    if (areas.length === 0) {
      setError("No registered areas available.");
      return;
    }

    setBulkLoading(true);

    try {

      const response = await fetch(
        `${API_URL}/api/predictions/predict-all`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail || "Unable to generate bulk predictions."
        );
      }

      if (!result.success) {
        throw new Error("Bulk prediction failed.");
      }

      setBulkResults(result);

      setLastUpdated(new Date().toLocaleString());

      // Update history after bulk generation
      await fetchPredictionHistory();

    } catch (err) {

      setError(err.message || "Bulk prediction failed.");

    } finally {

      setBulkLoading(false);

    }

  };


  // =====================================
  // INITIAL LOAD
  // =====================================

  useEffect(() => {

    fetchAreas();
    fetchPredictionHistory();

  }, []);


  // =====================================
  // REFRESH
  // =====================================

  const refreshPrediction = () => {

    fetchAreas();
    fetchPredictionHistory();

  };


  // =====================================
  // EXPORT CSV HELPER
  // =====================================

  const downloadCSV = (rows, filename) => {

    const csv = rows.map(row =>
      row.map(value =>
        `"${String(value ?? "").replace(/"/g, '""')}"`
      ).join(",")
    ).join("\n");

    const blob = new Blob(
      [csv],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

  };


  // =====================================
  // EXPORT CURRENT PREDICTION
  // =====================================

  const exportCSV = () => {

    if (!prediction) {
      setError("Generate a prediction before exporting.");
      return;
    }

    const rows = [
      ["Parameter", "Value"],
      ["Area Name", prediction.area_name],
      ["City", prediction.city],
      ["Number of Bins", prediction.number_of_bins],
      ["Predicted Waste (TPD)", prediction.predicted_waste_tpd],
      ["Collection Priority", prediction.collection_priority],
      ["Prediction ID", prediction.prediction_id],
      ["Generated At", lastUpdated]
    ];

    downloadCSV(rows, "wastewise-area-prediction.csv");

  };


  // =====================================
  // EXPORT BULK PREDICTION
  // =====================================

  const exportBulkCSV = () => {

    if (!bulkResults?.predictions?.length) {
      setError("Generate bulk predictions before exporting.");
      return;
    }

    const rows = [

      [
        "Prediction ID",
        "Area",
        "City",
        "Street Bins",
        "Predicted Waste TPD",
        "Collection Priority"
      ],

      ...bulkResults.predictions.map(item => [

        item.prediction_id,
        item.area_name,
        item.city,
        item.number_of_bins,
        item.predicted_waste_tpd,
        item.collection_priority

      ])

    ];

    downloadCSV(rows, "wastewise-bulk-predictions.csv");

  };


  // =====================================
  // EXPORT HISTORY
  // =====================================

  const exportHistoryCSV = () => {

    if (predictionHistory.length === 0) {
      setHistoryError("No prediction history available.");
      return;
    }

    const rows = [

      [
        "Prediction ID",
        "Area Name",
        "City",
        "Number of Bins",
        "Predicted Waste (TPD)",
        "Priority",
        "Generated At"
      ],

      ...predictionHistory.map(item => [

        item.prediction_id,
        item.area_name || "Manual Prediction",
        item.city || "",
        item.number_of_bins,
        item.predicted_waste_tpd,
        item.collection_priority,
        item.generated_at
          ? new Date(item.generated_at).toLocaleString()
          : ""

      ])

    ];

    downloadCSV(rows, "wastewise-prediction-history.csv");

  };


  // =====================================
  // SELECTED AREA
  // =====================================

  const currentArea = areas.find(
    area => area.area_id === selectedArea
  );


  // =====================================
  // SINGLE PRIORITY COUNTS
  // =====================================

  const highPriority =
    prediction?.collection_priority === "High" ? 1 : 0;

  const mediumPriority =
    prediction?.collection_priority === "Medium" ? 1 : 0;

  const lowPriority =
    prediction?.collection_priority === "Low" ? 1 : 0;


  // =====================================
  // BULK RESULTS
  // =====================================

  const bulkPredictions = bulkResults?.predictions || [];

  const highestWasteArea = bulkResults?.highest_waste_area;

  const bulkPriority = bulkResults?.priority_summary || {
    high: 0,
    medium: 0,
    low: 0
  };


  // =====================================
  // RENDER
  // =====================================

  return (

    <div className="prediction-page">

      {/* HEADER */}

      <header className="prediction-header">

        <div>

          <span className="prediction-eyebrow">
            WASTEWISE AI / INTELLIGENCE
          </span>

          <h1>AI Waste Prediction</h1>

          <p>
            Generate and compare area-wise waste estimations using Machine Learning.
          </p>

        </div>

        <div className="prediction-actions">

          <button
            className="prediction-refresh"
            onClick={refreshPrediction}
            disabled={loading || bulkLoading || areasLoading || historyLoading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            className="prediction-export"
            onClick={exportCSV}
          >
            <Download size={17} />
            Export Report
          </button>

        </div>

      </header>


      {/* ML STATUS */}

      <div className="prediction-notice">

        <BrainCircuit size={23} />

        <div>

          <strong>Machine Learning Model Connected</strong>

          <p>
            Area-wise waste estimation is generated using the
            trained Pune waste management dataset through FastAPI.
          </p>

        </div>

        <span>ML ACTIVE</span>

      </div>


      {/* ERROR */}

      {error && (

        <div className="prediction-error">
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>

      )}


      {/* AREA SELECTION */}

      <section className="prediction-panel">

        <div className="prediction-panel-header">

          <div>

            <h3>
              <Building2 size={21} />
              {" "}Select Area for Prediction
            </h3>

            <p>
              Select an area registered in WasteWise AI.
            </p>

          </div>

          <MapPin size={25} />

        </div>


        <form
          onSubmit={generatePrediction}
          className="prediction-form"
        >

          <div className="prediction-input-group">

            <label htmlFor="areaSelect">
              Select Area
            </label>

            <select
              id="areaSelect"
              value={selectedArea}
              onChange={(e) => {
                setSelectedArea(e.target.value);
                setPrediction(null);
                setError("");
              }}
              disabled={areasLoading || areas.length === 0}
            >

              {areas.length === 0 ? (

                <option value="">
                  {areasLoading
                    ? "Loading areas..."
                    : "No areas available"}
                </option>

              ) : (

                areas.map(area => (

                  <option
                    key={area.area_id}
                    value={area.area_id}
                  >
                    {area.name} - {area.city}
                  </option>

                ))

              )}

            </select>

          </div>


          <button
            type="submit"
            className="prediction-generate-btn"
            disabled={loading || bulkLoading || areasLoading || !selectedArea}
          >

            {loading ? (

              <>
                <RefreshCw size={17} className="prediction-spin" />
                Generating...
              </>

            ) : (

              <>
                <BrainCircuit size={17} />
                Generate Prediction
              </>

            )}

          </button>

        </form>


        {currentArea && (

          <div className="prediction-success">

            <CheckCircle size={18} />

            <span>
              Selected: {currentArea.name}, {currentArea.city}
              {" | "}
              Street Bins: {currentArea.number_of_bins ?? 0}
            </span>

          </div>

        )}


        {prediction && (

          <div className="prediction-success">

            <CheckCircle size={18} />

            <span>
              Area-wise prediction generated and saved successfully in MongoDB.
            </span>

          </div>

        )}

      </section>


      {/* SINGLE PREDICTION STATISTICS */}

      <section className="prediction-stats">

        <div className="prediction-stat-card">

          <div className="prediction-stat-icon green-icon">
            <Recycle />
          </div>

          <span>Predicted Waste</span>

          <h2>
            {prediction
              ? prediction.predicted_waste_tpd
              : "--"}

            <small> TPD</small>
          </h2>

          <p>Estimated tonnes per day</p>

        </div>


        <div className="prediction-stat-card">

          <div className="prediction-stat-icon red-icon">
            <AlertTriangle />
          </div>

          <span>High Priority</span>

          <h2>{prediction ? highPriority : "--"}</h2>

          <p>Current area priority</p>

        </div>


        <div className="prediction-stat-card">

          <div className="prediction-stat-icon yellow-icon">
            <TrendingUp />
          </div>

          <span>Medium Priority</span>

          <h2>{prediction ? mediumPriority : "--"}</h2>

          <p>Current area priority</p>

        </div>


        <div className="prediction-stat-card">

          <div className="prediction-stat-icon blue-icon">
            <MapPin />
          </div>

          <span>Low Priority</span>

          <h2>{prediction ? lowPriority : "--"}</h2>

          <p>Current area priority</p>

        </div>

      </section>


      {/* BULK PREDICTION PANEL */}

      <section className="prediction-panel">

        <div className="prediction-panel-header">

          <div>

            <h3>
              <Layers size={21} />
              {" "}Area-wise Bulk Prediction
            </h3>

            <p>
              Generate ML predictions automatically for all registered areas.
            </p>

          </div>

          <BrainCircuit size={25} />

        </div>


        <div className="prediction-form">

          <button
            className="prediction-generate-btn"
            onClick={generateBulkPredictions}
            disabled={bulkLoading || loading || areasLoading || areas.length === 0}
          >

            {bulkLoading ? (

              <>
                <RefreshCw size={17} className="prediction-spin" />
                Generating All Predictions...
              </>

            ) : (

              <>
                <Play size={17} />
                Generate Predictions for All Areas
              </>

            )}

          </button>


          {bulkResults && (

            <button
              className="prediction-export"
              onClick={exportBulkCSV}
            >
              <Download size={17} />
              Export Bulk Report
            </button>

          )}

        </div>


        {bulkResults && (

          <div className="prediction-success">

            <CheckCircle size={18} />

            <span>
              Bulk predictions generated successfully.
              {" "}
              {bulkResults.successful_predictions} areas processed.
            </span>

          </div>

        )}

      </section>


      {/* BULK STATISTICS */}

      {bulkResults && (

        <>

          <section className="prediction-stats">

            <div className="prediction-stat-card">

              <div className="prediction-stat-icon green-icon">
                <Recycle />
              </div>

              <span>Total Predicted Waste</span>

              <h2>
                {bulkResults.total_predicted_waste_tpd}
                <small> TPD</small>
              </h2>

              <p>Combined estimated waste</p>

            </div>


            <div className="prediction-stat-card">

              <div className="prediction-stat-icon blue-icon">
                <Building2 />
              </div>

              <span>Areas Processed</span>

              <h2>{bulkResults.successful_predictions}</h2>

              <p>Successful predictions</p>

            </div>


            <div className="prediction-stat-card">

              <div className="prediction-stat-icon red-icon">
                <AlertTriangle />
              </div>

              <span>High Priority Areas</span>

              <h2>{bulkPriority.high}</h2>

              <p>Require priority planning</p>

            </div>


            <div className="prediction-stat-card">

              <div className="prediction-stat-icon yellow-icon">
                <TrendingUp />
              </div>

              <span>Medium Priority Areas</span>

              <h2>{bulkPriority.medium}</h2>

              <p>Require regular monitoring</p>

            </div>

          </section>


          {/* HIGHEST WASTE AREA */}

          {highestWasteArea && (

            <section className="prediction-insight">

              <div className="insight-icon">
                <Trophy size={25} />
              </div>

              <div>

                <span>HIGHEST WASTE-GENERATING AREA</span>

                <h3>
                  {highestWasteArea.area_name}, {highestWasteArea.city}
                </h3>

                <p>
                  Estimated waste:{" "}
                  <strong>
                    {highestWasteArea.predicted_waste_tpd} TPD
                  </strong>
                  {" | "}
                  Priority:{" "}
                  <strong>
                    {highestWasteArea.collection_priority}
                  </strong>
                </p>

              </div>

            </section>

          )}


          {/* AREA COMPARISON AND RANKING */}

          <section className="prediction-panel area-prediction-panel">

            <div className="prediction-panel-header">

              <div>

                <h3>
                  <BarChart3 size={21} />
                  {" "}Area-wise Waste Comparison
                </h3>

                <p>
                  Comparison of predicted waste across registered areas.
                </p>

              </div>

              <ArrowUpDown size={23} />

            </div>


            {bulkPredictions.length > 0 ? (

              <div className="prediction-table-wrap">

                <table className="prediction-table">

                  <thead>

                    <tr>
                      <th>Rank</th>
                      <th>Area</th>
                      <th>City</th>
                      <th>Street Bins</th>
                      <th>Predicted Waste</th>
                      <th>Priority</th>
                    </tr>

                  </thead>

                  <tbody>

                    {bulkPredictions.map((item, index) => (

                      <tr key={item.prediction_id}>

                        <td>
                          <strong>#{index + 1}</strong>
                          {index === 0 && (
                            <Trophy
                              size={14}
                              style={{ marginLeft: 6, verticalAlign: "middle" }}
                            />
                          )}
                        </td>

                        <td>{item.area_name}</td>

                        <td>{item.city}</td>

                        <td>{item.number_of_bins}</td>

                        <td className="prediction-quantity">
                          {item.predicted_waste_tpd} TPD
                        </td>

                        <td>

                          <span
                            className={`prediction-priority ${item.collection_priority.toLowerCase()}`}
                          >
                            {item.collection_priority}
                          </span>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            ) : (

              <div className="prediction-empty">
                <BarChart3 size={35} />
                <p>No area comparison available.</p>
              </div>

            )}


            {/* SKIPPED AREAS */}

            {bulkResults.skipped_areas?.length > 0 && (

              <div className="prediction-error">

                <AlertTriangle size={18} />

                <span>
                  {bulkResults.skipped_areas.length} areas skipped
                  because street-bin data is unavailable.
                </span>

              </div>

            )}

          </section>

        </>

      )}


      {/* SINGLE PREDICTION RESULT */}

      <section className="prediction-panel area-prediction-panel">

        <div className="prediction-panel-header">

          <div>

            <h3>Area-wise ML Prediction Result</h3>

            <p>
              Output generated by the trained Machine Learning model.
            </p>

          </div>

          <Activity size={23} />

        </div>


        {prediction ? (

          <div className="prediction-table-wrap">

            <table className="prediction-table">

              <thead>

                <tr>
                  <th>Parameter</th>
                  <th>Prediction Result</th>
                </tr>

              </thead>

              <tbody>

                <tr>
                  <td>Prediction ID</td>
                  <td>{prediction.prediction_id}</td>
                </tr>

                <tr>
                  <td>Area Name</td>
                  <td>{prediction.area_name}</td>
                </tr>

                <tr>
                  <td>City</td>
                  <td>{prediction.city}</td>
                </tr>

                <tr>
                  <td>Number of Street Bins</td>
                  <td className="prediction-quantity">
                    {prediction.number_of_bins}
                  </td>
                </tr>

                <tr>
                  <td>Predicted Waste</td>
                  <td className="prediction-quantity">
                    {prediction.predicted_waste_tpd} TPD
                  </td>
                </tr>

                <tr>
                  <td>Collection Priority</td>

                  <td>
                    <span
                      className={`prediction-priority ${prediction.collection_priority.toLowerCase()}`}
                    >
                      {prediction.collection_priority}
                    </span>
                  </td>

                </tr>

                <tr>
                  <td>Measurement Unit</td>
                  <td>{prediction.unit}</td>
                </tr>

              </tbody>

            </table>

          </div>

        ) : (

          <div className="prediction-empty">

            <BrainCircuit size={38} />

            <h3>No Prediction Available</h3>

            <p>
              Select an area and click Generate Prediction
              to see the ML model result.
            </p>

          </div>

        )}

      </section>


      {/* PREDICTION HISTORY */}

      <section className="prediction-panel area-prediction-panel">

        <div className="prediction-panel-header">

          <div>

            <h3>
              <History size={20} />
              {" "}Prediction History
            </h3>

            <p>
              Previous ML predictions retrieved from MongoDB.
            </p>

          </div>

          <div className="prediction-actions">

            <button
              className="prediction-refresh"
              onClick={fetchPredictionHistory}
              disabled={historyLoading}
            >

              <RefreshCw
                size={16}
                className={historyLoading ? "prediction-spin" : ""}
              />

              Reload History

            </button>

            <button
              className="prediction-export"
              onClick={exportHistoryCSV}
            >

              <Download size={16} />
              Export History

            </button>

          </div>

        </div>


        {historyError && (

          <div className="prediction-error">
            <AlertTriangle size={18} />
            <span>{historyError}</span>
          </div>

        )}


        {historyLoading ? (

          <div className="prediction-empty">
            <RefreshCw size={28} className="prediction-spin" />
            <p>Loading prediction history...</p>
          </div>

        ) : predictionHistory.length > 0 ? (

          <div className="prediction-table-wrap">

            <table className="prediction-table">

              <thead>

                <tr>
                  <th>Prediction ID</th>
                  <th>Area</th>
                  <th>City</th>
                  <th>Bins</th>
                  <th>Predicted Waste</th>
                  <th>Priority</th>
                  <th>Date & Time</th>
                </tr>

              </thead>

              <tbody>

                {predictionHistory.map((item) => (

                  <tr key={item.prediction_id}>

                    <td>{item.prediction_id}</td>

                    <td>{item.area_name || "Manual Prediction"}</td>

                    <td>{item.city || "—"}</td>

                    <td>{item.number_of_bins}</td>

                    <td className="prediction-quantity">
                      {item.predicted_waste_tpd} TPD
                    </td>

                    <td>

                      <span
                        className={`prediction-priority ${item.collection_priority.toLowerCase()}`}
                      >
                        {item.collection_priority}
                      </span>

                    </td>

                    <td>

                      <Clock
                        size={13}
                        style={{ verticalAlign: "middle" }}
                      />

                      {" "}

                      {item.generated_at
                        ? new Date(item.generated_at).toLocaleString()
                        : "N/A"}

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        ) : (

          <div className="prediction-empty">

            <History size={35} />

            <h3>No Prediction History</h3>

            <p>
              Generate your first prediction to create a history record.
            </p>

          </div>

        )}


        <p className="chart-footnote">

          <History size={14} />
          {" "}
          Showing latest {predictionHistory.length} saved records.

        </p>

      </section>


      {/* SINGLE AREA AI INSIGHT */}

      {prediction && (

        <section className="prediction-insight">

          <div className="insight-icon">
            <BrainCircuit size={25} />
          </div>

          <div>

            <span>AI INSIGHT</span>

            <h3>
              Collection Recommendation - {prediction.area_name}
            </h3>

            <p>

              {prediction.collection_priority === "High"

                ? "High waste generation detected. Prioritize collection planning for this area."

                : prediction.collection_priority === "Medium"

                ? "Moderate waste generation detected. Schedule regular waste collection and monitor the area."

                : "Low waste generation detected. Normal waste collection scheduling is sufficient."

              }

            </p>

          </div>

        </section>

      )}


      {/* FOOTER */}

      <footer className="prediction-footer">

        <span>
          Last updated: {lastUpdated}
        </span>

        <span>
          WasteWise AI · Area-wise ML Prediction Dashboard
        </span>

      </footer>

    </div>

  );

}