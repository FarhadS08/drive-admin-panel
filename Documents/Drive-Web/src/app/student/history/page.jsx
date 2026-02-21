'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import CarAvatar from '@/components/CarAvatar';
import StudentDashboardHeader from '../components/StudentDashboardHeader';

const ASSETS = {
  avatar: '/registration/avatar-placeholder.svg',
  cone: '/traffic-light.png',
  traffic: '/cone.png',
};

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3.6a6.3 6.3 0 0 0-6.3 6.2c0 4.7 6.3 10.8 6.3 10.8s6.3-6.1 6.3-10.8A6.3 6.3 0 0 0 12 3.6Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="12" cy="9.8" r="2.1" fill="currentColor" />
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

export default function StudentHistoryPage() {
  const { user, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function fetchBookings() {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`/api/bookings?userId=${user.uid}&role=student&status=completed`);
        const result = await response.json();

        if (result.success) {
          setBookings(result.bookings);
        }
      } catch (err) {
        console.error('Error fetching bookings:', err);
      } finally {
        setLoading(false);
      }
    }

    if (!authLoading) {
      fetchBookings();
    }
  }, [user, authLoading]);

  const filteredBookings = bookings.filter((booking) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      booking.relatedUserName?.toLowerCase().includes(query) ||
      booking.city?.toLowerCase().includes(query) ||
      booking.date?.toLowerCase().includes(query)
    );
  });

  return (
    <main className="student-home-page student-history-page">
      <StudentDashboardHeader activePage="history" />

      {/* Local search for filtering history */}
      <div style={{ maxWidth: '600px', margin: '16px auto', padding: '0 16px' }}>
        <label className="search-bar-input" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#f3f5f7', borderRadius: '8px', padding: '0 12px', height: '40px' }}>
          <input
            type="text"
            placeholder="ისტორიაში ძიება..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ border: 'none', background: 'none', outline: 'none', flex: 1, fontSize: '14px' }}
          />
          <SearchIcon />
        </label>
      </div>

      <section className="student-history-content" aria-label="Lesson history">
        {authLoading || loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>იტვირთება...</div>
        ) : !user ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <p>გთხოვთ შეხვიდეთ სისტემაში</p>
            <a href="/login">შესვლა</a>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📚</div>
            <h2 style={{ margin: '0 0 8px', color: '#333' }}>ჯერ ისტორია არ გაქვთ</h2>
            <p style={{ color: '#666', margin: '0 0 24px' }}>
              {searchQuery ? 'ძიებით არაფერი მოიძებნა' : 'დაჯავშნეთ პირველი გაკვეთილი'}
            </p>
            {!searchQuery && (
              <a
                href="/student/classes/city"
                style={{
                  display: 'inline-block',
                  background: 'var(--brand)',
                  color: 'white',
                  padding: '12px 24px',
                  borderRadius: '8px',
                  textDecoration: 'none',
                }}
              >
                გაკვეთილის დაჯავშნა
              </a>
            )}
          </div>
        ) : (
          <div className="student-history-grid">
            {filteredBookings.map((item) => (
              <article className="student-history-item" key={item.id}>
                <div className="student-history-avatar-wrap">
                  {item.relatedUserPhoto ? (
                    <img src={item.relatedUserPhoto} alt={item.relatedUserName} className="student-history-avatar" />
                  ) : (
                    <div className="student-history-avatar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#e0e7ff' }}>
                      <CarAvatar id={item.teacherId || item.id} name={item.relatedUserName} size={50} />
                    </div>
                  )}
                </div>

                <div className="student-history-copy">
                  <div className="student-history-headline">
                    <h3>{item.relatedUserName || item.teacherName || 'ინსტრუქტორი'}</h3>
                    <p>{item.formattedDate || item.date}</p>
                  </div>

                  <div className="student-history-meta">
                    <p className="student-history-city">
                      {item.city || 'არ არის მითითებული'}
                      <PinIcon />
                    </p>
                    <p className="student-history-time">
                      {item.times?.map((t) => {
                        const dur = item.lessonDuration || 45;
                        const sH = Number(t.slice(0, 2));
                        const sM = Number(t.slice(3, 5));
                        const total = sH * 60 + sM + dur;
                        const eH = String(Math.floor(total / 60)).padStart(2, '0');
                        const eM = String(total % 60).padStart(2, '0');
                        return `${t}-${eH}:${eM}`;
                      }).join(', ') || item.time || ''}
                    </p>
                  </div>
                </div>

                <div className="student-history-type" aria-label={item.classType === 'training' ? 'მოედანი' : 'ქალაქი'}>
                  <img src={item.classType === 'training' ? ASSETS.cone : ASSETS.traffic} alt="" aria-hidden="true" />
                </div>
              </article>
            ))}
          </div>
        )}

        {filteredBookings.length > 0 && (
          <div style={{ textAlign: 'center', padding: '16px', color: '#999', fontSize: '14px' }}>
            სულ: {filteredBookings.length} გაკვეთილი
          </div>
        )}
      </section>
    </main>
  );
}
