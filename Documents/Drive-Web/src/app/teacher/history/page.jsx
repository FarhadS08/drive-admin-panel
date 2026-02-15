"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import TeacherDashboardHeader from "../components/TeacherDashboardHeader";

const ASSETS = {
  cone: "/traffic-light.png",
  traffic: "/cone.png"
};

const RANGE_ITEMS = [
  { label: "დღეს", days: 1 },
  { label: "7 დღე", days: 7 },
  { label: "30 დღე", days: 30 },
  { label: "3 თვე", days: 90 },
  { label: "6 თვე", days: 180 },
  { label: "12 თვე", days: 365 },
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

const STATUS_LABELS = {
  confirmed: "დადასტურებული",
  completed: "დასრულებული",
  cancelled: "გაუქმებული",
  "no-show": "გამოუცხადებელი",
  pending: "მოლოდინში",
};

function formatDate(dateStr) {
  if (!dateStr) return '';
  const months = ['იანვარი', 'თებერვალი', 'მარტი', 'აპრილი', 'მაისი', 'ივნისი',
    'ივლისი', 'აგვისტო', 'სექტემბერი', 'ოქტომბერი', 'ნოემბერი', 'დეკემბერი'];
  const [year, month, day] = dateStr.split('-');
  return `${parseInt(day)} ${months[parseInt(month) - 1]}, ${year}`;
}

export default function TeacherHistoryPage() {
  const { user, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeRange, setActiveRange] = useState(0);

  useEffect(() => {
    async function fetchBookings() {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/bookings?userId=${user.uid}&role=teacher`);
        const data = await res.json();
        if (data.success) {
          setBookings(data.bookings);
        }
      } catch (err) {
        console.error('Error fetching bookings:', err);
      } finally {
        setLoading(false);
      }
    }

    if (!authLoading) {
      fetchBookings();
    }
  }, [user, authLoading]);

  // Filter bookings by selected range
  const filteredBookings = useMemo(() => {
    const days = RANGE_ITEMS[activeRange].days;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const cutoffStr = cutoff.toISOString().split('T')[0];

    return bookings.filter((b) => b.date >= cutoffStr);
  }, [bookings, activeRange]);

  // Group by date
  const groupedEntries = useMemo(() => {
    const groups = {};
    filteredBookings.forEach((booking) => {
      const dateKey = booking.date || 'unknown';
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(booking);
    });
    // Sort dates descending
    return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
  }, [filteredBookings]);

  if (authLoading || loading) {
    return (
      <main className="teacher-dashboard-page teacher-history-page">
        <div style={{ textAlign: 'center', padding: '3rem' }}>იტვირთება...</div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="teacher-dashboard-page teacher-history-page">
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <p>გთხოვთ შეხვიდეთ სისტემაში</p>
          <a href="/login?role=teacher">შესვლა</a>
        </div>
      </main>
    );
  }

  return (
    <main className="teacher-dashboard-page teacher-history-page">
      <TeacherDashboardHeader navItems={NAV_ITEMS} searchId="teacher-history-search" />

      <section className="teacher-history-screen">
        <header className="teacher-history-screen-head">
          <h1>ისტორიები</h1>
          <p>თქვენი დასრულებული გაკვეთილები და ჩატარებული საათები</p>
        </header>

        <div className="teacher-history-screen-filters" role="tablist" aria-label="History range">
          {RANGE_ITEMS.map((item, index) => (
            <button
              key={item.label}
              type="button"
              className={`teacher-history-screen-filter ${index === activeRange ? "is-active" : ""}`}
              aria-selected={index === activeRange}
              onClick={() => setActiveRange(index)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="teacher-history-screen-list">
          {groupedEntries.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#666' }}>
              <p>ამ პერიოდში ისტორია არ არის</p>
            </div>
          ) : (
            groupedEntries.map(([date, rows]) => (
              <div key={date} className="teacher-history-screen-group">
                <h2>{formatDate(date)}</h2>

                <div className="teacher-history-screen-grid">
                  {rows.map((entry) => (
                    <article key={entry.id} className="teacher-history-screen-card">
                      <div className={`teacher-history-screen-icon is-${entry.classType === 'training' ? 'field' : 'city'}`}>
                        <img src={entry.classType === 'training' ? ASSETS.cone : ASSETS.traffic} alt="" aria-hidden="true" />
                      </div>

                      <div className="teacher-history-screen-copy">
                        <h3>{entry.studentName || entry.relatedUserName || 'სტუდენტი'}</h3>
                        <p>{entry.classType === 'training' ? 'მოედნის გაკვეთილი' : 'ქალაქის გაკვეთილი'}</p>
                        <span>{entry.times?.join(', ') || ''}</span>
                      </div>

                      <div className="teacher-history-screen-meta">
                        <strong>{entry.totalPrice || entry.price || 0} ₾</strong>
                        <small>{STATUS_LABELS[entry.status] || entry.status}</small>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
