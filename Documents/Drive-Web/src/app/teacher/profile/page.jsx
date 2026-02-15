'use client';

import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/lib/AuthContext';
import TeacherDashboardHeader from "../components/TeacherDashboardHeader";

const ASSETS = {
  avatar: "/registration/avatar-placeholder.svg",
  cone: "/traffic-light.png",
  traffic: "/cone.png"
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
  { label: "მთავარი", href: "/teacher/home", icon: HomeIcon },
  { label: "პარამეტრები", href: "/teacher/settings", icon: GearIcon },
  { label: "გეგმები", href: "/teacher/plans", icon: BookmarkIcon },
  { label: "ისტორიები", href: "/teacher/history", icon: HistoryIcon },
  { label: "პოლიტიკა", href: "/teacher/terms", icon: ShieldIcon }
];

export default function TeacherProfilePage() {
  const { user, userProfile, loading: authLoading } = useAuth();
  const [teacherData, setTeacherData] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [isWorking, setIsWorking] = useState(true);
  const [statusSaving, setStatusSaving] = useState(false);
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

        // Fetch recent bookings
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

  const handleStatusToggle = async (newStatus) => {
    if (statusSaving || isWorking === newStatus) return;

    setStatusSaving(true);
    setIsWorking(newStatus);

    try {
      await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.uid,
          isAvailable: newStatus,
          isWorking: newStatus,
        }),
      });
    } catch (err) {
      console.error('Error updating status:', err);
      setIsWorking(!newStatus); // Revert on error
    } finally {
      setStatusSaving(false);
    }
  };

  if (authLoading || loading) {
    return (
      <main className="teacher-dashboard-page teacher-profile-page">
        <div style={{ textAlign: 'center', padding: '3rem' }}>იტვირთება...</div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="teacher-dashboard-page teacher-profile-page">
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <p>გთხოვთ შეხვიდეთ სისტემაში</p>
          <a href="/login?role=teacher">შესვლა</a>
        </div>
      </main>
    );
  }

  const displayName = teacherData?.name || userProfile?.name || user.displayName || 'ინსტრუქტორი';
  const phone = teacherData?.phone || userProfile?.phone || user.phoneNumber || '';
  const photoURL = teacherData?.photoURL || userProfile?.photoURL || ASSETS.avatar;
  const rating = teacherData?.rating || '5.0(0)';
  const city = teacherData?.city || 'არ არის მითითებული';
  const car = teacherData?.car || teacherData?.carType || 'არ არის მითითებული';
  const gears = teacherData?.gears || [];
  const gearType = gears.includes('automatic') && gears.includes('manual')
    ? 'ორივე'
    : gears.includes('automatic')
      ? 'ავტომატიკა'
      : 'მექანიკა';

  return (
    <main className="teacher-dashboard-page teacher-profile-page">
      <TeacherDashboardHeader navItems={NAV_ITEMS} searchId="teacher-profile-search" />

      <section className="teacher-profile-page-content">
        <div className="teacher-profile-page-head">
          <div className="teacher-profile-page-avatar">
            <img src={photoURL} alt={displayName} />
          </div>
          <h1>{displayName}</h1>
          <p>{phone}</p>
          <div className="teacher-profile-page-rating">
            <span>★ ★ ★ ★ ★</span>
            <strong>{rating}</strong>
          </div>
          <a href="/teacher/profile/edit" className="teacher-profile-page-edit">
            რედაქტირება
          </a>
        </div>

        <div className="teacher-profile-page-grid">
          <article className="teacher-profile-page-card">
            <h2>პროფილის ინფორმაცია</h2>
            <ul>
              <li>
                <span>ქალაქი</span>
                <strong>{city}</strong>
              </li>
              <li>
                <span>ავტომობილი</span>
                <strong>{car}</strong>
              </li>
              <li>
                <span>გადაცემათა კოლოფი</span>
                <strong>{gearType}</strong>
              </li>
              <li>
                <span>ფასი</span>
                <strong>{teacherData?.price || 40} ლარი</strong>
              </li>
            </ul>
          </article>

          <article className="teacher-profile-page-card">
            <h2>სტატუსი</h2>
            <div className="teacher-profile-page-status">
              <button
                className={isWorking ? 'is-on' : ''}
                type="button"
                onClick={() => handleStatusToggle(true)}
                disabled={statusSaving}
              >
                ვმუშაობ
              </button>
              <button
                className={!isWorking ? 'is-on' : ''}
                type="button"
                onClick={() => handleStatusToggle(false)}
                disabled={statusSaving}
              >
                ვისვენებ
              </button>
            </div>
            <p>გაკვეთილის ხანგრძლივობა: {teacherData?.lessonDuration || 45} წუთი</p>
          </article>
        </div>

        <section className="teacher-profile-page-history">
          <div className="teacher-profile-page-history-head">
            <h2>ბოლო გაკვეთილები</h2>
            <a href="/teacher/history">სრულად ნახვა</a>
          </div>

          {bookings.length > 0 ? (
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
          ) : (
            <p style={{ textAlign: 'center', color: '#888', padding: '2rem' }}>
              ჯერ გაკვეთილები არ გაქვთ
            </p>
          )}
        </section>
      </section>
    </main>
  );
}
