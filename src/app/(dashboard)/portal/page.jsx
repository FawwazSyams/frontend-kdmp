"use client";

import { useState, useEffect } from "react";
import axios from "@/lib/axios";

export default function PortalAnggotaPage() {
  const [member, setMember] = useState(null);
  const [simpananSummary, setSimpananSummary] = useState(null);
  const [pinjamanSummary, setPinjamanSummary] = useState(null);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // We hardcode the logged in user's member ID for now
  // In a real app this would come from the auth context user.id_anggota
  const idAnggota = 1;

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [anggotaRes, simpananRes, pinjamanRes] = await Promise.all([
        axios.get(`/anggota/${idAnggota}`),
        axios.get(`/simpanan/anggota/${idAnggota}`),
        axios.get(`/pinjaman/anggota/${idAnggota}`)
      ]);

      setMember(anggotaRes.data.data);
      setSimpananSummary(simpananRes.data.data.summary);
      setPinjamanSummary(pinjamanRes.data.data);

      // Gabungkan riwayat simpanan dan pinjaman
      let history = [];
      
      const simpananRiwayat = simpananRes.data.data.riwayat || [];
      simpananRiwayat.forEach(s => {
        history.push({
          id: `s-${s.id_simpanan}`,
          type: `Simpanan ${s.jenis.charAt(0).toUpperCase() + s.jenis.slice(1)}`,
          date: s.tanggal,
          amount: `+ Rp ${new Intl.NumberFormat('id-ID').format(s.jumlah)}`,
          color: "text-emerald-600",
          rawDate: new Date(s.tanggal).getTime()
        });
      });

      const pinjamanRiwayat = pinjamanRes.data.data.riwayat || [];
      pinjamanRiwayat.forEach(p => {
        history.push({
          id: `p-${p.id_pinjaman}`,
          type: `Pengajuan Pinjaman (${p.status})`,
          date: p.tanggal,
          amount: `Rp ${new Intl.NumberFormat('id-ID').format(p.jumlah)}`,
          color: p.status === 'disetujui' ? "text-amber-600" : "text-slate-500",
          rawDate: new Date(p.tanggal).getTime()
        });
      });

      history.sort((a, b) => b.rawDate - a.rawDate);
      setRecentTransactions(history.slice(0, 5));

    } catch (error) {
      console.error("Failed to fetch portal data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(number || 0);
  };

  if (isLoading) {
    return <div className="text-center p-10 text-slate-500">Memuat data portal...</div>;
  }

  return (
    <div className="flex justify-center pb-[40px]">
      <div className="w-full max-w-3xl space-y-[24px]">
        
        {/* Profile Card */}
        <div className="bg-white rounded-[16px] p-[24px] shadow-sm border border-slate-100 flex flex-col items-center sm:items-stretch sm:flex-row gap-[24px]">
          {/* Avatar Area */}
          <div className="flex-1 w-full flex items-center gap-[20px] pb-[20px] sm:pb-0 sm:border-b-0 border-b border-slate-100">
            <div className="w-[64px] h-[64px] rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-[22px] font-bold shrink-0">
              {member?.nama?.split(" ").map(n => n[0]).join("").substring(0, 2)}
            </div>
            <div>
              <h2 className="text-[18px] font-bold text-slate-800 mb-[4px]">{member?.nama}</h2>
              <p className="text-[13px] text-slate-500 mb-[8px]">No. Anggota: {member?.no_anggota}</p>
              <span className="inline-flex items-center px-[10px] py-[2px] rounded-md text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-100">
                Anggota {member?.status}
              </span>
            </div>
          </div>
        </div>

        {/* Balance Cards */}
        <div id="balance-cards" className="grid grid-cols-1 sm:grid-cols-2 gap-[16px]">
          <div className="bg-white rounded-[16px] p-[20px] shadow-sm border border-slate-100 text-center">
            <div className="text-[13px] font-medium text-slate-500 mb-[8px]">Total Simpanan</div>
            <div className="text-[24px] font-bold text-[#185fa5]">{formatRupiah(simpananSummary?.total)}</div>
          </div>
          <div className="bg-white rounded-[16px] p-[20px] shadow-sm border border-slate-100 text-center">
            <div className="text-[13px] font-medium text-slate-500 mb-[8px]">Sisa Pinjaman (Disetujui)</div>
            <div className="text-[24px] font-bold text-rose-600">{formatRupiah(pinjamanSummary?.sisa_pinjaman_aktif)}</div>
          </div>
        </div>

        {/* Action Grid */}
        <div className="grid grid-cols-2 gap-[16px]">
          <button 
            onClick={() => document.getElementById('balance-cards')?.scrollIntoView({ behavior: 'smooth' })}
            className="bg-white hover:bg-slate-50 text-slate-700 font-semibold text-[14px] py-[16px] rounded-[16px] shadow-sm border border-slate-100 transition-colors"
          >
            Cek Simpanan
          </button>
          <a href="/pengajuan" className="bg-white hover:bg-slate-50 text-slate-700 font-semibold text-[14px] py-[16px] rounded-[16px] shadow-sm border border-slate-100 transition-colors text-center block w-full">
            Ajukan Pinjaman
          </a>
          <button 
            onClick={() => document.getElementById('riwayat-terakhir')?.scrollIntoView({ behavior: 'smooth' })}
            className="bg-white hover:bg-slate-50 text-slate-700 font-semibold text-[14px] py-[16px] rounded-[16px] shadow-sm border border-slate-100 transition-colors"
          >
            Riwayat
          </button>
          <button 
            onClick={() => alert('Koperasi Serba Usaha Desa Merah Putih\nBerdiri sejak 2024\nMisi: Menyejahterakan anggota melalui simpan pinjam dan usaha bersama.')}
            className="bg-white hover:bg-slate-50 text-slate-700 font-semibold text-[14px] py-[16px] rounded-[16px] shadow-sm border border-slate-100 transition-colors"
          >
            Info Koperasi
          </button>
        </div>

        {/* Transaksi Terakhir */}
        <div id="riwayat-terakhir" className="bg-white rounded-[16px] shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-[24px] py-[16px] border-b border-slate-100">
            <h3 className="text-[14px] font-bold text-slate-800">Riwayat Terakhir</h3>
          </div>
          <div className="p-[24px] space-y-[20px]">
            {recentTransactions.length > 0 ? recentTransactions.map((trx, idx) => (
              <div key={trx.id} className={`flex justify-between items-center ${idx !== recentTransactions.length - 1 ? 'pb-[20px] border-b border-slate-50' : ''}`}>
                <div>
                  <div className="text-[14px] font-semibold text-slate-800 mb-[4px]">{trx.type}</div>
                  <div className="text-[12px] text-slate-500">{trx.date}</div>
                </div>
                <div className={`text-[14px] font-bold ${trx.color}`}>
                  {trx.amount}
                </div>
              </div>
            )) : (
              <div className="text-[13px] text-slate-400 text-center py-4">Belum ada riwayat transaksi.</div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
