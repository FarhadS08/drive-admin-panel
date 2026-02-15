"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getTeacherById } from "../data";
import { useAuth } from "@/contexts/AuthContext";
import { createBooking } from "@/services/bookingService";

const INITIAL_CARDS = [
  { id: "tbc-7064", label: "TBC **** 7064", brand: "mc" },
  { id: "tbc-4412", label: "TBC **** 4412", brand: "mc" },
  { id: "bog-1245", label: "BOG **** 1245", brand: "visa" }
];

const ASSETS = {
  paymentDueIllustration: "/Terminal makes card payment.png"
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
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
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
          ×
        </button>

        <h2 id="add-card-title">
          დაამატე შენი <span>ბარათის მონაცემები!</span>
        </h2>

        <input placeholder="სახელი" value={firstName} onChange={(event) => setFirstName(event.target.value)} />
        <input placeholder="გვარი" value={lastName} onChange={(event) => setLastName(event.target.value)} />
        <input
          placeholder="ბარათის ნომერი"
          value={cardNumber}
          onChange={(event) => setCardNumber(event.target.value.replace(/\D/g, "").slice(0, 16))}
        />

        <div className="student-payment-modal-row">
          <input
            placeholder="00/00/00"
            value={expiry}
            onChange={(event) => {
              const value = event.target.value.replace(/[^\d]/g, "").slice(0, 4);
              const formatted = value.length > 2 ? `${value.slice(0, 2)}/${value.slice(2)}` : value;
              setExpiry(formatted);
            }}
          />
          <input
            placeholder="CVV"
            value={cvv}
            onChange={(event) => setCvv(event.target.value.replace(/\D/g, "").slice(0, 3))}
          />
        </div>

        <label className="student-payment-modal-remember">
          <span>დამახსოვრება</span>
          <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
          <i />
        </label>

        <button
          type="button"
          className={`student-payment-modal-submit ${canSubmit ? "" : "is-disabled"}`}
          disabled={!canSubmit}
          onClick={() => onSubmit({ cardNumber, brand: "mc" })}
        >
          გადახდა
        </button>
      </section>
    </div>
  );
}

function DuePaymentModal({ amount, onClose, onConfirm }) {
  return (
    <div className="student-payment-modal-overlay">
      <section className="student-payment-problem" role="dialog" aria-modal="true" aria-labelledby="payment-problem-title">
        <button className="student-payment-modal-close" type="button" onClick={onClose} aria-label="დახურვა">
          ×
        </button>

        <div className="student-payment-problem-illus">
          <img src={ASSETS.paymentDueIllustration} alt="" aria-hidden="true" />
        </div>

        <h2 id="payment-problem-title">
          გადახდის <span>პრობლემები:</span>
        </h2>
        <p className="student-payment-problem-copy">
          გაკვეთილის თანხას ადევყევი ინსტრუქტორს პირადად!
          <br />
          ჩვენთან იხდი მხოლოდ დაჯავშნის საკომისიოს!
        </p>
        <p className="student-payment-problem-meta">გაკვეთილების რაოდენობა:</p>
        <p className="student-payment-problem-amount">
          ჯამში:
          <span>{amount} ₾</span>
        </p>

        <button type="button" className="student-payment-problem-action" onClick={onConfirm}>
          გადახდა
        </button>
      </section>
    </div>
  );
}

export default function PaymentClient({ teacherId, slots, day, classType, gear, city }) {
  const router = useRouter();
  const { user, userData } = useAuth();
  const teacher = getTeacherById(teacherId);
  const normalizedSlots = (slots || "").split(",").filter(Boolean);
  const count = normalizedSlots.length || 1;
  const amount = 5 * count;

  const [cards, setCards] = useState(INITIAL_CARDS);
  const [selectedCard, setSelectedCard] = useState(INITIAL_CARDS[0].id);
  const [addCardOpen, setAddCardOpen] = useState(false);
  const [dueModalOpen, setDueModalOpen] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);

  const selected = useMemo(() => cards.find((card) => card.id === selectedCard), [cards, selectedCard]);

  const finalizePayment = async () => {
    if (!selected || processing) return;
    setDueModalOpen(false);
    setError(null);

    if (selected.id === "bog-1245") {
      router.push(`/student/classes/payment/fail?amount=${amount}`);
      return;
    }

    setProcessing(true);
    try {
      // Build the date string from the selected day
      const now = new Date();
      const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

      const studentName = userData
        ? `${userData.firstname || ""} ${userData.lastname || ""}`.trim()
        : "";

      await createBooking({
        teacherId: teacher.id,
        studentId: user?.uid || "",
        studentName,
        date,
        slots: normalizedSlots,
        classType,
        gear,
        city: city || teacher.city,
        price: amount,
      });

      router.push(
        `/student/classes/payment/success?amount=${amount}&teacherId=${encodeURIComponent(teacher.id)}`
      );
    } catch (err) {
      console.error("Booking creation failed:", err);
      setError("დაჯავშნა ვერ მოხერხდა. სცადეთ თავიდან.");
      setProcessing(false);
    }
  };

  return (
    <main className="student-payment-page">
      <section className="student-payment-panel">
        <h1>გადახდის მეთოდები:</h1>

        <div className="student-payment-cards">
          {cards.map((card) => (
            <button
              key={card.id}
              type="button"
              className={`student-payment-card ${selectedCard === card.id ? "is-selected" : ""}`}
              onClick={() => setSelectedCard(card.id)}
            >
              <span className="student-payment-card-left">
                {card.brand === "visa" ? <VisaLogo /> : <MastercardLogo />}
                <span>{card.label}</span>
              </span>
              {selectedCard === card.id ? <span className="student-payment-check">✓</span> : null}
            </button>
          ))}

          <button type="button" className="student-payment-card student-payment-card-add" onClick={() => setAddCardOpen(true)}>
            + დაამატე ახალი ბარათი
          </button>
        </div>

        {error && (
          <div style={{ color: "#ff4444", textAlign: "center", marginBottom: "10px" }}>
            {error}
          </div>
        )}

        <button
          type="button"
          className="student-payment-submit"
          disabled={processing}
          onClick={() => setDueModalOpen(true)}
        >
          {processing ? "მუშავდება..." : "გადახდა"}
        </button>
      </section>

      {addCardOpen ? (
        <AddCardModal
          onClose={() => setAddCardOpen(false)}
          onSubmit={({ cardNumber, brand }) => {
            const suffix = cardNumber.slice(-4) || "0000";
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
        />
      ) : null}
    </main>
  );
}
