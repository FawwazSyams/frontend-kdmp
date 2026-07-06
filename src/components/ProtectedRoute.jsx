"use client";

import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.push("/login");
      } else if (allowedRoles && (!user.roles || !allowedRoles.some(role => user.roles.includes(role)))) {
        router.push("/unauthorized");
      }
    }
  }, [user, isLoading, router, allowedRoles]);

  if (isLoading || !user) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#4A7CC7] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (allowedRoles && (!user.roles || !allowedRoles.some(role => user.roles.includes(role)))) {
    return null;
  }

  return <>{children}</>;
}
