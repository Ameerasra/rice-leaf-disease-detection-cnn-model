import { useState } from "react";
import "./App.css";

import riceFieldImage from "./assets/large-green-rice-field-with-green-rice-plants-rows.jpg";

function App() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleImageChange = (event) => {
    const file = event.target.files[0];

    if (file) {
      setSelectedImage(file);
      setPreview(URL.createObjectURL(file));
      setPrediction(null);
      setError("");
    }
  };

  const handlePredict = async () => {
    if (!selectedImage) return;

    setLoading(true);
    setError("");
    setPrediction(null);

    const formData = new FormData();
    formData.append("file", selectedImage);

    try {
      const response = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Prediction failed.");
      }

      setPrediction(result);
    } catch (err) {
      setError(err.message || "Could not connect to the prediction server.");
    } finally {
      setLoading(false);
    }
  };

  const clearImage = () => {
    setSelectedImage(null);
    setPreview(null);
    setPrediction(null);
    setError("");
  };

  return (
    <div className="app">
      {/* Minimal Top Rail */}
      <header className="topbar">
        <a href="#home" className="brand">
          <span className="brand-mark" />
          RICEGUARD <span>/ AI</span>
        </a>

        <nav className="nav">
          <a href="#home">Overview</a>
          <a href="#detection">Console</a>
          <a href="#about">Specs</a>
        </nav>

        <a href="#detection" className="topbar-cta">
          Open Console ↗
        </a>
      </header>

      {/* Full-Bleed Editorial Hero */}
      <section className="hero" id="home">
        <img src={riceFieldImage} alt="Rice field" className="hero-bg" />
        <div className="hero-overlay" />

        <div className="hero-inner">
          <div className="hero-meta">
            <span>01 — NEURAL PATHOLOGY</span>
            <span>ACCURACY 93.05 %</span>
            <span>10 CLASSES</span>
          </div>

          <h1 className="hero-title">
            Detect crop disease
            <br />
            <em>before</em> it spreads.
          </h1>

          <div className="hero-bottom">
            <p className="hero-desc">
              Upload a rice leaf specimen and run instant CNN classification to
              identify ten distinct disease categories with confidence scoring.
            </p>
            <a href="#detection" className="lime-button">
              Analyze a leaf <span>→</span>
            </a>
          </div>
        </div>
      </section>

      {/* Full-Width Split Diagnostic Console */}
      <section className="console-section" id="detection">
        <div className="console-bar">
          <div className="console-title">
            <span className="mono">02 / DIAGNOSTIC CONSOLE</span>
            <h2>Leaf Specimen Analyzer</h2>
          </div>
          <div className="console-status">
            <span
              className={`led ${
                loading ? "led-busy" : prediction ? "led-done" : "led-idle"
              }`}
            />
            <span className="mono">
              {loading
                ? "STATUS: ANALYSING"
                : prediction
                ? "STATUS: COMPLETE"
                : "STATUS: STANDBY"}
            </span>
          </div>
        </div>

        <div className="console-grid">
          {/* Left Pane: Dropzone */}
          <div className="console-pane input-pane">
            <div className="pane-header">
              <span className="mono">INPUT // IMAGE SOURCE</span>
              {selectedImage && (
                <button type="button" className="ghost-btn" onClick={clearImage}>
                  CLEAR [×]
                </button>
              )}
            </div>

            <label className={`dropzone ${preview ? "has-image" : ""}`}>
              {preview ? (
                <div className="preview-wrap">
                  <img
                    src={preview}
                    alt="Selected rice leaf"
                    className="preview-img"
                  />
                  {loading && <div className="laser" />}
                </div>
              ) : (
                <div className="dropzone-empty">
                  <div className="crosshair">+</div>
                  <p>Select rice leaf image</p>
                  <span className="mono">JPG · JPEG · PNG</span>
                </div>
              )}

              <input
                type="file"
                accept="image/jpeg,image/png,image/jpg"
                onChange={handleImageChange}
                hidden
              />
            </label>

            <div className="pane-footer">
              <span className="filename mono">
                {selectedImage ? selectedImage.name : "NO FILE LOADED"}
              </span>

              <button
                type="button"
                className="lime-button run-btn"
                onClick={handlePredict}
                disabled={!selectedImage || loading}
              >
                {loading ? "RUNNING MODEL..." : "RUN PREDICTION →"}
              </button>
            </div>
          </div>

          {/* Right Pane: Output */}
          <div className="console-pane output-pane">
            <div className="pane-header">
              <span className="mono">OUTPUT // INFERENCE</span>
              <span className="mono muted">CNN · v1.0</span>
            </div>

            <div className="output-content">
              {error && (
                <div className="error-box">
                  <span className="mono">ERROR</span>
                  <p>{error}</p>
                </div>
              )}

              {!error && !prediction && (
                <div className="idle-output">
                  <p className="mono idle-tag">
                    {loading ? "PROCESSING TENSOR..." : "AWAITING INPUT"}
                  </p>
                  <h3>
                    {loading
                      ? "Scanning leaf features and texture patterns."
                      : "Load a specimen on the left and run prediction to view the classification report."}
                  </h3>
                </div>
              )}

              {prediction && !loading && (
                <div className="result-report">
                  <span className="mono result-kicker">DETECTED CLASS</span>
                  <h3 className="result-class">
                    {prediction.predicted_class.replaceAll("_", " ")}
                  </h3>

                  <div className="meter-block">
                    <div className="meter-top">
                      <span className="mono">CONFIDENCE</span>
                      <span className="meter-value">
                        {prediction.confidence}%
                      </span>
                    </div>
                    <div className="meter-track">
                      <div
                        className="meter-fill"
                        style={{ width: `${prediction.confidence}%` }}
                      />
                    </div>
                  </div>

                  <div className="report-rows">
                    <div className="report-row">
                      <span className="mono">METHOD</span>
                      <span>Image Classification</span>
                    </div>
                    <div className="report-row">
                      <span className="mono">CATEGORIES</span>
                      <span>10 Disease Classes</span>
                    </div>
                    <div className="report-row">
                      <span className="mono">MODEL ACCURACY</span>
                      <span>93.05 % Test</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Index Specs Section */}
      <section className="specs-section" id="about">
        <div className="specs-header">
          <span className="mono">03 / SYSTEM SPECIFICATIONS</span>
          <h2>Built for fast, field-ready rice leaf analysis.</h2>
        </div>

        <div className="specs-list">
          <div className="spec-item">
            <span className="mono">01</span>
            <h3>Early Identification</h3>
            <p>
              Spots visible disease patterns across ten rice leaf categories
              from a single photograph.
            </p>
          </div>

          <div className="spec-item">
            <span className="mono">02</span>
            <h3>Custom Deep Learning</h3>
            <p>
              Powered by a custom-trained convolutional neural network achieving
              93.05% test accuracy.
            </p>
          </div>

          <div className="spec-item">
            <span className="mono">03</span>
            <h3>Academic Research</h3>
            <p>
              Designed as a clean, practical web interface supporting healthier
              rice cultivation.
            </p>
          </div>
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="footer">
        <span className="mono">RICEGUARD AI © 2026</span>
        <span className="mono muted">
          RICE LEAF DISEASE DETECTION SYSTEM · ACADEMIC PROJECT
        </span>
      </footer>
    </div>
  );
}

export default App;