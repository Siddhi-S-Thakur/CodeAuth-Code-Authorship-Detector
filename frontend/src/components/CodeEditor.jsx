import React, { useState, useRef, useEffect } from 'react';
import './CodeEditor.css';

const EXAMPLES = [
  {
    id: 'ai-python',
    label: 'AI-Generated Example (Python)',
    code: `def calculate_average(numbers: list[float]) -> float:
    """
    Calculates the arithmetic mean of a list of numbers.
    """
    if not numbers:
        return 0.0
        
    total = sum(numbers)
    return total / len(numbers)

# Example usage
result = calculate_average([10.0, 20.0, 30.0])
print(f"Average: {result}")`
  },
  {
    id: 'human-python',
    label: 'Human-Written Example (Python)',
    code: `def do_parse(s):
    # idk why this breaks sometimes lol
    if s == "":
        return None
    
    parts = s.split(",")
    res = []
    for x in parts:
        # quick cleanup
        t = x.strip()
        if len(t) > 0:
            res.append(int(t))
    return res`
  },
  {
    id: 'mixed-python',
    label: 'Mixed Authorship Example (Python)',
    code: `def process_data_stream(stream, batch_size=100):
    # Optimized for high-throughput batching
    batches = [stream[i:i + batch_size] for i in range(0, len(stream), batch_size)]
    return batches

def log_error(msg):
    # quick patch for logging bug
    print("ERR: " + str(msg))

class StreamProcessor:
    def __init__(self, config: dict):
        self._config = config
        self._cache = {}
        self._is_active = True

    def run(self):
        return [self.process_item(x) for x in self._cache]`
  }
];

export default function CodeEditor({ code, setCode, onAnalyze, isLoading }) {
  const textareaRef = useRef(null);
  const [showExamples, setShowExamples] = useState(false);

  const lines = code.split('\n');
  const lineCount = lines.length;

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      const newCode = code.substring(0, start) + '    ' + code.substring(end);
      setCode(newCode);
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 4;
        }
      }, 0);
    }
  };

  const handleLoadExample = (example) => {
    setCode(example.code);
    setShowExamples(false);
  };

  const handleClear = () => {
    setCode('');
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  return (
    <div className="editor-wrapper">
      {/* Editor Container */}
      <div className="editor-container">
        {/* Editor Header */}
        <div className="editor-header">
          <div className="editor-header-left">
            <span className="material-symbols-outlined editor-terminal-icon">terminal</span>
            <span className="editor-filename">main.py</span>
          </div>
          <div className="editor-header-right">
            <span className="editor-lang-badge">Source Code</span>
            <span className="editor-line-counter">{lineCount} {lineCount === 1 ? 'line' : 'lines'}</span>
            {code.length > 0 && (
              <button 
                className="editor-clear-btn" 
                onClick={handleClear} 
                title="Clear code"
                disabled={isLoading}
              >
                <span className="material-symbols-outlined">delete_sweep</span>
              </button>
            )}
          </div>
        </div>

        {/* Editor Body with Gutter */}
        <div className="editor-body">
          {/* Line number gutter */}
          <div className="editor-gutter" aria-hidden="true">
            {lines.map((_, index) => (
              <span key={index} className="gutter-line-number">
                {index + 1}
              </span>
            ))}
          </div>

          {/* Textarea input */}
          <div className="editor-textarea-wrapper">
            <textarea
              ref={textareaRef}
              className="editor-textarea"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="// Paste or write source code here to analyze..."
              spellCheck="false"
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              disabled={isLoading}
            />
          </div>
        </div>
      </div>

      {/* Editor Action Bar */}
      <div className="editor-actions-row">
        <div className="example-dropdown-wrapper">
          <button 
            type="button"
            className="btn-load-example"
            onClick={() => setShowExamples(!showExamples)}
            disabled={isLoading}
          >
            <span className="material-symbols-outlined example-icon">
              {showExamples ? 'expand_less' : 'history'}
            </span>
            <span>Load Example</span>
          </button>

          {showExamples && (
            <div className="example-menu glass-panel">
              <div className="example-menu-header">Select a benchmark snippet:</div>
              {EXAMPLES.map((ex) => (
                <button
                  key={ex.id}
                  className="example-item"
                  onClick={() => handleLoadExample(ex)}
                >
                  <span className="material-symbols-outlined example-item-icon">code</span>
                  <span>{ex.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <button 
          className="btn-primary btn-analyze"
          onClick={onAnalyze}
          disabled={isLoading || !code.trim()}
        >
          <span>Analyze Code</span>
          <span className="material-symbols-outlined">arrow_forward</span>
        </button>
      </div>

      {/* Trust Footer */}
      <div className="editor-trust-footer">
        <p className="trust-disclaimer">
          Your code is analyzed by the CodeAuth TF-IDF + SGD pipeline and is not presented as definitive forensic proof of authorship.
        </p>
      </div>
    </div>
  );
}
