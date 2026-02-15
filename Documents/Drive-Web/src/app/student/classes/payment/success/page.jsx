'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

function CarIcon() {
  return (
    <svg viewBox="0 0 120 60" className="car-icon">
      {/* Car body */}
      <path
        d="M20 35 L25 20 L45 15 L75 15 L95 20 L100 35 L100 45 L20 45 Z"
        fill="#2323b6"
      />
      {/* Windows */}
      <path
        d="M30 22 L43 18 L43 32 L28 32 Z"
        fill="#87CEEB"
      />
      <path
        d="M47 18 L70 18 L73 32 L47 32 Z"
        fill="#87CEEB"
      />
      {/* Wheels */}
      <circle cx="35" cy="45" r="10" fill="#333" />
      <circle cx="35" cy="45" r="5" fill="#666" />
      <circle cx="85" cy="45" r="10" fill="#333" />
      <circle cx="85" cy="45" r="5" fill="#666" />
      {/* Headlights */}
      <rect x="98" y="30" width="5" height="8" rx="1" fill="#FFD700" />
      {/* Details */}
      <rect x="22" y="38" width="76" height="3" fill="#1a1a8f" />
    </svg>
  );
}

function RoadLines() {
  return (
    <div className="road-lines">
      <span></span>
      <span></span>
      <span></span>
      <span></span>
      <span></span>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="check-icon">
      <circle cx="12" cy="12" r="11" fill="#27ab71" />
      <path
        d="M7 12l3 3 7-7"
        fill="none"
        stroke="white"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function StudentPaymentSuccessPage() {
  const router = useRouter();
  const [stage, setStage] = useState('success'); // 'success' | 'driving' | 'exit'

  useEffect(() => {
    // Show success checkmark for 1 second
    const driveTimer = setTimeout(() => {
      setStage('driving');
    }, 1000);

    // Start exit animation after 2.5 seconds
    const exitTimer = setTimeout(() => {
      setStage('exit');
    }, 2500);

    // Redirect to home after 3.5 seconds
    const redirectTimer = setTimeout(() => {
      router.push('/student/home');
    }, 3500);

    return () => {
      clearTimeout(driveTimer);
      clearTimeout(exitTimer);
      clearTimeout(redirectTimer);
    };
  }, [router]);

  return (
    <main className={`payment-success-page stage-${stage}`}>
      <div className="success-content">
        {stage === 'success' && (
          <div className="success-checkmark">
            <CheckIcon />
            <p>გადახდა წარმატებით დასრულდა!</p>
          </div>
        )}

        {(stage === 'driving' || stage === 'exit') && (
          <div className="car-animation-container">
            <div className="road">
              <RoadLines />
            </div>
            <div className={`car-wrapper ${stage === 'exit' ? 'car-exit' : 'car-driving'}`}>
              <CarIcon />
            </div>
            <p className="driving-text">
              {stage === 'exit' ? 'მთავარ გვერდზე გადასვლა...' : 'მზად ხართ გაკვეთილისთვის!'}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
