import { Highlight } from '../shared/types';
import './content.css';

let popup: HTMLElement | null = null;
let feedbackTimeout: ReturnType<typeof setTimeout> | null = null;

const removePopup = () => {
  if (popup && popup.parentNode) {
    popup.remove();
    popup = null;
  }
};

const createPopup = () => {
  if (popup) return popup;
  const p = document.createElement('div');
  p.id = 'website-highlight-saver-popup';
  p.innerHTML = `
    <svg viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
    Save Highlight
  `;
  p.addEventListener('mousedown', (e) => {
    e.preventDefault(); // Prevent losing selection
    e.stopPropagation();
    saveSelection();
  });
  document.body.appendChild(p);
  popup = p;
  return p;
};

const showFeedback = (message: string, type: 'success' | 'error') => {
  // Remove any existing feedback
  const existingFeedback = document.getElementById('highlight-feedback');
  if (existingFeedback) {
    existingFeedback.remove();
  }
  if (feedbackTimeout) {
    clearTimeout(feedbackTimeout);
  }

  const feedback = document.createElement('div');
  feedback.id = 'highlight-feedback';
  feedback.textContent = message;
  feedback.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${type === 'success' ? '#10b981' : '#ef4444'};
    color: white;
    padding: 12px 16px;
    border-radius: 6px;
    font-size: 14px;
    z-index: 10000;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    animation: slideIn 0.3s ease-out;
  `;

  // Add animation
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
  `;
  document.head.appendChild(style);

  document.body.appendChild(feedback);

  // Auto-remove after 3 seconds
  feedbackTimeout = setTimeout(() => {
    if (feedback.parentNode) {
      feedback.remove();
    }
    if (style.parentNode) {
      style.remove();
    }
  }, 3000);
};

const showPopup = (rect: DOMRect) => {
  const p = createPopup();
  const scrollX = window.scrollX;
  const scrollY = window.scrollY;

  // Position above the selection
  let top = rect.top + scrollY - 40;
  let left = rect.left + scrollX;

  // Adjust if off-screen
  if (top < 0) top = rect.bottom + scrollY + 10;
  if (left < 0) left = 10;
  if (left + p.offsetWidth > document.body.clientWidth) {
    left = document.body.clientWidth - p.offsetWidth - 10;
  }

  p.style.top = `${top}px`;
  p.style.left = `${left}px`;
};

const getSelectionText = (): string => {
  const activeElement = document.activeElement as HTMLElement;

  // Handle inputs and textareas
  if (
    activeElement &&
    (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA')
  ) {
    const input = activeElement as HTMLInputElement | HTMLTextAreaElement;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    if (start !== null && end !== null && start !== end) {
      return input.value.substring(start, end).trim();
    }
  }

  // Handle standard selection
  const selection = window.getSelection();
  if (selection && !selection.isCollapsed) {
    return selection.toString().trim();
  }

  return '';
};

const handleSelectionChange = () => {
  const text = getSelectionText();
  if (!text) {
    removePopup();
    return;
  }

  try {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();

      // Check if rect is valid (width/height > 0)
      if (rect.width > 0 && rect.height > 0) {
        showPopup(rect);
        return;
      }
    }

    // Fallback for inputs/textareas where getBoundingClientRect on range might fail or be weird
    const activeElement = document.activeElement;
    if (
      activeElement &&
      (activeElement.tagName === 'INPUT' ||
        activeElement.tagName === 'TEXTAREA')
    ) {
      const rect = activeElement.getBoundingClientRect();
      showPopup(rect);
    }
  } catch (e) {
    console.error('Error getting selection rect:', e);
    removePopup();
  }
};

const saveSelection = async () => {
  const text = getSelectionText();
  if (!text) return;

  const highlight: Highlight = {
    id: crypto.randomUUID(),
    text: text,
    url: window.location.href,
    pageTitle: document.title,
    createdAt: Date.now(),
  };

  try {
    // Check if chrome.runtime is available
    if (!chrome.runtime?.id) {
      console.warn('Extension context invalidated. Please refresh the page.');
      alert('Extension was updated. Please refresh the page to continue using highlight features.');
      return;
    }

    const response = await chrome.runtime.sendMessage({
      type: 'SAVE_HIGHLIGHT',
      payload: highlight,
    });

    if (response && response.success) {
      removePopup();
      window.getSelection()?.removeAllRanges();
      console.log('Highlight saved:', highlight);
      
      // Show success feedback
      showFeedback('Highlight saved successfully!', 'success');
    }
  } catch (err) {
    console.error('Failed to save highlight:', err);
    
    // Handle specific extension context errors
    if (err instanceof Error && err.message?.includes('Extension context invalidated')) {
      alert('Extension was updated. Please refresh the page to continue using highlight features.');
    } else {
      showFeedback('Failed to save highlight. Please try again.', 'error');
    }
  }
};

// Debounce selection change
let timeout: ReturnType<typeof setTimeout>;
document.addEventListener('selectionchange', () => {
  clearTimeout(timeout);
  timeout = setTimeout(() => {
    // Wait for mouseup
  }, 200);
});

document.addEventListener('mouseup', () => {
  setTimeout(handleSelectionChange, 10);
});

document.addEventListener('keyup', (e) => {
  if (e.key === 'Shift' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    setTimeout(handleSelectionChange, 10);
  }
});

// Hide popup on click elsewhere
document.addEventListener('mousedown', (e) => {
  if (popup && !popup.contains(e.target as Node)) {
    removePopup();
  }
});

// Check extension context periodically and show warning if needed
let contextCheckInterval: ReturnType<typeof setInterval> | null = null;

const startContextCheck = () => {
  if (contextCheckInterval) {
    clearInterval(contextCheckInterval);
  }
  
  contextCheckInterval = setInterval(() => {
    if (!chrome.runtime?.id) {
      console.warn('Extension context invalidated. Extension features will not work.');
      removePopup();
      if (contextCheckInterval) {
        clearInterval(contextCheckInterval);
        contextCheckInterval = null;
      }
    }
  }, 5000); // Check every 5 seconds
};

// Start context checking when content script loads
startContextCheck();

// Clean up on page unload
window.addEventListener('beforeunload', () => {
  if (contextCheckInterval) {
    clearInterval(contextCheckInterval);
    contextCheckInterval = null;
  }
  if (feedbackTimeout) {
    clearTimeout(feedbackTimeout);
  }
});
