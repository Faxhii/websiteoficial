import { useState } from 'react';
import { useAdminAuth } from './context/AdminAuthContext';

export default function AdminLogin() {
  const { signIn } = useAdminAuth();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await signIn(email.trim(), password);
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        {/* Header */}
        <div className="admin-login-header">
          <span className="admin-login-brand">SWIN</span>
          <span className="admin-login-sub">Admin Panel</span>
          <h1 className="admin-login-title">Sign In</h1>
          <p className="admin-login-desc">
            Enter your Supabase account credentials
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="admin-form">
          <div className="admin-form-group">
            <label className="admin-label" htmlFor="admin-email">Email</label>
            <input
              id="admin-email"
              type="email"
              className="admin-input"
              placeholder="admin@youremail.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>
          <div className="admin-form-group">
            <label className="admin-label" htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              className="admin-input"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          {error && (
            <div style={{
              padding: '12px 14px',
              background: 'rgba(231,76,60,0.1)',
              border: '1px solid rgba(231,76,60,0.25)',
              borderRadius: 7,
              fontSize: 13,
              color: 'var(--admin-error)',
            }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            className="admin-btn admin-btn-primary"
            disabled={loading}
            style={{ padding: '13px', fontSize: 14, borderRadius: 8 }}
          >
            {loading ? 'Signing in…' : 'Sign In to Admin'}
          </button>
        </form>

        <p style={{ fontSize: 12, color: 'var(--admin-muted)', textAlign: 'center' }}>
          Use your Supabase auth credentials. The same ones you use for the Partner Dashboard.
        </p>
      </div>
    </div>
  );
}
