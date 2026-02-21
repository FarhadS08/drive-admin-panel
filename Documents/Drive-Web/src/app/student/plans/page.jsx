'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { auth } from '@/lib/firebase';
import { DEFAULT_TIMES } from '@/lib/constants';
import StudentDashboardHeader from '../components/StudentDashboardHeader';

const ASSETS = {
  chat: '/chat-plus.png',
};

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

const LEFT_COLUMN = DEFAULT_TIMES.slice(0, Math.ceil(DEFAULT_TIMES.length / 2));
const RIGHT_COLUMN = DEFAULT_TIMES.slice(Math.ceil(DEFAULT_TIMES.length / 2));

// Format date as YYYY-MM-DD in local timezone (not UTC)
function toLocalDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getNextDays(count = 8) {
  const days = [];
  const today = new Date();

  for (let i = 0; i < count; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);
    days.push({
      date: toLocalDateString(date),
      day: date.getDate(),
      label: i === 0 ? 'დღეს' : i === 1 ? 'ხვალ' : getDayName(date.getDay()),
    });
  }

  return days;
}

function getDayName(dayIndex) {
  const days = ['კვი', 'ორშ', 'სამ', 'ოთხ', 'ხუთ', 'პარ', 'შაბ'];
  return days[dayIndex];
}

function ScheduleSlot({ time, schedule, onManageBooking }) {
  const lesson = schedule[time];
  const stateClass = lesson ? `is-booked is-${lesson.type}` : 'is-empty';

  return (
    <div
      className={`student-plans-slot ${stateClass}`}
      onClick={() => lesson && onManageBooking(lesson)}
      style={lesson ? { cursor: 'pointer' } : {}}
    >
      {lesson ? (
        <>
          <div className="student-plans-slot-copy">
            <p className="student-plans-slot-title">{lesson.title}</p>
            <p className="student-plans-slot-range">{lesson.range}</p>
            <p className="student-plans-slot-teacher">{lesson.teacherName}</p>
          </div>
          <span className="student-plans-slot-icon" aria-hidden="true">
            {lesson.type === 'field' ? <ConeSmallIcon /> : <TrafficSmallIcon />}
          </span>
        </>
      ) : (
        <span className="student-plans-slot-empty-mark" aria-hidden="true" />
      )}
    </div>
  );
}

function Column({ times, schedule, onManageBooking }) {
  return (
    <div className="student-plans-column">
      {times.map((time) => (
        <div key={time} className="student-plans-row">
          <p className="student-plans-time">{time}</p>
          <div className="student-plans-dash" />
          <ScheduleSlot time={time} schedule={schedule} onManageBooking={onManageBooking} />
        </div>
      ))}
    </div>
  );
}

function BookingModal({ booking, onClose, onCancel, onReschedule, loading }) {
  const [showReschedule, setShowReschedule] = useState(false);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [availableTimes, setAvailableTimes] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const cancelTime = booking.selectedTime || booking.times?.[0];
  const bookingDate = new Date(`${booking.date}T${cancelTime || '09:00'}`);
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
  const minDate = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`;
  const maxD = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const maxDate = `${maxD.getFullYear()}-${String(maxD.getMonth() + 1).padStart(2, '0')}-${String(maxD.getDate()).padStart(2, '0')}`;

  return (
    <div className="student-booking-modal-overlay" onClick={onClose}>
      <div className="student-booking-modal" onClick={(e) => e.stopPropagation()}>
        <button className="student-booking-modal-close" onClick={onClose} disabled={loading}>
          ✕
        </button>

        <h2>გაკვეთილის მართვა</h2>

        <div className="student-booking-modal-details">
          <p><strong>ინსტრუქტორი:</strong> {booking.teacherName}</p>
          <p><strong>თარიღი:</strong> {booking.date}</p>
          <p><strong>დრო:</strong> {cancelTime}</p>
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
              onClick={() => onCancel(booking.bookingId, cancelTime)}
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
            გაკვეთილამდე დარჩა 24 საათზე ნაკლები. გაუქმების შემთხვევაში თანხა არ დაბრუნდება.
          </p>
        )}
      </div>
    </div>
  );
}

export default function StudentPlansPage() {
  const { user, loading: authLoading } = useAuth();
  const [days] = useState(getNextDays(8));
  const [selectedDay, setSelectedDay] = useState(days[0]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchBookings = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`/api/bookings?userId=${user.uid}&role=student`);
      const data = await res.json();
      if (data.success) {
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
    if (!authLoading) {
      fetchBookings();
    }
  }, [user, authLoading]);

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
          ? 'გაკვეთილი გაუქმდა. თანხა დაბრუნდება 3-5 სამუშაო დღეში.'
          : 'გაკვეთილი გაუქმდა. გაუქმება მოხდა 24 საათზე ნაკლები ვადით ადრე, თანხა არ დაბრუნდება.');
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

  const handleManageBooking = (lesson) => {
    setSelectedBooking(lesson);
  };

  const schedule = {};
  bookings
    .filter((b) => b.date === selectedDay.date)
    .forEach((booking) => {
      booking.times?.forEach((time) => {
        const duration = booking.lessonDuration || 45;
        const startH = Number(time.slice(0, 2));
        const startM = Number(time.slice(3, 5));
        const totalMin = startH * 60 + startM + duration;
        const endH = String(Math.floor(totalMin / 60)).padStart(2, '0');
        const endM = String(totalMin % 60).padStart(2, '0');
        schedule[time] = {
          title: booking.classType === 'training' ? 'მოედნის გაკვეთილი' : 'ქალაქის გაკვეთილი',
          range: `${time}-${endH}:${endM}`,
          type: booking.classType === 'training' ? 'field' : 'city',
          teacherName: booking.teacherName || booking.relatedUserName,
          bookingId: booking.id,
          teacherId: booking.teacherId,
          date: booking.date,
          times: booking.times,
          selectedTime: time,
          classType: booking.classType,
          status: booking.status,
        };
      });
    });

  if (authLoading || loading) {
    return (
      <main className="student-home-page student-plans-page">
        <div style={{ textAlign: 'center', padding: '3rem' }}>იტვირთება...</div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="student-home-page student-plans-page">
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <p>გთხოვთ შეხვიდეთ სისტემაში</p>
          <a href="/login?role=student">შესვლა</a>
        </div>
      </main>
    );
  }

  return (
    <main className="student-home-page student-plans-page">
      <StudentDashboardHeader activePage="plans" />

      <section className="student-plans-content" aria-label="Lesson plans">
        <div className="student-plans-days" role="tablist" aria-label="Select date">
          {days.map((day) => (
            <button
              key={day.date}
              type="button"
              className={`student-plans-day ${day.date === selectedDay.date ? 'is-active' : ''}`}
              aria-selected={day.date === selectedDay.date}
              onClick={() => setSelectedDay(day)}
            >
              <span>{day.label}</span>
              <strong>{day.day}</strong>
            </button>
          ))}
        </div>

        <div className="student-plans-timeline">
          <Column times={LEFT_COLUMN} schedule={schedule} onManageBooking={handleManageBooking} />
          <Column times={RIGHT_COLUMN} schedule={schedule} onManageBooking={handleManageBooking} />
        </div>

        <p className="student-plans-hint">დააკლიკეთ გაკვეთილზე გადატანის ან გაუქმებისთვის</p>
      </section>

      {selectedBooking && (
        <BookingModal
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
          onCancel={handleCancelBooking}
          onReschedule={handleRescheduleBooking}
          loading={actionLoading}
        />
      )}

      <button className="student-home-chat" type="button" aria-label="Chat support">
        <img src={ASSETS.chat} alt="" aria-hidden="true" />
      </button>
    </main>
  );
}
