"use client";

import { usePathname } from "next/navigation";
import { IconMapPin, IconSearch, IconBell, IconLogout } from "@tabler/icons-react";
import { useAuth } from "@/context/AuthContext";

export default function Topbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const getPageTitle = () => {
    if (pathname === '/dashboard') return "Dashboard";
    if (pathname.startsWith('/anggota')) return "Manajemen Anggota";
    if (pathname.startsWith('/simpan-pinjam')) return "Simpan Pinjam";
    if (pathname.startsWith('/pos')) return "POS / Kasir";
    if (pathname.startsWith('/persediaan')) return "Persediaan";
    if (pathname.startsWith('/laporan')) return "Laporan Keuangan";
    if (pathname.startsWith('/portal')) return "Portal Anggota";
    if (pathname.startsWith('/pengajuan')) return "Ajukan Pinjaman";
    return "Halaman Utama";
  };

  const getBreadcrumbs = () => {
    const title = getPageTitle();
    let sub = "";
    if (pathname === '/dashboard') sub = "Ringkasan";
    else if (pathname.startsWith('/anggota')) sub = "Daftar Anggota";
    else if (pathname.startsWith('/simpan-pinjam')) sub = "Transaksi";
    else if (pathname.startsWith('/pos')) sub = "Transaksi Penjualan";
    else if (pathname.startsWith('/persediaan')) sub = "Stok Barang";
    else if (pathname.startsWith('/laporan')) sub = "Laba Rugi";
    else if (pathname.startsWith('/portal')) sub = user?.username || "Profil";
    else if (pathname.startsWith('/pengajuan')) sub = "Form Pengajuan";

    if (sub) return `${title} / ${sub}`;
    return title;
  };

  return (
    <header className="h-[56px] bg-white border-b border-[#152340]/[0.06] flex items-center justify-between px-[24px] sticky top-0 z-10 shrink-0">
      
      {/* KIRI */}
      <div className="flex items-baseline">
        <h2 className="text-[16px] font-medium text-[#10253b]">
          {getPageTitle()}
        </h2>
        <span className="text-[12px] text-[#6b7a8a] ml-[8px]">
          {getBreadcrumbs()}
        </span>
      </div>

      {/* KANAN */}
      <div className="flex items-center gap-[12px]">
        <div className="bg-[#eaf5ff] text-[#185fa5] text-[12px] font-medium px-[10px] py-[4px] rounded-full flex items-center gap-[4px]">
          <IconMapPin size={12} stroke={2} />
          {user?.cabang?.nama_cabang || user?.area || "Semua Cabang"}
        </div>

        <button className="relative w-[36px] h-[36px] rounded-[10px] border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-colors">
          <IconBell size={16} stroke={2} />
          <span className="absolute top-[6px] right-[6px] w-[7px] h-[7px] bg-rose-500 rounded-full border-[1.5px] border-white"></span>
        </button>

        <div className="w-[32px] h-[32px] rounded-full bg-[#2E5FA3] flex items-center justify-center cursor-pointer hover:opacity-90 transition-opacity ml-1">
          <span className="text-white text-[12px] font-bold uppercase">
            {user?.username ? user.username.substring(0, 2) : "U"}
          </span>
        </div>

        <button 
          onClick={logout}
          title="Logout"
          className="ml-2 w-[36px] h-[36px] rounded-[10px] bg-red-50 text-red-500 hover:bg-red-500 hover:text-white flex items-center justify-center transition-colors shadow-sm"
        >
          <IconLogout size={18} stroke={2} />
        </button>
      </div>

    </header>
  );
}
