'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/AuthContext';
import Link from 'next/link';

const DEFAULT_TIMES = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];

function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path
        d="M19 12H5M12 19l-7-7 7-7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function TeacherAvailabilityPage() {
  const { user, loading: authLoading } = useAuth();
  const [selectedDate, setSelectedDate] = useState(null);
  const [availableDates, setAvailableDates] = useState([]);
  const [selectedTimes, setSelectedTimes] = useState(new Set(DEFAULT_TIMES));
  const [bookedTimes, setBookedTimes] = useState(new Set());
  const [isUnavailable, setIsUnavailable] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Generate next 14 days
  useEffect(() => {
    const dates = [];
    const today = new Date();
    for (let i = 0; i < 14; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push({
        date: date.toISOString().split('T')[0],
        day: date.getDate(),
        dayName: getDayName(date.getDay()),
        isToday: i === 0,
      });
    }
    setAvailableDates(dates);
    setSelectedDate(dates[0].date);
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

  const getDayName = (dayIndex) => {
    const days = ['კვი', 'ორშ', 'სამ', 'ოთხ', 'ხუთ', 'პარ', 'შაბ'];
    return days[dayIndex];
  };

  const toggleTime = (time) => {
    if (bookedTimes.has(time)) return; // Can't toggle booked times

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
      const res = await fetch('/api/slots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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
        alert('დღე მონიშნულია როგორც დაუკავებელი');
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
      const times = Array.from(selectedTimes).sort();
      const res = await fetch('/api/slots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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
      const res = await fetch(`/api/slots?teacherId=${user.uid}&date=${selectedDate}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        setSelectedTimes(new Set(DEFAULT_TIMES));
        setIsUnavailable(false);
        alert('განრიგი აღდგენილია ნაგულისხმევ მნიშვნელობებზე');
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

  if (authLoading) {
    return (
      <main className="teacher-availability-page">
        <div style={{ textAlign: 'center', padding: '3rem' }}>იტვირთება...</div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="teacher-availability-page">
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <p>გთხოვთ შეხვიდეთ სისტემაში</p>
          <a href="/login?role=teacher">შესვლა</a>
        </div>
      </main>
    );
  }

  return (
    <main className="teacher-availability-page">
      <header className="teacher-availability-header">
        <Link href="/teacher/plans" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'inherit', textDecoration: 'none' }}>
          <BackIcon />
          <span>უკან</span>
        </Link>
        <h1>განრიგის მართვა</h1>
        <div style={{ width: '60px' }} />
      </header>

      <div className="teacher-availability-calendar">
        {availableDates.map((d) => (
          <button
            key={d.date}
            type="button"
            className={`teacher-availability-day ${d.date === selectedDate ? 'is-selected' : ''} ${isUnavailable && d.date === selectedDate ? 'is-unavailable' : ''}`}
            onClick={() => setSelectedDate(d.date)}
          >
            <span className="teacher-availability-day-label">{d.isToday ? 'დღეს' : d.dayName}</span>
            <span className="teacher-availability-day-number">{d.day}</span>
          </button>
        ))}
      </div>

      <div className="teacher-availability-times">
        <h2>
          {selectedDate && new Date(selectedDate).toLocaleDateString('ka-GE', { weekday: 'long', day: 'numeric', month: 'long' })}
        </h2>

        {loading ? (
          <p style={{ textAlign: 'center', color: '#666' }}>იტვირთება...</p>
        ) : isUnavailable ? (
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <p style={{ color: '#dc2626', marginBottom: '16px' }}>ეს დღე მონიშნულია როგორც დაუკავებელი</p>
            <button
              className="teacher-availability-btn teacher-availability-btn-save"
              onClick={resetToDefaults}
              disabled={saving}
              style={{ maxWidth: '200px', margin: '0 auto' }}
            >
              {saving ? 'იტვირთება...' : 'აღდგენა'}
            </button>
          </div>
        ) : (
          <>
            <p style={{ fontSize: '14px', color: '#666', marginBottom: '16px' }}>
              აირჩიეთ დროები, რომლებშიც ხელმისაწვდომი ხართ:
            </p>

            <div className="teacher-availability-time-grid">
              {DEFAULT_TIMES.map((time) => {
                const isBooked = bookedTimes.has(time);
                const isSelected = selectedTimes.has(time);
                let className = 'teacher-availability-time-slot';
                if (isBooked) className += ' is-booked';
                else if (isSelected) className += ' is-available';

                return (
                  <button
                    key={time}
                    type="button"
                    className={className}
                    onClick={() => toggleTime(time)}
                    disabled={isBooked}
                  >
                    {time}
                    {isBooked && <span style={{ fontSize: '10px', display: 'block' }}>დაკავებული</span>}
                  </button>
                );
              })}
            </div>

            <div className="teacher-availability-actions">
              <button
                className="teacher-availability-btn teacher-availability-btn-unavailable"
                onClick={markDayUnavailable}
                disabled={saving || bookedTimes.size > 0}
              >
                {bookedTimes.size > 0 ? 'აქვს დაჯავშნები' : 'მთელი დღე დაუკავებელი'}
              </button>
              <button
                className="teacher-availability-btn teacher-availability-btn-save"
                onClick={saveAvailability}
                disabled={saving}
              >
                {saving ? 'იტვირთება...' : 'შენახვა'}
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
