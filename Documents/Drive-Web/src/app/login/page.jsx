import Link from "next/link";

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
  teacher: "/password-recovery?role=teacher"
};

export default function Login({ searchParams }) {
  const role =
    typeof searchParams?.role === "string" ? searchParams.role.toLowerCase() : null;
  const roleLabel = ROLE_LABELS[role] ?? null;
  const registerHref = ROLE_REGISTER_LINKS[role] ?? "/register/student";
  const registerText = ROLE_REGISTER_TEXT[role] ?? "რეგისტრაცია";
  const recoveryHref = ROLE_RECOVERY_LINKS[role] ?? "/password-recovery";
  const submitHref = ROLE_LOGIN_REDIRECTS[role] ?? "/password-recovery";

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

        <div className="login-form">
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
                type="password"
                placeholder="*************"
                autoComplete="current-password"
              />
              <img
                className="icon icon-right"
                src={ASSETS.visibilityOff}
                alt=""
                aria-hidden="true"
              />
            </div>
          </div>

          <div className="row">
            <label className="remember">
              <input type="checkbox" name="remember" />
              <span className="checkbox" aria-hidden="true" />
              <span className="remember-text">დამახსოვრება</span>
            </label>
            <Link className="link" href={recoveryHref}>
              პაროლის აღდგენა
            </Link>
          </div>

          <Link className="primary-button" href={submitHref}>
            <span className="button-text">შესვლა</span>
            <img className="button-icon" src={ASSETS.arrow} alt="" aria-hidden="true" />
          </Link>
        </div>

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
