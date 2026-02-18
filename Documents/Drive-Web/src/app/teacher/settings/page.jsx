"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";
import TeacherDashboardHeader from "../components/TeacherDashboardHeader";

export default function TeacherSettingsPage() {
  const router = useRouter();
  const { user, userProfile } = useAuth();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Load notification preference from user profile
  useEffect(() => {
    if (userProfile) {
      setNotificationsEnabled(userProfile.notificationsEnabled !== false);
    }
  }, [userProfile]);

  // Toggle notifications and save to Firestore
  const handleNotificationToggle = async () => {
    const newValue = !notificationsEnabled;
    setNotificationsEnabled(newValue);

    if (user) {
      setSaving(true);
      try {
        await fetch('/api/user/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user.uid,
            notificationsEnabled: newValue,
          }),
        });
      } catch (err) {
        console.error('Error saving notification preference:', err);
        setNotificationsEnabled(!newValue); // Revert on error
      } finally {
        setSaving(false);
      }
    }
  };

  // Handle logout with Firebase signOut
  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await signOut(auth);
      router.push('/login?role=teacher');
    } catch (err) {
      console.error('Error logging out:', err);
      setLoggingOut(false);
    }
  };

  return (
    <main className="teacher-dashboard-page teacher-settings-page">
      <TeacherDashboardHeader activePage="settings" />

      <section className="teacher-settings-content" aria-label="Teacher settings">
        <div className="teacher-settings-grid">
          <div className="teacher-settings-column">
            <h2 className="teacher-settings-title">ანგარიშის მართვა</h2>
            <div className="teacher-settings-list">
              <div className="teacher-settings-item teacher-settings-item-switch">
                <span>შეტყობინებები {saving && '(ინახება...)'}</span>
                <button
                  type="button"
                  className={`teacher-settings-switch ${notificationsEnabled ? "is-on" : ""}`}
                  onClick={handleNotificationToggle}
                  role="switch"
                  aria-checked={notificationsEnabled}
                  aria-label="შეტყობინებები"
                  disabled={saving}
                />
              </div>
              <a href="/teacher/profile/edit" className="teacher-settings-item">
                პროფილის რედაქტირება
              </a>
              <a href="/teacher/availability" className="teacher-settings-item">
                ხელმისაწვდომობა
              </a>
            </div>
          </div>

          <div className="teacher-settings-column">
            <h2 className="teacher-settings-title">სერვისის ინფორმაცია</h2>
            <div className="teacher-settings-list">
              <a href="/teacher/terms" className="teacher-settings-item" style={{ textDecoration: 'none', color: 'inherit' }}>
                ჩვენს შესახებ
              </a>
              <a href="mailto:support@drive.ge" className="teacher-settings-item" style={{ textDecoration: 'none', color: 'inherit' }}>
                შენიშვნები
              </a>
              <a href="/teacher/terms" className="teacher-settings-item" style={{ textDecoration: 'none', color: 'inherit' }}>
                წესები და პირობები
              </a>
            </div>
          </div>
        </div>

        <div className="teacher-settings-actions">
          <button
            type="button"
            className="teacher-settings-logout"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? 'გამოსვლა...' : 'ანგარიშიდან გასვლა'}
          </button>
        </div>

        {user && (
          <div style={{ textAlign: 'center', marginTop: '24px', color: '#999', fontSize: '12px' }}>
            შესული ხართ: {user.email || user.phoneNumber || user.uid}
          </div>
        )}
      </section>
    </main>
  );
}
