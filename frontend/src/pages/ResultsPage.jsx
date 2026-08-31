import React, { useState } from 'react';
import ResultCard from '../components/ResultCard';
import MetricCards from '../components/MetricCards';
import AuthorshipMap from '../components/AuthorshipMap';
import ChunkAnalysis from '../components/ChunkAnalysis';
import EvidenceList from '../components/EvidenceList';
import './ResultsPage.css';

export default function ResultsPage({ data, onNewScan }) {
  const [copiedReport, setCopiedReport] = useState(false);
  const timestamp = new Date().toUTCString();

  if (!data) return null;

  const {
    prediction,
    decision_score,
    confidence,
    evidence,
    overall_prediction,
    total_chunks,
    ai_chunks,
    human_chunks,
    ai_percentage,
    human_percentage,
    chunks,
  } = data;

  const handleExportReport = () => {
    const reportData = JSON.stringify(data, null, 2);
    const blob = new Blob([reportData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `codeauth-report-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2500);
  };

  return (
    <div className="results-page">
      {/* Results Page Header Bar */}
      <header className="results-header">
        <div className="results-header-info">
          <h1 className="results-main-title font-display">
            Analysis Results
          </h1>
          <p className="results-timestamp font-mono">
            Scan completed: {timestamp} | Total Chunks: {total_chunks}
          </p>
        </div>

        <div className="results-header-actions">
          <button className="btn-secondary btn-export" onClick={handleExportReport}>
            <span className="material-symbols-outlined">
              {copiedReport ? 'check' : 'download'}
            </span>
            <span>{copiedReport ? 'REPORT EXPORTED' : 'EXPORT REPORT'}</span>
          </button>

          <button className="btn-primary btn-new-scan" onClick={onNewScan}>
            <span className="material-symbols-outlined">add</span>
            <span>New Scan</span>
          </button>
        </div>
      </header>

      {/* 2-Column Dashboard Grid */}
      <div className="results-dashboard-grid">
        {/* Left Column: Forensics & Code Analysis */}
        <div className="dashboard-col-left">
          {/* Authorship Map */}
          <AuthorshipMap chunks={chunks} />

          {/* Metric Cards Summary */}
          <MetricCards
            totalChunks={total_chunks}
            aiChunks={ai_chunks}
            humanChunks={human_chunks}
          />

          {/* Chunk-by-Chunk Code View */}
          <ChunkAnalysis chunks={chunks} />
        </div>

        {/* Right Column: Verdict & Heuristic Evidence */}
        <div className="dashboard-col-right">
          {/* Main Verdict Card */}
          <ResultCard
            overallPrediction={overall_prediction}
            singlePrediction={prediction}
            confidence={confidence}
            decisionScore={decision_score}
            aiPercentage={ai_percentage}
            humanPercentage={human_percentage}
          />

          {/* Heuristic Evidence Cards */}
          <EvidenceList evidence={evidence} />
        </div>
      </div>
    </div>
  );
}
