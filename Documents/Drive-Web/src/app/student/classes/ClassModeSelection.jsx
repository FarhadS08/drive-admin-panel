"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const CITY_OPTIONS = [
  "თბილისი",
  "რუსთავი",
  "გორი",
  "ქუთაისი",
  "ბათუმი",
  "ფოთი",
  "ზუგდიდი"
];

function ManualIcon() {
  return (
    <svg viewBox="0 0 140 140" aria-hidden="true">
      <circle cx="35" cy="25" r="10" fill="#2528bf" />
      <circle cx="70" cy="25" r="10" fill="#2528bf" />
      <circle cx="105" cy="25" r="10" fill="#2528bf" />
      <circle cx="35" cy="85" r="10" fill="#2528bf" />
      <circle cx="70" cy="85" r="10" fill="#2528bf" />
      <path d="M35 35v40M70 35v40M105 35v40M35 55h70M35 75h70" stroke="#2528bf" strokeWidth="4.5" />
      <text x="96" y="93" fill="#dd2323" fontSize="20" fontWeight="700" fontFamily="Poppins, sans-serif">
        R
      </text>
    </svg>
  );
}

function AutomaticIcon() {
  return (
    <svg viewBox="0 0 140 140" aria-hidden="true">
      <rect x="50" y="10" width="40" height="120" rx="6" fill="#2528bf" />
      <rect x="63" y="20" width="7" height="100" rx="3.5" fill="#ffffff" />
      <rect x="58" y="70" width="22" height="16" rx="4" fill="#2a9df8" />
      <path d="M70 38h10M70 58h10M70 78h10M70 98h10" stroke="#ffffff" strokeWidth="2" />
      <text x="75" y="34" fill="#ffffff" fontSize="12" fontWeight="700" fontFamily="Poppins, sans-serif">
        P
      </text>
      <text x="75" y="54" fill="#ffffff" fontSize="12" fontWeight="700" fontFamily="Poppins, sans-serif">
        R
      </text>
      <text x="75" y="74" fill="#ffffff" fontSize="12" fontWeight="700" fontFamily="Poppins, sans-serif">
        N
      </text>
      <text x="75" y="94" fill="#ff4a4a" fontSize="12" fontWeight="700" fontFamily="Poppins, sans-serif">
        D
      </text>
    </svg>
  );
}

export default function ClassModeSelection({ typeLabel, classType }) {
  const router = useRouter();
  const [mode, setMode] = useState("manual");
  const [location, setLocation] = useState("all"); // Default to all cities

  const handleProceed = () => {
    const params = new URLSearchParams();
    params.set('classType', classType);
    params.set('gear', mode);
    if (location && location !== 'all') {
      params.set('city', location);
    }
    router.push(`/student/classes/teachers?${params.toString()}`);
  };

  return (
    <main className="student-class-mode-page">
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

      <section className="student-class-mode-panel">
        <h1 className="student-class-mode-title">
          <span>{typeLabel}</span> პრაქტიკული გაკვეთილები
        </h1>

        <p className="student-class-mode-subtitle">
          აირჩიე გადაცემათა <span>კოლოფის ტიპი</span>
        </p>

        <div className="student-class-mode-grid" role="radiogroup" aria-label="გადაცემათა კოლოფი">
          <button
            type="button"
            className={`student-class-mode-card ${mode === "manual" ? "is-selected" : ""}`}
            onClick={() => setMode("manual")}
            aria-checked={mode === "manual"}
            role="radio"
          >
            <span className="student-class-mode-icon">
              <ManualIcon />
            </span>
            <strong>მექანიკა</strong>
          </button>

          <button
            type="button"
            className={`student-class-mode-card ${mode === "automatic" ? "is-selected" : ""}`}
            onClick={() => setMode("automatic")}
            aria-checked={mode === "automatic"}
            role="radio"
          >
            <span className="student-class-mode-icon">
              <AutomaticIcon />
            </span>
            <strong>ავტომატიკა</strong>
          </button>
        </div>

        <p className="student-class-mode-location-label">
          მიუთითე <span>ქალაქი</span> ან <span>რაიონი</span>
        </p>

        <label className="student-class-mode-input-wrap" htmlFor="student-class-location">
          <select
            id="student-class-location"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            className="student-class-mode-select is-selected"
          >
            <option value="all">ყველა ქალაქი</option>
            {CITY_OPTIONS.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          className="student-class-mode-submit"
          onClick={handleProceed}
        >
          <span>დადასტურება</span>
          <span aria-hidden="true">→</span>
        </button>
      </section>
    </main>
  );
}
