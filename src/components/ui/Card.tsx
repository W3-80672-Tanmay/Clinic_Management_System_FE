import React from 'react';

interface CardProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
  glow?: boolean;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({ children, style, glow, onClick }) => (
  <div
    onClick={onClick}
    style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-lg)',
      padding: '24px',
      boxShadow: glow ? '0 0 32px rgba(56,189,248,0.08), var(--shadow-card)' : 'var(--shadow-card)',
      transition: 'all var(--transition)',
      cursor: onClick ? 'pointer' : 'default',
      ...style,
    }}
    onMouseEnter={onClick ? (e) => {
      (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border-default)';
      (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)';
    } : undefined}
    onMouseLeave={onClick ? (e) => {
      (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border-subtle)';
      (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
    } : undefined}
  >
    {children}
  </div>
);
