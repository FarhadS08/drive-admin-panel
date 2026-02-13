import { TEACHERS, getClassTypeLabel } from "../data";

const ASSETS = {
  avatar: "/registration/avatar-placeholder.svg"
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

function ClockIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M10 6v4l2.8 1.9" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function StudentTeachersPage({ searchParams }) {
  const classType = searchParams?.classType || "city";
  const gear = searchParams?.gear || "manual";
  const city = searchParams?.city || "";

  const filtered = TEACHERS.filter((teacher) => {
    const gearMatch = teacher.gears.includes(gear);
    const typeMatch = teacher.classTypes.includes(classType);
    const cityMatch = city ? teacher.city === city : true;
    return gearMatch && typeMatch && cityMatch;
  });

  const titleType = getClassTypeLabel(classType);

  return (
    <main className="student-teacher-list-page">
      <section className="student-teacher-list-panel">
        <h1 className="student-teacher-list-title">
          აირჩიე შენთვის <span>სასურველი {titleType} ინსტრუქტორი</span>
        </h1>

        {filtered.length ? (
          <div className="student-teacher-list-grid">
            {filtered.map((teacher) => (
              <article className="student-teacher-card" key={teacher.id}>
                <img src={ASSETS.avatar} alt={teacher.name} className="student-teacher-card-image" />
                <div className="student-teacher-card-body">
                  <h2>{teacher.name}</h2>
                  <p className="student-teacher-card-rating">
                    <span>★ ★ ★ ★ ★</span>
                    <strong>{teacher.rating}</strong>
                  </p>
                  <div className="student-teacher-card-meta">
                    <p>
                      <PinIcon />
                      {teacher.city}
                    </p>
                    <p>
                      <ClockIcon />
                      {teacher.duration}წთ
                    </p>
                    <a
                      href={`/student/classes/teacher?teacherId=${encodeURIComponent(teacher.id)}&classType=${encodeURIComponent(classType)}&gear=${encodeURIComponent(gear)}&city=${encodeURIComponent(city || teacher.city)}`}
                      className="student-teacher-card-button"
                    >
                      გაიგე მეტი
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="student-teacher-list-empty">
            <p>მითითებული ფილტრებით ინსტრუქტორი ვერ მოიძებნა.</p>
            <a href={`/student/classes/${classType === "training" ? "training" : "city"}`}>ფილტრების შეცვლა</a>
          </div>
        )}
      </section>
    </main>
  );
}
