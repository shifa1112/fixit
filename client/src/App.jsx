import { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import AuthForm from './components/AuthForm';
import ComplaintForm from './components/ComplaintForm';
import ComplaintList from './components/ComplaintList';

// sessionStorage keeps the user logged in after a page refresh
const savedSession = () => JSON.parse(sessionStorage.getItem('fixit') || 'null');

export default function App() {
  const [session, setSession] = useState(savedSession);
  const [complaints, setComplaints] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function saveSession(data) {
    sessionStorage.setItem('fixit', JSON.stringify(data));
    setSession(data);
  }

  const logout = useCallback(() => {
    sessionStorage.removeItem('fixit');
    setSession(null);
    setComplaints([]);
  }, []);

  const loadComplaints = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    setError('');
    try {
      setComplaints(await api('/complaints', { token: session.token }));
    } catch (err) {
      if (err.status === 401) logout(); // token expired
      else setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [session, logout]);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  if (!session) return <AuthForm onLogin={saveSession} />;

  const isAdmin = session.user.role === 'admin';

  return (
    <main>
      <header>
        <h1>FixIt</h1>
        <span>{session.user.name} ({session.user.role})</span>
        <button onClick={logout}>Log out</button>
      </header>

      {!isAdmin && <ComplaintForm token={session.token} onCreated={loadComplaints} />}

      {error && <p className="error">{error}</p>}
      {loading && <p>Loading...</p>}
      <ComplaintList
        complaints={complaints}
        isAdmin={isAdmin}
        token={session.token}
        onChanged={loadComplaints}
      />
    </main>
  );
}
