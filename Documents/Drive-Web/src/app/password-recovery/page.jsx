"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/lib/firebase";

const ASSETS = {
  key: "/key.png",
  email: "/email.png",
  phone: "/phone.png",
  orb: "/orb.png"
};

export default function PasswordRecovery() {
  const [selected, setSelected] = useState("email");
  const [identifier, setIdentifier] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const router = useRouter();

  const getRoleFromQuery = () => {
    if (typeof window === "undefined") return "teacher";
    const role = new URLSearchParams(window.location.search).get("role");
    return role || "teacher";
  };

  const role = getRoleFromQuery();

  const handleSubmit = async () => {
    if (!identifier.trim()) {
      setError(selected === "email" ? "შეიყვანეთ ელფოსტა" : "შეიყვანეთ ტელეფონის ნომერი");
      return;
    }

    setLoading(true);
    setError("");

    try {
      if (selected === "email") {
        // Students use real email — use Firebase's built-in password reset
        await sendPasswordResetEmail(auth, identifier.trim());
        setEmailSent(true);
      } else {
        // Teachers use phone — send custom verification code
        const phone = identifier.replace(/\D/g, "");
        const response = await fetch("/api/send-verification", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone, type: "phone" }),
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          setError(data.error || "კოდის გაგზავნა ვერ მოხერხდა");
          return;
        }

        router.push(
          `/verification?role=${encodeURIComponent(role)}&method=phone&phone=${encodeURIComponent(phone)}&purpose=reset`
        );
      }
    } catch (err) {
      console.error("Recovery error:", err);
      if (err.code === "auth/user-not-found") {
        setError("ამ ელფოსტაზე ანგარიში არ მოიძებნა");
      } else if (err.code === "auth/invalid-email") {
        setError("არასწორი ელფოსტის ფორმატი");
      } else if (err.code === "auth/network-request-failed") {
        setError("ინტერნეტთან კავშირი ვერ მოხერხდა. შეამოწმეთ ინტერნეტი და სცადეთ თავიდან.");
      } else {
        setError("აღდგენა ვერ მოხერხდა. სცადეთ თავიდან.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (emailSent) {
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
            <span>ელფოსტა </span>
            <span className="title-accent">გაგზავნილია!</span>
          </h1>
          <div className="recovery-subtitle">
            <div className="subtitle-text">
              <span>პაროლის აღდგენის ბმული გაგზავნილია</span>
              <span>{identifier}-ზე</span>
            </div>
            <img className="subtitle-icon" src={ASSETS.key} alt="" aria-hidden="true" />
          </div>
          <p style={{ textAlign: "center", color: "#666", marginTop: "1rem" }}>
            შეამოწმეთ ელფოსტა და მიჰყევით ბმულს პაროლის შესაცვლელად
          </p>
          <button
            className="primary-button"
            type="button"
            onClick={() => router.push(`/login?role=${role}`)}
            style={{ marginTop: "2rem" }}
          >
            <span className="button-text">შესვლაზე დაბრუნება</span>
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
          <span>პაროლის </span>
          <span className="title-accent">აღდგენა</span>
        </h1>

        <div className="recovery-subtitle">
          <div className="subtitle-text">
            <span>დაგავიწყდა პაროლი? აირჩიე აღდგენის</span>
            <span>მეთოდი</span>
          </div>
          <img className="subtitle-icon" src={ASSETS.key} alt="" aria-hidden="true" />
        </div>

        <div className="recovery-options">
          <button
            className={`option-card ${selected === "email" ? "is-selected" : ""}`}
            type="button"
            onClick={() => { setSelected("email"); setIdentifier(""); setError(""); }}
          >
            <span className="option-icon" aria-hidden="true">
              <img src={ASSETS.email} alt="" />
            </span>
            <span className="option-text">
              <span className="option-title">ელფოსტით</span>
              <span>აღადგინე პაროლი</span>
              <span>ელფოსტის საშუალებით</span>
            </span>
          </button>

          <button
            className={`option-card ${selected === "phone" ? "is-selected" : ""}`}
            type="button"
            onClick={() => { setSelected("phone"); setIdentifier(""); setError(""); }}
          >
            <span className="option-icon" aria-hidden="true">
              <img src={ASSETS.phone} alt="" />
            </span>
            <span className="option-text">
              <span className="option-title">მობილურის ნომრით</span>
              <span>აღადგინე პაროლი</span>
              <span>მობილურის ნომრის საშუალებით</span>
            </span>
          </button>
        </div>

        <div style={{ margin: "1rem 0" }}>
          <input
            type={selected === "email" ? "email" : "tel"}
            placeholder={selected === "email" ? "შეიყვანეთ ელფოსტა" : "შეიყვანეთ ტელეფონის ნომერი (მაგ: 598932627)"}
            value={identifier}
            onChange={(e) => { setIdentifier(e.target.value); setError(""); }}
            className="otp-input"
            style={{
              width: "100%",
              padding: "14px 16px",
              fontSize: "16px",
              borderRadius: "12px",
              border: "1.5px solid #ddd",
              outline: "none",
              boxSizing: "border-box",
            }}
          />
        </div>

        {error && (
          <p style={{ color: "red", textAlign: "center", marginBottom: "0.5rem", fontSize: "14px" }}>{error}</p>
        )}

        <button
          className={`primary-button ${loading ? "is-loading" : ""}`}
          type="button"
          disabled={loading}
          onClick={handleSubmit}
        >
          <span className="button-text">{loading ? "იტვირთება..." : "გაგზავნა"}</span>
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
