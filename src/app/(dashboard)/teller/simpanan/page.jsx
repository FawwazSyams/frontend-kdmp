'use client';

import React, { useState } from 'react';
import { Search, User, Wallet, ArrowDownCircle, ArrowUpCircle, CheckCircle2, FileText, Loader2 } from 'lucide-react';

export default function TellerSimpanan() {
    const [searchId, setSearchId] = useState('');
    const [dataAnggota, setDataAnggota] = useState(null);

    // State Transaksi
    const [transaksiType, setTransaksiType] = useState('Setoran'); // 'Setoran' atau 'Penarikan'
    const [jenisSimpanan, setJenisSimpanan] = useState('Simpanan Sukarela');
    const [nominal, setNominal] = useState('');
    const [keterangan, setKeterangan] = useState('');

    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [successMsg, setSuccessMsg] = useState('');

    // Fetch Data Anggota (Bisa pakai ulang API getAnggotaDetail dari fitur pinjaman)
    const cariAnggota = async () => {
        if (!searchId) return;
        setLoading(true);
        setSuccessMsg('');
        try {
            const res = await fetch(`http://127.0.0.1:8000/api/anggota/${searchId}/detail`);
            const result = await res.json();
            if (res.ok) setDataAnggota(result.data);
            else alert('Anggota tidak ditemukan');
        } catch (err) {
            alert('Gagal terhubung ke server.');
        } finally {
            setLoading(false);
        }
    };

    const handleProsesTransaksi = async (e) => {
        e.preventDefault();
        if (!dataAnggota || !nominal) return;

        setSubmitting(true);
        try {
            const res = await fetch('http://127.0.0.1:8000/api/simpanan/transaksi', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id_anggota: dataAnggota.id_anggota,
                    jenis_transaksi: transaksiType,
                    jenis_simpanan: jenisSimpanan,
                    nominal: nominal,
                    keterangan: keterangan
                })
            });

            const result = await res.json();
            if (res.ok) {
                setSuccessMsg(result.message);
                setNominal('');
                setKeterangan('');
                // Update saldo UI langsung tanpa fetch ulang agar cepat
                setDataAnggota({ ...dataAnggota, saldo_simpanan: result.saldo_terkini });
            } else {
                alert(result.message);
            }
        } catch (err) {
            alert('Terjadi kesalahan sistem.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-10 font-sans">
            <div className="max-w-5xl mx-auto">

                {/* Header Modul Teller */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-6 mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-blue-500">
                            Modul Teller / Front Office
                        </h1>
                        <p className="text-slate-400 text-sm mt-1">Transaksi Setoran & Penarikan Koperasi Desa Merah Putih</p>
                    </div>

                    <div className="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded-xl p-1.5 focus-within:border-emerald-500 transition-all">
                        <Search className="w-4 h-4 text-slate-500 ml-2" />
                        <input
                            type="text"
                            placeholder="Cari ID Anggota..."
                            value={searchId}
                            onChange={(e) => setSearchId(e.target.value)}
                            className="bg-transparent border-none outline-none text-sm text-white px-2 py-1 w-40 focus:ring-0"
                        />
                        <button onClick={cariAnggota} className="bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white px-4 py-2 rounded-lg transition-all">
                            Cari Data
                        </button>
                    </div>
                </div>

                {dataAnggota && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                        {/* Kolom Kiri: Informasi Anggota & Saldo Live */}
                        <div className="lg:col-span-1 space-y-6">
                            <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-xl relative overflow-hidden">
                                <div className="flex items-center space-x-4 mb-6">
                                    <div className="w-12 h-12 bg-slate-800 border border-slate-700 rounded-xl flex items-center justify-center text-slate-300">
                                        <User className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-white">{dataAnggota.nama}</h3>
                                        <p className="text-xs text-slate-400">{dataAnggota.no_anggota}</p>
                                    </div>
                                </div>

                                <div className="bg-gradient-to-br from-blue-900/40 to-slate-900 rounded-xl p-5 border border-blue-800/30">
                                    <span className="text-xs text-blue-300/70 font-semibold uppercase tracking-wider flex items-center gap-2 mb-2">
                                        <Wallet className="w-4 h-4" /> Saldo Tersedia
                                    </span>
                                    <h2 className="text-2xl font-mono font-bold text-white">
                                        Rp {dataAnggota.saldo_simpanan?.toLocaleString('id-ID')}
                                    </h2>
                                </div>
                            </div>
                        </div>

                        {/* Kolom Kanan: Terminal Transaksi */}
                        <div className="lg:col-span-2">
                            {successMsg && (
                                <div className="mb-6 bg-emerald-950/50 border border-emerald-500/30 rounded-xl p-4 flex items-center space-x-3 text-emerald-400">
                                    <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                                    <span className="text-sm font-medium">{successMsg}</span>
                                </div>
                            )}

                            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-2xl">

                                {/* Toggle Type Transaksi */}
                                <div className="flex bg-slate-950 p-1 rounded-xl mb-8 border border-slate-800/80">
                                    <button
                                        onClick={() => setTransaksiType('Setoran')}
                                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-bold transition-all ${transaksiType === 'Setoran' ? 'bg-emerald-600/20 text-emerald-400 shadow-sm border border-emerald-500/20' : 'text-slate-500 hover:text-slate-300'
                                            }`}
                                    >
                                        <ArrowDownCircle className="w-4 h-4" /> Form Setoran
                                    </button>
                                    <button
                                        onClick={() => setTransaksiType('Penarikan')}
                                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-bold transition-all ${transaksiType === 'Penarikan' ? 'bg-rose-600/20 text-rose-400 shadow-sm border border-rose-500/20' : 'text-slate-500 hover:text-slate-300'
                                            }`}
                                    >
                                        <ArrowUpCircle className="w-4 h-4" /> Form Penarikan
                                    </button>
                                </div>

                                <form onSubmit={handleProsesTransaksi} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Jenis Rekening Simpanan</label>
                                            <select
                                                value={jenisSimpanan}
                                                onChange={(e) => setJenisSimpanan(e.target.value)}
                                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                                            >
                                                <option value="Simpanan Sukarela">Simpanan Sukarela</option>
                                                <option value="Simpanan Wajib">Simpanan Wajib</option>
                                                <option value="Simpanan Pokok">Simpanan Pokok</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Nominal (Rp)</label>
                                            <input
                                                type="number"
                                                required
                                                value={nominal}
                                                onChange={(e) => setNominal(e.target.value)}
                                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3.5 text-white font-mono placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-600"
                                                placeholder="Contoh: 150000"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                                            <FileText className="w-4 h-4" /> Berita Acara / Keterangan
                                        </label>
                                        <input
                                            type="text"
                                            value={keterangan}
                                            onChange={(e) => setKeterangan(e.target.value)}
                                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3.5 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-600"
                                            placeholder="Contoh: Setoran rutin bulan April"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className={`w-full font-bold rounded-xl py-4 px-4 transition-all duration-200 flex items-center justify-center space-x-2 shadow-lg active:scale-[0.99] ${transaksiType === 'Setoran'
                                                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/10'
                                                : 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/10'
                                            }`}
                                    >
                                        {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                                            <>
                                                <CheckCircle2 className="w-5 h-5" />
                                                <span>Proses {transaksiType} Sekarang</span>
                                            </>
                                        )}
                                    </button>
                                </form>

                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
