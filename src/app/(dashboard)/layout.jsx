"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";

export default function DashboardLayout({ children }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const routeRoles = {
    '/dashboard': ['admin', 'pengurus'],
    '/anggota': ['admin', 'pengurus'],
    '/simpan-pinjam': ['admin', 'pengurus'],
    '/pos': ['kasir'],
    '/persediaan': ['admin_gudang'],
    '/laporan': ['admin', 'pengurus'],
    '/portal': ['anggota'],
    '/pengajuan': ['anggota'],
    '/progress': ['admin']
  };

  useEffect(() => {
    if (!isLoading) {
      if (!user && pathname !== "/login") {
        router.push("/login");
      } else if (user) {
        // Check role permission for this path
        const basePath = '/' + pathname.split('/')[1];
        const requiredRoles = routeRoles[basePath] || routeRoles[pathname];
        
        if (requiredRoles && !requiredRoles.some(role => user.roles.includes(role))) {
          // If they don't have access, redirect to unauthorized
          router.push("/unauthorized");
        }
      }
    }
  }, [user, isLoading, router, pathname]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-navy border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect in useEffect
  }

  return (
    <div className="flex h-screen overflow-hidden bg-white">
      <Sidebar />
      <div className="flex-1 flex flex-col ml-[220px] transition-all">
        <Topbar />
        <main 
          className="flex-1 overflow-y-auto p-[24px]"
          style={{ background: 'linear-gradient(180deg, #f6f9ff 0%, #f1f5fb 100%)' }}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
