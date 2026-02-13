import Link from "next/link";

const ASSETS = {
  illustration: "/verification-illustration.png",
  arrow: "https://www.figma.com/api/mcp/asset/7848efef-f15e-4c36-acc0-2c1e71af5e13"
};

const SOFT_BYPASS_ENABLED = process.env.NEXT_PUBLIC_SOFT_BYPASS !== "false";

export default function Verification({ searchParams }) {
  const role =
    typeof searchParams?.role === "string" ? searchParams.role.toLowerCase() : "teacher";
  const nextHref = role === "student" ? "/student/home" : "/teacher/home";

  return (
    <main className="verify-page">
      <section className="verify-panel">
        <img
          className="verify-illustration"
          src={ASSETS.illustration}
          alt=""
          aria-hidden="true"
        />

        <h1 className="verify-title">
          <span>გაიარე </span>
          <span className="title-accent">ვერიფიკაცია!</span>
          <span className="verify-badge" aria-hidden="true">✓</span>
        </h1>

        <p className="verify-subtitle">
          ჩვენ გამოგიგზავნეთ კოდი ***
          <br />
          *** 585 ნომერზე
        </p>

        <div className="otp-grid" role="group" aria-label="Verification code">
          <input className="otp-input" inputMode="numeric" maxLength={1} aria-label="Digit 1" />
          <input className="otp-input" inputMode="numeric" maxLength={1} aria-label="Digit 2" />
          <input className="otp-input" inputMode="numeric" maxLength={1} aria-label="Digit 3" />
          <input className="otp-input" inputMode="numeric" maxLength={1} aria-label="Digit 4" />
        </div>

        <button className="secondary-button" type="button" disabled>
          თავიდან გაგზავნა
        </button>

        <Link className="primary-button" href={nextHref}>
          <span className="button-text">დადასტურება</span>
          <img className="button-icon" src={ASSETS.arrow} alt="" aria-hidden="true" />
        </Link>

        {SOFT_BYPASS_ENABLED ? (
          <Link className="flow-bypass" href={nextHref}>
            გამოტოვება (დევ რეჟიმი)
          </Link>
        ) : null}
      </section>
    </main>
  );
}
