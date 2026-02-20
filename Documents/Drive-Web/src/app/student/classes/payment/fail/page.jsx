'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

function PaymentFailContent() {
  const searchParams = useSearchParams();
  const teacherId = searchParams.get('teacherId') || '';
  const classType = searchParams.get('classType') || 'city';
  const gear = searchParams.get('gear') || 'manual';
  const city = searchParams.get('city') || '';
  const bookings = searchParams.get('bookings') || '';

  // If we have booking context, build URLs that preserve it
  const hasContext = Boolean(teacherId);

  const paymentUrl = hasContext
    ? `/student/classes/payment?teacherId=${encodeURIComponent(teacherId)}&classType=${encodeURIComponent(classType)}&gear=${encodeURIComponent(gear)}&city=${encodeURIComponent(city)}&bookings=${encodeURIComponent(bookings)}`
    : null;

  const scheduleUrl = hasContext
    ? `/student/classes/schedule?teacherId=${encodeURIComponent(teacherId)}&classType=${encodeURIComponent(classType)}&gear=${encodeURIComponent(gear)}&city=${encodeURIComponent(city)}`
    : null;

  return (
    <main className="student-payment-result-page is-fail">
      <div className="student-payment-result-icon-wrap">
        <div className="student-payment-result-icon">×</div>
      </div>
      <p>გადახდა წარუმატებლად დასრულდა!</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center', marginTop: '24px' }}>
        {paymentUrl ? (
          <a
            href={paymentUrl}
            style={{
              padding: '12px 24px',
              borderRadius: '8px',
              background: '#2528bf',
              color: '#fff',
              textDecoration: 'none',
              fontSize: '14px',
            }}
          >
            თავიდან სცადე
          </a>
        ) : (
          <a
            href="/student/classes/city"
            style={{
              padding: '12px 24px',
              borderRadius: '8px',
              background: '#2528bf',
              color: '#fff',
              textDecoration: 'none',
              fontSize: '14px',
            }}
          >
            თავიდან სცადე
          </a>
        )}

        {scheduleUrl && (
          <a
            href={scheduleUrl}
            style={{
              padding: '12px 24px',
              borderRadius: '8px',
              background: '#eee',
              color: '#333',
              textDecoration: 'none',
              fontSize: '14px',
            }}
          >
            განრიგზე დაბრუნება
          </a>
        )}

        <a
          href="/student/home"
          style={{
            color: '#666',
            textDecoration: 'none',
            fontSize: '13px',
            marginTop: '4px',
          }}
        >
          მთავარი გვერდი
        </a>
      </div>
    </main>
  );
}

export default function StudentPaymentFailPage() {
  return (
    <Suspense fallback={
      <main className="student-payment-result-page is-fail">
        <div style={{ textAlign: 'center', padding: '3rem' }}>იტვირთება...</div>
      </main>
    }>
      <PaymentFailContent />
    </Suspense>
  );
}
