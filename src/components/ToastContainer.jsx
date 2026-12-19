import React from 'react';
import { useAuth } from '../context/AuthContext';

export default function ToastContainer() {
  const { toasts } = useAuth();
  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type}`}>
          {t.message}
        </div>
      ))}
    </div>
  );
}
