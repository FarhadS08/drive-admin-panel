"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const DOCS = {
  idCard: {
    title: "მართვის მოწმობა",
    subtitle: "დაასკანერე მართვის მოწმობა",
    icon: "/registration/icon-id.svg",
    tone: "amber",
    accept: "image/*,.pdf"
  },
  manualPassport: {
    title: "ტექ პასპორტი",
    subtitle: "დაასკანერე ტექ პასპორტი",
    icon: "/registration/icon-car.svg",
    tone: "sand",
    accept: "image/*,.pdf"
  },
  manualPhotos: {
    title: "მანქანის ფოტოები",
    subtitle: "დაასკანერე მანქანის ფოტოები",
    icon: "/registration/icon-car.svg",
    tone: "blue",
    accept: "image/*"
  },
  automaticPassport: {
    title: "ტექ პასპორტი",
    subtitle: "დაასკანერე ტექ პასპორტი",
    icon: "/registration/icon-car.svg",
    tone: "sand",
    accept: "image/*,.pdf"
  },
  automaticPhotos: {
    title: "მანქანის ფოტოები",
    subtitle: "დაასკანერე მანქანის ფოტოები",
    icon: "/registration/icon-car.svg",
    tone: "blue",
    accept: "image/*"
  }
};

const MODE_OPTIONS = [
  { id: "manual", label: "მექანიკა" },
  { id: "automatic", label: "ავტომატიკა" },
  { id: "both", label: "ორივე" }
];

const REQUIRED_DOCS = {
  manual: ["idCard", "manualPassport", "manualPhotos"],
  automatic: ["idCard", "automaticPassport", "automaticPhotos"],
  both: ["idCard", "manualPassport", "manualPhotos", "automaticPassport", "automaticPhotos"]
};

const SOFT_BYPASS_ENABLED = process.env.NEXT_PUBLIC_SOFT_BYPASS === "true";

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.8 12.6 10.4 16l6.8-7.2" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3.6A8.4 8.4 0 1 1 12 20.4 8.4 8.4 0 0 1 12 3.6Z" fill="currentColor" />
      <rect x="11.2" y="7.5" width="1.6" height="6.8" rx="0.8" fill="#ffffff" />
      <circle cx="12" cy="16.6" r="1.05" fill="#ffffff" />
    </svg>
  );
}

function UploadStatus({ status }) {
  if (status === "ready") {
    return (
      <span className="teacher-doc-status is-success" aria-label="ატვირთულია">
        <CheckIcon />
      </span>
    );
  }

  if (status === "uploading") {
    return (
      <span className="teacher-doc-status is-loading" aria-label="იტვირთება">
        <span className="teacher-doc-spinner" aria-hidden="true" />
      </span>
    );
  }

  return (
    <span className="teacher-doc-status is-error" aria-label="სავალდებულო ველია">
      <AlertIcon />
    </span>
  );
}

function UploadCard({ docKey, isWide, state, onSelectFile }) {
  const inputRef = useRef(null);
  const doc = DOCS[docKey];

  return (
    <div className={`teacher-doc-card-wrap ${isWide ? "is-wide" : ""}`}>
      <button
        className={`teacher-doc-card tone-${doc.tone} ${isWide ? "is-wide" : ""}`}
        type="button"
        onClick={() => inputRef.current?.click()}
      >
        <span className="teacher-doc-card-icon">
          <img src={doc.icon} alt="" aria-hidden="true" />
        </span>
        <strong>{doc.title}</strong>
        <p>{doc.subtitle}</p>
        {state.fileName ? <span className="teacher-doc-file">{state.fileName}</span> : null}
      </button>

      <input
        ref={inputRef}
        className="teacher-doc-file-input"
        type="file"
        accept={doc.accept}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (!file) return;
          onSelectFile(docKey, file.name);
          event.target.value = "";
        }}
      />

      <UploadStatus status={state.status} />
    </div>
  );
}

function TeacherDocumentSection({ title, cards, compact, docsState, onSelectFile }) {
  return (
    <section className="teacher-doc-section">
      <h2 className="teacher-doc-heading">{title}</h2>

      {compact ? (
        <div className="teacher-doc-grid">
          {cards.map((docKey) => (
            <UploadCard key={docKey} docKey={docKey} state={docsState[docKey]} onSelectFile={onSelectFile} />
          ))}
        </div>
      ) : (
        <>
          <div className="teacher-doc-grid">
            {cards.slice(0, 2).map((docKey) => (
              <UploadCard key={docKey} docKey={docKey} state={docsState[docKey]} onSelectFile={onSelectFile} />
            ))}
          </div>

          <div className="teacher-doc-grid-wide">
            <UploadCard docKey={cards[2]} isWide state={docsState[cards[2]]} onSelectFile={onSelectFile} />
          </div>
        </>
      )}
    </section>
  );
}

export default function TeacherDocumentsPage() {
  const router = useRouter();
  const [mode, setMode] = useState("manual");
  const [city, setCity] = useState("");
  const [cityNumber, setCityNumber] = useState("");
  const [docsState, setDocsState] = useState(() => ({
    idCard: { status: "missing", fileName: "" },
    manualPassport: { status: "missing", fileName: "" },
    manualPhotos: { status: "missing", fileName: "" },
    automaticPassport: { status: "missing", fileName: "" },
    automaticPhotos: { status: "missing", fileName: "" }
  }));
  const uploadTimersRef = useRef({});

  useEffect(
    () => () => {
      Object.values(uploadTimersRef.current).forEach((timer) => window.clearTimeout(timer));
    },
    []
  );

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    setCity(query.get("city") ?? "");
    setCityNumber(query.get("cityNumber") ?? "");
  }, []);

  const requiredDocs = REQUIRED_DOCS[mode];
  const canProceed = useMemo(
    () => requiredDocs.every((docKey) => docsState[docKey]?.status === "ready"),
    [docsState, requiredDocs]
  );

  const updateDoc = (docKey, fileName) => {
    if (uploadTimersRef.current[docKey]) {
      window.clearTimeout(uploadTimersRef.current[docKey]);
    }

    setDocsState((prev) => ({
      ...prev,
      [docKey]: { status: "uploading", fileName }
    }));

    uploadTimersRef.current[docKey] = window.setTimeout(() => {
      setDocsState((prev) => ({
        ...prev,
        [docKey]: { status: "ready", fileName }
      }));
    }, 850);
  };

  const goToContract = () => {
    const query = new URLSearchParams();
    if (city) query.set("city", city);
    if (cityNumber) query.set("cityNumber", cityNumber);
    query.set("carMode", mode);
    router.push(`/register/teacher/contract?${query.toString()}`);
  };

  return (
    <main className="teacher-doc-page">
      <div className="auth-header">
        <button className="back-button" type="button" onClick={() => router.push('/register/teacher/city')} aria-label="უკან">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <img className="logo" src="/logo.png" alt="Drive" />
        <div className="auth-header-spacer" />
      </div>

      <section className="teacher-doc-panel">
        <div className="teacher-mode-switch" role="radiogroup" aria-label="მანქანის რეჟიმი">
          {MODE_OPTIONS.map((option) => (
            <button
              key={option.id}
              className={`teacher-mode-button ${mode === option.id ? "is-active" : ""}`}
              type="button"
              role="radio"
              aria-checked={mode === option.id}
              onClick={() => setMode(option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>

        {mode === "both" ? (
          <>
            <TeacherDocumentSection
              title="დაადასტურე მექანიკა!"
              cards={["idCard", "manualPassport", "manualPhotos"]}
              docsState={docsState}
              onSelectFile={updateDoc}
            />

            <div className="teacher-doc-divider" aria-hidden="true" />

            <TeacherDocumentSection
              title="დაადასტურე ავტომატიკა!"
              cards={["automaticPassport", "automaticPhotos"]}
              compact
              docsState={docsState}
              onSelectFile={updateDoc}
            />
          </>
        ) : (
          <TeacherDocumentSection
            title={mode === "manual" ? "დაადასტურე მექანიკა" : "დაადასტურე ავტომატიკა"}
            cards={mode === "manual" ? ["idCard", "manualPassport", "manualPhotos"] : ["idCard", "automaticPassport", "automaticPhotos"]}
            docsState={docsState}
            onSelectFile={updateDoc}
          />
        )}

        <button
          className={`teacher-doc-submit ${canProceed ? "is-enabled" : "is-disabled"}`}
          type="button"
          disabled={!canProceed}
          onClick={goToContract}
        >
          <span>დადასტურება</span>
          <span className="teacher-doc-submit-arrow" aria-hidden="true">→</span>
        </button>

        {SOFT_BYPASS_ENABLED ? (
          <button className="flow-bypass" type="button" onClick={goToContract}>
            გამოტოვება (დევ რეჟიმი)
          </button>
        ) : null}
      </section>
    </main>
  );
}
