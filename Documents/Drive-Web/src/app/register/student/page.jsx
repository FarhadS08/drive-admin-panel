'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';

const ASSETS = {
  logo: "/logo.png",
  orb: "/orb.png",
};

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" className="student-field-icon" aria-hidden="true">
      <path
        d="M12 11a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Zm0 1.8c-3.8 0-6.9 2.4-7.3 5.7h14.6c-.4-3.3-3.5-5.7-7.3-5.7Z"
        fill="currentColor"
      />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" className="student-field-icon" aria-hidden="true">
      <path
        d="m6.8 3.4 3.3-.3c.7 0 1.3.4 1.5 1l1.1 3.5c.2.7 0 1.4-.6 1.8l-2 1.4a13 13 0 0 0 3 3 13 13 0 0 0 3 1.9l1.4-2c.4-.6 1.1-.8 1.8-.6l3.5 1.1c.7.2 1.1.8 1.1 1.5l-.3 3.3c-.1.9-.9 1.5-1.8 1.5C12 21 3 12 5.3 5.2c.2-.8.8-1.7 1.5-1.8Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" className="student-field-icon" aria-hidden="true">
      <rect x="3.7" y="5.8" width="16.6" height="12.4" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="m6.4 9 5.6 4 5.6-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function KeyIcon() {
  return (
    <svg viewBox="0 0 24 24" className="student-field-icon" aria-hidden="true">
      <circle cx="7.3" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M10.1 12H21m-3.2 0v2.2m-2.8-2.2v2.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function StudentRegistration() {
  const router = useRouter();
  const { registerStudent, refreshProfile } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    passwordRepeat: '',
    terms: false,
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [generalError, setGeneralError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'სახელი აუცილებელია';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'ტელეფონის ნომერი აუცილებელია';
    } else if (!/^\+?[0-9]{9,15}$/.test(formData.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'არასწორი ტელეფონის ფორმატი';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'ელფოსტა აუცილებელია';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'არასწორი ელფოსტის ფორმატი';
    }

    if (!formData.password) {
      newErrors.password = 'პაროლი აუცილებელია';
    } else if (formData.password.length < 6) {
      newErrors.password = 'პაროლი უნდა იყოს მინიმუმ 6 სიმბოლო';
    }

    if (formData.password !== formData.passwordRepeat) {
      newErrors.passwordRepeat = 'პაროლები არ ემთხვევა';
    }

    if (!formData.terms) {
      newErrors.terms = 'უნდა დაეთანხმოთ წესებსა და პირობებს';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      await registerStudent({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
      });

      // Sync the AuthContext with the newly written Firestore data
      await refreshProfile();

      // Send verification email
      await fetch('/api/send-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, type: 'email' }),
      });

      // Redirect to verification page
      router.push(`/verification?role=student&email=${encodeURIComponent(formData.email)}`);
    } catch (error) {
      console.error('Registration error:', error);
      if (error.code === 'auth/email-already-in-use') {
        setGeneralError('ეს ელფოსტა უკვე რეგისტრირებულია');
      } else if (error.code === 'auth/weak-password') {
        setGeneralError('პაროლი ძალიან სუსტია');
      } else if (error.code === 'auth/network-request-failed') {
        setGeneralError('ინტერნეტთან კავშირი ვერ მოხერხდა. შეამოწმეთ ინტერნეტი და სცადეთ თავიდან.');
      } else {
        setGeneralError('რეგისტრაცია ვერ მოხერხდა. სცადეთ თავიდან.');
      }
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = formData.name && formData.phone && formData.email &&
    formData.password && formData.passwordRepeat && formData.terms &&
    formData.password === formData.passwordRepeat;

  return (
    <main className="student-register-page">
      <img className="orb" src={ASSETS.orb} alt="" aria-hidden="true" />

      <div className="auth-header">
        <button className="back-button" type="button" onClick={() => router.push('/')} aria-label="უკან">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <img className="logo" src={ASSETS.logo} alt="Drive" />
        <div className="auth-header-spacer" />
      </div>

      <section className="student-register-panel">
        <h1 className="title student-register-title">
          <span>გაიარე </span>
          <span className="title-accent">რეგისტრაცია</span>
        </h1>

        {generalError && (
          <div className="error-message" style={{ color: 'red', marginBottom: '1rem', textAlign: 'center' }}>
            {generalError}
          </div>
        )}

        <form className="student-register-form" onSubmit={handleSubmit}>
          <label className="student-field" htmlFor="student-name">
            <span className="label">მომხმარებელი</span>
            <span className={`student-input-wrap ${errors.name ? 'is-error' : ''}`}>
              <UserIcon />
              <input
                id="student-name"
                name="name"
                type="text"
                autoComplete="name"
                value={formData.name}
                onChange={handleChange}
              />
            </span>
            {errors.name && <span className="field-error">{errors.name}</span>}
          </label>

          <label className="student-field" htmlFor="student-phone">
            <span className="label">მობილურის ნომერი</span>
            <span className={`student-input-wrap ${errors.phone ? 'is-error' : ''}`}>
              <PhoneIcon />
              <input
                id="student-phone"
                name="phone"
                type="tel"
                placeholder="+995"
                autoComplete="tel"
                value={formData.phone}
                onChange={handleChange}
              />
            </span>
            {errors.phone && <span className="field-error">{errors.phone}</span>}
          </label>

          <label className="student-field" htmlFor="student-email">
            <span className="label">ელფოსტის მისამართი</span>
            <span className={`student-input-wrap ${errors.email ? 'is-error' : ''}`}>
              <MailIcon />
              <input
                id="student-email"
                name="email"
                type="email"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
              />
            </span>
            {errors.email && <span className="field-error">{errors.email}</span>}
          </label>

          <label className="student-field" htmlFor="student-password">
            <span className="label">პაროლი</span>
            <span className={`student-input-wrap ${errors.password ? 'is-error' : ''}`}>
              <KeyIcon />
              <input
                id="student-password"
                name="password"
                type="password"
                placeholder="************"
                autoComplete="new-password"
                value={formData.password}
                onChange={handleChange}
              />
            </span>
            {errors.password && <span className="field-error">{errors.password}</span>}
          </label>

          <label className="student-field" htmlFor="student-password-repeat">
            <span className="label">გაიმეორე პაროლი</span>
            <span className={`student-input-wrap ${errors.passwordRepeat ? 'is-error' : ''}`}>
              <KeyIcon />
              <input
                id="student-password-repeat"
                name="passwordRepeat"
                type="password"
                placeholder="************"
                autoComplete="new-password"
                value={formData.passwordRepeat}
                onChange={handleChange}
              />
            </span>
            {errors.passwordRepeat && <span className="field-error">{errors.passwordRepeat}</span>}
          </label>

          <label className="student-terms">
            <input
              type="checkbox"
              name="terms"
              checked={formData.terms}
              onChange={handleChange}
            />
            <span className="student-terms-check" aria-hidden="true" />
            <span>
              ვეთანხმები <a href="/student/terms">წესებს და პირობებს</a>
            </span>
          </label>
          {errors.terms && <span className="field-error" style={{ marginTop: '-0.5rem' }}>{errors.terms}</span>}

          <button
            className={`primary-button student-register-submit ${!isFormValid || loading ? 'is-disabled' : ''}`}
            type="submit"
            disabled={!isFormValid || loading}
          >
            <span className="button-text">{loading ? 'იტვირთება...' : 'რეგისტრაცია'}</span>
            {!loading && <svg className="button-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
          </button>
        </form>

        <div className="student-register-login">
          <span>უკვე გაქვს ანგარიში?</span>
          <a href="/login?role=student">შესვლა</a>
        </div>
      </section>
    </main>
  );
}
