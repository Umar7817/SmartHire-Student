
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Logo from '../components/Logo.jsx';
import '../styles/auth.css';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);

      await register({
        name: form.fullName,
        email: form.email,
        password: form.password,
        role: 'student'
      });

      navigate('/student');
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page" data-role="student">

      <div className="auth-top">
        <Logo />
        <Link to="/login" className="auth-switch">
          Already have an account? Login
        </Link>
      </div>

      <div className="auth-container">

        <section className="auth-info">
          <span className="auth-eyebrow">START YOUR JOURNEY</span>

          <h1>Your career journey starts here.</h1>

          <p>
            Create your Student account and take the next step
            towards your dream career with SMART HIRE.
          </p>

          <div className="auth-feature">
            <span>01</span>
            <div>
              <strong>Build Your Profile</strong>
              <p>Showcase your education, skills and experience.</p>
            </div>
          </div>

          <div className="auth-feature">
            <span>02</span>
            <div>
              <strong>Discover Opportunities</strong>
              <p>Explore jobs that match your qualifications.</p>
            </div>
          </div>

          <div className="auth-feature">
            <span>03</span>
            <div>
              <strong>Get Hired</strong>
              <p>Apply for jobs and track your applications.</p>
            </div>
          </div>
        </section>

        <section className="auth-main">
          <div className="auth-box">

            <span className="auth-eyebrow">
              STUDENT REGISTRATION
            </span>

            <h2>Create Account</h2>

            <p className="auth-description">
              Enter your details to get started.
            </p>

            {error && (
              <div className="alert error">{error}</div>
            )}

            <form onSubmit={handleSubmit}>

              <label className="field">
                <span>Full Name</span>
                <input
                  type="text"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={form.fullName}
                  onChange={handleChange}
                  required
                />
              </label>

              <label className="field">
                <span>Email Address</span>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </label>

              <label className="field">
                <span>Password</span>

                <div className="password-input">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    placeholder="Create a password"
                    value={form.password}
                    onChange={handleChange}
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? 'HIDE' : 'SHOW'}
                  </button>
                </div>
              </label>

              <label className="field">
                <span>Confirm Password</span>
                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </label>

              <button
                type="submit"
                className="auth-submit"
                disabled={loading}
              >
                {loading
                  ? 'Creating Account...'
                  : 'Create Student Account'}
              </button>

            </form>

            <div className="auth-switch">
              Already registered?{' '}
              <Link to="/login">Login here</Link>
            </div>

          </div>
        </section>

      </div>
    </div>
  );
}
