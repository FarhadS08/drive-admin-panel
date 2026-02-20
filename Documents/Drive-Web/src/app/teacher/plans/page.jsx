"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import { auth } from "@/lib/firebase";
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

function toLocalDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatTimeRange(time, lessonDuration) {
  const duration = lessonDuration || 60;
  const startH = Number(time.slice(0, 2));
  const startM = Number(time.slice(3, 5));
  const totalMin = startH * 60 + startM + duration;
  const endH = String(Math.floor(totalMin / 60)).padStart(2, '0');
  const endM = String(totalMin % 60).padStart(2, '0');
  return `${time}-${endH}:${endM}`;
}

function isBookingPast(dateStr, timeStr) {
  const bookingDate = new Date(`${dateStr}T${timeStr}`);
  const now = new Date();
  return bookingDate < now;
}

function TeacherBookingModal({ booking, onClose, onCancel, onReschedule, loading }) {
  const [showReschedule, setShowReschedule] = useState(false);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [availableTimes, setAvailableTimes] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const bookingTime = booking.selectedTime || booking.times?.[0];
  const bookingDate = new Date(`${booking.date}T${bookingTime || '09:00'}`);
  const now = new Date();
  const hoursUntil = (bookingDate - now) / (1000 * 60 * 60);
  const canRefund = hoursUntil >= 24;

  const fetchAvailableTimes = async (date) => {
    if (!date || !booking.teacherId) return;
    setLoadingSlots(true);
    try {
      const res = await fetch(`/api/slots?teacherId=${booking.teacherId}&date=${date}`);
      const data = await res.json();
      if (data.success) {
        setAvailableTimes(data.availableTimes || []);
      }
    } catch (error) {
      console.error('Error fetching slots:', error);
    } finally {
      setLoadingSlots(false);
    }
  };

  const handleDateChange = (e) => {
    const date = e.target.value;
    setNewDate(date);
    setNewTime('');
    fetchAvailableTimes(date);
  };

  const handleReschedule = () => {
    if (newDate && newTime) {
      onReschedule(booking.bookingId, newDate, [newTime]);
    }
  };

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = toLocalDateString(tomorrow);
  const maxD = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const maxDate = toLocalDateString(maxD);

  return (
    <div className="student-booking-modal-overlay" onClick={onClose}>
      <div className="student-booking-modal" onClick={(e) => e.stopPropagation()}>
        <button className="student-booking-modal-close" onClick={onClose} disabled={loading}>
          ✕
        </button>

        <h2>გაკვეთილის მართვა</h2>

        <div className="student-booking-modal-details">
          <p><strong>მოსწავლე:</strong> {booking.studentName || booking.relatedUserName}</p>
          <p><strong>თარიღი:</strong> {booking.date}</p>
          <p><strong>დრო:</strong> {bookingTime}</p>
          <p><strong>ტიპი:</strong> {booking.classType === 'training' ? 'მოედანი' : 'ქალაქი'}</p>
        </div>

        {!showReschedule ? (
          <div className="student-booking-modal-actions">
            <button
              className="student-booking-modal-btn student-booking-modal-btn-reschedule"
              onClick={() => setShowReschedule(true)}
              disabled={loading}
            >
              გადატანა
            </button>
            <button
              className="student-booking-modal-btn student-booking-modal-btn-cancel"
              onClick={() => onCancel(booking.bookingId, bookingTime)}
              disabled={loading}
            >
              {loading ? 'იტვირთება...' : 'გაუქმება'}
            </button>
          </div>
        ) : (
          <div className="student-booking-modal-reschedule">
            <h3>აირჩიეთ ახალი თარიღი და დრო</h3>
            <input
              type="date"
              value={newDate}
              onChange={handleDateChange}
              min={minDate}
              max={maxDate}
            />
            {loadingSlots ? (
              <p>იტვირთება...</p>
            ) : availableTimes.length > 0 ? (
              <div className="student-booking-modal-times">
                {availableTimes.map((time) => (
                  <button
                    key={time}
                    className={`student-booking-modal-time ${newTime === time ? 'is-selected' : ''}`}
                    onClick={() => setNewTime(time)}
                  >
                    {time}
                  </button>
                ))}
              </div>
            ) : newDate ? (
              <p>არ არის ხელმისაწვდომი დრო</p>
            ) : null}

            <div className="student-booking-modal-actions">
              <button
                className="student-booking-modal-btn"
                onClick={() => setShowReschedule(false)}
                disabled={loading}
              >
                უკან
              </button>
              <button
                className="student-booking-modal-btn student-booking-modal-btn-confirm"
                onClick={handleReschedule}
                disabled={loading || !newDate || !newTime}
              >
                {loading ? 'იტვირთება...' : 'დადასტურება'}
              </button>
            </div>
          </div>
        )}

        {!canRefund && (
          <p className="student-booking-modal-warning">
            გაკვეთილამდე დარჩა 24 საათზე ნაკლები. გაუქმების შემთხვევაში თანხა არ დაბრუნდება მოსწავლეს.
          </p>
        )}
      </div>
    </div>
  );
}

function ScheduleSlot({ time, booking, onMarkComplete, onMarkNoShow, onManageBooking, actionLoading }) {
  const stateClass = booking ? `is-booked is-${booking.classType === 'training' ? 'field' : 'city'}` : "is-empty";
  const isPast = booking && isBookingPast(booking.date, time);
  const isFuture = booking && !isPast;

  return (
    <div
      className={`student-plans-slot ${stateClass}`}
      onClick={() => isFuture && onManageBooking(booking)}
      style={isFuture ? { cursor: 'pointer' } : {}}
    >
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

function Column({ times, bookingsByTime, onMarkComplete, onMarkNoShow, onManageBooking, actionLoading }) {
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
            onManageBooking={onManageBooking}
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
  const [selectedBooking, setSelectedBooking] = useState(null);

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
      dates.push(toLocalDateString(date));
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
      const idToken = await auth.currentUser.getIdToken();
      const res = await fetch('/api/bookings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          bookingId,
          action: 'complete',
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
      const idToken = await auth.currentUser.getIdToken();
      const res = await fetch('/api/bookings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          bookingId,
          action: 'no-show',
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

  const handleCancelBooking = async (bookingId, cancelTime) => {
    if (!confirm('დარწმუნებული ხართ, რომ გსურთ გაკვეთილის გაუქმება?')) return;
    setActionLoading(true);
    try {
      const idToken = await auth.currentUser.getIdToken();
      const res = await fetch('/api/bookings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          bookingId,
          action: 'cancel',
          cancelTime,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSelectedBooking(null);
        fetchBookings();
        alert(data.refundEligible
          ? 'გაკვეთილი გაუქმდა. თანხა დაუბრუნდება მოსწავლეს.'
          : 'გაკვეთილი გაუქმდა.');
      } else {
        alert('შეცდომა: ' + data.error);
      }
    } catch (error) {
      console.error('Error cancelling booking:', error);
      alert('შეცდომა გაკვეთილის გაუქმებისას');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRescheduleBooking = async (bookingId, newDate, newTimes) => {
    setActionLoading(true);
    try {
      const idToken = await auth.currentUser.getIdToken();
      const res = await fetch('/api/bookings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          bookingId,
          action: 'reschedule',
          newDate,
          newTimes,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSelectedBooking(null);
        fetchBookings();
        alert(`გაკვეთილი გადატანილია: ${newDate}, ${newTimes.join(', ')}`);
      } else if (data.slotTaken) {
        alert('სამწუხაროდ, ეს დრო უკვე დაკავებულია. გთხოვთ აირჩიოთ სხვა დრო.');
      } else {
        alert('შეცდომა: ' + data.error);
      }
    } catch (error) {
      console.error('Error rescheduling booking:', error);
      alert('შეცდომა გაკვეთილის გადატანისას');
    } finally {
      setActionLoading(false);
    }
  };

  const handleManageBooking = (booking) => {
    setSelectedBooking(booking);
  };

  // Group bookings by time for the selected date
  const bookingsByTime = {};
  if (selectedDate) {
    bookings
      .filter(booking => booking.date === selectedDate)
      .forEach(booking => {
        booking.times?.forEach(time => {
          bookingsByTime[time] = {
            ...booking,
            bookingId: booking.id,
            teacherId: booking.teacherId,
            selectedTime: time,
          };
        });
      });
  }

  const getDayNumber = (dateStr) => {
    const date = new Date(dateStr);
    return date.getDate();
  };

  const getDayLabel = (dateStr) => {
    const now = new Date();
    const today = toLocalDateString(now);
    if (dateStr === today) return 'დღეს';
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = toLocalDateString(tomorrow);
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
            onManageBooking={handleManageBooking}
            actionLoading={actionLoading}
          />
          <Column
            times={RIGHT_COLUMN}
            bookingsByTime={bookingsByTime}
            onMarkComplete={handleMarkComplete}
            onMarkNoShow={handleMarkNoShow}
            onManageBooking={handleManageBooking}
            actionLoading={actionLoading}
          />
        </div>

        <p className="student-plans-hint">
          მომავალი გაკვეთილებისთვის: დააკლიკეთ გაკვეთილზე გადატანის ან გაუქმებისთვის.
          გასული გაკვეთილებისთვის: მონიშნეთ როგორც დასრულებული ან გამოუცხადებელი.
        </p>
      </section>

      {selectedBooking && (
        <TeacherBookingModal
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
          onCancel={handleCancelBooking}
          onReschedule={handleRescheduleBooking}
          loading={actionLoading}
        />
      )}
    </main>
  );
}
