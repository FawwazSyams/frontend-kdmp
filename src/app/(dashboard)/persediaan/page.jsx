"use client";

import { useState, useEffect, useMemo } from "react";
import { IconPlus, IconX, IconAlertCircle, IconSearch, IconPhoto, IconEye, IconEdit, IconTrash } from "@tabler/icons-react";
import axios from "@/lib/axios";

export default function PersediaanPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalTambahOpen, setIsModalTambahOpen] = useState(false);
  
  // Aksi Modals
  const [isModalDetailOpen, setIsModalDetailOpen] = useState(false);
  const [isModalEditOpen, setIsModalEditOpen] = useState(false);
  const [isModalDeleteOpen, setIsModalDeleteOpen] = useState(false);
  const [selectedProduk, setSelectedProduk] = useState(null);

  const [inventoryData, setInventoryData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [kpi, setKpi] = useState({ total: 0, normal: 0, menipis: 0, habis: 0 });

  // Search & Pagination
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("semua");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Form State
  const [selectedItems, setSelectedItems] = useState([{ id_produk: "", qty: "" }]);
  const [idSupplier, setIdSupplier] = useState(1);
  const [tambahForm, setTambahForm] = useState({
    nama: "",
    kategori: "sembako",
    harga: "",
    stok: "",
    gambar: null
  });

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get('/produk');
      const data = res.data.data;
      setInventoryData(data);

      let normal = 0, menipis = 0, habis = 0;
      data.forEach(item => {
        if (item.stok > 50) normal++;
        else if (item.stok > 0 && item.stok <= 50) menipis++;
        else if (item.stok === 0) habis++;
      });

      setKpi({
        total: data.length,
        normal,
        menipis,
        habis
      });
    } catch (error) {
      console.error("Failed to fetch inventory:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(number);
  };

  const handleAddItem = () => {
    setSelectedItems([...selectedItems, { id_produk: "", qty: "" }]);
  };

  const handleRemoveItem = (index) => {
    const newItems = selectedItems.filter((_, i) => i !== index);
    setSelectedItems(newItems);
  };

  const handleChangeItem = (index, field, value) => {
    const newItems = [...selectedItems];
    newItems[index][field] = value;
    setSelectedItems(newItems);
  };

  const handleSubmitPembelian = async () => {
    // Validate
    const validItems = selectedItems.filter(item => item.id_produk !== "" && item.qty !== "" && parseInt(item.qty) > 0);
    if (validItems.length === 0) {
      alert("Pilih minimal satu barang dengan kuantitas yang valid.");
      return;
    }

    setIsSubmitting(true);
    try {
      await axios.post('/barang-masuk', {
        id_supplier: idSupplier,
        items: validItems
      });
      alert('Pembelian berhasil diproses dan stok telah ditambahkan!');
      setIsModalOpen(false);
      setSelectedItems([{ id_produk: "", qty: "" }]);
      fetchInventory(); // reload
    } catch (error) {
      console.error("Failed to submit:", error);
      alert(error.response?.data?.message || 'Gagal menyimpan pembelian.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitTambahBarang = async (e) => {
    e.preventDefault();
    if (!tambahForm.nama || !tambahForm.harga || !tambahForm.stok) {
      return alert("Mohon lengkapi semua field yang wajib!");
    }
    
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('nama', tambahForm.nama);
      formData.append('kategori', tambahForm.kategori);
      formData.append('harga', tambahForm.harga);
      formData.append('stok', tambahForm.stok);
      if (tambahForm.gambar) {
        formData.append('gambar', tambahForm.gambar);
      }

      await axios.post('/produk', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert('Barang berhasil ditambahkan!');
      setIsModalTambahOpen(false);
      setTambahForm({ nama: "", kategori: "sembako", harga: "", stok: "", gambar: null });
      fetchInventory();
    } catch (error) {
      alert(error.response?.data?.message || "Gagal menambahkan barang.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitEditBarang = async (e) => {
    e.preventDefault();
    if (!tambahForm.nama || !tambahForm.harga || !tambahForm.stok) {
      return alert("Mohon lengkapi semua field yang wajib!");
    }
    
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('nama', tambahForm.nama);
      formData.append('kategori', tambahForm.kategori);
      formData.append('harga', tambahForm.harga);
      formData.append('stok', tambahForm.stok);
      if (tambahForm.gambar) {
        formData.append('gambar', tambahForm.gambar);
      }

      await axios.post(`/produk/${selectedProduk.id_produk}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert('Barang berhasil diperbarui!');
      setIsModalEditOpen(false);
      setSelectedProduk(null);
      setTambahForm({ nama: "", kategori: "sembako", harga: "", stok: "", gambar: null });
      fetchInventory();
    } catch (error) {
      alert(error.response?.data?.message || "Gagal memperbarui barang.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitDeleteBarang = async () => {
    setIsSubmitting(true);
    try {
      await axios.delete(`/produk/${selectedProduk.id_produk}`);
      alert('Barang berhasil dihapus!');
      setIsModalDeleteOpen(false);
      setSelectedProduk(null);
      fetchInventory();
    } catch (error) {
      alert(error.response?.data?.message || "Gagal menghapus barang.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredData = useMemo(() => {
    return inventoryData.filter(item => {
      const matchSearch = item.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          `BRG-${String(item.id_produk).padStart(4, '0')}`.toLowerCase().includes(searchTerm.toLowerCase());
      
      let matchStatus = true;
      if (filterStatus === "aman") {
        matchStatus = item.stok > 50;
      } else if (filterStatus === "menipis") {
        matchStatus = item.stok > 0 && item.stok <= 50;
      } else if (filterStatus === "habis") {
        matchStatus = item.stok === 0;
      }

      return matchSearch && matchStatus;
    });
  }, [inventoryData, searchTerm, filterStatus]);

  // Reset pagination when search or filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterStatus]);

  const paginatedData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="space-y-[24px]">

      {/* KPI Section */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-[16px]">
        <div className="bg-white rounded-[16px] p-[20px] shadow-sm border border-slate-100">
          <div className="text-[13px] font-medium text-slate-500 mb-[4px]">Total Item</div>
          <div className="text-[28px] font-bold text-slate-800">{kpi.total}</div>
        </div>
        <div className="bg-white rounded-[16px] p-[20px] shadow-sm border border-slate-100">
          <div className="text-[13px] font-medium text-slate-500 mb-[4px]">Stok Normal</div>
          <div className="text-[28px] font-bold text-emerald-600">{kpi.normal}</div>
        </div>
        <div className="bg-white rounded-[16px] p-[20px] shadow-sm border border-slate-100">
          <div className="text-[13px] font-medium text-slate-500 mb-[4px]">Stok Menipis</div>
          <div className="text-[28px] font-bold text-amber-500">{kpi.menipis}</div>
        </div>
        <div className="bg-white rounded-[16px] p-[20px] shadow-sm border border-slate-100">
          <div className="text-[13px] font-medium text-slate-500 mb-[4px]">Stok Habis</div>
          <div className="text-[28px] font-bold text-rose-600">{kpi.habis}</div>
        </div>
      </div>

      {/* Header Actions & Search */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-[16px] bg-white p-[16px] rounded-[16px] shadow-sm border border-slate-100">
        <div className="flex items-center gap-[16px] w-full sm:w-auto">
          <h2 className="text-[16px] font-bold text-slate-800 ml-[8px] whitespace-nowrap">Daftar Stok</h2>
          <div className="relative flex-1 sm:w-[240px]">
            <div className="absolute inset-y-0 left-0 pl-[16px] flex items-center pointer-events-none text-slate-400">
              <IconSearch size={16} stroke={2} />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-[12px] pl-[40px] pr-[16px] py-[8px] text-[13px] text-slate-800 focus:outline-none focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7] transition-all shadow-sm"
              placeholder="Cari barang..."
            />
          </div>
          <div className="relative w-full sm:w-[160px]">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-[12px] px-[16px] py-[8px] text-[13px] text-slate-800 appearance-none focus:outline-none focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7] transition-all shadow-sm cursor-pointer hover:bg-slate-50"
            >
              <option value="semua">Semua Status</option>
              <option value="aman">Aman</option>
              <option value="menipis">Menipis</option>
              <option value="habis">Habis</option>
            </select>
          </div>
        </div>
        <div className="flex gap-[8px]">
          <button
            onClick={() => setIsModalTambahOpen(true)}
            className="flex items-center gap-[8px] bg-emerald-600 hover:bg-emerald-700 text-white px-[20px] py-[10px] rounded-[12px] text-[13px] font-medium transition-colors shadow-sm"
          >
            <IconPlus size={18} stroke={2} />
            Tambah Barang
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-[8px] bg-[#1A2F5A] hover:bg-[#162647] text-white px-[20px] py-[10px] rounded-[12px] text-[13px] font-medium transition-colors shadow-sm"
          >
            <IconPlus size={18} stroke={2} />
            Buat Pembelian
          </button>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-[16px] shadow-sm border border-slate-100 overflow-hidden">
        {isLoading ? (
          <div className="text-center text-slate-500 p-10">Memuat stok barang...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr>
                  <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">ID Barang</th>
                  <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">Nama Barang</th>
                  <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">Kategori</th>
                  <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">Harga Jual</th>
                  <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 whitespace-nowrap">Stok Sisa</th>
                  <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 text-center whitespace-nowrap">Status</th>
                  <th className="pt-[24px] pb-[16px] px-[24px] text-[12px] font-medium text-slate-500 border-b border-slate-100 text-center whitespace-nowrap">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.map((row) => (
                  <tr key={row.id_produk} className="group hover:bg-slate-50/50 transition-colors">
                    <td className="py-[16px] px-[24px] text-[13px] font-mono text-slate-500 border-b border-slate-50">BRG-{String(row.id_produk).padStart(4, '0')}</td>
                    <td className="py-[16px] px-[24px] border-b border-slate-50">
                      <div className="flex items-center gap-[12px]">
                        {row.gambar ? (
                          <img src={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/storage/${row.gambar}`} alt={row.nama} className="w-[32px] h-[32px] rounded-[8px] object-cover" />
                        ) : (
                          <div className="w-[32px] h-[32px] rounded-[8px] bg-slate-100 flex items-center justify-center text-[16px]">
                            📦
                          </div>
                        )}
                        <span className="text-[13px] font-semibold text-[#10253b]">{row.nama}</span>
                      </div>
                    </td>
                    <td className="py-[16px] px-[24px] text-[13px] text-slate-600 border-b border-slate-50 capitalize">{row.kategori}</td>
                    <td className="py-[16px] px-[24px] text-[13px] text-slate-600 border-b border-slate-50">{formatRupiah(row.harga)}</td>
                    <td className="py-[16px] px-[24px] text-[14px] font-bold text-slate-700 border-b border-slate-50">{row.stok}</td>
                    <td className="py-[16px] px-[24px] border-b border-slate-50 text-center">
                      {row.stok > 50 && <span className="inline-flex items-center px-[10px] py-[4px] rounded-md text-[11px] font-semibold border text-emerald-700 bg-emerald-50 border-emerald-200">Aman</span>}
                      {row.stok > 0 && row.stok <= 50 && <span className="inline-flex items-center gap-1 px-[10px] py-[4px] rounded-md text-[11px] font-semibold border text-amber-700 bg-amber-50 border-amber-200"><IconAlertCircle size={12} stroke={2} /> Menipis</span>}
                      {row.stok === 0 && <span className="inline-flex items-center px-[10px] py-[4px] rounded-md text-[11px] font-semibold border text-rose-700 bg-rose-50 border-rose-200">Habis</span>}
                    </td>
                    <td className="py-[16px] px-[24px] border-b border-slate-50 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-[8px]">
                        <button 
                          onClick={() => { setSelectedProduk(row); setIsModalDetailOpen(true); }}
                          className="text-slate-400 hover:text-[#4A7CC7] transition-colors p-[6px] rounded-full hover:bg-blue-50"
                        >
                          <IconEye size={18} stroke={2} />
                        </button>
                        <button 
                          onClick={() => { 
                            setSelectedProduk(row); 
                            setTambahForm({
                              nama: row.nama,
                              kategori: row.kategori,
                              harga: row.harga,
                              stok: row.stok,
                              gambar: null // we don't preview the old image via input file, it needs a separate handling if we want
                            });
                            setIsModalEditOpen(true); 
                          }}
                          className="text-slate-400 hover:text-amber-500 transition-colors p-[6px] rounded-full hover:bg-amber-50"
                        >
                          <IconEdit size={18} stroke={2} />
                        </button>
                        <button 
                          onClick={() => { setSelectedProduk(row); setIsModalDeleteOpen(true); }}
                          className="text-slate-400 hover:text-rose-500 transition-colors p-[6px] rounded-full hover:bg-rose-50"
                        >
                          <IconTrash size={18} stroke={2} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {paginatedData.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center py-[40px] text-slate-500 text-[14px]">
                      Tidak ada barang ditemukan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {filteredData.length > itemsPerPage && (
          <div className="p-[24px] flex flex-col sm:flex-row justify-between items-center border-t border-slate-100 gap-[16px]">
            <span className="text-[13px] text-slate-500">
              Menampilkan {Math.min((currentPage - 1) * itemsPerPage + 1, filteredData.length)}-{Math.min(currentPage * itemsPerPage, filteredData.length)} dari {filteredData.length} barang
            </span>
            <div className="flex gap-[8px]">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => prev - 1)}
                className="px-[12px] py-[6px] border border-slate-200 rounded-[8px] text-[13px] disabled:opacity-50 hover:bg-slate-50"
              >
                Sebelumnnya
              </button>
              <button
                disabled={currentPage >= Math.ceil(filteredData.length / itemsPerPage)}
                onClick={() => setCurrentPage(prev => prev + 1)}
                className="px-[12px] py-[6px] border border-slate-200 rounded-[8px] text-[13px] disabled:opacity-50 hover:bg-slate-50"
              >
                Selanjutnya
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal Pembelian */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-[20px]">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => !isSubmitting && setIsModalOpen(false)}></div>
          <div className="bg-white w-full max-w-2xl rounded-[20px] shadow-xl relative z-10 overflow-hidden flex flex-col max-h-[90vh]">

            <div className="px-[24px] py-[20px] border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-[18px] font-bold text-slate-800">Buat Pembelian</h2>
              <button
                onClick={() => !isSubmitting && setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors p-[4px] rounded-full hover:bg-slate-200/50"
              >
                <IconX size={20} stroke={2} />
              </button>
            </div>

            <div className="p-[24px] overflow-y-auto flex-1 scrollbar-thin scrollbar-thumb-slate-200">
              <div className="space-y-[20px]">

                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Pilih Supplier</label>
                  <select
                    value={idSupplier}
                    onChange={(e) => setIdSupplier(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-[12px] px-[16px] py-[12px] text-[14px] text-slate-800 focus:outline-none focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7] transition-all shadow-sm"
                  >
                    <option value={1}>PT. Sembako Maju Bersama</option>
                  </select>
                </div>

                <div className="space-y-[12px]">
                  <label className="block text-[13px] font-bold text-slate-700">Daftar Barang (Restock)</label>

                  {selectedItems.map((item, index) => (
                    <div key={index} className="flex gap-[12px] items-center bg-slate-50 p-[12px] rounded-[12px] border border-slate-100">
                      <select
                        value={item.id_produk}
                        onChange={(e) => handleChangeItem(index, 'id_produk', e.target.value)}
                        className="flex-1 bg-white border border-slate-200 rounded-[8px] px-[12px] py-[8px] text-[13px] text-slate-800 focus:outline-none focus:border-[#4A7CC7]"
                      >
                        <option value="">Pilih barang...</option>
                        {inventoryData.map(inv => (
                          <option key={inv.id_produk} value={inv.id_produk}>{inv.nama} (Sisa: {inv.stok})</option>
                        ))}
                      </select>

                      <div className="relative w-[120px]">
                        <input
                          type="number"
                          min="1"
                          placeholder="Qty"
                          value={item.qty}
                          onChange={(e) => handleChangeItem(index, 'qty', e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-[8px] pl-[12px] pr-[36px] py-[8px] text-[13px] text-slate-800 focus:outline-none focus:border-[#4A7CC7]"
                        />
                        <span className="absolute inset-y-0 right-[12px] flex items-center text-[12px] text-slate-400 pointer-events-none">
                          pcs
                        </span>
                      </div>

                      {selectedItems.length > 1 && (
                        <button
                          onClick={() => handleRemoveItem(index)}
                          className="w-[32px] h-[32px] flex items-center justify-center rounded-[8px] text-rose-500 hover:bg-rose-50 transition-colors"
                        >
                          <IconX size={16} stroke={2} />
                        </button>
                      )}
                    </div>
                  ))}

                  <button
                    onClick={handleAddItem}
                    className="text-[13px] font-semibold text-[#4A7CC7] hover:text-[#2d5696] flex items-center gap-[4px] py-[4px]"
                  >
                    <IconPlus size={16} stroke={2} />
                    Tambah Baris Barang
                  </button>
                </div>

                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Catatan / Keterangan</label>
                  <textarea
                    rows={2}
                    className="w-full bg-white border border-slate-200 rounded-[12px] px-[16px] py-[12px] text-[14px] text-slate-800 focus:outline-none focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7] transition-all shadow-sm resize-none"
                    placeholder="Contoh: Stok beras merah menipis..."
                  ></textarea>
                </div>

              </div>
            </div>

            <div className="px-[24px] py-[20px] border-t border-slate-100 bg-slate-50/50 flex justify-end gap-[12px]">
              <button
                onClick={() => setIsModalOpen(false)}
                disabled={isSubmitting}
                className="px-[20px] py-[10px] rounded-[10px] text-[13px] font-semibold text-slate-600 hover:bg-slate-200/50 transition-colors"
              >
                Batal
              </button>
              <button
                onClick={handleSubmitPembelian}
                disabled={isSubmitting}
                className="bg-[#1A2F5A] hover:bg-[#162647] text-white px-[20px] py-[10px] rounded-[10px] text-[13px] font-medium transition-colors shadow-sm"
              >
                {isSubmitting ? 'Menyimpan...' : 'Simpan Pembelian'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Tambah Barang */}
      {isModalTambahOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-[20px]">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => !isSubmitting && setIsModalTambahOpen(false)}></div>
          <div className="bg-white w-full max-w-lg rounded-[20px] shadow-xl relative z-10 overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="px-[24px] py-[20px] border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-[18px] font-bold text-slate-800">Tambah Barang Baru</h2>
              <button
                onClick={() => !isSubmitting && setIsModalTambahOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors p-[4px] rounded-full hover:bg-slate-200/50"
              >
                <IconX size={20} stroke={2} />
              </button>
            </div>

            <form onSubmit={submitTambahBarang} className="flex-1 overflow-y-auto p-[24px]">
              <div className="space-y-[20px]">
                
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Nama Barang *</label>
                  <input
                    type="text"
                    required
                    value={tambahForm.nama}
                    onChange={(e) => setTambahForm({ ...tambahForm, nama: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-[12px] px-[16px] py-[12px] text-[14px] text-slate-800 focus:outline-none focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7] transition-all shadow-sm"
                    placeholder="Contoh: Beras Premium"
                  />
                </div>

                <div className="grid grid-cols-2 gap-[16px]">
                  <div>
                    <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Kategori *</label>
                    <select
                      value={tambahForm.kategori}
                      onChange={(e) => setTambahForm({ ...tambahForm, kategori: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-[12px] px-[16px] py-[12px] text-[14px] text-slate-800 focus:outline-none focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7] transition-all shadow-sm"
                    >
                      <option value="sembako">Sembako</option>
                      <option value="minuman">Minuman</option>
                      <option value="snack">Snack</option>
                      <option value="atk">ATK</option>
                      <option value="lainnya">Lainnya</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Stok Awal *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={tambahForm.stok}
                      onChange={(e) => setTambahForm({ ...tambahForm, stok: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-[12px] px-[16px] py-[12px] text-[14px] text-slate-800 focus:outline-none focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7] transition-all shadow-sm"
                      placeholder="0"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Harga Jual (Rp) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={tambahForm.harga}
                    onChange={(e) => setTambahForm({ ...tambahForm, harga: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-[12px] px-[16px] py-[12px] text-[14px] text-slate-800 focus:outline-none focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7] transition-all shadow-sm"
                    placeholder="Contoh: 15000"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Upload Gambar</label>
                  <div className="flex items-center gap-[12px]">
                    <div className="w-[64px] h-[64px] rounded-[12px] bg-slate-50 border border-slate-200 flex items-center justify-center overflow-hidden">
                      {tambahForm.gambar ? (
                        <img src={URL.createObjectURL(tambahForm.gambar)} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <IconPhoto className="text-slate-400" size={24} />
                      )}
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setTambahForm({ ...tambahForm, gambar: e.target.files[0] });
                        }
                      }}
                      className="text-[13px] text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[13px] file:font-semibold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-100"
                    />
                  </div>
                </div>

              </div>

              <div className="mt-[32px] pt-[20px] border-t border-slate-100 flex justify-end gap-[12px]">
                <button
                  type="button"
                  onClick={() => setIsModalTambahOpen(false)}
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
                  {isSubmitting ? 'Menyimpan...' : 'Simpan Barang'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Detail Barang */}
      {isModalDetailOpen && selectedProduk && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-[20px]">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsModalDetailOpen(false)}></div>
          <div className="bg-white w-full max-w-sm rounded-[20px] shadow-xl relative z-10 overflow-hidden flex flex-col p-[24px]">
            <div className="flex justify-between items-center mb-[16px]">
              <h2 className="text-[18px] font-bold text-slate-800">Detail Barang</h2>
              <button onClick={() => setIsModalDetailOpen(false)} className="text-slate-400 hover:text-slate-600 p-[4px] rounded-full hover:bg-slate-100 transition-colors">
                <IconX size={20} stroke={2} />
              </button>
            </div>
            
            <div className="flex flex-col items-center mb-[20px]">
              {selectedProduk.gambar ? (
                <img src={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/storage/${selectedProduk.gambar}`} alt={selectedProduk.nama} className="w-[120px] h-[120px] rounded-[16px] object-cover shadow-sm mb-[16px]" />
              ) : (
                <div className="w-[120px] h-[120px] rounded-[16px] bg-slate-100 flex items-center justify-center text-[48px] shadow-sm mb-[16px]">
                  📦
                </div>
              )}
              <h3 className="text-[18px] font-bold text-slate-800 text-center">{selectedProduk.nama}</h3>
              <p className="text-[13px] text-slate-500 font-mono mt-[4px]">BRG-{String(selectedProduk.id_produk).padStart(4, '0')}</p>
            </div>

            <div className="bg-slate-50 rounded-[12px] p-[16px] space-y-[12px]">
              <div className="flex justify-between border-b border-slate-200 pb-[8px]">
                <span className="text-[13px] text-slate-500">Kategori</span>
                <span className="text-[13px] font-semibold text-slate-800 capitalize">{selectedProduk.kategori}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-[8px]">
                <span className="text-[13px] text-slate-500">Harga Jual</span>
                <span className="text-[13px] font-semibold text-slate-800">{formatRupiah(selectedProduk.harga)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[13px] text-slate-500">Stok Sisa</span>
                <span className="text-[14px] font-bold text-[#4A7CC7]">{selectedProduk.stok}</span>
              </div>
            </div>
            
            <button 
              onClick={() => setIsModalDetailOpen(false)}
              className="mt-[24px] w-full bg-[#1A2F5A] hover:bg-[#162647] text-white py-[12px] rounded-[10px] text-[14px] font-semibold transition-colors"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* Modal Edit Barang */}
      {isModalEditOpen && selectedProduk && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-[20px]">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => !isSubmitting && setIsModalEditOpen(false)}></div>
          <div className="bg-white w-full max-w-lg rounded-[20px] shadow-xl relative z-10 overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="px-[24px] py-[20px] border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-[18px] font-bold text-slate-800">Edit Barang</h2>
              <button
                onClick={() => !isSubmitting && setIsModalEditOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors p-[4px] rounded-full hover:bg-slate-200/50"
              >
                <IconX size={20} stroke={2} />
              </button>
            </div>

            <form onSubmit={submitEditBarang} className="flex-1 overflow-y-auto p-[24px]">
              <div className="space-y-[20px]">
                
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Nama Barang *</label>
                  <input
                    type="text"
                    required
                    value={tambahForm.nama}
                    onChange={(e) => setTambahForm({ ...tambahForm, nama: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-[12px] px-[16px] py-[12px] text-[14px] text-slate-800 focus:outline-none focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7] transition-all shadow-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-[16px]">
                  <div>
                    <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Kategori *</label>
                    <select
                      value={tambahForm.kategori}
                      onChange={(e) => setTambahForm({ ...tambahForm, kategori: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-[12px] px-[16px] py-[12px] text-[14px] text-slate-800 focus:outline-none focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7] transition-all shadow-sm"
                    >
                      <option value="sembako">Sembako</option>
                      <option value="minuman">Minuman</option>
                      <option value="snack">Snack</option>
                      <option value="atk">ATK</option>
                      <option value="lainnya">Lainnya</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Stok Awal *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={tambahForm.stok}
                      onChange={(e) => setTambahForm({ ...tambahForm, stok: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-[12px] px-[16px] py-[12px] text-[14px] text-slate-800 focus:outline-none focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7] transition-all shadow-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Harga Jual (Rp) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={tambahForm.harga}
                    onChange={(e) => setTambahForm({ ...tambahForm, harga: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-[12px] px-[16px] py-[12px] text-[14px] text-slate-800 focus:outline-none focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7] transition-all shadow-sm"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-[8px]">Upload Gambar Baru (Opsional)</label>
                  <div className="flex items-center gap-[12px]">
                    <div className="w-[64px] h-[64px] rounded-[12px] bg-slate-50 border border-slate-200 flex items-center justify-center overflow-hidden">
                      {tambahForm.gambar ? (
                        <img src={URL.createObjectURL(tambahForm.gambar)} alt="Preview" className="w-full h-full object-cover" />
                      ) : selectedProduk.gambar ? (
                        <img src={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/storage/${selectedProduk.gambar}`} alt="Current" className="w-full h-full object-cover" />
                      ) : (
                        <IconPhoto className="text-slate-400" size={24} />
                      )}
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setTambahForm({ ...tambahForm, gambar: e.target.files[0] });
                        }
                      }}
                      className="text-[13px] text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[13px] file:font-semibold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-100"
                    />
                  </div>
                </div>

              </div>

              <div className="mt-[32px] pt-[20px] border-t border-slate-100 flex justify-end gap-[12px]">
                <button
                  type="button"
                  onClick={() => setIsModalEditOpen(false)}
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
                  {isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus */}
      {isModalDeleteOpen && selectedProduk && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-[20px]">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => !isSubmitting && setIsModalDeleteOpen(false)}></div>
          <div className="bg-white w-full max-w-sm rounded-[20px] shadow-xl relative z-10 p-[24px] flex flex-col items-center text-center">
            <div className="w-[48px] h-[48px] rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mb-[16px]">
              <IconAlertCircle size={24} stroke={3} />
            </div>
            <h2 className="text-[18px] font-bold text-slate-800 mb-[8px]">Hapus Barang?</h2>
            <p className="text-[14px] text-slate-500 mb-[24px]">
              Anda yakin ingin menghapus <strong>{selectedProduk.nama}</strong> dari data persediaan? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex w-full gap-[12px]">
              <button 
                onClick={() => setIsModalDeleteOpen(false)}
                disabled={isSubmitting}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-[10px] rounded-[10px] text-[14px] font-semibold transition-colors"
              >
                Batal
              </button>
              <button 
                onClick={submitDeleteBarang}
                disabled={isSubmitting}
                className="flex-1 bg-rose-600 hover:bg-rose-700 text-white py-[10px] rounded-[10px] text-[14px] font-semibold transition-colors"
              >
                {isSubmitting ? 'Menghapus...' : 'Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
