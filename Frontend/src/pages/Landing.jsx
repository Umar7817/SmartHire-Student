import React from 'react';
import { Link } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { ROLE_HOME } from '../roles.js';

const BOARD = [
  { co: 'Northwind Labs', role: 'Backend Engineer', match: 92, status: 'Assessment live', tone: 'amber' },
  { co: 'Kestrel Systems', role: 'Data Analyst', match: 87, status: 'Applications open', tone: 'blue' },
  { co: 'Bluepine Analytics', role: 'QA Engineer', match: 81, status: 'Shortlisting', tone: 'green' },
  { co: 'Orbit Payments', role: 'Frontend Developer', match: 76, status: 'Verification', tone: 'amber' },
  { co: 'Marrow Health', role: 'ML Intern', match: 71, status: 'Applications open', tone: 'blue' },
];

const AI = [
  {
    title: 'Resume check',
    text: 'Reads a student’s resume and says what to fix before a recruiter sees it.',
    flow: ['Resume', 'ATS score', 'Missing keywords', 'Suggestions'],
  },
  {
    title: 'Candidate matching',
    text: 'Compares each eligible student with the job and puts the five strongest matches first.',
    flow: ['Job needs', 'Student profiles', 'Match score', 'Top 5'],
  },
  {
    title: 'Skill assessment',
    text: 'Tests the exact skills a job asks for, then turns the answers into a job fit score.',
    flow: ['Timed test', 'Evaluation', 'Skill scores', 'Job fit'],
  },
  {
    title: 'Student support',
    text: 'Reads a student’s problem and drafts two or three answers. The placement officer decides what is sent.',
    flow: ['Problem', 'Suggestions', 'Officer review', 'Reply'],
  },
];

const JOURNEY = [
  ['Profile', 'Education and details'],
  ['Skills', 'What you can do'],
  ['Resume', 'Upload and improve'],
  ['Jobs', 'Find eligible drives'],
  ['Assessment', 'Take the skill test'],
  ['Application', 'Track every stage'],
  ['Selection', 'Offer or next round'],
  ['Support', 'Ask when stuck'],
];

export default function Landing() {
  const { user, logout } = useAuth();

  return (
    <div className="landing">
      <div className="wrap">
        <header className="site-nav">
          <Logo />

          <nav aria-label="Sections">
            <a href="#roles">Roles</a>
            <a href="#ai">AI helpers</a>
            <a href="#journey">Student journey</a>
          </nav>

          {user ? (
            <div className="nav-actions">
              <Link to={ROLE_HOME[user.role] || '/'} className="btn solid">
                Open dashboard
              </Link>
              <button className="btn" onClick={logout}>Logout</button>
            </div>
          ) : (
            <Link to="/login" className="btn solid">Log in</Link>
          )}
        </header>

        <section className="hero">
          <div className="hero-copy">
            <h1>From campus to offer letter, without the chasing.</h1>

            <p className="lead">
              Smart Hire helps students manage their placement journey.
              AI checks resumes, matches jobs and tests real skills.
            </p>

            <p className="cta-label">Continue as</p>

            <div className="hero-cta">
              <Link
                to="/login?role=student"
                data-role="student"
                className="role-btn"
              >
                <i aria-hidden="true" />
                Student
              </Link>
            </div>
          </div>

          <aside className="board" aria-label="Sample placement drives">
            <div className="board-head">
              <strong>Drive board</strong>
              <span className="live">Sample data</span>
            </div>

            {BOARD.map((r) => (
              <div className="board-row" key={r.co}>
                <div className="co-mark" aria-hidden="true">{r.co[0]}</div>

                <div>
                  <div className="co-name">{r.co}</div>
                  <div className="co-role">{r.role}</div>
                </div>

                <div className="row-right">
                  <span className={`chip ${r.tone}`}>{r.status}</span>
                  <span className="match">
                    <span className="bar" aria-hidden="true">
                      <b style={{ width: `${r.match}%` }} />
                    </span>
                    {r.match}% match
                  </span>
                </div>
              </div>
            ))}

            <p className="board-foot">
              Match compares a student’s skills and eligibility with the job.
            </p>
          </aside>
        </section>
      </div>

      <section className="band" id="roles">
        <div className="wrap">
          <div className="section-head">
            <h2>Student Portal</h2>
            <p>Manage your profile, discover opportunities and track your placement journey.</p>
          </div>

          <div className="role-list">
            <div className="role-row" data-role="student">
              <h3>Student</h3>

              <div>
                <p>
                  Build your profile, improve your resume with AI feedback
                  and apply to eligible placement drives.
                </p>
                <ul>
                  <li>Resume ATS score</li>
                  <li>Eligibility check</li>
                  <li>Application tracking</li>
                </ul>
              </div>

              <div className="role-actions">
                <Link to="/login?role=student" className="btn accent">Log in</Link>
                <Link to="/register?role=student" className="text-link">Register</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="band" id="ai">
        <div className="wrap">
          <div className="section-head">
            <h2>Four AI helpers, one placement process</h2>
            <p>Each helper does one job and hands its result to a person to act on.</p>
          </div>

          <div className="ai-grid">
            {AI.map((a) => (
              <article className="ai-item" key={a.title}>
                <h3>{a.title}</h3>
                <p>{a.text}</p>
                <ul className="flow">
                  {a.flow.map((f) => <li key={f}>{f}</li>)}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band mist" id="journey">
        <div className="wrap">
          <div className="section-head">
            <h2>A student’s path through placement</h2>
            <p>Every step has a screen, and every stage of an application is visible.</p>
          </div>

          <ol className="journey">
            {JOURNEY.map(([title, description], index) => (
              <li key={title}>
                <span className="n">{index + 1}</span>
                <strong>{title}</strong>
                <small>{description}</small>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="promise">
        <div className="wrap promise-grid">
          <h2>Suspicious activity is recorded, never judged.</h2>
          <p>
            During an assessment the portal logs tab switches, fullscreen exits and copy-paste attempts.
            Recruiters review that record. No student is ever marked as a cheater automatically.
          </p>
        </div>
      </section>

      <footer className="wrap site-foot">
        <span>Smart Hire, the Rai University placement portal</span>
        <span>Student Portal</span>
      </footer>
    </div>
  );
}
