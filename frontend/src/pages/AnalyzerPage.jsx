import React from 'react';
import CodeEditor from '../components/CodeEditor';
import './AnalyzerPage.css';

export default function AnalyzerPage({ code, setCode, onAnalyze, isLoading }) {
  return (
    <div className="analyzer-page">
      {/* Hero Section */}
      <section className="analyzer-hero">
        <h1 className="hero-title font-display">
          Detect the fingerprints of AI-generated code.
        </h1>
        <p className="hero-subtitle">
          Analyze source-code patterns to estimate Human, AI, or Mixed authorship with chunk-level forensics.
        </p>
      </section>

      {/* Code Editor Container */}
      <CodeEditor 
        code={code}
        setCode={setCode}
        onAnalyze={onAnalyze}
        isLoading={isLoading}
      />
    </div>
  );
}
