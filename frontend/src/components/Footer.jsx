import React from 'react';
import './Footer.css';

export default function Footer({ onOpenAbout }) {
  return (
    <footer className="footer-section">
      <div className="footer-container">
        <div className="footer-left">
          <span className="footer-brand">CodeAuth</span>
          <span className="footer-copy">
            © 2024 CodeAuth Analysis Systems. For research & forensic assistance only.
          </span>
        </div>
        <div className="footer-links">
          <button onClick={onOpenAbout} className="footer-link-btn">About & Model</button>
          <a
            href="https://github.com/Siddhi-S-Thakur/CodeAuth-Code-Authorship-Detector/blob/main/README.md"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-link"
          >
            Documentation
          </a>
          <a
            href="http://127.0.0.1:8000/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-link"
          >
            API Docs
          </a>
        </div>
      </div>
    </footer>
  );
}
