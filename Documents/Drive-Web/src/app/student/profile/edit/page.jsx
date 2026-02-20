'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { updatePassword } from 'firebase/auth';
import { storage } from '@/lib/firebase';
import { useAuth } from '@/lib/AuthContext';
import CarAvatar from '@/components/CarAvatar';

const ASSETS = {
  avatar: '/registration/avatar-placeholder.svg',
  camera: '/registration/icon-camera.svg',
  key: '/registration/icon-key.svg',
  eyeOff: '/visibility-off.png',
};

export default function StudentProfileEditPage() {
  const router = useRouter();
  const { user, userProfile, loading: authLoading, refreshProfile } = useAuth();

  const fileInputRef = useRef(null);
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    newPassword: '',
  });

  // Load user data when available
  useEffect(() => {
    if (userProfile) {
      setFormData({
        name: userProfile.name || userProfile.displayName || `${userProfile.firstName || ''} ${userProfile.lastName || ''}`.trim() || '',
        phone: userProfile.phone || userProfile.phoneNumber || '',
        newPassword: '',
      });
    } else if (user) {
      setFormData({
        name: user.displayName || '',
        phone: user.phoneNumber || '',
        newPassword: '',
      });
    }
  }, [user, userProfile]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError('');
    setSuccess('');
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

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      let photoURL = null;

      // Upload photo if a new one was selected
      if (photoFile) {
        setUploadingPhoto(true);
        try {
          const photoRef = ref(storage, `students/${user.uid}/profile.jpg`);
          await uploadBytes(photoRef, photoFile);
          photoURL = await getDownloadURL(photoRef);
        } catch (uploadErr) {
          console.error('Photo upload error:', uploadErr);
          setError('ფოტოს ატვირთვა ვერ მოხერხდა');
          setSaving(false);
          setUploadingPhoto(false);
          return;
        }
        setUploadingPhoto(false);
      }

      // Update password if provided
      if (formData.newPassword) {
        if (formData.newPassword.length < 6) {
          setError('პაროლი უნდა იყოს მინიმუმ 6 სიმბოლო');
          setSaving(false);
          setUploadingPhoto(false);
          return;
        }
        try {
          await updatePassword(user, formData.newPassword);
        } catch (passwordErr) {
          console.error('Password update error:', passwordErr);
          if (passwordErr.code === 'auth/requires-recent-login') {
            setError('პაროლის შესაცვლელად გთხოვთ ხელახლა შეხვიდეთ სისტემაში');
          } else {
            setError('პაროლის შეცვლა ვერ მოხერხდა');
          }
          setSaving(false);
          setUploadingPhoto(false);
          return;
        }
      }

      const updateData = {
        userId: user.uid,
        name: formData.name,
        phone: formData.phone,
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
        const successMsg = formData.newPassword
          ? 'პროფილი და პაროლი წარმატებით განახლდა'
          : 'პროფილი წარმატებით განახლდა';
        setSuccess(successMsg);
        setTimeout(() => {
          router.push('/student/profile');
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

  if (authLoading) {
    return (
      <main className="student-profile-edit-page">
        <section className="student-profile-edit-panel">
          <div style={{ textAlign: 'center', padding: '3rem' }}>იტვირთება...</div>
        </section>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="student-profile-edit-page">
        <section className="student-profile-edit-panel">
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <p>გთხოვთ შეხვიდეთ სისტემაში</p>
            <a href="/login">შესვლა</a>
          </div>
        </section>
      </main>
    );
  }

  const currentPhotoURL = photoPreview || userProfile?.photoURL || user?.photoURL;

  return (
    <main className="student-profile-edit-page">
      <section className="student-profile-edit-panel">
        <h1>რედაქტირება</h1>

        <div className="student-profile-edit-avatar-wrap">
          <div className="student-profile-edit-avatar-ring">
            {currentPhotoURL ? (
              <img src={currentPhotoURL} alt={formData.name} className="student-profile-edit-avatar" />
            ) : (
              <div className="student-profile-edit-avatar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#e0e7ff' }}>
                <CarAvatar id={user.uid} name={formData.name} size={100} />
              </div>
            )}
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
            className="student-profile-edit-camera"
            aria-label="პროფილის ფოტოს შეცვლა"
            onClick={() => fileInputRef.current?.click()}
          >
            <img src={ASSETS.camera} alt="" aria-hidden="true" />
          </button>
        </div>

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

        <form className="student-profile-edit-form" onSubmit={handleSubmit}>
          <label className="student-profile-edit-field">
            <span>მომხმარებელი</span>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="სახელი და გვარი"
            />
          </label>

          <label className="student-profile-edit-field">
            <span>ტელეფონი</span>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+995 5XX XXX XXX"
            />
          </label>

          <label className="student-profile-edit-field">
            <span>ახალი პაროლი (არასავალდებულო)</span>
            <div className="student-profile-edit-password">
              <img src={ASSETS.key} alt="" aria-hidden="true" className="student-profile-edit-key" />
              <input
                type={showPassword ? 'text' : 'password'}
                name="newPassword"
                value={formData.newPassword}
                onChange={handleChange}
                placeholder="ახალი პაროლი"
              />
              <button
                type="button"
                className="student-profile-edit-eye"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'პაროლის დამალვა' : 'პაროლის ჩვენება'}
              >
                <img src={ASSETS.eyeOff} alt="" aria-hidden="true" />
              </button>
            </div>
          </label>

          <button type="submit" className="student-profile-edit-submit" disabled={saving}>
            {uploadingPhoto ? 'ფოტო იტვირთება...' : saving ? 'ინახება...' : 'დადასტურება'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '16px' }}>
          <a href="/student/profile" style={{ color: '#666', fontSize: '14px' }}>უკან დაბრუნება</a>
        </div>
      </section>
    </main>
  );
}
