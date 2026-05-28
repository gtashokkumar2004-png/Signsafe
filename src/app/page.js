"use client";

import { useState, useEffect } from "react";
import { analyzeContract } from "@/lib/gemini";
import CountrySelect from "@/app/components/CountrySelect";
import StateSelect from "@/app/components/StateSelect";
import { DEFAULT_STATES } from "@/app/data/locationData";

export default function Home() {
  const [mode, setMode] = useState("A"); // "A" for Standard, "B" for Comparison
  const [country, setCountry] = useState("India");
  const [state, setState] = useState(DEFAULT_STATES["India"] ?? "");
  
  // Files
  const [standardDoc, setStandardDoc] = useState(null); // Mode A & Vendor for Mode B
  const [firmStandardDoc, setFirmStandardDoc] = useState(null); // Only Mode B
  
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // Settings / API Key Modal
  const [showSettings, setShowSettings] = useState(false);
  const [apiKey, setApiKey] = useState("");

  useEffect(() => {
    const savedKey = localStorage.getItem("gemini_api_key");
    if (savedKey) setApiKey(savedKey);
  }, []);

  useEffect(() => {
    setState(DEFAULT_STATES[country] ?? "");
  }, [country]);

  const saveApiKey = () => {
    if (apiKey.trim()) {
      localStorage.setItem("gemini_api_key", apiKey.trim());
    } else {
      localStorage.removeItem("gemini_api_key");
    }
    setShowSettings(false);
  };

  const handleStandardDocUpload = (e) => {
    if (e.target.files && e.target.files[0]) {
      setStandardDoc(e.target.files[0]);
    }
  };

  const handleFirmDocUpload = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFirmStandardDoc(e.target.files[0]);
    }
  };

  const fileToBase64 = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = error => reject(error);
  });

  const handleAnalyze = async () => {
    if (!standardDoc) return alert("Please upload a document to analyze.");
    if (mode === "B" && !firmStandardDoc) return alert("Please upload your Firm Standard Contract for comparison.");

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // For local testing without providing a key, it will use process.env.NEXT_PUBLIC_GEMINI_API_KEY
      const currentApiKey = apiKey || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
      
      if (!currentApiKey) {
        setShowSettings(true);
        throw new Error("API Key is required. Please enter your Gemini API Key in Settings.");
      }

      // Convert files to base64
      const targetDocBase64 = await fileToBase64(standardDoc);
      const targetDocType = standardDoc.type;

      let firmDocBase64 = null;
      let firmDocType = null;

      if (mode === "B") {
        firmDocBase64 = await fileToBase64(firmStandardDoc);
        firmDocType = firmStandardDoc.type;
      }

      const analysisResult = await analyzeContract({
        apiKey: currentApiKey,
        mode,
        country,
        region: state,
        targetDocBase64,
        targetDocType,
        firmDocBase64,
        firmDocType
      });

      setResult(analysisResult);
      
      // Enforce zero storage by explicitly clearing the state references after successful analysis
      setStandardDoc(null);
      setFirmStandardDoc(null);

    } catch (err) {
      setError(err.message || "An error occurred during analysis.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      {/* Settings Modal */}
      {showSettings && (
        <div className="modal-overlay">
          <div className="glass-panel modal-content">
            <h2 style={{ marginBottom: "1rem" }}>⚙️ Settings</h2>
            <div className="form-group">
              <label>Google Gemini API Key (Stored locally)</label>
              <input 
                type="password" 
                value={apiKey} 
                onChange={(e) => setApiKey(e.target.value)} 
                placeholder="AIzaSy..." 
              />
              <small style={{ display: "block", marginTop: "0.5rem", color: "var(--accent-green)" }}>
                Zero-Storage: Your key is saved strictly in your browser's Local Storage.
              </small>
            </div>
            <div style={{ display: "flex", gap: "1rem", marginTop: "1.5rem" }}>
              <button className="btn-primary" onClick={saveApiKey}>Save & Close</button>
              <button className="btn-primary" style={{ background: "transparent", border: "1px solid var(--surface-border)" }} onClick={() => setShowSettings(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header>
        <div className="logo-container">
          <img
            src="/zukolabs-logo.png"
            alt="Zukolabs Logo"
            style={{ height: "36px", width: "auto", objectFit: "contain", flexShrink: 0 }}
          />
          <div className="brand-name">
            <span className="brand-sign">Sign</span>
            <span className="brand-safe">Safe</span>
          </div>
        </div>
        <div className="tagline">Powered by Zukolabs</div>
        <p className="description">
          Snap a photo of any agreement to see the pros, cons, and hidden risks in your preferred language—instantly, privately, and across global jurisdictions.
        </p>
        
        <div className="privacy-badge">
          🛡️ Zero-Storage Privacy: All analysis runs in temporary memory.
        </div>
        
        <button 
          style={{ marginTop: "1rem", background: "none", border: "none", color: "var(--text-secondary)", cursor: "pointer", textDecoration: "underline" }}
          onClick={() => setShowSettings(true)}
        >
          Configure API Key
        </button>
      </header>

      <main className="glass-panel">
        {/* Mode Selection */}
        <div className="tabs">
          <div className={`tab ${mode === "A" ? "active" : ""}`} onClick={() => setMode("A")}>
            Individual Analysis (Standard)
          </div>
          <div className={`tab ${mode === "B" ? "active" : ""}`} onClick={() => setMode("B")}>
            Business Comparison (CLM Lite)
          </div>
        </div>

        {/* Configuration */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "2rem" }}>
          <div className="form-group">
            <label>Country</label>
            <CountrySelect value={country} onChange={setCountry} />
          </div>
          <div className="form-group">
            <label>State / Region</label>
            <StateSelect value={state} onChange={setState} country={country} />
          </div>
        </div>

        {/* Upload Areas */}
        {mode === "A" ? (
          <div className="upload-area" onClick={() => document.getElementById("target-upload").click()}>
            <div className="upload-icon">📸</div>
            <h3>Upload Agreement</h3>
            <p style={{ color: "var(--text-secondary)", marginTop: "0.5rem" }}>Click to upload an Image or PDF (or snap a photo)</p>
            <input 
              id="target-upload" 
              type="file" 
              accept="image/*,application/pdf" 
              style={{ display: "none" }} 
              onChange={handleStandardDocUpload} 
            />
            {standardDoc && <div style={{ marginTop: "1rem", color: "var(--accent-blue)" }}>Selected: {standardDoc.name}</div>}
          </div>
        ) : (
          <div className="comparison-grid">
            <div className="upload-area" onClick={() => document.getElementById("firm-upload").click()}>
              <div className="upload-icon">📄</div>
              <h3>1. Firm Standard Contract</h3>
              <p style={{ color: "var(--text-secondary)", marginTop: "0.5rem" }}>Text or PDF</p>
              <input 
                id="firm-upload" 
                type="file" 
                accept="text/plain,application/pdf" 
                style={{ display: "none" }} 
                onChange={handleFirmDocUpload} 
              />
              {firmStandardDoc && <div style={{ marginTop: "1rem", color: "var(--accent-blue)" }}>Selected: {firmStandardDoc.name}</div>}
            </div>
            
            <div className="upload-area" onClick={() => document.getElementById("vendor-upload").click()}>
              <div className="upload-icon">📸</div>
              <h3>2. Vendor Contract</h3>
              <p style={{ color: "var(--text-secondary)", marginTop: "0.5rem" }}>Image, Camera, or PDF</p>
              <input 
                id="vendor-upload" 
                type="file" 
                accept="image/*,application/pdf" 
                style={{ display: "none" }} 
                onChange={handleStandardDocUpload} 
              />
              {standardDoc && <div style={{ marginTop: "1rem", color: "var(--accent-blue)" }}>Selected: {standardDoc.name}</div>}
            </div>
          </div>
        )}

        <div style={{ marginTop: "2rem" }}>
          <button className="btn-primary" onClick={handleAnalyze} disabled={loading}>
            {loading ? "Analyzing Document(s)..." : "Analyze Now"}
          </button>
        </div>

        {/* Error Display */}
        {error && (
          <div style={{ marginTop: "2rem", padding: "1rem", background: "rgba(239, 68, 68, 0.1)", border: "1px solid var(--error-color)", borderRadius: "8px", color: "var(--error-color)" }}>
            ⚠️ {error}
          </div>
        )}

        {/* Results Display */}
        {result && (
          <div className="result-section">
            <div className="disclaimer">
              <strong>DISCLAIMER:</strong> This analysis is generated by AI for informational purposes only and is NOT legal advice. I am not a lawyer. Please consult a qualified legal professional before signing any binding document.
            </div>

            {mode === "A" && (
              <div className="analysis-grid">
                {/* 1. Summary */}
                <div className="result-card summary-card">
                  <div className="result-card-header">
                    <span className="result-icon">📋</span>
                    <div>
                      <h3 className="result-card-title">SUMMARY</h3>
                      <p className="result-card-label">What this agreement says</p>
                    </div>
                  </div>
                  <p className="result-card-body">{result.summary}</p>
                </div>

                {/* 2. Red Flags */}
                {result.redFlags?.length > 0 && (
                  <div className="result-card red-card">
                    <div className="result-card-header">
                      <span className="result-icon">🚨</span>
                      <div>
                        <h3 className="result-card-title">RED FLAGS</h3>
                        <p className="result-card-label">Watch out for these</p>
                      </div>
                    </div>
                    <div className="flag-list">
                      {result.redFlags.map((flag, i) => (
                        <div key={i} className="flag-item red-item">
                          <div className="flag-item-inner">
                            <div className="flag-clause-row">
                              <span className="flag-dot">●</span>
                              <span className="flag-clause">{flag.clause}</span>
                              {flag.severity === "high" && <span className="severity-badge severity-high">HIGH</span>}
                              {flag.severity === "medium" && <span className="severity-badge severity-medium">MEDIUM</span>}
                            </div>
                            <p className="flag-detail">{flag.issue}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. Points to Negotiate */}
                {result.negotiationPoints?.length > 0 && (
                  <div className="result-card amber-card">
                    <div className="result-card-header">
                      <span className="result-icon">⚠️</span>
                      <div>
                        <h3 className="result-card-title">POINTS TO NEGOTIATE</h3>
                        <p className="result-card-label">Consider negotiating these</p>
                      </div>
                    </div>
                    <div className="flag-list">
                      {result.negotiationPoints.map((point, i) => (
                        <div key={i} className="flag-item amber-item">
                          <div className="flag-item-inner">
                            <div className="flag-clause-row">
                              <span className="flag-dot">●</span>
                              <span className="flag-clause">{point.clause}</span>
                            </div>
                            <p className="flag-detail">{point.suggestion}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 4. Standard Clauses */}
                {result.standardClauses?.length > 0 && (
                  <div className="result-card green-card">
                    <div className="result-card-header">
                      <span className="result-icon">✅</span>
                      <div>
                        <h3 className="result-card-title">STANDARD CLAUSES</h3>
                        <p className="result-card-label">These look fine</p>
                      </div>
                    </div>
                    <div className="flag-list">
                      {result.standardClauses.map((clause, i) => (
                        <div key={i} className="flag-item green-item">
                          <div className="flag-item-inner">
                            <div className="flag-clause-row">
                              <span className="flag-dot">●</span>
                              <span className="flag-clause">{clause.clause}</span>
                            </div>
                            <p className="flag-detail">{clause.note}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 5. Jurisdiction Note */}
                {result.jurisdictionNote && (
                  <div className="result-card jurisdiction-card">
                    <div className="result-card-header">
                      <span className="result-icon">📍</span>
                      <div>
                        <h3 className="result-card-title">JURISDICTION NOTE</h3>
                        <p className="result-card-label">Legal context for {country}{state ? `, ${state}` : ""}</p>
                      </div>
                    </div>
                    <p className="result-card-body">{result.jurisdictionNote}</p>
                  </div>
                )}
              </div>
            )}

            {mode === "B" && (
              <div className="result-card summary-card">
                <div className="result-card-header">
                  <span className="result-icon">⚖️</span>
                  <div>
                    <h3 className="result-card-title">BUSINESS COMPARISON</h3>
                    <p className="result-card-label">Contract deviation analysis</p>
                  </div>
                </div>
                <p className="result-card-body" style={{ whiteSpace: "pre-wrap" }}>{result.comparison || result.text}</p>
              </div>
            )}

            <p style={{ textAlign: "center", marginTop: "2rem", color: "var(--text-secondary)", fontSize: "0.875rem" }}>
              Remember, closing this tab instantly erases your document data.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
