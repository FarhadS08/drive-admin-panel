'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { collection, addDoc, serverTimestamp, doc, runTransaction } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/lib/AuthContext';

const INITIAL_CARDS = [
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
        <p className="student-payment-problem-copy">
          გაკვეთილის თანხას ადევყევი ინსტრუქტორს პირადად!
          <br />
          ჩვენთან იხდი მხოლოდ დაჯავშნის საკომისიოს!
        </p>
        <p className="student-payment-problem-meta">გაკვეთილების რაოდენობა:</p>
        <p className="student-payment-problem-amount">
          ჯამში:
          <span>{amount} GEL</span>
        </p>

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

export default function PaymentClient({ teacherId, slots, classType, gear, city, date }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, userProfile } = useAuth();

  const [teacher, setTeacher] = useState(null);
  const [teacherLoading, setTeacherLoading] = useState(true);

  const normalizedSlots = (slots || '').split(',').filter(Boolean);
  const count = normalizedSlots.length;
  const commission = 5 * (count || 1); // Commission per slot

  const bookingDate = date || searchParams.get('date') || new Date().toISOString().split('T')[0];

  const [cards, setCards] = useState(INITIAL_CARDS);
  const [selectedCard, setSelectedCard] = useState(INITIAL_CARDS[0].id);
  const [addCardOpen, setAddCardOpen] = useState(false);
  const [dueModalOpen, setDueModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [bookingError, setBookingError] = useState('');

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

  // Create booking using a Firestore transaction to prevent double-booking
  const createBookingAndPayment = async () => {
    if (!user) {
      router.push('/login?role=student');
      return { success: false, error: 'არ ხართ ავტორიზებული' };
    }

    if (!teacher) {
      return { success: false, error: 'ინსტრუქტორის მონაცემები ვერ ჩაიტვირთა' };
    }

    const times = extractTimes(normalizedSlots);
    if (times.length === 0) {
      return { success: false, error: 'გთხოვთ აირჩიოთ მინიმუმ ერთი დრო' };
    }

    // Validate booking date is not in the past
    const today = new Date().toISOString().split('T')[0];
    if (bookingDate < today) {
      return { success: false, error: 'გასულ თარიღზე ვერ დაჯავშნით' };
    }

    // Use the teacher's Auth UID to ensure bookings match the teacher's login
    const resolvedTeacherId = teacher?.uid || teacherId;
    const teacherName = teacher?.name || '';
    const teacherPrice = teacher?.cityPrice || teacher?.price || 40;
    const teacherCity = city || teacher?.city || '';
    const slotCount = times.length;
    const totalPrice = teacherPrice * slotCount;

    try {
      // Use a Firestore transaction to atomically check slot availability and create booking
      const bookingRef = doc(collection(db, 'bookings'));

      await runTransaction(db, async (transaction) => {
        // Step 1: Read all slot documents to check availability
        const slotRefs = [];
        for (const time of times) {
          const slotId = `${resolvedTeacherId}_${bookingDate}_${time}`;
          const slotRef = doc(db, 'slots', slotId);
          const slotSnap = await transaction.get(slotRef);

          if (slotSnap.exists() && slotSnap.data().status === 'booked') {
            const err = new Error(`დრო ${time} უკვე დაკავებულია`);
            err.code = 'SLOT_TAKEN';
            throw err;
          }
          slotRefs.push({ ref: slotRef, time });
        }

        // Step 2: All slots are available — create booking document
        const bookingData = {
          studentId: user.uid,
          studentName: userProfile?.name || user.displayName || 'Student',
          teacherId: resolvedTeacherId,
          teacherName: teacherName,
          date: bookingDate,
          times: times,
          classType: classType || 'city',
          gear: gear || 'manual',
          city: teacherCity,
          price: teacherPrice,
          totalPrice: totalPrice,
          status: 'confirmed',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };

        transaction.set(bookingRef, bookingData);

        // Step 3: Mark each slot as booked
        for (const { ref, time } of slotRefs) {
          transaction.set(ref, {
            teacherId: resolvedTeacherId,
            date: bookingDate,
            time: time,
            status: 'booked',
            bookingId: bookingRef.id,
            studentId: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      });

      // Transaction succeeded — booking and slots are atomically committed.
      // Create payment record (awaited to ensure consistency)
      try {
        await addDoc(collection(db, 'payments'), {
          studentId: user.uid,
          teacherId: resolvedTeacherId,
          bookingId: bookingRef.id,
          amount: commission,
          commission: commission,
          teacherAmount: totalPrice - commission,
          method: selected?.brand || 'card',
          cardLastFour: selected?.label?.slice(-4) || '****',
          status: 'completed',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.error('Payment record error (booking still valid):', err);
      }

      // Create notification for teacher (non-blocking)
      addDoc(collection(db, 'notifications'), {
        userId: resolvedTeacherId,
        type: 'booking_new',
        title: 'ახალი დაჯავშნა',
        message: `${userProfile?.name || 'Student'} - ${bookingDate}, ${times.join(', ')}`,
        data: { bookingId: bookingRef.id },
        read: false,
        createdAt: serverTimestamp(),
      }).catch((err) => console.error('Teacher notification error:', err));

      // Create notification for student (non-blocking)
      addDoc(collection(db, 'notifications'), {
        userId: user.uid,
        type: 'booking_confirmed',
        title: 'დაჯავშნა დადასტურებულია',
        message: `${teacherName} - ${bookingDate}, ${times.join(', ')}`,
        data: { bookingId: bookingRef.id },
        read: false,
        createdAt: serverTimestamp(),
      }).catch((err) => console.error('Student notification error:', err));

      // Send confirmation email (non-blocking)
      if (user.email || userProfile?.email) {
        fetch('/api/notifications/email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'booking_confirmation',
            to: user.email || userProfile?.email,
            data: {
              studentName: userProfile?.name || user.displayName || 'მოსწავლე',
              teacherName: teacherName,
              date: bookingDate,
              times: times,
              city: teacherCity,
              classType: classType || 'city',
              totalPrice: totalPrice,
            },
          }),
        }).catch((err) => console.error('Email error:', err));
      }

      return { success: true, bookingId: bookingRef.id };
    } catch (error) {
      console.error('Error creating booking:', error);

      if (error.code === 'SLOT_TAKEN') {
        return { success: false, error: error.message, slotTaken: true };
      }

      return { success: false, error: error.message || 'დაჯავშნა ვერ მოხერხდა' };
    }
  };

  const finalizePayment = async () => {
    if (!selected) return;
    if (loading) return; // Prevent double-clicks

    setLoading(true);
    setBookingError('');

    try {
      // Simulate payment failure for BOG card
      if (selected.id === 'bog-1245') {
        router.push(`/student/classes/payment/fail?amount=${commission}`);
        return;
      }

      const result = await createBookingAndPayment();
      const resolvedTeacherId = teacher?.uid || teacherId;

      if (result.success) {
        router.push(
          `/student/classes/payment/success?amount=${commission}&teacherId=${encodeURIComponent(resolvedTeacherId)}&bookingId=${result.bookingId}`
        );
      } else if (result.slotTaken) {
        // Slot was taken by another student — show inline error, don't navigate away
        setBookingError(result.error);
      } else {
        router.push(`/student/classes/payment/fail?amount=${commission}&error=${encodeURIComponent(result.error || '')}`);
      }
    } catch (error) {
      console.error('Payment error:', error);
      router.push(`/student/classes/payment/fail?amount=${commission}`);
    } finally {
      setLoading(false);
    }
  };

  if (teacherLoading) {
    return (
      <main className="student-payment-page">
        <section className="student-payment-panel">
          <div style={{ textAlign: 'center', padding: '3rem' }}>იტვირთება...</div>
        </section>
      </main>
    );
  }

  if (!teacher) {
    return (
      <main className="student-payment-page">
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
      <section className="student-payment-panel">
        <h1>გადახდის მეთოდები:</h1>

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
          onClick={() => setDueModalOpen(true)}
        >
          {loading ? 'მუშავდება...' : 'გადახდა'}
        </button>
      </section>

      {addCardOpen ? (
        <AddCardModal
          onClose={() => setAddCardOpen(false)}
          onSubmit={({ cardNumber, brand }) => {
            const suffix = cardNumber.slice(-4) || '0000';
            const id = `custom-${Date.now()}`;
            setCards((prev) => [...prev, { id, label: `TBC **** ${suffix}`, brand }]);
            setSelectedCard(id);
            setAddCardOpen(false);
          }}
        />
      ) : null}

      {dueModalOpen ? (
        <DuePaymentModal
          amount={commission}
          onClose={() => { setDueModalOpen(false); setBookingError(''); }}
          onConfirm={finalizePayment}
          loading={loading}
          error={bookingError}
        />
      ) : null}
    </main>
  );
}
