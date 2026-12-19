import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

function scaleToHundred(score, totalMarks) {
  const total = Number(totalMarks);
  if (!total || Number.isNaN(total)) return 0;
  const rounded = Math.round(((Number(score) / total) * 100) * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/\.?0+$/, '');
}

export default function ResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state?.result;

  if (!result) {
    return (
      <section className="view">
        <div className="card result-card">
          <h2>No result to display</h2>
          <p className="muted mb-16">Go back to your lobby to view past attempts.</p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/lobby')}>
            Back to Lobby
          </button>
        </div>
      </section>
    );
  }

  const title =
    result.percentage >= 80
      ? 'Excellent work!'
      : result.percentage >= 50
      ? 'Good job!'
      : 'Test completed!';

  return (
    <section className="view">
      <div className="card result-card">
        <div className="result-badge">Test Submitted</div>
        <h2>{title}</h2>
        <p className="muted">Your answers have been evaluated automatically.</p>

        <div className="score-circle">
          <span className="score-pct">{result.percentage}%</span>
          <span className="score-frac">
            {scaleToHundred(result.score, result.totalMarks)} / 100
          </span>
        </div>

        <div className="stats-row result-stats">
          <div className="stat-box">
            <span className="stat-value">{result.totalQuestions}</span>
            <span className="stat-label">Total Questions</span>
          </div>
          <div className="stat-box">
            <span className="stat-value">{result.answeredCount}</span>
            <span className="stat-label">Answered</span>
          </div>
          <div className="stat-box">
            <span className="stat-value">{result.correctCount}</span>
            <span className="stat-label">Correct</span>
          </div>
        </div>

        <button type="button" className="btn btn-primary" onClick={() => navigate('/lobby')}>
          Back to Lobby
        </button>
      </div>
    </section>
  );
}
