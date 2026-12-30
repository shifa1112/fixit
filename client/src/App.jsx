import { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import AuthForm from './components/AuthForm';
import ComplaintForm from './components/ComplaintForm';
import ComplaintList from './components/ComplaintList';
import Dashboard from './components/Dashboard';

// sessionStorage keeps the user logged in after a page refresh
const savedSession = () => {
  try {
    const saved = JSON.parse(sessionStorage.getItem('fixit') || 'null');
    if (!saved || typeof saved !== 'object') return null;
    return saved;
  } catch {
    sessionStorage.removeItem('fixit');
    return null;
  }
};

export default function App() {
  const [session, setSession] = useState(savedSession);
  const [complaints, setComplaints] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('Dashboard');

  function saveSession(data) {
    sessionStorage.setItem('fixit', JSON.stringify(data));
    setSession(data);
  }

  const logout = useCallback(() => {
    sessionStorage.removeItem('fixit');
    setSession(null);
    setComplaints([]);
    setTab('Dashboard');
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

  const tabs = isAdmin
    ? ['Dashboard', 'Complaints']
    : ['Dashboard', 'New complaint', 'Complaints'];

  function handleCreated() {
    loadComplaints();
    setTab('Complaints');
  }

  return (
    <main>
      <header>
        <h1>FixIt</h1>
        <span>{session.user.name} ({session.user.role})</span>
        <button onClick={logout}>Log out</button>
      </header>

      <nav>
        {tabs.map((name) => (
          <button key={name} className={tab === name ? 'active' : ''} onClick={() => setTab(name)}>
            {name}
          </button>
        ))}
      </nav>

      {error && <p className="error">{error}</p>}
      {loading && <p>Loading...</p>}

      {tab === 'Dashboard' && <Dashboard complaints={complaints} />}
      {tab === 'New complaint' && <ComplaintForm token={session.token} onCreated={handleCreated} />}
      {tab === 'Complaints' && (
        <ComplaintList
          complaints={complaints}
          isAdmin={isAdmin}
          token={session.token}
          onChanged={loadComplaints}
        />
      )}
    </main>
  );
}
