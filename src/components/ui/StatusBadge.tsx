import React from 'react';
import type { AppointmentStatus } from '../../types';

interface BadgeProps {
  status: AppointmentStatus;
}

const config: Record<AppointmentStatus, { bg: string; color: string; dot: string; label: string }> = {
  Scheduled: { bg: 'rgba(56,189,248,0.12)', color: '#38BDF8', dot: '#38BDF8', label: 'Scheduled' },
  Completed: { bg: 'rgba(52,211,153,0.12)', color: '#34D399', dot: '#34D399', label: 'Completed' },
  Cancelled: { bg: 'rgba(251,113,133,0.12)', color: '#FB7185', dot: '#FB7185', label: 'Cancelled' },
};

export const StatusBadge: React.FC<BadgeProps> = ({ status }) => {
  const { bg, color, dot, label } = config[status];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '6px',
      background: bg, color, borderRadius: '99px',
      padding: '4px 10px', fontSize: '11px', fontWeight: 600,
      letterSpacing: '0.05em', fontFamily: 'var(--font-display)',
    }}>
      <span style={{
        width: '6px', height: '6px', borderRadius: '50%', background: dot,
        animation: status === 'Scheduled' ? 'pulse-ring 1.5s ease infinite' : undefined,
      }} />
      {label}
    </span>
  );
};
