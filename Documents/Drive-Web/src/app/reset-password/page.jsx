'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

const ASSETS = {
  key: '/key.png',
  orb: '/orb.png',
};

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const role = searchParams.get('role') || 'teacher';
  const phone = searchParams.get('phone') || '';
  const email = searchParams.get('email') || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async () => {
    if (!password || !confirmPassword) {
      setError('შეავსეთ ყველა ველი');
      return;
    }

    if (password.length < 6) {
      setError('პაროლი უნდა შეიცავდეს მინიმუმ 6 სიმბოლოს');
      return;
    }

    if (password !== confirmPassword) {
      setError('პაროლები არ ემთხვევა');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: phone || undefined,
          email: email || undefined,
          newPassword: password,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(true);
      } else {
        setError(data.error || 'პაროლის შეცვლა ვერ მოხერხდა');
      }
    } catch (err) {
      console.error('Reset password error:', err);
      setError('პაროლის შეცვლა ვერ მოხერხდა');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <main className="recovery-page">
        <img className="orb" src={ASSETS.orb} alt="" aria-hidden="true" />

        <div className="auth-header">
          <button className="back-button" type="button" onClick={() => router.push(`/login?role=${role}`)} aria-label="უკან">
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path d="M19 12H5M12 19l-7-7 7-7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <img className="logo" src="/logo.png" alt="Drive" />
          <div className="auth-header-spacer" />
        </div>

        <section className="recovery-panel">
          <h1 className="title">
            <span>პაროლი </span>
            <span className="title-accent">შეიცვალა!</span>
          </h1>
          <div className="recovery-subtitle">
            <div className="subtitle-text">
              <span>თქვენი პაროლი წარმატებით შეიცვალა.</span>
              <span>ახლა შეგიძლიათ შეხვიდეთ ახალი პაროლით.</span>
            </div>
            <img className="subtitle-icon" src={ASSETS.key} alt="" aria-hidden="true" />
          </div>
          <button
            className="primary-button"
            type="button"
            onClick={() => router.push(`/login?role=${role}`)}
            style={{ marginTop: '2rem' }}
          >
            <span className="button-text">შესვლა</span>
            <svg className="button-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="recovery-page">
      <img className="orb" src={ASSETS.orb} alt="" aria-hidden="true" />

      <div className="auth-header">
        <button className="back-button" type="button" onClick={() => router.push(`/login?role=${role}`)} aria-label="უკან">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <img className="logo" src="/logo.png" alt="Drive" />
        <div className="auth-header-spacer" />
      </div>

      <section className="recovery-panel">
        <h1 className="title">
          <span>ახალი </span>
          <span className="title-accent">პაროლი</span>
        </h1>

        <div className="recovery-subtitle">
          <div className="subtitle-text">
            <span>შეიყვანეთ ახალი პაროლი</span>
            <span>თქვენი ანგარიშისთვის</span>
          </div>
          <img className="subtitle-icon" src={ASSETS.key} alt="" aria-hidden="true" />
        </div>

        <div style={{ margin: '1rem 0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <input
            type="password"
            placeholder="ახალი პაროლი"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(''); }}
            style={{
              width: '100%',
              padding: '14px 16px',
              fontSize: '16px',
              borderRadius: '12px',
              border: '1.5px solid #ddd',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
          <input
            type="password"
            placeholder="გაიმეორეთ პაროლი"
            value={confirmPassword}
            onChange={(e) => { setConfirmPassword(e.target.value); setError(''); }}
            style={{
              width: '100%',
              padding: '14px 16px',
              fontSize: '16px',
              borderRadius: '12px',
              border: '1.5px solid #ddd',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>

        {error && (
          <p style={{ color: 'red', textAlign: 'center', marginBottom: '0.5rem', fontSize: '14px' }}>{error}</p>
        )}

        <button
          className={`primary-button ${loading ? 'is-loading' : ''}`}
          type="button"
          disabled={loading}
          onClick={handleSubmit}
        >
          <span className="button-text">{loading ? 'იტვირთება...' : 'პაროლის შეცვლა'}</span>
          {!loading && <svg className="button-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
        </button>

        <button
          className="flow-bypass"
          type="button"
          onClick={() => router.push(`/login?role=${role}`)}
        >
          შესვლაზე დაბრუნება
        </button>
      </section>
    </main>
  );
}

export default function ResetPassword() {
  return (
    <Suspense fallback={<div style={{ textAlign: 'center', padding: '3rem' }}>იტვირთება...</div>}>
      <ResetPasswordContent />
    </Suspense>
  );
}
