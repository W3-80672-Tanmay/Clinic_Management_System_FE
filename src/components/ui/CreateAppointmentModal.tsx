import React, { useState, useEffect } from 'react';
import { X, User, Stethoscope, Clock } from 'lucide-react';
import { patientsApi, appointmentsApi } from '../../api/client';
import { Button } from './Button';
import { Input } from './Input';
import type { Patient } from '../../types';

interface CreateAppointmentModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

const KNOWN_IDS_KEY = 'cms_appt_ids';

// Keep the raw datetime-local string separate from the ISO payload
interface FormState {
  patientId: number;
  doctorName: string;
  dateTimeLocal: string; // value bound to the input  e.g. "2026-03-25T10:00"
}

export const CreateAppointmentModal: React.FC<CreateAppointmentModalProps> = ({ onClose, onSuccess }) => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [form, setForm] = useState<FormState>({ patientId: 0, doctorName: '', dateTimeLocal: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    patientsApi.getAll().then(setPatients).catch(() => setError('Failed to load patients'));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.patientId || !form.doctorName || !form.dateTimeLocal) {
      setError('All fields are required.');
      return;
    }

    // Convert local datetime string → ISO 8601 only at submit time
    const appointmentDate = new Date(form.dateTimeLocal).toISOString();

    setLoading(true);
    setError('');
    try {
      const created = await appointmentsApi.create({
        patientId: form.patientId,
        doctorName: form.doctorName,
        appointmentDate,
      });

      // Save the new appointment ID to localStorage so the list page can fetch it
      const existing: number[] = JSON.parse(localStorage.getItem(KNOWN_IDS_KEY) ?? '[]');
      if (!existing.includes(created.id)) {
        localStorage.setItem(KNOWN_IDS_KEY, JSON.stringify([...existing, created.id]));
      }

      onSuccess();
      onClose();
    } catch {
      setError('Failed to create appointment. Please try again.');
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
        borderRadius: 'var(--radius-xl)', width: '100%', maxWidth: '460px',
        boxShadow: '0 32px 80px rgba(0,0,0,0.6)',
        animation: 'fadeUp 0.3s ease',
      }}>
        {/* Header */}
        <div style={{
          padding: '24px 24px 20px', display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)',
        }}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '18px', color: 'var(--text-primary)' }}>
              New Appointment
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '12px', marginTop: '2px' }}>
              Schedule a patient appointment
            </p>
          </div>
          <button onClick={onClose} style={{
            background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
            borderRadius: '8px', color: 'var(--text-secondary)', cursor: 'pointer',
            width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all var(--transition)',
          }}>
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Patient select */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{
              fontSize: '11px', fontWeight: 600, letterSpacing: '0.08em',
              textTransform: 'uppercase', color: 'var(--text-secondary)', fontFamily: 'var(--font-display)',
            }}>
              Patient
            </label>
            <div style={{ position: 'relative' }}>
              <User size={15} style={{
                position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)',
                color: 'var(--text-muted)', pointerEvents: 'none',
              }} />
              <select
                value={form.patientId}
                onChange={(e) => setForm({ ...form, patientId: Number(e.target.value) })}
                style={{
                  width: '100%', height: '42px', background: 'var(--bg-elevated)',
                  border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)',
                  color: form.patientId === 0 ? 'var(--text-muted)' : 'var(--text-primary)',
                  fontFamily: 'var(--font-body)', fontSize: '14px',
                  padding: '0 14px 0 38px', outline: 'none', cursor: 'pointer', appearance: 'none',
                }}
              >
                <option value={0}>Select a patient...</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} — {p.mobileNumber}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Doctor Name */}
          <Input
            label="Doctor Name"
            placeholder="Dr. Smith"
            value={form.doctorName}
            onChange={(e) => setForm({ ...form, doctorName: e.target.value })}
            icon={<Stethoscope size={15} />}
          />

          {/* Date & Time — bind directly to dateTimeLocal string, no conversion here */}
          <Input
            label="Appointment Date & Time"
            type="datetime-local"
            value={form.dateTimeLocal}
            min={new Date().toISOString().slice(0, 16)}
            onChange={(e) => setForm({ ...form, dateTimeLocal: e.target.value })}
            icon={<Clock size={15} />}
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

          <div style={{ display: 'flex', gap: '12px', paddingTop: '4px' }}>
            <Button type="button" variant="secondary" onClick={onClose} style={{ flex: 1 }}>
              Cancel
            </Button>
            <Button type="submit" loading={loading} style={{ flex: 1 }}>
              Create Appointment
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};