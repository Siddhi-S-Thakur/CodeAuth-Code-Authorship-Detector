import React from 'react';
import './MetricCards.css';

export default function MetricCards({ totalChunks, aiChunks, humanChunks }) {
  return (
    <div className="metric-cards-grid">
      {/* Total Chunks */}
      <div className="metric-card glass-panel metric-total">
        <div className="metric-label text-label-caps">TOTAL CHUNKS</div>
        <div className="metric-value font-mono">{totalChunks}</div>
      </div>

      {/* AI Chunks */}
      <div className="metric-card glass-panel metric-ai">
        <div className="metric-label text-label-caps">AI CHUNKS</div>
        <div className="metric-value font-mono">{aiChunks}</div>
      </div>

      {/* Human Chunks */}
      <div className="metric-card glass-panel metric-human">
        <div className="metric-label text-label-caps">HUMAN CHUNKS</div>
        <div className="metric-value font-mono">{humanChunks}</div>
      </div>
    </div>
  );
}
