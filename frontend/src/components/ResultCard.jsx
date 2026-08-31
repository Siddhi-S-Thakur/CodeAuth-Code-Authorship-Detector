import React from 'react';
import './ResultCard.css';

export default function ResultCard({
  overallPrediction,
  singlePrediction,
  confidence,
  decisionScore,
  aiPercentage,
  humanPercentage,
}) {
  const isAI = overallPrediction === 'AI';
  const isHuman = overallPrediction === 'Human';
  const isMixed = overallPrediction === 'Mixed';
  const isInsufficient = overallPrediction === 'Insufficient Code';

  // Description based on prediction
  const getDescription = () => {
    if (isAI) {
      return 'Synthetic patterns detected across the majority of analyzed code chunks. Structural regularity, symbol density, and stylistic consistency strongly indicate AI generation.';
    }
    if (isHuman) {
      return 'Idiomatic variations, comment distribution, and irregular syntactic features across analyzed code chunks are consistent with manual human composition.';
    }
    if (isMixed) {
      return 'Interspersed AI-generated and human-written signatures were detected across different code segments. Multiple distinct coding styles appear within this file.';
    }
    return 'The provided code sample is too short to extract reliable chunk-level signals for authorship detection.';
  };

  const getVerdictClass = () => {
    if (isAI) return 'verdict-ai';
    if (isHuman) return 'verdict-human';
    if (isMixed) return 'verdict-mixed';
    return 'verdict-insufficient';
  };

  const getConfidenceBadgeClass = () => {
    if (confidence === 'High') return 'badge-high';
    if (confidence === 'Moderate') return 'badge-moderate';
    return 'badge-low';
  };

  const formattedAiPercent = Math.round(aiPercentage * 10) / 10;
  const formattedHumanPercent = Math.round(humanPercentage * 10) / 10;

  return (
    <div className={`result-card glass-panel ${getVerdictClass()}`}>
      <div className="result-card-glow" />

      {/* Header with Verdict and Confidence */}
      <div className="result-card-header">
        <div>
          <div className="result-verdict-title">{overallPrediction}</div>
          <div className="result-author-label text-label-caps">
            {isMixed ? 'COLLABORATIVE AUTHORSHIP' : 'PRIMARY AUTHOR CLASSIFICATION'}
          </div>
        </div>

        {!isInsufficient && (
          <div className={`confidence-badge ${getConfidenceBadgeClass()}`}>
            <span className="material-symbols-outlined confidence-icon">
              {confidence === 'High' ? 'verified' : 'info'}
            </span>
            <span className="confidence-text">{confidence} CONFIDENCE</span>
          </div>
        )}
      </div>

      {/* Narrative Description */}
      <p className="result-description">{getDescription()}</p>

      {/* Signal Distribution Bar */}
      {!isInsufficient && (
        <div className="signal-section">
          <div className="signal-labels text-label-caps">
            <span className="signal-ai-label">AI SIGNAL ({formattedAiPercent}%)</span>
            <span className="signal-human-label">HUMAN SIGNAL ({formattedHumanPercent}%)</span>
          </div>
          <div className="signal-progress-bar">
            <div 
              className="signal-fill-ai" 
              style={{ width: `${Math.max(aiPercentage, 0)}%` }} 
              title={`AI Signal: ${formattedAiPercent}%`}
            />
            <div 
              className="signal-fill-human" 
              style={{ width: `${Math.max(humanPercentage, 0)}%` }} 
              title={`Human Signal: ${formattedHumanPercent}%`}
            />
          </div>
        </div>
      )}

      {/* Decision Score & Model Metadata */}
      <div className="result-metadata-row">
        <span className="metadata-item">
          <span className="metadata-label">Decision Score:</span>
          <span className="metadata-value font-mono">
            {typeof decisionScore === 'number' ? decisionScore.toFixed(4) : 'N/A'}
          </span>
        </span>
        <span className="metadata-item">
          <span className="metadata-label">Single-Pass:</span>
          <span className="metadata-value font-mono">{singlePrediction || 'N/A'}</span>
        </span>
      </div>

      {/* Disclaimer */}
      <p className="result-disclaimer">
        Confidence is derived from the model decision score heuristic, not a calibrated probability.
      </p>
    </div>
  );
}
