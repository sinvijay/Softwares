import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
});

function setAuthToken(token) {
  if (token) {
    API.defaults.headers.common.Authorization = `Bearer ${token}`;
    localStorage.setItem('accessToken', token);
  } else {
    delete API.defaults.headers.common.Authorization;
    localStorage.removeItem('accessToken');
  }
}

function getStoredToken() {
  return localStorage.getItem('accessToken');
}

function AuthPage({ mode, onSubmit, loading, error, theme, onToggleTheme }) {
  const [form, setForm] = useState({ username: '', email: '', password: '', password2: '' });

  const title = mode === 'signup' ? 'Create your account' : 'Welcome back';
  const subtitle = mode === 'signup'
    ? 'Start shipping with an enterprise-ready identity flow.'
    : 'Sign in to manage your workspace and security posture.';

  const handleChange = (e) => {
    setForm((current) => ({ ...current, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <div className="page-shell">
      <div className="auth-card">
        <div className="brand-panel">
          <div className="brand-topline">
            <span className="eyebrow">Acme Secure Portal</span>
            <button type="button" className="theme-toggle" onClick={onToggleTheme}>
              {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
            </button>
          </div>
          <h1>Operate your business with confidence.</h1>
          <p>
            Secure access, role-aware dashboards, and trusted workflows for modern teams.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-header">
            <h2>{title}</h2>
            <p>{subtitle}</p>
          </div>

          {mode === 'signup' ? (
            <label>
              Username
              <input name="username" placeholder="choose a username" onChange={handleChange} value={form.username} required />
            </label>
          ) : null}

          {mode === 'signup' ? (
            <label>
              Work email
              <input type="email" name="email" placeholder="you@company.com" onChange={handleChange} value={form.email} required />
            </label>
          ) : (
            <label>
              Username or email
              <input name="username" placeholder="your username" onChange={handleChange} value={form.username} required />
            </label>
          )}

          <label>
            Password
            <input type="password" name="password" placeholder="Enter a strong password" onChange={handleChange} value={form.password} required />
          </label>

          {mode === 'signup' ? (
            <label>
              Confirm password
              <input type="password" name="password2" placeholder="Repeat your password" onChange={handleChange} value={form.password2} required />
            </label>
          ) : null}

          {error ? <div className="error-box">{error}</div> : null}

          <button className="primary-button" type="submit" disabled={loading}>
            {loading ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'}
          </button>

          <div className="switch-copy">
            {mode === 'signup' ? 'Already have an account?' : 'Need an account?'}{' '}
            <Link to={mode === 'signup' ? '/login' : '/signup'}>
              {mode === 'signup' ? 'Sign in' : 'Create one'}
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

function Dashboard({ user, onLogout, theme, onToggleTheme }) {
  const stats = useMemo(() => [
    { label: 'Active sessions', value: '14' },
    { label: 'Security score', value: '98%' },
    { label: 'Team uptime', value: '99.99%' },
  ], []);

  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <div>
          <div className="brand-dot">A</div>
          <div>
            <h3>Acme Secure Portal</h3>
            <small>Executive Control Layer</small>
          </div>
        </div>
        <nav>
          <a href="#">Overview</a>
          <a href="#">Activity</a>
          <a href="#">Reports</a>
          <a href="#">Settings</a>
        </nav>
        <div className="sidebar-actions">
          <button type="button" className="theme-toggle compact" onClick={onToggleTheme}>
            {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
          </button>
          <button className="ghost-button" onClick={onLogout}>Log out</button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header gradient-header">
          <div>
            <span className="eyebrow">Live workspace</span>
            <h1>Welcome back, {user?.username || 'Operator'}.</h1>
          </div>
          <div className="status-pill">Protected</div>
        </header>

        <section className="stats-grid">
          {stats.map((item) => (
            <article className="stat-card" key={item.label}>
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </article>
          ))}
        </section>

        <section className="activity-card">
          <h2>Operations snapshot</h2>
          <ul>
            <li>Zero critical alerts in the last 24 hours.</li>
            <li>Multi-factor authentication enabled for all admins.</li>
            <li>Latest deployment passed production preflight checks.</li>
          </ul>
        </section>
      </main>
    </div>
  );
}

function ProtectedRoute({ user, children }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [error, setError] = useState('');
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const token = getStoredToken();
    if (token) {
      setAuthToken(token);
      API.get('/me/')
        .then((response) => setUser(response.data))
        .catch(() => {
          setAuthToken(null);
          setUser(null);
        });
    }
  }, []);

  const handleSignup = async (form) => {
    setAuthLoading(true);
    setError('');
    try {
      await API.post('/register/', {
        username: form.username,
        email: form.email,
        password: form.password,
        password2: form.password2,
      });
      navigate('/login');
    } catch (err) {
      const messages = err.response?.data;
      const combined = Object.values(messages || {}).flat().join(' ');
      setError(combined || 'Signup failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = async (form) => {
    setAuthLoading(true);
    setError('');
    try {
      const response = await API.post('/login/', {
        username: form.username,
        password: form.password,
      });
      setAuthToken(response.data.access);
      const me = await API.get('/me/');
      setUser(me.data);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    setAuthToken(null);
    setUser(null);
    navigate('/login');
  };

  return (
    <Routes>
      <Route
        path="/signup"
        element={
          <AuthPage
            mode="signup"
            onSubmit={handleSignup}
            loading={authLoading}
            error={error}
            theme={theme}
            onToggleTheme={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
          />
        }
      />
      <Route
        path="/login"
        element={
          <AuthPage
            mode="login"
            onSubmit={handleLogin}
            loading={authLoading}
            error={error}
            theme={theme}
            onToggleTheme={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
          />
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute user={user}>
            <Dashboard
              user={user}
              onLogout={handleLogout}
              theme={theme}
              onToggleTheme={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
            />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
    </Routes>
  );
}
