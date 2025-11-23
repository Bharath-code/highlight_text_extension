import React, { useCallback, useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { getGeminiApiKey, setGeminiApiKey } from '../shared/storage';
import './options.css';

const Options = () => {
  const [apiKey, setApiKey] = useState('');
  const [status, setStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const loadKey = useCallback(async () => {
    const key = await getGeminiApiKey();
    if (key) setApiKey(key);
  }, []);

  useEffect(() => {
    loadKey();
  }, [loadKey]);

  const handleSave = async () => {
    try {
      await setGeminiApiKey(apiKey.trim());
      setStatus({ type: 'success', message: 'Gemini API Key saved successfully.' });
      setTimeout(() => setStatus(null), 3000);
    } catch (error) {
      console.error('Error saving key:', error);
      setStatus({ type: 'error', message: 'Failed to save Gemini API Key.' });
    }
  };

  return (
    <div className="container">
      <h1>⚙️ Extension Settings</h1>

      <div className="form-group">
        <label htmlFor="apiKey">Gemini API Key</label>
        <input
          id="apiKey"
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="AIza..."
        />
        <p className="helper-text">
          Your Gemini API key is stored locally in your browser and is only used to
          generate summaries. We never send your data to any other server.
          <br /><br />
          <strong>How to get a Gemini API key:</strong>
          <br />1. Go to <a href="https://makersuite.google.com/app/apikey" target="_blank" rel="noopener noreferrer">Google AI Studio</a>
          <br />2. Sign in with your Google account
          <br />3. Click "Create API Key"
          <br />4. Copy the key and paste it here
        </p>
      </div>

      <button className="save-btn" onClick={handleSave} disabled={!apiKey}>
        Save Settings
      </button>

      {status && <div className={`toast ${status.type}`}>{status.message}</div>}
    </div>
  );
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Options />
  </React.StrictMode>
);
