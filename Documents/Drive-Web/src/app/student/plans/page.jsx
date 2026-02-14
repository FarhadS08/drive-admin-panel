'use client';

import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/lib/AuthContext';

const ASSETS = {
  logo: '/logo.png',
  chat: '/chat-plus.png',
};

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

function CartIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="6" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M3 10h18" fill="none" stroke="currentColor" strokeWidth="2" />
      <path
        d="M15.5 12.5h5.5V17h-5.5a2.2 2.2 0 1 1 0-4.5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="16.9" cy="14.75" r="0.8" fill="currentColor" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="3.4" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M5 20a7 7 0 0 1 14 0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="6" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="m16 16 4 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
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

const MENU_ITEMS = [
  { label: 'მთავარი', icon: HomeIcon, href: '/student/home' },
  { label: 'გეგმები', icon: BookmarkIcon, href: '/student/plans', active: true },
  { label: 'პარამეტრები', icon: GearIcon, href: '/student/settings' },
  { label: 'ისტორიები', icon: HistoryIcon, href: '/student/history' },
  { label: 'წესები და პირობები', icon: ShieldIcon, href: '/student/terms' },
];

const LEFT_COLUMN = ['09:00', '10:00', '11:00', '12:00'];
const RIGHT_COLUMN = ['13:00', '14:00', '15:00', '16:00'];

// Generate next 7 days
function getNextDays(count = 7) {
  const days = [];
  const today = new Date();

  for (let i = 0; i < count; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);
    days.push({
      date: date.toISOString().split('T')[0],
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

function ScheduleSlot({ time, schedule }) {
  const lesson = schedule[time];
  const stateClass = lesson ? `is-booked is-${lesson.type}` : 'is-empty';

  return (
    <div className={`student-plans-slot ${stateClass}`}>
      {lesson ? (
        <>
          <div className="student-plans-slot-copy">
            <p className="student-plans-slot-title">{lesson.title}</p>
            <p className="student-plans-slot-range">{lesson.range}</p>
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

function Column({ times, schedule }) {
  return (
    <div className="student-plans-column">
      {times.map((time) => (
        <div key={time} className="student-plans-row">
          <p className="student-plans-time">{time}</p>
          <div className="student-plans-dash" />
          <ScheduleSlot time={time} schedule={schedule} />
        </div>
      ))}
    </div>
  );
}

export default function StudentPlansPage() {
  const { user, loading: authLoading } = useAuth();
  const [days] = useState(getNextDays(7));
  const [selectedDay, setSelectedDay] = useState(days[0]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBookings() {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const bookingsQuery = query(
          collection(db, 'bookings'),
          where('studentId', '==', user.uid),
          where('status', 'in', ['pending', 'confirmed']),
          orderBy('date', 'asc')
        );
        const snapshot = await getDocs(bookingsQuery);

        const fetchedBookings = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setBookings(fetchedBookings);
      } catch (error) {
        console.error('Error fetching bookings:', error);
      } finally {
        setLoading(false);
      }
    }

    if (!authLoading) {
      fetchBookings();
    }
  }, [user, authLoading]);

  // Build schedule for selected day from bookings
  const schedule = {};
  bookings
    .filter((b) => b.date === selectedDay.date)
    .forEach((booking) => {
      booking.times?.forEach((time) => {
        const endHour = String(Number(time.slice(0, 2)) + 1).padStart(2, '0');
        schedule[time] = {
          title: booking.classType === 'training' ? 'მოედნის გაკვეთილი' : 'ქალაქის გაკვეთილი',
          range: `${time}-${endHour}:00`,
          type: booking.classType === 'training' ? 'field' : 'city',
          teacherName: booking.teacherName,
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
      <header className="student-home-topbar">
        <a className="student-home-logo" href="/student/home">
          <img src={ASSETS.logo} alt="Drive" />
        </a>

        <label className="student-home-search" htmlFor="student-plans-search">
          <input id="student-plans-search" type="text" placeholder="ძიება..." />
          <SearchIcon />
        </label>

        <nav className="student-home-actions" aria-label="User actions">
          <a href="#" className="student-home-action-link">
            <CartIcon />
            <span>გადახდები</span>
          </a>
          <a href="/student/profile" className="student-home-action-link">
            <UserIcon />
            <span>პროფილი</span>
          </a>
        </nav>
      </header>

      <nav className="student-home-menu" aria-label="Main navigation">
        {MENU_ITEMS.map((item) => {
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
          <Column times={LEFT_COLUMN} schedule={schedule} />
          <Column times={RIGHT_COLUMN} schedule={schedule} />
        </div>
      </section>

      <button className="student-home-chat" type="button" aria-label="Chat support">
        <img src={ASSETS.chat} alt="" aria-hidden="true" />
      </button>
    </main>
  );
}
