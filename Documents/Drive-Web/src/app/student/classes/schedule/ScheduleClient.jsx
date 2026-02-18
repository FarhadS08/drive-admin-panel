'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

const DEFAULT_TIMES = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'];
const LEFT_TIMES = ['09:00', '10:00', '11:00', '12:00'];
const RIGHT_TIMES = ['13:00', '14:00', '15:00', '16:00'];

// Generate next 7 days starting from tomorrow
function getNextDays(count = 7) {
  const days = [];
  const today = new Date();

  for (let i = 1; i <= count; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);
    days.push({
      date: date.toISOString().split('T')[0],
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
  const [days] = useState(getNextDays(7));
  const [selectedDay, setSelectedDay] = useState(days[0]);
  const [selectedTimes, setSelectedTimes] = useState([]);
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

  const quantity = selectedTimes.length;

  const slotRanges = useMemo(() => {
    const duration = teacher?.lessonDuration || teacher?.duration || 60;
    return [...selectedTimes]
      .sort()
      .map((time) => {
        const startH = Number(time.slice(0, 2));
        const startM = Number(time.slice(3, 5));
        const totalMin = startH * 60 + startM + duration;
        const endH = String(Math.floor(totalMin / 60)).padStart(2, '0');
        const endM = String(totalMin % 60).padStart(2, '0');
        return `${time}-${endH}:${endM}`;
      });
  }, [selectedTimes, teacher]);

  const handleToggle = (time) => {
    setSelectedTimes((prev) =>
      prev.includes(time) ? prev.filter((item) => item !== time) : [...prev, time]
    );
  };

  const goToPayment = () => {
    if (!quantity) return;
    const resolvedTeacherId = teacher?.uid || teacher?.id || teacherId;
    const resolvedCity = city || teacher?.city || '';
    router.push(
      `/student/classes/payment?teacherId=${encodeURIComponent(resolvedTeacherId)}&classType=${encodeURIComponent(classType)}&gear=${encodeURIComponent(gear)}&city=${encodeURIComponent(resolvedCity)}&date=${selectedDay.date}&slots=${encodeURIComponent(slotRanges.join(','))}`
    );
  };

  return (
    <main className="student-booking-page">
      <section className="student-booking-panel student-booking-schedule-panel">
        <h1 className="student-booking-schedule-title">
          <span>დაჯავშნე გაკვეთილები</span> შენთვისმისაღებ დროზე
        </h1>

        <div className="student-booking-schedule-days">
          {days.map((day) => (
            <button
              key={day.date}
              type="button"
              className={`student-booking-schedule-day ${selectedDay.date === day.date ? 'is-active' : ''}`}
              onClick={() => {
                setSelectedDay(day);
                setSelectedTimes([]);
              }}
            >
              <span>{day.label}</span>
              <strong>{day.day}</strong>
            </button>
          ))}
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
              selectedTimes={selectedTimes}
              onToggle={handleToggle}
            />
            <TimeColumn
              times={RIGHT_TIMES}
              availableTimes={availableTimes}
              selectedTimes={selectedTimes}
              onToggle={handleToggle}
            />
          </div>
        )}
      </section>
    </main>
  );
}
