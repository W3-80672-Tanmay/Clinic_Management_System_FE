import React, { useState } from 'react';
import { X, FileText, DollarSign, CheckCircle } from 'lucide-react';
import { invoicesApi } from '../../api/client';
import { Button } from './Button';
import { Input } from './Input';
import type { Appointment, Invoice } from '../../types';

interface GenerateInvoiceModalProps {
  appointment: Appointment;
  onClose: () => void;
  onSuccess: (invoice: Invoice) => void;
}

export const GenerateInvoiceModal: React.FC<GenerateInvoiceModalProps> = ({
  appointment,
  onClose,
  onSuccess,
}) => {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [invoice, setInvoice] = useState<Invoice | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(amount);
    if (!amount || isNaN(parsed) || parsed <= 0) {
      setError('Please enter a valid amount greater than 0.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const created = await invoicesApi.create({
        appointmentId: appointment.id,
        amount: parsed,
      });
      setInvoice(created);
      onSuccess(created);
    } catch {
      setError('Failed to generate invoice. It may have already been created for this appointment.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 200,
      background: 'rgba(8,12,20,0.85)', backdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px',
      animation: 'fadeIn 0.2s ease',
    }}>
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border-default)',
        borderRadius: 'var(--radius-xl)', width: '100%', maxWidth: '420px',
        boxShadow: '0 32px 80px rgba(0,0,0,0.6)',
        animation: 'fadeUp 0.3s ease',
      }}>
        {/* Header */}
        <div style={{
          padding: '24px 24px 20px', display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '36px', height: '36px', borderRadius: '10px',
              background: 'rgba(52,211,153,0.12)', border: '1px solid rgba(52,211,153,0.25)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-emerald)',
            }}>
              <FileText size={17} />
            </div>
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '17px', color: 'var(--text-primary)' }}>
                Generate Invoice
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '12px', marginTop: '2px' }}>
                Appointment #{appointment.id} · {appointment.doctorName}
              </p>
            </div>
          </div>
          <button onClick={onClose} style={{
            background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
            borderRadius: '8px', color: 'var(--text-secondary)', cursor: 'pointer',
            width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <X size={16} />
          </button>
        </div>

        {/* Success state */}
        {invoice ? (
          <div style={{ padding: '32px 24px', textAlign: 'center' }}>
            <div style={{
              width: '56px', height: '56px', borderRadius: '50%',
              background: 'rgba(52,211,153,0.12)', border: '2px solid rgba(52,211,153,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--accent-emerald)', margin: '0 auto 16px',
            }}>
              <CheckCircle size={26} />
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '18px', color: 'var(--text-primary)', marginBottom: '6px' }}>
              Invoice Created!
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '24px' }}>
              Invoice #{invoice.id} for ₹{invoice.amount.toLocaleString()} has been generated.
            </div>
            {/* Invoice summary card */}
            <div style={{
              background: 'var(--bg-elevated)', border: '1px solid var(--border-default)',
              borderRadius: 'var(--radius-md)', padding: '16px', textAlign: 'left',
              display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px',
            }}>
              {[
                { label: 'Invoice ID', value: `#${invoice.id}` },
                { label: 'Appointment', value: `#${invoice.appointmentId}` },
                { label: 'Amount', value: `₹${invoice.amount.toLocaleString()}` },
                { label: 'Created At', value: new Date(invoice.createdAt).toLocaleString() },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{label}</span>
                  <span style={{ fontSize: '13px', fontWeight: 600, fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>{value}</span>
                </div>
              ))}
            </div>
            <Button onClick={onClose} style={{ width: '100%' }}>Done</Button>
          </div>
        ) : (
          /* Form state */
          <form onSubmit={handleSubmit} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Appointment summary */}
            <div style={{
              background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)', padding: '14px 16px',
              display: 'flex', flexDirection: 'column', gap: '8px',
            }}>
              {[
                { label: 'Doctor', value: appointment.doctorName },
                { label: 'Patient ID', value: `#${appointment.patientId}` },
                { label: 'Status', value: appointment.status },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{label}</span>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>{value}</span>
                </div>
              ))}
            </div>

            {/* Amount input */}
            <Input
              label="Invoice Amount (₹)"
              type="number"
              placeholder="e.g. 500"
              min="1"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              icon={<DollarSign size={15} />}
            />

            {error && (
              <div style={{
                background: 'rgba(251,113,133,0.1)', border: '1px solid rgba(251,113,133,0.25)',
                borderRadius: 'var(--radius-md)', padding: '10px 14px',
                color: 'var(--accent-rose)', fontSize: '12px',
              }}>
                {error}
              </div>
            )}

            <div style={{ display: 'flex', gap: '12px' }}>
              <Button type="button" variant="secondary" onClick={onClose} style={{ flex: 1 }}>
                Cancel
              </Button>
              <Button type="submit" loading={loading} style={{ flex: 1 }}>
                Generate Invoice
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};