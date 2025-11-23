import React, { useCallback, useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { Highlight } from '../shared/types';
import SummarizeModal from './components/SummarizeModal';
import Toast from './components/Toast';
import './index.css';

const App = () => {
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [toast, setToast] = useState<{
    message: string;
    undoData?: Highlight;
  } | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [summaryError, setSummaryError] = useState<string | undefined>(
    undefined
  );
  const [showSummaryModal, setShowSummaryModal] = useState(false);

  const fetchHighlights = useCallback(async () => {
    try {
      const response = await chrome.runtime.sendMessage({
        type: 'GET_HIGHLIGHTS',
      });
      if (response && response.success) {
        setHighlights(response.data);
      }
    } catch (error) {
      console.error('Error fetching highlights:', error);
    }
  }, []);

  useEffect(() => {
    fetchHighlights();
  }, [fetchHighlights]);

  const handleDelete = async (id: string) => {
    const highlightToDelete = highlights.find((h) => h.id === id);
    if (!highlightToDelete) return;

    // Optimistic update
    setHighlights((prev) => prev.filter((h) => h.id !== id));

    try {
      const response = await chrome.runtime.sendMessage({
        type: 'DELETE_HIGHLIGHT',
        payload: { id },
      });
      if (response && response.success) {
        setToast({
          message: 'Highlight deleted.',
          undoData: highlightToDelete,
        });
      } else {
        // Revert if failed
        setHighlights((prev) =>
          [highlightToDelete, ...prev].sort((a, b) => b.createdAt - a.createdAt)
        );
      }
    } catch (error) {
      console.error('Error deleting highlight:', error);
      setHighlights((prev) =>
        [highlightToDelete, ...prev].sort((a, b) => b.createdAt - a.createdAt)
      );
    }
  };

  const handleUndo = async () => {
    if (!toast?.undoData) return;

    const highlightToRestore = toast.undoData;
    setToast(null);

    // Optimistic restore
    setHighlights((prev) =>
      [highlightToRestore, ...prev].sort((a, b) => b.createdAt - a.createdAt)
    );

    try {
      await chrome.runtime.sendMessage({
        type: 'SAVE_HIGHLIGHT',
        payload: highlightToRestore,
      });
    } catch (error) {
      console.error('Error restoring highlight:', error);
      // Revert if failed
      setHighlights((prev) =>
        prev.filter((h) => h.id !== highlightToRestore.id)
      );
    }
  };

  const handleSummarize = async () => {
    setShowSummaryModal(true);
    setIsSummarizing(true);
    setSummaryError(undefined);
    setSummary(null);

    try {
      const response = await chrome.runtime.sendMessage({
        type: 'SUMMARIZE_HIGHLIGHTS',
      });
      if (response && response.success) {
        setSummary(response.data);
      } else {
        setSummaryError(response.error || 'Failed to generate summary.');
      }
    } catch (error) {
      console.error('Error summarizing:', error);
      setSummaryError((error as Error).message || 'An error occurred.');
    } finally {
      setIsSummarizing(false);
    }
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    // Less than 24 hours
    if (diff < 24 * 60 * 60 * 1000) {
      if (diff < 60 * 60 * 1000) {
        const mins = Math.floor(diff / (60 * 1000));
        return `${mins}m ago`;
      }
      const hours = Math.floor(diff / (60 * 60 * 1000));
      return `${hours}h ago`;
    }

    return date.toLocaleDateString();
  };

  return (
    <div className="container">
      <header className="header">
        <h1>Website Highlight Saver</h1>
      </header>

      <div className="highlight-list">
        {highlights.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📄</div>
            <p>No highlights saved yet.</p>
            <p style={{ fontSize: '12px', marginTop: '8px' }}>
              Select any text on any website → click "Save Highlight"
            </p>
          </div>
        ) : (
          highlights.map((highlight) => (
            <div key={highlight.id} className="highlight-card">
              <div className="highlight-text" title={highlight.text}>
                "{highlight.text}"
              </div>
              <div className="highlight-meta">
                <a
                  href={highlight.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="highlight-url"
                  title={highlight.url}
                >
                  {new URL(highlight.url).hostname}
                </a>
                <div
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <span>{formatTime(highlight.createdAt)}</span>
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(highlight.id)}
                    title="Delete"
                  >
                    🗑
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <footer className="footer">
        <button
          className="summarize-btn"
          disabled={highlights.length === 0}
          onClick={handleSummarize}
        >
          Summarize Highlights
        </button>
      </footer>

      {toast && (
        <Toast
          message={toast.message}
          onUndo={toast.undoData ? handleUndo : undefined}
          onClose={() => setToast(null)}
        />
      )}

      {showSummaryModal && (
        <SummarizeModal
          summary={summary || ''}
          isLoading={isSummarizing}
          error={summaryError}
          onClose={() => setShowSummaryModal(false)}
        />
      )}
    </div>
  );
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
