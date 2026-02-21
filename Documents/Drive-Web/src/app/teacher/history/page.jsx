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
        const res = await fetch(`/api/bookings?userId=${user.uid}&role=teacher&status=completed`);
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
    const cutoffStr = `${cutoff.getFullYear()}-${String(cutoff.getMonth() + 1).padStart(2, '0')}-${String(cutoff.getDate()).padStart(2, '0')}`;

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
      <TeacherDashboardHeader activePage="history" />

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
                        <span>{entry.times?.map((t) => {
                          const dur = entry.lessonDuration || 45;
                          const sH = Number(t.slice(0, 2));
                          const sM = Number(t.slice(3, 5));
                          const total = sH * 60 + sM + dur;
                          const eH = String(Math.floor(total / 60)).padStart(2, '0');
                          const eM = String(total % 60).padStart(2, '0');
                          return `${t}-${eH}:${eM}`;
                        }).join(', ') || ''}</span>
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
