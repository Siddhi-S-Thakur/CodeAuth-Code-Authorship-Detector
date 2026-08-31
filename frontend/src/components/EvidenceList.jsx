import React from 'react';
import './EvidenceList.css';

/**
 * Helper to match heuristic evidence strings to appropriate icons, subtitles, and signal bias
 */
function parseEvidenceItem(item) {
  const text = item.toLowerCase();

  if (text.includes('comment') && text.includes('low')) {
    return {
      icon: 'chat_bubble_outline',
      title: 'Low Comment Ratio',
      subtitle: 'Density of explanatory comments is lower than typical human baselines.',
      isAI: true,
    };
  }

  if (text.includes('comment') && (text.includes('high') || text.includes('relatively high'))) {
    return {
      icon: 'chat',
      title: 'High Comment Density',
      subtitle: 'Frequent explanatory comment lines characteristic of manual human documentation.',
      isAI: false,
    };
  }

  if (text.includes('snake_case') && text.includes('more frequent')) {
    return {
      icon: 'text_fields',
      title: 'Strict snake_case Naming',
      subtitle: 'Consistent PEP-8 standard snake_case naming across variables and functions.',
      isAI: true,
    };
  }

  if (text.includes('camelcase') && text.includes('more frequent')) {
    return {
      icon: 'title',
      title: 'CamelCase Identifier Preference',
      subtitle: 'CamelCase identifiers are predominantly utilized over snake_case.',
      isAI: true,
    };
  }

  if (text.includes('descriptive')) {
    return {
      icon: 'psychology',
      title: 'Descriptive Identifiers',
      subtitle: 'Above-average identifier character length indicative of expressive variable naming.',
      isAI: true,
    };
  }

  if (text.includes('single-character') || text.includes('single_char')) {
    return {
      icon: 'spellcheck',
      title: 'Single-Character Variables',
      subtitle: 'Multiple single-letter loop/temporary variables common in concise human coding.',
      isAI: false,
    };
  }

  if (text.includes('digit')) {
    return {
      icon: 'pin',
      title: 'Identifiers with Digits',
      subtitle: 'Presence of numbered variable or function suffixes.',
      isAI: false,
    };
  }

  if (text.includes('large code')) {
    return {
      icon: 'data_object',
      title: 'Extensive Code Sample',
      subtitle: 'Sufficient sample size (20+ lines) providing robust statistical signal.',
      isAI: true,
    };
  }

  // Default fallback
  return {
    icon: 'search',
    title: item,
    subtitle: 'Heuristic pattern detected in code structure.',
    isAI: true,
  };
}

export default function EvidenceList({ evidence = [] }) {
  return (
    <section className="evidence-section">
      <div className="evidence-header">
        <span className="material-symbols-outlined evidence-header-icon">science</span>
        <h3 className="text-label-caps">HEURISTIC EVIDENCE</h3>
      </div>

      <div className="evidence-cards-container">
        {evidence && evidence.length > 0 ? (
          evidence.map((item, index) => {
            const parsed = parseEvidenceItem(item);
            return (
              <div
                key={index}
                className={`evidence-card glass-panel ${parsed.isAI ? 'evidence-ai' : 'evidence-human'}`}
              >
                <div className={`evidence-icon-wrapper ${parsed.isAI ? 'icon-ai' : 'icon-human'}`}>
                  <span className="material-symbols-outlined">{parsed.icon}</span>
                </div>
                <div className="evidence-content">
                  <h4 className="evidence-title">{parsed.title}</h4>
                  <p className="evidence-subtitle">{parsed.subtitle}</p>
                </div>
              </div>
            );
          })
        ) : (
          <div className="evidence-empty glass-panel">
            <span className="material-symbols-outlined empty-icon">lightbulb</span>
            <p>No extreme handcrafted heuristic outliers were detected for this snippet. Classification is driven primarily by character n-gram TF-IDF patterns.</p>
          </div>
        )}
      </div>
    </section>
  );
}
