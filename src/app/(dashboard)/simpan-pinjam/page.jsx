"use client";

import { useState, useEffect, useMemo } from "react";
import { IconSearch, IconChevronDown, IconDots, IconFileDescription, IconWallet, IconX, IconCheck, IconChevronLeft, IconChevronRight, IconEye } from "@tabler/icons-react";
import axios from "@/lib/axios";

export default function SimpanPinjamPage() {
  const [activeTab, setActiveTab] = useState("Simpanan");
  const [simpananData, setSimpananData] = useState([]);
  const [pinjamanData, setPinjamanData] = useState([]);
  const [kpi, setKpi] = useState({ total_simpanan: 0, anggota_aktif: 0 });
  const [isLoading, setIsLoading] = useState(true);

  // Search & Pagination States
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Modal States
  const [isModalSimpananOpen, setIsModalSimpananOpen] = useState(false);
  const [isModalPinjamanOpen, setIsModalPinjamanOpen] = useState(false);
  const [isModalAksiOpen, setIsModalAksiOpen] = useState(false);
  const [isModalAngsuranOpen, setIsModalAngsuranOpen] = useState(false);
  const [selectedPinjamanId, setSelectedPinjamanId] = useState(null);
  const [aksiNotification, setAksiNotification] = useState(null); // { message: "", type: "success" | "error" }
  
  // Detail Modals
  const [detailModalData, setDetailModalData] = useState(null);
  const [detailModalType, setDetailModalType] = useState(null); // 'simpanan' | 'pinjaman_aktif'
  
  // Data Anggota untuk select dropdown di modal
  const [anggotaOptions, setAnggotaOptions] = useState([]);

  // Form State Simpanan
  const [simpananForm, setSimpananForm] = useState({
    id_anggota: "",
    jenis_transaksi: "Setoran",
    jenis_simpanan: "Simpanan Sukarela",
    nominal: "",
    keterangan: ""
  });

  // Form State Pinjaman
  const [pinjamanForm, setPinjamanForm] = useState({
    id_anggota: "",
    jumlah: "",
    tenor: "12",
    tujuan: ""
  });

  // Form State Angsuran
  const [angsuranForm, setAngsuranForm] = useState({
    id_pinjaman: "",
    jumlah_bulan: 1
  });

  const tabs = ["Simpanan", "Pinjaman Aktif", "Pengajuan Pinjaman"];

  const [isSubmitting, setIsSubmitting] = useState(false);

  const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(number || 0);
  };

  useEffect(() => {
    fetchData();
    fetchAnggotaOptions();
  }, [activeTab]);

  // Reset pagination when search or tab changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, activeTab]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      if (activeTab === "Simpanan") {
        const response = await axios.get('/simpanan');
        setSimpananData(response.data.data);
        setKpi(response.data.kpi);
      } else {
        const response = await axios.get('/pinjaman');
        setPinjamanData(response.data.data);
      }
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAnggotaOptions = async () => {
    try {
      const res = await axios.get('/anggota');
      setAnggotaOptions(res.data.data);
    } catch (error) {
      console.error("Failed to fetch anggota options:", error);
    }
  };

  const handleApprovePinjaman = async () => {
    try {
      await axios.post(`/pinjaman/${selectedPinjamanId}/approve`);
      setAksiNotification({ message: "Pinjaman berhasil disetujui", type: 'success' });
      setIsModalAksiOpen(false);
      fetchData();
    } catch (error) {
      setAksiNotification({ message: "Gagal menyetujui pinjaman", type: 'error' });
    }
  };

  const handleRejectPinjaman = async () => {
    try {
      await axios.post(`/pinjaman/${selectedPinjamanId}/reject`);
      setAksiNotification({ message: "Pinjaman telah ditolak", type: 'success' });
      setIsModalAksiOpen(false);
      fetchData();
    } catch (error) {
      setAksiNotification({ message: "Gagal menolak pinjaman", type: 'error' });
    }
  };

  // Submit Simpanan
  const submitSimpanan = async (e) => {
    e.preventDefault();
    if (!simpananForm.id_anggota || !simpananForm.nominal) return alert("Pilih anggota dan isi nominal!");
    setIsSubmitting(true);
    try {
      let jenis = 'sukarela';
      if (simpananForm.jenis_simpanan === 'Simpanan Wajib') jenis = 'wajib';
      else if (simpananForm.jenis_simpanan === 'Simpanan Pokok') jenis = 'pokok';

      const payload = {
        id_anggota: simpananForm.id_anggota,
        jenis: jenis,
        jumlah: simpananForm.jenis_transaksi === 'Penarikan' ? -Math.abs(simpananForm.nominal) : Math.abs(simpananForm.nominal),
        tanggal: new Date().toISOString().split('T')[0]
      };

      const res = await axios.post('/simpanan', payload);
      setAksiNotification({ message: res.data.message, type: 'success' });
      setIsModalSimpananOpen(false);
      setSimpananForm({ ...simpananForm, nominal: "", keterangan: "" });
      fetchData();
    } catch (error) {
      setAksiNotification({ message: error.response?.data?.message || "Gagal memproses transaksi simpanan.", type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit Pinjaman
  const submitPinjaman = async (e) => {
    e.preventDefault();
    if (!pinjamanForm.id_anggota || !pinjamanForm.jumlah) return alert("Pilih anggota dan isi jumlah!");
    setIsSubmitting(true);
    try {
      const res = await axios.post('/pinjaman', pinjamanForm);
      setAksiNotification({ message: 'Pengajuan pinjaman berhasil dibuat.', type: 'success' });
      setIsModalPinjamanOpen(false);
      setPinjamanForm({ ...pinjamanForm, jumlah: "", tujuan: "" });
      fetchData();
    } catch (error) {
      setAksiNotification({ message: error.response?.data?.message || "Gagal memproses pengajuan pinjaman.", type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitAngsuran = async (e) => {
    e.preventDefault();
    if (!angsuranForm.id_pinjaman || !angsuranForm.jumlah_bulan) return alert("Pilih pinjaman dan isi jumlah bulan!");
    
    const selectedPinjaman = pinjamanData.find(p => p.id_pinjaman === parseInt(angsuranForm.id_pinjaman));
    if (!selectedPinjaman) return alert("Pinjaman tidak ditemukan!");

    const angsuranPerBulan = Number(selectedPinjaman.angsuran_per_bulan);
    let jumlahBayar = angsuranPerBulan * parseInt(angsuranForm.jumlah_bulan);
    
    // Jika jumlah bayar melebihi sisa pinjaman, set jumlah bayar sama dengan sisa pinjaman
    if (jumlahBayar > Number(selectedPinjaman.sisa_pinjaman)) {
      jumlahBayar = Number(selectedPinjaman.sisa_pinjaman);
    }

    setIsSubmitting(true);
    try {
      const res = await axios.post(`/pinjaman/${angsuranForm.id_pinjaman}/angsuran`, { jumlah_bayar: jumlahBayar });
      setAksiNotification({ message: res.data.message, type: 'success' });
      setIsModalAngsuranOpen(false);
      setAngsuranForm({ id_pinjaman: "", jumlah_bulan: 1 });
      fetchData();
    } catch (error) {
      setAksiNotification({ message: error.response?.data?.message || "Gagal memproses pembayaran angsuran.", type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Pagination & Filtering Logic
  const filteredSimpanan = useMemo(() => {
    return simpananData.filter(item => 
      item.nama.toLowerCase().includes(searchTerm.toLowerCase()) || 
      item.no_anggota.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [simpananData, searchTerm]);

  const filteredPinjamanAktif = useMemo(() => {
    return pinjamanData.filter(item => 
      ['berjalan', 'menunggak', 'disetujui'].includes(item.status) &&
      (item.anggota.nama.toLowerCase().includes(searchTerm.toLowerCase()) || 
       item.anggota.no_anggota.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [pinjamanData, searchTerm]);

  const filteredPengajuan = useMemo(() => {
    return pinjamanData.filter(item => 
      ['pending', 'ditolak'].includes(item.status) &&
      (item.anggota.nama.toLowerCase().includes(searchTerm.toLowerCase()) || 
       item.anggota.no_anggota.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [pinjamanData, searchTerm]);

  // Kalkulasi KPI Dinamis
  const kpiPinjaman = useMemo(() => {
    const aktif = pinjamanData.filter(p => ['berjalan', 'menunggak', 'disetujui'].includes(p.status));
    const totalTagihan = aktif.reduce((sum, p) => sum + Number(p.total_tagihan), 0);
    const totalSisa = aktif.reduce((sum, p) => sum + Number(p.sisa_pinjaman), 0);
    const uniqueAnggota = new Set(aktif.map(p => p.anggota?.id_anggota)).size;
    return { totalTagihan, totalSisa, uniqueAnggota };
  }, [pinjamanData]);

  const kpiPengajuan = useMemo(() => {
    const pending = pinjamanData.filter(p => p.status === 'pending');
    const totalPending = pending.length;
    const nominalPending = pending.reduce((sum, p) => sum + Number(p.jumlah), 0);
    const totalDitolak = pinjamanData.filter(p => p.status === 'ditolak').length;
    return { totalPending, nominalPending, totalDitolak };
  }, [pinjamanData]);

  // Current Page Data
  const currentData = activeTab === "Simpanan" 
    ? filteredSimpanan 
    : (activeTab === "Pinjaman Aktif" ? filteredPinjamanAktif : filteredPengajuan);
  
  const totalPages = Math.ceil(currentData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = currentData.slice(startIndex, startIndex + itemsPerPage);

  const PaginationControls = () => {
    if (totalPages <= 1) return null;
    return (
      <div className="flex items-center justify-between px-[24px] py-[12px] border-t border-slate-100 bg-slate-50/50">
        <span className="text-[13px] text-slate-500">
          Menampilkan {startIndex + 1}-{Math.min(startIndex + itemsPerPage, currentData.length)} dari {currentData.length} data
        </span>
        <div className="flex gap-[8px]">
          <button 
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(prev => prev - 1)}
            className="w-[32px] h-[32px] flex items-center justify-center rounded-[8px] bg-white border border-slate-200 text-slate-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors"
          >
            <IconChevronLeft size={16} stroke={2} />
          </button>
          {[...Array(totalPages)].map((_, i) => {
            // Simple logic to not show too many buttons, show around current page
            if (i === 0 || i === totalPages - 1 || (i >= currentPage - 2 && i <= currentPage)) {
              return (
                <button 
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`w-[32px] h-[32px] flex items-center justify-center rounded-[8px] border text-[13px] font-semibold transition-colors ${
                    currentPage === i + 1 
                      ? "bg-[#1A2F5A] border-[#1A2F5A] text-white" 
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {i + 1}
                </button>
              );
            }
            if (i === 1 && currentPage > 3) return <span key={i} className="flex items-center px-1 text-slate-400">...</span>;
            if (i === totalPages - 2 && currentPage < totalPages - 2) return <span key={i} className="flex items-center px-1 text-slate-400">...</span>;
            return null;
          })}
          <button 
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(prev => prev + 1)}
            className="w-[32px] h-[32px] flex items-center justify-center rounded-[8px] bg-white border border-slate-200 text-slate-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors"
          >
            <IconChevronRight size={16} stroke={2} />
          </button>
        </div>
      </div>
    );
  };
  const selectedPinjamanData = pinjamanData.find(p => p.id_pinjaman === selectedPinjamanId);

  return (
    <div className="space-y-[24px] relative">
      
      {/* 3 KPI Cards Dinamis */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-[24px]">
        {activeTab === "Simpanan" && (
          <>
            <div className="bg-white rounded-[16px] p-[20px] shadow-sm border border-slate-100 flex items-center justify-between">
              <div>
                <div className="text-[13px] font-medium text-slate-500 mb-[4px]">Total Simpanan Anggota</div>
                <div className="text-[28px] font-bold text-[#10253b] leading-tight">{formatRupiah(kpi.total_simpanan)}</div>
              </div>
              <div className="w-[48px] h-[48px] rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                <IconWallet size={24} />
              </div>
            </div>
            <div className="bg-white rounded-[16px] p-[20px] shadow-sm border border-slate-100 flex items-center justify-between">
              <div>
                <div className="text-[13px] font-medium text-slate-500 mb-[4px]">Total Pinjaman Aktif</div>
                <div className="text-[28px] font-bold text-[#10253b] leading-tight">{formatRupiah(kpiPinjaman.totalTagihan)}</div>
              </div>
              <div className="w-[48px] h-[48px] rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <IconFileDescription size={24} />
              </div>
            </div>
            <div className="bg-white rounded-[16px] p-[20px] shadow-sm border border-slate-100 flex items-center justify-between">
              <div>
                <div className="text-[13px] font-medium text-slate-500 mb-[4px]">Anggota Aktif</div>
                <div className="text-[28px] font-bold text-[#10253b] leading-tight">{kpi.anggota_aktif}</div>
              </div>
              <div className="w-[48px] h-[48px] rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
              </div>
            </div>
          </>
        )}
        
        {activeTab === "Pinjaman Aktif" && (
          <>
            <div className="bg-white rounded-[16px] p-[20px] shadow-sm border border-slate-100 flex items-center justify-between">
              <div>
                <div className="text-[13px] font-medium text-slate-500 mb-[4px]">Total Tagihan Aktif</div>
                <div className="text-[28px] font-bold text-[#10253b] leading-tight">{formatRupiah(kpiPinjaman.totalTagihan)}</div>
              </div>
              <div className="w-[48px] h-[48px] rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <IconFileDescription size={24} />
              </div>
            </div>
            <div className="bg-white rounded-[16px] p-[20px] shadow-sm border border-slate-100 flex items-center justify-between">
              <div>
                <div className="text-[13px] font-medium text-slate-500 mb-[4px]">Total Sisa Tagihan</div>
                <div className="text-[28px] font-bold text-[#10253b] leading-tight">{formatRupiah(kpiPinjaman.totalSisa)}</div>
              </div>
              <div className="w-[48px] h-[48px] rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                <IconWallet size={24} />
              </div>
            </div>
            <div className="bg-white rounded-[16px] p-[20px] shadow-sm border border-slate-100 flex items-center justify-between">
              <div>
                <div className="text-[13px] font-medium text-slate-500 mb-[4px]">Jumlah Peminjam</div>
                <div className="text-[28px] font-bold text-[#10253b] leading-tight">{kpiPinjaman.uniqueAnggota}</div>
              </div>
              <div className="w-[48px] h-[48px] rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
              </div>
            </div>
          </>
        )}

        {activeTab === "Pengajuan Pinjaman" && (
          <>
            <div className="bg-white rounded-[16px] p-[20px] shadow-sm border border-slate-100 flex items-center justify-between">
              <div>
                <div className="text-[13px] font-medium text-slate-500 mb-[4px]">Menunggu Persetujuan</div>
                <div className="text-[28px] font-bold text-[#10253b] leading-tight">{kpiPengajuan.totalPending}</div>
              </div>
              <div className="w-[48px] h-[48px] rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
              </div>
            </div>
            <div className="bg-white rounded-[16px] p-[20px] shadow-sm border border-slate-100 flex items-center justify-between">
              <div>
                <div className="text-[13px] font-medium text-slate-500 mb-[4px]">Nominal Pengajuan</div>
                <div className="text-[28px] font-bold text-[#10253b] leading-tight">{formatRupiah(kpiPengajuan.nominalPending)}</div>
              </div>
              <div className="w-[48px] h-[48px] rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <IconWallet size={24} />
              </div>
            </div>
            <div className="bg-white rounded-[16px] p-[20px] shadow-sm border border-slate-100 flex items-center justify-between">
              <div>
                <div className="text-[13px] font-medium text-slate-500 mb-[4px]">Pengajuan Ditolak</div>
                <div className="text-[28px] font-bold text-[#10253b] leading-tight">{kpiPengajuan.totalDitolak}</div>
              </div>
              <div className="w-[48px] h-[48px] rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                <IconX size={24} stroke={2} />
              </div>
            </div>
          </>
        )}
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-[16px]">
        <div className="flex bg-white rounded-[12px] p-[4px] shadow-sm border border-slate-100 w-full sm:w-fit overflow-x-auto">
          {tabs.map((tab) => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 sm:px-[24px] py-[10px] rounded-[8px] text-[13px] font-semibold transition-all whitespace-nowrap ${
                activeTab === tab ? "bg-[#1A2F5A] text-white shadow-sm" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex gap-[12px] w-full sm:w-auto">
          <div className="relative flex-1 sm:w-[240px]">
            <div className="absolute inset-y-0 left-0 pl-[16px] flex items-center pointer-events-none text-slate-400">
              <IconSearch size={18} stroke={2} />
            </div>
            <input 
              type="text" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-[12px] pl-[44px] pr-[16px] py-[10px] text-[13px] text-slate-800 focus:outline-none focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7] transition-all shadow-sm"
              placeholder="Cari anggota..."
            />
          </div>
          <button 
            onClick={() => {
              if (activeTab === 'Simpanan') setIsModalSimpananOpen(true);
              else if (activeTab === 'Pinjaman Aktif') setIsModalAngsuranOpen(true);
              else setIsModalPinjamanOpen(true);
            }} 
            className="bg-[#1A2F5A] hover:bg-[#162647] text-white px-[20px] py-[10px] rounded-[12px] text-[13px] font-medium transition-colors shadow-sm whitespace-nowrap"
          >
            {activeTab === 'Simpanan' ? 'Transaksi Baru' : (activeTab === 'Pinjaman Aktif' ? 'Bayar Angsuran' : 'Buat Pengajuan')}
          </button>
        </div>
      </div>

      {/* Table Content */}
      <div className="bg-white rounded-[16px] shadow-sm border border-slate-100 overflow-hidden">
        {isLoading ? (
          <div className="p-[40px] text-center text-slate-500 text-[14px]">Memuat data...</div>
        ) : (
          <div className="flex flex-col">
            <div className="overflow-x-auto min-h-[400px]">
              {activeTab === "Simpanan" ? (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr>
                      <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">No. Anggota</th>
                      <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">Nama Anggota</th>
                      <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">Simpanan Pokok</th>
                      <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">Simpanan Wajib</th>
                      <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">Simpanan Sukarela</th>
                      <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-bold text-slate-800 border-b border-slate-100 whitespace-nowrap">Total Saldo</th>
                      <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedData.map((row) => (
                      <tr key={row.id_anggota} className="group hover:bg-slate-50/50 transition-colors">
                        <td className="py-[16px] px-[24px] text-[13px] font-mono text-slate-500 border-b border-slate-50">{row.no_anggota}</td>
                        <td className="py-[16px] px-[24px] text-[13px] font-semibold text-[#10253b] border-b border-slate-50">{row.nama}</td>
                        <td className="py-[16px] px-[24px] text-[13px] text-slate-600 border-b border-slate-50">{formatRupiah(row.pokok)}</td>
                        <td className="py-[16px] px-[24px] text-[13px] text-slate-600 border-b border-slate-50">{formatRupiah(row.wajib)}</td>
                        <td className="py-[16px] px-[24px] text-[13px] text-slate-600 border-b border-slate-50">{formatRupiah(row.sukarela)}</td>
                        <td className="py-[16px] px-[24px] text-[13px] font-bold text-[#185fa5] border-b border-slate-50">{formatRupiah(row.total)}</td>
                        <td className="py-[16px] px-[24px] border-b border-slate-50 text-center">
                          <button 
                            onClick={() => {
                              setDetailModalData(row);
                              setDetailModalType('simpanan');
                            }} 
                            className="text-slate-400 hover:text-[#4A7CC7] transition-colors p-[6px] rounded-full hover:bg-blue-50"
                          >
                            <IconEye size={20} stroke={2} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {paginatedData.length === 0 && (
                      <tr>
                        <td colSpan="7" className="text-center py-[40px] text-slate-500">Tidak ada data ditemukan</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              ) : activeTab === "Pinjaman Aktif" ? (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr>
                      <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">Tanggal</th>
                      <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">No. Anggota</th>
                      <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">Nama Anggota</th>
                      <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">Riwayat Pinjaman</th>
                      <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">Jumlah Pinjaman</th>
                      <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">Sisa Tagihan</th>
                      <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">Tenor</th>
                      <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">Status</th>
                      <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedData.map((row) => (
                      <tr key={row.id_pinjaman} className="group hover:bg-slate-50/50 transition-colors">
                        <td className="py-[16px] px-[24px] text-[13px] text-slate-500 border-b border-slate-50">{new Date(row.tanggal).toLocaleDateString('id-ID')}</td>
                        <td className="py-[16px] px-[24px] text-[13px] font-mono text-slate-500 border-b border-slate-50">{row.anggota?.no_anggota}</td>
                        <td className="py-[16px] px-[24px] text-[13px] font-semibold text-[#10253b] border-b border-slate-50">{row.anggota?.nama}</td>
                        <td className="py-[16px] px-[24px] text-[13px] text-slate-600 border-b border-slate-50">Pinjaman Ke-{row.anggota?.total_pinjaman || 1}</td>
                        <td className="py-[16px] px-[24px] text-[13px] text-slate-600 border-b border-slate-50">{formatRupiah(row.total_tagihan)}</td>
                        <td className="py-[16px] px-[24px] text-[13px] font-bold text-rose-600 border-b border-slate-50">{formatRupiah(row.sisa_pinjaman)}</td>
                        <td className="py-[16px] px-[24px] text-[13px] text-slate-600 border-b border-slate-50">{row.tenor} Bln</td>
                        <td className="py-[16px] px-[24px] border-b border-slate-50">
                          {row.status === 'disetujui' && <span className="inline-flex items-center px-[10px] py-[4px] rounded-md text-[11px] font-semibold border text-emerald-700 bg-emerald-50 border-emerald-200">Disetujui</span>}
                          {row.status === 'berjalan' && <span className="inline-flex items-center px-[10px] py-[4px] rounded-md text-[11px] font-semibold border text-emerald-700 bg-emerald-50 border-emerald-200">Berjalan</span>}
                          {row.status === 'menunggak' && <span className="inline-flex items-center px-[10px] py-[4px] rounded-md text-[11px] font-semibold border text-amber-700 bg-amber-50 border-amber-200">Menunggak</span>}
                          {row.status === 'lunas' && <span className="inline-flex items-center px-[10px] py-[4px] rounded-md text-[11px] font-semibold border text-indigo-700 bg-indigo-50 border-indigo-200">Lunas</span>}
                        </td>
                        <td className="py-[16px] px-[24px] border-b border-slate-50 text-center">
                          <button 
                            onClick={() => {
                              setDetailModalData(row);
                              setDetailModalType('pinjaman_aktif');
                            }} 
                            className="text-slate-400 hover:text-[#4A7CC7] transition-colors p-[6px] rounded-full hover:bg-blue-50"
                          >
                            <IconEye size={20} stroke={2} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {paginatedData.length === 0 && (
                      <tr>
                        <td colSpan="8" className="text-center py-[40px] text-slate-500">Tidak ada pinjaman aktif</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr>
                      <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">Tanggal</th>
                      <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">No. Anggota</th>
                      <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">Nama Anggota</th>
                      <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">Riwayat Pinjaman</th>
                      <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">Jumlah Pengajuan</th>
                      <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">Tenor</th>
                      <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">Tujuan</th>
                      <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">Status</th>
                      <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedData.map((row) => (
                      <tr key={row.id_pinjaman} className="group hover:bg-slate-50/50 transition-colors">
                        <td className="py-[16px] px-[24px] text-[13px] text-slate-500 border-b border-slate-50">{new Date(row.tanggal).toLocaleDateString('id-ID')}</td>
                        <td className="py-[16px] px-[24px] text-[13px] font-mono text-slate-500 border-b border-slate-50">{row.anggota?.no_anggota}</td>
                        <td className="py-[16px] px-[24px] text-[13px] font-semibold text-[#10253b] border-b border-slate-50">{row.anggota?.nama}</td>
                        <td className="py-[16px] px-[24px] text-[13px] text-slate-600 border-b border-slate-50">Pinjaman Ke-{row.anggota?.total_pinjaman || 1}</td>
                        <td className="py-[16px] px-[24px] text-[13px] text-slate-600 border-b border-slate-50">{formatRupiah(row.jumlah)}</td>
                        <td className="py-[16px] px-[24px] text-[13px] text-slate-600 border-b border-slate-50">{row.tenor} Bln</td>
                        <td className="py-[16px] px-[24px] text-[13px] text-slate-600 border-b border-slate-50">{row.tujuan}</td>
                        <td className="py-[16px] px-[24px] border-b border-slate-50">
                          {row.status === 'pending' && <span className="inline-flex items-center px-[10px] py-[4px] rounded-md text-[11px] font-semibold border text-amber-700 bg-amber-50 border-amber-200">Pending</span>}
                          {row.status === 'ditolak' && <span className="inline-flex items-center px-[10px] py-[4px] rounded-md text-[11px] font-semibold border text-rose-700 bg-rose-50 border-rose-200">Ditolak</span>}
                        </td>
                        <td className="py-[16px] px-[24px] border-b border-slate-50 text-center">
                          <button 
                            onClick={() => {
                              setSelectedPinjamanId(row.id_pinjaman);
                              setIsModalAksiOpen(true);
                            }} 
                            className="bg-[#1A2F5A] hover:bg-[#162647] text-white px-[12px] py-[6px] rounded-[6px] text-[12px] font-medium transition-colors"
                          >
                            Detail
                          </button>
                        </td>
                      </tr>
                    ))}
                    {paginatedData.length === 0 && (
                      <tr>
                        <td colSpan="8" className="text-center py-[40px] text-slate-500">Tidak ada pengajuan pinjaman</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}

            </div>
            <PaginationControls />
          </div>
        )}
      </div>

      {/* Modal Transaksi Simpanan */}
      {isModalSimpananOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-[20px]">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => !isSubmitting && setIsModalSimpananOpen(false)}></div>
          <div className="bg-white w-full max-w-lg rounded-[20px] shadow-xl relative z-10 overflow-hidden flex flex-col">
            <div className="px-[24px] py-[20px] border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-[18px] font-bold text-slate-800">Transaksi Simpanan</h2>
              <button onClick={() => !isSubmitting && setIsModalSimpananOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors p-[4px] rounded-full hover:bg-slate-200/50">
                <IconX size={20} stroke={2} />
              </button>
            </div>
            <div className="p-[24px] overflow-y-auto">
              <form onSubmit={submitSimpanan} className="space-y-[16px]">
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Anggota</label>
                  <select 
                    required 
                    value={simpananForm.id_anggota} 
                    onChange={e => setSimpananForm({...simpananForm, id_anggota: e.target.value})}
                    className="w-full bg-white border border-slate-200 rounded-[12px] px-[16px] py-[12px] text-[14px] focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7] transition-all"
                  >
                    <option value="">-- Pilih Anggota --</option>
                    {anggotaOptions.map(a => <option key={a.id_anggota} value={a.id_anggota}>{a.no_anggota} - {a.nama}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-[12px]">
                  <div>
                    <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Jenis Transaksi</label>
                    <select value={simpananForm.jenis_transaksi} onChange={e => setSimpananForm({...simpananForm, jenis_transaksi: e.target.value})} className="w-full bg-white border border-slate-200 rounded-[12px] px-[16px] py-[12px] text-[14px] focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7]">
                      <option value="Setoran">Setoran</option>
                      <option value="Penarikan">Penarikan</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Jenis Simpanan</label>
                    <select value={simpananForm.jenis_simpanan} onChange={e => setSimpananForm({...simpananForm, jenis_simpanan: e.target.value})} className="w-full bg-white border border-slate-200 rounded-[12px] px-[16px] py-[12px] text-[14px] focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7]">
                      <option value="Simpanan Sukarela">Sukarela</option>
                      <option value="Simpanan Wajib">Wajib</option>
                      <option value="Simpanan Pokok">Pokok</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Nominal</label>
                  <input type="number" required value={simpananForm.nominal} onChange={e => setSimpananForm({...simpananForm, nominal: e.target.value})} className="w-full bg-white border border-slate-200 rounded-[12px] px-[16px] py-[12px] text-[14px] focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7] transition-all" placeholder="Contoh: 50000" />
                </div>
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Keterangan (Opsional)</label>
                  <input type="text" value={simpananForm.keterangan} onChange={e => setSimpananForm({...simpananForm, keterangan: e.target.value})} className="w-full bg-white border border-slate-200 rounded-[12px] px-[16px] py-[12px] text-[14px] focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7]" placeholder="Contoh: Setoran rutin bulan ini" />
                </div>
                <div className="pt-[16px] border-t border-slate-100 flex justify-end gap-[12px]">
                  <button type="button" onClick={() => setIsModalSimpananOpen(false)} className="px-[20px] py-[10px] rounded-[10px] text-[13px] font-semibold text-slate-600 hover:bg-slate-100">Batal</button>
                  <button type="submit" disabled={isSubmitting} className="bg-[#1A2F5A] hover:bg-[#162647] text-white px-[20px] py-[10px] rounded-[10px] text-[13px] font-medium shadow-sm">{isSubmitting ? 'Memproses...' : 'Simpan Transaksi'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Pengajuan Pinjaman */}
      {isModalPinjamanOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-[20px]">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => !isSubmitting && setIsModalPinjamanOpen(false)}></div>
          <div className="bg-white w-full max-w-lg rounded-[20px] shadow-xl relative z-10 overflow-hidden flex flex-col">
            <div className="px-[24px] py-[20px] border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-[18px] font-bold text-slate-800">Pengajuan Pinjaman</h2>
              <button onClick={() => !isSubmitting && setIsModalPinjamanOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors p-[4px] rounded-full hover:bg-slate-200/50">
                <IconX size={20} stroke={2} />
              </button>
            </div>
            <div className="p-[24px] overflow-y-auto">
              <form onSubmit={submitPinjaman} className="space-y-[16px]">
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Anggota Pemohon</label>
                  <select 
                    required 
                    value={pinjamanForm.id_anggota} 
                    onChange={e => setPinjamanForm({...pinjamanForm, id_anggota: e.target.value})}
                    className="w-full bg-white border border-slate-200 rounded-[12px] px-[16px] py-[12px] text-[14px] focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7] transition-all"
                  >
                    <option value="">-- Pilih Anggota --</option>
                    {anggotaOptions.map(a => <option key={a.id_anggota} value={a.id_anggota}>{a.no_anggota} - {a.nama}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Nominal Pinjaman</label>
                  <input type="number" required value={pinjamanForm.jumlah} onChange={e => setPinjamanForm({...pinjamanForm, jumlah: e.target.value})} className="w-full bg-white border border-slate-200 rounded-[12px] px-[16px] py-[12px] text-[14px] focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7] transition-all" placeholder="Contoh: 5000000" />
                </div>
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Tenor (Bulan)</label>
                  <select value={pinjamanForm.tenor} onChange={e => setPinjamanForm({...pinjamanForm, tenor: e.target.value})} className="w-full bg-white border border-slate-200 rounded-[12px] px-[16px] py-[12px] text-[14px] focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7]">
                    <option value="6">6 Bulan</option>
                    <option value="12">12 Bulan</option>
                    <option value="24">24 Bulan</option>
                    <option value="36">36 Bulan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Tujuan Pinjaman</label>
                  <input type="text" required value={pinjamanForm.tujuan} onChange={e => setPinjamanForm({...pinjamanForm, tujuan: e.target.value})} className="w-full bg-white border border-slate-200 rounded-[12px] px-[16px] py-[12px] text-[14px] focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7]" placeholder="Contoh: Modal Usaha" />
                </div>
                
                {/* DYNAMIC SUMMARY */}
                {pinjamanForm.jumlah && pinjamanForm.tenor && (
                  <div className="bg-slate-50 p-[16px] rounded-[12px] space-y-[8px] border border-slate-100">
                    <div className="flex justify-between text-[13px]">
                      <span className="text-slate-500">Nominal Pinjaman</span>
                      <span className="font-medium text-slate-700">{formatRupiah(pinjamanForm.jumlah)}</span>
                    </div>
                    <div className="flex justify-between text-[13px]">
                      <span className="text-slate-500">Bunga (2%)</span>
                      <span className="font-medium text-slate-700">{formatRupiah(Number(pinjamanForm.jumlah) * 0.02)}</span>
                    </div>
                    <div className="flex justify-between text-[13px] border-t border-slate-200 pt-[8px]">
                      <span className="font-bold text-slate-700">Total Tagihan</span>
                      <span className="font-bold text-[#185fa5]">{formatRupiah(Number(pinjamanForm.jumlah) * 1.02)}</span>
                    </div>
                    <div className="flex justify-between text-[13px] bg-white p-[8px] rounded-[8px] border border-slate-200 mt-[8px]">
                      <span className="font-bold text-slate-700">Angsuran Per Bulan</span>
                      <span className="font-bold text-emerald-600">{formatRupiah((Number(pinjamanForm.jumlah) * 1.02) / Number(pinjamanForm.tenor))}</span>
                    </div>
                  </div>
                )}
                <div className="pt-[16px] border-t border-slate-100 flex justify-end gap-[12px]">
                  <button type="button" onClick={() => setIsModalPinjamanOpen(false)} className="px-[20px] py-[10px] rounded-[10px] text-[13px] font-semibold text-slate-600 hover:bg-slate-100">Batal</button>
                  <button type="submit" disabled={isSubmitting} className="bg-[#1A2F5A] hover:bg-[#162647] text-white px-[20px] py-[10px] rounded-[10px] text-[13px] font-medium shadow-sm">{isSubmitting ? 'Memproses...' : 'Ajukan Pinjaman'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Detail Pengajuan Pinjaman */}
      {isModalAksiOpen && selectedPinjamanData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-[20px]">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsModalAksiOpen(false)}></div>
          <div className="bg-white w-full max-w-md rounded-[20px] shadow-xl relative z-10 overflow-hidden flex flex-col p-[24px]">
            <h2 className="text-[18px] font-bold text-slate-800 mb-[16px] text-center">Detail Pengajuan Pinjaman</h2>
            
            <div className="bg-slate-50 rounded-[12px] p-[16px] mb-[24px] space-y-[12px]">
              <div className="flex justify-between border-b border-slate-200 pb-[8px]">
                <span className="text-[13px] text-slate-500">Nama Anggota</span>
                <span className="text-[13px] font-semibold text-slate-800">{selectedPinjamanData.anggota?.nama}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-[8px]">
                <span className="text-[13px] text-slate-500">Tanggal Pengajuan</span>
                <span className="text-[13px] font-semibold text-slate-800">{new Date(selectedPinjamanData.tanggal).toLocaleDateString('id-ID')}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-[8px]">
                <span className="text-[13px] text-slate-500">Nominal Pengajuan</span>
                <span className="text-[13px] font-bold text-[#4A7CC7]">{formatRupiah(selectedPinjamanData.jumlah)}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-[8px]">
                <span className="text-[13px] text-slate-500">Tenor</span>
                <span className="text-[13px] font-semibold text-slate-800">{selectedPinjamanData.tenor} Bulan</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[13px] text-slate-500">Tujuan Pinjaman</span>
                <span className="text-[13px] font-semibold text-slate-800 text-right max-w-[180px] truncate" title={selectedPinjamanData.tujuan}>{selectedPinjamanData.tujuan}</span>
              </div>
            </div>

            {selectedPinjamanData.status === 'pending' ? (
              <>
                <p className="text-[13px] text-slate-500 text-center mb-[16px]">
                  Tentukan tindakan untuk pengajuan pinjaman ini:
                </p>
                <div className="flex flex-col gap-[8px]">
                  <button 
                    onClick={handleApprovePinjaman}
                    className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-[12px] rounded-[10px] text-[14px] font-semibold transition-colors"
                  >
                    Setujui Pinjaman
                  </button>
                  <button 
                    onClick={handleRejectPinjaman}
                    className="w-full bg-rose-500 hover:bg-rose-600 text-white py-[12px] rounded-[10px] text-[14px] font-semibold transition-colors"
                  >
                    Tolak Pinjaman
                  </button>
                  <button 
                    onClick={() => setIsModalAksiOpen(false)}
                    className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-[12px] rounded-[10px] text-[14px] font-semibold transition-colors"
                  >
                    Kembali
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-[8px]">
                <div className="text-center mb-[16px]">
                  <span className={`inline-flex items-center px-[12px] py-[6px] rounded-md text-[12px] font-bold border ${selectedPinjamanData.status === 'ditolak' ? 'text-rose-700 bg-rose-50 border-rose-200' : 'text-emerald-700 bg-emerald-50 border-emerald-200'}`}>
                    Status: {selectedPinjamanData.status.toUpperCase()}
                  </span>
                </div>
                <button 
                  onClick={() => setIsModalAksiOpen(false)}
                  className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-[12px] rounded-[10px] text-[14px] font-semibold transition-colors"
                >
                  Tutup
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal Notifikasi Aksi */}
      {aksiNotification && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-[20px]">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setAksiNotification(null)}></div>
          <div className="bg-white w-full max-w-sm rounded-[20px] shadow-xl relative z-10 p-[24px] flex flex-col items-center text-center">
            {aksiNotification.type === 'error' ? (
              <div className="w-[48px] h-[48px] rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mb-[16px]">
                <IconX size={24} stroke={3} />
              </div>
            ) : (
              <div className="w-[48px] h-[48px] rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-[16px]">
                <IconCheck size={24} stroke={3} />
              </div>
            )}
            <h2 className="text-[18px] font-bold text-slate-800 mb-[8px]">Pemberitahuan</h2>
            <p className="text-[14px] text-slate-500 mb-[24px]">{aksiNotification.message}</p>
            <button 
              onClick={() => setAksiNotification(null)}
              className="w-full bg-[#1A2F5A] hover:bg-[#162647] text-white py-[10px] rounded-[10px] text-[14px] font-semibold transition-colors"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* Modal Pembayaran Angsuran */}
      {isModalAngsuranOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-[20px]">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => !isSubmitting && setIsModalAngsuranOpen(false)}></div>
          <div className="bg-white w-full max-w-lg rounded-[20px] shadow-xl relative z-10 overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="px-[24px] py-[20px] border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-[18px] font-bold text-slate-800">Pembayaran Angsuran</h2>
              <button 
                onClick={() => !isSubmitting && setIsModalAngsuranOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors p-[4px] rounded-full hover:bg-slate-200/50"
              >
                <IconX size={20} stroke={2} />
              </button>
            </div>

            <form onSubmit={submitAngsuran} className="flex-1 overflow-y-auto">
              <div className="p-[24px] space-y-[20px]">
                
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Pilih Pinjaman Aktif</label>
                  <select 
                    value={angsuranForm.id_pinjaman}
                    onChange={(e) => setAngsuranForm({...angsuranForm, id_pinjaman: e.target.value})}
                    required
                    className="w-full bg-white border border-slate-200 rounded-[12px] px-[16px] py-[12px] text-[14px] text-slate-800 focus:outline-none focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7] transition-all shadow-sm"
                  >
                    <option value="">Pilih Pinjaman...</option>
                    {pinjamanData.filter(p => ['berjalan', 'menunggak', 'disetujui'].includes(p.status)).map(pinjaman => (
                      <option key={pinjaman.id_pinjaman} value={pinjaman.id_pinjaman}>
                        {pinjaman.anggota.nama} - {formatRupiah(pinjaman.total_tagihan)} (Sisa: {formatRupiah(pinjaman.sisa_pinjaman)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Jumlah Bulan yang Dibayar</label>
                  <div className="flex items-center gap-[12px]">
                    <select 
                      value={angsuranForm.jumlah_bulan}
                      onChange={(e) => setAngsuranForm({...angsuranForm, jumlah_bulan: parseInt(e.target.value)})}
                      className="w-[120px] bg-white border border-slate-200 rounded-[12px] px-[16px] py-[12px] text-[14px] text-slate-800 focus:outline-none focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7] transition-all shadow-sm"
                    >
                      {[...Array(24).keys()].map(i => (
                        <option key={i+1} value={i+1}>{i+1} Bulan</option>
                      ))}
                    </select>
                    {angsuranForm.id_pinjaman && (() => {
                      const selectedP = pinjamanData.find(p => p.id_pinjaman === parseInt(angsuranForm.id_pinjaman));
                      if (!selectedP) return null;
                      const calculated = Number(selectedP.angsuran_per_bulan) * angsuranForm.jumlah_bulan;
                      const finalAmount = calculated > Number(selectedP.sisa_pinjaman) ? Number(selectedP.sisa_pinjaman) : calculated;
                      
                      return (
                        <div className="flex-1 bg-slate-50 border border-slate-100 rounded-[12px] px-[16px] py-[12px] flex justify-between items-center">
                          <span className="text-[13px] text-slate-500">Total Pembayaran</span>
                          <span className="text-[15px] font-bold text-[#185fa5]">
                            {formatRupiah(finalAmount)}
                          </span>
                        </div>
                      );
                    })()}
                  </div>
                  {angsuranForm.id_pinjaman && (
                    <p className="text-[12px] text-slate-500 mt-[8px]">
                      *Angsuran per bulan: {formatRupiah(pinjamanData.find(p => p.id_pinjaman === parseInt(angsuranForm.id_pinjaman))?.angsuran_per_bulan)}
                    </p>
                  )}
                </div>

              </div>

              <div className="px-[24px] py-[20px] border-t border-slate-100 bg-slate-50/50 flex justify-end gap-[12px]">
                <button 
                  type="button"
                  onClick={() => setIsModalAngsuranOpen(false)}
                  disabled={isSubmitting}
                  className="px-[20px] py-[10px] rounded-[10px] text-[13px] font-semibold text-slate-600 hover:bg-slate-200/50 transition-colors"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-[#1A2F5A] hover:bg-[#162647] text-white px-[20px] py-[10px] rounded-[10px] text-[13px] font-medium transition-colors shadow-sm"
                >
                  {isSubmitting ? 'Memproses...' : 'Proses Pembayaran'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* Modal Detail Simpanan / Pinjaman Aktif */}
      {detailModalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-[20px]">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => { setDetailModalData(null); setDetailModalType(null); }}></div>
          <div className="bg-white w-full max-w-md rounded-[20px] shadow-xl relative z-10 overflow-hidden flex flex-col p-[24px]">
            <div className="flex justify-between items-center mb-[16px]">
              <h2 className="text-[18px] font-bold text-slate-800">Detail {detailModalType === 'simpanan' ? 'Simpanan Anggota' : 'Pinjaman Aktif'}</h2>
              <button onClick={() => { setDetailModalData(null); setDetailModalType(null); }} className="text-slate-400 hover:text-slate-600 p-[4px] rounded-full hover:bg-slate-100 transition-colors">
                <IconX size={20} stroke={2} />
              </button>
            </div>
            
            <div className="bg-slate-50 rounded-[12px] p-[16px] mb-[24px] space-y-[12px]">
              {detailModalType === 'simpanan' ? (
                <>
                  <div className="flex justify-between border-b border-slate-200 pb-[8px]">
                    <span className="text-[13px] text-slate-500">No. Anggota</span>
                    <span className="text-[13px] font-mono text-slate-800">{detailModalData.no_anggota}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-[8px]">
                    <span className="text-[13px] text-slate-500">Nama Anggota</span>
                    <span className="text-[13px] font-semibold text-slate-800">{detailModalData.nama}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-[8px]">
                    <span className="text-[13px] text-slate-500">Simpanan Pokok</span>
                    <span className="text-[13px] font-semibold text-slate-800">{formatRupiah(detailModalData.pokok)}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-[8px]">
                    <span className="text-[13px] text-slate-500">Simpanan Wajib</span>
                    <span className="text-[13px] font-semibold text-slate-800">{formatRupiah(detailModalData.wajib)}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-[8px]">
                    <span className="text-[13px] text-slate-500">Simpanan Sukarela</span>
                    <span className="text-[13px] font-semibold text-slate-800">{formatRupiah(detailModalData.sukarela)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[13px] font-bold text-slate-700">Total Saldo</span>
                    <span className="text-[14px] font-bold text-[#185fa5]">{formatRupiah(detailModalData.total)}</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-between border-b border-slate-200 pb-[8px]">
                    <span className="text-[13px] text-slate-500">Tanggal Pencairan</span>
                    <span className="text-[13px] font-semibold text-slate-800">{new Date(detailModalData.tanggal).toLocaleDateString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-[8px]">
                    <span className="text-[13px] text-slate-500">No. Anggota</span>
                    <span className="text-[13px] font-mono text-slate-800">{detailModalData.anggota?.no_anggota}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-[8px]">
                    <span className="text-[13px] text-slate-500">Nama Anggota</span>
                    <span className="text-[13px] font-semibold text-slate-800">{detailModalData.anggota?.nama}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-[8px]">
                    <span className="text-[13px] text-slate-500">Riwayat Pinjaman</span>
                    <span className="text-[13px] font-semibold text-slate-800">
                      Ke-{pinjamanData.filter(p => p.id_anggota === detailModalData.id_anggota && ['berjalan', 'menunggak', 'lunas', 'disetujui'].includes(p.status)).length}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-[8px]">
                    <span className="text-[13px] text-slate-500">Total Pinjaman</span>
                    <span className="text-[13px] font-semibold text-slate-800">{formatRupiah(detailModalData.total_tagihan)}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-[8px]">
                    <span className="text-[13px] font-bold text-slate-700">Sisa Tagihan</span>
                    <span className="text-[14px] font-bold text-rose-600">{formatRupiah(detailModalData.sisa_pinjaman)}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-[8px]">
                    <span className="text-[13px] text-slate-500">Tenor</span>
                    <span className="text-[13px] font-semibold text-slate-800">{detailModalData.tenor} Bulan</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[13px] text-slate-500">Status</span>
                    <span className="text-[13px] font-bold text-[#4A7CC7] uppercase">{detailModalData.status}</span>
                  </div>
                </>
              )}
            </div>
            
            <button 
              onClick={() => { setDetailModalData(null); setDetailModalType(null); }}
              className="w-full bg-[#1A2F5A] hover:bg-[#162647] text-white py-[12px] rounded-[10px] text-[14px] font-semibold transition-colors"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
