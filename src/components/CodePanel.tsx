import React from 'react';
import './CodePanel.css';

interface CodePanelProps {
  code: string;
  onChange: (code: string) => void;
  onApply: () => void;
  onReset: () => void;
  isDirty: boolean;
}

export const CodePanel: React.FC<CodePanelProps> = ({
  code,
  onChange,
  onApply,
  onReset,
  isDirty,
}) => {
  return (
    <div className="code-panel">
      <div className="code-panel-header">
        <span className="code-format-toggle">{'{}'} Format</span>
      </div>
      <div className="code-editor-wrapper">
        <textarea
          className="code-editor"
          value={code}
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
        />
        <div className="code-line-numbers">
          {code.split('\n').map((_, i) => (
            <div key={i} className="code-line-number">
              {i + 1}
            </div>
          ))}
        </div>
      </div>
      {isDirty && (
        <div className="code-dirty-notice">
          <span className="code-dirty-icon">&#9432;</span>
          Changes won't reflect until you click Apply
        </div>
      )}
      <div className="code-panel-footer">
        <div className="code-advanced">
          <span className="code-advanced-toggle">&#9662; Advanced</span>
          <span className="code-optional-label">Optional</span>
        </div>
        <div className="code-actions">
          <button className="code-btn code-btn-primary" onClick={onApply}>
            Run Query
          </button>
          <button className="code-btn code-btn-link" onClick={onReset}>
            Reset to last applied
          </button>
        </div>
      </div>
    </div>
  );
};
