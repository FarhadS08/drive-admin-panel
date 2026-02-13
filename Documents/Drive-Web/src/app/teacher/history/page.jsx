"use client";

import { useMemo, useState } from "react";
import TeacherDashboardHeader from "../components/TeacherDashboardHeader";

const ASSETS = {
  cone: "/traffic-light.png",
  traffic: "/cone.png"
};

const RANGE_ITEMS = ["დღეს", "7 დღე", "30 დღე", "3 თვე", "6 თვე", "12 თვე"];

const HISTORY_ENTRIES = [
  {
    date: "20 აპრილი, 2025",
    student: "ემირ გიორგაძე",
    lessonType: "მოედნის გაკვეთილი",
    time: "15:00 - 16:00",
    amount: "40 ₾",
    status: "დასრულებული",
    icon: ASSETS.cone,
    tone: "field"
  },
  {
    date: "20 აპრილი, 2025",
    student: "ალექსი გაბაშვილი",
    lessonType: "ქალაქის გაკვეთილი",
    time: "16:00 - 17:00",
    amount: "40 ₾",
    status: "დასრულებული",
    icon: ASSETS.traffic,
    tone: "city"
  },
  {
    date: "19 აპრილი, 2025",
    student: "მარიამ ხაბელაშვილი",
    lessonType: "ქალაქის გაკვეთილი",
    time: "12:00 - 13:00",
    amount: "40 ₾",
    status: "დასრულებული",
    icon: ASSETS.traffic,
    tone: "city"
  },
  {
    date: "19 აპრილი, 2025",
    student: "ნინა კობახიძე",
    lessonType: "მოედნის გაკვეთილი",
    time: "13:00 - 14:00",
    amount: "40 ₾",
    status: "დასრულებული",
    icon: ASSETS.cone,
    tone: "field"
  }
];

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
  { label: "პარამეტრები", href: "/teacher/settings", icon: GearIcon },
  { label: "გეგმები", href: "/teacher/plans", icon: BookmarkIcon },
  { label: "ისტორიები", href: "/teacher/history", active: true, icon: HistoryIcon },
  { label: "პოლიტიკა", href: "/teacher/terms", icon: ShieldIcon }
];

export default function TeacherHistoryPage() {
  const [activeRange, setActiveRange] = useState(RANGE_ITEMS[0]);

  const groupedEntries = useMemo(() => {
    return HISTORY_ENTRIES.reduce((accumulator, entry) => {
      if (!accumulator[entry.date]) {
        accumulator[entry.date] = [];
      }

      accumulator[entry.date].push(entry);
      return accumulator;
    }, {});
  }, []);

  return (
    <main className="teacher-dashboard-page teacher-history-page">
      <TeacherDashboardHeader navItems={NAV_ITEMS} searchId="teacher-history-search" />

      <section className="teacher-history-screen">
        <header className="teacher-history-screen-head">
          <h1>ისტორიები</h1>
          <p>თქვენი დასრულებული გაკვეთილები და ჩატარებული საათები</p>
        </header>

        <div className="teacher-history-screen-filters" role="tablist" aria-label="History range">
          {RANGE_ITEMS.map((item) => (
            <button
              key={item}
              type="button"
              className={`teacher-history-screen-filter ${item === activeRange ? "is-active" : ""}`}
              aria-selected={item === activeRange}
              onClick={() => setActiveRange(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="teacher-history-screen-list">
          {Object.entries(groupedEntries).map(([date, rows]) => (
            <div key={date} className="teacher-history-screen-group">
              <h2>{date}</h2>

              <div className="teacher-history-screen-grid">
                {rows.map((entry) => (
                  <article key={`${entry.date}-${entry.student}-${entry.time}`} className="teacher-history-screen-card">
                    <div className={`teacher-history-screen-icon is-${entry.tone}`}>
                      <img src={entry.icon} alt="" aria-hidden="true" />
                    </div>

                    <div className="teacher-history-screen-copy">
                      <h3>{entry.student}</h3>
                      <p>{entry.lessonType}</p>
                      <span>{entry.time}</span>
                    </div>

                    <div className="teacher-history-screen-meta">
                      <strong>{entry.amount}</strong>
                      <small>{entry.status}</small>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
