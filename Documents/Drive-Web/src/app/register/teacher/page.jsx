"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const ASSETS = {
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
  { id: "carBrand", label: "მანქანის მარკა", icon: ASSETS.car, autoComplete: "off", placeholder: "მაგ: Toyota" },
  { id: "carModel", label: "მანქანის მოდელი", icon: ASSETS.car, autoComplete: "off", placeholder: "მაგ: Corolla" },
  { id: "schoolType", label: "სკოლის ტიპი", icon: ASSETS.school, autoComplete: "off" },
];

const DURATION_OPTIONS = [
  { value: "", label: "აირჩიეთ ხანგრძლივობა" },
  { value: "30", label: "30 წუთი" },
  { value: "45", label: "45 წუთი" },
  { value: "60", label: "1 საათი" },
  { value: "90", label: "1.5 საათი" },
  { value: "120", label: "2 საათი" },
];

const PRICE_FIELDS = [
  { id: "morningPrice", label: "დილის ფასი", icon: ASSETS.clock },
  { id: "cityPrice", label: "ქალაქის ფასი", icon: ASSETS.clock }
];

export default function TeacherRegistration() {
  const router = useRouter();
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(ASSETS.avatar);
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhoto(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Required fields
    if (!formData.firstName?.trim()) newErrors.firstName = "სახელი აუცილებელია";
    if (!formData.lastName?.trim()) newErrors.lastName = "გვარი აუცილებელია";
    if (!formData.phone?.trim()) newErrors.phone = "ტელეფონის ნომერი აუცილებელია";
    if (!formData.personalId?.trim()) newErrors.personalId = "პირადი ნომერი აუცილებელია";
    if (!formData.birthDate?.trim()) newErrors.birthDate = "დაბადების თარიღი აუცილებელია";
    if (!formData.carBrand?.trim()) newErrors.carBrand = "მანქანის მარკა აუცილებელია";
    if (!formData.carModel?.trim()) newErrors.carModel = "მანქანის მოდელი აუცილებელია";

    // Password validation
    if (!formData.password) {
      newErrors.password = "პაროლი აუცილებელია";
    } else if (formData.password.length < 6) {
      newErrors.password = "პაროლი უნდა შეიცავდეს მინიმუმ 6 სიმბოლოს";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "პაროლის დადასტურება აუცილებელია";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "პაროლები არ ემთხვევა";
    }

    // Phone validation (Georgian format)
    if (formData.phone && !/^[0-9]{9}$/.test(formData.phone.replace(/\s/g, ''))) {
      newErrors.phone = "არასწორი ფორმატი (მაგ: 598932627)";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      // Store registration data in sessionStorage for next steps
      const registrationData = {
        ...formData,
        photo: photo ? await fileToBase64(photo) : null,
      };

      sessionStorage.setItem('teacherRegistrationData', JSON.stringify(registrationData));

      // Navigate to city selection step
      router.push('/register/teacher/city');
    } catch (error) {
      console.error('Error:', error);
      setErrors({ submit: 'შეცდომა მოხდა. სცადეთ თავიდან.' });
    } finally {
      setLoading(false);
    }
  };

  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = error => reject(error);
    });
  };

  return (
    <main className="teacher-register-page">
      <section className="teacher-register-panel">
        <h1 className="teacher-register-title">
          <span>შეიყვანე </span>
          <span className="title-accent">მონაცემები</span>
        </h1>

        <div className="teacher-avatar-wrap">
          <div className="teacher-avatar-main">
            <img src={photoPreview} alt="" aria-hidden="true" />
          </div>
          <label className="teacher-avatar-camera" htmlFor="photo-upload">
            <img src={ASSETS.camera} alt="" aria-hidden="true" />
            <input
              id="photo-upload"
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              style={{ display: 'none' }}
            />
          </label>
        </div>

        <form className="teacher-register-form" onSubmit={handleSubmit}>
          {FIELDS.map((field) => (
            <label key={field.id} className="teacher-field">
              <span className="teacher-field-label">{field.label}</span>
              <span className="teacher-field-input" style={{ borderColor: errors[field.id] ? '#ff4444' : undefined }}>
                <img className="teacher-field-image" src={field.icon} alt="" aria-hidden="true" />
                <input
                  id={field.id}
                  name={field.id}
                  type={field.type ?? "text"}
                  autoComplete={field.autoComplete}
                  placeholder={field.placeholder}
                  value={formData[field.id] || ''}
                  onChange={handleInputChange}
                />
              </span>
              {errors[field.id] && (
                <span style={{ color: '#ff4444', fontSize: '12px', marginTop: '4px' }}>
                  {errors[field.id]}
                </span>
              )}
            </label>
          ))}

          {/* Birth date picker */}
          <label className="teacher-field">
            <span className="teacher-field-label">დაბადების თარიღი</span>
            <span className="teacher-field-input" style={{ borderColor: errors.birthDate ? '#ff4444' : undefined }}>
              <img className="teacher-field-image" src={ASSETS.calendar} alt="" aria-hidden="true" />
              <input
                id="birthDate"
                name="birthDate"
                type="date"
                autoComplete="bday"
                value={formData.birthDate || ''}
                onChange={handleInputChange}
                max={new Date().toISOString().split('T')[0]}
                min="1940-01-01"
                style={{ flex: 1, border: 0, outline: 0, background: 'transparent', fontSize: '14px', color: '#333' }}
              />
            </span>
            {errors.birthDate && (
              <span style={{ color: '#ff4444', fontSize: '12px', marginTop: '4px' }}>
                {errors.birthDate}
              </span>
            )}
          </label>

          {/* Lesson duration dropdown */}
          <label className="teacher-field">
            <span className="teacher-field-label">გაკვეთილის ხანგრძლივობა</span>
            <span className="teacher-field-input" style={{ borderColor: errors.lessonDuration ? '#ff4444' : undefined }}>
              <img className="teacher-field-image" src={ASSETS.clock} alt="" aria-hidden="true" />
              <select
                id="lessonDuration"
                name="lessonDuration"
                value={formData.lessonDuration || ''}
                onChange={handleInputChange}
                style={{ flex: 1, border: 0, outline: 0, background: 'transparent', fontSize: '14px', color: formData.lessonDuration ? '#333' : '#8e8e8e', cursor: 'pointer', appearance: 'none', WebkitAppearance: 'none' }}
              >
                {DURATION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <svg viewBox="0 0 24 24" aria-hidden="true" style={{ width: '18px', height: '18px', flexShrink: 0, color: '#8e8e8e' }}>
                <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            {errors.lessonDuration && (
              <span style={{ color: '#ff4444', fontSize: '12px', marginTop: '4px' }}>
                {errors.lessonDuration}
              </span>
            )}
          </label>

          <div className="teacher-pricing-grid">
            {PRICE_FIELDS.map((field) => (
              <label key={field.id} className="teacher-field">
                <span className="teacher-field-label">{field.label}</span>
                <span className="teacher-field-input">
                  <img className="teacher-field-image" src={field.icon} alt="" aria-hidden="true" />
                  <input
                    id={field.id}
                    name={field.id}
                    type="text"
                    autoComplete="off"
                    value={formData[field.id] || ''}
                    onChange={handleInputChange}
                  />
                </span>
              </label>
            ))}
          </div>

          <label className="teacher-field">
            <span className="teacher-field-label">ახალი პაროლი</span>
            <span className="teacher-field-input" style={{ borderColor: errors.password ? '#ff4444' : undefined }}>
              <img className="teacher-field-image" src={ASSETS.key} alt="" aria-hidden="true" />
              <input
                id="password"
                name="password"
                type="password"
                placeholder="************"
                autoComplete="new-password"
                value={formData.password || ''}
                onChange={handleInputChange}
              />
            </span>
            {errors.password && (
              <span style={{ color: '#ff4444', fontSize: '12px', marginTop: '4px' }}>
                {errors.password}
              </span>
            )}
          </label>

          <label className="teacher-field">
            <span className="teacher-field-label">გაიმეორე პაროლი</span>
            <span className="teacher-field-input" style={{ borderColor: errors.confirmPassword ? '#ff4444' : undefined }}>
              <img className="teacher-field-image" src={ASSETS.key} alt="" aria-hidden="true" />
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="************"
                autoComplete="new-password"
                value={formData.confirmPassword || ''}
                onChange={handleInputChange}
              />
            </span>
            {errors.confirmPassword && (
              <span style={{ color: '#ff4444', fontSize: '12px', marginTop: '4px' }}>
                {errors.confirmPassword}
              </span>
            )}
          </label>

          {errors.submit && (
            <div style={{ color: '#ff4444', textAlign: 'center', marginTop: '10px' }}>
              {errors.submit}
            </div>
          )}

          <button
            className="primary-button teacher-register-submit"
            type="submit"
            disabled={loading}
          >
            <span className="button-text">{loading ? 'იტვირთება...' : 'დადასტურება'}</span>
            <svg className="button-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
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
