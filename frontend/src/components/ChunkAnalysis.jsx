import React from 'react';
import './ChunkAnalysis.css';

export default function ChunkAnalysis({ chunks = [] }) {
  if (!chunks || chunks.length === 0) {
    return (
      <section className="chunk-analysis-section glass-panel">
        <div className="chunk-analysis-header">
          <div className="header-title-row">
            <span className="material-symbols-outlined header-icon">code_blocks</span>
            <h3 className="text-label-caps">CHUNK ANALYSIS</h3>
          </div>
        </div>
        <div className="chunk-empty-state">
          <p>No valid 5-line chunks could be extracted from this code snippet.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="chunk-analysis-section glass-panel">
      {/* Header */}
      <div className="chunk-analysis-header">
        <div className="header-title-row">
          <span className="material-symbols-outlined header-icon">code_blocks</span>
          <h3 className="text-label-caps">CHUNK ANALYSIS</h3>
        </div>
        <div className="header-legend">
          <div className="legend-item">
            <span className="legend-dot dot-ai" />
            <span className="text-label-caps text-ai">AI</span>
          </div>
          <div className="legend-item">
            <span className="legend-dot dot-human" />
            <span className="text-label-caps text-human">HUMAN</span>
          </div>
        </div>
      </div>

      {/* Chunks List */}
      <div className="chunk-list-container code-inlay">
        {chunks.map((chunk, idx) => {
          const isAI = chunk.prediction === 'AI';
          const chunkLines = (chunk.code || '').split('\n');
          const startLine = idx * 5 + 1;

          return (
            <div
              key={chunk.chunk_number || idx}
              className={`chunk-block ${isAI ? 'chunk-ai' : 'chunk-human'}`}
            >
              {/* Chunk Tag Bar */}
              <div className="chunk-tag-bar">
                <span className="chunk-id font-mono">
                  CHUNK #{chunk.chunk_number}
                </span>
                <span className={`chunk-prediction-badge ${isAI ? 'badge-ai' : 'badge-human'}`}>
                  {chunk.prediction}
                </span>
                <span className="chunk-score font-mono">
                  score: {typeof chunk.decision_score === 'number' ? chunk.decision_score.toFixed(4) : 'N/A'}
                </span>
              </div>

              {/* Code with Line Numbers */}
              <div className="chunk-code-grid">
                <div className="chunk-line-numbers" aria-hidden="true">
                  {chunkLines.map((_, lineIdx) => (
                    <div key={lineIdx} className="chunk-line-num font-mono">
                      {startLine + lineIdx}
                    </div>
                  ))}
                </div>
                <pre className="chunk-code-content font-mono">
                  {chunk.code}
                </pre>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
