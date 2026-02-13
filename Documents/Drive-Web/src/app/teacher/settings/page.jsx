"use client";

import { useState } from "react";
import TeacherDashboardHeader from "../components/TeacherDashboardHeader";

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4 10.7 12 4l8 6.7v8a1 1 0 0 1-1 1h-5v-5.2h-4V20H5a1 1 0 0 1-1-1z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GearIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="3.4" fill="none" stroke="currentColor" strokeWidth="2" />
      <path
        d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.7 5.7l1.6 1.6M16.7 16.7l1.6 1.6M18.3 5.7l-1.6 1.6M7.3 16.7l-1.6 1.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BookmarkIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M7 3h10a1 1 0 0 1 1 1v16l-6-3.5L6 20V4a1 1 0 0 1 1-1z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HistoryIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4.8 10H2l2.8-2.8V10Zm0 0a8 8 0 1 1-1 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12 8v4l2.6 1.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 3 4.8 6v5.3c0 4.2 2.9 8 7.2 9.6 4.3-1.6 7.2-5.4 7.2-9.6V6z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="m9.4 12 1.8 1.8 3.6-3.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const NAV_ITEMS = [
  { label: "მთავარი", href: "/teacher/home", icon: HomeIcon },
  { label: "პარამეტრები", href: "/teacher/settings", active: true, icon: GearIcon },
  { label: "გეგმები", href: "/teacher/plans", icon: BookmarkIcon },
  { label: "ისტორიები", href: "/teacher/history", icon: HistoryIcon },
  { label: "პოლიტიკა", href: "/teacher/terms", icon: ShieldIcon }
];

export default function TeacherSettingsPage() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  return (
    <main className="teacher-dashboard-page teacher-settings-page">
      <TeacherDashboardHeader navItems={NAV_ITEMS} searchId="teacher-settings-search" />

      <section className="teacher-settings-content" aria-label="Teacher settings">
        <div className="teacher-settings-grid">
          <div className="teacher-settings-column">
            <h2 className="teacher-settings-title">ანგარიშის მართვა</h2>
            <div className="teacher-settings-list">
              <div className="teacher-settings-item teacher-settings-item-switch">
                <span>შეტყობინებები</span>
                <button
                  type="button"
                  className={`teacher-settings-switch ${notificationsEnabled ? "is-on" : ""}`}
                  onClick={() => setNotificationsEnabled((value) => !value)}
                  role="switch"
                  aria-checked={notificationsEnabled}
                  aria-label="შეტყობინებები"
                />
              </div>
              <a href="/teacher/profile/edit" className="teacher-settings-item">
                პროფილის რედაქტირება
              </a>
              <button type="button" className="teacher-settings-item">
                ენის შეცვლა
              </button>
            </div>
          </div>

          <div className="teacher-settings-column">
            <h2 className="teacher-settings-title">სერვისის ინფორმაცია</h2>
            <div className="teacher-settings-list">
              <button type="button" className="teacher-settings-item">
                ჩვენს შესახებ
              </button>
              <button type="button" className="teacher-settings-item">
                შენიშვნები
              </button>
              <a href="/teacher/terms" className="teacher-settings-item">
                წესები და პირობები
              </a>
            </div>
          </div>
        </div>

        <div className="teacher-settings-actions">
          <a href="/login?role=teacher" className="teacher-settings-logout">
            ანგარიშიდან გასვლა
          </a>
        </div>
      </section>
    </main>
  );
}
