import React, { useEffect } from 'react';
import './Toast.css';

interface ToastProps {
  message: string;
  onUndo?: () => void;
  onClose: () => void;
  duration?: number;
}

const Toast: React.FC<ToastProps> = ({
  message,
  onUndo,
  onClose,
  duration = 5000,
}) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [onClose, duration]);

  return (
    <div className="toast-container">
      <div className="toast-message">{message}</div>
      {onUndo && (
        <button className="toast-undo-btn" onClick={onUndo}>
          Undo
        </button>
      )}
    </div>
  );
};

export default Toast;
