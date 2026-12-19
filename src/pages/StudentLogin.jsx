import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function StudentLogin() {
  const { api, setSession, addToast } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    collegeName: '',
    name: '',
    email: '',
    degree: '',
    department: '',
    phoneNumber: '',
    programmingProficiency: '',
  });

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = await api('/api/auth/student/login', {
        method: 'POST',
        body: {
          collegeName: form.collegeName.trim(),
          name: form.name.trim(),
          degree: form.degree.trim(),
          department: form.department.trim(),
          email: form.email.trim(),
          phoneNumber: form.phoneNumber.trim(),
          programmingProficiency: form.programmingProficiency,
        },
      });
      setSession(data.token, data.user);
      addToast('Welcome! Your details are saved.', 'success');
      navigate('/lobby');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="view">
      <div className="auth-hero">
        <h1>Online Aptitude Assessment</h1>
        <p>Enter your details below to begin your assessment.</p>
      </div>

      <div className="card auth-card">
        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field span-2">
            <label htmlFor="s-college">College Name</label>
            <input
              id="s-college"
              name="collegeName"
              type="text"
              placeholder="e.g. ABC Institute of Technology"
              value={form.collegeName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="s-name">Full Name</label>
            <input
              id="s-name"
              name="name"
              type="text"
              placeholder="e.g. Ravi Kumar"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="s-email">Email</label>
            <input
              id="s-email"
              name="email"
              type="email"
              placeholder="e.g. ravi@example.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="s-degree">Degree</label>
            <input
              id="s-degree"
              name="degree"
              type="text"
              placeholder="e.g. B.Tech / B.E / MCA"
              value={form.degree}
              onChange={handleChange}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="s-department">Department</label>
            <input
              id="s-department"
              name="department"
              type="text"
              placeholder="e.g. Computer Science"
              value={form.department}
              onChange={handleChange}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="s-phone">Phone Number</label>
            <input
              id="s-phone"
              name="phoneNumber"
              type="tel"
              placeholder="e.g. +919876543210"
              value={form.phoneNumber}
              onChange={handleChange}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="s-proficiency">Proficiency of Programming</label>
            <select
              id="s-proficiency"
              name="programmingProficiency"
              value={form.programmingProficiency}
              onChange={handleChange}
              required
            >
              <option value="">Select proficiency...</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Expert">Expert</option>
            </select>
          </div>

          <div className="span-2 form-actions">
            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={submitting}
            >
              {submitting ? 'Saving...' : 'Continue to Test Lobby'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
