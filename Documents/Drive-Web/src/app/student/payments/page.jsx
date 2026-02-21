'use client';

import { useState, useEffect } from 'react';
import StudentDashboardHeader from '../components/StudentDashboardHeader';

const STORAGE_KEY = 'student_saved_cards';

const DEFAULT_CARDS = [
  { id: 'tbc-7064', label: 'TBC **** 7064', brand: 'mc' },
  { id: 'tbc-4412', label: 'TBC **** 4412', brand: 'mc' },
  { id: 'bog-1245', label: 'BOG **** 1245', brand: 'visa' },
];

function MastercardIcon() {
  return (
    <span className="sp-card-brand sp-card-brand-mc" aria-hidden="true">
      <i />
      <i />
    </span>
  );
}

function VisaIcon() {
  return (
    <span className="sp-card-brand sp-card-brand-visa" aria-hidden="true">
      VISA
    </span>
  );
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4h6v2" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function AddCardForm({ onAdd, onCancel }) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  const canSubmit =
    firstName.trim().length > 1 &&
    lastName.trim().length > 1 &&
    cardNumber.length >= 12 &&
    expiry.length === 5 &&
    cvv.length === 3;

  const handleSubmit = () => {
    if (!canSubmit) return;
    const suffix = cardNumber.slice(-4);
    const id = `card-${Date.now()}`;
    onAdd({ id, label: `**** ${suffix}`, brand: 'mc' });
  };

  return (
    <div className="sp-add-form">
      <h3 className="sp-add-form-title">ბარათის დამატება</h3>
      <div className="sp-add-form-row">
        <input
          className="sp-add-form-input"
          placeholder="სახელი"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
        />
        <input
          className="sp-add-form-input"
          placeholder="გვარი"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
        />
      </div>
      <input
        className="sp-add-form-input"
        placeholder="ბარათის ნომერი"
        value={cardNumber}
        onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').slice(0, 16))}
      />
      <div className="sp-add-form-row">
        <input
          className="sp-add-form-input"
          placeholder="ვადა (MM/YY)"
          value={expiry}
          onChange={(e) => {
            const v = e.target.value.replace(/[^\d]/g, '').slice(0, 4);
            setExpiry(v.length > 2 ? `${v.slice(0, 2)}/${v.slice(2)}` : v);
          }}
        />
        <input
          className="sp-add-form-input"
          placeholder="CVV"
          value={cvv}
          onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
        />
      </div>
      <div className="sp-add-form-actions">
        <button type="button" className="sp-btn sp-btn-ghost" onClick={onCancel}>
          გაუქმება
        </button>
        <button
          type="button"
          className={`sp-btn sp-btn-primary ${canSubmit ? '' : 'is-disabled'}`}
          disabled={!canSubmit}
          onClick={handleSubmit}
        >
          დამატება
        </button>
      </div>
    </div>
  );
}

export default function StudentPaymentsPage() {
  const [cards, setCards] = useState(null);
  const [addOpen, setAddOpen] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      setCards(stored ? JSON.parse(stored) : DEFAULT_CARDS);
    } catch {
      setCards(DEFAULT_CARDS);
    }
  }, []);

  // Persist to localStorage whenever cards change
  useEffect(() => {
    if (cards !== null) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
    }
  }, [cards]);

  const handleAdd = (card) => {
    setCards((prev) => [...prev, card]);
    setAddOpen(false);
  };

  const handleRemove = (id) => {
    setCards((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <main className="student-home-page student-payments-page">
      <StudentDashboardHeader activePage="payments" />

      <section className="sp-content">
        <h1 className="sp-title">გადახდის მეთოდები</h1>
        <p className="sp-subtitle">შენახული ბარათები გამოიყენება გაკვეთილის დაჯავშნისას</p>

        {cards === null ? (
          <div className="sp-loading">იტვირთება...</div>
        ) : (
          <>
            <div className="sp-card-list">
              {cards.length === 0 && (
                <p className="sp-empty">შენახული ბარათი არ გაქვს</p>
              )}
              {cards.map((card) => (
                <div key={card.id} className="sp-card-row">
                  <div className="sp-card-info">
                    {card.brand === 'visa' ? <VisaIcon /> : <MastercardIcon />}
                    <span className="sp-card-label">{card.label}</span>
                  </div>
                  <button
                    type="button"
                    className="sp-card-remove"
                    onClick={() => handleRemove(card.id)}
                    aria-label={`${card.label} წაშლა`}
                  >
                    <TrashIcon />
                  </button>
                </div>
              ))}
            </div>

            {addOpen ? (
              <AddCardForm onAdd={handleAdd} onCancel={() => setAddOpen(false)} />
            ) : (
              <button type="button" className="sp-add-btn" onClick={() => setAddOpen(true)}>
                <PlusIcon />
                ახალი ბარათის დამატება
              </button>
            )}
          </>
        )}
      </section>
    </main>
  );
}
