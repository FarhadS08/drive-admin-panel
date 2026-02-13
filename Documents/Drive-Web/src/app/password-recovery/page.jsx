"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const ASSETS = {
  key: "/key.png",
  email: "/email.png",
  phone: "/phone.png",
  arrow: "https://www.figma.com/api/mcp/asset/baabe03f-5163-4ab9-9943-b76bc331cf84",
  orb: "/orb.png"
};

const SOFT_BYPASS_ENABLED = process.env.NEXT_PUBLIC_SOFT_BYPASS !== "false";

export default function PasswordRecovery() {
  const [selected, setSelected] = useState("email");
  const router = useRouter();

  const getRoleFromQuery = () => {
    if (typeof window === "undefined") return "teacher";
    const role = new URLSearchParams(window.location.search).get("role");
    return role || "teacher";
  };

  return (
    <main className="recovery-page">
      <img className="orb" src={ASSETS.orb} alt="" aria-hidden="true" />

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
            onClick={() => setSelected("email")}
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
            onClick={() => setSelected("phone")}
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

        <button
          className="primary-button"
          type="button"
          onClick={() => {
            const role = getRoleFromQuery();
            router.push(`/verification?role=${encodeURIComponent(role)}&method=${selected}`);
          }}
        >
          <span className="button-text">არჩევა</span>
          <img className="button-icon" src={ASSETS.arrow} alt="" aria-hidden="true" />
        </button>

        {SOFT_BYPASS_ENABLED ? (
          <button
            className="flow-bypass"
            type="button"
            onClick={() => router.push("/teacher/home")}
          >
            გამოტოვება (დევ რეჟიმი)
          </button>
        ) : null}
      </section>
    </main>
  );
}
