'use client';

import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';

// Generate a unique key for this booking attempt to prevent duplicates on network retries
function generateIdempotencyKey(studentId, teacherId, bookingsMap) {
  const dateKeys = Object.keys(bookingsMap).sort().join(',');
  return `${studentId}_${teacherId}_${dateKeys}_${Date.now()}`;
}

const STORAGE_KEY = 'student_saved_cards';

const DEFAULT_CARDS = [
  { id: 'tbc-7064', label: 'TBC **** 7064', brand: 'mc' },
  { id: 'tbc-4412', label: 'TBC **** 4412', brand: 'mc' },
  { id: 'bog-1245', label: 'BOG **** 1245', brand: 'visa' },
];

const ASSETS = {
  paymentDueIllustration: '/Terminal makes card payment.png',
};

function MastercardLogo() {
  return (
    <span className="student-payment-brand student-payment-brand-mc" aria-hidden="true">
      <i />
      <i />
    </span>
  );
}

function VisaLogo() {
  return (
    <span className="student-payment-brand student-payment-brand-visa" aria-hidden="true">
      VISA
    </span>
  );
}

function AddCardModal({ onClose, onSubmit }) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [remember, setRemember] = useState(false);

  const canSubmit =
    firstName.trim().length > 1 &&
    lastName.trim().length > 1 &&
    cardNumber.length >= 12 &&
    expiry.length === 5 &&
    cvv.length === 3;

  return (
    <div className="student-payment-modal-overlay">
      <section className="student-payment-modal" role="dialog" aria-modal="true" aria-labelledby="add-card-title">
        <button className="student-payment-modal-close" type="button" onClick={onClose} aria-label="დახურვა">
          x
        </button>

        <h2 id="add-card-title">
          დაამატე შენი <span>ბარათის მონაცემები!</span>
        </h2>

        <input placeholder="სახელი" value={firstName} onChange={(event) => setFirstName(event.target.value)} />
        <input placeholder="გვარი" value={lastName} onChange={(event) => setLastName(event.target.value)} />
        <input
          placeholder="ბარათის ნომერი"
          value={cardNumber}
          onChange={(event) => setCardNumber(event.target.value.replace(/\D/g, '').slice(0, 16))}
        />

        <div className="student-payment-modal-row">
          <input
            placeholder="00/00/00"
            value={expiry}
            onChange={(event) => {
              const value = event.target.value.replace(/[^\d]/g, '').slice(0, 4);
              const formatted = value.length > 2 ? `${value.slice(0, 2)}/${value.slice(2)}` : value;
              setExpiry(formatted);
            }}
          />
          <input
            placeholder="CVV"
            value={cvv}
            onChange={(event) => setCvv(event.target.value.replace(/\D/g, '').slice(0, 3))}
          />
        </div>

        <label className="student-payment-modal-remember">
          <span>დამახსოვრება</span>
          <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
          <i />
        </label>

        <button
          type="button"
          className={`student-payment-modal-submit ${canSubmit ? '' : 'is-disabled'}`}
          disabled={!canSubmit}
          onClick={() => onSubmit({ cardNumber, brand: 'mc' })}
        >
          გადახდა
        </button>
      </section>
    </div>
  );
}

function DuePaymentModal({ amount, onClose, onConfirm, loading, error }) {
  const bankFee = Math.round(amount * 0.02 * 100) / 100;

  return (
    <div className="student-payment-modal-overlay">
      <section className="student-payment-problem" role="dialog" aria-modal="true" aria-labelledby="payment-problem-title">
        <button className="student-payment-modal-close" type="button" onClick={onClose} aria-label="დახურვა" disabled={loading}>
          x
        </button>

        <div className="student-payment-problem-illus">
          <img src={ASSETS.paymentDueIllustration} alt="" aria-hidden="true" />
        </div>

        <h2 id="payment-problem-title">
          გადახდის <span>დეტალები:</span>
        </h2>

        <div className="student-payment-breakdown">
          <div className="student-payment-breakdown-row">
            <span>პროდუქტი</span>
            <span>{amount.toFixed(2)} ₾</span>
          </div>
          <div className="student-payment-breakdown-row student-payment-breakdown-fee">
            <span>ბანკის სერვისის საკომისიო</span>
            <span>{bankFee.toFixed(2)} ₾</span>
          </div>
          <div className="student-payment-breakdown-divider" />
          <div className="student-payment-breakdown-row student-payment-breakdown-total">
            <span>ჯამში</span>
            <span>{amount.toFixed(2)} ₾</span>
          </div>
        </div>

        {error ? (
          <p className="student-payment-problem-error" style={{ color: '#e53e3e', fontSize: '0.9rem', marginTop: '0.5rem', textAlign: 'center' }}>
            {error}
          </p>
        ) : null}

        <button
          type="button"
          className="student-payment-problem-action"
          onClick={onConfirm}
          disabled={loading}
        >
          {loading ? 'იტვირთება...' : 'გადახდა'}
        </button>
      </section>
    </div>
  );
}

export default function PaymentClient({ teacherId, slots, classType, gear, city, date, bookings }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, userProfile } = useAuth();

  const [teacher, setTeacher] = useState(null);
  const [teacherLoading, setTeacherLoading] = useState(true);

  // Parse multi-day bookings map: { "2025-02-20": ["09:00-10:00", "11:00-12:00"], ... }
  const bookingsMap = useMemo(() => {
    if (bookings) {
      try { return JSON.parse(bookings); } catch { return {}; }
    }
    // Fallback for single-date (backward compatibility)
    const fallbackDate = date || searchParams.get('date') || '';
    const fallbackSlots = slots || '';
    if (fallbackDate && fallbackSlots) {
      return { [fallbackDate]: fallbackSlots.split(',').filter(Boolean) };
    }
    return {};
  }, [bookings, date, slots, searchParams]);

  // Total slot count across all days
  const count = useMemo(() => {
    return Object.values(bookingsMap).reduce((sum, ranges) => sum + ranges.length, 0);
  }, [bookingsMap]);

  // Price from API already includes the 5 GEL platform commission
  // parseFloat to guard against string concatenation if data arrives as strings
  const pricePerSlot = parseFloat(teacher?.price) || ((parseFloat(teacher?.cityPrice) || 40) + 5);
  const studentTotal = pricePerSlot * (count || 1);

  // Build "back to schedule" URL preserving all booking context
  const scheduleUrl = `/student/classes/schedule?teacherId=${encodeURIComponent(teacherId)}&classType=${encodeURIComponent(classType || 'city')}&gear=${encodeURIComponent(gear || 'manual')}&city=${encodeURIComponent(city || '')}`;

  const [cards, setCards] = useState(DEFAULT_CARDS);
  const [selectedCard, setSelectedCard] = useState(DEFAULT_CARDS[0].id);

  // Load saved cards from localStorage (shared with /student/payments page)
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.length > 0) {
          setCards(parsed);
          setSelectedCard(parsed[0].id);
        }
      }
    } catch {
      // keep defaults
    }
  }, []);
  const [addCardOpen, setAddCardOpen] = useState(false);
  const [dueModalOpen, setDueModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [paymentFailed, setPaymentFailed] = useState(false);
  const submittedRef = useRef(false); // Guards against double-submit across re-renders
  const idempotencyKeyRef = useRef(null); // Unique key per booking attempt

  const selected = useMemo(() => cards.find((card) => card.id === selectedCard), [cards, selectedCard]);

  // Fetch teacher data from API
  useEffect(() => {
    async function fetchTeacher() {
      try {
        const res = await fetch(`/api/teachers/${encodeURIComponent(teacherId)}`);
        const data = await res.json();
        if (data.success && data.teacher) {
          setTeacher(data.teacher);
        }
      } catch (error) {
        console.error('Error fetching teacher:', error);
      } finally {
        setTeacherLoading(false);
      }
    }
    if (teacherId) {
      fetchTeacher();
    } else {
      setTeacherLoading(false);
    }
  }, [teacherId]);

  // Extract time from slot ranges (e.g., "09:00-10:00" -> "09:00")
  const extractTimes = (slotRanges) => {
    return slotRanges.map((range) => range.split('-')[0]);
  };

  // Create all bookings via a single atomic API call.
  // All dates/times succeed together or fail together — no partial bookings.
  const createBookingAndPayment = async () => {
    if (!user) {
      router.push('/login?role=student');
      return { success: false, error: 'არ ხართ ავტორიზებული' };
    }

    if (!teacher) {
      return { success: false, error: 'ინსტრუქტორის მონაცემები ვერ ჩაიტვირთა' };
    }

    const dates = Object.keys(bookingsMap);
    if (dates.length === 0) {
      return { success: false, error: 'გთხოვთ აირჩიოთ მინიმუმ ერთი დრო' };
    }

    const resolvedTeacherId = teacher?.id || teacherId;

    // Generate idempotency key once per payment attempt (reuse on retry)
    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = generateIdempotencyKey(user.uid, resolvedTeacherId, bookingsMap);
    }

    // Build the multi-date bookings map: { "YYYY-MM-DD": ["HH:MM", ...], ... }
    const allBookings = {};
    for (const [bookingDate, slotRanges] of Object.entries(bookingsMap)) {
      const times = extractTimes(slotRanges);
      if (times.length > 0) {
        allBookings[bookingDate] = times;
      }
    }

    if (Object.keys(allBookings).length === 0) {
      return { success: false, error: 'გთხოვთ აირჩიოთ მინიმუმ ერთი დრო' };
    }

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idempotencyKey: idempotencyKeyRef.current,
          studentId: user.uid,
          studentName: userProfile?.name || user.displayName || 'Student',
          teacherId: resolvedTeacherId,
          teacherName: teacher?.name || '',
          bookings: allBookings,
          classType: classType || 'city',
          gear: gear || 'manual',
          city: city || teacher?.city || '',
          price: pricePerSlot,
          paymentMethod: selected?.brand || 'card',
          cardLastFour: selected?.label?.slice(-4) || '****',
        }),
      });

      const result = await res.json();

      if (!result.success) {
        return { ...result, error: result.error || 'დაჯავშნა ვერ მოხერხდა' };
      }

      return { success: true, bookingId: result.bookingId, bookingIds: result.bookingIds };
    } catch (error) {
      console.error('Error creating booking:', error);
      return { success: false, error: error.message || 'დაჯავშნა ვერ მოხერხდა' };
    }
  };

  const finalizePayment = async () => {
    if (!selected) return;
    if (loading || submittedRef.current) return; // Prevent double-clicks and re-submits

    submittedRef.current = true;
    setLoading(true);
    setBookingError('');
    setPaymentFailed(false);

    try {
      // Simulate payment failure for BOG card
      if (selected.id === 'bog-1245') {
        submittedRef.current = false;
        setPaymentFailed(true);
        setBookingError('გადახდა უარყოფილია. სცადეთ სხვა ბარათით.');
        setDueModalOpen(false);
        return;
      }

      const result = await createBookingAndPayment();
      const resolvedTeacherId = teacher?.id || teacherId;

      if (result.success) {
        idempotencyKeyRef.current = null; // Reset for future bookings
        router.push(
          `/student/classes/payment/success?amount=${studentTotal}&teacherId=${encodeURIComponent(resolvedTeacherId)}&bookingId=${result.bookingId}`
        );
      } else if (result.slotTaken) {
        // Slot was taken by another student — show inline error, allow retry with different slot
        submittedRef.current = false;
        idempotencyKeyRef.current = null; // Need fresh key for different slot selection
        setBookingError(result.error);
      } else {
        // Payment or booking failed — show inline error, allow retry
        submittedRef.current = false;
        idempotencyKeyRef.current = null;
        setPaymentFailed(true);
        setBookingError(result.error || 'გადახდა ვერ მოხერხდა. სცადეთ თავიდან.');
        setDueModalOpen(false);
      }
    } catch (error) {
      console.error('Payment error:', error);
      submittedRef.current = false;
      idempotencyKeyRef.current = null;
      setPaymentFailed(true);
      setBookingError('გადახდა ვერ მოხერხდა. სცადეთ თავიდან.');
      setDueModalOpen(false);
    } finally {
      setLoading(false);
    }
  };

  const backToSchedule = `/student/classes/schedule?teacherId=${encodeURIComponent(teacherId)}&classType=${encodeURIComponent(classType)}&gear=${encodeURIComponent(gear)}&city=${encodeURIComponent(city)}`;

  if (teacherLoading) {
    return (
      <main className="student-payment-page">
        <button className="back-button" type="button" onClick={() => router.push(backToSchedule)} aria-label="უკან">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <section className="student-payment-panel">
          <div style={{ textAlign: 'center', padding: '3rem' }}>იტვირთება...</div>
        </section>
      </main>
    );
  }

  if (!teacher) {
    return (
      <main className="student-payment-page">
        <button className="back-button" type="button" onClick={() => router.push(backToSchedule)} aria-label="უკან">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <section className="student-payment-panel">
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <p>ინსტრუქტორის მონაცემები ვერ ჩაიტვირთა</p>
            <a href="/student/classes/city">უკან დაბრუნება</a>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="student-payment-page">
      <button className="back-button" type="button" onClick={() => router.push(backToSchedule)} aria-label="უკან">
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path d="M19 12H5M12 19l-7-7 7-7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      <section className="student-payment-panel">
        <h1>გადახდის მეთოდები:</h1>

        {paymentFailed && (
          <div style={{
            background: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: '8px',
            padding: '16px',
            marginBottom: '16px',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>×</div>
            <p style={{ color: '#dc2626', fontWeight: 600, margin: '0 0 4px' }}>
              გადახდა წარუმატებლად დასრულდა!
            </p>
            <p style={{ color: '#7f1d1d', fontSize: '14px', margin: '0 0 12px' }}>
              {bookingError}
            </p>
            <p style={{ color: '#666', fontSize: '13px', margin: 0 }}>
              აირჩიეთ სხვა ბარათი და სცადეთ თავიდან
            </p>
          </div>
        )}

        <div className="student-payment-cards">
          {cards.map((card) => (
            <button
              key={card.id}
              type="button"
              className={`student-payment-card ${selectedCard === card.id ? 'is-selected' : ''}`}
              onClick={() => setSelectedCard(card.id)}
            >
              <span className="student-payment-card-left">
                {card.brand === 'visa' ? <VisaLogo /> : <MastercardLogo />}
                <span>{card.label}</span>
              </span>
              {selectedCard === card.id ? <span className="student-payment-check">check</span> : null}
            </button>
          ))}

          <button type="button" className="student-payment-card student-payment-card-add" onClick={() => setAddCardOpen(true)}>
            + დაამატე ახალი ბარათი
          </button>
        </div>

        <button
          type="button"
          className="student-payment-submit"
          disabled={loading}
          onClick={() => { setPaymentFailed(false); setBookingError(''); setDueModalOpen(true); }}
        >
          {loading ? 'მუშავდება...' : 'გადახდა'}
        </button>

        <a
          href={scheduleUrl}
          style={{
            display: 'block',
            textAlign: 'center',
            marginTop: '12px',
            color: '#666',
            fontSize: '14px',
            textDecoration: 'none',
          }}
        >
          ← განრიგზე დაბრუნება
        </a>
      </section>

      {addCardOpen ? (
        <AddCardModal
          onClose={() => setAddCardOpen(false)}
          onSubmit={({ cardNumber, brand }) => {
            const suffix = cardNumber.slice(-4) || '0000';
            const id = `custom-${Date.now()}`;
            const newCard = { id, label: `**** ${suffix}`, brand };
            setCards((prev) => {
              const updated = [...prev, newCard];
              try { localStorage.setItem(STORAGE_KEY, JSON.stringify(updated)); } catch {}
              return updated;
            });
            setSelectedCard(id);
            setAddCardOpen(false);
          }}
        />
      ) : null}

      {dueModalOpen ? (
        <DuePaymentModal
          amount={studentTotal}
          onClose={() => { setDueModalOpen(false); setBookingError(''); }}
          onConfirm={finalizePayment}
          loading={loading}
          error={bookingError}
        />
      ) : null}
    </main>
  );
}
