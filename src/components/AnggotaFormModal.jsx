"use client";

import { useState, useEffect } from "react";
import { IconX, IconEye, IconEyeOff } from "@tabler/icons-react";
import axios from "@/lib/axios";

export default function AnggotaFormModal({ isOpen, onClose, initialData, onSuccess }) {
  const [formData, setFormData] = useState({
    nama: "",
    no_telp: "",
    id_cabang: "",
    alamat: "",
    status: "Aktif",
    username: "",
    password: ""
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [cabangs, setCabangs] = useState([]);

  useEffect(() => {
    if (isOpen) {
      // Fetch cabangs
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
    }
  }, [isOpen]);

  useEffect(() => {
    if (initialData) {
      setFormData({
        nama: initialData.nama || "",
        no_telp: initialData.no_telp || "",
        id_cabang: initialData.id_cabang || "",
        alamat: initialData.alamat || "",
        status: initialData.status || "Aktif",
        username: initialData.user?.username || "",
        password: ""
      });
    } else {
      setFormData({
        nama: "",
        no_telp: "",
        id_cabang: "",
        alamat: "",
        status: "Aktif",
        username: "",
        password: ""
      });
    }
    setError(null);
    setShowPassword(false);
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const isEdit = !!initialData;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isEdit) {
        await axios.put(`/anggota/${initialData.id_anggota}`, formData);
      } else {
        await axios.post("/anggota", formData);
      }
      onSuccess(); // Refresh table
      onClose(); // Close modal
    } catch (err) {
      setError(err.response?.data?.message || "Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-800">
            {isEdit ? "Edit Data Anggota" : "Tambah Anggota Baru"}
          </h2>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors"
          >
            <IconX size={20} stroke={2} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto">
          {error && (
            <div className="mb-4 p-3 bg-rose-50 text-rose-600 text-sm rounded-lg border border-rose-100">
              {error}
            </div>
          )}

          <form id="anggota-form" onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Nama Lengkap <span className="text-rose-500">*</span></label>
              <input 
                type="text" 
                required
                value={formData.nama}
                onChange={e => setFormData({...formData, nama: e.target.value})}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#800000] focus:ring-1 focus:ring-[#800000]"
                placeholder="Masukkan nama lengkap"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">No. Handphone <span className="text-rose-500">*</span></label>
                <input 
                  type="tel" 
                  required
                  value={formData.no_telp}
                  onChange={e => setFormData({...formData, no_telp: e.target.value})}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#800000] focus:ring-1 focus:ring-[#800000]"
                  placeholder="0812..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Cabang <span className="text-rose-500">*</span></label>
                <select 
                  required
                  value={formData.id_cabang}
                  onChange={e => setFormData({...formData, id_cabang: e.target.value})}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#800000] focus:ring-1 focus:ring-[#800000]"
                >
                  <option value="">Pilih Cabang</option>
                  {cabangs.map(cabang => (
                    <option key={cabang.id_cabang} value={cabang.id_cabang}>{cabang.nama_cabang}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Alamat Lengkap <span className="text-rose-500">*</span></label>
              <textarea 
                required
                rows={3}
                value={formData.alamat}
                onChange={e => setFormData({...formData, alamat: e.target.value})}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#800000] focus:ring-1 focus:ring-[#800000] resize-none"
                placeholder="Masukkan alamat lengkap"
              ></textarea>
            </div>

            {!isEdit && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Username <span className="text-rose-500">*</span></label>
                  <input 
                    type="text" 
                    required
                    value={formData.username}
                    onChange={e => setFormData({...formData, username: e.target.value})}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#800000] focus:ring-1 focus:ring-[#800000]"
                    placeholder="Masukkan username anggota"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Password <span className="text-rose-500">*</span></label>
                  <div className="relative group">
                    <input 
                      type={showPassword ? "text" : "password"} 
                      required
                      value={formData.password}
                      onChange={e => setFormData({...formData, password: e.target.value})}
                      className="w-full pl-3 pr-10 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#800000] focus:ring-1 focus:ring-[#800000]"
                      placeholder="Masukkan password anggota"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                    >
                      {showPassword ? <IconEyeOff size={18} stroke={1.5} /> : <IconEye size={18} stroke={1.5} />}
                    </button>
                  </div>
                </div>
              </>
            )}

            {isEdit && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Status Keanggotaan</label>
                <select 
                  value={formData.status}
                  onChange={e => setFormData({...formData, status: e.target.value})}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#800000] focus:ring-1 focus:ring-[#800000]"
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Non-Aktif">Non-Aktif</option>
                  <option value="Pending">Pending</option>
                  <option value="Ditolak">Ditolak</option>
                </select>
              </div>
            )}
          </form>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-end gap-3 bg-slate-50">
          <button 
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 transition-colors"
          >
            Batal
          </button>
          <button 
            type="submit"
            form="anggota-form"
            disabled={loading}
            className="px-4 py-2 bg-[#800000] hover:bg-[#8c0f0f] text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>}
            {isEdit ? "Simpan Perubahan" : "Simpan & Buat Akun"}
          </button>
        </div>

      </div>
    </div>
  );
}
