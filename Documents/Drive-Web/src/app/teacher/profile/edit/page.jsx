"use client";

const ASSETS = {
  avatar: "/registration/avatar-placeholder.svg",
  car: "/registration/icon-car.svg",
  clock: "/registration/icon-clock.svg",
  phone: "/registration/icon-phone.svg"
};

function RatingRow() {
  return (
    <p className="teacher-profile-edit-v2-rating">
      <span>შეფასება</span>
      <strong>★ ★ ★ ★ ★</strong>
      <em>5.0(100)</em>
    </p>
  );
}

export default function TeacherProfileEditPage() {
  return (
    <main className="teacher-profile-edit-v2-page">
      <section className="teacher-profile-edit-v2-panel">
        <div className="teacher-profile-edit-v2-avatar-wrap">
          <div className="teacher-profile-edit-v2-avatar-ring">
            <img src={ASSETS.avatar} alt="ნიკა ლიპარტელიანი" className="teacher-profile-edit-v2-avatar" />
          </div>
        </div>

        <h1>ნიკა ლიპარტელიანი</h1>
        <RatingRow />

        <form className="teacher-profile-edit-v2-form">
          <label className="teacher-profile-edit-v2-field">
            <span>
              გაკვეთილის ტიპი
              <img src={ASSETS.car} alt="" aria-hidden="true" />
            </span>
            <input type="text" defaultValue="მოედანი" />
          </label>

          <label className="teacher-profile-edit-v2-field">
            <span>
              გაკვეთილის დრო
              <img src={ASSETS.clock} alt="" aria-hidden="true" />
            </span>
            <input type="text" defaultValue="45 წუთი" />
          </label>

          <label className="teacher-profile-edit-v2-field">
            <span>
              გაკვეთილის რაოდენობა
              <i aria-hidden="true">#</i>
            </span>
            <input type="text" defaultValue="1x" />
          </label>

          <label className="teacher-profile-edit-v2-field">
            <span>
              მობილურის ნომერი
              <img src={ASSETS.phone} alt="" aria-hidden="true" />
            </span>
            <input type="tel" defaultValue="+995 598 871 615" />
          </label>
        </form>

        <button type="button" className="teacher-profile-edit-v2-submit">
          დადასტურება
        </button>
      </section>
    </main>
  );
}
