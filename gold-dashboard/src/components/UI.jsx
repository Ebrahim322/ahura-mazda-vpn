import { useEffect, useRef } from 'react';
import { X, ArrowUpLeft } from 'lucide-react';
import { formatNumber } from '../data/market';

export function Card({ children, className = '', id }) {
  return <section id={id} className={`card ${className}`}>{children}</section>;
}

export function CardHeader({ title, subtitle, icon: Icon, action, className = '' }) {
  return (
    <div className={`card-header ${className}`}>
      <div className="card-heading">
        {Icon && <span className="card-heading-icon"><Icon size={18} /></span>}
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>
      {action && <div className="card-action">{action}</div>}
    </div>
  );
}

export function Badge({ children, tone = 'neutral', dot = false, className = '' }) {
  return (
    <span className={`badge badge-${tone} ${className}`}>
      {dot && <span className="badge-dot" />}
      {children}
    </span>
  );
}

export function ProgressBar({ value, tone = 'gold', label, showValue = false }) {
  return (
    <div className="progress-wrap">
      {(label || showValue) && (
        <div className="progress-label">
          <span>{label}</span>
          {showValue && <bdi>{formatNumber(value)}%</bdi>}
        </div>
      )}
      <div className="progress-track" aria-label={`${value} درصد`}>
        <span className={`progress-fill progress-${tone}`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
      </div>
    </div>
  );
}

export function ScoreGauge({ score, label = 'امتیاز ترکیبی', size = 'normal' }) {
  const circumference = 251.2;
  const offset = circumference - (Math.min(score, 100) / 100) * circumference;
  const tone = score >= 58 ? 'var(--green)' : score < 45 ? 'var(--red)' : 'var(--gold)';
  return (
    <div className={`score-gauge score-gauge-${size}`}>
      <svg viewBox="0 0 200 122" role="img" aria-label={`${label}: ${score} از 100`}>
        <path className="gauge-track" d="M 20 105 A 80 80 0 0 1 180 105" pathLength={circumference} />
        <path
          className="gauge-value"
          d="M 20 105 A 80 80 0 0 1 180 105"
          pathLength={circumference}
          stroke={tone}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="gauge-copy">
        <strong><bdi>{formatNumber(score)}</bdi><small>/100</small></strong>
        <span>{label}</span>
      </div>
    </div>
  );
}

export function Sparkline({ values, tone = 'gold', width = 110, height = 38 }) {
  if (!values?.length) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const points = values.map((value, index) => {
    const x = (index / (values.length - 1)) * width;
    const y = height - 3 - ((value - min) / range) * (height - 6);
    return `${x},${y}`;
  }).join(' ');
  const color = tone === 'green' ? 'var(--green)' : tone === 'red' ? 'var(--red)' : 'var(--gold)';
  return (
    <svg className="sparkline" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function TextButton({ children, onClick, icon = true, className = '' }) {
  return (
    <button type="button" className={`text-button ${className}`} onClick={onClick}>
      {children}
      {icon && <ArrowUpLeft size={15} />}
    </button>
  );
}

export function Modal({ title, subtitle, children, onClose, size = 'medium' }) {
  const closeRef = useRef(null);
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className={`modal modal-${size}`} role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-header">
          <div>
            <h2 id="modal-title">{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button ref={closeRef} className="icon-button" type="button" onClick={onClose} aria-label="بستن پنجره">
            <X size={20} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

export function Toast({ message, onClose }) {
  useEffect(() => {
    const timer = window.setTimeout(onClose, 3500);
    return () => window.clearTimeout(timer);
  }, [onClose]);
  return (
    <div className="toast" role="status">
      <span className="toast-check">✓</span>
      <span>{message}</span>
      <button type="button" onClick={onClose} aria-label="بستن"><X size={16} /></button>
    </div>
  );
}

export function DemoNotice({ compact = false }) {
  return (
    <div className={`demo-notice ${compact ? 'demo-notice-compact' : ''}`}>
      <span className="demo-notice-icon">i</span>
      <p><strong>محیط تحلیل نمایشی</strong>{!compact && ' — قیمت‌ها، اخبار و داده‌های کلان برای نمایش عملکرد برنامه‌اند و قیمت بازار واقعی نیستند.'}</p>
    </div>
  );
}
