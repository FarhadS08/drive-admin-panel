import TeacherDashboardHeader from "../components/TeacherDashboardHeader";

const ASSETS = {
  avatar: "/registration/avatar-placeholder.svg",
  cone: "/traffic-light.png",
  traffic: "/cone.png"
};

const LESSONS = [
  {
    icon: ASSETS.cone,
    tone: "is-green",
    title: "ემირ გიორგაძე",
    time: "20/04/25; 15:00 - 16:00",
    price: "40 ₾"
  },
  {
    icon: ASSETS.traffic,
    tone: "is-blue",
    title: "მარიამ ხაბელაშვილი",
    time: "20/04/25; 16:00 - 17:00",
    price: "40 ₾"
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
  { label: "პარამეტრები", href: "/teacher/settings", active: true, icon: GearIcon },
  { label: "გეგმები", href: "/teacher/plans", icon: BookmarkIcon },
  { label: "ისტორიები", href: "/teacher/history", icon: HistoryIcon },
  { label: "პოლიტიკა", href: "/teacher/terms", icon: ShieldIcon }
];

export default function TeacherProfilePage() {
  return (
    <main className="teacher-dashboard-page teacher-profile-page">
      <TeacherDashboardHeader navItems={NAV_ITEMS} searchId="teacher-profile-search" />

      <section className="teacher-profile-page-content">
        <div className="teacher-profile-page-head">
          <div className="teacher-profile-page-avatar">
            <img src={ASSETS.avatar} alt="ნიკა ლიპარტელიანი" />
          </div>
          <h1>ნიკა ლიპარტელიანი</h1>
          <p>+995 592 912 329</p>
          <div className="teacher-profile-page-rating">
            <span>★ ★ ★ ★ ★</span>
            <strong>5.0(100)</strong>
          </div>
          <a href="/teacher/profile/edit" className="teacher-profile-page-edit">
            რედაქტირება
          </a>
        </div>

        <div className="teacher-profile-page-grid">
          <article className="teacher-profile-page-card">
            <h2>პროფილის ინფორმაცია</h2>
            <ul>
              <li>
                <span>ქალაქი</span>
                <strong>თბილისი</strong>
              </li>
              <li>
                <span>ავტომობილი</span>
                <strong>Toyota Prius</strong>
              </li>
              <li>
                <span>გადაცემათა კოლოფი</span>
                <strong>ავტომატიკა</strong>
              </li>
              <li>
                <span>კატეგორია</span>
                <strong>B კატეგორია</strong>
              </li>
            </ul>
          </article>

          <article className="teacher-profile-page-card">
            <h2>სტატუსი</h2>
            <div className="teacher-profile-page-status">
              <button className="is-on" type="button">
                ვმუშაობ
              </button>
              <button type="button">ვისვენებ</button>
            </div>
            <p>სამუშაო საათები: 09:00 - 18:00</p>
          </article>
        </div>

        <section className="teacher-profile-page-history">
          <div className="teacher-profile-page-history-head">
            <h2>ბოლო გაკვეთილები</h2>
            <a href="/teacher/history">სრულად ნახვა</a>
          </div>

          <div className="teacher-history-row">
            {LESSONS.map((entry) => (
              <article key={`${entry.title}-${entry.time}`} className="teacher-history-card">
                <div className={`teacher-history-icon ${entry.tone}`}>
                  <img src={entry.icon} alt="" aria-hidden="true" />
                </div>
                <div className="teacher-history-text">
                  <h4>{entry.title}</h4>
                  <p>{entry.time}</p>
                </div>
                <span className={`teacher-history-price ${entry.tone}`}>{entry.price}</span>
              </article>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}
