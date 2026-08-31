import React from 'react';
import './Navbar.css';

export default function Navbar({ activeTab, onTabChange, onOpenAbout }) {
  return (
    <header className="navbar-header">
      <div className="navbar-container">
        {/* Brand */}
        <div className="navbar-brand-section">
          <a 
            href="#" 
            className="navbar-logo-link"
            onClick={(e) => {
              e.preventDefault();
              onTabChange('analyzer');
            }}
          >
            <div className="navbar-logo-icon">
              <img src="/logo.png" alt="CodeAuth Logo" className="logo-img" />
            </div>
            <span className="navbar-brand-name">CodeAuth</span>
          </a>

          {/* Navigation Links */}
          <nav className="navbar-nav">
            <button
              className={`nav-link ${activeTab === 'analyzer' ? 'active' : ''}`}
              onClick={() => onTabChange('analyzer')}
            >
              Analyzer
            </button>
            <button
              className={`nav-link ${activeTab === 'about' ? 'active' : ''}`}
              onClick={onOpenAbout}
            >
              About
            </button>
          </nav>
        </div>

        {/* External Actions */}
        <div className="navbar-actions">
          <a
            href="https://github.com/Siddhi-S-Thakur/CodeAuth-Code-Authorship-Detector"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-github"
          >
            <span className="material-symbols-outlined icon-code">code</span>
            <span>GitHub Repo</span>
          </a>
        </div>
      </div>
    </header>
  );
}
