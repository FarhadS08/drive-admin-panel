"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { signInTeacher } from "@/services/authService";

const ASSETS = {
  call: "/call.png",
  key: "/key.png",
  visibilityOff: "/visibility-off.png",
  arrow: "https://www.figma.com/api/mcp/asset/7848efef-f15e-4c36-acc0-2c1e71af5e13",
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

const ROLE_LOGIN_REDIRECTS = {
  student: "/student/home",
  teacher: "/teacher/home"
};

export default function Login() {
  return (
    <Suspense>
      <LoginContent />
    </Suspense>
  );
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const role = searchParams?.get('role')?.toLowerCase() || null;

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const roleLabel = ROLE_LABELS[role] ?? null;
  const registerHref = ROLE_REGISTER_LINKS[role] ?? "/register/student";
  const registerText = ROLE_REGISTER_TEXT[role] ?? "რეგისტრაცია";
  const recoveryHref = ROLE_RECOVERY_LINKS[role] ?? "/password-recovery";
  const redirectPath = ROLE_LOGIN_REDIRECTS[role] ?? "/";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!phone.trim()) {
      setError("შეიყვანეთ ტელეფონის ნომერი");
      return;
    }

    if (!password) {
      setError("შეიყვანეთ პაროლი");
      return;
    }

    setLoading(true);

    try {
      if (role === 'teacher') {
        await signInTeacher(phone, password);
        router.push(redirectPath);
      } else {
        // For students, implement similar logic
        setError("სტუდენტის ავტორიზაცია ჯერ არ არის განხორციელებული");
      }
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || 'შესვლა ვერ მოხერხდა');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <img className="logo" src={ASSETS.logo} alt="Drive" />
      <img className="orb" src={ASSETS.orb} alt="" aria-hidden="true" />

      <section className="login-panel">
        {roleLabel ? <div className="role-badge">როლი: {roleLabel}</div> : null}

        <h1 className="title">
          <span>შედი შენს </span>
          <span className="title-accent">ანგარიშზე!</span>
        </h1>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="field">
            <label className="label" htmlFor="phone">
              მობილურის ნომერი
            </label>
            <div className="input-wrapper">
              <img className="icon" src={ASSETS.call} alt="" aria-hidden="true" />
              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder="მობილურის ნომერი"
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label className="label" htmlFor="password">
              პაროლი
            </label>
            <div className="input-wrapper is-active">
              <img className="icon" src={ASSETS.key} alt="" aria-hidden="true" />
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="*************"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <img
                className="icon icon-right"
                src={ASSETS.visibilityOff}
                alt=""
                aria-hidden="true"
                style={{ cursor: 'pointer' }}
                onClick={() => setShowPassword(!showPassword)}
              />
            </div>
          </div>

          {error && (
            <div style={{ color: '#ff4444', textAlign: 'center', marginBottom: '10px' }}>
              {error}
            </div>
          )}

          <div className="row">
            <label className="remember">
              <input
                type="checkbox"
                name="remember"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              <span className="checkbox" aria-hidden="true" />
              <span className="remember-text">დამახსოვრება</span>
            </label>
            <Link className="link" href={recoveryHref}>
              პაროლის აღდგენა
            </Link>
          </div>

          <button
            className="primary-button"
            type="submit"
            disabled={loading}
          >
            <span className="button-text">{loading ? 'იტვირთება...' : 'შესვლა'}</span>
            <img className="button-icon" src={ASSETS.arrow} alt="" aria-hidden="true" />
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
