import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const { api, addToast } = useAuth();
  const [activeTab, setActiveTab] = useState('upload');
  const [questions, setQuestions] = useState([]);
  const [students, setStudents] = useState([]);
  const [results, setResults] = useState([]);
  const [studentSearch, setStudentSearch] = useState('');

  // Single MCQ form
  const [mcq, setMcq] = useState({
    questionText: '',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    correctOption: 'A',
    marks: 1,
    category: 'General',
    difficulty: 'Medium',
  });

  const [docxFile, setDocxFile] = useState(null);
  const [csvFile, setCsvFile] = useState(null);
  const [bulkJson, setBulkJson] = useState('');

  const loadQuestions = useCallback(async () => {
    try {
      const data = await api('/api/host/questions');
      setQuestions(data.questions || []);
    } catch (err) {
      addToast(err.message, 'error');
    }
  }, [api, addToast]);

  const loadStudents = useCallback(
    async (search = '') => {
      try {
        const qs = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
        const data = await api(`/api/host/students${qs}`);
        setStudents(data.students || []);
      } catch (err) {
        addToast(err.message, 'error');
      }
    },
    [api, addToast]
  );

  const loadResults = useCallback(async () => {
    try {
      const data = await api('/api/host/results');
      setResults(data.results || []);
    } catch (err) {
      addToast(err.message, 'error');
    }
  }, [api, addToast]);

  useEffect(() => {
    loadQuestions();
    loadStudents('');
    loadResults();
  }, [loadQuestions, loadStudents, loadResults]);

  const handleSingleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api('/api/host/questions', {
        method: 'POST',
        body: {
          ...mcq,
          marks: Number(mcq.marks),
          category: mcq.category.trim() || 'General',
          isActive: true,
        },
      });
      setMcq({
        questionText: '',
        optionA: '',
        optionB: '',
        optionC: '',
        optionD: '',
        correctOption: 'A',
        marks: 1,
        category: 'General',
        difficulty: 'Medium',
      });
      addToast('MCQ uploaded — now live for students!', 'success');
      loadQuestions();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDocxUpload = async (e) => {
    e.preventDefault();
    if (!docxFile) {
      addToast('Please select a .docx file first.', 'error');
      return;
    }
    const formData = new FormData();
    formData.append('file', docxFile);
    try {
      const data = await api('/api/host/questions/upload-docx', {
        method: 'POST',
        body: formData,
      });
      setDocxFile(null);
      e.target.reset();
      addToast(data.message || 'Word MCQs uploaded & allocated!', 'success');
      loadQuestions();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleCsvUpload = async (e) => {
    e.preventDefault();
    if (!csvFile) {
      addToast('Please select a CSV file first.', 'error');
      return;
    }
    const formData = new FormData();
    formData.append('file', csvFile);
    try {
      const data = await api('/api/host/questions/upload-csv', {
        method: 'POST',
        body: formData,
      });
      setCsvFile(null);
      e.target.reset();
      addToast(data.message || 'CSV uploaded!', 'success');
      loadQuestions();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleBulkJson = async (e) => {
    e.preventDefault();
    let parsed;
    try {
      parsed = JSON.parse(bulkJson);
    } catch {
      addToast('Invalid JSON format.', 'error');
      return;
    }
    try {
      const data = await api('/api/host/questions/bulk', {
        method: 'POST',
        body: Array.isArray(parsed) ? { questions: parsed } : parsed,
      });
      setBulkJson('');
      addToast(data.message || 'Bulk MCQs uploaded!', 'success');
      loadQuestions();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleToggleQuestion = async (q) => {
    try {
      await api(`/api/host/questions/${q.id}`, {
        method: 'PUT',
        body: { isActive: !q.isActive },
      });
      addToast(`Question #${q.id} ${!q.isActive ? 'activated' : 'deactivated'}.`, 'success');
      loadQuestions();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDeleteQuestion = async (id) => {
    if (!window.confirm(`Delete question #${id}?`)) return;
    try {
      await api(`/api/host/questions/${id}`, { method: 'DELETE' });
      addToast(`Question #${id} deleted.`, 'success');
      loadQuestions();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDeleteAllQuestions = async () => {
    if (questions.length === 0) return;
    if (
      !window.confirm(
        `Delete all ${questions.length} uploaded MCQ(s)? This action cannot be undone.`
      )
    ) {
      return;
    }
    try {
      const data = await api('/api/host/questions', { method: 'DELETE' });
      addToast(data.message || 'All MCQs deleted.', 'success');
      loadQuestions();
      loadResults();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <section className="view">
      <div className="host-tabs">
        <button
          type="button"
          className={`host-tab ${activeTab === 'upload' ? 'active' : ''}`}
          onClick={() => setActiveTab('upload')}
        >
          Upload MCQs
        </button>
        <button
          type="button"
          className={`host-tab ${activeTab === 'manage' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('manage');
            loadQuestions();
          }}
        >
          Manage MCQs ({questions.length})
        </button>
        <button
          type="button"
          className={`host-tab ${activeTab === 'students' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('students');
            loadStudents(studentSearch);
          }}
        >
          Students ({students.length})
        </button>
        <button
          type="button"
          className={`host-tab ${activeTab === 'results' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('results');
            loadResults();
          }}
        >
          Results ({results.length})
        </button>
      </div>

      {/* Upload MCQs */}
      {activeTab === 'upload' && (
        <div className="upload-grid">
          <div className="card">
            <h3>Add Single MCQ</h3>
            <p className="muted mb-16">Active questions reflect immediately for students.</p>
            <form className="form-grid" onSubmit={handleSingleSubmit}>
              <div className="field span-2">
                <label htmlFor="m-question">Question Text</label>
                <textarea
                  id="m-question"
                  rows={3}
                  placeholder="Enter the multiple-choice question..."
                  value={mcq.questionText}
                  onChange={(e) => setMcq({ ...mcq, questionText: e.target.value })}
                  required
                />
              </div>
              {['A', 'B', 'C', 'D'].map((k) => (
                <div className="field" key={k}>
                  <label htmlFor={`m-${k}`}>Option {k}</label>
                  <input
                    id={`m-${k}`}
                    type="text"
                    value={mcq[`option${k}`]}
                    onChange={(e) => setMcq({ ...mcq, [`option${k}`]: e.target.value })}
                    required
                  />
                </div>
              ))}
              <div className="field">
                <label htmlFor="m-correct">Correct Option</label>
                <select
                  id="m-correct"
                  value={mcq.correctOption}
                  onChange={(e) => setMcq({ ...mcq, correctOption: e.target.value })}
                >
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                  <option value="D">D</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="m-marks">Marks</label>
                <input
                  id="m-marks"
                  type="number"
                  min={1}
                  value={mcq.marks}
                  onChange={(e) => setMcq({ ...mcq, marks: e.target.value })}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="m-category">Category</label>
                <input
                  id="m-category"
                  type="text"
                  value={mcq.category}
                  onChange={(e) => setMcq({ ...mcq, category: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="m-difficulty">Difficulty</label>
                <select
                  id="m-difficulty"
                  value={mcq.difficulty}
                  onChange={(e) => setMcq({ ...mcq, difficulty: e.target.value })}
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
              <div className="span-2">
                <button type="submit" className="btn btn-primary btn-block">
                  Upload MCQ
                </button>
              </div>
            </form>
          </div>

          <div className="stack-col">
            <div className="card">
              <h3>Upload MS Word Document (.docx)</h3>
              <p className="muted mb-16">
                Automatically reads &amp; allocates MCQs (supports sections, numbered questions,
                options A–D, <code>Correct answer: B</code>, bold/<code>*</code> answers, or tables).
              </p>
              <form className="form-stack" onSubmit={handleDocxUpload}>
                <label className="file-drop" htmlFor="docx-file-input">
                  <input
                    type="file"
                    id="docx-file-input"
                    accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={(e) => setDocxFile(e.target.files?.[0] || null)}
                    required
                  />
                  <span>
                    {docxFile
                      ? `Selected: ${docxFile.name}`
                      : 'Choose a .docx Word file to auto-allocate'}
                  </span>
                </label>
                <button type="submit" className="btn btn-primary">
                  Upload &amp; Auto-Allocate MCQs
                </button>
              </form>
            </div>

            <div className="card">
              <h3>Upload CSV File</h3>
              <p className="muted mb-16">
                Headers:{' '}
                <code>
                  question_text,option_a,option_b,option_c,option_d,correct_option,category,difficulty,marks,is_active
                </code>
              </p>
              <form className="form-stack" onSubmit={handleCsvUpload}>
                <label className="file-drop" htmlFor="csv-file-input">
                  <input
                    type="file"
                    id="csv-file-input"
                    accept=".csv,text/csv"
                    onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
                    required
                  />
                  <span>
                    {csvFile ? `Selected: ${csvFile.name}` : 'Choose a .csv file to upload'}
                  </span>
                </label>
                <button type="submit" className="btn btn-primary">
                  Upload CSV
                </button>
              </form>
            </div>

            <div className="card">
              <h3>Bulk JSON Upload</h3>
              <p className="muted mb-16">Paste a JSON array of MCQ objects.</p>
              <form className="form-stack" onSubmit={handleBulkJson}>
                <textarea
                  rows={6}
                  placeholder='[{"questionText":"...","optionA":"...","optionB":"...","optionC":"...","optionD":"...","correctOption":"B"}]'
                  value={bulkJson}
                  onChange={(e) => setBulkJson(e.target.value)}
                />
                <button type="submit" className="btn btn-secondary">
                  Upload JSON Batch
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Manage MCQs */}
      {activeTab === 'manage' && (
        <div className="card">
          <div className="card-header">
            <h3>All Uploaded MCQs</h3>
            <div className="filter-row">
              <button type="button" className="btn btn-secondary btn-sm" onClick={loadQuestions}>
                Refresh
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                disabled={questions.length === 0}
                onClick={handleDeleteAllQuestions}
              >
                Delete Everything
              </button>
            </div>
          </div>
          {questions.length === 0 ? (
            <p className="muted">No MCQs uploaded yet. Use the Upload MCQs tab to add questions.</p>
          ) : (
            <div className="mcq-manage-list">
              {questions.map((q) => (
                <div className="mcq-item" key={q.id}>
                  <div className="mcq-item-header">
                    <div className="mcq-item-title">
                      #{q.id} — {q.questionText}
                    </div>
                    <span className={`badge ${q.isActive ? 'badge-success' : 'badge-danger'}`}>
                      {q.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="mcq-item-options">
                    {['A', 'B', 'C', 'D'].map((k) => (
                      <div
                        key={k}
                        className={`mcq-opt ${q.correctOption === k ? 'correct' : ''}`}
                      >
                        <strong>{k}.</strong> {q.options[k]}
                        {q.correctOption === k ? ' ✓' : ''}
                      </div>
                    ))}
                  </div>
                  <div className="mcq-item-footer">
                    <div>
                      <span className="badge">{q.category}</span>{' '}
                      <span className="badge badge-outline">{q.difficulty}</span>{' '}
                      <span className="badge badge-accent">
                        {q.marks} {q.marks === 1 ? 'mark' : 'marks'}
                      </span>
                    </div>
                    <div className="mcq-item-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleToggleQuestion(q)}
                      >
                        {q.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDeleteQuestion(q.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Students */}
      {activeTab === 'students' && (
        <div className="card">
          <div className="card-header">
            <h3>Registered Students</h3>
            <div className="filter-row">
              <input
                type="text"
                placeholder="Search name, email, phone..."
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') loadStudents(studentSearch);
                }}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => loadStudents(studentSearch)}
              >
                Search
              </button>
            </div>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>College</th>
                  <th>Degree / Dept</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Proficiency</th>
                </tr>
              </thead>
              <tbody>
                {students.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="muted">
                      No students found.
                    </td>
                  </tr>
                ) : (
                  students.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <strong>{s.name}</strong>
                      </td>
                      <td>{s.collegeName}</td>
                      <td>
                        {s.degree} / {s.department}
                      </td>
                      <td>{s.email}</td>
                      <td>{s.phoneNumber}</td>
                      <td>
                        <span className="badge badge-accent">{s.programmingProficiency}</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Results */}
      {activeTab === 'results' && (
        <div className="card">
          <div className="card-header">
            <h3>Test Results &amp; Leaderboard</h3>
            <button type="button" className="btn btn-secondary btn-sm" onClick={loadResults}>
              Refresh
            </button>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Student</th>
                  <th>College / Dept</th>
                  <th>Proficiency</th>
                  <th>Status</th>
                  <th>Score</th>
                  <th>Percentage</th>
                </tr>
              </thead>
              <tbody>
                {results.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="muted">
                      No test submissions yet.
                    </td>
                  </tr>
                ) : (
                  results.map((r, idx) => (
                    <tr key={r.attemptId}>
                      <td>
                        <strong>#{idx + 1}</strong>
                      </td>
                      <td>
                        <strong>{r.student.name}</strong>
                        <br />
                        <span className="muted">{r.student.email}</span>
                      </td>
                      <td>
                        {r.student.collegeName}
                        <br />
                        <span className="muted">
                          {r.student.degree} · {r.student.department}
                        </span>
                      </td>
                      <td>
                        <span className="badge">{r.student.programmingProficiency}</span>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            r.status === 'submitted' ? 'badge-success' : 'badge-accent'
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td>
                        <strong>
                          {r.score} / {r.totalMarks}
                        </strong>
                      </td>
                      <td>{r.percentage}%</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
