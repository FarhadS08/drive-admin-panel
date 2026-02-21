'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '@/lib/firebase';
import { useAuth } from '@/lib/AuthContext';

const ASSETS = {
  avatar: '/registration/avatar-placeholder.svg',
  camera: '/registration/icon-camera.svg',
};

export default function TeacherProfileEditPage() {
  const router = useRouter();
  const { user, userProfile, loading: authLoading, refreshProfile } = useAuth();
  const fileInputRef = useRef(null);

  const [teacherData, setTeacherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    city: '',
    carType: '',
    lessonDuration: '45',
    cityPrice: '',
    morningPrice: '',
    about: '',
    gears: [],
    classTypes: [],
  });

  // Fetch teacher data
  useEffect(() => {
    async function fetchTeacher() {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const teacherQuery = query(
          collection(db, 'teachers'),
          where('uid', '==', user.uid)
        );
        const snapshot = await getDocs(teacherQuery);

        if (!snapshot.empty) {
          const data = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
          setTeacherData(data);

          setFormData({
            name: data.name || userProfile?.name || user.displayName || '',
            phone: data.phone || userProfile?.phone || '',
            city: data.city || '',
            carType: data.carType || data.car || '',
            lessonDuration: String(data.lessonDuration || 45),
            cityPrice: String(data.cityPrice || data.price || ''),
            morningPrice: String(data.morningPrice || ''),
            about: data.about || '',
            gears: data.gears || ['manual'],
            classTypes: data.classTypes || ['city'],
          });
        } else {
          // No teacher record, use user profile data
          setFormData((prev) => ({
            ...prev,
            name: userProfile?.name || user.displayName || '',
            phone: userProfile?.phone || '',
            city: userProfile?.city || '',
          }));
        }
      } catch (err) {
        console.error('Error fetching teacher data:', err);
      } finally {
        setLoading(false);
      }
    }

    if (!authLoading) {
      fetchTeacher();
    }
  }, [user, userProfile, authLoading]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError('');
    setSuccess('');
  };

  const handleGearToggle = (gear) => {
    setFormData((prev) => {
      const current = prev.gears;
      if (current.includes(gear)) {
        if (current.length === 1) return prev;
        return { ...prev, gears: current.filter((g) => g !== gear) };
      }
      return { ...prev, gears: [...current, gear] };
    });
  };

  const handleClassTypeToggle = (type) => {
    setFormData((prev) => {
      const current = prev.classTypes;
      if (current.includes(type)) {
        if (current.length === 1) return prev;
        return { ...prev, classTypes: current.filter((t) => t !== type) };
      }
      return { ...prev, classTypes: [...current, type] };
    });
  };

  const handlePhotoSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('გთხოვთ აირჩიოთ სურათი');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('სურათის ზომა არ უნდა აღემატებოდეს 5MB-ს');
      return;
    }

    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      setError('გთხოვთ შეხვიდეთ სისტემაში');
      return;
    }

    if (!formData.name.trim()) {
      setError('სახელი აუცილებელია');
      return;
    }

    if ((parseFloat(formData.cityPrice) || 0) > 50 || (parseFloat(formData.morningPrice) || 0) > 50) {
      setError('მაქსიმალური ფასი არის 50 ლარი');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      let photoURL = null;

      if (photoFile) {
        try {
          const photoRef = ref(storage, `teachers/${user.uid}/profile.jpg`);
          await uploadBytes(photoRef, photoFile);
          photoURL = await getDownloadURL(photoRef);
        } catch (uploadErr) {
          console.error('Photo upload error:', uploadErr);
          setError('ფოტოს ატვირთვა ვერ მოხერხდა');
          setSaving(false);
          return;
        }
      }

      const updateData = {
        userId: user.uid,
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        city: formData.city.trim(),
        carType: formData.carType.trim(),
        lessonDuration: parseInt(formData.lessonDuration) || 45,
        cityPrice: parseFloat(formData.cityPrice) || 0,
        morningPrice: parseFloat(formData.morningPrice) || 0,
        price: parseFloat(formData.cityPrice) || 0,
        about: formData.about.trim(),
        gears: formData.gears,
        classTypes: formData.classTypes,
      };

      if (photoURL) {
        updateData.photoURL = photoURL;
      }

      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData),
      });

      const result = await response.json();

      if (result.success) {
        await refreshProfile();
        setSuccess('პროფილი წარმატებით განახლდა');
        setTimeout(() => {
          router.push('/teacher/profile');
        }, 1500);
      } else {
        setError(result.error || 'განახლება ვერ მოხერხდა');
      }
    } catch (err) {
      console.error('Error updating profile:', err);
      setError('დაფიქსირდა შეცდომა');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || loading) {
    return (
      <main className="teacher-profile-edit-v2-page">
        <section className="teacher-profile-edit-v2-panel">
          <div style={{ textAlign: 'center', padding: '3rem' }}>იტვირთება...</div>
        </section>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="teacher-profile-edit-v2-page">
        <section className="teacher-profile-edit-v2-panel">
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <p>გთხოვთ შეხვიდეთ სისტემაში</p>
            <a href="/login?role=teacher">შესვლა</a>
          </div>
        </section>
      </main>
    );
  }

  const currentPhotoURL = photoPreview || teacherData?.photoURL || userProfile?.photoURL || ASSETS.avatar;
  const rating = teacherData?.rating || '5.0(0)';

  return (
    <main className="teacher-profile-edit-v2-page">
      <section className="teacher-profile-edit-v2-panel">
        <div className="teacher-profile-edit-v2-avatar-wrap">
          <div className="teacher-profile-edit-v2-avatar-ring">
            <img src={currentPhotoURL} alt={formData.name} className="teacher-profile-edit-v2-avatar" />
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoSelect}
            style={{ display: 'none' }}
          />
          <button
            type="button"
            className="teacher-profile-edit-v2-camera"
            aria-label="პროფილის ფოტოს შეცვლა"
            onClick={() => fileInputRef.current?.click()}
            style={{
              position: 'absolute', bottom: '8px', right: '8px',
              width: '48px', height: '48px', borderRadius: '50%',
              background: 'var(--brand, #2323b6)', border: 'none',
              cursor: 'pointer', display: 'flex', alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <img src={ASSETS.camera} alt="" aria-hidden="true" style={{ width: '20px', height: '20px', filter: 'brightness(10)' }} />
          </button>
        </div>

        <h1>{formData.name || 'ინსტრუქტორი'}</h1>
        <p className="teacher-profile-edit-v2-rating">
          <span>შეფასება</span>
          <strong>★ ★ ★ ★ ★</strong>
          <em>{rating}</em>
        </p>

        {error && (
          <div style={{ background: '#fee2e2', color: '#dc2626', padding: '12px', borderRadius: '8px', marginBottom: '16px', textAlign: 'center' }}>
            {error}
          </div>
        )}

        {success && (
          <div style={{ background: '#dcfce7', color: '#16a34a', padding: '12px', borderRadius: '8px', marginBottom: '16px', textAlign: 'center' }}>
            {success}
          </div>
        )}

        <form className="teacher-profile-edit-v2-form" onSubmit={handleSubmit}>
          <label className="teacher-profile-edit-v2-field">
            <span>სახელი და გვარი</span>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="სახელი და გვარი"
            />
          </label>

          <label className="teacher-profile-edit-v2-field">
            <span>მობილურის ნომერი</span>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+995 5XX XXX XXX"
            />
          </label>

          <label className="teacher-profile-edit-v2-field">
            <span>ქალაქი</span>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
              placeholder="ქალაქი"
            />
          </label>

          <label className="teacher-profile-edit-v2-field">
            <span>ავტომობილი</span>
            <input
              type="text"
              name="carType"
              value={formData.carType}
              onChange={handleChange}
              placeholder="მარკა და მოდელი"
            />
          </label>

          <label className="teacher-profile-edit-v2-field">
            <span>გაკვეთილის ხანგრძლივობა (წუთი)</span>
            <input
              type="number"
              name="lessonDuration"
              value={formData.lessonDuration}
              onChange={handleChange}
              min="15"
              max="120"
            />
          </label>

          <label className="teacher-profile-edit-v2-field">
            <span>ქალაქის ფასი (GEL)</span>
            <input
              type="number"
              name="cityPrice"
              value={formData.cityPrice}
              onChange={handleChange}
              min="0"
              max="50"
              placeholder="0"
            />
          </label>

          <label className="teacher-profile-edit-v2-field">
            <span>მოედნის ფასი (GEL)</span>
            <input
              type="number"
              name="morningPrice"
              value={formData.morningPrice}
              onChange={handleChange}
              min="0"
              max="50"
              placeholder="0"
            />
          </label>

          <label className="teacher-profile-edit-v2-field" style={{ gridColumn: '1 / -1' }}>
            <span>შესახებ</span>
            <textarea
              name="about"
              value={formData.about}
              onChange={handleChange}
              placeholder="მოკლე აღწერა..."
              rows={3}
              style={{ resize: 'vertical', fontFamily: 'inherit', padding: '16px', borderRadius: '12px', border: 'none', background: '#e5e6e9', fontSize: '14px', width: '100%', boxSizing: 'border-box' }}
            />
          </label>

          <div className="teacher-profile-edit-v2-field" style={{ gridColumn: '1 / -1' }}>
            <span style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: '#666' }}>გადაცემათა კოლოფი</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => handleGearToggle('manual')}
                style={{
                  padding: '10px 20px', borderRadius: '12px', border: 'none', cursor: 'pointer',
                  background: formData.gears.includes('manual') ? 'var(--brand, #2323b6)' : '#e5e6e9',
                  color: formData.gears.includes('manual') ? '#fff' : '#333', fontSize: '14px',
                }}
              >
                მექანიკა
              </button>
              <button
                type="button"
                onClick={() => handleGearToggle('automatic')}
                style={{
                  padding: '10px 20px', borderRadius: '12px', border: 'none', cursor: 'pointer',
                  background: formData.gears.includes('automatic') ? 'var(--brand, #2323b6)' : '#e5e6e9',
                  color: formData.gears.includes('automatic') ? '#fff' : '#333', fontSize: '14px',
                }}
              >
                ავტომატიკა
              </button>
            </div>
          </div>

          <div className="teacher-profile-edit-v2-field" style={{ gridColumn: '1 / -1' }}>
            <span style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: '#666' }}>გაკვეთილის ტიპი</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => handleClassTypeToggle('city')}
                style={{
                  padding: '10px 20px', borderRadius: '12px', border: 'none', cursor: 'pointer',
                  background: formData.classTypes.includes('city') ? 'var(--brand, #2323b6)' : '#e5e6e9',
                  color: formData.classTypes.includes('city') ? '#fff' : '#333', fontSize: '14px',
                }}
              >
                ქალაქი
              </button>
              <button
                type="button"
                onClick={() => handleClassTypeToggle('training')}
                style={{
                  padding: '10px 20px', borderRadius: '12px', border: 'none', cursor: 'pointer',
                  background: formData.classTypes.includes('training') ? 'var(--brand, #2323b6)' : '#e5e6e9',
                  color: formData.classTypes.includes('training') ? '#fff' : '#333', fontSize: '14px',
                }}
              >
                მოედანი
              </button>
            </div>
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <button type="submit" className="teacher-profile-edit-v2-submit" disabled={saving}>
              {saving ? 'ინახება...' : 'დადასტურება'}
            </button>
          </div>
        </form>

        <div style={{ textAlign: 'center', marginTop: '16px' }}>
          <a href="/teacher/profile" style={{ color: '#666', fontSize: '14px' }}>უკან დაბრუნება</a>
        </div>
      </section>
    </main>
  );
}
