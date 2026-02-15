"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import Link from "next/link";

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

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M16 2v4M8 2v4M3 10h18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function ConeSmallIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 4 18.7 19H5.3z" fill="currentColor" opacity="0.9" />
      <rect x="3" y="19" width="18" height="3" rx="1.5" fill="currentColor" opacity="0.7" />
      <path d="M9.4 10h5.2M8.2 14h7.6" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function TrafficSmallIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="7" y="2.5" width="10" height="16.5" rx="3" fill="currentColor" />
      <circle cx="12" cy="6.5" r="1.7" fill="#ffffff" />
      <circle cx="12" cy="10.8" r="1.7" fill="#ffffff" />
      <circle cx="12" cy="15.1" r="1.7" fill="#ffffff" />
      <rect x="11.2" y="18.5" width="1.6" height="3" rx="0.8" fill="currentColor" />
    </svg>
  );
}

const NAV_ITEMS = [
  { label: "მთავარი", href: "/teacher/home", icon: HomeIcon },
  { label: "პარამეტრები", href: "/teacher/settings", icon: GearIcon },
  { label: "გეგმები", href: "/teacher/plans", active: true, icon: BookmarkIcon },
  { label: "ისტორიები", href: "/teacher/history", icon: HistoryIcon },
  { label: "პოლიტიკა", href: "/teacher/terms", icon: ShieldIcon }
];

const LEFT_COLUMN = ["09:00", "10:00", "11:00", "12:00"];
const RIGHT_COLUMN = ["13:00", "14:00", "15:00", "16:00"];

function ScheduleSlot({ time, booking, onMarkComplete, onMarkNoShow, actionLoading }) {
  const stateClass = booking ? `is-booked is-${booking.classType === 'training' ? 'field' : 'city'}` : "is-empty";
  const isPast = booking && isBookingPast(booking.date, time);

  return (
    <div className={`student-plans-slot ${stateClass}`}>
      {booking ? (
        <>
          <div className="student-plans-slot-copy">
            <p className="student-plans-slot-title">{booking.studentName || booking.relatedUserName}</p>
            <p className="student-plans-slot-range">{time}</p>
            {isPast && booking.status === 'confirmed' && (
              <div className="teacher-booking-actions">
                <button
                  className="teacher-booking-btn teacher-booking-btn-complete"
                  onClick={(e) => {
                    e.stopPropagation();
                    onMarkComplete(booking.id);
                  }}
                  disabled={actionLoading}
                >
                  ✓ დასრულდა
                </button>
                <button
                  className="teacher-booking-btn teacher-booking-btn-noshow"
                  onClick={(e) => {
                    e.stopPropagation();
                    onMarkNoShow(booking.id);
                  }}
                  disabled={actionLoading}
                >
                  ✗ არ გამოცხადდა
                </button>
              </div>
            )}
          </div>
          <span className="student-plans-slot-icon" aria-hidden="true">
            {booking.classType === "training" ? <ConeSmallIcon /> : <TrafficSmallIcon />}
          </span>
        </>
      ) : (
        <span className="student-plans-slot-empty-mark" aria-hidden="true" />
      )}
    </div>
  );
}

function isBookingPast(dateStr, timeStr) {
  const bookingDate = new Date(`${dateStr}T${timeStr}`);
  const now = new Date();
  return bookingDate < now;
}

function Column({ times, bookingsByTime, onMarkComplete, onMarkNoShow, actionLoading }) {
  return (
    <div className="student-plans-column">
      {times.map((time) => (
        <div key={time} className="student-plans-row">
          <p className="student-plans-time">{time}</p>
          <div className="student-plans-dash" />
          <ScheduleSlot
            time={time}
            booking={bookingsByTime[time]}
            onMarkComplete={onMarkComplete}
            onMarkNoShow={onMarkNoShow}
            actionLoading={actionLoading}
          />
        </div>
      ))}
    </div>
  );
}

export default function TeacherPlansPage() {
  const { user, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(null);
  const [availableDates, setAvailableDates] = useState([]);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchBookings = async () => {
    if (!user) return;

    try {
      const res = await fetch(`/api/bookings?userId=${user.uid}&role=teacher`);
      const data = await res.json();
      if (data.success) {
        // Filter for upcoming bookings only (pending/confirmed)
        const upcomingBookings = data.bookings.filter(
          (b) => b.status === 'pending' || b.status === 'confirmed'
        );
        setBookings(upcomingBookings);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Generate next 7 days
    const dates = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push(date.toISOString().split('T')[0]);
    }
    setAvailableDates(dates);
    setSelectedDate(dates[0]);

    if (!authLoading && user) {
      fetchBookings();
    } else if (!authLoading && !user) {
      setLoading(false);
    }
  }, [user, authLoading]);

  const handleMarkComplete = async (bookingId) => {
    setActionLoading(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId,
          action: 'complete',
          userId: user.uid,
          userRole: 'teacher',
        }),
      });
      const data = await res.json();
      if (data.success) {
        fetchBookings();
        alert('გაკვეთილი მონიშნულია როგორც დასრულებული');
      } else {
        alert('შეცდომა: ' + data.error);
      }
    } catch (error) {
      console.error('Error marking complete:', error);
      alert('შეცდომა');
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkNoShow = async (bookingId) => {
    setActionLoading(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId,
          action: 'no-show',
          userId: user.uid,
          userRole: 'teacher',
        }),
      });
      const data = await res.json();
      if (data.success) {
        fetchBookings();
        alert('გაკვეთილი მონიშნულია როგორც "გამოუცხადებელი"');
      } else {
        alert('შეცდომა: ' + data.error);
      }
    } catch (error) {
      console.error('Error marking no-show:', error);
      alert('შეცდომა');
    } finally {
      setActionLoading(false);
    }
  };

  // Group bookings by time for the selected date
  const bookingsByTime = {};
  if (selectedDate) {
    bookings
      .filter(booking => booking.date === selectedDate)
      .forEach(booking => {
        booking.times?.forEach(time => {
          bookingsByTime[time] = booking;
        });
      });
  }

  const getDayNumber = (dateStr) => {
    const date = new Date(dateStr);
    return date.getDate();
  };

  const getDayLabel = (dateStr) => {
    const today = new Date().toISOString().split('T')[0];
    if (dateStr === today) return 'დღეს';
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    if (dateStr === tomorrow.toISOString().split('T')[0]) return 'ხვალ';
    return getDayName(new Date(dateStr).getDay());
  };

  const getDayName = (dayIndex) => {
    const days = ['კვი', 'ორშ', 'სამ', 'ოთხ', 'ხუთ', 'პარ', 'შაბ'];
    return days[dayIndex];
  };

  if (authLoading || loading) {
    return (
      <main className="teacher-dashboard-page teacher-plans-page">
        <div style={{ textAlign: 'center', padding: '3rem' }}>იტვირთება...</div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="teacher-dashboard-page teacher-plans-page">
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <p>გთხოვთ შეხვიდეთ სისტემაში</p>
          <a href="/login?role=teacher">შესვლა</a>
        </div>
      </main>
    );
  }

  return (
    <main className="teacher-dashboard-page teacher-plans-page">
      <header className="student-home-topbar">
        <a className="student-home-logo" href="/teacher/home">
          <img src="/logo.png" alt="Drive" />
        </a>
        <nav className="student-home-actions" aria-label="Teacher actions">
          <Link href="/teacher/availability" className="student-home-action-link">
            <CalendarIcon />
            <span>განრიგი</span>
          </Link>
        </nav>
      </header>

      <nav className="student-home-menu" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.label}
              href={item.href}
              className={`student-home-menu-item ${item.active ? 'is-active' : ''}`}
            >
              <Icon />
              <span>{item.label}</span>
            </a>
          );
        })}
      </nav>

      <section className="student-plans-content teacher-plans-content" aria-label="Teacher lesson plans">
        <div className="student-plans-days" role="tablist" aria-label="Select date">
          {availableDates.map((date) => (
            <button
              key={date}
              type="button"
              className={`student-plans-day ${date === selectedDate ? "is-active" : ""}`}
              aria-selected={date === selectedDate}
              onClick={() => setSelectedDate(date)}
            >
              <span>{getDayLabel(date)}</span>
              <strong>{getDayNumber(date)}</strong>
            </button>
          ))}
        </div>

        <div className="student-plans-timeline">
          <Column
            times={LEFT_COLUMN}
            bookingsByTime={bookingsByTime}
            onMarkComplete={handleMarkComplete}
            onMarkNoShow={handleMarkNoShow}
            actionLoading={actionLoading}
          />
          <Column
            times={RIGHT_COLUMN}
            bookingsByTime={bookingsByTime}
            onMarkComplete={handleMarkComplete}
            onMarkNoShow={handleMarkNoShow}
            actionLoading={actionLoading}
          />
        </div>

        <p className="student-plans-hint">
          გასული გაკვეთილებისთვის: მონიშნეთ როგორც დასრულებული ან გამოუცხადებელი
        </p>
      </section>
    </main>
  );
}
