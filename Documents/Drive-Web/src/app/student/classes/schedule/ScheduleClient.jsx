"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getTeacherById } from "../data";

const DAYS = [14, 15, 16, 17, 18, 19, 20];
const LEFT_TIMES = ["09:00", "10:00", "11:00", "12:00"];
const RIGHT_TIMES = ["13:00", "14:00", "15:00", "16:00"];
const AVAILABLE_TIMES = new Set(["09:00", "10:00"]);

function Slot({ time, selected, onToggle }) {
  const isAvailable = AVAILABLE_TIMES.has(time);

  return (
    <button
      type="button"
      disabled={!isAvailable}
      className={`student-booking-schedule-slot ${isAvailable ? "is-available" : "is-busy"} ${selected ? "is-selected" : ""}`}
      onClick={() => isAvailable && onToggle(time)}
    >
      <span className="student-booking-schedule-slot-mark" />
      <span>{isAvailable ? "თავისუფალია" : "დაკავებულია"}</span>
    </button>
  );
}

function TimeColumn({ times, selectedTimes, onToggle }) {
  return (
    <div className="student-booking-schedule-column">
      {times.map((time) => (
        <div key={time} className="student-booking-schedule-row">
          <p>{time}</p>
          <div className="student-booking-schedule-dash" />
          <Slot time={time} selected={selectedTimes.includes(time)} onToggle={onToggle} />
        </div>
      ))}
    </div>
  );
}

export default function ScheduleClient({ teacherId, classType, gear, city }) {
  const router = useRouter();
  const teacher = getTeacherById(teacherId);

  const [selectedDay, setSelectedDay] = useState(DAYS[0]);
  const [selectedTimes, setSelectedTimes] = useState([]);

  const quantity = selectedTimes.length;

  const slotRanges = useMemo(() => {
    return [...selectedTimes]
      .sort()
      .map((time) => `${time}-${String(Number(time.slice(0, 2)) + 1).padStart(2, "0")}:00`);
  }, [selectedTimes]);

  const handleToggle = (time) => {
    setSelectedTimes((prev) => (prev.includes(time) ? prev.filter((item) => item !== time) : [...prev, time]));
  };

  const goToPayment = () => {
    if (!quantity) return;
    router.push(
      `/student/classes/payment?teacherId=${encodeURIComponent(teacher.id)}&classType=${encodeURIComponent(classType)}&gear=${encodeURIComponent(gear)}&city=${encodeURIComponent(city || teacher.city)}&day=${selectedDay}&slots=${encodeURIComponent(slotRanges.join(","))}`
    );
  };

  return (
    <main className="student-booking-page">
      <section className="student-booking-panel student-booking-schedule-panel">
        <h1 className="student-booking-schedule-title">
          <span>დაჯავშნე გაკვეთილები</span> შენთვისმისაღებ დროზე
        </h1>

        <div className="student-booking-schedule-days">
          {DAYS.map((day) => (
            <button
              key={day}
              type="button"
              className={`student-booking-schedule-day ${selectedDay === day ? "is-active" : ""}`}
              onClick={() => {
                setSelectedDay(day);
                setSelectedTimes([]);
              }}
            >
              <span>დღეს</span>
              <strong>{day}</strong>
            </button>
          ))}
        </div>

        <div className="student-booking-schedule-toolbar">
          <p>რაოდენობა: {quantity}x</p>
          <button
            type="button"
            className={`student-booking-schedule-confirm ${quantity ? "" : "is-disabled"}`}
            disabled={!quantity}
            onClick={goToPayment}
          >
            დადასტურება
          </button>
        </div>

        <div className="student-booking-schedule-grid">
          <TimeColumn times={LEFT_TIMES} selectedTimes={selectedTimes} onToggle={handleToggle} />
          <TimeColumn times={RIGHT_TIMES} selectedTimes={selectedTimes} onToggle={handleToggle} />
        </div>
      </section>
    </main>
  );
}
