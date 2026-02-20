"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import TeacherDashboardHeader from "../components/TeacherDashboardHeader";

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

const LEFT_COLUMN = ["09:00", "10:00", "11:00", "12:00"];
const RIGHT_COLUMN = ["13:00", "14:00", "15:00", "16:00"];

function formatTimeRange(time, lessonDuration) {
  const duration = lessonDuration || 60;
  const startH = Number(time.slice(0, 2));
  const startM = Number(time.slice(3, 5));
  const totalMin = startH * 60 + startM + duration;
  const endH = String(Math.floor(totalMin / 60)).padStart(2, '0');
  const endM = String(totalMin % 60).padStart(2, '0');
  return `${time}-${endH}:${endM}`;
}

function ScheduleSlot({ time, booking, onMarkComplete, onMarkNoShow, actionLoading }) {
  const stateClass = booking ? `is-booked is-${booking.classType === 'training' ? 'field' : 'city'}` : "is-empty";
  const isPast = booking && isBookingPast(booking.date, time);

  return (
    <div className={`student-plans-slot ${stateClass}`}>
      {booking ? (
        <>
          <div className="student-plans-slot-copy">
            <p className="student-plans-slot-title">{booking.studentName || booking.relatedUserName}</p>
            <p className="student-plans-slot-range">{formatTimeRange(time, booking.lessonDuration)}</p>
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
      dates.push(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`);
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
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    if (dateStr === today) return 'დღეს';
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`;
    if (dateStr === tomorrowStr) return 'ხვალ';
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
      <TeacherDashboardHeader activePage="plans" />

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
