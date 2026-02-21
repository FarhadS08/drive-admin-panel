'use client';

import { Suspense, useState, useRef, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

const ASSETS = {
  illustration: '/verification-illustration.png',
};

function VerificationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const role = searchParams.get('role')?.toLowerCase() || 'teacher';
  const email = searchParams.get('email') || '';
  const phone = searchParams.get('phone') || '';
  const purpose = searchParams.get('purpose') || 'registration';

  // After password-reset verification, redirect to set-new-password page
  const nextHref = purpose === 'reset'
    ? `/reset-password?role=${encodeURIComponent(role)}&phone=${encodeURIComponent(phone)}&email=${encodeURIComponent(email)}`
    : role === 'student' ? '/student/home' : '/teacher/home';

  const [code, setCode] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [canResend, setCanResend] = useState(false);
  const [countdown, setCountdown] = useState(60);

  const inputRefs = [useRef(null), useRef(null), useRef(null), useRef(null)];

  // Countdown for resend
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [countdown]);

  const handleInputChange = (index, value) => {
    if (!/^\d?$/.test(value)) return;

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);
    setError('');

    // Auto-focus next input
    if (value && index < 3) {
      inputRefs[index + 1].current?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, 4);
    if (/^\d{1,4}$/.test(pastedData)) {
      const digits = pastedData.split('');
      const newCode = [...code];
      digits.forEach((digit, i) => {
        if (i < 4) newCode[i] = digit;
      });
      setCode(newCode);

      // Focus the next empty input or the last one
      const nextEmptyIndex = newCode.findIndex((d) => !d);
      const focusIndex = nextEmptyIndex === -1 ? 3 : nextEmptyIndex;
      inputRefs[focusIndex].current?.focus();
    }
  };

  const handleVerify = async () => {
    const fullCode = code.join('');
    if (fullCode.length !== 4) {
      setError('შეიყვანეთ 4-ნიშნა კოდი');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const identifier = email || phone;
      const type = email ? 'email' : 'phone';

      const response = await fetch('/api/verify-code', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, code: fullCode, type }),
      });

      const data = await response.json();

      if (data.valid) {
        router.push(nextHref);
      } else {
        setError(data.error || 'არასწორი კოდი');
      }
    } catch (err) {
      console.error('Verification error:', err);
      setError('დადასტურება ვერ მოხერხდა');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;

    setCanResend(false);
    setCountdown(60);
    setError('');

    try {
      const response = await fetch('/api/send-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email || undefined,
          phone: phone || undefined,
          type: email ? 'email' : 'phone',
        }),
      });

      if (!response.ok) {
        setError('კოდის გაგზავნა ვერ მოხერხდა');
      }
    } catch (err) {
      setError('კოდის გაგზავნა ვერ მოხერხდა');
    }
  };

  const isCodeComplete = code.every((digit) => digit);

  return (
    <main className="verify-page">
      <div className="auth-header">
        <button className="back-button" type="button" onClick={() => router.push(`/login?role=${role}`)} aria-label="უკან">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <img className="logo" src="/logo.png" alt="Drive" />
        <div className="auth-header-spacer" />
      </div>

      <section className="verify-panel">
        <img className="verify-illustration" src={ASSETS.illustration} alt="" aria-hidden="true" />

        <h1 className="verify-title">
          <span>გაიარე </span>
          <span className="title-accent">ვერიფიკაცია!</span>
          <span className="verify-badge" aria-hidden="true">ok</span>
        </h1>

        <p className="verify-subtitle">
          ჩვენ გამოგიგზავნეთ კოდი
          <br />
          {email ? `${email.slice(0, 3)}***@***` : phone ? `***${phone.slice(-4)}` : '***'} -ზე
        </p>

        {error && (
          <p style={{ color: 'red', textAlign: 'center', marginBottom: '1rem' }}>{error}</p>
        )}

        <div className="otp-grid" role="group" aria-label="Verification code" onPaste={handlePaste}>
          {code.map((digit, index) => (
            <input
              key={index}
              ref={inputRefs[index]}
              className="otp-input"
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleInputChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              aria-label={`Digit ${index + 1}`}
            />
          ))}
        </div>

        <button
          className="secondary-button"
          type="button"
          disabled={!canResend}
          onClick={handleResend}
        >
          {canResend ? 'თავიდან გაგზავნა' : `თავიდან გაგზავნა (${countdown}წ)`}
        </button>

        <button
          className={`primary-button ${loading || !isCodeComplete ? 'is-disabled' : ''}`}
          onClick={handleVerify}
          disabled={loading || !isCodeComplete}
        >
          <span className="button-text">{loading ? 'მოწმდება...' : 'დადასტურება'}</span>
          {!loading && <svg className="button-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
        </button>

        <Link className="flow-bypass" href={nextHref}>
          გამოტოვება (დევ რეჟიმი)
        </Link>
      </section>
    </main>
  );
}

export default function Verification() {
  return (
    <Suspense fallback={<div style={{ textAlign: 'center', padding: '3rem' }}>იტვირთება...</div>}>
      <VerificationContent />
    </Suspense>
  );
}
