'use client';

import { useEffect, useState } from 'react';
import { doc, getDoc, collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/lib/AuthContext';
import TeacherDashboardHeader from "../components/TeacherDashboardHeader";

const ASSETS = {
  avatar: "/registration/avatar-placeholder.svg",
  cone: "/traffic-light.png",
  traffic: "/cone.png"
};

export default function TeacherProfilePage() {
  const { user, userProfile, loading: authLoading } = useAuth();
  const [teacherExtras, setTeacherExtras] = useState(null);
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
        // Fetch teacher-specific fields (gears, classTypes, about, etc.)
        // that may not be in the users collection
        const teacherDocRef = doc(db, 'teachers', user.uid);
        const teacherSnap = await getDoc(teacherDocRef);

        if (teacherSnap.exists()) {
          setTeacherExtras(teacherSnap.data());
        }

        // Set working status from userProfile (primary source)
        setIsWorking(userProfile?.isAvailable !== false);

        // Fetch recent bookings
        const bookingsQuery = query(
          collection(db, 'bookings'),
          where('teacherId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        const bookingsSnapshot = await getDocs(bookingsQuery);

        const fetchedBookings = bookingsSnapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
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
  }, [user, userProfile, authLoading]);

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

  // userProfile (from AuthContext/users collection) is the primary source.
  // teacherExtras (from teachers collection) supplements teacher-specific fields.
  const displayName = userProfile?.name || user.displayName || 'ინსტრუქტორი';
  const phone = userProfile?.phone || user.phoneNumber || '';
  const photoURL = userProfile?.photoURL || ASSETS.avatar;
  const rating = teacherExtras?.rating || userProfile?.rating || '5.0(0)';
  const city = userProfile?.city || teacherExtras?.city || 'არ არის მითითებული';
  const car = teacherExtras?.carType || teacherExtras?.car || userProfile?.carType || 'არ არის მითითებული';
  const gears = teacherExtras?.gears || userProfile?.gears || [];
  const gearType = gears.includes('automatic') && gears.includes('manual')
    ? 'ორივე'
    : gears.includes('automatic')
      ? 'ავტომატიკა'
      : 'მექანიკა';

  return (
    <main className="teacher-dashboard-page teacher-profile-page">
      <TeacherDashboardHeader activePage="profile" />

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
                <strong>{teacherExtras?.price || teacherExtras?.cityPrice || userProfile?.price || 40} ლარი</strong>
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
            <p>გაკვეთილის ხანგრძლივობა: {teacherExtras?.lessonDuration || userProfile?.lessonDuration || 45} წუთი</p>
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
                    <p>{booking.date}; {booking.times?.map((t) => {
                      const dur = booking.lessonDuration || 45;
                      const sH = Number(t.slice(0, 2));
                      const sM = Number(t.slice(3, 5));
                      const total = sH * 60 + sM + dur;
                      const eH = String(Math.floor(total / 60)).padStart(2, '0');
                      const eM = String(total % 60).padStart(2, '0');
                      return `${t}-${eH}:${eM}`;
                    }).join(', ')}</p>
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
