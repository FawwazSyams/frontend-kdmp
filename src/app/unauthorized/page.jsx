"use client";

import Link from "next/link";
import { IconShieldLock } from "@tabler/icons-react";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center p-8 bg-white rounded-2xl shadow-sm border border-slate-200 max-w-md w-full">
        <div className="w-16 h-16 bg-rose-100 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <IconShieldLock size={32} stroke={1.5} />
        </div>
        <h1 className="text-2xl font-bold text-slate-800 mb-2">Akses Ditolak</h1>
        <p className="text-slate-500 mb-8 text-sm">
          Maaf, Anda tidak memiliki hak akses (role) yang diperlukan untuk membuka halaman ini.
        </p>
        <Link 
          href="/dashboard"
          className="bg-[#1A2F5A] hover:bg-[#162647] text-white px-6 py-2.5 rounded-xl font-medium transition-colors inline-block"
        >
          Kembali ke Dashboard
        </Link>
      </div>
    </div>
  );
}
