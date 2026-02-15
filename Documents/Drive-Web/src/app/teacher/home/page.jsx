'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { collection, query, where, getDocs, orderBy, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/lib/AuthContext';
import TeacherDashboardHeader from '../components/TeacherDashboardHeader';

const ASSETS = {
  avatar: '/registration/avatar-placeholder.svg',
  cone: '/traffic-light.png',
  traffic: '/cone.png',
};

const NAV_ITEMS = [
  { label: 'მთავარი', href: '/teacher/home', active: true, icon: HomeIcon },
  { label: 'პარამეტრები', href: '/teacher/settings', icon: GearIcon },
  { label: 'გეგმები', href: '/teacher/plans', icon: BookmarkIcon },
  { label: 'ისტორიები', href: '/teacher/history', icon: HistoryIcon },
  { label: 'პოლიტიკა', href: '/teacher/terms', icon: ShieldIcon },
];

const RANGE_ITEMS = ['24 სთ', '7 დღე', '30 დღე', '3 თვე', '6 თვე', '12 თვე'];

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

function StarRow({ rating }) {
  return (
    <div className="teacher-dashboard-stars" aria-label={`Rating ${rating}`}>
      <span>* * * * *</span>
      <strong>{rating}</strong>
    </div>
  );
}

function AreaChart({ chartId }) {
  return (
    <div className="teacher-chart-wrap">
      <svg className="teacher-chart" viewBox="0 0 1000 260" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id={`teacher-area-${chartId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2a32bf" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#2a32bf" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M10,220 L40,210 L60,218 L80,212 L100,218 L130,218 L160,190 L180,165 L200,100 L225,170 L250,176 L275,168 L300,180 L330,176 L350,145 L370,158 L390,78 L420,102 L450,110 L470,84 L490,104 L520,110 L545,164 L570,112 L600,98 L620,108 L640,84 L660,102 L690,110 L720,108 L750,96 L790,166 L820,174 L850,154 L870,172 L900,178 L920,202 L940,172 L965,156 L985,182 L995,150 L995,260 L10,260 Z"
          fill={`url(#teacher-area-${chartId})`}
        />
        <path
          d="M10,220 L40,210 L60,218 L80,212 L100,218 L130,218 L160,190 L180,165 L200,100 L225,170 L250,176 L275,168 L300,180 L330,176 L350,145 L370,158 L390,78 L420,102 L450,110 L470,84 L490,104 L520,110 L545,164 L570,112 L600,98 L620,108 L640,84 L660,102 L690,110 L720,108 L750,96 L790,166 L820,174 L850,154 L870,172 L900,178 L920,202 L940,172 L965,156 L985,182 L995,150"
          fill="none"
          stroke="#2a32bf"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

function RangeTabs() {
  const [active, setActive] = useState(0);

  return (
    <div className="teacher-range-tabs">
      {RANGE_ITEMS.map((item, index) => (
        <button
          key={item}
          className={`teacher-range-tab ${index === active ? 'is-active' : ''}`}
          type="button"
          onClick={() => setActive(index)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}

function HistoryRow({ bookings }) {
  if (!bookings.length) {
    return (
      <div className="teacher-history-row">
        <p style={{ color: '#888', textAlign: 'center', padding: '1rem' }}>ჯერ ისტორია არ არის</p>
      </div>
    );
  }

  return (
    <div className="teacher-history-row">
      {bookings.slice(0, 4).map((booking) => (
        <article key={booking.id} className="teacher-history-card">
          <div className={`teacher-history-icon ${booking.classType === 'training' ? 'is-green' : 'is-blue'}`}>
            <img src={booking.classType === 'training' ? ASSETS.cone : ASSETS.traffic} alt="" aria-hidden="true" />
          </div>
          <div className="teacher-history-text">
            <h4>{booking.studentName}</h4>
            <p>{booking.date}; {booking.times?.join(', ')}</p>
          </div>
          <span className={`teacher-history-price ${booking.classType === 'training' ? 'is-green' : 'is-blue'}`}>
            {booking.totalPrice || booking.price} GEL
          </span>
        </article>
      ))}
    </div>
  );
}

function RevenueSection({ title, value, chartId, bookings }) {
  return (
    <section className="teacher-revenue-section">
      <header className="teacher-revenue-head">
        <span>{title}</span>
        <h2>
          {value.toFixed(2)} <small>GEL</small> <em>+1.00 %</em>
        </h2>
      </header>

      <RangeTabs />

      <h3 className="teacher-revenue-subtitle">აქტივობა</h3>
      <AreaChart chartId={chartId} />

      <div className="teacher-history-head">
        <h3>ისტორია:</h3>
        <Link href="/teacher/history">სრულად ნახვა</Link>
      </div>
      <HistoryRow bookings={bookings} />
    </section>
  );
}

export default function TeacherHome() {
  const { user, userProfile, loading: authLoading, signOut } = useAuth();
  const [teacherData, setTeacherData] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalLessons, setTotalLessons] = useState(0);
  const [isWorking, setIsWorking] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        // Fetch teacher profile
        const teacherQuery = query(
          collection(db, 'teachers'),
          where('uid', '==', user.uid)
        );
        const teacherSnapshot = await getDocs(teacherQuery);

        if (!teacherSnapshot.empty) {
          const teacher = { id: teacherSnapshot.docs[0].id, ...teacherSnapshot.docs[0].data() };
          setTeacherData(teacher);
          setIsWorking(teacher.isAvailable !== false);
        }

        // Fetch bookings for this teacher
        const bookingsQuery = query(
          collection(db, 'bookings'),
          where('teacherId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        const bookingsSnapshot = await getDocs(bookingsQuery);

        const fetchedBookings = bookingsSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setBookings(fetchedBookings);

        // Calculate totals
        const completed = fetchedBookings.filter((b) => b.status === 'completed' || b.status === 'confirmed');
        const revenue = completed.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
        setTotalRevenue(revenue);
        setTotalLessons(completed.length);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    }

    if (!authLoading) {
      fetchData();
    }
  }, [user, authLoading]);

  const toggleWorkStatus = async (working) => {
    setIsWorking(working);

    if (user && teacherData) {
      try {
        await updateDoc(doc(db, 'teachers', teacherData.id), {
          isAvailable: working,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        console.error('Error updating status:', error);
      }
    }
  };

  const handleSignOut = async () => {
    await signOut();
    window.location.href = '/login?role=teacher';
  };

  if (authLoading || loading) {
    return (
      <main className="teacher-dashboard-page">
        <div style={{ textAlign: 'center', padding: '3rem' }}>იტვირთება...</div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="teacher-dashboard-page">
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <p>გთხოვთ შეხვიდეთ სისტემაში</p>
          <a href="/login?role=teacher">შესვლა</a>
        </div>
      </main>
    );
  }

  const displayName = teacherData?.name || userProfile?.name || user.displayName || 'მასწავლებელი';
  const rating = teacherData?.rating || '5.0(0)';
  const photoURL = teacherData?.photoURL || ASSETS.avatar;

  return (
    <main className="teacher-dashboard-page">
      <TeacherDashboardHeader navItems={NAV_ITEMS} searchId="teacher-home-search" />

      <section className="teacher-profile-block">
        <div className="teacher-profile-avatar">
          <img src={photoURL} alt={displayName} />
        </div>
        <h1>{displayName}</h1>
        <StarRow rating={rating} />
        <Link className="teacher-profile-edit" href="/teacher/profile/edit">
          რედაქტირება
        </Link>
        <p className="teacher-profile-greeting">მოგესალმებით თბილად!</p>
        <p className="teacher-profile-question">მუშაობა თუ აპირებთ?</p>
        <div className="teacher-profile-actions">
          <button
            className={isWorking ? 'is-on' : ''}
            type="button"
            onClick={() => toggleWorkStatus(true)}
          >
            ვმუშაობ
          </button>
          <button
            className={!isWorking ? 'is-on' : ''}
            type="button"
            onClick={() => toggleWorkStatus(false)}
          >
            ვისვენებ
          </button>
        </div>
      </section>

      <div className="teacher-sections">
        <RevenueSection
          title="ჯამური შემოსავალი"
          value={totalRevenue}
          chartId="top"
          bookings={bookings}
        />
        <RevenueSection
          title="ჯამური რაოდენობა"
          value={totalLessons}
          chartId="bottom"
          bookings={bookings}
        />
      </div>

      <button className="flow-bypass" onClick={handleSignOut} type="button">
        გასვლა
      </button>
    </main>
  );
}
