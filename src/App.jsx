import { useState } from "react";

const TABS = ["Analyze Job Post", "Red Flag Guide", "About"];

function AnalyzeTab() {
  const [jobText, setJobText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const analyze = async () => {
    if (!jobText.trim()) {
      setError("Please paste a job post to analyze.");
      setResult(null);
      return;
    }
    setError("");
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("http://localhost:8000/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: jobText }),
      });
      const data = await res.json();
      setResult(data);
    } catch {
      setError("Failed to connect to backend. Make sure the FastAPI server is running.");
    } finally {
      setLoading(false);
    }
  };

  const getRisk = (prob) => {
    if (prob >= 70) return { label: "HIGH RISK — Likely Scam", color: "#e53e3e" };
    if (prob >= 40) return { label: "MEDIUM RISK — Suspicious", color: "#d69e2e" };
    return { label: "LOW RISK — Looks Legitimate", color: "#38a169" };
  };

  const formatFlagKey = (key) => {
    const map = {
      urgency: "🚨 Urgency Language",
      contact: "📱 Suspicious Contact Method",
      salary: "💰 Unrealistic Salary",
      grammar: "❗ Poor Grammar",
      toogood: "🎯 Too Good To Be True",
    };
    return map[key] || key;
  };

  const risk = result ? getRisk(result.scam_probability) : null;
  const hasFlags = result && Object.values(result.flags).some((arr) => arr.length > 0);

  return (
    <div className="analyze-layout">
      <div className="analyze-left">
        <label className="field-label">Paste the job post here:</label>
        <textarea
          className="job-textarea"
          placeholder="Example: URGENT HIRING!!! Work from home and earn $5000 weekly. No experience needed. WhatsApp us at +1234567890 for immediate start..."
          value={jobText}
          onChange={(e) => setJobText(e.target.value)}
        />
        <button className="analyze-btn" onClick={analyze} disabled={loading}>
          {loading ? "Analyzing..." : "Analyze Job Post"}
        </button>

        {error && <div className="result-box warning">{error}</div>}

        {result && (
          <div className="result-section">
            <div className="verdict-box" style={{ borderColor: risk.color }}>
              <span className="verdict-label">Verdict:</span>
              <span className="verdict-value" style={{ color: risk.color }}>
                {risk.label}
              </span>
            </div>

            <div className="confidence-row">
              <span className="field-label">Scam Probability:</span>
              <div className="confidence-bar-bg">
                <div
                  className="confidence-bar-fill"
                  style={{
                    width: `${result.scam_probability}%`,
                    background: risk.color,
                  }}
                />
              </div>
              <span className="confidence-pct">{result.scam_probability}%</span>
            </div>

            {hasFlags && (
  <div className="flags-box">
    <p className="flags-title">🚩 Red Flags Detected:</p>
    <ul>
      {Object.entries(result.flags).map(([key, values]) =>
        values.length > 0 ? (
          <li key={key}>
            <strong>{formatFlagKey(key)}:</strong>{" "}
            {values
              .filter((v) => !v.startsWith("\\"))
              .join(", ") || "pattern matched"}
          </li>
        ) : null
      )}
    </ul>
  </div>
)}

            {!hasFlags && (
              <div className="explanation-box">
                <p className="flags-title">✅ No specific red flags detected.</p>
                <p>The post appears to use professional language. Always verify through official channels.</p>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="analyze-right">
        <div className="info-card">
          <p className="info-title">What to look for:</p>
          <ul className="info-list">
            <li>🚨 Urgent hiring language</li>
            <li>💰 Unrealistic salary promises</li>
            <li>📱 Contact via WhatsApp/Telegram</li>
            <li>❗ Poor grammar &amp; excessive punctuation</li>
            <li>🎯 'Too good to be true' offers</li>
            <li>🏢 Lack of company details</li>
          </ul>
        </div>
        <div className="info-card code-card">
          <p className="info-title">Example scam indicators:</p>
          <pre className="scam-code">{`"EARN $5000 WEEKLY!"
"WhatsApp for interview"
"No experience needed"
"Immediate start"`}</pre>
        </div>
      </div>
    </div>
  );
}

function RedFlagGuide() {
  const scamTactics = [
    {
      emoji: "🚨", title: "Urgency & Pressure",
      items: ['"Hiring immediately"', '"Limited time offer"', '"Must start today"', '"Quick hiring process"'],
    },
    {
      emoji: "💰", title: "Unrealistic Promises",
      items: ['"Earn $5000 weekly from home"', '"No experience needed"', '"Guaranteed income"', '"Get rich quick schemes"'],
    },
    {
      emoji: "📱", title: "Unprofessional Contact",
      items: ["WhatsApp/Telegram interviews", "Generic email addresses", "No company phone number", "Direct messages only"],
    },
    {
      emoji: "❗", title: "Poor Presentation",
      items: ["Bad grammar/spelling", "Excessive punctuation!!!!", "ALL CAPS TEXT", "Lack of company details"],
    },
    {
      emoji: "🎯", title: "Vague Requirements",
      items: ["No specific skills needed", '"Anyone can do it"', "No interview process", "No background check"],
    },
    {
      emoji: "💸", title: "Request for Money",
      items: ['"Training fee"', '"Registration cost"', '"Equipment deposit"', '"Background check fee"'],
    },
  ];

  const legitimate = [
    "Clear company information and website",
    "Professional email addresses (name@company.com)",
    "Structured interview process",
    "Realistic salary ranges",
    "Specific job requirements",
    "Professional communication",
    "No request for money",
    "Physical office address (or verified remote)",
  ];

  const checklist = [
    "Search the company name + 'scam' or 'reviews'",
    "Verify the company website independently",
    "Check if the email domain matches the company",
    "Look up the job on official company careers page",
    "Never pay any fees before starting work",
    "Trust your instincts — if it feels wrong, it probably is",
  ];

  return (
    <div className="guide-page">
      <h2 className="guide-title">Red Flag Guide for Job Seekers</h2>
      <h3 className="section-title">Common Scam Tactics</h3>
      <div className="tactics-grid">
        {scamTactics.map((t) => (
          <div className="tactic-card" key={t.title}>
            <p className="tactic-heading">{t.emoji} {t.title}</p>
            <ul>{t.items.map((item, i) => <li key={i}>{item}</li>)}</ul>
          </div>
        ))}
      </div>

      <h3 className="section-title" style={{ marginTop: "2rem" }}>Legitimate Job Indicators</h3>
      <ul className="legit-list">
        {legitimate.map((item, i) => <li key={i}>✅ {item}</li>)}
      </ul>

      <h3 className="section-title" style={{ marginTop: "2rem" }}>Safety Checklist</h3>
      <ol className="checklist">
        {checklist.map((item, i) => <li key={i}>{item}</li>)}
      </ol>
    </div>
  );
}

function About() {
  return (
    <div className="about-page">
      <h2 className="guide-title">About Fake Job Detector</h2>

      <h3 className="section-title">How It Works</h3>
      <p className="about-text">This tool uses a combination of techniques to identify potential scam job posts:</p>
      <ol className="about-list">
        <li><strong>Rule-based Detection:</strong> Identifies specific patterns and keywords commonly used in scams</li>
        <li><strong>Machine Learning:</strong> Analyzes text patterns using a trained classifier</li>
        <li><strong>Heuristic Analysis:</strong> Checks for multiple scam indicators</li>
      </ol>

      <h3 className="section-title">Detection Methods</h3>
      <ul className="about-list">
        <li><strong>Salary-Language Tricks:</strong> Identifies unrealistic earnings promises</li>
        <li><strong>Grammar &amp; Urgency Analysis:</strong> Detects poor writing and pressure tactics</li>
        <li><strong>Contact Method Verification:</strong> Flags suspicious communication channels</li>
        <li><strong>Too-Good-To-Be-True Detection:</strong> Identifies unrealistic offers</li>
      </ul>

      <h3 className="section-title">Technology Stack</h3>
      <ul className="about-list">
        <li>Python with Natural Language Processing (NLP)</li>
        <li>Regex Patterns for rule-based detection</li>
        <li>Machine Learning Classifier (Logistic Regression)</li>
        <li>FastAPI backend + React frontend</li>
      </ul>

      <h3 className="section-title">Important Disclaimer</h3>
      <p className="about-text">This tool provides <strong>risk assessment only</strong> and is not 100% accurate. Always:</p>
      <ul className="about-list">
        <li>Conduct your own research</li>
        <li>Verify through official channels</li>
        <li>Never share sensitive information</li>
        <li>Report suspicious posts to authorities</li>
      </ul>

      <h3 className="section-title">For Employers</h3>
      <p className="about-text">If you're a legitimate employer and your posts are flagged:</p>
      <ol className="about-list">
        <li>Use professional language in job descriptions</li>
        <li>Provide clear company information</li>
        <li>Use official communication channels</li>
        <li>Include specific job requirements and salary ranges</li>
      </ol>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <div className="app-wrapper">
      <div className="app-header">
        <h1 className="app-title">🔍 Fake Job Detector for Call Center/Scam Jobs</h1>
        <p className="app-subtitle">Paste a job post below to analyze its legitimacy and identify potential red flags.</p>
      </div>

      <div className="tab-bar">
        {TABS.map((t, i) => (
          <button key={t} className={`tab-btn ${activeTab === i ? "active" : ""}`} onClick={() => setActiveTab(i)}>
            {t}
          </button>
        ))}
      </div>

      {activeTab === 0 && <AnalyzeTab />}
      {activeTab === 1 && <RedFlagGuide />}
      {activeTab === 2 && <About />}

      <div className="app-footer">
        🔍 Use this tool as a first line of defense against job scams. Always verify opportunities through official channels.
      </div>
    </div>
  );
}