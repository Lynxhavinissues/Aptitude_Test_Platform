import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const TEST_TOTAL_MARKS = 100;
const TEST_DURATION_MINUTES = 90;

export default function StudentLobby() {
  const { api, user, addToast } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState({
    count: 0,
    totalMarks: TEST_TOTAL_MARKS,
    durationMinutes: TEST_DURATION_MINUTES,
  });
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);

  const fetchSummary = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api('/api/test/questions');
      setSummary({
        count: data.count,
        totalMarks: TEST_TOTAL_MARKS,
        durationMinutes: TEST_DURATION_MINUTES,
      });
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [api, addToast]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  const handleStartTest = async () => {
    setStarting(true);
    try {
      const data = await api('/api/test/start', { method: 'POST' });
      const el = document.documentElement;
      if (el.requestFullscreen && !document.fullscreenElement) {
        el.requestFullscreen().catch(() => {});
      }
      addToast(data.message || 'Test started!', 'success');
      navigate('/test', { state: data });
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setStarting(false);
    }
  };

  return (
    <section className="view">
      <div className="lobby-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h2>Ready to Start the Test?</h2>
              <p className="muted">Active questions uploaded by the admin appear here instantly.</p>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={fetchSummary}>
              Refresh
            </button>
          </div>

          <div className="stats-row">
            <div className="stat-box">
              <span className="stat-value">{loading ? '—' : summary.count}</span>
              <span className="stat-label">Questions</span>
            </div>
            <div className="stat-box">
              <span className="stat-value">{loading ? '—' : summary.totalMarks}</span>
              <span className="stat-label">Total Marks</span>
            </div>
            <div className="stat-box">
              <span className="stat-value">{loading ? '—' : summary.durationMinutes}</span>
              <span className="stat-label">Minutes</span>
            </div>
          </div>

          {!loading && summary.count === 0 && (
            <div className="notice notice-warn">
              No active MCQs have been uploaded yet. Please wait for the admin to upload questions,
              then click <strong>Refresh</strong>.
            </div>
          )}

          <div className="lobby-actions">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              disabled={loading || summary.count === 0 || starting}
              onClick={handleStartTest}
            >
              {starting ? 'Starting...' : 'Start Test Now'}
            </button>
          </div>
        </div>

        <div className="card">
          <h3>Your Profile</h3>
          <dl className="profile-list">
            {[
              ['Name', user?.name],
              ['College', user?.collegeName],
              ['Degree', user?.degree],
              ['Department', user?.department],
              ['Email', user?.email],
              ['Phone', user?.phoneNumber],
              ['Programming', user?.programmingProficiency],
            ].map(([label, val]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{val || '—'}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
