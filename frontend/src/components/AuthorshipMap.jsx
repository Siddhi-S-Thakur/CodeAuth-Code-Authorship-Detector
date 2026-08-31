import React from 'react';
import './AuthorshipMap.css';

export default function AuthorshipMap({ chunks = [] }) {
  if (!chunks || chunks.length === 0) return null;

  // Calculate approximate total lines based on 5 lines per chunk
  const totalLines = chunks.length * 5;

  return (
    <section className="authorship-map-section glass-panel">
      <div className="map-header">
        <span className="material-symbols-outlined map-icon">map</span>
        <h3 className="map-title text-label-caps">AUTHORSHIP MAP</h3>
      </div>

      {/* Segment Bar */}
      <div className="map-bar-container">
        {chunks.map((chunk) => {
          const isAI = chunk.prediction === 'AI';
          const scoreText = typeof chunk.decision_score === 'number'
            ? chunk.decision_score.toFixed(3)
            : '';

          return (
            <div
              key={chunk.chunk_number}
              className={`map-chunk-segment ${isAI ? 'segment-ai' : 'segment-human'}`}
              style={{ flex: 1 }}
              title={`Chunk #${chunk.chunk_number}: ${chunk.prediction} (Score: ${scoreText})`}
            />
          );
        })}
      </div>

      {/* Line Indicator */}
      <div className="map-lines-row">
        <span className="font-mono">Line 1</span>
        <span className="font-mono">~Line {totalLines}</span>
      </div>
    </section>
  );
}
