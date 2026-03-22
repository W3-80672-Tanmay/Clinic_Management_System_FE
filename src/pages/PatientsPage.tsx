import React, { useState, useEffect } from 'react';
import { Plus, User, Phone, Search } from 'lucide-react';
import { patientsApi } from '../api/client';
import { AppLayout } from '../components/layout/AppLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import type { Patient, CreatePatientPayload } from '../types';

export const PatientsPage: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CreatePatientPayload>({ name: '', mobileNumber: '' });
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try { setPatients(await patientsApi.getAll()); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const filtered = patients.filter((p) =>
    p.name.toLowerCase().includes(query.toLowerCase()) ||
    p.mobileNumber.includes(query)
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.mobileNumber) { setError('All fields required.'); return; }
    setCreating(true); setError('');
    try {
      const p = await patientsApi.create(form);
      setPatients((prev) => [...prev, p]);
      setForm({ name: '', mobileNumber: '' });
      setShowForm(false);
    } catch { setError('Failed to create patient.'); }
    finally { setCreating(false); }
  };

  return (
    <AppLayout
      title="Patients"
      subtitle={`${patients.length} registered patient${patients.length !== 1 ? 's' : ''}`}
      actions={
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus size={15} />
          Add Patient
        </Button>
      }
    >
      {/* Add Form */}
      {showForm && (
        <Card style={{ marginBottom: '24px', animation: 'fadeUp 0.3s ease' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '15px', color: 'var(--text-primary)', marginBottom: '20px' }}>
            New Patient
          </h3>
          <form onSubmit={handleCreate}>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '16px' }}>
              <div style={{ flex: 1, minWidth: '200px' }}>
                <Input label="Full Name" placeholder="John Doe" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} icon={<User size={15} />} />
              </div>
              <div style={{ flex: 1, minWidth: '200px' }}>
                <Input label="Mobile Number" placeholder="9876543210" value={form.mobileNumber} onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })} icon={<Phone size={15} />} />
              </div>
            </div>
            {error && <div style={{ color: 'var(--accent-rose)', fontSize: '12px', marginBottom: '12px' }}>{error}</div>}
            <div style={{ display: 'flex', gap: '10px' }}>
              <Button type="submit" loading={creating}>Save Patient</Button>
              <Button type="button" variant="secondary" onClick={() => { setShowForm(false); setError(''); }}>Cancel</Button>
            </div>
          </form>
        </Card>
      )}

      {/* Search */}
      <div style={{ marginBottom: '20px' }}>
        <Input placeholder="Search by name or mobile..." value={query} onChange={(e) => setQuery(e.target.value)} icon={<Search size={15} />} />
      </div>

      {/* List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
          <div style={{ width: '32px', height: '32px', border: '2px solid var(--border-default)', borderTopColor: 'var(--accent-primary)', borderRadius: '50%', animation: 'spin 0.7s linear infinite', margin: '0 auto 12px' }} />
          Loading patients...
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 24px', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)' }}>
          <User size={36} color="var(--text-muted)" style={{ marginBottom: '12px' }} />
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '6px' }}>
            {query ? 'No patients match your search' : 'No patients yet'}
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
            {!query && 'Add your first patient to get started'}
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
          {filtered.map((p, i) => (
            <div key={p.id} style={{
              background: 'var(--bg-card)', border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-lg)', padding: '20px',
              display: 'flex', alignItems: 'center', gap: '14px',
              animation: `fadeUp 0.3s ease ${i * 0.04}s both`,
              transition: 'border-color var(--transition)',
            }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border-default)'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border-subtle)'; }}
            >
              <div style={{
                width: '44px', height: '44px', borderRadius: '12px', flexShrink: 0,
                background: 'linear-gradient(135deg, rgba(56,189,248,0.2), rgba(129,140,248,0.2))',
                border: '1px solid rgba(56,189,248,0.2)', display: 'flex',
                alignItems: 'center', justifyContent: 'center', color: 'var(--accent-primary)',
                fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '16px',
              }}>
                {p.name.charAt(0).toUpperCase()}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {p.name}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)', fontSize: '12px', marginTop: '2px' }}>
                  <Phone size={11} />
                  {p.mobileNumber}
                </div>
              </div>
              <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', letterSpacing: '0.05em' }}>
                #{p.id}
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
};
