import TeacherDashboardHeader from "../components/TeacherDashboardHeader";

const POLICY_SECTIONS = [
  {
    title: "1. მომსახურების პოლიტიკა",
    paragraphs: [
      "Drive პლატფორმა აკავშირებს ინსტრუქტორებსა და მოსწავლეებს ავტომობილის მართვის სწავლების სერვისისთვის.",
      "ინსტრუქტორი ვალდებულია შეასრულოს აპლიკაციაში მითითებული გრაფიკი, დროულად გამოცხადდეს და მომსახურება გაუწიოს მოსწავლეს პროფესიონალურად."
    ]
  },
  {
    title: "2. ანაზღაურება და ფინანსური პირობები",
    paragraphs: [
      "ინსტრუქტორი ანაზღაურებას იღებს მოსწავლისგან/პლატფორმის გავლით შესაბამისი გაკვეთილის დასრულების შემდეგ.",
      "45-წუთიანი გაკვეთილის ღირებულება არ უნდა აღემატებოდეს 50 ლარს, თუ სხვა პირობა წინასწარ არ არის შეთანხმებული."
    ]
  },
  {
    title: "3. პასუხისმგებლობა",
    paragraphs: [
      "ინსტრუქტორი პასუხისმგებელია საგადასახადო ვალდებულებების შესრულებაზე და საკუთარი საქმიანობის კანონიერად წარმოებაზე.",
      "ხელშეკრულების ან პლატფორმის წესების დარღვევისას Drive უფლებამოსილია შეზღუდოს ან შეწყვიტოს ინსტრუქტორის წვდომა."
    ]
  }
];

const PRIVACY_SECTIONS = [
  {
    title: "4. კონფიდენციალურობა",
    paragraphs: [
      "Drive ამუშავებს მხოლოდ იმ პერსონალურ მონაცემებს, რომლებიც აუცილებელია რეგისტრაციის, იდენტიფიკაციის, კომუნიკაციისა და სერვისის მიწოდებისთვის.",
      "მონაცემები მუშავდება მოქმედი კანონმდებლობის შესაბამისად და არ გადაეცემა მესამე პირებს სამართლებრივი საფუძვლის გარეშე."
    ]
  },
  {
    title: "5. მონაცემთა უსაფრთხოება",
    paragraphs: [
      "პლატფორმა იყენებს ტექნიკურ და ორგანიზაციულ ზომებს მონაცემების დაცვისთვის.",
      "ინსტრუქტორი ვალდებულია არ გააზიაროს საკუთარი ანგარიშის წვდომის მონაცემები და დაუყოვნებლივ აცნობოს Drive-ს საეჭვო აქტივობის შესახებ."
    ]
  },
  {
    title: "6. ცვლილებები პოლიტიკაში",
    paragraphs: [
      "Drive იტოვებს უფლებას განაახლოს ეს პირობები. განახლებული ვერსია გამოქვეყნდება აპლიკაციაში და ძალაში შევა გამოქვეყნებისთანავე."
    ]
  }
];

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4 10.7 12 4l8 6.7v8a1 1 0 0 1-1 1h-5v-5.2h-4V20H5a1 1 0 0 1-1-1z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GearIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="3.4" fill="none" stroke="currentColor" strokeWidth="2" />
      <path
        d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.7 5.7l1.6 1.6M16.7 16.7l1.6 1.6M18.3 5.7l-1.6 1.6M7.3 16.7l-1.6 1.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BookmarkIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M7 3h10a1 1 0 0 1 1 1v16l-6-3.5L6 20V4a1 1 0 0 1 1-1z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HistoryIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4.8 10H2l2.8-2.8V10Zm0 0a8 8 0 1 1-1 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12 8v4l2.6 1.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 3 4.8 6v5.3c0 4.2 2.9 8 7.2 9.6 4.3-1.6 7.2-5.4 7.2-9.6V6z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="m9.4 12 1.8 1.8 3.6-3.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const NAV_ITEMS = [
  { label: "მთავარი", href: "/teacher/home", icon: HomeIcon },
  { label: "პარამეტრები", href: "/teacher/settings", icon: GearIcon },
  { label: "გეგმები", href: "/teacher/plans", icon: BookmarkIcon },
  { label: "ისტორიები", href: "/teacher/history", icon: HistoryIcon },
  { label: "პოლიტიკა", href: "/teacher/terms", active: true, icon: ShieldIcon }
];

export default function TeacherTermsPage() {
  return (
    <main className="teacher-dashboard-page teacher-terms-page">
      <TeacherDashboardHeader navItems={NAV_ITEMS} searchId="teacher-terms-search" />

      <section className="teacher-terms-content" aria-label="Teacher policy and privacy">
        <article className="teacher-terms-hero">
          <h1>პოლიტიკა და კონფიდენციალურობა</h1>
          <p>
            დოკუმენტი განსაზღვრავს ინსტრუქტორისთვის სერვისის გამოყენების პირობებს,
            პერსონალური მონაცემების დამუშავების პრინციპებს და პლატფორმასთან თანამშრომლობის წესებს.
          </p>
        </article>

        {POLICY_SECTIONS.map((section) => (
          <article key={section.title} className="teacher-terms-section">
            <h2>{section.title}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </article>
        ))}

        {PRIVACY_SECTIONS.map((section) => (
          <article key={section.title} className="teacher-terms-section">
            <h2>{section.title}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </article>
        ))}

        <article className="teacher-terms-section">
          <h2>7. საკონტაქტო ინფორმაცია</h2>
          <div className="teacher-terms-contact">
            <p>Drive Net LLC</p>
            <p>ელ.ფოსტა: drivenet@drivenet.space</p>
            <p>ტელეფონი: +995 591 997 100</p>
          </div>
        </article>
      </section>
    </main>
  );
}
