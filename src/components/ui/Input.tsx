import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({ label, error, icon, style, ...props }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {label && (
        <label style={{
          fontSize: '11px', fontWeight: 600, letterSpacing: '0.08em',
          textTransform: 'uppercase', color: 'var(--text-secondary)',
          fontFamily: 'var(--font-display)',
        }}>
          {label}
        </label>
      )}
      <div style={{ position: 'relative' }}>
        {icon && (
          <span style={{
            position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)',
            color: 'var(--text-muted)', display: 'flex', alignItems: 'center',
          }}>
            {icon}
          </span>
        )}
        <input
          style={{
            width: '100%',
            height: '42px',
            background: 'var(--bg-elevated)',
            border: `1px solid ${error ? 'var(--accent-rose)' : 'var(--border-default)'}`,
            borderRadius: 'var(--radius-md)',
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-body)',
            fontSize: '14px',
            padding: icon ? '0 14px 0 38px' : '0 14px',
            outline: 'none',
            transition: 'all var(--transition)',
            ...style,
          }}
          onFocus={(e) => {
            (e.target as HTMLInputElement).style.borderColor = 'var(--accent-primary)';
            (e.target as HTMLInputElement).style.boxShadow = '0 0 0 3px rgba(56,189,248,0.1)';
          }}
          onBlur={(e) => {
            (e.target as HTMLInputElement).style.borderColor = error ? 'var(--accent-rose)' : 'var(--border-default)';
            (e.target as HTMLInputElement).style.boxShadow = 'none';
          }}
          {...props}
        />
      </div>
      {error && (
        <span style={{ fontSize: '11px', color: 'var(--accent-rose)' }}>{error}</span>
      )}
    </div>
  );
};
