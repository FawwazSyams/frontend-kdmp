'use client';

import React, { useState, useEffect } from 'react';
import { CreditCard, History, User, AlertCircle, CheckCircle2, Search, ArrowRight, Loader2 } from 'lucide-react';

export default function PengajuanPinjaman() {
    const [searchId, setSearchId] = useState('1'); // Contoh default ID Anggota = 1
    const [dataAnggota, setDataAnggota] = useState(null);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [successMsg, setSuccessMsg] = useState('');

    // Form State
    const [nominal, setNominal] = useState('');
    const [tenor, setTenor] = useState('12');
    const [tujuan, setTujuan] = useState('modal_usaha');

    // Fungsi Fetch Data Anggota dari Laravel API
    const fetchAnggotaDetail = async () => {
        if (!searchId) return;
        setLoading(true);
        setSuccessMsg('');
        try {
            const res = await fetch(`http://127.0.0.1:8000/api/anggota/${searchId}/detail`);
            const result = await res.json();
            if (res.ok) {
                setDataAnggota(result.data);
            } else {
                alert(result.message || 'Anggota tidak ditemukan');
                setDataAnggota(null);
            }
        } catch (err) {
            console.error('Gagal mengambil data:', err);
            alert('Koneksi ke backend Laravel gagal. Pastikan php artisan serve berjalan.');
        } finally {
            setLoading(false);
        }
    };

    // Trigger fetch pertama kali atau saat tombol cari ditekan
    useEffect(() => {
        fetchAnggotaDetail();
    }, []);

    // Fungsi Submit Form ke Laravel API
    const handleSumbitPinjaman = async (e) => {
        e.preventDefault();
        if (!dataAnggota || !nominal) return;

        setSubmitting(true);
        try {
            const res = await fetch('http://127.0.0.1:8000/api/pinjaman/ajukan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id_anggota: dataAnggota.id_anggota,
                    nominal_pinjaman: nominal,
                    tenor: tenor,
                    tujuan: tujuan
                })
            });

            const result = await res.json();
            if (res.ok) {
                setSuccessMsg('Pengajuan pinjaman Anda berhasil dikirim dan sedang ditinjau!');
                setNominal('');
                // Refresh data anggota untuk mengupdate jumlah riwayat pinjaman
                fetchAnggotaDetail();
            } else {
                alert(result.message || 'Gagal mengajukan pinjaman');
            }
        } catch (err) {
            alert('Terjadi kesalahan sistem.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-10 font-sans selection:bg-blue-600 selection:text-white">
            <div className="max-w-5xl mx-auto">

                {/* Top Navbar Simulation */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-6 mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-blue-400">
                            Core Koperasi Merah Putih
                        </h1>
                        <p className="text-slate-400 text-sm mt-1">Sistem Pemrosesan Pengajuan Kredit Elektro & Syariah</p>
                    </div>

                    {/* Pencarian ID Anggota */}
                    <div className="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded-xl p-1.5 focus-within:border-blue-500 transition-all">
                        <Search className="w-4 h-4 text-slate-500 ml-2" />
                        <input
                            type="text"
                            placeholder="Cari ID Anggota..."
                            value={searchId}
                            onChange={(e) => setSearchId(e.target.value)}
                            className="bg-transparent border-none outline-none text-sm text-white px-2 py-1 w-32 focus:ring-0"
                        />
                        <button
                            onClick={fetchAnggotaDetail}
                            className="bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white px-4 py-2 rounded-lg transition-all"
                        >
                            Cari
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-3">
                        <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
                        <p className="text-sm text-slate-400">Mengambil data dari core system...</p>
                    </div>
                ) : dataAnggota ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                        {/* Kiri: Ringkasan Profil & MASUKAN DOSEN (Riwayat Pinjaman) */}
                        <div className="lg:col-span-1 space-y-6">
                            <div className="bg-gradient-to-b from-slate-900 to-slate-900/40 rounded-2xl p-6 border border-slate-800 shadow-xl backdrop-blur-sm relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 rounded-full blur-3xl pointer-events-none"></div>

                                <div className="flex items-center space-x-4 mb-6">
                                    <div className="w-12 h-12 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-blue-600/20">
                                        <User className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-white tracking-wide">{dataAnggota.nama}</h3>
                                        <p className="text-xs text-slate-400 tracking-wider">{dataAnggota.no_anggota}</p>
                                    </div>
                                </div>

                                {/* HIGHLIGHT UTAMA MASUKAN DOSEN */}
                                <div className="bg-slate-950/60 rounded-xl p-4 border border-slate-800 mb-6">
                                    <div className="flex justify-between items-center mb-3">
                                        <span className="text-xs text-slate-400 flex items-center tracking-wide font-medium">
                                            <History className="w-4 h-4 mr-2 text-blue-400" />
                                            FREKUENSI PINJAMAN
                                        </span>
                                        <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 text-xs font-bold px-2.5 py-1 rounded-full">
                                            {dataAnggota.total_pinjam_count} Kali
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-400 leading-relaxed">
                                        Dosen Tracker: Anggota ini tercatat telah melakukan pengajuan pinjaman sebanyak <span className="text-white font-semibold">{dataAnggota.total_pinjam_count} kali</span> di platform koperasi.
                                    </p>
                                </div>

                                <div className="border-t border-slate-800/80 pt-4 space-y-3">
                                    <div className="flex justify-between text-xs">
                                        <span className="text-slate-400">Simpanan Pokok/Wajib</span>
                                        <span className="font-mono font-medium text-white">
                                            Rp {dataAnggota.saldo_simpanan.toLocaleString('id-ID')}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-xs">
                                        <span className="text-slate-400">Kolektibilitas BI</span>
                                        <span className="text-emerald-400 font-semibold flex items-center gap-1">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                                            {dataAnggota.status_kredit}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* TABEL DETAIL RIWAYAT */}
                        {dataAnggota.total_pinjam_count > 0 && (
                            <div className="mt-4 border-t border-slate-800/80 pt-4">
                                <span className="text-[10px] text-slate-500 font-bold tracking-widest uppercase mb-2 block">
                                    5 Transaksi Terakhir
                                </span>
                                <div className="space-y-2">
                                    {dataAnggota.riwayat_detail?.map((histori, index) => (
                                        <div key={index} className="flex justify-between items-center bg-slate-900/50 p-2 rounded-lg border border-slate-800/50">
                                            <div>
                                                <p className="text-xs font-medium text-slate-300">
                                                    Rp {parseInt(histori.nominal_pinjaman).toLocaleString('id-ID')}
                                                </p>
                                                <p className="text-[10px] text-slate-500 capitalize">{histori.tujuan}</p>
                                            </div>
                                            <span className={`text-[10px] font-bold px-2 py-1 rounded-md ${histori.status === 'Lunas' ? 'bg-emerald-500/10 text-emerald-400' :
                                                histori.status === 'Pending' ? 'bg-amber-500/10 text-amber-400' :
                                                    'bg-blue-500/10 text-blue-400'
                                                }`}>
                                                {histori.status || 'Berjalan'}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Kanan: Form Finansial Modern */}
                        <div className="lg:col-span-2">
                            {successMsg && (
                                <div className="mb-6 bg-emerald-950/40 border border-emerald-800/60 rounded-xl p-4 flex items-center space-x-3 text-emerald-300 animate-fadeIn">
                                    <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                                    <span className="text-sm font-medium">{successMsg}</span>
                                </div>
                            )}

                            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-2xl relative">
                                <form onSubmit={handleSumbitPinjaman} className="space-y-6">

                                    <div>
                                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                                            Nominal Pengajuan Kredit
                                        </label>
                                        <div className="relative rounded-xl shadow-sm">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                                <span className="text-slate-500 font-bold text-sm">Rp</span>
                                            </div>
                                            <input
                                                type="number"
                                                required
                                                value={nominal}
                                                onChange={(e) => setNominal(e.target.value)}
                                                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-12 pr-4 py-3.5 text-white font-mono placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all"
                                                placeholder="0"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                                                Jangka Waktu (Tenor)
                                            </label>
                                            <select
                                                value={tenor}
                                                onChange={(e) => setTenor(e.target.value)}
                                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all appearance-none"
                                            >
                                                <option value="6">6 Bulan</option>
                                                <option value="12">12 Bulan (1 Tahun)</option>
                                                <option value="24">24 Bulan (2 Tahun)</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                                                Alokasi Dana / Tujuan
                                            </label>
                                            <select
                                                value={tujuan}
                                                onChange={(e) => setTujuan(e.target.value)}
                                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all appearance-none"
                                            >
                                                <option value="modal_usaha">Pengembangan Usaha</option>
                                                <option value="investasi">Investasi Alat Produksi</option>
                                                <option value="konsumtif">Kebutuhan Mendesak</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-4 flex items-start space-x-3">
                                        <AlertCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                                        <div className="text-xs text-slate-400 leading-relaxed">
                                            Sistem mendeteksi limit maksimal pinjaman mandiri adalah sebesar <span className="text-white font-medium">Rp 45.000.000</span> (3x total simpanan aktif).
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 text-white font-bold rounded-xl py-4 px-4 transition-all duration-200 flex items-center justify-center space-x-2 shadow-lg shadow-blue-600/10 active:scale-[0.99]"
                                    >
                                        {submitting ? (
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                        ) : (
                                            <>
                                                <CheckCircle2 className="w-5 h-5" />
                                                <span>Kirim Formulir Pengajuan</span>
                                            </>
                                        )}
                                    </button>

                                </form>
                            </div>
                        </div>

                    </div>
                ) : (
                    <div className="text-center py-12 text-slate-500 text-sm">
                        Gunakan kotak pencarian di kanan atas untuk memuat data anggota.
                    </div>
                )}
            </div>
        </div>
    );
}
