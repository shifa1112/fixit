import { useState } from 'react';
import { api } from '../api';

export default function AuthForm({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const path = isRegister ? '/auth/register' : '/auth/login';
      onLogin(await api(path, { method: 'POST', body: form }));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <main>
      <h1>FixIt</h1>
      <form onSubmit={submit}>
        <h2>{isRegister ? 'Register' : 'Log in'}</h2>
        {isRegister && (
          <input name="name" placeholder="Name" value={form.name} onChange={change} required />
        )}
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={change} required />
        <input
          name="password"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={change}
          minLength={isRegister ? 8 : undefined}
          required
        />
        {error && <p className="error">{error}</p>}
        <button disabled={busy}>{busy ? 'Please wait...' : 'Submit'}</button>
      </form>
      <button onClick={() => { setIsRegister(!isRegister); setError(''); }}>
        {isRegister ? 'I already have an account' : 'Create an account'}
      </button>
    </main>
  );
}
