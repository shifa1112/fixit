import { useState } from 'react';
import { api } from '../api';

const LABELS = { open: 'Open', in_progress: 'In progress', resolved: 'Resolved' };

export default function ComplaintList({ complaints, isAdmin, token, onChanged }) {
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');

  const visible = complaints.filter((c) => filter === 'all' || c.status === filter);
  const options = Object.entries(LABELS).map(([value, label]) => (
    <option key={value} value={value}>{label}</option>
  ));

  async function changeStatus(id, status) {
    if (!window.confirm(`Change status to "${LABELS[status]}"?`)) return;
    setError('');
    try {
      await api(`/complaints/${id}/status`, { method: 'PATCH', body: { status }, token });
      onChanged();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <h2>{isAdmin ? 'All complaints' : 'My complaints'}</h2>
      <select value={filter} onChange={(e) => setFilter(e.target.value)}>
        <option value="all">All statuses</option>
        {options}
      </select>
      {error && <p className="error">{error}</p>}
      {visible.length === 0 && <p>No complaints to show.</p>}
      {visible.map((c) => (
        <article key={c._id}>
          <h3>{c.title}</h3>
          <p>{c.description}</p>
          <small>{c.category} · {c.location} · {c.priority} priority</small>
          {isAdmin ? (
            <select value={c.status} onChange={(e) => changeStatus(c._id, e.target.value)}>
              {options}
            </select>
          ) : (
            <strong>{LABELS[c.status]}</strong>
          )}
        </article>
      ))}
    </section>
  );
}
