"use client";

import { useState, useEffect, useCallback } from "react";
import { IconSearch, IconChevronDown, IconEye, IconEdit, IconTrash, IconCheck, IconX } from "@tabler/icons-react";
import axios from "@/lib/axios";
import AnggotaFormModal from "@/components/AnggotaFormModal";

export default function AnggotaPage() {
  const [anggotaData, setAnggotaData] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Fitur Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAnggota, setSelectedAnggota] = useState(null); // null = tambah baru
  
  // Filter & Search
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterCabang, setFilterCabang] = useState("");
  const [cabangs, setCabangs] = useState([]);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    // Fetch cabangs for filter
    const fetchCabangs = async () => {
      try {
        const res = await axios.get('/cabang');
        if (res.data.success) {
          setCabangs(res.data.data);
        }
      } catch (err) {
        console.error("Failed to load branches", err);
      }
    };
    fetchCabangs();
  }, []);

  const fetchAnggota = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get("/anggota", {
        params: {
          search,
          status: filterStatus,
          cabang: filterCabang
        }
      });
      if (response.data.success) {
        setAnggotaData(response.data.data);
      }
    } catch (error) {
      console.error("Gagal mengambil data anggota", error);
    } finally {
      setLoading(false);
    }
  }, [search, filterStatus, filterCabang]);

  // Debounce search effect (simple implementation)
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      setCurrentPage(1); // Reset page on filter
      fetchAnggota();
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [search, filterStatus, filterCabang, fetchAnggota]);

  const handleAdd = () => {
    setSelectedAnggota(null);
    setIsModalOpen(true);
  };

  const handleEdit = (anggota) => {
    setSelectedAnggota(anggota);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (confirm("Apakah Anda yakin ingin menghapus anggota ini beserta akunnya?")) {
      try {
        await axios.delete(`/anggota/${id}`);
        fetchAnggota();
      } catch (error) {
        alert(error.response?.data?.message || "Gagal menghapus data");
      }
    }
  };

  const handleApprove = async (id) => {
    if (confirm("Setujui pendaftaran ini?")) {
      try {
        await axios.post(`/anggota/${id}/approve`);
        fetchAnggota();
      } catch (error) {
        alert(error.response?.data?.message || "Gagal menyetujui");
      }
    }
  };

  const handleReject = async (id) => {
    if (confirm("Tolak pendaftaran ini?")) {
      try {
        await axios.post(`/anggota/${id}/reject`);
        fetchAnggota();
      } catch (error) {
        alert(error.response?.data?.message || "Gagal menolak");
      }
    }
  };

  const formatDate = (dateString) => {
    const options = { day: '2-digit', month: 'short', year: 'numeric' };
    return new Date(dateString).toLocaleDateString('id-ID', options);
  };

  return (
    <div className="space-y-[24px] relative">
      
      {/* Tombol Tambah */}
      <div className="flex justify-end">
        <button 
          onClick={handleAdd}
          className="bg-[#800000] hover:bg-[#8c0f0f] text-white px-[20px] py-[10px] rounded-[10px] text-[13px] font-medium transition-colors shadow-sm"
        >
          Tambah Anggota
        </button>
      </div>

      {/* Baris Filter */}
      <div className="flex flex-col sm:flex-row items-center gap-[16px]">
        <div className="relative w-full sm:w-[280px]">
          <div className="absolute inset-y-0 left-0 pl-[14px] flex items-center pointer-events-none text-slate-400">
            <IconSearch size={16} stroke={2} />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-[10px] pl-[38px] pr-[14px] py-[10px] text-[13px] text-slate-800 focus:outline-none focus:border-[#800000] focus:ring-1 focus:ring-[#800000] transition-all shadow-sm"
            placeholder="Cari nama / nomor anggota..."
          />
        </div>

        <div className="relative w-full sm:w-[160px]">
          <select 
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-[10px] pl-[14px] pr-[36px] py-[10px] text-[13px] text-slate-800 appearance-none focus:outline-none focus:border-[#800000] focus:ring-1 focus:ring-[#800000] transition-all shadow-sm"
          >
            <option value="">Semua Status</option>
            <option value="Pending">Pending</option>
            <option value="Aktif">Aktif</option>
            <option value="Non-Aktif">Non-Aktif</option>
            <option value="Ditolak">Ditolak</option>
          </select>
          <div className="absolute inset-y-0 right-0 pr-[14px] flex items-center pointer-events-none text-slate-400">
            <IconChevronDown size={16} stroke={2} />
          </div>
        </div>

        <div className="relative w-full sm:w-[160px]">
          <select 
            value={filterCabang}
            onChange={(e) => setFilterCabang(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-[10px] pl-[14px] pr-[36px] py-[10px] text-[13px] text-slate-800 appearance-none focus:outline-none focus:border-[#800000] focus:ring-1 focus:ring-[#800000] transition-all shadow-sm"
          >
            <option value="">Semua Cabang</option>
            {cabangs.map(cabang => (
              <option key={cabang.id_cabang} value={cabang.id_cabang}>{cabang.nama_cabang}</option>
            ))}
          </select>
          <div className="absolute inset-y-0 right-0 pr-[14px] flex items-center pointer-events-none text-slate-400">
            <IconChevronDown size={16} stroke={2} />
          </div>
        </div>
      </div>

      {/* Tabel Data */}
      <div className="bg-white rounded-[16px] shadow-sm border border-slate-100 overflow-hidden flex flex-col relative min-h-[400px]">
        {loading && (
           <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-10 flex items-center justify-center">
             <div className="w-8 h-8 border-4 border-[#800000] border-t-transparent rounded-full animate-spin"></div>
           </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">No</th>
                <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">No. Anggota</th>
                <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">Nama</th>
                <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">No. HP</th>
                <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">Cabang</th>
                <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">Tgl Daftar</th>
                <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">Status</th>
                <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {!loading && anggotaData.length === 0 && (
                <tr>
                  <td colSpan="8" className="py-[32px] text-center text-sm text-slate-500">
                    Tidak ada data anggota ditemukan.
                  </td>
                </tr>
              )}
              {anggotaData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((row, index) => (
                <tr key={row.id_anggota} className="group hover:bg-slate-50/50 transition-colors">
                  <td className="py-[16px] px-[24px] text-[13px] text-slate-600 border-b border-slate-50">{(currentPage - 1) * itemsPerPage + index + 1}</td>
                  <td className="py-[16px] px-[24px] text-[13px] font-mono text-slate-600 border-b border-slate-50">{row.no_anggota || '-'}</td>
                  <td className="py-[16px] px-[24px] text-[13px] font-semibold text-[#10253b] border-b border-slate-50">{row.nama}</td>
                  <td className="py-[16px] px-[24px] text-[13px] text-slate-600 border-b border-slate-50">{row.no_telp}</td>
                  <td className="py-[16px] px-[24px] text-[13px] text-slate-600 border-b border-slate-50">{row.cabang || '-'}</td>
                  <td className="py-[16px] px-[24px] text-[13px] text-slate-600 border-b border-slate-50">{formatDate(row.created_at)}</td>
                  <td className="py-[16px] px-[24px] border-b border-slate-50">
                    {row.status === 'Aktif' ? (
                      <span className="inline-flex items-center px-[8px] py-[2px] rounded-md text-[11px] font-medium text-emerald-600 bg-emerald-50 border border-emerald-100">
                        Aktif
                      </span>
                    ) : row.status === 'Pending' ? (
                      <span className="inline-flex items-center px-[8px] py-[2px] rounded-md text-[11px] font-medium text-amber-600 bg-amber-50 border border-amber-100">
                        Pending
                      </span>
                    ) : row.status === 'Ditolak' ? (
                      <span className="inline-flex items-center px-[8px] py-[2px] rounded-md text-[11px] font-medium text-rose-600 bg-rose-50 border border-rose-100">
                        Ditolak
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-[8px] py-[2px] rounded-md text-[11px] font-medium text-slate-600 bg-slate-100 border border-slate-200">
                        Non-Aktif
                      </span>
                    )}
                  </td>
                  <td className="py-[16px] px-[24px] border-b border-slate-50 text-center">
                    <div className="flex items-center justify-center gap-[8px]">
                      {row.status === 'Pending' && (
                        <>
                          <button 
                            onClick={() => handleApprove(row.id_anggota)}
                            className="text-slate-400 hover:text-emerald-500 transition-colors" 
                            title="Setujui"
                          >
                            <IconCheck size={16} stroke={2} />
                          </button>
                          <button 
                            onClick={() => handleReject(row.id_anggota)}
                            className="text-slate-400 hover:text-rose-500 transition-colors" 
                            title="Tolak"
                          >
                            <IconX size={16} stroke={2} />
                          </button>
                        </>
                      )}
                      
                      <button 
                        onClick={() => handleEdit(row)}
                        className="text-slate-400 hover:text-amber-500 transition-colors" 
                        title="Edit Data"
                      >
                        <IconEdit size={16} stroke={2} />
                      </button>
                      <button 
                        onClick={() => handleDelete(row.id_anggota)}
                        className="text-slate-400 hover:text-rose-500 transition-colors" 
                        title="Hapus Data"
                      >
                        <IconTrash size={16} stroke={2} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Pagination Footer */}
        <div className="p-[24px] mt-auto flex flex-col sm:flex-row items-center justify-between border-t border-slate-100 gap-[16px]">
          <div className="text-[13px] text-slate-500">
            Menampilkan {Math.min((currentPage - 1) * itemsPerPage + 1, anggotaData.length)}-{Math.min(currentPage * itemsPerPage, anggotaData.length)} dari {anggotaData.length} data
          </div>
          <div className="flex gap-[8px]">
            <button 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => prev - 1)}
              className="px-[12px] py-[6px] border border-slate-200 rounded-[8px] text-[13px] disabled:opacity-50 hover:bg-slate-50"
            >
              Sebelumnnya
            </button>
            <button 
              disabled={currentPage >= Math.ceil(anggotaData.length / itemsPerPage)}
              onClick={() => setCurrentPage(prev => prev + 1)}
              className="px-[12px] py-[6px] border border-slate-200 rounded-[8px] text-[13px] disabled:opacity-50 hover:bg-slate-50"
            >
              Selanjutnya
            </button>
          </div>
        </div>
      </div>

      <AnggotaFormModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={selectedAnggota}
        onSuccess={fetchAnggota}
      />
    </div>
  );
}
