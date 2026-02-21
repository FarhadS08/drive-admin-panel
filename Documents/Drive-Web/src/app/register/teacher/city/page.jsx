"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const CITIES = [
  "თბილისი",
  "რუსთავი",
  "თელავი",
  "გორი",
  "ახალციხე",
  "ფოთი",
  "ბათუმი"
];

const CITY_CODES = {
  "თბილისი": "482916",
  "რუსთავი": "731054",
  "თელავი": "269483",
  "გორი": "905237",
  "ახალციხე": "614728",
  "ფოთი": "358194",
  "ბათუმი": "847362",
};

const SOFT_BYPASS_ENABLED = process.env.NEXT_PUBLIC_SOFT_BYPASS === "true";

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M6 6L18 18M18 6L6 18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function WarningIcon() {
  return (
    <svg viewBox="0 0 120 108" aria-hidden="true">
      <defs>
        <linearGradient id="warning-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#73c4f4" />
          <stop offset="100%" stopColor="#1d6eea" />
        </linearGradient>
      </defs>
      <path d="M60 4c6.5 0 12.5 3.4 15.9 9l39.7 66.6c7.1 11.9-1.5 26.9-15.3 26.9H20c-13.8 0-22.4-15-15.3-26.9L44.4 13c3.4-5.6 9.4-9 15.9-9z" fill="url(#warning-grad)" />
      <rect x="52.3" y="27.5" width="15.4" height="44.7" rx="7.7" fill="#ffffff" />
      <circle cx="60" cy="84.8" r="8.5" fill="#ffffff" />
    </svg>
  );
}

function CityCodeModal({ city, digits, setDigits, onClose, onConfirm, error }) {
  const inputsRef = useRef([]);
  const cityLabel = city ? `${city}ის` : "ქალაქის";

  const updateDigit = (index, rawValue) => {
    const value = rawValue.replace(/\D/g, "").slice(-1);
    setDigits((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
    if (value && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (event, index) => {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      inputsRef.current[index - 1]?.focus();
    }
    if (event.key === "ArrowRight" && index < 5) {
      event.preventDefault();
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (event) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    setDigits((prev) => {
      const next = [...prev];
      for (let i = 0; i < 6; i += 1) {
        next[i] = pasted[i] ?? "";
      }
      return next;
    });
    const targetIndex = Math.min(pasted.length, 6) - 1;
    if (targetIndex >= 0) {
      inputsRef.current[targetIndex]?.focus();
    }
  };

  const isComplete = digits.every(Boolean);

  return (
    <div className="city-modal-overlay" role="presentation">
      <section className="city-code-modal">
        <button className="city-modal-close" type="button" onClick={onClose} aria-label="დახურვა">
          <CloseIcon />
        </button>

        <div className="city-code-icon">
          <WarningIcon />
        </div>

        <h2 className="city-code-title">
          <span>შეიყვანეთ </span>
          <span className="title-accent">{cityLabel} კოდი</span>
        </h2>

        <div className="city-code-grid" onPaste={handlePaste}>
          {digits.slice(0, 3).map((digit, index) => (
            <input
              key={`digit-a-${index}`}
              ref={(el) => {
                inputsRef.current[index] = el;
              }}
              className="city-code-input"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(event) => updateDigit(index, event.target.value)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              aria-label={`Digit ${index + 1}`}
            />
          ))}
          <span className="city-code-separator" aria-hidden="true">-</span>
          {digits.slice(3).map((digit, offset) => {
            const index = offset + 3;
            return (
              <input
                key={`digit-b-${offset}`}
                ref={(el) => {
                  inputsRef.current[index] = el;
                }}
                className="city-code-input"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(event) => updateDigit(index, event.target.value)}
                onKeyDown={(event) => handleKeyDown(event, index)}
                aria-label={`Digit ${index + 1}`}
              />
            );
          })}
        </div>

        {error ? (
          <p className="city-code-error">{error}</p>
        ) : null}

        <button
          className={`primary-button city-code-confirm ${isComplete ? "" : "is-disabled"}`}
          type="button"
          disabled={!isComplete}
          onClick={onConfirm}
        >
          <span className="button-text">დადასტურება</span>
        </button>
      </section>
    </div>
  );
}

function CityListModal({ onClose, onSelect }) {
  return (
    <div className="city-modal-overlay" role="presentation">
      <section className="city-list-modal">
        <button className="city-modal-close" type="button" onClick={onClose} aria-label="დახურვა">
          <CloseIcon />
        </button>

        <div className="city-list-scroll">
          {CITIES.map((city) => (
            <button key={city} className="city-list-item" type="button" onClick={() => onSelect(city)}>
              {city}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function TeacherCityStep() {
  const [city, setCity] = useState("");
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [codeModalOpen, setCodeModalOpen] = useState(false);
  const [codeError, setCodeError] = useState("");
  const router = useRouter();

  const cityCode = useMemo(() => {
    const [a, b, c, d, e, f] = digits;
    return `${a}${b}${c}-${d}${e}${f}`;
  }, [digits]);

  const hasCode = digits.every(Boolean);
  const canProceed = Boolean(city) && hasCode;

  return (
    <main className="city-step-page">
      <div className="auth-header">
        <button className="back-button" type="button" onClick={() => router.push('/register/teacher')} aria-label="უკან">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <img className="logo" src="/logo.png" alt="Drive" />
        <div className="auth-header-spacer" />
      </div>

      <section className="city-step-panel">
        <div className="city-step-fields">
          <button className="city-step-field" type="button" onClick={() => setCityModalOpen(true)}>
            {city || "ქალაქი"}
          </button>

          <button
            className={`city-step-field ${city ? "" : "is-disabled"}`}
            type="button"
            disabled={!city}
            onClick={() => setCodeModalOpen(true)}
          >
            {hasCode ? cityCode : "ქალაქის ნომერი"}
          </button>
        </div>

        <button
          className={`city-step-submit ${canProceed ? "" : "is-disabled"}`}
          type="button"
          disabled={!canProceed}
          onClick={() => {
            // Persist city to sessionStorage so contract page can read it
            const storedData = sessionStorage.getItem('teacherRegistrationData');
            if (storedData) {
              const data = JSON.parse(storedData);
              data.city = city;
              data.cityCode = cityCode;
              sessionStorage.setItem('teacherRegistrationData', JSON.stringify(data));
            }
            router.push(
              `/register/teacher/documents?city=${encodeURIComponent(city)}&cityNumber=${encodeURIComponent(cityCode)}`
            );
          }}
        >
          <span>არჩევა</span>
          <span className="city-step-submit-arrow" aria-hidden="true">→</span>
        </button>

        {SOFT_BYPASS_ENABLED ? (
          <button
            className="flow-bypass"
            type="button"
            onClick={() => router.push("/register/teacher/contract?bypass=1")}
          >
            გამოტოვება (დევ რეჟიმი)
          </button>
        ) : null}
      </section>

      {cityModalOpen ? (
        <CityListModal
          onClose={() => setCityModalOpen(false)}
          onSelect={(selectedCity) => {
            setCity(selectedCity);
            setDigits(["", "", "", "", "", ""]);
            setCityModalOpen(false);
            setCodeModalOpen(true);
          }}
        />
      ) : null}

      {codeModalOpen ? (
        <CityCodeModal
          city={city}
          digits={digits}
          setDigits={setDigits}
          error={codeError}
          onClose={() => { setCodeModalOpen(false); setCodeError(""); }}
          onConfirm={() => {
            const entered = digits.join("");
            const expected = CITY_CODES[city];
            if (entered === expected) {
              setCodeError("");
              setCodeModalOpen(false);
            } else {
              setCodeError("კოდი არასწორია, სცადეთ თავიდან");
            }
          }}
        />
      ) : null}
    </main>
  );
}
