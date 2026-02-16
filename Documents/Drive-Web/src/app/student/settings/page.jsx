'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import StudentDashboardHeader from '../components/StudentDashboardHeader';

export default function StudentSettingsPage() {
  const router = useRouter();
  const { user, userProfile } = useAuth();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setNotificationsEnabled(userProfile.notificationsEnabled !== false);
    }
  }, [userProfile]);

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
        setNotificationsEnabled(!newValue);
      } finally {
        setSaving(false);
      }
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await signOut(auth);
      router.push('/login');
    } catch (err) {
      console.error('Error logging out:', err);
      setLoggingOut(false);
    }
  };

  return (
    <main className="student-home-page student-settings-page">
      <StudentDashboardHeader activePage="settings" />

      <section className="student-settings-content" aria-label="Student settings">
        <div className="student-settings-grid">
          <div className="student-settings-column">
            <h2 className="student-settings-title">ანგარიშის მართვა</h2>
            <div className="student-settings-list">
              <div className="student-settings-item student-settings-item-switch">
                <span>შეტყობინებები {saving && '(ინახება...)'}</span>
                <button
                  type="button"
                  className={`student-settings-switch ${notificationsEnabled ? 'is-on' : ''}`}
                  onClick={handleNotificationToggle}
                  role="switch"
                  aria-checked={notificationsEnabled}
                  aria-label="შეტყობინებები"
                  disabled={saving}
                />
              </div>
              <a href="/student/profile/edit" className="student-settings-item" style={{ textDecoration: 'none', color: 'inherit' }}>
                <span>ანგარიშის რედაქტირება</span>
                <span style={{ color: '#999' }}>→</span>
              </a>
              <div className="student-settings-item" style={{ opacity: 0.5 }}>
                <span>ენის შეცვლა</span>
                <span style={{ color: '#999', fontSize: '12px' }}>მალე</span>
              </div>
            </div>
          </div>

          <div className="student-settings-column">
            <h2 className="student-settings-title">ინფორმაციის წყარო:</h2>
            <div className="student-settings-list">
              <a href="/student/terms" className="student-settings-item" style={{ textDecoration: 'none', color: 'inherit' }}>
                <span>ჩვენს შესახებ</span>
                <span style={{ color: '#999' }}>→</span>
              </a>
              <a href="mailto:support@drive.ge" className="student-settings-item" style={{ textDecoration: 'none', color: 'inherit' }}>
                <span>შენიშვნები</span>
                <span style={{ color: '#999' }}>→</span>
              </a>
            </div>
          </div>
        </div>

        <div className="student-settings-actions">
          <button
            type="button"
            className="student-settings-logout"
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
