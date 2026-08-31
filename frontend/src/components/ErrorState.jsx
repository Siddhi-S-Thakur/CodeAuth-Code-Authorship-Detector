import React from 'react';
import './ErrorState.css';

export default function ErrorState({ error, onRetry }) {
  return (
    <div className="error-state-container">
      <div className="error-card glass-panel">
        <div className="error-icon-box">
          <span className="material-symbols-outlined error-icon">warning</span>
        </div>

        <h2 className="error-title">Analysis failed</h2>
        
        <p className="error-message font-mono">
          {error || 'Something went wrong while analyzing this code snippet.'}
        </p>

        <p className="error-hint">
          Please check that your backend server is running on <code className="hint-code">http://127.0.0.1:8000</code> and that your code snippet is not empty.
        </p>

        <button className="btn-secondary btn-retry" onClick={onRetry}>
          <span className="material-symbols-outlined">refresh</span>
          <span>TRY AGAIN</span>
        </button>
      </div>
    </div>
  );
}
