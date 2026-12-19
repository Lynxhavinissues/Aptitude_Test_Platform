import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function ResultPage() {
  const navigate = useNavigate();

  return (
    <section className="view">
      <div className="card result-card">
        <div className="result-badge">Test Submitted</div>
        <h2>Test completed!</h2>
        <p className="muted mb-16">Thank you for completing the assessment.</p>

        <button type="button" className="btn btn-primary" onClick={() => navigate('/lobby')}>
          Back to Lobby
        </button>
      </div>
    </section>
  );
}
