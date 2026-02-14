"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getBookingHistory, toggleWorkingStatus } from "@/services/teacherService";
import TeacherDashboardHeader from "../components/TeacherDashboardHeader";
import ProtectedRoute from "@/components/ProtectedRoute";

const ASSETS = {
  avatar: "/registration/avatar-placeholder.svg",
  cone: "/traffic-light.png",
  traffic: "/cone.png"
};

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4 10.7 12 4l8 6.7v8a1 1 0 0 1-1 1h-5v-5.2h-4V20H5a1 1 0 0 1-1-1z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GearIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="3.4" fill="none" stroke="currentColor" strokeWidth="2" />
      <path
        d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.7 5.7l1.6 1.6M16.7 16.7l1.6 1.6M18.3 5.7l-1.6 1.6M7.3 16.7l-1.6 1.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BookmarkIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M7 3h10a1 1 0 0 1 1 1v16l-6-3.5L6 20V4a1 1 0 0 1 1-1z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HistoryIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4.8 10H2l2.8-2.8V10Zm0 0a8 8 0 1 1-1 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12 8v4l2.6 1.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 3 4.8 6v5.3c0 4.2 2.9 8 7.2 9.6 4.3-1.6 7.2-5.4 7.2-9.6V6z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="m9.4 12 1.8 1.8 3.6-3.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const NAV_ITEMS = [
  { label: "მთავარი", href: "/teacher/home", icon: HomeIcon },
  { label: "პარამეტრები", href: "/teacher/settings", active: true, icon: GearIcon },
  { label: "გეგმები", href: "/teacher/plans", icon: BookmarkIcon },
  { label: "ისტორიები", href: "/teacher/history", icon: HistoryIcon },
  { label: "პოლიტიკა", href: "/teacher/terms", icon: ShieldIcon }
];

function TeacherProfilePageContent() {
  const { user, userData } = useAuth();
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isWorking, setIsWorking] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    if (userData) {
      setIsWorking(userData.isWorking || false);
    }
  }, [userData]);

  useEffect(() => {
    const fetchBookings = async () => {
      if (!user) return;

      try {
        const { bookings } = await getBookingHistory(user.uid, 7); // Last 7 days
        setRecentBookings(bookings.slice(0, 2)); // Show only 2 most recent
      } catch (error) {
        console.error('Error fetching bookings:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [user]);

  const handleToggleStatus = async (working) => {
    if (updatingStatus || !user) return;

    setUpdatingStatus(true);
    try {
      await toggleWorkingStatus(user.uid, working);
      setIsWorking(working);
    } catch (error) {
      console.error('Error updating status:', error);
      alert('სტატუსის შეცვლა ვერ მოხერხდა');
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (!userData) {
    return <div>იტვირთება...</div>;
  }

  const fullName = `${userData.firstname || ''} ${userData.lastname || ''}`.trim() || 'მასწავლებელი';
  const phone = userData.phone ? `+995 ${userData.phone}` : '';
  const photoURL = userData.photoURL || ASSETS.avatar;
  const city = userData.city || 'თბილისი';
  const carType = userData.carType || 'მანქანა';

  return (
    <main className="teacher-dashboard-page teacher-profile-page">
      <TeacherDashboardHeader navItems={NAV_ITEMS} searchId="teacher-profile-search" />

      <section className="teacher-profile-page-content">
        <div className="teacher-profile-page-head">
          <div className="teacher-profile-page-avatar">
            <img src={photoURL} alt={fullName} />
          </div>
          <h1>{fullName}</h1>
          <p>{phone}</p>
          <div className="teacher-profile-page-rating">
            <span>★ ★ ★ ★ ★</span>
            <strong>5.0(100)</strong>
          </div>
          <a href="/teacher/profile/edit" className="teacher-profile-page-edit">
            რედაქტირება
          </a>
        </div>

        <div className="teacher-profile-page-grid">
          <article className="teacher-profile-page-card">
            <h2>პროფილის ინფორმაცია</h2>
            <ul>
              <li>
                <span>ქალაქი</span>
                <strong>{city}</strong>
              </li>
              <li>
                <span>ავტომობილი</span>
                <strong>{carType}</strong>
              </li>
              <li>
                <span>გადაცემათა კოლოფი</span>
                <strong>{userData.carType === 'Automatic' ? 'ავტომატიკა' : 'მექანიკა'}</strong>
              </li>
              <li>
                <span>კატეგორია</span>
                <strong>B კატეგორია</strong>
              </li>
            </ul>
          </article>

          <article className="teacher-profile-page-card">
            <h2>სტატუსი</h2>
            <div className="teacher-profile-page-status">
              <button
                className={isWorking ? "is-on" : ""}
                type="button"
                onClick={() => handleToggleStatus(true)}
                disabled={updatingStatus}
              >
                ვმუშაობ
              </button>
              <button
                className={!isWorking ? "is-on" : ""}
                type="button"
                onClick={() => handleToggleStatus(false)}
                disabled={updatingStatus}
              >
                ვისვენებ
              </button>
            </div>
            <p>სამუშაო საათები: 09:00 - 18:00</p>
          </article>
        </div>

        <section className="teacher-profile-page-history">
          <div className="teacher-profile-page-history-head">
            <h2>ბოლო გაკვეთილები</h2>
            <a href="/teacher/history">სრულად ნახვა</a>
          </div>

          <div className="teacher-history-row">
            {loading ? (
              <p>იტვირთება...</p>
            ) : recentBookings.length === 0 ? (
              <p>გაკვეთილები არ მოიძებნა</p>
            ) : (
              recentBookings.map((booking) => {
                const isCity = booking.classType === 'city';
                return (
                  <article key={booking.id} className="teacher-history-card">
                    <div className={`teacher-history-icon ${isCity ? 'is-blue' : 'is-green'}`}>
                      <img src={isCity ? ASSETS.traffic : ASSETS.cone} alt="" aria-hidden="true" />
                    </div>
                    <div className="teacher-history-text">
                      <h4>{booking.studentName}</h4>
                      <p>{booking.date}; {booking.times?.[0] || ''}</p>
                    </div>
                    <span className={`teacher-history-price ${isCity ? 'is-blue' : 'is-green'}`}>
                      {booking.totalPrice || booking.price} ₾
                    </span>
                  </article>
                );
              })
            )}
          </div>
        </section>
      </section>
    </main>
  );
}

export default function TeacherProfilePage() {
  return (
    <ProtectedRoute requiredRole="teacher">
      <TeacherProfilePageContent />
    </ProtectedRoute>
  );
}
