'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { auth } from '@/lib/firebase';
import { DEFAULT_TIMES } from '@/lib/constants';
import TeacherDashboardHeader from '../components/TeacherDashboardHeader';

const MONTH_NAMES = [
  'იანვარი', 'თებერვალი', 'მარტი', 'აპრილი', 'მაისი', 'ივნისი',
  'ივლისი', 'აგვისტო', 'სექტემბერი', 'ოქტომბერი', 'ნოემბერი', 'დეკემბერი'
];

const DAY_NAMES = ['ორშ', 'სამ', 'ოთხ', 'ხუთ', 'პარ', 'შაბ', 'კვი'];

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M16 2v4M8 2v4M3 10h18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M12 6v6l4 2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ChevronLeft() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path d="M15 18l-6-6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path d="M9 18l6-6-6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function TeacherAvailabilityPage() {
  const { user, loading: authLoading } = useAuth();
  const [selectedDate, setSelectedDate] = useState(null);
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedTimes, setSelectedTimes] = useState(new Set(DEFAULT_TIMES));
  const [bookedTimes, setBookedTimes] = useState(new Set());
  const [isUnavailable, setIsUnavailable] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Format date as YYYY-MM-DD in local timezone (not UTC)
  const toLocalDateString = (d) => {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  // Generate week dates based on offset
  const getWeekDates = () => {
    const dates = [];
    const today = new Date();
    const startDay = new Date(today);
    startDay.setDate(today.getDate() + weekOffset * 7);

    for (let i = 0; i < 7; i++) {
      const date = new Date(startDay);
      date.setDate(startDay.getDate() + i);
      const todayStr = toLocalDateString(today);
      const dateStr = toLocalDateString(date);
      dates.push({
        date: dateStr,
        day: date.getDate(),
        dayOfWeek: date.getDay(),
        month: date.getMonth(),
        year: date.getFullYear(),
        isToday: dateStr === todayStr,
        isPast: dateStr < todayStr,
      });
    }
    return dates;
  };

  const weekDates = getWeekDates();

  // Set initial selected date
  useEffect(() => {
    if (!selectedDate && weekDates.length > 0) {
      setSelectedDate(weekDates[0].date);
    }
  }, []);

  // Fetch availability when date changes
  useEffect(() => {
    if (!user || !selectedDate) return;

    const fetchAvailability = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/slots?teacherId=${user.uid}&date=${selectedDate}`);
        const data = await res.json();

        if (data.success) {
          if (data.isUnavailable) {
            setIsUnavailable(true);
            setSelectedTimes(new Set());
          } else {
            setIsUnavailable(false);
            setSelectedTimes(new Set(data.allTimes || DEFAULT_TIMES));
            setBookedTimes(new Set(data.bookedTimes || []));
          }
        }
      } catch (error) {
        console.error('Error fetching availability:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAvailability();
  }, [user, selectedDate]);

  const toggleTime = (time) => {
    if (bookedTimes.has(time)) return;

    const newTimes = new Set(selectedTimes);
    if (newTimes.has(time)) {
      newTimes.delete(time);
    } else {
      newTimes.add(time);
    }
    setSelectedTimes(newTimes);
    setIsUnavailable(false);
  };

  const markDayUnavailable = async () => {
    setSaving(true);
    try {
      const idToken = await auth.currentUser.getIdToken();
      const res = await fetch('/api/slots', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          teacherId: user.uid,
          date: selectedDate,
          isUnavailable: true,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setIsUnavailable(true);
        setSelectedTimes(new Set());
      } else {
        alert('შეცდომა: ' + data.error);
      }
    } catch (error) {
      console.error('Error marking unavailable:', error);
      alert('შეცდომა');
    } finally {
      setSaving(false);
    }
  };

  const saveAvailability = async () => {
    setSaving(true);
    try {
      const idToken = await auth.currentUser.getIdToken();
      const times = Array.from(selectedTimes).sort();
      const res = await fetch('/api/slots', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          teacherId: user.uid,
          date: selectedDate,
          times,
          isUnavailable: false,
        }),
      });
      const data = await res.json();
      if (data.success) {
        alert('განრიგი შენახულია');
      } else {
        alert('შეცდომა: ' + data.error);
      }
    } catch (error) {
      console.error('Error saving availability:', error);
      alert('შეცდომა');
    } finally {
      setSaving(false);
    }
  };

  const resetToDefaults = async () => {
    setSaving(true);
    try {
      const idToken = await auth.currentUser.getIdToken();
      const res = await fetch(`/api/slots?teacherId=${user.uid}&date=${selectedDate}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${idToken}`,
        },
      });
      const data = await res.json();
      if (data.success) {
        setSelectedTimes(new Set(DEFAULT_TIMES));
        setIsUnavailable(false);
      } else {
        alert('შეცდომა: ' + data.error);
      }
    } catch (error) {
      console.error('Error resetting:', error);
      alert('შეცდომა');
    } finally {
      setSaving(false);
    }
  };

  // Format selected date for display
  const formatSelectedDate = () => {
    if (!selectedDate) return '';
    const d = new Date(selectedDate);
    const dayNames = ['კვირა', 'ორშაბათი', 'სამშაბათი', 'ოთხშაბათი', 'ხუთშაბათი', 'პარასკევი', 'შაბათი'];
    return `${dayNames[d.getDay()]}, ${d.getDate()} ${MONTH_NAMES[d.getMonth()]}`;
  };

  // Get current week's month/year label
  const getWeekLabel = () => {
    if (weekDates.length === 0) return '';
    const first = weekDates[0];
    const last = weekDates[6];
    if (first.month === last.month) {
      return `${MONTH_NAMES[first.month]} ${first.year}`;
    }
    return `${MONTH_NAMES[first.month]} - ${MONTH_NAMES[last.month]} ${last.year}`;
  };

  if (authLoading) {
    return (
      <main className="teacher-dashboard-page teacher-availability-page">
        <TeacherDashboardHeader activePage="availability" />
        <div style={{ textAlign: 'center', padding: '3rem' }}>იტვირთება...</div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="teacher-dashboard-page teacher-availability-page">
        <TeacherDashboardHeader activePage="availability" />
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <p>გთხოვთ შეხვიდეთ სისტემაში</p>
          <a href="/login?role=teacher">შესვლა</a>
        </div>
      </main>
    );
  }

  const availableCount = selectedTimes.size;
  const bookedCount = bookedTimes.size;

  return (
    <main className="teacher-dashboard-page teacher-availability-page">
      <TeacherDashboardHeader activePage="availability" />

      <div className="ta-container">
        {/* Date Picker Section */}
        <section className="ta-date-section">
          <div className="ta-section-header">
            <CalendarIcon />
            <div>
              <h2 className="ta-section-title">აირჩიეთ თარიღი</h2>
              <p className="ta-section-subtitle">შეარჩიეთ დღე განრიგის სამართავად</p>
            </div>
          </div>

          <div className="ta-week-nav">
            <button
              type="button"
              className="ta-week-nav-btn"
              onClick={() => setWeekOffset(Math.max(0, weekOffset - 1))}
              disabled={weekOffset === 0}
              aria-label="წინა კვირა"
            >
              <ChevronLeft />
            </button>
            <span className="ta-week-label">{getWeekLabel()}</span>
            <button
              type="button"
              className="ta-week-nav-btn"
              onClick={() => setWeekOffset(Math.min(3, weekOffset + 1))}
              disabled={weekOffset >= 3}
              aria-label="შემდეგი კვირა"
            >
              <ChevronRight />
            </button>
          </div>

          {/* Day name headers */}
          <div className="ta-day-headers">
            {DAY_NAMES.map((name) => (
              <span key={name} className="ta-day-header">{name}</span>
            ))}
          </div>

          {/* Date grid */}
          <div className="ta-date-grid">
            {weekDates.map((d) => {
              // Reorder: getDay() returns 0=Sun, we want Mon first
              const isSelected = d.date === selectedDate;
              return (
                <button
                  key={d.date}
                  type="button"
                  className={`ta-date-btn ${isSelected ? 'is-selected' : ''} ${d.isToday ? 'is-today' : ''} ${d.isPast ? 'is-past' : ''}`}
                  onClick={() => !d.isPast && setSelectedDate(d.date)}
                  disabled={d.isPast}
                >
                  <span className="ta-date-num">{d.day}</span>
                  {d.isToday && <span className="ta-date-today-dot" />}
                </button>
              );
            })}
          </div>

          {selectedDate && (
            <div className="ta-selected-date-display">
              {formatSelectedDate()}
            </div>
          )}
        </section>

        {/* Time Selection Section */}
        <section className="ta-time-section">
          <div className="ta-section-header">
            <ClockIcon />
            <div>
              <h2 className="ta-section-title">აირჩიეთ საათები</h2>
              <p className="ta-section-subtitle">მონიშნეთ ხელმისაწვდომი დროები</p>
            </div>
          </div>

          {/* Status legend */}
          <div className="ta-legend">
            <span className="ta-legend-item">
              <span className="ta-legend-dot ta-legend-available" />
              ხელმისაწვდომი ({availableCount})
            </span>
            <span className="ta-legend-item">
              <span className="ta-legend-dot ta-legend-booked" />
              დაკავებული ({bookedCount})
            </span>
          </div>

          {loading ? (
            <div className="ta-loading">იტვირთება...</div>
          ) : isUnavailable ? (
            <div className="ta-unavailable-notice">
              <div className="ta-unavailable-icon">✕</div>
              <p>ეს დღე მონიშნულია როგორც დაუკავებელი</p>
              <button
                className="ta-btn ta-btn-primary"
                onClick={resetToDefaults}
                disabled={saving}
              >
                {saving ? 'იტვირთება...' : 'განრიგის აღდგენა'}
              </button>
            </div>
          ) : (
            <>
              <div className="ta-time-grid">
                {DEFAULT_TIMES.map((time) => {
                  const isBooked = bookedTimes.has(time);
                  const isSelected = selectedTimes.has(time);

                  return (
                    <button
                      key={time}
                      type="button"
                      className={`ta-time-slot ${isBooked ? 'is-booked' : ''} ${isSelected ? 'is-available' : ''}`}
                      onClick={() => toggleTime(time)}
                      disabled={isBooked}
                    >
                      <span className="ta-time-label">{time}</span>
                      {isBooked && <span className="ta-time-status">დაკავებული</span>}
                      {!isBooked && isSelected && <span className="ta-time-status">ხელმისაწვდომი</span>}
                      {!isBooked && !isSelected && <span className="ta-time-status">გამორთული</span>}
                    </button>
                  );
                })}
              </div>

              <div className="ta-actions">
                <button
                  className="ta-btn ta-btn-danger"
                  onClick={markDayUnavailable}
                  disabled={saving || bookedTimes.size > 0}
                >
                  {bookedTimes.size > 0 ? 'აქვს დაჯავშნები' : 'მთელი დღე დაუკავებელი'}
                </button>
                <button
                  className="ta-btn ta-btn-primary"
                  onClick={saveAvailability}
                  disabled={saving}
                >
                  {saving ? 'იტვირთება...' : 'შენახვა'}
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
