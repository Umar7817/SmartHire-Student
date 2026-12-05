import React from 'react';
export default function Logo() {
  return (
    <a href="/" className="logo" aria-label="Smart Hire Home">
      <span className="logo-mark" aria-hidden="true"></span>
      <span>smart<span style={{ color: 'var(--accent)' }}>hire</span></span>
    </a>
  );
}
