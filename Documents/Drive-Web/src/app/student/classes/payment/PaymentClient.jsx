'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { collection, addDoc, serverTimestamp, doc, writeBatch } from 'firebase/firestore';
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

function DuePaymentModal({ amount, onClose, onConfirm, loading }) {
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

  // Fetch teacher from API (same pattern as schedule and detail pages)
  useEffect(() => {
    async function fetchTeacher() {
      if (!teacherId) {
        setTeacherLoading(false);
        return;
      }
      try {
        const response = await fetch(`/api/teachers/${encodeURIComponent(teacherId)}`);
        const result = await response.json();
        if (result.success && result.teacher) {
          setTeacher(result.teacher);
        }
      } catch (error) {
        console.error('Error fetching teacher:', error);
      } finally {
        setTeacherLoading(false);
      }
    }
    fetchTeacher();
  }, [teacherId]);

  const normalizedSlots = (slots || '').split(',').filter(Boolean);
  const count = normalizedSlots.length || 1;
  const amount = 5 * count; // Commission per slot

  const bookingDate = date || searchParams.get('date') || new Date().toISOString().split('T')[0];

  const [cards, setCards] = useState(INITIAL_CARDS);
  const [selectedCard, setSelectedCard] = useState(INITIAL_CARDS[0].id);
  const [addCardOpen, setAddCardOpen] = useState(false);
  const [dueModalOpen, setDueModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const selected = useMemo(() => cards.find((card) => card.id === selectedCard), [cards, selectedCard]);

  // Extract time from slot ranges (e.g., "09:00-10:00" -> "09:00")
  const extractTimes = (slotRanges) => {
    return slotRanges.map((range) => range.split('-')[0]);
  };

  const createBookingAndPayment = async () => {
    if (!user) {
      router.push('/login?role=student');
      return { success: false };
    }

    if (!teacher) {
      return { success: false, error: 'Teacher data not loaded' };
    }

    const times = extractTimes(normalizedSlots);
    const batch = writeBatch(db);
    const teacherPrice = teacher.price || teacher.cityPrice || 40;

    try {
      // Create booking
      const bookingRef = doc(collection(db, 'bookings'));
      const bookingData = {
        studentId: user.uid,
        studentName: userProfile?.name || user.displayName || 'Student',
        teacherId: teacherId,
        teacherName: teacher.name || 'ინსტრუქტორი',
        date: bookingDate,
        times: times,
        classType: classType || 'city',
        gear: gear || 'manual',
        city: city || teacher.city || '',
        price: teacherPrice,
        totalPrice: teacherPrice * count,
        status: 'confirmed',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      batch.set(bookingRef, bookingData);

      // Create slot documents for each booked time.
      // Uses batch.set() because slot documents don't exist yet — we are
      // creating them, not updating existing ones. batch.update() would
      // throw a "not-found" error here.
      for (const time of times) {
        const slotId = `${teacherId}_${bookingDate}_${time}`;
        const slotRef = doc(db, 'slots', slotId);
        batch.set(slotRef, {
          teacherId: teacherId,
          date: bookingDate,
          time: time,
          status: 'booked',
          bookingId: bookingRef.id,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      await batch.commit();

      // Create payment record
      await addDoc(collection(db, 'payments'), {
        studentId: user.uid,
        teacherId: teacherId,
        bookingId: bookingRef.id,
        amount: amount,
        commission: amount * 0.1, // 10% commission
        teacherAmount: amount * 0.9,
        method: selected?.brand || 'card',
        cardLastFour: selected?.label?.slice(-4) || '****',
        status: 'completed',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // Create notification for teacher
      await addDoc(collection(db, 'notifications'), {
        userId: teacherId,
        type: 'booking_new',
        title: 'ახალი დაჯავშნა',
        message: `${userProfile?.name || 'Student'} - ${bookingDate}, ${times.join(', ')}`,
        data: { bookingId: bookingRef.id },
        read: false,
        createdAt: serverTimestamp(),
      });

      // Send confirmation email to student
      if (user.email || userProfile?.email) {
        try {
          await fetch('/api/notifications/email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'booking_confirmation',
              to: user.email || userProfile?.email,
              data: {
                studentName: userProfile?.name || user.displayName || 'მოსწავლე',
                teacherName: teacher.name || 'ინსტრუქტორი',
                date: bookingDate,
                times: times,
                city: city || teacher.city || '',
                classType: classType || 'city',
                totalPrice: teacherPrice * count,
              },
            }),
          });
        } catch (emailError) {
          console.error('Failed to send confirmation email:', emailError);
          // Don't fail the booking if email fails
        }
      }

      return { success: true, bookingId: bookingRef.id };
    } catch (error) {
      console.error('Error creating booking:', error);
      return { success: false, error };
    }
  };

  const finalizePayment = async () => {
    if (!selected) return;

    setLoading(true);

    try {
      // Simulate payment failure for BOG card
      if (selected.id === 'bog-1245') {
        router.push(`/student/classes/payment/fail?amount=${amount}`);
        return;
      }

      const result = await createBookingAndPayment();

      if (result.success) {
        router.push(
          `/student/classes/payment/success?amount=${amount}&teacherId=${encodeURIComponent(teacherId)}&bookingId=${result.bookingId}`
        );
      } else {
        router.push(`/student/classes/payment/fail?amount=${amount}`);
      }
    } catch (error) {
      console.error('Payment error:', error);
      router.push(`/student/classes/payment/fail?amount=${amount}`);
    } finally {
      setLoading(false);
      setDueModalOpen(false);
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
          amount={amount}
          onClose={() => setDueModalOpen(false)}
          onConfirm={finalizePayment}
          loading={loading}
        />
      ) : null}
    </main>
  );
}
