"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";

export default function TeacherLayout({ children }) {
  const { user, userProfile, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const isPendingPage = pathname === "/teacher/pending";

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.push("/login?role=teacher");
      return;
    }

    if (userProfile?.type !== "teacher") {
      router.push("/");
      return;
    }

    // If teacher is not approved and not already on pending page, redirect there
    if (!isPendingPage && userProfile?.approvalStatus !== "approved") {
      router.push("/teacher/pending");
      return;
    }

    // If teacher IS approved and on pending page, redirect to dashboard
    if (isPendingPage && userProfile?.approvalStatus === "approved") {
      router.push("/teacher/home");
      return;
    }
  }, [user, userProfile, loading, router, pathname, isPendingPage]);

  if (loading) {
    return (
      <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        fontSize: "18px",
      }}>
        იტვირთება...
      </div>
    );
  }

  if (!user || userProfile?.type !== "teacher") {
    return null;
  }

  // Block rendering of non-pending teacher pages if not approved
  if (!isPendingPage && userProfile?.approvalStatus !== "approved") {
    return null;
  }

  return <>{children}</>;
}
