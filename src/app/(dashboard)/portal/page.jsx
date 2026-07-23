"use client";

import { useState, useEffect } from "react";
import axios from "@/lib/axios";

export default function PortalAnggotaPage() {
  const [member, setMember] = useState(null);
  const [idAnggota, setIdAnggota] = useState(null);
  const [simpananSummary, setSimpananSummary] = useState(null);
  const [pinjamanSummary, setPinjamanSummary] = useState(null);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modal Simpanan
  const [isModalSimpananOpen, setIsModalSimpananOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState(null); // { message, type: 'success'|'error' }
  const [simpananForm, setSimpananForm] = useState({
    jenis: "sukarela",
    jumlah: "",
    tanggal: new Date().toISOString().split("T")[0],
  });

  // Modal Angsuran
  const [isModalAngsuranOpen, setIsModalAngsuranOpen] = useState(false);
  const [angsuranForm, setAngsuranForm] = useState({
    jumlah_bayar: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      // Ambil user yang sedang login untuk mendapatkan id_anggota yang benar
      const meRes = await axios.get('/me');
      const currentUser = meRes.data.data; // /me returns { data: user, ... }
      const currentIdAnggota = currentUser?.id_anggota;

      if (!currentIdAnggota) {
        console.error("User ini bukan anggota atau tidak memiliki id_anggota.");
        setIsLoading(false);
        return;
      }

      setIdAnggota(currentIdAnggota);

      const [anggotaRes, simpananRes, pinjamanRes] = await Promise.all([
        axios.get(`/anggota/${currentIdAnggota}`),
        axios.get(`/simpanan/anggota/${currentIdAnggota}`),
        axios.get(`/pinjaman/anggota/${currentIdAnggota}`)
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

  const submitSimpanan = async (e) => {
    e.preventDefault();
    if (!simpananForm.jumlah || parseInt(simpananForm.jumlah) <= 0) {
      setNotification({ message: "Jumlah simpanan harus lebih dari 0.", type: "error" });
      return;
    }

    setIsSubmitting(true);
    try {
      await axios.post('/simpanan', {
        id_anggota: idAnggota,
        jenis: simpananForm.jenis,
        jumlah: parseInt(simpananForm.jumlah),
        tanggal: simpananForm.tanggal,
      });

      setIsModalSimpananOpen(false);
      setSimpananForm({ jenis: "sukarela", jumlah: "", tanggal: new Date().toISOString().split("T")[0] });
      setNotification({ message: `Setoran simpanan ${simpananForm.jenis} sebesar Rp ${new Intl.NumberFormat('id-ID').format(simpananForm.jumlah)} berhasil dicatat!`, type: "success" });
      fetchData(); // Reload data
    } catch (error) {
      setNotification({ message: error.response?.data?.message || "Gagal menyimpan transaksi. Silakan coba lagi.", type: "error" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitAngsuran = async (e) => {
    e.preventDefault();
    if (!angsuranForm.jumlah_bayar || parseInt(angsuranForm.jumlah_bayar) < 1000) {
      setNotification({ message: "Nominal bayar tidak valid.", type: "error" });
      return;
    }

    setIsSubmitting(true);
    try {
      await axios.post(`/pinjaman/${activePinjaman.id_pinjaman}/angsuran`, {
        jumlah_bayar: parseInt(angsuranForm.jumlah_bayar),
      });

      setIsModalAngsuranOpen(false);
      setAngsuranForm({ jumlah_bayar: "" });
      setNotification({ message: `Pembayaran angsuran berhasil dicatat!`, type: "success" });
      fetchData(); // Reload data
    } catch (error) {
      setNotification({ message: error.response?.data?.message || "Gagal memproses angsuran.", type: "error" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(number || 0);
  };

  if (isLoading) {
    return <div className="text-center p-10 text-slate-500">Memuat data portal...</div>;
  }

  const activePinjaman = pinjamanSummary?.riwayat?.find(p => ['pending', 'disetujui', 'berjalan', 'menunggak'].includes(p.status));
  const canAjukan = !activePinjaman;
  const canBayarAngsuran = activePinjaman && ['disetujui', 'berjalan', 'menunggak'].includes(activePinjaman.status);

  return (
    <div className="flex justify-center pb-[40px]">
      <div className="w-full max-w-3xl space-y-[24px]">
        
        {/* Profile Card */}
        <div className="bg-white rounded-[16px] p-[24px] shadow-sm border border-slate-100 flex flex-col items-center sm:items-stretch sm:flex-row gap-[24px]">
          {/* Avatar Area */}
          <div className="flex-1 w-full flex items-center gap-[20px] pb-[20px] sm:pb-0 sm:border-b-0 border-b border-slate-100">
            <div className="w-[64px] h-[64px] rounded-full bg-red-50 text-red-700 flex items-center justify-center text-[22px] font-bold shrink-0">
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
        <div id="balance-cards" className="grid grid-cols-1 sm:grid-cols-3 gap-[16px]">
          <div className="bg-white rounded-[16px] p-[20px] shadow-sm border border-slate-100 text-center">
            <div className="text-[12px] font-medium text-slate-500 mb-[4px]">Simpanan Pokok</div>
            <div className="text-[20px] font-bold text-slate-800">{formatRupiah(simpananSummary?.pokok)}</div>
          </div>
          <div className="bg-white rounded-[16px] p-[20px] shadow-sm border border-slate-100 text-center">
            <div className="text-[12px] font-medium text-slate-500 mb-[4px]">Simpanan Wajib</div>
            <div className="text-[20px] font-bold text-slate-800">{formatRupiah(simpananSummary?.wajib)}</div>
          </div>
          <div className="bg-white rounded-[16px] p-[20px] shadow-sm border border-slate-100 text-center">
            <div className="text-[12px] font-medium text-slate-500 mb-[4px]">Simpanan Sukarela</div>
            <div className="text-[20px] font-bold text-slate-800">{formatRupiah(simpananSummary?.sukarela)}</div>
          </div>
        </div>

        {/* Total Simpanan & Sisa Pinjaman */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-[16px]">
          <div className="bg-gradient-to-br from-red-700 to-red-900 rounded-[16px] p-[20px] shadow-sm text-center">
            <div className="text-[12px] font-medium text-red-100 mb-[4px]">Total Simpanan</div>
            <div className="text-[24px] font-bold text-white">{formatRupiah(simpananSummary?.total)}</div>
          </div>
          <div className="bg-white rounded-[16px] p-[20px] shadow-sm border border-slate-100 text-center">
            <div className="text-[12px] font-medium text-slate-500 mb-[4px]">Sisa Pinjaman Aktif</div>
            <div className="text-[24px] font-bold text-rose-600">{formatRupiah(pinjamanSummary?.sisa_pinjaman_aktif)}</div>
          </div>
        </div>

        {/* Action Grid */}
        <div className="grid grid-cols-2 gap-[16px]">
          <button
            onClick={() => setIsModalSimpananOpen(true)}
            className="bg-red-800 hover:bg-red-700 text-white font-semibold text-[14px] py-[16px] rounded-[16px] shadow-sm transition-colors col-span-2 sm:col-span-1"
          >
            💰 Setor Simpanan
          </button>
          {canAjukan ? (
            <a href="/pengajuan" className="bg-white hover:bg-slate-50 text-slate-700 font-semibold text-[14px] py-[16px] rounded-[16px] shadow-sm border border-slate-100 transition-colors text-center block w-full col-span-2 sm:col-span-1">
              📋 Ajukan Pinjaman
            </a>
          ) : canBayarAngsuran ? (
            <button
              onClick={() => {
                setAngsuranForm({ jumlah_bayar: activePinjaman.angsuran_per_bulan || '' });
                setIsModalAngsuranOpen(true);
              }}
              className="bg-amber-500 hover:bg-amber-600 text-white font-semibold text-[14px] py-[16px] rounded-[16px] shadow-sm transition-colors col-span-2 sm:col-span-1"
            >
              💸 Bayar Angsuran
            </button>
          ) : (
            <button disabled className="bg-slate-100 text-slate-400 font-semibold text-[14px] py-[16px] rounded-[16px] shadow-sm border border-slate-200 cursor-not-allowed col-span-2 sm:col-span-1">
              ⏳ Pinjaman Diproses
            </button>
          )}
          <button 
            onClick={() => document.getElementById('riwayat-terakhir')?.scrollIntoView({ behavior: 'smooth' })}
            className="bg-white hover:bg-slate-50 text-slate-700 font-semibold text-[14px] py-[16px] rounded-[16px] shadow-sm border border-slate-100 transition-colors"
          >
            📜 Riwayat
          </button>
          <button 
            onClick={() => alert('Koperasi Serba Usaha Desa Merah Putih\nBerdiri sejak 2024\nMisi: Menyejahterakan anggota melalui simpan pinjam dan usaha bersama.')}
            className="bg-white hover:bg-slate-50 text-slate-700 font-semibold text-[14px] py-[16px] rounded-[16px] shadow-sm border border-slate-100 transition-colors"
          >
            ℹ️ Info Koperasi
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

      {/* Modal Setor Simpanan */}
      {isModalSimpananOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-[20px]">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => !isSubmitting && setIsModalSimpananOpen(false)}></div>
          <div className="bg-white w-full max-w-md rounded-[20px] shadow-xl relative z-10 overflow-hidden">
            
            {/* Header */}
            <div className="px-[24px] py-[20px] border-b border-slate-100 flex justify-between items-center bg-red-800">
              <h2 className="text-[18px] font-bold text-white">Setor Simpanan</h2>
              <button
                onClick={() => !isSubmitting && setIsModalSimpananOpen(false)}
                className="text-red-200 hover:text-white transition-colors p-[4px] rounded-full hover:bg-red-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={submitSimpanan} className="p-[24px] space-y-[20px]">
              
              {/* Info Anggota */}
              <div className="bg-slate-50 rounded-[12px] p-[16px] flex items-center gap-[12px]">
                <div className="w-[40px] h-[40px] rounded-full bg-red-100 text-red-700 flex items-center justify-center font-bold text-[14px] shrink-0">
                  {member?.nama?.split(" ").map(n => n[0]).join("").substring(0, 2)}
                </div>
                <div>
                  <div className="text-[14px] font-bold text-slate-800">{member?.nama}</div>
                  <div className="text-[12px] text-slate-500">{member?.no_anggota}</div>
                </div>
              </div>

              {/* Jenis Simpanan */}
              <div>
                <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Jenis Simpanan <span className="text-red-500">*</span></label>
                <div className="grid grid-cols-3 gap-[8px]">
                  {['sukarela', 'wajib', 'pokok'].map((jenis) => (
                    <button
                      key={jenis}
                      type="button"
                      onClick={() => setSimpananForm({ ...simpananForm, jenis })}
                      className={`py-[12px] rounded-[10px] text-[13px] font-semibold border transition-all capitalize ${
                        simpananForm.jenis === jenis
                          ? 'bg-red-800 text-white border-red-800 shadow-sm'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {jenis}
                    </button>
                  ))}
                </div>
              </div>

              {/* Jumlah */}
              <div>
                <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Jumlah Setor (Rp) <span className="text-red-500">*</span></label>
                <input
                  type="number"
                  required
                  min="1000"
                  value={simpananForm.jumlah}
                  onChange={(e) => setSimpananForm({ ...simpananForm, jumlah: e.target.value })}
                  className="w-full bg-white border border-slate-200 rounded-[12px] px-[16px] py-[12px] text-[14px] text-slate-800 focus:outline-none focus:border-red-800 focus:ring-1 focus:ring-red-800 transition-all shadow-sm"
                  placeholder="Contoh: 50000"
                />
                {simpananForm.jumlah > 0 && (
                  <p className="text-[12px] text-slate-500 mt-[6px]">
                    = {formatRupiah(simpananForm.jumlah)}
                  </p>
                )}
              </div>

              {/* Tanggal */}
              <div>
                <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Tanggal Setor</label>
                <input
                  type="date"
                  value={simpananForm.tanggal}
                  onChange={(e) => setSimpananForm({ ...simpananForm, tanggal: e.target.value })}
                  className="w-full bg-white border border-slate-200 rounded-[12px] px-[16px] py-[12px] text-[14px] text-slate-800 focus:outline-none focus:border-red-800 focus:ring-1 focus:ring-red-800 transition-all shadow-sm"
                />
              </div>

              {/* Summary Box */}
              {simpananForm.jumlah > 0 && (
                <div className="bg-red-50 border border-red-100 rounded-[12px] p-[16px]">
                  <div className="text-[12px] text-red-600 font-semibold mb-[4px]">Ringkasan Setoran</div>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-slate-600">Jenis:</span>
                    <span className="font-semibold capitalize text-slate-800">{simpananForm.jenis}</span>
                  </div>
                  <div className="flex justify-between text-[13px] mt-[4px]">
                    <span className="text-slate-600">Jumlah:</span>
                    <span className="font-bold text-red-800">{formatRupiah(simpananForm.jumlah)}</span>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-[12px] pt-[4px]">
                <button
                  type="button"
                  onClick={() => setIsModalSimpananOpen(false)}
                  disabled={isSubmitting}
                  className="flex-1 py-[12px] rounded-[10px] text-[13px] font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-red-800 hover:bg-red-700 text-white py-[12px] rounded-[10px] text-[13px] font-semibold transition-colors shadow-sm"
                >
                  {isSubmitting ? 'Memproses...' : 'Setor Sekarang'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Bayar Angsuran */}
      {isModalAngsuranOpen && activePinjaman && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-[20px]">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => !isSubmitting && setIsModalAngsuranOpen(false)}></div>
          <div className="bg-white w-full max-w-md rounded-[20px] shadow-xl relative z-10 overflow-hidden">
            
            {/* Header */}
            <div className="px-[24px] py-[20px] border-b border-slate-100 flex justify-between items-center bg-amber-600">
              <h2 className="text-[18px] font-bold text-white">Bayar Angsuran</h2>
              <button
                onClick={() => !isSubmitting && setIsModalAngsuranOpen(false)}
                className="text-amber-200 hover:text-white transition-colors p-[4px] rounded-full hover:bg-amber-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={submitAngsuran} className="p-[24px] space-y-[20px]">
              {/* Info Pinjaman */}
              <div className="bg-slate-50 rounded-[12px] p-[16px]">
                <div className="text-[12px] font-bold text-slate-500 mb-[8px]">Detail Tagihan</div>
                <div className="flex justify-between items-center text-[13px] mb-[4px]">
                  <span className="text-slate-600">Sisa Pinjaman:</span>
                  <span className="font-semibold text-rose-600">{formatRupiah(activePinjaman.sisa_pinjaman)}</span>
                </div>
                <div className="flex justify-between items-center text-[13px]">
                  <span className="text-slate-600">Tagihan per Bulan:</span>
                  <span className="font-semibold text-slate-800">{formatRupiah(activePinjaman.angsuran_per_bulan)}</span>
                </div>
              </div>

              {/* Input Jumlah Bayar */}
              <div>
                <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Nominal Pembayaran (Rp) <span className="text-red-500">*</span></label>
                <input
                  type="number"
                  required
                  min="1000"
                  value={angsuranForm.jumlah_bayar}
                  onChange={(e) => setAngsuranForm({ ...angsuranForm, jumlah_bayar: e.target.value })}
                  className="w-full bg-white border border-slate-200 rounded-[12px] px-[16px] py-[12px] text-[14px] text-slate-800 focus:outline-none focus:border-amber-600 focus:ring-1 focus:ring-amber-600 transition-all shadow-sm"
                  placeholder="Masukkan kelipatan angsuran"
                />
                <p className="text-[11px] text-slate-500 mt-[6px]">
                  * Nominal harus kelipatan tagihan bulanan atau sejumlah sisa pelunasan keseluruhan.
                </p>
                {angsuranForm.jumlah_bayar > 0 && (
                  <p className="text-[12px] font-semibold text-amber-700 mt-[4px]">
                    = {formatRupiah(angsuranForm.jumlah_bayar)}
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-[12px] pt-[4px]">
                <button
                  type="button"
                  onClick={() => setIsModalAngsuranOpen(false)}
                  disabled={isSubmitting}
                  className="flex-1 py-[12px] rounded-[10px] text-[13px] font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-amber-600 hover:bg-amber-500 text-white py-[12px] rounded-[10px] text-[13px] font-semibold transition-colors shadow-sm"
                >
                  {isSubmitting ? 'Memproses...' : 'Bayar Angsuran'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Notifikasi Modal */}
      {notification && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-[20px]">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setNotification(null)}></div>
          <div className="bg-white w-full max-w-sm rounded-[20px] shadow-xl relative z-10 p-[24px] flex flex-col items-center text-center">
            <div className={`w-[56px] h-[56px] rounded-full flex items-center justify-center text-[24px] mb-[16px] ${
              notification.type === 'success' ? 'bg-emerald-100' : 'bg-rose-100'
            }`}>
              {notification.type === 'success' ? '✅' : '❌'}
            </div>
            <h2 className="text-[16px] font-bold text-slate-800 mb-[8px]">
              {notification.type === 'success' ? 'Berhasil!' : 'Gagal!'}
            </h2>
            <p className="text-[13px] text-slate-500 mb-[24px]">{notification.message}</p>
            <button
              onClick={() => setNotification(null)}
              className="w-full bg-red-800 hover:bg-red-700 text-white py-[10px] rounded-[10px] text-[14px] font-semibold transition-colors"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
