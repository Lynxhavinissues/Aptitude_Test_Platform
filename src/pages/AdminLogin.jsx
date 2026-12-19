import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AdminLogin() {
  const { api, setSession, addToast } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = await api('/api/auth/host/login', {
        method: 'POST',
        body: { email: email.trim(), password },
      });
      setSession(data.token, data.user);
      addToast('Admin console ready.', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="view">
      <div className="auth-hero">
        <h1>Admin Login</h1>
        <p>Sign in with your administrator credentials to manage MCQs, students, and results.</p>
      </div>

      <div className="card auth-card">
        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="h-email">Admin Email</label>
            <input
              id="h-email"
              type="email"
              placeholder="admin@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="h-password">Password</label>
            <input
              id="h-password"
              type="password"
              placeholder="Enter admin password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign In to Admin Panel'}
          </button>
        </form>
      </div>
    </section>
  );
}
