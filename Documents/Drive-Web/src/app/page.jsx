"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const ASSETS = {
  logo: "/logo.png",
  student: "/role-student.svg",
  teacher: "/Compact.png",
};

const ROLE_ROUTES = {
  student: "/login?role=student",
  teacher: "/login?role=teacher"
};

export default function RoleSelect() {
  const [role, setRole] = useState(null);
  const router = useRouter();

  return (
    <main className="role-page">
      <img className="logo" src={ASSETS.logo} alt="Drive" />
      <div className="role-rings" aria-hidden="true" />

      <section className="role-panel">
        <h1 className="role-title">
          <span>აირჩიე როლი </span>
          <span className="title-accent">მოსწავლე</span>
          <span> ან </span>
          <span className="title-accent">მასწავლებელი.</span>
        </h1>

        <div className="role-cards">
          <button
            className={`role-card ${role === "student" ? "is-selected" : ""}`}
            type="button"
            aria-pressed={role === "student"}
            onClick={() => setRole("student")}
          >
            <span className="role-card-radio" aria-hidden="true" />
            <span className="role-card-body">
              <span className="role-icon" aria-hidden="true">
                <img src={ASSETS.student} alt="" />
              </span>
              <span className="role-card-label">მოსწავლე</span>
            </span>
          </button>

          <button
            className={`role-card ${role === "teacher" ? "is-selected" : ""}`}
            type="button"
            aria-pressed={role === "teacher"}
            onClick={() => setRole("teacher")}
          >
            <span className="role-card-radio" aria-hidden="true" />
            <span className="role-card-body">
              <span className="role-icon" aria-hidden="true">
                <img src={ASSETS.teacher} alt="" />
              </span>
              <span className="role-card-label">მასწავლებელი</span>
            </span>
          </button>
        </div>

        <button
          className={`primary-button ${role ? "" : "is-disabled"}`}
          type="button"
          disabled={!role}
          onClick={() => {
            if (!role) return;
            router.push(ROLE_ROUTES[role]);
          }}
        >
          <span className="button-text">შესვლა</span>
          <svg className="button-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
      </section>
    </main>
  );
}
