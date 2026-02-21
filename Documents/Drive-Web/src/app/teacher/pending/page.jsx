"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";

export default function TeacherPendingPage() {
  const { user, userProfile, loading, signOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/login?role=teacher");
        return;
      }
      if (userProfile?.type !== "teacher") {
        router.push("/");
        return;
      }
      // If approved, redirect to dashboard
      if (userProfile?.approvalStatus === "approved") {
        router.push("/teacher/home");
        return;
      }
    }
  }, [user, userProfile, loading, router]);

  const handleSignOut = async () => {
    await signOut();
    router.push("/login?role=teacher");
  };

  if (loading) {
    return (
      <div className="pending-page">
        <div className="pending-card">
          <p>იტვირთება...</p>
        </div>
      </div>
    );
  }

  if (!user || userProfile?.type !== "teacher") {
    return null;
  }

  const isRejected = userProfile?.approvalStatus === "rejected";

  return (
    <main className="pending-page">
      <img className="orb" src="/orb.png" alt="" aria-hidden="true" />

      <div className="auth-header" style={{ justifyContent: 'center' }}>
        <img className="logo" src="/logo.png" alt="Drive" />
      </div>

      <div className="pending-card">
        <div className="pending-icon">
          {isRejected ? (
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#e74c3c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          ) : (
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#2323b6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          )}
        </div>

        <h1 className="pending-title">
          {isRejected ? "რეგისტრაცია უარყოფილია" : "რეგისტრაცია განხილვის პროცესშია"}
        </h1>

        <p className="pending-message">
          {isRejected
            ? "სამწუხაროდ, თქვენი რეგისტრაცია უარყოფილია ადმინისტრატორის მიერ. გთხოვთ დაგვიკავშირდეთ დამატებითი ინფორმაციისთვის."
            : "თქვენი რეგისტრაცია წარმატებით გაიგზავნა. ადმინისტრატორი განიხილავს თქვენს განაცხადს და მალე მიიღებთ პასუხს."}
        </p>

        {!isRejected && (
          <div className="pending-status">
            <div className="pending-status-dot" />
            <span>მოლოდინის რეჟიმი</span>
          </div>
        )}

        <button className="pending-signout" type="button" onClick={handleSignOut}>
          გასვლა
        </button>
      </div>
    </main>
  );
}
