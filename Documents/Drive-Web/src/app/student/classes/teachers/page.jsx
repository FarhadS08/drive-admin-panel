'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { getClassTypeLabel } from '../data';
import CarAvatar from '@/components/CarAvatar';

function PinIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path
        d="M10 2.8a5.6 5.6 0 0 0-5.6 5.6c0 4.2 5.6 8.8 5.6 8.8s5.6-4.6 5.6-8.8A5.6 5.6 0 0 0 10 2.8z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="10" cy="8.4" r="1.8" fill="currentColor" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M10 6v4l2.8 1.9" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function TeachersContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const classType = searchParams.get('classType') || '';
  const gear = searchParams.get('gear') || '';
  const city = searchParams.get('city') || '';

  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dataSource, setDataSource] = useState('loading');
  const [error, setError] = useState(null);

  const fetchTeachers = async () => {
    setLoading(true);
    setError(null);

    try {
      // Fetch from our API route (server-side Firebase, no ad blocker issues)
      const response = await fetch('/api/teachers');
      const result = await response.json();

      if (result.success && result.teachers?.length > 0) {
        setTeachers(result.teachers);
        setDataSource(result.source);
      } else {
        setTeachers([]);
        setDataSource('empty');
      }
    } catch (err) {
      console.error('Error fetching teachers:', err.message);
      setError(err.message || 'Failed to load teachers');
      setTeachers([]);
      setDataSource('error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  // Filter teachers based on search params
  // If no city selected, show all teachers matching gear and classType
  const filtered = teachers.filter((teacher) => {
    const gearMatch = !gear || teacher.gears?.includes(gear);
    const typeMatch = !classType || teacher.classTypes?.includes(classType);
    const cityMatch = !city || teacher.city === city;
    return gearMatch && typeMatch && cityMatch;
  });

  const titleType = getClassTypeLabel(classType);

  if (loading) {
    return (
      <main className="student-teacher-list-page">
        <button className="back-button" type="button" onClick={() => router.push(`/student/classes/${classType === 'training' ? 'training' : 'city'}`)} aria-label="უკან">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <section className="student-teacher-list-panel">
          <div style={{ textAlign: 'center', padding: '3rem' }}>იტვირთება...</div>
        </section>
      </main>
    );
  }

  return (
    <main className="student-teacher-list-page">
      <button
        className="back-button"
        type="button"
        onClick={() => router.back()}
        aria-label="უკან"
      >
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path d="M19 12H5M12 19l-7-7 7-7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      <section className="student-teacher-list-panel">
        {/* Connection status banner */}
        {error && (
          <div style={{
            background: '#f8d7da',
            border: '1px solid #f5c6cb',
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px'
          }}>
            <div>
              <strong style={{ color: '#721c24' }}>შეცდომა</strong>
              <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#721c24' }}>
                ინსტრუქტორების ჩატვირთვა ვერ მოხერხდა
              </p>
            </div>
            <button
              onClick={fetchTeachers}
              style={{
                background: '#721c24',
                color: 'white',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '6px',
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              ხელახლა ცდა
            </button>
          </div>
        )}


        <h1 className="student-teacher-list-title">
          აირჩიე შენთვის <span>სასურველი {titleType} ინსტრუქტორი</span>
        </h1>

        {filtered.length ? (
          <div className="student-teacher-list-grid">
            {filtered.map((teacher) => {
              // Calculate student-facing price (teacher price + platform commission)
              const PLATFORM_COMMISSION = 5;
              const teacherPrice = teacher.price || teacher.cityPrice || 40;
              const studentPrice = teacherPrice + PLATFORM_COMMISSION;

              return (
                <article className="student-teacher-card" key={teacher.id}>
                  {teacher.photoURL ? (
                    <img
                      src={teacher.photoURL}
                      alt={teacher.name}
                      className="student-teacher-card-image"
                    />
                  ) : (
                    <div className="student-teacher-card-image student-teacher-card-avatar">
                      <CarAvatar id={teacher.id} name={teacher.name} size={120} />
                    </div>
                  )}
                  <div className="student-teacher-card-body">
                    <h2>{teacher.name}</h2>
                    <p className="student-teacher-card-rating">
                      <span>&#9733; &#9733; &#9733; &#9733; &#9733;</span>
                      <strong>{teacher.rating || '5.0(0)'}</strong>
                    </p>
                    <div className="student-teacher-card-meta">
                      <p>
                        <PinIcon />
                        {teacher.streetAddress || teacher.city}
                      </p>
                      <p>
                        <ClockIcon />
                        {teacher.duration || teacher.lessonDuration || 45} წთ
                      </p>
                      <p style={{ fontWeight: 'bold', color: '#2d3748' }}>
                        {studentPrice} ლარი
                      </p>
                      <a
                        href={`/student/classes/teacher?teacherId=${encodeURIComponent(teacher.id)}&classType=${encodeURIComponent(classType)}&gear=${encodeURIComponent(gear)}&city=${encodeURIComponent(city || teacher.city)}`}
                        className="student-teacher-card-button"
                      >
                        გაიგე მეტი
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="student-teacher-list-empty">
            <p>მითითებული ფილტრებით ინსტრუქტორი ვერ მოიძებნა.</p>
            <a href={`/student/classes/${classType === 'training' ? 'training' : 'city'}`}>ფილტრების შეცვლა</a>
          </div>
        )}
      </section>
    </main>
  );
}

export default function StudentTeachersPage() {
  return (
    <Suspense fallback={<div style={{ textAlign: 'center', padding: '3rem' }}>იტვირთება...</div>}>
      <TeachersContent />
    </Suspense>
  );
}
