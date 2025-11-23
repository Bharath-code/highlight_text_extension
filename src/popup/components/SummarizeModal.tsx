import React from 'react';
import './SummarizeModal.css';

interface SummarizeModalProps {
  summary: string;
  isLoading: boolean;
  error?: string;
  onClose: () => void;
}

const SummarizeModal: React.FC<SummarizeModalProps> = ({
  summary,
  isLoading,
  error,
  onClose,
}) => {
  const handleCopy = () => {
    navigator.clipboard.writeText(summary);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>AI Summary</h2>
          <button className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="modal-body">
          {isLoading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Generating summary...</p>
            </div>
          ) : error ? (
            <div className="error-state">
              <p>{error}</p>
            </div>
          ) : (
            <div className="summary-content">
              {summary.split('\n').map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          )}
        </div>

        {!isLoading && !error && (
          <div className="modal-footer">
            <button className="copy-btn" onClick={handleCopy}>
              Copy to Clipboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SummarizeModal;
