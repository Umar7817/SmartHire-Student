import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Logo from '../components/Logo.jsx';
import '../styles/auth.css';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, password, 'student');

      if (user.role !== 'student') {
        throw new Error('This portal is only for student accounts.');
      }

      navigate('/student');
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page" data-role="student">
      <div className="auth-top">
        <Logo />
        <Link to="/" className="text-link">← Back to home</Link>
      </div>

      <div className="auth-container">
        <section className="auth-info">
          <span className="auth-eyebrow">SMART HIRE STUDENT PORTAL</span>
          <h1>Your placement journey starts here.</h1>
          <p>
            Sign in to manage your profile, explore opportunities and
            take the next step towards your career.
          </p>

          <div className="auth-feature">
            <span>01</span>
            <div>
              <strong>Your placement profile</strong>
              <p>Everything you need in one place.</p>
            </div>
          </div>

          <div className="auth-feature">
            <span>02</span>
            <div>
              <strong>AI-powered assistance</strong>
              <p>Smarter resumes and better job matching.</p>
            </div>
          </div>

          <div className="auth-feature">
            <span>03</span>
            <div>
              <strong>Track your progress</strong>
              <p>Stay updated at every placement stage.</p>
            </div>
          </div>
        </section>

        <section className="auth-main">
          <div className="auth-box">
            <span className="auth-eyebrow">WELCOME BACK</span>
            <h2>Student Login</h2>
            <p className="auth-description">
              Enter your student account details to continue.
            </p>

            <form onSubmit={handleSubmit}>
              {error && <div className="alert error">{error}</div>}

              <label className="field">
                <span>Email address</span>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </label>

              <label className="field">
                <span>Password</span>
                <div className="password-input">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </label>

              <div className="auth-options">
                <span></span>
                <Link to="/forgot-password">Forgot password?</Link>
              </div>

              <button
                type="submit"
                className="auth-submit"
                disabled={loading}
              >
                {loading ? 'Signing in...' : 'Log in to account →'}
              </button>
            </form>

            <p className="auth-switch">
              Don't have an account?{' '}
              <Link to="/register?role=student">Create account</Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

