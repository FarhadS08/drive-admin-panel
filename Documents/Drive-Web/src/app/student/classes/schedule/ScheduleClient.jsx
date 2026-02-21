'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DEFAULT_TIMES } from '@/lib/constants';

const LEFT_TIMES = DEFAULT_TIMES.slice(0, Math.ceil(DEFAULT_TIMES.length / 2));
const RIGHT_TIMES = DEFAULT_TIMES.slice(Math.ceil(DEFAULT_TIMES.length / 2));

// Format date as YYYY-MM-DD in local timezone (not UTC)
function toLocalDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Generate next 8 days starting from tomorrow
function getNextDays(count = 8) {
  const days = [];
  const today = new Date();

  for (let i = 1; i <= count; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);
    days.push({
      date: toLocalDateString(date),
      day: date.getDate(),
      label: i === 1 ? 'ხვალ' : getDayName(date.getDay()),
    });
  }

  return days;
}

function getDayName(dayIndex) {
  const days = ['კვი', 'ორშ', 'სამ', 'ოთხ', 'ხუთ', 'პარ', 'შაბ'];
  return days[dayIndex];
}

function Slot({ time, available, selected, onToggle }) {
  return (
    <button
      type="button"
      disabled={!available}
      className={`student-booking-schedule-slot ${available ? 'is-available' : 'is-busy'} ${selected ? 'is-selected' : ''}`}
      onClick={() => available && onToggle(time)}
    >
      <span className="student-booking-schedule-slot-mark" />
      <span>{available ? 'თავისუფალია' : 'დაკავებულია'}</span>
    </button>
  );
}

function TimeColumn({ times, availableTimes, selectedTimes, onToggle }) {
  return (
    <div className="student-booking-schedule-column">
      {times.map((time) => (
        <div key={time} className="student-booking-schedule-row">
          <p>{time}</p>
          <div className="student-booking-schedule-dash" />
          <Slot
            time={time}
            available={availableTimes.includes(time)}
            selected={selectedTimes.includes(time)}
            onToggle={onToggle}
          />
        </div>
      ))}
    </div>
  );
}

export default function ScheduleClient({ teacherId, classType, gear, city }) {
  const router = useRouter();

  const [teacher, setTeacher] = useState(null);
  const [days] = useState(getNextDays(8));
  const [selectedDay, setSelectedDay] = useState(days[0]);
  const [selectedSlots, setSelectedSlots] = useState({});
  const [availableTimes, setAvailableTimes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [slotError, setSlotError] = useState('');

  // Fetch teacher from API
  useEffect(() => {
    async function fetchTeacher() {
      try {
        const response = await fetch(`/api/teachers/${encodeURIComponent(teacherId)}`);
        const result = await response.json();
        if (result.success && result.teacher) {
          setTeacher(result.teacher);
        }
      } catch (error) {
        console.error('Error fetching teacher:', error);
      }
    }
    fetchTeacher();
  }, [teacherId]);

  // Fetch slots for selected day from API
  useEffect(() => {
    async function fetchSlots() {
      setLoading(true);
      setSlotError('');
      try {
        const response = await fetch(
          `/api/slots?teacherId=${encodeURIComponent(teacherId)}&date=${encodeURIComponent(selectedDay.date)}`
        );
        const result = await response.json();

        if (result.success && result.availableTimes) {
          setAvailableTimes(result.availableTimes);
        } else if (!result.success) {
          setAvailableTimes([]);
          setSlotError('დროის ჩატვირთვა ვერ მოხერხდა. სცადეთ თავიდან.');
        } else {
          setAvailableTimes([]);
        }
      } catch (error) {
        console.error('Error fetching slots:', error);
        setAvailableTimes([]);
        setSlotError('დროის ჩატვირთვა ვერ მოხერხდა. სცადეთ თავიდან.');
      } finally {
        setLoading(false);
      }
    }
    fetchSlots();
  }, [teacherId, selectedDay.date]);

  // Selected times for the currently viewed day
  const selectedTimesForDay = selectedSlots[selectedDay.date] || [];

  // Total quantity across all days
  const quantity = Object.values(selectedSlots).reduce((sum, times) => sum + times.length, 0);

  const handleToggle = (time) => {
    setSelectedSlots((prev) => {
      const dayKey = selectedDay.date;
      const current = prev[dayKey] || [];
      const updated = current.includes(time)
        ? current.filter((t) => t !== time)
        : [...current, time];

      if (updated.length === 0) {
        const { [dayKey]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [dayKey]: updated };
    });
  };

  const goToPayment = () => {
    if (!quantity) return;
    const resolvedTeacherId = teacher?.id || teacherId;
    const resolvedCity = city || teacher?.city || '';

    // Build bookings data: { date: ["09:00-09:45", "11:00-11:45"], ... }
    const duration = teacher?.lessonDuration || 45;
    const bookingsData = {};
    for (const [date, times] of Object.entries(selectedSlots)) {
      bookingsData[date] = [...times]
        .sort()
        .map((time) => {
          const startH = Number(time.slice(0, 2));
          const startM = Number(time.slice(3, 5));
          const totalMin = startH * 60 + startM + duration;
          const endH = String(Math.floor(totalMin / 60)).padStart(2, '0');
          const endM = String(totalMin % 60).padStart(2, '0');
          return `${time}-${endH}:${endM}`;
        });
    }

    router.push(
      `/student/classes/payment?teacherId=${encodeURIComponent(resolvedTeacherId)}&classType=${encodeURIComponent(classType)}&gear=${encodeURIComponent(gear)}&city=${encodeURIComponent(resolvedCity)}&bookings=${encodeURIComponent(JSON.stringify(bookingsData))}`
    );
  };

  return (
    <main className="student-booking-page">
      <button className="back-button" type="button" onClick={() => router.push(`/student/classes/teacher?teacherId=${encodeURIComponent(teacherId)}&classType=${encodeURIComponent(classType)}&gear=${encodeURIComponent(gear)}&city=${encodeURIComponent(city)}`)} aria-label="უკან">
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path d="M19 12H5M12 19l-7-7 7-7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      <section className="student-booking-panel student-booking-schedule-panel">
        <h1 className="student-booking-schedule-title">
          <span>დაჯავშნე გაკვეთილები</span> შენთვისმისაღებ დროზე
        </h1>

        <div className="student-booking-schedule-days">
          {days.map((day) => {
            const dayCount = (selectedSlots[day.date] || []).length;
            return (
              <button
                key={day.date}
                type="button"
                className={`student-booking-schedule-day ${selectedDay.date === day.date ? 'is-active' : ''} ${dayCount > 0 ? 'has-selections' : ''}`}
                onClick={() => setSelectedDay(day)}
              >
                <span>{day.label}</span>
                <strong>{day.day}</strong>
                {dayCount > 0 && <span className="student-booking-schedule-day-badge">{dayCount}</span>}
              </button>
            );
          })}
        </div>

        <div className="student-booking-schedule-toolbar">
          <p>რაოდენობა: {quantity}x</p>
          <button
            type="button"
            className={`student-booking-schedule-confirm ${quantity ? '' : 'is-disabled'}`}
            disabled={!quantity}
            onClick={goToPayment}
          >
            დადასტურება
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>იტვირთება...</div>
        ) : slotError ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#e53e3e' }}>{slotError}</div>
        ) : (
          <div className="student-booking-schedule-grid">
            <TimeColumn
              times={LEFT_TIMES}
              availableTimes={availableTimes}
              selectedTimes={selectedTimesForDay}
              onToggle={handleToggle}
            />
            <TimeColumn
              times={RIGHT_TIMES}
              availableTimes={availableTimes}
              selectedTimes={selectedTimesForDay}
              onToggle={handleToggle}
            />
          </div>
        )}
      </section>
    </main>
  );
}
