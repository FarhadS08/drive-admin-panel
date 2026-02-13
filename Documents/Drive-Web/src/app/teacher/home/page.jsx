import Link from "next/link";
import TeacherDashboardHeader from "../components/TeacherDashboardHeader";

const ASSETS = {
  avatar: "/registration/avatar-placeholder.svg",
  cone: "/traffic-light.png",
  traffic: "/cone.png"
};

const NAV_ITEMS = [
  { label: "მთავარი", href: "/teacher/home", active: true, icon: HomeIcon },
  { label: "პარამეტრები", href: "/teacher/settings", icon: GearIcon },
  { label: "გეგმები", href: "/teacher/plans", icon: BookmarkIcon },
  { label: "ისტორიები", href: "/teacher/history", icon: HistoryIcon },
  { label: "პოლიტიკა", href: "/teacher/terms", icon: ShieldIcon }
];

const RANGE_ITEMS = ["24 სთ", "7 დღე", "30 დღე", "3 თვე", "6 თვე", "12 თვე"];

const HISTORY = [
  {
    icon: ASSETS.cone,
    bg: "is-green",
    title: "ემირ გიორგაძე",
    time: "20/04/25; 15:00 - 16:00",
    price: "40 ₾"
  },
  {
    icon: ASSETS.traffic,
    bg: "is-blue",
    title: "ემირ გიორგაძე",
    time: "20/04/25; 15:00 - 16:00",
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

function StarRow() {
  return (
    <div className="teacher-dashboard-stars" aria-label="Rating 5.0">
      <span>★ ★ ★ ★ ★</span>
      <strong>5.0(100)</strong>
    </div>
  );
}

function AreaChart({ chartId }) {
  return (
    <div className="teacher-chart-wrap">
      <svg className="teacher-chart" viewBox="0 0 1000 260" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id={`teacher-area-${chartId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2a32bf" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#2a32bf" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M10,220 L40,210 L60,218 L80,212 L100,218 L130,218 L160,190 L180,165 L200,100 L225,170 L250,176 L275,168 L300,180 L330,176 L350,145 L370,158 L390,78 L420,102 L450,110 L470,84 L490,104 L520,110 L545,164 L570,112 L600,98 L620,108 L640,84 L660,102 L690,110 L720,108 L750,96 L790,166 L820,174 L850,154 L870,172 L900,178 L920,202 L940,172 L965,156 L985,182 L995,150 L995,260 L10,260 Z"
          fill={`url(#teacher-area-${chartId})`}
        />
        <path
          d="M10,220 L40,210 L60,218 L80,212 L100,218 L130,218 L160,190 L180,165 L200,100 L225,170 L250,176 L275,168 L300,180 L330,176 L350,145 L370,158 L390,78 L420,102 L450,110 L470,84 L490,104 L520,110 L545,164 L570,112 L600,98 L620,108 L640,84 L660,102 L690,110 L720,108 L750,96 L790,166 L820,174 L850,154 L870,172 L900,178 L920,202 L940,172 L965,156 L985,182 L995,150"
          fill="none"
          stroke="#2a32bf"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

function RangeTabs() {
  return (
    <div className="teacher-range-tabs">
      {RANGE_ITEMS.map((item, index) => (
        <button key={item} className={`teacher-range-tab ${index === 0 ? "is-active" : ""}`} type="button">
          {item}
        </button>
      ))}
    </div>
  );
}

function HistoryRow() {
  return (
    <div className="teacher-history-row">
      {HISTORY.map((entry) => (
        <article key={`${entry.title}-${entry.bg}`} className="teacher-history-card">
          <div className={`teacher-history-icon ${entry.bg}`}>
            <img src={entry.icon} alt="" aria-hidden="true" />
          </div>
          <div className="teacher-history-text">
            <h4>{entry.title}</h4>
            <p>{entry.time}</p>
          </div>
          <span className={`teacher-history-price ${entry.bg}`}>{entry.price}</span>
        </article>
      ))}
    </div>
  );
}

function RevenueSection({ title, chartId }) {
  return (
    <section className="teacher-revenue-section">
      <header className="teacher-revenue-head">
        <span>{title}</span>
        <h2>
          200.00 <small>₾</small> <em>+1.00 %</em>
        </h2>
      </header>

      <RangeTabs />

      <h3 className="teacher-revenue-subtitle">აქტივობა</h3>
      <AreaChart chartId={chartId} />

      <div className="teacher-history-head">
        <h3>ისტორია:</h3>
        <button type="button">სრულად ნახვა</button>
      </div>
      <HistoryRow />
    </section>
  );
}

export default function TeacherHome() {
  return (
    <main className="teacher-dashboard-page">
      <TeacherDashboardHeader navItems={NAV_ITEMS} searchId="teacher-home-search" />

      <section className="teacher-profile-block">
        <div className="teacher-profile-avatar">
          <img src={ASSETS.avatar} alt="ნიკა ლიპარტელიანი" />
        </div>
        <h1>ნიკა ლიპარტელიანი</h1>
        <StarRow />
        <Link className="teacher-profile-edit" href="/teacher/profile/edit">
          რედაქტირება
        </Link>
        <p className="teacher-profile-greeting">მოგესალმებით თბილად!</p>
        <p className="teacher-profile-question">მუშაობა თუ აპირებთ?</p>
        <div className="teacher-profile-actions">
          <button className="is-on" type="button">ვმუშაობ</button>
          <button type="button">ვისვენებ</button>
        </div>
      </section>

      <div className="teacher-sections">
        <RevenueSection title="ჯამური შემოსავალი" chartId="top" />
        <RevenueSection title="ჯამური რაოდენობა" chartId="bottom" />
      </div>

      <Link className="flow-bypass" href="/login?role=teacher">
        გასვლა
      </Link>
    </main>
  );
}
