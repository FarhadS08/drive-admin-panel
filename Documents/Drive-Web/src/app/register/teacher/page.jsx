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
  { id: "personalId", label: "პირადი ნომერი", icon: ASSETS.id, autoComplete: "off", inputMode: "numeric", maxLength: 11 },
  { id: "streetAddress", label: "მისამართი", icon: ASSETS.city, autoComplete: "street-address" },
  { id: "carBrand", label: "მანქანის მარკა", icon: ASSETS.car, autoComplete: "off", placeholder: "მაგ: Toyota" },
  { id: "carModel", label: "მანქანის მოდელი", icon: ASSETS.car, autoComplete: "off", placeholder: "მაგ: Corolla" },
];

const CAR_TYPE_OPTIONS = [
  { value: "Automatic", label: "\u10D0\u10D5\u10E2\u10DD\u10DB\u10D0\u10E2\u10D8\u10D9\u10D0" },
  { value: "Manual", label: "\u10DB\u10D4\u10E5\u10D0\u10DC\u10D8\u10D9\u10D0" },
  { value: "Both", label: "\u10DD\u10E0\u10D8\u10D5\u10D4" },
];

const TEACHING_TYPE_OPTIONS = [
  { value: "field", label: "\u10DB\u10DD\u10D4\u10D3\u10D0\u10DC\u10D8" },
  { value: "city", label: "\u10E5\u10D0\u10DA\u10D0\u10E5\u10D8" },
  { value: "both", label: "\u10DD\u10E0\u10D8\u10D5\u10D4" },
];

const PRICE_FIELDS = [
  { id: "fieldPrice", label: "\u10DB\u10DD\u10D4\u10D3\u10DC\u10D8\u10E1 \u10E4\u10D0\u10E1\u10D8", icon: ASSETS.clock },
  { id: "cityPrice", label: "\u10E5\u10D0\u10DA\u10D0\u10E5\u10D8\u10E1 \u10E4\u10D0\u10E1\u10D8", icon: ASSETS.clock }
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
      if (errors.photo) {
        setErrors(prev => ({ ...prev, photo: null }));
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
      if (errors.photo) {
        setErrors(prev => ({ ...prev, photo: null }));
      }
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    // Enforce numeric-only for personalId, fieldPrice, cityPrice, lessonDuration
    if (['personalId', 'fieldPrice', 'cityPrice', 'lessonDuration'].includes(name)) {
      if (value && !/^[0-9]*$/.test(value)) return;
    }

    setFormData(prev => ({ ...prev, [name]: value }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handlePillSelect = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Photo is required
    if (!photo) newErrors.photo = "ფოტოს ატვირთვა აუცილებელია";

    // Required text fields
    if (!formData.firstName?.trim()) newErrors.firstName = "სახელი აუცილებელია";
    if (!formData.lastName?.trim()) newErrors.lastName = "გვარი აუცილებელია";
    if (!formData.phone?.trim()) newErrors.phone = "ტელეფონის ნომერი აუცილებელია";
    if (!formData.personalId?.trim()) newErrors.personalId = "პირადი ნომერი აუცილებელია";
    if (!formData.streetAddress?.trim()) newErrors.streetAddress = "მისამართი აუცილებელია";
    if (!formData.birthDate?.trim()) newErrors.birthDate = "დაბადების თარიღი აუცილებელია";
    if (!formData.carBrand?.trim()) newErrors.carBrand = "მანქანის მარკა აუცილებელია";
    if (!formData.carModel?.trim()) newErrors.carModel = "მანქანის მოდელი აუცილებელია";

    // Pill button selections
    if (!formData.teachingType) newErrors.teachingType = "სწავლების ტიპი აუცილებელია";
    if (!formData.carType) newErrors.carType = "მანქანის ტიპი აუცილებელია";

    // Price validation - at least one required, max 50 GEL
    if (!formData.fieldPrice?.trim() && !formData.cityPrice?.trim()) {
      newErrors.fieldPrice = "მინიმუმ ერთი ფასი აუცილებელია";
    } else {
      if (formData.fieldPrice?.trim() && parseInt(formData.fieldPrice) > 50) {
        newErrors.fieldPrice = "მაქსიმალური ფასი არის 50 ლარი";
      }
      if (formData.cityPrice?.trim() && parseInt(formData.cityPrice) > 50) {
        newErrors.cityPrice = "მაქსიმალური ფასი არის 50 ლარი";
      }
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = "\u10DE\u10D0\u10E0\u10DD\u10DA\u10D8 \u10D0\u10E3\u10EA\u10D8\u10DA\u10D4\u10D1\u10D4\u10DA\u10D8\u10D0";
    } else if (formData.password.length < 6) {
      newErrors.password = "\u10DE\u10D0\u10E0\u10DD\u10DA\u10D8 \u10E3\u10DC\u10D3\u10D0 \u10E8\u10D4\u10D8\u10EA\u10D0\u10D5\u10D3\u10D4\u10E1 \u10DB\u10D8\u10DC\u10D8\u10DB\u10E3\u10DB 6 \u10E1\u10D8\u10DB\u10D1\u10DD\u10DA\u10DD\u10E1";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "\u10DE\u10D0\u10E0\u10DD\u10DA\u10D8\u10E1 \u10D3\u10D0\u10D3\u10D0\u10E1\u10E2\u10E3\u10E0\u10D4\u10D1\u10D0 \u10D0\u10E3\u10EA\u10D8\u10DA\u10D4\u10D1\u10D4\u10DA\u10D8\u10D0";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "\u10DE\u10D0\u10E0\u10DD\u10DA\u10D4\u10D1\u10D8 \u10D0\u10E0 \u10D4\u10DB\u10D7\u10EE\u10D5\u10D4\u10D5\u10D0";
    }

    // Phone validation (Georgian format - 9 digits)
    if (formData.phone && !/^[0-9]{9}$/.test(formData.phone.replace(/\s/g, ''))) {
      newErrors.phone = "\u10D0\u10E0\u10D0\u10E1\u10EC\u10DD\u10E0\u10D8 \u10E4\u10DD\u10E0\u10DB\u10D0\u10E2\u10D8 (\u10DB\u10D0\u10D2: 598932627)";
    }

    // Personal ID validation (exactly 11 digits, numeric only)
    if (formData.personalId && !/^[0-9]{11}$/.test(formData.personalId)) {
      newErrors.personalId = "\u10DE\u10D8\u10E0\u10D0\u10D3\u10D8 \u10DC\u10DD\u10DB\u10D4\u10E0\u10D8 \u10E3\u10DC\u10D3\u10D0 \u10E8\u10D4\u10D8\u10EA\u10D0\u10D5\u10D3\u10D4\u10E1 11 \u10EA\u10D8\u10E4\u10E0\u10E1";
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
      <div className="auth-header">
        <button className="back-button" type="button" onClick={() => router.push('/')} aria-label="უკან">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <img className="logo" src="/logo.png" alt="Drive" />
        <div className="auth-header-spacer" />
      </div>

      <section className="teacher-register-panel">
        <h1 className="teacher-register-title">
          <span>შეიყვანე </span>
          <span className="title-accent">მონაცემები</span>
        </h1>

        <div className="teacher-avatar-wrap">
          <div className="teacher-avatar-main" style={{ border: errors.photo ? '2px solid #ff4444' : undefined }}>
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
          {errors.photo && (
            <span style={{ color: '#ff4444', fontSize: '12px', marginTop: '4px', textAlign: 'center', display: 'block' }}>
              {errors.photo}
            </span>
          )}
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
                  inputMode={field.inputMode}
                  maxLength={field.maxLength}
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
            <span className="teacher-field-label">{"\u10D3\u10D0\u10D1\u10D0\u10D3\u10D4\u10D1\u10D8\u10E1 \u10D7\u10D0\u10E0\u10D8\u10E6\u10D8"}</span>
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

          {/* Teaching type pill buttons */}
          <div className="teacher-field">
            <span className="teacher-field-label">{"\u10E1\u10EC\u10D0\u10D5\u10DA\u10D4\u10D1\u10D8\u10E1 \u10E2\u10D8\u10DE\u10D8"}</span>
            <div className="teacher-pill-group">
              {TEACHING_TYPE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`teacher-pill${formData.teachingType === opt.value ? ' teacher-pill--active' : ''}`}
                  onClick={() => handlePillSelect('teachingType', opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {errors.teachingType && (
              <span style={{ color: '#ff4444', fontSize: '12px', marginTop: '4px' }}>
                {errors.teachingType}
              </span>
            )}
          </div>

          {/* Car type pill buttons */}
          <div className="teacher-field">
            <span className="teacher-field-label">{"\u10DB\u10D0\u10DC\u10E5\u10D0\u10DC\u10D8\u10E1 \u10E2\u10D8\u10DE\u10D8"}</span>
            <div className="teacher-pill-group">
              {CAR_TYPE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`teacher-pill${formData.carType === opt.value ? ' teacher-pill--active' : ''}`}
                  onClick={() => handlePillSelect('carType', opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {errors.carType && (
              <span style={{ color: '#ff4444', fontSize: '12px', marginTop: '4px' }}>
                {errors.carType}
              </span>
            )}
          </div>

          {/* Lesson duration with "წუთი" suffix */}
          <label className="teacher-field">
            <span className="teacher-field-label">{"\u10D2\u10D0\u10D9\u10D5\u10D4\u10D7\u10D8\u10DA\u10D8\u10E1 \u10EE\u10D0\u10DC\u10D2\u10EB\u10DA\u10D8\u10D5\u10DD\u10D1\u10D0"}</span>
            <span className="teacher-field-input">
              <img className="teacher-field-image" src={ASSETS.clock} alt="" aria-hidden="true" />
              <input
                id="lessonDuration"
                name="lessonDuration"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder=""
                value={formData.lessonDuration || ''}
                onChange={handleInputChange}
              />
              <span style={{ color: '#8e8e8e', fontSize: '14px', flexShrink: 0 }}>{"\u10EC\u10E3\u10D7\u10D8"}</span>
            </span>
          </label>

          {/* Price fields */}
          <div className="teacher-pricing-grid">
            {PRICE_FIELDS.map((field) => (
              <label key={field.id} className="teacher-field">
                <span className="teacher-field-label">{field.label}</span>
                <span className="teacher-field-input" style={{ borderColor: errors[field.id] ? '#ff4444' : undefined }}>
                  <img className="teacher-field-image" src={field.icon} alt="" aria-hidden="true" />
                  <input
                    id={field.id}
                    name={field.id}
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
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
          </div>

          <label className="teacher-field">
            <span className="teacher-field-label">{"\u10DE\u10D0\u10E0\u10DD\u10DA\u10D8"}</span>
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
            <span className="teacher-field-label">{"\u10D2\u10D0\u10D8\u10DB\u10D4\u10DD\u10E0\u10D4\u10D7 \u10DE\u10D0\u10E0\u10DD\u10DA\u10D8"}</span>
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
