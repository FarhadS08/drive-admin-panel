import { getTeacherById } from "../data";

const ASSETS = {
  avatar: "/registration/avatar-placeholder.svg",
  iconCar: "/registration/icon-car.svg",
  iconClock: "/registration/icon-clock.svg",
  iconCalendar: "/registration/icon-calendar.svg"
};

function PinIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path
        d="M10 2.8a5.6 5.6 0 0 0-5.6 5.6c0 4.2 5.6 8.8 5.6 8.8s5.6-4.6 5.6-8.8A5.6 5.6 0 0 0 10 2.8z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="10" cy="8.4" r="1.8" fill="currentColor" />
    </svg>
  );
}

function DetailField({ label, value, icon, iconComponent: IconComponent, multiline = false }) {
  return (
    <div className="student-booking-field">
      <p className="student-booking-field-label">
        {label}
        {IconComponent ? <IconComponent /> : <img src={icon} alt="" aria-hidden="true" />}
      </p>
      <div className={`student-booking-field-box ${multiline ? "is-multiline" : ""}`}>{value}</div>
    </div>
  );
}

export default function StudentTeacherDetailPage({ searchParams }) {
  const teacherId = searchParams?.teacherId || "";
  const classType = searchParams?.classType || "city";
  const gear = searchParams?.gear || "manual";
  const city = searchParams?.city || "";
  const teacher = getTeacherById(teacherId);
  const resolvedCity = city || teacher.city;

  return (
    <main className="student-booking-page">
      <section className="student-booking-panel">
        <div className="student-booking-head">
          <div className="student-booking-avatar-ring">
            <img src={ASSETS.avatar} alt={teacher.name} className="student-booking-avatar" />
          </div>
          <h1>{teacher.name}</h1>
          <p className="student-booking-rating">
            შეფასება <span>★ ★ ★ ★ ★</span> <strong>{teacher.rating}</strong>
          </p>
        </div>

        <div className="student-booking-grid">
          <div className="student-booking-column">
            <DetailField label="მდებარეობა" value={resolvedCity} iconComponent={PinIcon} />
            <DetailField label="გაკვეთილის ხანგრძლივობა" value={`${teacher.duration} წუთი`} icon={ASSETS.iconClock} />
            <DetailField label="ჩემს შესახებ" value={teacher.about} icon={ASSETS.iconCalendar} multiline />
          </div>

          <div className="student-booking-column">
            <DetailField label="ავტომობილი" value={teacher.car} icon={ASSETS.iconCar} />
            <DetailField label="გაკვეთილის ღირებულება" value={`${teacher.price} ლარი`} icon={ASSETS.iconCalendar} />
          </div>
        </div>

        <div className="student-booking-footer">
          <a
            href={`/student/classes/schedule?teacherId=${encodeURIComponent(teacher.id)}&classType=${encodeURIComponent(classType)}&gear=${encodeURIComponent(gear)}&city=${encodeURIComponent(resolvedCity)}`}
            className="student-booking-submit"
          >
            გაკვეთილის დაჯავშნა
          </a>
        </div>
      </section>
    </main>
  );
}
