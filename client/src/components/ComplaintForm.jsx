import { useState } from 'react';
import { api } from '../api';

const EMPTY = { title: '', description: '', category: 'water', location: '', priority: 'medium' };

export default function ComplaintForm({ token, onCreated }) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/complaints', { method: 'POST', body: form, token });
      setForm(EMPTY);
      onCreated();
    } catch (err) {
      setError(err.message); // includes the duplicate warning
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <h2>New complaint</h2>
      <input name="title" placeholder="Title" value={form.title} onChange={change} maxLength={100} required />
      <textarea name="description" placeholder="Description" value={form.description} onChange={change} maxLength={1000} required />
      <input name="location" placeholder="Location, e.g. Block A" value={form.location} onChange={change} required />
      <select name="category" value={form.category} onChange={change}>
        <option value="water">Water</option>
        <option value="electricity">Electricity</option>
        <option value="cleaning">Cleaning</option>
        <option value="other">Other</option>
      </select>
      <select name="priority" value={form.priority} onChange={change}>
        <option value="low">Low priority</option>
        <option value="medium">Medium priority</option>
        <option value="high">High priority</option>
      </select>
      {error && <p className="error">{error}</p>}
      <button disabled={busy}>{busy ? 'Saving...' : 'Submit complaint'}</button>
    </form>
  );
}
