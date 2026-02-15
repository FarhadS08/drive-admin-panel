import NotificationBell from '@/components/NotificationBell';

const ASSETS = {
  logo: "/logo.png"
};

const TERMS_SECTIONS = [
  {
    title: "1. ზოგადი ინფორმაცია",
    paragraphs: [
      "Drive წარმოადგენს ციფრულ პლატფორმას, რომელიც აკავშირებს მართვის მსურველ პირებს (მოსწავლეებს) და ავტომობილის მართვის ინსტრუქტორებს."
    ]
  },
  {
    title: "2. რეგისტრაცია და ანგარიშის გამოყენება",
    paragraphs: [
      "მომხმარებელი ვალდებულია მიაწოდოს ზუსტი და აქტუალური ინფორმაცია; ერთი მომხმარებელი ვალდებულია გამოიყენოს მხოლოდ ერთი ანგარიში; მომხმარებელი პასუხისმგებელია საკუთარი ანგარიშის უსაფრთხოებაზე; Drive იტოვებს უფლებას დროებით ან სამუდამოდ შეზღუდოს ანგარიში წესების დარღვევის შემთხვევაში."
    ]
  },
  {
    title: "3. სერვისის აღწერა.",
    paragraphs: [
      "აპლიკაციის საშუალებით მომხმარებელს შეუძლია: აირჩიოს გაკვეთილის ტიპი (მოედანი ან ქალაქი); აირჩიოს გადაცემათა კოლოფი (მექანიკური ან ავტომატური); აირჩიოს ქალაქი და ინსტრუქტორი; დაჯავშნოს სასურველი თარიღი და დრო; გადაიხადოს გაკვეთილის ღირებულება აპლიკაციის შიგნით."
    ]
  },
  {
    title: "4. გადახდები და ფასები",
    paragraphs: [
      "ყველა გადახდა ხორციელდება აპლიკაციის შიგნით საბანკო ბარათით; გაკვეთილის ფასი წინასწარ არის ნაჩვენები დაჯავშნამდე; გადახდა ნაწილდება ინსტრუქტორსა და Drive-ს შორის საკომისიოს საფუძველზე; მოსწავლე აცხადებს თანხმობას, რომ მის მიერ გადახდილი თანხიდან საშაუამვლო მომსახურების თანხა 3.99 ლარის ოდენობით დარჩება Drive-ის განკარგულებაში, ხოლო დანარჩენი თანხა გადაერიცხება ინსტრუქტორს.",
      "Drive არ არის პასუხისმგებელი ბანკის ან გადახდის სისტემის ტექნიკურ ხარვეზებზე."
    ]
  },
  {
    title: "5. გაკვეთილის გაუქმება",
    paragraphs: [
      "გაკვეთილის ჯავშნის გაუქმებისას, თუ გაკვეთილამდე დარჩენილია 24 საათზე მეტი დრო, ამ შემთხვევაში სრული თანხა უბრუნდება მომხარებელს(მოსწავლეს), ხოლო თუ გაკვეთილის ჯავშნის გაუქმებისას გაკვეთილამდე დარჩენილია 24 საათზე ნაკლები დრო, ამ შემთხვევაში არანაირი თანხა არ უბრუნდება მომხარებელს(მოსწავლეს).",
      "მომხმარებელი ვალდებულია გაეცნოს პირობებს დაჯავშნამდე."
    ]
  },
  {
    title: "6. ინსტრუქტორების პასუხისმგებლობა",
    paragraphs: [
      "ინსტრუქტორები არიან დამოუკიდებელი პირები; Drive არ არის პასუხისმგებელი გაკვეთილის მიმდინარეობის შინაარსზე; ინსტრუქტორი პასუხისმგებელია საკუთარი ქცევის, პუნქტუალურობისა და მომსახურების ხარისხზე; ინსტრუქტორი ვალდებულია დაიცვას მოქმედი კანონმდებლობა."
    ]
  },
  {
    title: "7. რეიტინგები და შეფასებები",
    paragraphs: [
      "მომხმარებლებს შეუძლიათ შეაფასონ ინსტრუქტორები გაკვეთილის შემდეგ; შეფასებები უნდა იყოს რეალური და ობიექტური; Drive იტოვებს უფლებას წაშალოს შეურაცხმყოფელი ან ყალბი შეფასებები."
    ]
  },
  {
    title: "8. მონაცემთა დაცვა",
    paragraphs: [
      "Drive აგროვებს მხოლოდ იმ მონაცემებს, რომლებიც აუცილებელია სერვისის მიწოდებისთვის; მომხმარებლის მონაცემები მუშავდება კონფიდენციალურად; გადახდები ხორციელდება უსაფრთხო გადახდის პარტნიორ(ები)ს მეშვეობით."
    ]
  },
  {
    title: "9. პასუხისმგებლობის შეზღუდვა",
    paragraphs: [
      "Drive არ არის პასუხისმგებელი ინსტრუქტორის ქმედებებზე ან გაკვეთილის შედეგებზე; აპლიკაცია არ იძლევა გამოცდის ჩაბარების გარანტიას; Drive არ არის პასუხისმგებელი მესამე მხარის მოქმედებებზე."
    ]
  },
  {
    title: "10. წესების ცვლილება",
    paragraphs: [
      "Drive იტოვებს უფლებას ნებისმიერ დროს შეცვალოს წინამდებარე წესები და პირობები. განახლებული ვერსია გამოქვეყნდება აპლიკაციაში და ძალაში შევა გამოქვეყნებისთანავე."
    ]
  },
  {
    title: "11. მოქმედი კანონმდებლობა",
    paragraphs: [
      "წინამდებარე წესები რეგულირდება საქართველოს მოქმედი კანონმდებლობის შესაბამისად."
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

function CartIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect
        x="3"
        y="6"
        width="18"
        height="14"
        rx="2.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d="M3 10h18" fill="none" stroke="currentColor" strokeWidth="2" />
      <path
        d="M15.5 12.5h5.5V17h-5.5a2.2 2.2 0 1 1 0-4.5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="16.9" cy="14.75" r="0.8" fill="currentColor" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="3.4" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M5 20a7 7 0 0 1 14 0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="6" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="m16 16 4 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

const MENU_ITEMS = [
  { label: "მთავარი", icon: HomeIcon, href: "/student/home" },
  { label: "გეგმები", icon: BookmarkIcon, href: "/student/plans" },
  { label: "პარამეტრები", icon: GearIcon, href: "/student/settings" },
  { label: "ისტორიები", icon: HistoryIcon, href: "/student/history" },
  { label: "წესები და პირობები", icon: ShieldIcon, href: "/student/terms", active: true }
];

export default function StudentTermsPage() {
  return (
    <main className="student-home-page student-terms-page">
      <header className="student-home-topbar">
        <a className="student-home-logo" href="/student/home">
          <img src={ASSETS.logo} alt="Drive" />
        </a>

        <label className="student-home-search" htmlFor="student-terms-search">
          <input id="student-terms-search" type="text" placeholder="ძიება..." />
          <SearchIcon />
        </label>

        <nav className="student-home-actions" aria-label="User actions">
          <NotificationBell notificationsHref="/student/notifications" />
          <a href="#" className="student-home-action-link">
            <CartIcon />
            <span>გადახდები</span>
          </a>
          <a href="/student/profile" className="student-home-action-link">
            <UserIcon />
            <span>პროფილი</span>
          </a>
        </nav>
      </header>

      <nav className="student-home-menu" aria-label="Main navigation">
        {MENU_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.label}
              href={item.href}
              className={`student-home-menu-item ${item.active ? "is-active" : ""}`}
            >
              <Icon />
              <span>{item.label}</span>
            </a>
          );
        })}
      </nav>

      <section className="student-terms-content" aria-label="Terms and conditions">
        {TERMS_SECTIONS.map((section) => (
          <article key={section.title} className="student-terms-section">
            <h2>{section.title}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </article>
        ))}

        <article className="student-terms-section">
          <h2>12. საკონტაქტო ინფორმაცია</h2>
          <div className="student-terms-contact">
            <p>Drive Net LLC</p>
            <p>ელ.ფოსტა: drivenet@drivenet.space</p>
            <p>ტელეფონი: +995 591 997 100</p>
          </div>
          <p className="student-terms-confirm-title">✅ დადასტურება</p>
          <p>აპლიკაციის გამოყენებით მომხმარებელი ადასტურებს, რომ გაეცნო და ეთანხმება Drive-ის წესებსა და პირობებს.</p>
        </article>
      </section>
    </main>
  );
}
