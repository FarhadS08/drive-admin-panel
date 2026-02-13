const ASSETS = {
  logo: "/logo.png",
  orb: "/orb.png",
  arrow: "https://www.figma.com/api/mcp/asset/7848efef-f15e-4c36-acc0-2c1e71af5e13"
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
  return (
    <main className="student-register-page">
      <img className="logo" src={ASSETS.logo} alt="Drive" />
      <img className="orb" src={ASSETS.orb} alt="" aria-hidden="true" />

      <section className="student-register-panel">
        <h1 className="title student-register-title">
          <span>გაიარე </span>
          <span className="title-accent">რეგისტრაცია</span>
        </h1>

        <form className="student-register-form" action="#" method="post">
          <label className="student-field" htmlFor="student-name">
            <span className="label">მომხმარებელი</span>
            <span className="student-input-wrap">
              <UserIcon />
              <input id="student-name" name="name" type="text" autoComplete="name" />
            </span>
          </label>

          <label className="student-field" htmlFor="student-phone">
            <span className="label">მობილურის ნომერი</span>
            <span className="student-input-wrap">
              <PhoneIcon />
              <input id="student-phone" name="phone" type="tel" placeholder="+995" autoComplete="tel" />
            </span>
          </label>

          <label className="student-field" htmlFor="student-email">
            <span className="label">ელფოსტის მისამართი</span>
            <span className="student-input-wrap">
              <MailIcon />
              <input id="student-email" name="email" type="email" autoComplete="email" />
            </span>
          </label>

          <label className="student-field" htmlFor="student-password">
            <span className="label">პაროლი</span>
            <span className="student-input-wrap is-error">
              <KeyIcon />
              <input
                id="student-password"
                name="password"
                type="password"
                defaultValue="*************"
                autoComplete="new-password"
              />
            </span>
          </label>

          <label className="student-field" htmlFor="student-password-repeat">
            <span className="label">გაიმეორე პაროლი</span>
            <span className="student-input-wrap is-error">
              <KeyIcon />
              <input
                id="student-password-repeat"
                name="passwordRepeat"
                type="password"
                defaultValue="*************"
                autoComplete="new-password"
              />
            </span>
          </label>

          <label className="student-terms">
            <input type="checkbox" name="terms" />
            <span className="student-terms-check" aria-hidden="true" />
            <span>
              ვეთანხმები <a href="#">წესებს და პირობებს</a>
            </span>
          </label>

          <button className="primary-button student-register-submit is-disabled" type="button" disabled>
            <span className="button-text">შესვლა</span>
            <img className="button-icon" src={ASSETS.arrow} alt="" aria-hidden="true" />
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
