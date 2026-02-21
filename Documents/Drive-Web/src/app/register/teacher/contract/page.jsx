"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { registerTeacher } from "@/services/authService";
import { useAuth } from "@/lib/AuthContext";

const ASSETS = {};

const SOFT_BYPASS_ENABLED = process.env.NEXT_PUBLIC_SOFT_BYPASS === "true";

const getIntro = (data) => {
  // Try multiple field name variations to ensure we get the name
  const firstName = data?.firstName || data?.firstname || '';
  const lastName = data?.lastName || data?.lastname || '';
  const fullName = (firstName && lastName)
    ? `${firstName} ${lastName}`.trim()
    : (firstName || lastName || '---------------------------');

  const personalId = data?.personalId || '---------------------------';

  return [
    "ხელშეკრულება მომსახურების გაწევის შესახებ",
    "\u10D4\u10E0\u10D7\u10D8\u10E1 \u10DB\u10EE\u10E0\u10D8\u10D5 \u10E8\u10DE\u10E1 \u201E\u10D3\u10E0\u10D0\u10D8\u10D5\u10DC\u10D4\u10D7\u10D8\u201C (\u10E8\u10D4\u10DB\u10D3\u10D2\u10DD\u10DB\u10E8\u10D8 \u201E\u10D3\u10E0\u10D0\u10D8\u10D5\u10D8\u201C) \u10EC\u10D0\u10E0\u10DB\u10DD\u10D3\u10D2\u10D4\u10DC\u10D8\u10DA\u10D8 \u10DB\u10D8\u10E1\u10D8 \u10D3\u10D8\u10E0\u10D4\u10E5\u10E2\u10DD\u10E0\u10D8\u10E1 \u10D3\u10D0\u10E9\u10D8 \u10DA\u10D8\u10DE\u10D0\u10E0\u10E2\u10D4\u10DA\u10D8\u10D0\u10DC\u10D8\u10E1 \u10E1\u10D0\u10EE\u10D8\u10D7",
    "და მეორეს მხრივ საქართველოს მოქალაქე " + fullName + " პ/ნ " + personalId + " (შემდგომში \u201Eინსტრუქტორი\u201C),",
    "ვმოქმედებთ რა საქართველოში მოქმედი კანონმდებლობის საფუძველზე, ვთანხმდებით შემდეგზე:"
  ];
};

const SECTIONS = [
  {
    title: "1. ხელშეკრულების საგანი",
    lines: [
      "1.1. ხელშეკრულების საგანია ავტომობილის მართვის სრულყოფილად შესწავლის მიზნით მესამე პირებისათვის მომსახურების გაწევა.",
      "1.2. მხარეები ვალდებული არიან დაიცვან წინამდებარე ხელშეკრულებით გათვალისწინებული პირობები."
    ]
  },
  {
    title: "2. მხარეთა ვალდებულებები",
    lines: [
      "2.1. „დრაივი“ ვალდებულია მისი კუთვნილი აპლიკაციის მეშვეობით უზრუნველყოს „ინსტრუქტორისთვის“ ავტომობილის მართვის შესწავლის მსურველების დაკავშირება.",
      "2.2. „ინსტრუქტორი“ ვალდებულია აპლიკაციით განსაზღვრული წესების და გრაფიკის შესაბამისად სრულყოფილი მომსახურება გაუწიოს მესამე პირებს.",
      "2.3. „ინსტრუქტორი“ უფლებამოსილია მიიღოს ანაზღაურება მესამე პირებისგან უშუალოდ. ამასთან, სწავლების 45 წუთიანი გაკვეთილის ღირებულება არ უნდა აღემატებოდეს 50 ლარს.",
      "2.4. სასწავლო პროცესში მიღებული შემოსავლისგან „ინსტრუქტორი“ ყოველგვარ გადასახადებს იხდის თავად. „დრაივი“ მხოლოდ აკავშირებს ორ მხარეს ერთმანეთთან."
    ]
  },
  {
    title: "3. სპეციალური პირობები",
    lines: [
      "3.1. „ინსტრუქტორი“ ვალდებულია კეთილსინდისიერად შეასრულოს დაკისრებული ვალდებულებები, დროულად გამოცხადდეს აპლიკაციაში მითითებული გრაფიკის შესაბამისად და იყოს თავაზიანი, ყურადღებიანი.",
      "3.2. „ინსტრუქტორი“ არ უნდა შევიდეს გარიგებაში მესამე პირებთან აპლიკაციის მომსახურების გარეშე სწავლების ინდივიდუალურად განხორციელების მიზნით.",
      "3.3. საპატიო მიზეზის გარეშე არ გააცდინოს და არ დააგვიანოს მომსახურების გაწევა; შესაბამისად, მუდმივი კომუნიკაცია იქონიოს „დრაივის“ უფლებამოსილ წარმომადგენელთან.",
      "3.4. შვებულებაში გასვლის შემთხვევაში „ინსტრუქტორი“ ვალდებულია წინასწარ, 2 კვირით ადრე, შეატყობინოს „დრაივს“ და შეუთანხმოს გრაფიკი.",
      "3.5. საგადასახადო და სამეწარმეო მიზნებიდან გამომდინარე „ინსტრუქტორი“ ვალდებულია დარეგისტრირდეს მისთვის მისაღებ იურიდიულ/ფიზიკურ გადასახადის გადამხდელ პირად.",
      "3.6. წინამდებარე ხელშეკრულების დარღვევისას „ინსტრუქტორს“ ეკისრება ჯარიმა „დრაივის“ სასარგებლოდ 1000 ლარის ოდენობით."
    ]
  }
];

export default function TeacherContractPage() {
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [registrationData, setRegistrationData] = useState(null);
  const router = useRouter();
  const { refreshProfile } = useAuth();

  useEffect(() => {
    // Load registration data from sessionStorage
    const storedData = sessionStorage.getItem('teacherRegistrationData');
    if (storedData) {
      const data = JSON.parse(storedData);

      // Read carMode from URL params (passed by documents step)
      // and merge into registration data so it isn't lost
      const query = new URLSearchParams(window.location.search);
      const carMode = query.get('carMode');
      if (carMode) {
        data.carMode = carMode;
      }

      // Log data for debugging (can be removed in production)
      console.log('Registration data loaded:', {
        firstName: data.firstName,
        lastName: data.lastName,
        personalId: data.personalId
      });

      setRegistrationData(data);
    } else {
      // If no data, redirect back to first step
      router.push('/register/teacher');
    }
  }, [router]);

  const handleConfirm = async () => {
    if (!accepted || !registrationData) return;

    setLoading(true);
    setError(null);

    try {
      // Convert base64 photo back to file if exists
      let photoFile = null;
      if (registrationData.photo) {
        const response = await fetch(registrationData.photo);
        const blob = await response.blob();
        photoFile = new File([blob], 'profile.jpg', { type: 'image/jpeg' });
      }

      // Convert carMode selection to gears array for the teacher profile
      const carMode = registrationData.carMode || 'manual';
      let gears;
      if (carMode === 'both') {
        gears = ['manual', 'automatic'];
      } else if (carMode === 'automatic') {
        gears = ['automatic'];
      } else {
        gears = ['manual'];
      }

      // Prepare data for Firebase
      const teacherData = {
        firstname: registrationData.firstName,
        lastname: registrationData.lastName,
        phone: registrationData.phone,
        email: registrationData.email || '',
        personalId: registrationData.personalId,
        dateOfBirth: registrationData.birthDate,
        city: registrationData.city || '',
        streetAddress: registrationData.streetAddress || '',
        carBrand: registrationData.carBrand,
        carModel: registrationData.carModel,
        carType: registrationData.carType || '',
        teachingType: registrationData.teachingType || 'field',
        fieldPrice: registrationData.fieldPrice || '',
        cityPrice: registrationData.cityPrice || '',
        lessonDuration: registrationData.lessonDuration || '',
        educationLevel: registrationData.educationLevel || '',
        password: registrationData.password,
        photo: photoFile,
        gears: gears,
        docs: {},
      };

      // Register teacher in Firebase
      await registerTeacher(teacherData);

      // Sync the AuthContext with the newly written Firestore data.
      // Without this, onAuthStateChanged may have fired before the
      // Firestore docs were written, leaving userProfile as null.
      await refreshProfile();

      // Clear registration data
      sessionStorage.removeItem('teacherRegistrationData');

      // Redirect to pending approval page
      router.push('/teacher/pending');
    } catch (err) {
      console.error('Registration error:', err);
      if (err.code === 'auth/network-request-failed') {
        setError('ინტერნეტთან კავშირი ვერ მოხერხდა. შეამოწმეთ ინტერნეტი და სცადეთ თავიდან.');
      } else {
        setError(err.message || 'რეგისტრაცია ვერ მოხერხდა. სცადეთ თავიდან.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Show loading state while data is being fetched
  if (!registrationData) {
    return (
      <main className="contract-page">
        <section className="contract-panel">
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <p>იტვირთება...</p>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="contract-page">
      <div className="auth-header">
        <button className="back-button" type="button" onClick={() => router.push('/register/teacher/documents')} aria-label="უკან">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <img className="logo" src="/logo.png" alt="Drive" />
        <div className="auth-header-spacer" />
      </div>

      <section className="contract-panel">
        <h1 className="contract-title">
          <span>ხელშეკრულება</span>
          <span>მომსახურების გაწევის შესახებ</span>
        </h1>

        <div className="contract-text" role="document">
          {getIntro(registrationData).map((line, idx) => (
            <p key={idx}>{line}</p>
          ))}

          {SECTIONS.map((section) => (
            <div key={section.title} className="contract-section">
              <h2>{section.title}</h2>
              {section.lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          ))}
        </div>

        <label className="contract-accept">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(event) => setAccepted(event.target.checked)}
          />
          <span className="contract-check" aria-hidden="true" />
          <span>ვადასტურებ, რომ გავეცანი ხელშეკრულების პირობებს და ვეთანხმები მათ.</span>
        </label>

        {error && (
          <div style={{ color: '#ff4444', textAlign: 'center', marginTop: '10px' }}>
            {error}
          </div>
        )}

        <div className="contract-actions">
          <Link className="contract-button contract-button-reject" href="/register/teacher">
            უარყოფა
          </Link>

          <button
            className={`contract-button contract-button-confirm ${accepted && !loading ? "" : "is-disabled"}`}
            type="button"
            disabled={!accepted || loading}
            onClick={handleConfirm}
          >
            <span>{loading ? 'იტვირთება...' : 'დადასტურება'}</span>
            <svg className="button-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
        </div>

        {SOFT_BYPASS_ENABLED ? (
          <button
            className="flow-bypass"
            type="button"
            onClick={() => router.push("/verification?role=teacher")}
          >
            გამოტოვება (დევ რეჟიმი)
          </button>
        ) : null}
      </section>
    </main>
  );
}
