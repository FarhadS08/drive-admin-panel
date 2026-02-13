const ASSETS = {
  arrow: "https://www.figma.com/api/mcp/asset/7848efef-f15e-4c36-acc0-2c1e71af5e13",
  avatar: "/registration/icon-user.svg",
  camera: "/registration/icon-camera.svg",
  user: "/registration/icon-user.svg",
  edit: "/registration/icon-edit.svg",
  phone: "/registration/icon-phone.svg",
  id: "/registration/icon-id.svg",
  calendar: "/registration/icon-calendar.svg",
  city: "/registration/icon-city.svg",
  car: "/registration/icon-car.svg",
  school: "/registration/icon-school.svg",
  clock: "/registration/icon-clock.svg",
  key: "/registration/icon-key.svg"
};

const FIELDS = [
  { id: "firstName", label: "სახელი", icon: ASSETS.user, autoComplete: "given-name" },
  { id: "lastName", label: "გვარი", icon: ASSETS.edit, autoComplete: "family-name" },
  { id: "phone", label: "მობილურის ნომერი", icon: ASSETS.phone, type: "tel", autoComplete: "tel" },
  { id: "personalId", label: "პირადი ნომერი", icon: ASSETS.id, autoComplete: "off" },
  { id: "birthDate", label: "დაბადების თარიღი", icon: ASSETS.calendar, autoComplete: "bday" },
  { id: "carType", label: "მანქანის ტიპი", icon: ASSETS.car, autoComplete: "off" },
  { id: "schoolType", label: "სკოლის ტიპი", icon: ASSETS.school, autoComplete: "off" },
  { id: "lessonDuration", label: "გაკვეთილის ხანგრძლივობა", icon: ASSETS.clock, autoComplete: "off" }
];

const PRICE_FIELDS = [
  { id: "morningPrice", label: "დილის ფასი", icon: ASSETS.clock },
  { id: "cityPrice", label: "ქალაქის ფასი", icon: ASSETS.clock }
];

export default function TeacherRegistration() {
  return (
    <main className="teacher-register-page">
      <section className="teacher-register-panel">
        <h1 className="teacher-register-title">
          <span>შეიყვანე </span>
          <span className="title-accent">მონაცემები</span>
        </h1>

        <div className="teacher-avatar-wrap">
          <div className="teacher-avatar-main">
            <img src={ASSETS.avatar} alt="" aria-hidden="true" />
          </div>
          <button className="teacher-avatar-camera" type="button" aria-label="ატვირთე ფოტო">
            <img src={ASSETS.camera} alt="" aria-hidden="true" />
          </button>
        </div>

        <form className="teacher-register-form" action="/register/teacher/city" method="get">
          {FIELDS.map((field) => (
            <label key={field.id} className="teacher-field">
              <span className="teacher-field-label">{field.label}</span>
              <span className="teacher-field-input">
                <img className="teacher-field-image" src={field.icon} alt="" aria-hidden="true" />
                <input
                  id={field.id}
                  name={field.id}
                  type={field.type ?? "text"}
                  autoComplete={field.autoComplete}
                />
              </span>
            </label>
          ))}

          <div className="teacher-pricing-grid">
            {PRICE_FIELDS.map((field) => (
              <label key={field.id} className="teacher-field">
                <span className="teacher-field-label">{field.label}</span>
                <span className="teacher-field-input">
                  <img className="teacher-field-image" src={field.icon} alt="" aria-hidden="true" />
                  <input id={field.id} name={field.id} type="text" autoComplete="off" />
                </span>
              </label>
            ))}
          </div>

          <label className="teacher-field">
            <span className="teacher-field-label">ახალი პაროლი</span>
            <span className="teacher-field-input">
              <img className="teacher-field-image" src={ASSETS.key} alt="" aria-hidden="true" />
              <input
                id="password"
                name="password"
                type="password"
                placeholder="************"
                autoComplete="new-password"
              />
            </span>
          </label>

          <label className="teacher-field">
            <span className="teacher-field-label">გაიმეორე პაროლი</span>
            <span className="teacher-field-input">
              <img className="teacher-field-image" src={ASSETS.key} alt="" aria-hidden="true" />
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="************"
                autoComplete="new-password"
              />
            </span>
          </label>

          <button className="primary-button teacher-register-submit" type="submit">
            <span className="button-text">დადასტურება</span>
            <img className="button-icon" src={ASSETS.arrow} alt="" aria-hidden="true" />
          </button>
        </form>

        <p className="teacher-register-login">
          <span>უკვე გაქვს ანგარიში?</span>
          <a href="/login?role=teacher">შესვლა</a>
        </p>
      </section>
    </main>
  );
}
