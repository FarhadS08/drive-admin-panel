'use client';

import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/lib/AuthContext';
import StudentDashboardHeader from '../components/StudentDashboardHeader';

const ASSETS = {
  avatar: '/registration/avatar-placeholder.svg',
};

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3.6a6.3 6.3 0 0 0-6.3 6.2c0 4.7 6.3 10.8 6.3 10.8s6.3-6.1 6.3-10.8A6.3 6.3 0 0 0 12 3.6Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="12" cy="9.8" r="2.1" fill="currentColor" />
    </svg>
  );
}

export default function StudentProfilePage() {
  const { user, userProfile, loading: authLoading } = useAuth();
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
          orderBy('createdAt', 'desc')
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

  if (authLoading || loading) {
    return (
      <main className="student-home-page student-profile-v2-page">
        <div style={{ textAlign: 'center', padding: '3rem' }}>იტვირთება...</div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="student-home-page student-profile-v2-page">
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <p>გთხოვთ შეხვიდეთ სისტემაში</p>
          <a href="/login?role=student">შესვლა</a>
        </div>
      </main>
    );
  }

  const displayName = userProfile?.name || user.displayName || 'სტუდენტი';
  const phone = userProfile?.phone || user.phoneNumber || '';
  const photoURL = userProfile?.photoURL || user.photoURL || ASSETS.avatar;

  return (
    <main className="student-home-page student-profile-v2-page">
      <StudentDashboardHeader activePage="profile" />

      <section className="student-profile-v2-content">
        <div className="student-profile-v2-head">
          <div className="student-profile-v2-avatar-ring">
            <img src={photoURL} alt={displayName} className="student-profile-v2-avatar" />
          </div>
          <h1>{displayName}</h1>
          <p>{phone}</p>
          <a href="/student/profile/edit" className="student-profile-v2-edit">
            რედაქტირება
          </a>
        </div>

        <section className="student-profile-v2-history">
          <div className="student-profile-v2-history-head">
            <h2>
              გაკვეთილების <span>ისტორია:</span>
            </h2>
            <a href="/student/history">სრულად ნახვა</a>
          </div>

          {bookings.length > 0 ? (
            <div className="student-profile-v2-history-grid">
              {bookings.slice(0, 4).map((booking) => (
                <article className="student-profile-v2-history-item" key={booking.id}>
                  <div className="student-profile-v2-history-avatar-wrap">
                    <img src={ASSETS.avatar} alt={booking.teacherName} className="student-profile-v2-history-avatar" />
                  </div>

                  <div className="student-profile-v2-history-copy">
                    <div className="student-profile-v2-history-top">
                      <h3>{booking.teacherName}</h3>
                      <p>{booking.date}</p>
                    </div>

                    <div className="student-profile-v2-history-meta">
                      <p>
                        {booking.city}
                        <PinIcon />
                      </p>
                      <span>{booking.times?.map((t) => {
                        const dur = booking.lessonDuration || 45;
                        const sH = Number(t.slice(0, 2));
                        const sM = Number(t.slice(3, 5));
                        const total = sH * 60 + sM + dur;
                        const eH = String(Math.floor(total / 60)).padStart(2, '0');
                        const eM = String(total % 60).padStart(2, '0');
                        return `${t}-${eH}:${eM}`;
                      }).join(', ')}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p style={{ textAlign: 'center', color: '#888', padding: '2rem' }}>
              ჯერ გაკვეთილები არ გაქვთ დაჯავშნილი
            </p>
          )}
        </section>
      </section>
    </main>
  );
}
