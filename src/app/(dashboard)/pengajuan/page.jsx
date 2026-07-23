"use client";

import { useState, useEffect } from "react";
import { IconChevronDown } from "@tabler/icons-react";
import axios from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";

export default function PengajuanPinjamanPage() {
  const [step, setStep] = useState(1);
  const [jumlah, setJumlah] = useState("5000000");
  const [tenor, setTenor] = useState(12);
  const [tujuan, setTujuan] = useState("Modal Usaha");
  const [keterangan, setKeterangan] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasActivePinjaman, setHasActivePinjaman] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [validationErrors, setValidationErrors] = useState(null);

  const { user } = useAuth();
  const idAnggota = user?.id_anggota || null;

  useEffect(() => {
    if (idAnggota) {
      checkActivePinjaman();
    } else {
      setIsLoading(false);
    }
  }, [idAnggota]);

  const checkActivePinjaman = async () => {
    try {
      const res = await axios.get(`/pinjaman/anggota/${idAnggota}`);
      const pinjamanSummary = res.data.data;
      const active = pinjamanSummary?.riwayat?.find(p => ['pending', 'disetujui', 'berjalan', 'menunggak'].includes(p.status));
      if (active) setHasActivePinjaman(true);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(number);
  };

  const valJumlah = parseInt(jumlah) || 0;
  const biayaOperasional = valJumlah * 0.02; // 2%
  const totalKewajiban = valJumlah + biayaOperasional;
  const angsuranPerBulan = totalKewajiban / (tenor || 1);

  const handleNext = () => {
    if (valJumlah < 500000) {
      alert("Minimal pinjaman Rp 500.000");
      return;
    }
    setStep(2);
  };

  const handleBack = () => {
    setStep(1);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await axios.post('/pinjaman', {
        id_anggota: idAnggota,
        jumlah: valJumlah,
        tenor: tenor,
        tujuan: tujuan,
        keterangan: keterangan
      });
      alert("Pengajuan Pinjaman berhasil dikirim untuk diproses admin!");
      // Redirect to portal or history
      window.location.href = '/portal';
    } catch (error) {
      console.error("Error submitting pinjaman", error);
      if (error.response?.status === 422) {
        const errors = error.response.data.errors;
        const errorMessages = Object.values(errors).flat().join("\n");
        alert("Validasi Gagal:\n" + errorMessages);
      } else if (error.response?.data?.message) {
        alert(error.response.data.message);
      } else {
        alert("Gagal mengajukan pinjaman. Periksa input Anda.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div className="text-center py-10 text-slate-500">Memeriksa status pinjaman...</div>;
  }

  if (hasActivePinjaman) {
    return (
      <div className="max-w-3xl mx-auto bg-rose-50 border border-rose-200 rounded-[16px] p-[32px] text-center shadow-sm mt-[20px]">
        <div className="text-[40px] mb-[12px]">🚫</div>
        <h2 className="text-[20px] font-bold text-rose-800 mb-[8px]">Pengajuan Diblokir</h2>
        <p className="text-[14px] text-rose-600 mb-[24px]">Anda masih memiliki pinjaman aktif atau pengajuan yang sedang diproses. Harap lunasi terlebih dahulu sebelum mengajukan pinjaman baru.</p>
        <a href="/portal" className="inline-block bg-white hover:bg-slate-50 text-slate-700 font-semibold text-[14px] py-[12px] px-[24px] rounded-[12px] shadow-sm border border-slate-200 transition-colors">
          Kembali ke Portal
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-[24px]">

      {/* Wizard Tabs */}
      <div className="flex border-b border-slate-200">
        <div
          className={`flex-1 py-[16px] text-center text-[14px] font-bold transition-colors border-b-[3px] ${step === 1 ? "text-[#1A2F5A] border-[#1A2F5A]" : "text-slate-400 border-transparent"
            }`}
        >
          1. Detail Pinjaman
        </div>
        <div
          className={`flex-1 py-[16px] text-center text-[14px] font-bold transition-colors border-b-[3px] ${step === 2 ? "text-[#1A2F5A] border-[#1A2F5A]" : "text-slate-400 border-transparent"
            }`}
        >
          2. Konfirmasi
        </div>
      </div>

      <div className="bg-white rounded-[16px] shadow-sm border border-slate-100 p-[32px]">

        {step === 1 && (
          <div className="space-y-[24px]">

            {/* Form Fields */}
            <div>
              <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Jumlah Pinjaman</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-[16px] flex items-center pointer-events-none text-black font-medium">
                  Rp
                </div>
                <input
                  type="number"
                  value={jumlah}
                  onChange={(e) => setJumlah(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-[12px] pl-[48px] pr-[16px] py-[12px] text-[14px] font-semibold text-slate-800 focus:outline-none focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7] transition-all shadow-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Tenor Pinjaman</label>
              <div className="flex gap-[12px]">
                {[6, 12, 18, 24].map((t) => (
                  <button
                    key={t}
                    onClick={() => setTenor(t)}
                    className={`flex-1 py-[12px] rounded-[12px] text-[13px] font-semibold transition-all shadow-sm border ${tenor === t
                      ? "bg-red-800 text-white border-red-800"
                      : "bg-white text-black border-slate-200 hover:border-slate-300"
                      }`}
                  >
                    {t} Bln
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Tujuan Pinjaman</label>
              <div className="relative">
                <select
                  value={tujuan}
                  onChange={(e) => setTujuan(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-[12px] pl-[16px] pr-[40px] py-[12px] text-[14px] text-black appearance-none focus:outline-none focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7] transition-all shadow-sm"
                >
                  <option value="Modal Usaha">Modal Usaha</option>
                  <option value="Pendidikan">Pendidikan</option>
                  <option value="Renovasi Rumah">Renovasi Rumah</option>
                  <option value="Kebutuhan Darurat">Kebutuhan Darurat</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
                <div className="absolute inset-y-0 right-0 pr-[16px] flex items-center pointer-events-none text-black">
                  <IconChevronDown size={18} stroke={2} />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Keterangan</label>
              <textarea
                rows={3}
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
                placeholder="Jelaskan kebutuhan pinjaman Anda..."
                className="w-full bg-white border border-slate-200 rounded-[12px] px-[16px] py-[12px] text-[14px] text-slate-800 focus:outline-none focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7] transition-all shadow-sm resize-none"
              ></textarea>
            </div>

            {/* Simulasi Box */}
            <div className="bg-slate-50/80 rounded-[16px] p-[24px] border border-slate-100">
              <div className="text-[12px] font-semibold text-slate-500 mb-[16px]">Simulasi Angsuran</div>

              <div className="space-y-[12px] mb-[20px]">
                <div className="flex justify-between items-center text-[13px]">
                  <span className="text-slate-600">Jumlah Pinjaman</span>
                  <span className="font-semibold text-red-800">{formatRupiah(valJumlah)}</span>
                </div>
                <div className="flex justify-between items-center text-[13px]">
                  <span className="text-slate-600">Biaya Operasional (2%)</span>
                  <span className="font-semibold text-amber-600">{formatRupiah(biayaOperasional)}</span>
                </div>
                <div className="flex justify-between items-center text-[13px]">
                  <span className="text-slate-600">Total Kewajiban</span>
                  <span className="font-semibold text-red-800">{formatRupiah(totalKewajiban)}</span>
                </div>
              </div>

              <div className="flex justify-between items-center pt-[16px] border-t border-slate-200/60">
                <span className="text-[14px] font-bold text-red-800">Angsuran / Bulan</span>
                <span className="text-[18px] font-bold text-red-800">{formatRupiah(angsuranPerBulan)}</span>
              </div>
            </div>

            <button
              onClick={handleNext}
              className="w-full bg-red-800 hover:bg-red-700 text-white font-semibold text-[14px] py-[14px] rounded-[12px] transition-colors shadow-md mt-[16px]"
            >
              Lanjutkan
            </button>

          </div>
        )}

        {step === 2 && (
          <div className="space-y-[24px]">
            <div className="text-center mb-[32px]">
              <h3 className="text-[18px] font-bold text-red-800 mb-[8px]">Konfirmasi Pengajuan</h3>
              <p className="text-[13px] text-slate-500">Pastikan data yang Anda masukkan sudah benar sebelum mengirim pengajuan.</p>
            </div>

            <div className="bg-white border border-slate-100 rounded-[16px] overflow-hidden shadow-sm">
              <div className="px-[20px] py-[12px] border-b border-slate-50 flex justify-between items-center">
                <span className="text-[13px] text-slate-500">Jumlah Pinjaman</span>
                <span className="text-[14px] font-semibold text-slate-800">{formatRupiah(valJumlah)}</span>
              </div>
              <div className="px-[20px] py-[12px] border-b border-slate-50 flex justify-between items-center">
                <span className="text-[13px] text-slate-500">Tenor</span>
                <span className="text-[14px] font-semibold text-slate-800">{tenor} Bulan</span>
              </div>
              <div className="px-[20px] py-[12px] border-b border-slate-50 flex justify-between items-center">
                <span className="text-[13px] text-slate-500">Tujuan</span>
                <span className="text-[14px] font-semibold text-red-800">{tujuan}</span>
              </div>
              <div className="px-[20px] py-[12px] border-b border-slate-50 flex justify-between items-center bg-blue-50/30">
                <span className="text-[13px] font-bold text-slate-700">Angsuran per Bulan</span>
                <span className="text-[16px] font-bold text-red-800">{formatRupiah(angsuranPerBulan)}</span>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-100 rounded-[12px] p-[16px]">
              <p className="text-[12px] text-amber-800 leading-relaxed">
                <span className="font-bold">Persetujuan:</span> Dengan menekan tombol Ajukan Pinjaman, Anda menyetujui seluruh syarat dan ketentuan yang berlaku di Koperasi DMP, termasuk pemotongan biaya operasional sebesar 2% dari total pinjaman yang disetujui.
              </p>
            </div>

            <div className="flex gap-[16px] pt-[16px]">
              <button
                onClick={handleBack}
                disabled={isSubmitting}
                className="flex-1 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 font-semibold text-[14px] py-[14px] rounded-[12px] transition-colors shadow-sm disabled:opacity-50"
              >
                Kembali
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex-[2] bg-red-800 hover:bg-red-700 text-white font-semibold text-[14px] py-[14px] rounded-[12px] transition-colors shadow-md disabled:opacity-50"
              >
                {isSubmitting ? 'Mengirim...' : 'Kirim Pengajuan'}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
