"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { IconBuildingCommunity, IconEye, IconEyeOff } from "@tabler/icons-react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "@/lib/axios";

export default function LoginPage() {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  
  // Login State
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  
  // Register State
  const [nama, setNama] = useState("");
  const [alamat, setAlamat] = useState("");
  const [noTelp, setNoTelp] = useState("");
  const [idCabang, setIdCabang] = useState("");
  const [cabangs, setCabangs] = useState([]);
  const [registerUsername, setRegisterUsername] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const { login, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Fetch cabangs for registration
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

  // Redirect if already logged in
  useEffect(() => {
    if (user && user.roles) {
      if (user.roles.includes('admin')) router.push("/dashboard");
      else if (user.roles.includes('admin_gudang')) router.push("/persediaan");
      else if (user.roles.includes('kasir')) router.push("/pos");
      else if (user.roles.includes('pengurus')) router.push("/dashboard");
      else if (user.roles.includes('anggota')) router.push("/portal");
      else router.push("/unauthorized");
    }
  }, [user, router]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setIsLoading(true);

    const result = await login(username, password);
    if (!result.success) {
      setError("Username atau password salah");
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    
    if (!idCabang) {
      setError("Pilih cabang terlebih dahulu");
      return;
    }
    
    setIsLoading(true);

    try {
      const res = await axios.post('/register-anggota', {
        nama,
        alamat,
        no_telp: noTelp,
        id_cabang: parseInt(idCabang),
        username: registerUsername,
        password: registerPassword
      });
      
      if (res.data.success) {
        setSuccessMsg(res.data.message);
        // Reset form
        setNama("");
        setAlamat("");
        setNoTelp("");
        setIdCabang("");
        setRegisterUsername("");
        setRegisterPassword("");
        setShowRegisterPassword(false);
        setIsRegisterMode(false);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Terjadi kesalahan saat mendaftar");
    } finally {
      setIsLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.1 } }
  };
  
  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="flex min-h-screen font-sans bg-white overflow-hidden">
      {/* KIRI - BRANDING AREA */}
      <motion.div 
        initial={{ x: "-100%" }}
        animate={{ x: 0 }}
        transition={{ type: "tween", duration: 0.8, ease: "anticipate" }}
        className="hidden lg:flex flex-col items-center justify-center w-[40%] bg-[#800000] p-10 relative overflow-hidden"
      >
        {/* Dekorasi Background */}
        <motion.div 
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
          transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
          className="absolute top-[-10%] left-[-10%] w-[300px] h-[300px] rounded-full bg-white/10 blur-[80px]"
        />
        <motion.div 
          animate={{ scale: [1, 1.5, 1], opacity: [0.3, 0.6, 0.3] }}
          transition={{ repeat: Infinity, duration: 10, ease: "easeInOut", delay: 1 }}
          className="absolute bottom-[-10%] right-[-10%] w-[300px] h-[300px] rounded-full bg-red-400/20 blur-[80px]"
        />

        <div className="relative z-10 flex flex-col items-center text-center">
          <motion.div 
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", delay: 0.5, stiffness: 200, damping: 20 }}
            className="w-[90px] h-[90px] rounded-[24px] bg-white flex items-center justify-center mb-8 shadow-2xl shadow-red-900/50 border border-white/20 overflow-hidden relative"
          >
             <img src="/logo.png" alt="Logo Koperasi" className="w-full h-full object-cover" />
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
            className="text-white text-3xl font-bold mb-3 tracking-tight"
          >
            Koperasi Merah Putih
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}
            className="text-white/80 text-sm max-w-[280px] leading-relaxed"
          >
            Sistem Informasi terpadu untuk Koperasi Desa Merah Putih. Kelola keanggotaan, simpan pinjam, dan transaksi dalam satu portal yang modern.
          </motion.p>
        </div>
        
        <div className="absolute bottom-8 left-0 right-0 text-center text-white/50 text-xs">
          &copy; {new Date().getFullYear()} Koperasi Desa Merah Putih
        </div>
      </motion.div>

      {/* KANAN - FORM AREA */}
      <div className="flex-1 flex items-center justify-center p-6 bg-white relative overflow-y-auto max-h-screen">
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="w-full max-w-[380px] z-10 py-10"
        >
          <AnimatePresence mode="wait">
            {!isRegisterMode ? (
              <motion.div key="login-form" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                <div className="mb-8">
                  <h2 className="text-[24px] font-bold text-[#800000] mb-1">Masuk ke Sistem</h2>
                  <p className="text-[14px] text-gray-500">Silakan login untuk melanjutkan</p>
                </div>

                <form onSubmit={handleLoginSubmit} className="space-y-5">
                  <div>
                    <label className="block text-[13px] font-semibold text-gray-700 mb-[6px]">
                      Username
                    </label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      className="w-full px-[14px] py-[10px] border border-gray-200 rounded-[12px] text-[14px] focus:outline-none focus:border-[#800000] focus:ring-2 focus:ring-[#800000]/20 transition-all bg-gray-50 hover:bg-white text-gray-800"
                      placeholder="Masukkan username"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-semibold text-gray-700 mb-[6px]">
                      Password
                    </label>
                    <div className="relative group">
                      <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="w-full pl-[14px] pr-[40px] py-[10px] border border-gray-200 rounded-[12px] text-[14px] focus:outline-none focus:border-[#800000] focus:ring-2 focus:ring-[#800000]/20 transition-all bg-gray-50 hover:bg-white text-gray-800"
                        placeholder="Masukkan password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-[12px] flex items-center text-gray-400 group-hover:text-gray-600 transition-colors"
                      >
                        {showPassword ? <IconEyeOff size={18} stroke={1.5} /> : <IconEye size={18} stroke={1.5} />}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="text-red-500 text-[13px] font-medium p-2 bg-red-50 rounded-lg border border-red-100">
                      {error}
                    </motion.div>
                  )}
                  {successMsg && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="text-green-600 text-[13px] font-medium p-2 bg-green-50 rounded-lg border border-green-100">
                      {successMsg}
                    </motion.div>
                  )}

                  <div className="pt-2">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      disabled={isLoading}
                      className="w-full bg-gradient-to-r from-[#800000] to-[#800000] hover:from-[#8c0f0f] hover:to-[#800000] text-white py-[12px] rounded-[12px] text-[14px] font-medium transition-all shadow-lg shadow-red-900/20 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center"
                    >
                      {isLoading ? (
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full" />
                      ) : (
                        "Masuk Sekarang"
                      )}
                    </motion.button>
                  </div>
                  
                  <div className="text-center pt-4">
                    <p className="text-sm text-gray-500">
                      Belum menjadi anggota?{" "}
                      <button type="button" onClick={() => setIsRegisterMode(true)} className="text-[#800000] font-semibold hover:underline">
                        Daftar di sini
                      </button>
                    </p>
                  </div>
                </form>
              </motion.div>
            ) : (
              <motion.div key="register-form" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="mb-8">
                  <h2 className="text-[24px] font-bold text-[#800000] mb-1">Daftar Anggota</h2>
                  <p className="text-[14px] text-gray-500">Isi data untuk bergabung dengan Koperasi</p>
                </div>

                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[13px] font-semibold text-gray-700 mb-[6px]">Nama Lengkap</label>
                    <input type="text" value={nama} onChange={(e) => setNama(e.target.value)} required className="w-full px-[14px] py-[10px] border border-gray-200 rounded-[12px] text-[14px] focus:outline-none focus:border-[#800000] focus:ring-2 focus:ring-[#800000]/20 transition-all bg-gray-50 hover:bg-white text-gray-800" placeholder="Masukkan nama" />
                  </div>

                  <div>
                    <label className="block text-[13px] font-semibold text-gray-700 mb-[6px]">Alamat</label>
                    <textarea value={alamat} onChange={(e) => setAlamat(e.target.value)} required rows="2" className="w-full px-[14px] py-[10px] border border-gray-200 rounded-[12px] text-[14px] focus:outline-none focus:border-[#800000] focus:ring-2 focus:ring-[#800000]/20 transition-all bg-gray-50 hover:bg-white text-gray-800" placeholder="Masukkan alamat lengkap"></textarea>
                  </div>

                  <div>
                    <label className="block text-[13px] font-semibold text-gray-700 mb-[6px]">No. Telepon</label>
                    <input type="text" value={noTelp} onChange={(e) => setNoTelp(e.target.value)} required className="w-full px-[14px] py-[10px] border border-gray-200 rounded-[12px] text-[14px] focus:outline-none focus:border-[#800000] focus:ring-2 focus:ring-[#800000]/20 transition-all bg-gray-50 hover:bg-white text-gray-800" placeholder="08xxxxxxxx" />
                  </div>

                  <div>
                    <label className="block text-[13px] font-semibold text-gray-700 mb-[6px]">Cabang Pilihan</label>
                    <select value={idCabang} onChange={(e) => setIdCabang(e.target.value)} required className="w-full px-[14px] py-[10px] border border-gray-200 rounded-[12px] text-[14px] focus:outline-none focus:border-[#800000] focus:ring-2 focus:ring-[#800000]/20 transition-all bg-gray-50 hover:bg-white text-gray-800">
                      <option value="">-- Pilih Cabang --</option>
                      {cabangs.map(cab => (
                        <option key={cab.id_cabang} value={cab.id_cabang}>{cab.nama_cabang}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[13px] font-semibold text-gray-700 mb-[6px]">Username</label>
                    <input
                      type="text"
                      value={registerUsername}
                      onChange={(e) => setRegisterUsername(e.target.value)}
                      required
                      className="w-full px-[14px] py-[10px] border border-gray-200 rounded-[12px] text-[14px] focus:outline-none focus:border-[#800000] focus:ring-2 focus:ring-[#800000]/20 transition-all bg-gray-50 hover:bg-white text-gray-800"
                      placeholder="Masukkan username"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-semibold text-gray-700 mb-[6px]">Password</label>
                    <div className="relative group">
                      <input
                        type={showRegisterPassword ? "text" : "password"}
                        value={registerPassword}
                        onChange={(e) => setRegisterPassword(e.target.value)}
                        required
                        className="w-full pl-[14px] pr-[40px] py-[10px] border border-gray-200 rounded-[12px] text-[14px] focus:outline-none focus:border-[#800000] focus:ring-2 focus:ring-[#800000]/20 transition-all bg-gray-50 hover:bg-white text-gray-800"
                        placeholder="Masukkan password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                        className="absolute inset-y-0 right-0 pr-[12px] flex items-center text-gray-400 group-hover:text-gray-600 transition-colors"
                      >
                        {showRegisterPassword ? <IconEyeOff size={18} stroke={1.5} /> : <IconEye size={18} stroke={1.5} />}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="text-red-500 text-[13px] font-medium p-2 bg-red-50 rounded-lg border border-red-100">
                      {error}
                    </motion.div>
                  )}

                  <div className="pt-2">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      disabled={isLoading}
                      className="w-full bg-gradient-to-r from-[#800000] to-[#800000] hover:from-[#8c0f0f] hover:to-[#800000] text-white py-[12px] rounded-[12px] text-[14px] font-medium transition-all shadow-lg shadow-red-900/20 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center"
                    >
                      {isLoading ? (
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full" />
                      ) : (
                        "Daftar Sekarang"
                      )}
                    </motion.button>
                  </div>
                  
                  <div className="text-center pt-2">
                    <p className="text-sm text-gray-500">
                      Sudah mendaftar?{" "}
                      <button type="button" onClick={() => setIsRegisterMode(false)} className="text-[#800000] font-semibold hover:underline">
                        Masuk di sini
                      </button>
                    </p>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
