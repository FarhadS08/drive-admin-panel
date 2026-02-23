'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/AuthContext';

const ASSETS = {
  call: "/call.png",
  key: "/key.png",
  visibilityOff: "/visibility-off.png",
  visibilityOn: "/visibility-on.png",
  orb: "/orb.png",
  logo: "/logo.png"
};

const ROLE_LABELS = {
  student: "მოსწავლე",
  teacher: "მასწავლებელი"
};

const ROLE_REGISTER_LINKS = {
  student: "/register/student",
  teacher: "/register/teacher"
};

const ROLE_REGISTER_TEXT = {
  student: "მოსწავლის რეგისტრაცია",
  teacher: "მასწავლებლის რეგისტრაცია"
};

const ROLE_RECOVERY_LINKS = {
  student: "/password-recovery?role=student",
  teacher: "/password-recovery?role=teacher"
};

const ROLE_REDIRECTS = {
  student: "/student/home",
  teacher: "/teacher/home"
};

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signIn, signInWithPhone, userProfile } = useAuth();

  const role = searchParams.get('role')?.toLowerCase() || null;
  const isTeacherLogin = role === 'teacher';
  const roleLabel = ROLE_LABELS[role] ?? null;
  const registerHref = ROLE_REGISTER_LINKS[role] ?? "/register/student";
  const registerText = ROLE_REGISTER_TEXT[role] ?? "რეგისტრაცია";
  const recoveryHref = ROLE_RECOVERY_LINKS[role] ?? "/password-recovery";
  const redirectTo = ROLE_REDIRECTS[role] ?? "/student/home";

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    remember: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.email || !formData.password) {
      setError(isTeacherLogin ? 'შეავსეთ ტელეფონის ნომერი და პაროლი' : 'შეავსეთ ყველა ველი');
      return;
    }

    setLoading(true);

    try {
      let user;
      if (isTeacherLogin) {
        // Teachers use phone-based auth ({phone}@drivenet.ge)
        user = await signInWithPhone(formData.email, formData.password);
      } else {
        // Students use real email auth
        user = await signIn(formData.email, formData.password);
      }

      if (user) {
        // For teachers, the teacher layout will handle the redirect
        // to /teacher/pending if not approved
        router.push(redirectTo);
      }
    } catch (error) {
      console.error('Login error:', error);
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        setError(isTeacherLogin ? 'არასწორი ტელეფონის ნომერი ან პაროლი' : 'არასწორი ელფოსტა ან პაროლი');
      } else if (error.code === 'auth/invalid-email') {
        setError(isTeacherLogin ? 'არასწორი ტელეფონის ნომრის ფორმატი' : 'არასწორი ელფოსტის ფორმატი');
      } else if (error.code === 'auth/too-many-requests') {
        setError('ძალიან ბევრი მცდელობა. სცადეთ მოგვიანებით.');
      } else if (error.code === 'auth/network-request-failed') {
        setError('ინტერნეტთან კავშირი ვერ მოხერხდა. შეამოწმეთ ინტერნეტი და სცადეთ თავიდან.');
      } else {
        setError('შესვლა ვერ მოხერხდა. სცადეთ თავიდან.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <img className="orb" src={ASSETS.orb} alt="" aria-hidden="true" />

      <div className="auth-header">
        <button
          className="back-button"
          type="button"
          onClick={() => router.push('/')}
          aria-label="უკან"
        >
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <img className="logo" src={ASSETS.logo} alt="Drive" />
        <div className="auth-header-spacer" />
      </div>

      <section className="login-panel">
        {roleLabel ? <div className="role-badge">როლი: {roleLabel}</div> : null}

        <h1 className="title">
          <span>შედი შენს </span>
          <span className="title-accent">ანგარიშზე!</span>
        </h1>

        {error && (
          <div className="error-message" style={{ color: 'red', marginBottom: '1rem', textAlign: 'center' }}>
            {error}
          </div>
        )}

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="field">
            <label className="label" htmlFor="email">
              {isTeacherLogin ? 'ტელეფონი / პირადი ნომერი' : 'ელფოსტა'}
            </label>
            <div className={`input-wrapper ${formData.email ? 'is-active' : ''}`}>
              <img className="icon" src={ASSETS.call} alt="" aria-hidden="true" />
              <input
                id="email"
                name="email"
                type={isTeacherLogin ? 'text' : 'email'}
                placeholder={isTeacherLogin ? 'მაგ: 598932627 ან 33001064976' : 'ელფოსტა'}
                autoComplete={isTeacherLogin ? 'username' : 'email'}
                value={formData.email}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="field">
            <label className="label" htmlFor="password">
              პაროლი
            </label>
            <div className={`input-wrapper ${formData.password ? 'is-active' : ''}`}>
              <img className="icon" src={ASSETS.key} alt="" aria-hidden="true" />
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="*************"
                autoComplete="current-password"
                value={formData.password}
                onChange={handleChange}
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              >
                <img
                  className="icon icon-right"
                  src={showPassword ? ASSETS.visibilityOn : ASSETS.visibilityOff}
                  alt={showPassword ? 'დამალვა' : 'ჩვენება'}
                />
              </button>
            </div>
          </div>

          <div className="row">
            <label className="remember">
              <input
                type="checkbox"
                name="remember"
                checked={formData.remember}
                onChange={handleChange}
              />
              <span className="checkbox" aria-hidden="true" />
              <span className="remember-text">დამახსოვრება</span>
            </label>
            <Link className="link" href={recoveryHref}>
              პაროლის აღდგენა
            </Link>
          </div>

          <button
            className={`primary-button ${loading ? 'is-loading' : ''}`}
            type="submit"
            disabled={loading}
          >
            <span className="button-text">{loading ? 'იტვირთება...' : 'შესვლა'}</span>
            {!loading && <svg className="button-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
          </button>
        </form>

        <div className="register">
          <span className="register-text">ჯერ არგაქვს ანგარიში?</span>
          <Link className="register-link" href={registerHref}>
            {registerText}
          </Link>
        </div>
      </section>
    </main>
  );
}

export default function Login() {
  return (
    <Suspense fallback={<div style={{ textAlign: 'center', padding: '3rem' }}>იტვირთება...</div>}>
      <LoginContent />
    </Suspense>
  );
}
