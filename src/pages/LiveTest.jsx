import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const TEST_TOTAL_MARKS = 100;
const TEST_DURATION_MINUTES = 90;
const TIMER_PREFIX = 'aptitude_timer_end_';

function formatMarkValue(value) {
  const rounded = Math.round(Number(value) * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/\.?0+$/, '');
}

function stripDifficultyTag(text) {
  return String(text ?? '').replace(/\s*\[(easy|medium|hard)\]\s*/gi, ' ').trim();
}

function exitFullscreen() {
  if (document.exitFullscreen && document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }
}

export default function LiveTest() {
  const { api, addToast } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [attempt, setAttempt] = useState(location.state?.attempt || null);
  const [questions, setQuestions] = useState(location.state?.questions || []);
  const [answers, setAnswers] = useState(() => {
    const map = {};
    (location.state?.savedAnswers || []).forEach((s) => {
      map[s.questionId] = s.selectedOption;
    });
    return map;
  });
  const [currentIndex, setCurrentIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(TEST_DURATION_MINUTES * 60);
  const [submitting, setSubmitting] = useState(false);

  const answersRef = useRef(answers);
  answersRef.current = answers;
  const submittedRef = useRef(false);

  // Enable full-screen layout while live test is active
  useEffect(() => {
    document.body.classList.add('test-fullscreen');
    return () => {
      document.body.classList.remove('test-fullscreen');
      exitFullscreen();
    };
  }, []);

  // Resume attempt if user refreshes /test directly
  useEffect(() => {
    if (attempt && questions.length > 0) return;
    let active = true;
    api('/api/test/start', { method: 'POST' })
      .then((data) => {
        if (!active) return;
        setAttempt(data.attempt);
        setQuestions(data.questions || []);
        const map = {};
        (data.savedAnswers || []).forEach((s) => {
          map[s.questionId] = s.selectedOption;
        });
        setAnswers(map);
      })
      .catch((err) => {
        if (!active) return;
        addToast(err.message, 'error');
        navigate('/lobby');
      });
    return () => {
      active = false;
    };
  }, [api, attempt, questions.length, addToast, navigate]);

  const handleSubmit = useCallback(
    async (autoSubmit = false) => {
      if (!attempt || submittedRef.current) return;
      if (!autoSubmit) {
        const unanswered = questions.length - Object.keys(answersRef.current).length;
        const msg =
          unanswered > 0
            ? `You have ${unanswered} unanswered question(s). Submit the test anyway?`
            : 'Submit your test now?';
        if (!window.confirm(msg)) return;
      }

      submittedRef.current = true;
      setSubmitting(true);
      const answersList = Object.entries(answersRef.current).map(
        ([questionId, selectedOption]) => ({
          questionId: Number(questionId),
          selectedOption,
        })
      );

      try {
        localStorage.removeItem(`${TIMER_PREFIX}${attempt.attemptId}`);
        exitFullscreen();
        const data = await api(`/api/test/${attempt.attemptId}/submit`, {
          method: 'POST',
          body: { answers: answersList },
        });
        addToast('Test submitted!', 'success');
        navigate('/result');
      } catch (err) {
        submittedRef.current = false;
        addToast(err.message, 'error');
      } finally {
        setSubmitting(false);
      }
    },
    [api, attempt, questions.length, addToast, navigate]
  );

  // Live 90-minute countdown timer (persisted per attemptId)
  useEffect(() => {
    if (!attempt?.attemptId) return;
    const storageKey = `${TIMER_PREFIX}${attempt.attemptId}`;
    let endTime = Number(localStorage.getItem(storageKey));

    if (!endTime || Number.isNaN(endTime) || endTime < Date.now() - 1000) {
      endTime = Date.now() + TEST_DURATION_MINUTES * 60 * 1000;
      localStorage.setItem(storageKey, String(endTime));
    }

    const tick = () => {
      const diff = Math.max(0, Math.floor((endTime - Date.now()) / 1000));
      setSecondsLeft(diff);
      if (diff === 0 && !submittedRef.current) {
        handleSubmit(true);
      }
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [attempt?.attemptId, handleSubmit]);

  const handleSelectOption = async (questionId, opt) => {
    setAnswers((prev) => ({ ...prev, [questionId]: opt }));
    try {
      await api(`/api/test/${attempt.attemptId}/answer`, {
        method: 'POST',
        body: { questionId, selectedOption: opt },
      });
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  if (!attempt || questions.length === 0) {
    return (
      <section className="view">
        <div className="card">
          <p className="muted">Loading your test...</p>
        </div>
      </section>
    );
  }

  const q = questions[currentIndex];
  const isLastQuestion = currentIndex === questions.length - 1;
  const answeredCount = Object.keys(answers).length;
  const pct = (answeredCount / questions.length) * 100;
  const perQuestionMarks = TEST_TOTAL_MARKS / questions.length;
  const marksLabel = formatMarkValue(perQuestionMarks);
  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const formattedTime = `${String(mins).padStart(2, '0')}:${secs}`;

  return (
    <section className="view test-fullscreen-view">
      <div className="test-header card">
        <div>
          <span className="muted">Aptitude Assessment · 100 Marks · 90 Minutes</span>
          <h2>
            Question {currentIndex + 1} of {questions.length}
          </h2>
        </div>
        <div className="test-header-right">
          <div className={`timer-pill ${secondsLeft <= 300 ? 'urgent' : ''}`}>
            {formattedTime}
          </div>
        </div>
      </div>

      <div className="progress-bar-track">
        <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
      </div>

      <div className="test-layout">
        <div className="card question-card">
          <div className="question-meta">
            <span className="badge">{q.category || 'General'}</span>
            <span className="badge badge-accent">
              {marksLabel} {perQuestionMarks === 1 ? 'mark' : 'marks'}
            </span>
          </div>

          <h3 className="question-text">{stripDifficultyTag(q.questionText)}</h3>

          <div className="options-list">
            {['A', 'B', 'C', 'D'].map((key) => {
              const selected = answers[q.id] === key;
              return (
                <button
                  key={key}
                  type="button"
                  className={`option-item ${selected ? 'selected' : ''}`}
                  onClick={() => handleSelectOption(q.id, key)}
                >
                  <span className="option-key">{key}</span>
                  <span>{q.options[key]}</span>
                </button>
              );
            })}
          </div>

          <div className="question-nav">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => i - 1)}
            >
              ← Previous
            </button>
            {isLastQuestion ? (
              <button
                type="button"
                className="btn btn-primary"
                disabled={submitting}
                onClick={() => handleSubmit(false)}
              >
                {submitting ? 'Submitting...' : 'Submit Test'}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setCurrentIndex((i) => i + 1)}
              >
                Next →
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
