'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/AuthContext';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  subscribeToBookings,
  subscribeToTeacherProfile,
  subscribeToEarnings,
} from '@/services/realtimeService';
import {
  requestNotificationPermission,
  onForegroundMessage,
  isNotificationSupported,
} from '@/services/notificationService';
import { toggleWorkingStatus } from '@/services/teacherService';
import TeacherDashboardHeader from '../components/TeacherDashboardHeader';

const ASSETS = {
  avatar: '/registration/avatar-placeholder.svg',
  cone: '/traffic-light.png',
  traffic: '/cone.png',
};

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 10.7 12 4l8 6.7v8a1 1 0 0 1-1 1h-5v-5.2h-4V20H5a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

function GearIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="3.4" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.7 5.7l1.6 1.6M16.7 16.7l1.6 1.6M18.3 5.7l-1.6 1.6M7.3 16.7l-1.6 1.6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function BookmarkIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 3h10a1 1 0 0 1 1 1v16l-6-3.5L6 20V4a1 1 0 0 1 1-1z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

function HistoryIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4.8 10H2l2.8-2.8V10Zm0 0a8 8 0 1 1-1 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 8v4l2.6 1.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3 4.8 6v5.3c0 4.2 2.9 8 7.2 9.6 4.3-1.6 7.2-5.4 7.2-9.6V6z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="m9.4 12 1.8 1.8 3.6-3.6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const NAV_ITEMS = [
  { label: 'მთავარი', href: '/teacher/home', active: true, icon: HomeIcon },
  { label: 'პარამეტრები', href: '/teacher/settings', icon: GearIcon },
  { label: 'გეგმები', href: '/teacher/plans', icon: BookmarkIcon },
  { label: 'ისტორიები', href: '/teacher/history', icon: HistoryIcon },
  { label: 'პოლიტიკა', href: '/teacher/terms', icon: ShieldIcon },
];

const RANGE_OPTIONS = [
  { label: '24 სთ', days: 1 },
  { label: '7 დღე', days: 7 },
  { label: '30 დღე', days: 30 },
  { label: '3 თვე', days: 90 },
  { label: '6 თვე', days: 180 },
  { label: '12 თვე', days: 365 },
];

function StarRow({ rating = 5.0, count = 0 }) {
  const numRating = Number(rating) || 0;
  return (
    <div className="teacher-dashboard-stars" aria-label={`Rating ${numRating}`}>
      <span>★ ★ ★ ★ ★</span>
      <strong>
        {numRating.toFixed(1)}({count})
      </strong>
    </div>
  );
}

function EarningsChart({ data, range }) {
  if (!data || data.length === 0) {
    return (
      <div className="teacher-chart-wrap" style={{ padding: '40px', textAlign: 'center' }}>
        <p style={{ color: '#666' }}>მონაცემები არ არის ხელმისაწვდომი</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#2a32bf" stopOpacity={0.42} />
            <stop offset="95%" stopColor="#2a32bf" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="date" stroke="#666" fontSize={12} />
        <YAxis stroke="#666" fontSize={12} />
        <Tooltip
          contentStyle={{
            backgroundColor: '#fff',
            border: '1px solid #ddd',
            borderRadius: '8px',
          }}
        />
        <Area
          type="monotone"
          dataKey="earnings"
          stroke="#2a32bf"
          strokeWidth={2}
          fill="url(#colorEarnings)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function RecentBookings({ bookings }) {
  if (!bookings || bookings.length === 0) {
    return (
      <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
        <p>ჯავშნების ისტორია არ არის</p>
      </div>
    );
  }

  return (
    <div className="teacher-history-row">
      {bookings.slice(0, 2).map((booking) => (
        <article key={booking.id} className="teacher-history-card">
          <div className={`teacher-history-icon ${booking.status === 'confirmed' ? 'is-green' : 'is-blue'}`}>
            <img src={ASSETS.cone} alt="" aria-hidden="true" />
          </div>
          <div className="teacher-history-text">
            <h4>{booking.studentName || 'სტუდენტი'}</h4>
            <p>
              {booking.date}; {booking.time || '00:00'}
            </p>
          </div>
          <span className={`teacher-history-price ${booking.status === 'confirmed' ? 'is-green' : 'is-blue'}`}>
            {booking.totalPrice || booking.price || 0} ₾
          </span>
        </article>
      ))}
    </div>
  );
}

export default function TeacherHomeClient() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [earnings, setEarnings] = useState({
    totalEarnings: 0,
    totalLessons: 0,
    earningsByDate: {},
  });
  const [selectedRange, setSelectedRange] = useState(1); // 7 days default
  const [chartData, setChartData] = useState([]);
  const [isWorking, setIsWorking] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [loading, setLoading] = useState(true);

  // Initialize real-time listeners and notifications
  useEffect(() => {
    if (!user?.uid) return;

    // Request notification permission
    if (isNotificationSupported()) {
      requestNotificationPermission(user.uid).then((result) => {
        setNotificationsEnabled(result.success);
      });

      // Listen for foreground messages
      const unsubscribeMessages = onForegroundMessage((payload) => {
        console.log('New notification:', payload);
        // Refresh data when new notification arrives
        // The realtime listeners will handle this automatically
      });

      return () => {
        if (unsubscribeMessages) unsubscribeMessages();
      };
    }
  }, [user]);

  // Subscribe to teacher profile
  useEffect(() => {
    if (!user?.uid) return;

    const unsubscribe = subscribeToTeacherProfile(user.uid, (profileData) => {
      setProfile(profileData);
      setIsWorking(profileData.isWorking || false);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Subscribe to bookings
  useEffect(() => {
    if (!user?.uid) return;

    const unsubscribe = subscribeToBookings(user.uid, {
      onChange: (allBookings) => {
        setBookings(allBookings);
      },
      onNew: (newBooking) => {
        console.log('New booking received:', newBooking);
      },
    });

    return () => unsubscribe();
  }, [user]);

  // Subscribe to earnings based on selected range
  useEffect(() => {
    if (!user?.uid) return;

    const days = RANGE_OPTIONS[selectedRange].days;
    const endDate = new Date().toISOString().split('T')[0];
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const unsubscribe = subscribeToEarnings(
      user.uid,
      { startDate, endDate },
      (earningsData) => {
        setEarnings(earningsData);

        // Convert earnings by date to chart data
        const chartArray = Object.entries(earningsData.earningsByDate)
          .map(([date, data]) => ({
            date: date.split('-').slice(1).join('/'), // Format: MM/DD
            earnings: data.earnings,
            count: data.count,
          }))
          .sort((a, b) => new Date(a.date) - new Date(b.date));

        setChartData(chartArray);
      }
    );

    return () => unsubscribe();
  }, [user, selectedRange]);

  const handleToggleWorkStatus = async (working) => {
    if (!user?.uid) return;

    try {
      await toggleWorkingStatus(user.uid, working);
      setIsWorking(working);
    } catch (error) {
      console.error('Error toggling work status:', error);
      alert('სტატუსის შეცვლა ვერ მოხერხდა');
    }
  };

  const calculatePercentageChange = () => {
    if (chartData.length < 2) return 0;

    const recent = chartData[chartData.length - 1]?.earnings || 0;
    const previous = chartData[chartData.length - 2]?.earnings || 0;

    if (previous === 0) return 0;

    return (((recent - previous) / previous) * 100).toFixed(2);
  };

  if (loading) {
    return (
      <main className="teacher-dashboard-page">
        <div style={{ padding: '40px', textAlign: 'center' }}>
          <p>იტვირთება...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="teacher-dashboard-page">
      <TeacherDashboardHeader navItems={NAV_ITEMS} searchId="teacher-home-search" />

      {/* Notification Status */}
      {!notificationsEnabled && isNotificationSupported() && (
        <div
          style={{
            backgroundColor: '#fff3cd',
            padding: '12px',
            margin: '16px',
            borderRadius: '8px',
            textAlign: 'center',
          }}
        >
          <p>🔔 შეტყობინებები გამორთულია. დააჭირეთ ნებართვის გასაცემად.</p>
          <button
            onClick={() => requestNotificationPermission(user.uid)}
            style={{
              marginTop: '8px',
              padding: '8px 16px',
              backgroundColor: '#2a32bf',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
            }}
          >
            შეტყობინებების ჩართვა
          </button>
        </div>
      )}

      {/* Teacher Profile */}
      <section className="teacher-profile-block">
        <div className="teacher-profile-avatar">
          <img src={profile?.photoURL || ASSETS.avatar} alt={profile?.name || 'მასწავლებელი'} />
        </div>
        <h1>{profile?.name || 'მასწავლებელი'}</h1>
        <StarRow rating={profile?.rating || 5.0} count={profile?.reviewCount || 0} />
        <Link className="teacher-profile-edit" href="/teacher/profile/edit">
          რედაქტირება
        </Link>
        <p className="teacher-profile-greeting">
          მოგესალმებით {profile?.city || 'თბილი'}ში!
        </p>
        <p className="teacher-profile-question">მუშაობა თუ აპირებთ?</p>
        <div className="teacher-profile-actions">
          <button
            className={isWorking ? 'is-on' : ''}
            type="button"
            onClick={() => handleToggleWorkStatus(true)}
          >
            ვმუშაობ
          </button>
          <button
            className={!isWorking ? 'is-on' : ''}
            type="button"
            onClick={() => handleToggleWorkStatus(false)}
          >
            ვისვენებ
          </button>
        </div>
      </section>

      {/* Revenue Sections */}
      <div className="teacher-sections">
        {/* Total Earnings */}
        <section className="teacher-revenue-section">
          <header className="teacher-revenue-head">
            <span>ჯამური შემოსავალი</span>
            <h2>
              {earnings.totalEarnings.toFixed(2)} <small>₾</small>{' '}
              <em>{calculatePercentageChange() > 0 ? '+' : ''}{calculatePercentageChange()} %</em>
            </h2>
          </header>

          {/* Range Tabs */}
          <div className="teacher-range-tabs">
            {RANGE_OPTIONS.map((option, index) => (
              <button
                key={option.label}
                className={`teacher-range-tab ${index === selectedRange ? 'is-active' : ''}`}
                type="button"
                onClick={() => setSelectedRange(index)}
              >
                {option.label}
              </button>
            ))}
          </div>

          <h3 className="teacher-revenue-subtitle">აქტივობა</h3>
          <EarningsChart data={chartData} range={RANGE_OPTIONS[selectedRange].label} />

          <div className="teacher-history-head">
            <h3>ბოლო ჯავშნები:</h3>
            <Link href="/teacher/history">
              <button type="button">სრულად ნახვა</button>
            </Link>
          </div>
          <RecentBookings bookings={bookings} />
        </section>

        {/* Total Lessons */}
        <section className="teacher-revenue-section">
          <header className="teacher-revenue-head">
            <span>ჯამური რაოდენობა</span>
            <h2>
              {earnings.totalLessons} <small>გაკვეთილი</small>
            </h2>
          </header>

          <div className="teacher-range-tabs">
            {RANGE_OPTIONS.map((option, index) => (
              <button
                key={option.label}
                className={`teacher-range-tab ${index === selectedRange ? 'is-active' : ''}`}
                type="button"
                onClick={() => setSelectedRange(index)}
              >
                {option.label}
              </button>
            ))}
          </div>

          <h3 className="teacher-revenue-subtitle">გაკვეთილების აქტივობა</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" stroke="#666" fontSize={12} />
              <YAxis stroke="#666" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                }}
              />
              <Line type="monotone" dataKey="count" stroke="#2a32bf" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>

          <div className="teacher-history-head">
            <h3>სტატისტიკა:</h3>
          </div>
          <div style={{ padding: '20px' }}>
            <p>
              <strong>საშუალო ფასი:</strong>{' '}
              {earnings.totalLessons > 0
                ? (earnings.totalEarnings / earnings.totalLessons).toFixed(2)
                : 0}{' '}
              ₾
            </p>
            <p>
              <strong>საერთო ჯავშნები:</strong> {bookings.length}
            </p>
            <p>
              <strong>დადასტურებული:</strong>{' '}
              {bookings.filter((b) => b.status === 'confirmed').length}
            </p>
          </div>
        </section>
      </div>

      <Link className="flow-bypass" href="/login?role=teacher">
        გასვლა
      </Link>
    </main>
  );
}
