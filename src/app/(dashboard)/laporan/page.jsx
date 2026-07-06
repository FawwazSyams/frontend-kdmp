"use client";

import { useState, useEffect, useMemo } from "react";
import { IconFileDescription, IconTable, IconDownload, IconSearch } from "@tabler/icons-react";
import axios from "@/lib/axios";

export default function LaporanPage() {
  const [activeTab, setActiveTab] = useState("Laba Rugi");
  const [laporanData, setLaporanData] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  // Search & Pagination for Jurnal Umum
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const tabs = [
    "Laba Rugi",
    "Neraca",
    "Jurnal Umum",
    "Buku Besar",
    "Perhitungan SHU"
  ];

  useEffect(() => {
    fetchLaporan();
    setCurrentPage(1);
    setSearchTerm("");
  }, [activeTab]);

  const fetchLaporan = async () => {
    setIsLoading(true);
    try {
      let endpoint = '/laporan/laba-rugi';
      if (activeTab === "Neraca") endpoint = '/laporan/neraca';
      if (["Jurnal Umum", "Buku Besar", "Perhitungan SHU"].includes(activeTab)) {
        endpoint = '/laporan/lainnya';
      }

      const res = await axios.get(endpoint);
      setLaporanData(res.data.data);
    } catch (error) {
      console.error("Failed to fetch laporan:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(number || 0);
  };

  const handleExport = (type) => {
    if (type === 'PDF') {
      window.print();
    } else if (type === 'Excel') {
      let csvContent = "data:text/csv;charset=utf-8,";
      csvContent += `Laporan ${activeTab}\n`;
      csvContent += `Periode: Per 31 ${new Date().toLocaleString('id-ID', { month: 'long', year: 'numeric' })}\n\n`;
      
      // Sangat disederhanakan: Ekspor JSON langsung (pada praktiknya perlu parsing per baris)
      csvContent += JSON.stringify(laporanData, null, 2);

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `laporan-${activeTab.toLowerCase().replace(' ', '-')}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      document.body.removeChild(link);
    }
  };

  const filteredJurnal = useMemo(() => {
    if (!laporanData.jurnal_umum) return [];
    return laporanData.jurnal_umum.filter(item => 
      item.keterangan.toLowerCase().includes(searchTerm.toLowerCase()) || 
      item.ref?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [laporanData.jurnal_umum, searchTerm]);

  // Reset pagination on search
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const paginatedJurnal = filteredJurnal.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="flex flex-col lg:flex-row gap-[24px]">
      
      {/* Left Sidebar: Laporan Navigation */}
      <div className="w-full lg:w-[260px] shrink-0 bg-white rounded-[16px] shadow-sm border border-slate-100 p-[16px]">
        <div className="text-[14px] font-bold text-slate-800 mb-[16px] px-[12px]">Jenis Laporan</div>
        <div className="space-y-[4px]">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`w-full flex items-center gap-[12px] px-[16px] py-[12px] rounded-[12px] text-[13px] font-semibold transition-all ${
                activeTab === tab 
                  ? "bg-[#1A2F5A] text-white shadow-sm" 
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <IconFileDescription size={18} stroke={2} className={activeTab === tab ? "text-white" : "text-slate-400"} />
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content: Laporan View */}
      <div className="flex-1 bg-white rounded-[16px] shadow-sm border border-slate-100 flex flex-col min-h-[500px]">
        
        {/* Header */}
        <div className="flex justify-between items-center p-[24px] border-b border-slate-100">
          <div>
            <h2 className="text-[18px] font-bold text-slate-800 mb-[4px]">Laporan {activeTab}</h2>
            <p className="text-[13px] text-slate-500">Periode: {new Date().toLocaleString('id-ID', { month: 'long', year: 'numeric' })}</p>
          </div>
          <div className="flex gap-[12px]">
            <button onClick={() => handleExport('PDF')} className="flex items-center gap-[6px] px-[16px] py-[8px] border border-slate-200 rounded-[10px] text-[13px] font-medium text-slate-600 hover:bg-slate-50 transition-colors">
              <IconDownload size={16} stroke={2} />
              PDF
            </button>
            <button onClick={() => handleExport('Excel')} className="flex items-center gap-[6px] px-[16px] py-[8px] bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-[10px] text-[13px] font-medium hover:bg-emerald-100 transition-colors">
              <IconTable size={16} stroke={2} />
              Excel
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 p-[32px] overflow-auto">
          {isLoading ? (
            <div className="flex items-center justify-center h-full text-slate-400 text-[14px]">Mengkalkulasi laporan...</div>
          ) : (
            <div className="max-w-3xl mx-auto font-mono text-[13px]">
              
              <div className="text-center mb-[32px]">
                <div className="font-bold text-[16px] text-slate-800 uppercase">Koperasi Serba Usaha DMP</div>
                <div className="font-bold text-[14px] text-slate-600 uppercase">Laporan {activeTab}</div>
                <div className="text-slate-500">Per 31 {new Date().toLocaleString('id-ID', { month: 'long', year: 'numeric' })}</div>
              </div>

              {activeTab === "Laba Rugi" && laporanData.pendapatan && (
                <div className="space-y-[24px]">
                  {/* Pendapatan */}
                  <div>
                    <div className="font-bold text-slate-800 border-b border-slate-300 pb-[4px] mb-[12px]">PENDAPATAN</div>
                    <div className="space-y-[8px]">
                      {laporanData.pendapatan.map((p, idx) => (
                        <div key={idx} className="flex justify-between text-slate-700">
                          <span>{p.keterangan}</span>
                          <span>{formatRupiah(p.jumlah)}</span>
                        </div>
                      ))}
                      <div className="flex justify-between font-bold text-slate-800 pt-[8px] border-t border-slate-200">
                        <span>Total Pendapatan</span>
                        <span>{formatRupiah(laporanData.total_pendapatan)}</span>
                      </div>
                    </div>
                  </div>

                  {/* HPP */}
                  <div>
                    <div className="font-bold text-slate-800 border-b border-slate-300 pb-[4px] mb-[12px]">HARGA POKOK PENJUALAN</div>
                    <div className="space-y-[8px]">
                      {laporanData.hpp.map((h, idx) => (
                        <div key={idx} className="flex justify-between text-slate-700">
                          <span>{h.keterangan}</span>
                          <span>({formatRupiah(h.jumlah)})</span>
                        </div>
                      ))}
                      <div className="flex justify-between font-bold text-[#185fa5] pt-[8px] border-t border-slate-200 mt-[16px]">
                        <span>Laba Kotor</span>
                        <span>{formatRupiah(laporanData.laba_kotor)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Beban */}
                  <div>
                    <div className="font-bold text-slate-800 border-b border-slate-300 pb-[4px] mb-[12px]">BEBAN OPERASIONAL</div>
                    <div className="space-y-[8px]">
                      {laporanData.beban.map((b, idx) => (
                        <div key={idx} className="flex justify-between text-slate-700">
                          <span>{b.keterangan}</span>
                          <span>({formatRupiah(b.jumlah)})</span>
                        </div>
                      ))}
                      <div className="flex justify-between font-bold text-slate-800 pt-[8px] border-t border-slate-200">
                        <span>Total Beban Operasional</span>
                        <span>({formatRupiah(laporanData.total_beban)})</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between font-bold text-[15px] text-emerald-700 pt-[16px] border-t-[2px] border-slate-800">
                    <span>Laba Bersih</span>
                    <span>{formatRupiah(laporanData.laba_bersih)}</span>
                  </div>
                </div>
              )}

              {activeTab === "Neraca" && laporanData.aset && (
                <div className="grid grid-cols-2 gap-[40px]">
                  {/* Aktiva */}
                  <div>
                    <div className="font-bold text-slate-800 border-b border-slate-800 pb-[8px] mb-[16px]">ASET (AKTIVA)</div>
                    <div className="space-y-[8px]">
                      {laporanData.aset.map((a, idx) => (
                        <div key={idx} className="flex justify-between text-slate-700">
                          <span>{a.keterangan}</span>
                          <span>{formatRupiah(a.jumlah)}</span>
                        </div>
                      ))}
                      <div className="flex justify-between font-bold text-slate-800 pt-[16px] mt-[16px] border-t border-slate-300">
                        <span>Total Aset</span>
                        <span>{formatRupiah(laporanData.total_aset)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Pasiva */}
                  <div>
                    <div className="font-bold text-slate-800 border-b border-slate-800 pb-[8px] mb-[16px]">KEWAJIBAN & EKUITAS (PASIVA)</div>
                    <div className="space-y-[8px]">
                      {laporanData.kewajiban_ekuitas.map((k, idx) => (
                        <div key={idx} className="flex justify-between text-slate-700">
                          <span>{k.keterangan}</span>
                          <span>{formatRupiah(k.jumlah)}</span>
                        </div>
                      ))}
                      <div className="flex justify-between font-bold text-slate-800 pt-[16px] mt-[16px] border-t border-slate-300">
                        <span>Total Kewajiban & Ekuitas</span>
                        <span>{formatRupiah(laporanData.total_kewajiban_ekuitas)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

                <div className="space-y-[16px]">
                  <div className="flex justify-end">
                    <div className="relative w-full sm:w-[240px]">
                      <div className="absolute inset-y-0 left-0 pl-[12px] flex items-center pointer-events-none text-slate-400">
                        <IconSearch size={16} stroke={2} />
                      </div>
                      <input 
                        type="text" 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-[10px] pl-[36px] pr-[12px] py-[8px] text-[13px] text-slate-800 focus:outline-none focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7] transition-all"
                        placeholder="Cari keterangan/ref..."
                      />
                    </div>
                  </div>
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr>
                        <th className="py-[8px] border-y border-slate-300 font-bold">Tanggal</th>
                        <th className="py-[8px] border-y border-slate-300 font-bold">Keterangan</th>
                        <th className="py-[8px] border-y border-slate-300 font-bold">Ref</th>
                        <th className="py-[8px] border-y border-slate-300 font-bold text-right">Debit</th>
                        <th className="py-[8px] border-y border-slate-300 font-bold text-right">Kredit</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedJurnal.map((j, idx) => (
                        <tr key={idx}>
                          <td className="py-[8px] text-slate-600 border-b border-slate-100">{j.debit > 0 ? j.tanggal.split(' ')[0] : ''}</td>
                          <td className={`py-[8px] border-b border-slate-100 ${j.kredit > 0 ? 'pl-[20px] text-slate-600' : 'font-semibold text-slate-800'}`}>{j.keterangan}</td>
                          <td className="py-[8px] text-slate-500 border-b border-slate-100">{j.ref}</td>
                          <td className="py-[8px] text-slate-800 text-right border-b border-slate-100">{j.debit > 0 ? formatRupiah(j.debit) : '-'}</td>
                          <td className="py-[8px] text-slate-800 text-right border-b border-slate-100">{j.kredit > 0 ? formatRupiah(j.kredit) : '-'}</td>
                        </tr>
                      ))}
                      {paginatedJurnal.length === 0 && (
                        <tr>
                          <td colSpan="5" className="text-center py-[24px] text-slate-400">Belum ada jurnal atau tidak ditemukan.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                  {filteredJurnal.length > itemsPerPage && (
                    <div className="flex justify-between items-center pt-[16px] border-t border-slate-200">
                      <span className="text-[12px] text-slate-500">
                        Menampilkan {Math.min((currentPage - 1) * itemsPerPage + 1, filteredJurnal.length)}-{Math.min(currentPage * itemsPerPage, filteredJurnal.length)} dari {filteredJurnal.length}
                      </span>
                      <div className="flex gap-[8px]">
                        <button 
                          disabled={currentPage === 1}
                          onClick={() => setCurrentPage(prev => prev - 1)}
                          className="px-[12px] py-[4px] border border-slate-200 rounded-[6px] text-[12px] disabled:opacity-50"
                        >
                          Sebelumnnya
                        </button>
                        <button 
                          disabled={currentPage >= Math.ceil(filteredJurnal.length / itemsPerPage)}
                          onClick={() => setCurrentPage(prev => prev + 1)}
                          className="px-[12px] py-[4px] border border-slate-200 rounded-[6px] text-[12px] disabled:opacity-50"
                        >
                          Selanjutnya
                        </button>
                      </div>
                    </div>
                  )}
                </div>

              {activeTab === "Buku Besar" && laporanData.buku_besar && (
                <div className="text-center text-slate-500 p-10 italic">
                  Format buku besar standar akan dirender di sini...
                </div>
              )}

              {activeTab === "Perhitungan SHU" && laporanData.shu && (
                <div className="max-w-lg mx-auto">
                  <div className="flex justify-between font-bold text-[16px] text-[#185fa5] pb-[16px] border-b border-slate-300 mb-[16px]">
                    <span>Sisa Hasil Usaha (SHU) Berjalan</span>
                    <span>{formatRupiah(laporanData.shu.sisa_hasil_usaha)}</span>
                  </div>
                  <div className="font-bold text-slate-800 mb-[12px]">Rencana Alokasi Pembagian SHU:</div>
                  <div className="space-y-[8px]">
                    {laporanData.shu.alokasi.map((a, idx) => (
                      <div key={idx} className="flex justify-between text-slate-700">
                        <span>{a.keterangan}</span>
                        <span>{formatRupiah(a.jumlah)}</span>
                      </div>
                    ))}
                    <div className="flex justify-between font-bold text-slate-800 pt-[12px] border-t border-slate-200 mt-[12px]">
                      <span>Total Alokasi</span>
                      <span>{formatRupiah(laporanData.shu.sisa_hasil_usaha)}</span>
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}
        </div>
      </div>
    </div>
  );
}
