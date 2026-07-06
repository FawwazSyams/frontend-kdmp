"use client";

import { useAuth } from "@/context/AuthContext";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { 
  IconBuildingCommunity, 
  IconLayoutDashboard, 
  IconUsers, 
  IconCoin, 
  IconShoppingCart, 
  IconPackage, 
  IconChartBar, 
  IconUserCircle, 
  IconFileInvoice 
} from "@tabler/icons-react";

export default function Sidebar() {
  const { user } = useAuth();
  const pathname = usePathname();

  const menuUtama = [
    { name: "Dashboard", href: "/dashboard", icon: <IconLayoutDashboard size={18} stroke={1.5} />, roles: ["admin", "pengurus"] },
    { name: "Anggota", href: "/anggota", icon: <IconUsers size={18} stroke={1.5} />, roles: ["admin", "pengurus"] },
    { name: "Simpan Pinjam", href: "/simpan-pinjam", icon: <IconCoin size={18} stroke={1.5} />, roles: ["admin", "pengurus"] },
    { name: "POS / Kasir", href: "/pos", icon: <IconShoppingCart size={18} stroke={1.5} />, roles: ["kasir"] },
  ];

  const menuLanjutan = [
    { name: "Persediaan", href: "/persediaan", icon: <IconPackage size={18} stroke={1.5} />, roles: ["admin_gudang"] },
    { name: "Laporan", href: "/laporan", icon: <IconChartBar size={18} stroke={1.5} />, roles: ["admin", "pengurus"] },
    { name: "Portal Anggota", href: "/portal", icon: <IconUserCircle size={18} stroke={1.5} />, roles: ["anggota"] },
    { name: "Ajukan Pinjaman", href: "/pengajuan", icon: <IconFileInvoice size={18} stroke={1.5} />, roles: ["anggota"] },
  ];

  // Helper to check if user has at least one of the required roles
  const hasRole = (requiredRoles) => {
    if (!user || !user.roles) return false;
    return requiredRoles.some(role => user.roles.includes(role));
  };

  const filterMenu = (menu) => menu.filter(item => hasRole(item.roles));

  const filteredUtama = filterMenu(menuUtama);
  const filteredLanjutan = filterMenu(menuLanjutan);

  return (
    <aside className="w-[220px] bg-[#800000] fixed inset-y-0 left-0 flex flex-col z-20">
      
      {/* LOGO AREA */}
      <div className="pt-[20px] px-[16px] pb-[16px] border-b border-white/10 flex items-center gap-3">
        <div className="w-[32px] h-[32px] rounded-lg bg-white flex items-center justify-center shrink-0 overflow-hidden">
          <img src="/logo.png" alt="Logo" className="w-full h-full object-cover" />
        </div>
        <div className="flex flex-col">
          <span className="text-[#fff] text-[15px] font-medium leading-tight">Koperasi DMP</span>
          <span className="text-white/50 text-[11px] mt-[2px] leading-none">Desa Merah Putih</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        {/* NAV SECTION: UTAMA */}
        {filteredUtama.length > 0 && (
          <div className="mb-2">
            <div className="text-[10px] text-white/40 tracking-[0.08em] uppercase pt-2 px-[16px] pb-1 font-semibold">
              Utama
            </div>
            <nav className="flex flex-col">
              {filteredUtama.map((item) => {
                const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`flex items-center gap-[10px] py-[9px] px-[16px] text-[13px] transition-all duration-150 border-l-2 ${
                      isActive 
                        ? "bg-white/10 text-white border-white" 
                        : "text-white/70 border-transparent hover:bg-white/[0.08] hover:text-white"
                    }`}
                  >
                    {item.icon}
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        )}

        {/* NAV SECTION: LANJUTAN */}
        {filteredLanjutan.length > 0 && (
          <div className="mb-2">
            <div className="text-[10px] text-white/40 tracking-[0.08em] uppercase pt-2 px-[16px] pb-1 font-semibold">
              Lanjutan
            </div>
            <nav className="flex flex-col">
              {filteredLanjutan.map((item) => {
                const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`flex items-center gap-[10px] py-[9px] px-[16px] text-[13px] transition-all duration-150 border-l-2 ${
                      isActive 
                        ? "bg-white/10 text-white border-white" 
                        : "text-white/70 border-transparent hover:bg-white/[0.08] hover:text-white"
                    }`}
                  >
                    {item.icon}
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        )}
      </div>

      {/* SIDEBAR BOTTOM */}
      <div className="mt-auto p-[12px] border-t border-white/10">
        <div className="flex items-center gap-[10px] p-[8px] hover:bg-white/5 rounded-lg cursor-pointer transition-colors">
          <div className="w-[32px] h-[32px] rounded-full bg-[#800000] flex items-center justify-center shrink-0">
            <span className="text-white text-[12px] font-bold uppercase">
              {user?.username ? user.username.substring(0, 2) : "U"}
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[#fff] text-[13px] font-medium truncate">{user?.username || "User"}</span>
            <span className="text-white/50 text-[11px] capitalize truncate">
              {user?.roles ? user.roles.join(', ') : "Guest"} {user?.area ? `(${user.area})` : ''}
            </span>
          </div>
        </div>
      </div>
      
    </aside>
  );
}
