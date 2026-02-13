"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const ASSETS = {
  logo: "/logo.png",
  student: "/role-student.svg",
  teacher: "/Compact.png",
  arrow: "https://www.figma.com/api/mcp/asset/7848efef-f15e-4c36-acc0-2c1e71af5e13"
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
          <span> ან მასწავლებელი.</span>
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
          <img className="button-icon" src={ASSETS.arrow} alt="" aria-hidden="true" />
        </button>
      </section>
    </main>
  );
}
