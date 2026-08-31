import React from 'react';
import './LoadingState.css';

export default function LoadingState() {
  return (
    <div className="loading-state-container">
      <div className="loading-card glass-panel">
        {/* Animated Scanner Ring */}
        <div className="scanner-wrapper">
          <div className="scanner-ring" />
          <div className="scanner-inner-glow" />
          <span className="material-symbols-outlined scanner-icon">terminal</span>
        </div>

        {/* Status Text */}
        <h2 className="loading-title">Analyzing code...</h2>
        <p className="loading-subtitle font-mono">
          extracting TF-IDF n-grams & computing heuristics...
        </p>

        {/* Process Step Progression */}
        <div className="loading-steps-row">
          <div className="step-item step-completed">
            <div className="step-dot">
              <span className="material-symbols-outlined step-check">check</span>
            </div>
            <span className="step-label text-label-caps">CODE</span>
          </div>

          <div className="step-line active-line" />

          <div className="step-item step-completed">
            <div className="step-dot">
              <span className="material-symbols-outlined step-check">check</span>
            </div>
            <span className="step-label text-label-caps">EXTRACTION</span>
          </div>

          <div className="step-line active-line" />

          <div className="step-item step-active">
            <div className="step-dot step-pulse" />
            <span className="step-label text-label-caps">PATTERN ANALYSIS</span>
          </div>

          <div className="step-line" />

          <div className="step-item">
            <div className="step-dot" />
            <span className="step-label text-label-caps">AUTHORSHIP</span>
          </div>
        </div>
      </div>
    </div>
  );
}
