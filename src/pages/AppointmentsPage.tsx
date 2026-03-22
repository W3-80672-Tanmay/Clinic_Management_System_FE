import React, { useState, useEffect, useCallback } from 'react';
import { format, parseISO } from 'date-fns';
import { Plus, Calendar, Stethoscope, Filter, FileText } from 'lucide-react';
import { appointmentsApi } from '../api/client';
import { AppLayout } from '../components/layout/AppLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { StatusBadge } from '../components/ui/StatusBadge';
import { CreateAppointmentModal } from '../components/ui/CreateAppointmentModal';
import { GenerateInvoiceModal } from '../components/ui/GenerateInvoiceModal';
import type { Appointment, AppointmentStatus, Invoice } from '../types';

const INVOICED_IDS_KEY = 'cms_invoiced_appt_ids';

export const AppointmentsPage: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [invoiceAppt, setInvoiceAppt] = useState<Appointment | null>(null);
  const [invoicedIds, setInvoicedIds] = useState<number[]>(() =>
    JSON.parse(localStorage.getItem(INVOICED_IDS_KEY) ?? '[]')
  );

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      // Pass dates only when set — backend filters by clinicId from JWT automatically
      const data = await appointmentsApi.getAll(
        dateFrom || undefined,
        dateTo || undefined
      );
      setAppointments(data);
    } catch {
      setError('Failed to load appointments.');
    } finally {
      setLoading(false);
    }
  }, [dateFrom, dateTo]);

  // Fetch on mount and whenever date filters change
  useEffect(() => { loadAppointments(); }, [loadAppointments]);

  const handleStatusUpdate = async (appt: Appointment, status: AppointmentStatus) => {
    setUpdatingId(appt.id);
    try {
      const updated = await appointmentsApi.updateStatus(appt.id, {
        status,
        rowVersion: appt.rowVersion,
      });
      setAppointments((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
    } catch {
      alert('Conflict: This appointment was updated by someone else. Please refresh.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleInvoiceSuccess = (invoice: Invoice) => {
    const updated = [...invoicedIds, invoice.appointmentId];
    setInvoicedIds(updated);
    localStorage.setItem(INVOICED_IDS_KEY, JSON.stringify(updated));
  };

  const handleClearFilter = () => {
    setDateFrom('');
    setDateTo('');
  };

  return (
    <AppLayout
      title="Appointments"
      subtitle={`${appointments.length} appointment${appointments.length !== 1 ? 's' : ''} found`}
      actions={
        <Button onClick={() => setShowModal(true)}>
          <Plus size={15} />
          New Appointment
        </Button>
      }
    >
      {/* Filter Bar */}
      <Card style={{ marginBottom: '24px', padding: '16px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '16px', flexWrap: 'wrap' }}>
          <Filter size={16} color="var(--text-muted)" style={{ marginBottom: '10px' }} />
          <div style={{ flex: 1, minWidth: '150px' }}>
            <Input
              label="From"
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </div>
          <div style={{ flex: 1, minWidth: '150px' }}>
            <Input
              label="To"
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>
          <Button variant="ghost" onClick={handleClearFilter} size="sm">
            Clear
          </Button>
          <Button onClick={loadAppointments} loading={loading} variant="secondary" size="sm">
            Refresh
          </Button>
        </div>
      </Card>

      {/* Error */}
      {error && (
        <div style={{
          background: 'rgba(251,113,133,0.1)', border: '1px solid rgba(251,113,133,0.25)',
          borderRadius: 'var(--radius-md)', padding: '12px 16px',
          color: 'var(--accent-rose)', fontSize: '13px', marginBottom: '20px',
        }}>
          {error}
        </div>
      )}

      {/* List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
          <div style={{
            width: '32px', height: '32px', border: '2px solid var(--border-default)',
            borderTopColor: 'var(--accent-primary)', borderRadius: '50%',
            animation: 'spin 0.7s linear infinite', margin: '0 auto 12px',
          }} />
          Loading appointments...
        </div>
      ) : appointments.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '80px 24px',
          background: 'var(--bg-card)', border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-lg)', animation: 'fadeIn 0.3s ease',
        }}>
          <Calendar size={40} color="var(--text-muted)" style={{ marginBottom: '16px' }} />
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '16px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
            {dateFrom || dateTo ? 'No appointments in this date range' : 'No appointments yet'}
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '20px' }}>
            {dateFrom || dateTo ? 'Try adjusting or clearing the date filter' : 'Create your first appointment to get started'}
          </div>
          {!dateFrom && !dateTo && (
            <Button onClick={() => setShowModal(true)}>
              <Plus size={14} /> New Appointment
            </Button>
          )}
          {(dateFrom || dateTo) && (
            <Button variant="secondary" onClick={handleClearFilter}>
              Clear Filter
            </Button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {appointments.map((appt, i) => {
            const alreadyInvoiced = invoicedIds.includes(appt.id);
            return (
              <div
                key={appt.id}
                style={{
                  background: 'var(--bg-card)', border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-lg)', padding: '18px 22px',
                  display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap',
                  animation: `fadeUp 0.3s ease ${i * 0.05}s both`,
                  transition: 'border-color var(--transition)',
                }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border-default)'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border-subtle)'; }}
              >
                {/* Icon */}
                <div style={{
                  width: '40px', height: '40px', borderRadius: '10px', flexShrink: 0,
                  background: 'rgba(129,140,248,0.1)', border: '1px solid rgba(129,140,248,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-secondary)',
                }}>
                  <Stethoscope size={18} />
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: '160px' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)' }}>
                    {appt.doctorName}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Patient #{appt.patientId} · ID #{appt.id}
                  </div>
                </div>

                {/* Date */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', fontSize: '12px', minWidth: '160px' }}>
                  <Calendar size={13} />
                  {format(parseISO(appt.appointmentDate), 'MMM dd, yyyy · h:mm a')}
                </div>

                {/* Status */}
                <StatusBadge status={appt.status} />

                {/* Actions */}
                <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                  {appt.status === 'Scheduled' && (
                    <>
                      <Button
                        size="sm"
                        variant="ghost"
                        loading={updatingId === appt.id}
                        onClick={() => handleStatusUpdate(appt, 'Completed')}
                        style={{ color: 'var(--accent-emerald)', borderColor: 'rgba(52,211,153,0.25)' }}
                      >
                        Complete
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        loading={updatingId === appt.id}
                        onClick={() => handleStatusUpdate(appt, 'Cancelled')}
                      >
                        Cancel
                      </Button>
                    </>
                  )}

                  {appt.status === 'Completed' && (
                    alreadyInvoiced ? (
                      <span style={{
                        display: 'inline-flex', alignItems: 'center', gap: '5px',
                        padding: '5px 10px', borderRadius: '8px', fontSize: '11px',
                        fontFamily: 'var(--font-display)', fontWeight: 600,
                        background: 'rgba(52,211,153,0.08)', color: 'var(--accent-emerald)',
                        border: '1px solid rgba(52,211,153,0.2)',
                      }}>
                        <FileText size={12} />
                        Invoiced
                      </span>
                    ) : (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setInvoiceAppt(appt)}
                        style={{ color: 'var(--accent-amber)', borderColor: 'rgba(251,191,36,0.25)' }}
                      >
                        <FileText size={13} />
                        Invoice
                      </Button>
                    )
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <CreateAppointmentModal
          onClose={() => setShowModal(false)}
          onSuccess={loadAppointments}
        />
      )}

      {invoiceAppt && (
        <GenerateInvoiceModal
          appointment={invoiceAppt}
          onClose={() => setInvoiceAppt(null)}
          onSuccess={handleInvoiceSuccess}
        />
      )}
    </AppLayout>
  );
};