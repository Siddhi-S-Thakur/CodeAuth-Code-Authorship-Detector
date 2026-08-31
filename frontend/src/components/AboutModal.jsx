import React from 'react';
import './AboutModal.css';

export default function AboutModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="material-symbols-outlined modal-header-icon">info</span>
            <h2 className="modal-title">About CodeAuth</h2>
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="modal-body">
          <section className="modal-section">
            <h3 className="section-title">🧠 Machine Learning Architecture</h3>
            <p>
              CodeAuth uses a <strong>Character-level TF-IDF (3–5 n-grams, 100k features)</strong> representation paired with a <strong>Stochastic Gradient Descent (SGD) linear classifier with hinge loss</strong>.
            </p>
            <p>
              Trained on the balanced <strong>CodeMirage</strong> dataset across 10 programming languages (C, CPP, C#, Go, HTML, Java, JavaScript, PHP, Python, Ruby) and multiple generative AI models (Claude, DeepSeek, Gemini, GPT, Llama, o3, Qwen).
            </p>
          </section>

          <section className="modal-section">
            <h3 className="section-title">🔍 Chunk-Level Forensics & Mixed Authorship</h3>
            <p>
              Files are split into fixed <strong>5-line chunks</strong> (requiring at least 2 non-empty lines) and evaluated independently.
            </p>
            <ul>
              <li><strong>AI:</strong> &ge; 70% of chunks classified as AI</li>
              <li><strong>Human:</strong> &ge; 70% of chunks classified as Human</li>
              <li><strong>Mixed:</strong> Neither class reaches 70%</li>
            </ul>
          </section>

          <section className="modal-section">
            <h3 className="section-title">💡 Heuristic Evidence Observations</h3>
            <p>
              Alongside statistical classification, CodeAuth extracts rule-based handcrafted features (comment density, naming conventions like snake_case vs camelCase, identifier length, digit frequency) to provide human-interpretable contextual signals.
            </p>
          </section>

          <section className="modal-section warning-section">
            <h3 className="section-title text-warning">⚠️ Important Limitations</h3>
            <p>
              Code authorship detection is inherently probabilistic. Very short snippets can be misclassified, and the system estimates statistical pattern similarity rather than providing definitive forensic proof of human or AI authorship.
            </p>
          </section>
        </div>

        {/* Modal Footer */}
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
