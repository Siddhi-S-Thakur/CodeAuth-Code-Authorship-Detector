import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LoadingState from './components/LoadingState';
import ErrorState from './components/ErrorState';
import AboutModal from './components/AboutModal';
import AnalyzerPage from './pages/AnalyzerPage';
import ResultsPage from './pages/ResultsPage';
import { analyzeCode } from './api/predict';
import './App.css';

const DEFAULT_SAMPLE_CODE = `def calculate_average(numbers: list[float]) -> float:
    """
    Calculates the arithmetic mean of a list of numbers.
    """
    if not numbers:
        return 0.0
        
    total = sum(numbers)
    return total / len(numbers)

# Example usage
result = calculate_average([10.0, 20.0, 30.0])`;

export default function App() {
  const [activeTab, setActiveTab] = useState('analyzer');
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  // Core state machine: 'input' | 'loading' | 'results' | 'error'
  const [view, setView] = useState('input');
  const [code, setCode] = useState(DEFAULT_SAMPLE_CODE);
  const [resultData, setResultData] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const handleAnalyze = async () => {
    if (!code || !code.trim()) return;

    setView('loading');
    setErrorMessage('');

    try {
      const data = await analyzeCode(code);
      setResultData(data);
      setView('results');
    } catch (err) {
      setErrorMessage(err.message || 'Unable to connect to the prediction API.');
      setView('error');
    }
  };

  const handleNewScan = () => {
    setView('input');
  };

  const handleRetry = () => {
    setView('input');
  };

  return (
    <div className="app-layout">
      {/* Fixed Top Navigation */}
      <Navbar
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          if (tab === 'analyzer') setView('input');
        }}
        onOpenAbout={() => setIsAboutOpen(true)}
      />

      {/* Main Content Viewport */}
      <main className="app-main">
        <div className="app-container">
          {view === 'input' && (
            <AnalyzerPage
              code={code}
              setCode={setCode}
              onAnalyze={handleAnalyze}
              isLoading={false}
            />
          )}

          {view === 'loading' && <LoadingState />}

          {view === 'results' && resultData && (
            <ResultsPage
              data={resultData}
              onNewScan={handleNewScan}
            />
          )}

          {view === 'error' && (
            <ErrorState
              error={errorMessage}
              onRetry={handleRetry}
            />
          )}
        </div>
      </main>

      {/* Footer */}
      <Footer onOpenAbout={() => setIsAboutOpen(true)} />

      {/* About & ML Modal */}
      <AboutModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
      />
    </div>
  );
}
