'use client';

import { useEffect } from 'react';
import { useAuth } from '@/lib/AuthContext';
import StudentDashboardHeader from '../components/StudentDashboardHeader';
import {
  requestNotificationPermission,
  onForegroundMessage,
  isNotificationSupported,
} from '@/services/notificationService';

const ASSETS = {
  hero: '/student-hero-clean2.png',
  categoriesMark: '/categories-mark.png',
};

const CATEGORY_ITEMS = [
  {
    id: 'city',
    title: 'ქალაქის',
    accent: 'გაკვეთილები',
    description: 'აირჩიე შენთვის მისაღები გრაფიკი',
    image: '/cone.png',
    href: '/student/classes/city',
  },
  {
    id: 'training',
    title: 'მოედნის',
    accent: 'გაკვეთილები',
    description: 'აირჩიე შენთვის მისაღები გრაფიკი',
    image: '/traffic-light.png',
    href: '/student/classes/training',
  },
];

export default function StudentHomePage() {
  const { user } = useAuth();

  useEffect(() => {
    if (!user?.uid) return;

    if (typeof window !== 'undefined' && isNotificationSupported()) {
      requestNotificationPermission(user.uid).catch((err) =>
        console.error('Notification permission error:', err)
      );

      const unsubscribe = onForegroundMessage((payload) => {
        console.log('Student foreground notification:', payload);
      });

      return () => {
        if (unsubscribe) unsubscribe();
      };
    }
  }, [user]);

  return (
    <main className="student-home-page">
      <StudentDashboardHeader activePage="home" />

      <section className="student-home-hero" aria-label="Coming soon">
        <img src={ASSETS.hero} alt="Coming Soon" loading="eager" />
      </section>

      <section className="student-home-categories" aria-label="Categories">
        <h2 className="student-home-categories-title">
          სასწავლო <span>კატეგორია</span>
          <img src={ASSETS.categoriesMark} alt="" aria-hidden="true" className="student-home-categories-mark" />
        </h2>

        <div className="student-home-category-grid">
          {CATEGORY_ITEMS.map((item) => (
            <article className="student-home-category-card" key={item.id}>
              <img src={item.image} className="category-icon-image" alt="" aria-hidden="true" />
              <div className="student-home-category-content">
                <h3>
                  {item.title} <span>{item.accent}</span>
                </h3>
                <p>{item.description}</p>
                <a href={item.href} className="student-home-category-link">
                  გადასვლა
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
