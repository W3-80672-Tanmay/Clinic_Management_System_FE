import React, { useState, useEffect } from 'react';
import { format, subMonths } from 'date-fns';
import { TrendingUp, Calendar, CheckCircle, XCircle, DollarSign, RefreshCw } from 'lucide-react';
import { dashboardApi } from '../api/client';
import { AppLayout } from '../components/layout/AppLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import type { RevenueSummary } from '../types';

interface MetricCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  index: number;
}

const MetricCard: React.FC<MetricCardProps> = ({ label, value, icon, color, index }) => (
  <div style={{
    background: 'var(--bg-card)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-lg)',
    padding: '24px',
    position: 'relative',
    overflow: 'hidden',
    animation: `fadeUp 0.4s ease ${index * 0.08}s both`,
  }}>
    <div style={{
      position: 'absolute', top: 0, left: 0, right: 0, height: '2px',
      background: `linear-gradient(90deg, ${color}, transparent)`,
    }} />
    <div style={{
      width: '40px', height: '40px', borderRadius: '10px',
      background: `${color}18`, border: `1px solid ${color}30`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color, marginBottom: '16px',
    }}>
      {icon}
    </div>
    <div style={{ fontSize: '28px', fontWeight: 800, fontFamily: 'var(--font-display)', color: 'var(--text-primary)', lineHeight: 1 }}>
      {value}
    </div>
    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '6px', letterSpacing: '0.04em' }}>
      {label}
    </div>
  </div>
);

export const DashboardPage: React.FC = () => {
  const [from, setFrom] = useState(format(subMonths(new Date(), 1), 'yyyy-MM-dd'));
  const [to, setTo] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [summary, setSummary] = useState<RevenueSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchSummary = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await dashboardApi.getRevenueSummary(from, to);
      setSummary(data);
    } catch {
      setError('Failed to load revenue summary.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSummary(); }, []);

  const completionRate = summary && summary.totalAppointments > 0
    ? Math.round((summary.completedAppointments / summary.totalAppointments) * 100)
    : 0;

  return (
    <AppLayout
      title="Revenue Dashboard"
      subtitle="Track your clinic's financial performance"
      actions={
        <Button onClick={fetchSummary} loading={loading} variant="secondary" size="sm">
          <RefreshCw size={14} />
          Refresh
        </Button>
      }
    >
      {/* Date Filter */}
      <Card style={{ marginBottom: '28px', padding: '20px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '16px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '160px' }}>
            <Input label="From Date" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div style={{ flex: 1, minWidth: '160px' }}>
            <Input label="To Date" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          <Button onClick={fetchSummary} loading={loading}>
            Apply Filter
          </Button>
        </div>
      </Card>

      {error && (
        <div style={{
          background: 'rgba(251,113,133,0.1)', border: '1px solid rgba(251,113,133,0.25)',
          borderRadius: 'var(--radius-md)', padding: '12px 16px',
          color: 'var(--accent-rose)', fontSize: '13px', marginBottom: '24px',
        }}>
          {error}
        </div>
      )}

      {/* Metrics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        <MetricCard
          label="Total Revenue"
          value={summary ? `₹${summary.totalRevenue.toLocaleString()}` : '—'}
          icon={<DollarSign size={18} />}
          color="#38BDF8"
          index={0}
        />
        <MetricCard
          label="Total Appointments"
          value={summary?.totalAppointments ?? '—'}
          icon={<Calendar size={18} />}
          color="#818CF8"
          index={1}
        />
        <MetricCard
          label="Completed"
          value={summary?.completedAppointments ?? '—'}
          icon={<CheckCircle size={18} />}
          color="#34D399"
          index={2}
        />
        <MetricCard
          label="Cancelled"
          value={summary?.cancelledAppointments ?? '—'}
          icon={<XCircle size={18} />}
          color="#FB7185"
          index={3}
        />
      </div>

      {/* Completion Rate Bar */}
      {summary && (
        <Card glow style={{ animation: 'fadeUp 0.4s ease 0.32s both' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <TrendingUp size={18} color="var(--accent-primary)" />
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)' }}>
              Completion Rate
            </span>
            <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '24px', color: 'var(--accent-emerald)' }}>
              {completionRate}%
            </span>
          </div>
          <div style={{ height: '8px', background: 'var(--bg-elevated)', borderRadius: '99px', overflow: 'hidden' }}>
            <div style={{
              height: '100%', borderRadius: '99px',
              background: 'linear-gradient(90deg, #34D399, #38BDF8)',
              width: `${completionRate}%`,
              transition: 'width 0.8s cubic-bezier(0.4,0,0.2,1)',
              boxShadow: '0 0 12px rgba(52,211,153,0.4)',
            }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '11px', color: 'var(--text-muted)' }}>
            <span>0%</span>
            <span>100%</span>
          </div>
        </Card>
      )}
    </AppLayout>
  );
};
