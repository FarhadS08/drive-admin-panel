import NotificationBell from '@/components/NotificationBell';

const ASSETS = {
  logo: "/logo.png"
};

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="6" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="m16 16 4 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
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

function CalendarCheckIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M16 2v4M8 2v4M3 10h18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="m9 16 2 2 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const MENU_ITEMS = [
  { label: 'მთავარი', icon: HomeIcon, href: '/teacher/home', key: 'home' },
  { label: 'განრიგი', icon: CalendarCheckIcon, href: '/teacher/availability', key: 'availability' },
  { label: 'გეგმები', icon: BookmarkIcon, href: '/teacher/plans', key: 'plans' },
  { label: 'ისტორიები', icon: HistoryIcon, href: '/teacher/history', key: 'history' },
  { label: 'პარამეტრები', icon: GearIcon, href: '/teacher/settings', key: 'settings' },
  { label: 'პოლიტიკა', icon: ShieldIcon, href: '/teacher/terms', key: 'terms' },
];

export default function TeacherDashboardHeader({ activePage, searchId = "teacher-dashboard-search" }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const menuItems = MENU_ITEMS.map((item) => ({
    ...item,
    active: item.key === activePage,
  }));

  const actionItems = [
    { label: 'შეტყობინებები', href: '/teacher/notifications', icon: null },
    { label: 'გადახდები', href: '/teacher/payments', icon: CartIcon },
    { label: 'პროფილი', href: '/teacher/profile', icon: UserIcon },
  ];
  return (
    <>
      <header className="teacher-dashboard-topbar">
        <a className="teacher-dashboard-logo" href="/teacher/home">
          <img src={ASSETS.logo} alt="Drive" />
        </a>

        <label className="teacher-dashboard-search" htmlFor={searchId}>
          <input id={searchId} type="text" placeholder="ძიება..." />
          <SearchIcon />
        </label>

        <nav className="teacher-dashboard-actions" aria-label="User actions">
          <NotificationBell notificationsHref="/teacher/notifications" />
          <a href="/teacher/payments" className="teacher-dashboard-action-link">
            <CartIcon />
            <span>გადახდები</span>
          </a>
          <a href="/teacher/profile" className="teacher-dashboard-action-link">
            <UserIcon />
            <span>პროფილი</span>
          </a>
        </nav>
      </header>

      <nav className="teacher-dashboard-nav" aria-label="Teacher menu">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <a key={item.label} className={`teacher-dashboard-nav-item ${item.active ? "is-active" : ""}`} href={item.href}>
              {Icon ? <Icon /> : null}
              <span>{item.label}</span>
            </a>
          );
        })}
      </nav>
    </>
  );
}
