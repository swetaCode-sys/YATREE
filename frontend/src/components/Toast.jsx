import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function Toast({ message, type = 'info', onClose }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      onClose();
    }, 3500);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  const icons = {
    success: <CheckCircle2 size={18} color="#15803D" />,
    error: <AlertCircle size={18} color="#DC2626" />,
    info: <Info size={18} color="#D97706" />
  };

  return (
    <div style={{
      position: 'fixed',
      bottom: '2rem',
      right: '2rem',
      zIndex: 3000,
      background: '#FFFFFF',
      borderRadius: '12px',
      padding: '0.85rem 1.25rem',
      boxShadow: '0 10px 30px rgba(42, 30, 23, 0.18)',
      border: '1px solid rgba(200, 90, 23, 0.2)',
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      animation: 'fadeIn 0.3s ease'
    }}>
      {icons[type]}
      <span style={{ fontSize: '0.92rem', fontWeight: 500, color: '#2A1E17' }}>{message}</span>
      <button 
        onClick={onClose} 
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6B5E55', padding: '2px' }}
      >
        <X size={16} />
      </button>
    </div>
  );
}
