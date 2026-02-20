'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import CarAvatar from '@/components/CarAvatar';

const ASSETS = {
  iconCar: '/registration/icon-car.svg',
  iconClock: '/registration/icon-clock.svg',
  iconCalendar: '/registration/icon-calendar.svg',
};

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

function DetailField({ label, value, icon, iconComponent: IconComponent, multiline = false }) {
  return (
    <div className="student-booking-field">
      <p className="student-booking-field-label">
        {label}
        {IconComponent ? <IconComponent /> : <img src={icon} alt="" aria-hidden="true" />}
      </p>
      <div className={`student-booking-field-box ${multiline ? 'is-multiline' : ''}`}>{value}</div>
    </div>
  );
}

function TeacherDetailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const teacherId = searchParams.get('teacherId') || '';
  const classType = searchParams.get('classType') || 'city';
  const gear = searchParams.get('gear') || 'manual';
  const city = searchParams.get('city') || '';

  const [teacher, setTeacher] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTeacher() {
      if (!teacherId) {
        setLoading(false);
        return;
      }

      try {
        // Fetch from API route (server-side Firebase)
        const response = await fetch(`/api/teachers/${encodeURIComponent(teacherId)}`);
        const result = await response.json();

        if (result.success && result.teacher) {
          setTeacher(result.teacher);
        } else {
          setTeacher(null);
        }
      } catch (error) {
        console.error('Error fetching teacher:', error);
        setTeacher(null);
      } finally {
        setLoading(false);
      }
    }

    fetchTeacher();
  }, [teacherId]);

  const backToTeachers = `/student/classes/teachers?classType=${encodeURIComponent(classType)}&gear=${encodeURIComponent(gear)}${city ? `&city=${encodeURIComponent(city)}` : ''}`;

  if (loading) {
    return (
      <main className="student-booking-page">
        <button className="back-button" type="button" onClick={() => router.push(backToTeachers)} aria-label="უკან">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <section className="student-booking-panel">
          <div style={{ textAlign: 'center', padding: '3rem' }}>იტვირთება...</div>
        </section>
      </main>
    );
  }

  if (!teacher) {
    return (
      <main className="student-booking-page">
        <button className="back-button" type="button" onClick={() => router.push(backToTeachers)} aria-label="უკან">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <section className="student-booking-panel">
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <p>ინსტრუქტორი ვერ მოიძებნა</p>
            <a href="/student/classes/city">უკან დაბრუნება</a>
          </div>
        </section>
      </main>
    );
  }

  const resolvedCity = city || teacher.city;

  // Calculate student-facing price (teacher price + platform commission)
  const PLATFORM_COMMISSION = 5;
  const teacherPrice = teacher.price || teacher.cityPrice || 40;
  const studentPrice = teacherPrice + PLATFORM_COMMISSION;

  return (
    <main className="student-booking-page">
      <button className="back-button" type="button" onClick={() => router.push(backToTeachers)} aria-label="უკან">
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path d="M19 12H5M12 19l-7-7 7-7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      <section className="student-booking-panel">
        <div className="student-booking-head">
          <div className="student-booking-avatar-ring">
            {teacher.photoURL ? (
              <img
                src={teacher.photoURL}
                alt={teacher.name}
                className="student-booking-avatar"
              />
            ) : (
              <div className="student-booking-avatar student-booking-car-avatar">
                <CarAvatar id={teacher.id} name={teacher.name} size={100} />
              </div>
            )}
          </div>
          <h1>{teacher.name}</h1>
          <p className="student-booking-rating">
            შეფასება <span>&#9733; &#9733; &#9733; &#9733; &#9733;</span> <strong>{teacher.rating || '5.0(0)'}</strong>
          </p>
        </div>

        <div className="student-booking-grid">
          <div className="student-booking-column">
            <DetailField label="მისამართი" value={teacher.streetAddress || resolvedCity} iconComponent={PinIcon} />
            <DetailField
              label="გაკვეთილის ხანგრძლივობა"
              value={`${teacher.duration || teacher.lessonDuration || 45} წუთი`}
              icon={ASSETS.iconClock}
            />
            <DetailField
              label="ჩემს შესახებ"
              value={teacher.about || 'ინფორმაცია მალე დაემატება'}
              icon={ASSETS.iconCalendar}
              multiline
            />
          </div>

          <div className="student-booking-column">
            <DetailField
              label="ავტომობილი"
              value={teacher.car || teacher.carType || 'არ არის მითითებული'}
              icon={ASSETS.iconCar}
            />
            <DetailField
              label="გაკვეთილის ღირებულება"
              value={`${studentPrice} ლარი`}
              icon={ASSETS.iconCalendar}
            />
          </div>
        </div>

        <div className="student-booking-footer">
          <a
            href={`/student/classes/schedule?teacherId=${encodeURIComponent(teacher.id)}&classType=${encodeURIComponent(classType)}&gear=${encodeURIComponent(gear)}&city=${encodeURIComponent(resolvedCity)}`}
            className="student-booking-submit"
          >
            გაკვეთილის დაჯავშნა
          </a>
        </div>
      </section>
    </main>
  );
}

export default function StudentTeacherDetailPage() {
  return (
    <Suspense fallback={<div style={{ textAlign: 'center', padding: '3rem' }}>იტვირთება...</div>}>
      <TeacherDetailContent />
    </Suspense>
  );
}
