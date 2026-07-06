"use client";

import { useState, useEffect } from "react";
import { IconSearch, IconChevronDown, IconMinus, IconPlus, IconAlertCircle } from "@tabler/icons-react";
import axios from "@/lib/axios";

export default function PosPage() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [filterKategori, setFilterKategori] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Branch and User State
  const [cabangs, setCabangs] = useState([]);
  const [selectedCabang, setSelectedCabang] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const [receiptData, setReceiptData] = useState(null);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const userRes = await axios.get('/me');
      setCurrentUser(userRes.data.data);
    } catch (error) {
      console.error("Failed to fetch initial data", error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search, filterKategori]);

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get('/produk', {
        params: {
          search: search,
          kategori: filterKategori
        }
      });
      setProducts(res.data.data);
      setCurrentPage(1); // Reset page on filter/search
    } catch (error) {
      console.error("Failed to fetch products:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(number);
  };

  const handleAddToCart = (product) => {
    if (product.stok <= 0) return;

    setCart((prev) => {
      const existing = prev.find(item => item.id_produk === product.id_produk);
      if (existing) {
        if (existing.qty >= product.stok) return prev; // Cannot add more than stock
        return prev.map(item => item.id_produk === product.id_produk ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart((prev) => {
      return prev.map(item => {
        if (item.id_produk === id) {
          const newQty = item.qty + delta;
          if (newQty > item.stok) return item; // limit to stock max
          return { ...item, qty: newQty };
        }
        return item;
      }).filter(item => item.qty > 0);
    });
  };

  const processTransaction = async () => {
    if (cart.length === 0 || !currentUser) {
      alert("Keranjang kosong atau user belum login.");
      return;
    }
    
    setIsProcessing(true);
    try {
      const payload = {
        id_user: currentUser.id_user,
        total: total,
        cart: cart.map(item => ({
          id: item.id_produk,
          qty: item.qty,
          harga: item.harga
        }))
      };

      const res = await axios.post('/transaksi', payload);
      const trxData = res.data.data;
      
      // Data untuk struk
      setReceiptData({
        transaksi: trxData,
        cart: cart,
        subtotal: subtotal,
        ppn: ppn,
        total: total,
        kasir: trxData.user?.nama || trxData.user?.username || currentUser.nama || currentUser.username,
        cabang: trxData.user?.cabang?.nama_cabang || currentUser?.cabang?.nama_cabang || cabangs.find(c => c.id_cabang == selectedCabang)?.nama_cabang || 'Pusat'
      });

      setCart([]);
      fetchProducts(); // Refresh stock
    } catch (error) {
      console.error("Transaction failed:", error);
      alert(error.response?.data?.message || 'Transaksi gagal diproses.');
    } finally {
      setIsProcessing(false);
    }
  };

  const subtotal = cart.reduce((acc, item) => acc + (item.harga * item.qty), 0);
  const ppn = subtotal * 0.11;
  const total = subtotal + ppn;

  return (
    <div className="flex flex-col lg:flex-row gap-[24px] h-[calc(100vh-100px)]">
      
      {/* Left Column: Products Grid */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Search & Filter Bar */}
        <div className="flex gap-[16px] mb-[24px]">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-[16px] flex items-center pointer-events-none text-slate-400">
              <IconSearch size={18} stroke={2} />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-[12px] pl-[44px] pr-[16px] py-[12px] text-[14px] text-slate-800 focus:outline-none focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7] transition-all shadow-sm"
              placeholder="Cari produk..."
            />
          </div>
          <div className="relative w-[180px] shrink-0">
            <select 
              value={filterKategori}
              onChange={(e) => setFilterKategori(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-[12px] pl-[16px] pr-[40px] py-[12px] text-[14px] text-slate-800 appearance-none focus:outline-none focus:border-[#4A7CC7] focus:ring-1 focus:ring-[#4A7CC7] transition-all shadow-sm cursor-pointer hover:bg-slate-50"
            >
              <option value="">Semua Kategori</option>
              <option value="sembako">Sembako</option>
              <option value="minuman">Minuman</option>
              <option value="snack">Snack</option>
              <option value="lainnya">Lainnya</option>
            </select>
            <div className="absolute inset-y-0 right-0 pr-[16px] flex items-center pointer-events-none text-slate-400">
              <IconChevronDown size={18} stroke={2} />
            </div>
          </div>
        </div>

        {/* Product Cards */}
        <div className="flex-1 overflow-y-auto pr-2 pb-4 scrollbar-thin scrollbar-thumb-slate-200">
          {isLoading ? (
             <div className="flex items-center justify-center h-full text-slate-400 text-[14px]">Memuat produk...</div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-[16px]">
              {products.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((product) => {
                const lowStock = product.stok > 0 && product.stok <= 50;
                const outOfStock = product.stok <= 0;
                
                return (
                  <div 
                    key={product.id_produk} 
                    onClick={() => handleAddToCart(product)}
                    className={`bg-white rounded-[16px] p-[16px] shadow-sm border border-slate-100 flex flex-col h-full ${
                      outOfStock ? 'opacity-50 cursor-not-allowed grayscale' : 'hover:border-[#4A7CC7]/40 hover:shadow-md transition-all cursor-pointer group'
                    }`}
                  >
                    <div className="h-[80px] w-full bg-slate-50 rounded-[10px] flex items-center justify-center text-[40px] mb-[16px] group-hover:scale-105 transition-transform overflow-hidden">
                      {product.gambar ? (
                        <img src={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/storage/${product.gambar}`} alt={product.nama} className="w-full h-full object-cover" />
                      ) : (
                        product.icon || '📦'
                      )}
                    </div>
                    <div className="text-[14px] font-semibold text-slate-800 mb-[4px] leading-tight line-clamp-2">
                      {product.nama}
                    </div>
                    <div className="text-[13px] font-bold text-[#185fa5] mb-[8px]">
                      {formatRupiah(product.harga)}
                    </div>
                    <div className={`text-[11px] font-medium mt-auto flex items-center gap-1 ${outOfStock ? 'text-rose-600 font-bold' : lowStock ? 'text-amber-600' : 'text-slate-400'}`}>
                      {(outOfStock || lowStock) && <IconAlertCircle size={12} stroke={2} />}
                      {outOfStock ? 'Stok Habis' : `Stok: ${product.stok} pcs`}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-slate-400 text-[14px]">
              Tidak ada produk yang sesuai.
            </div>
          )}
        </div>

        {/* Pagination Footer */}
        {products.length > itemsPerPage && (
          <div className="mt-[16px] flex justify-between items-center border-t border-slate-100 pt-[16px]">
            <span className="text-[13px] text-slate-500">
              Menampilkan {Math.min((currentPage - 1) * itemsPerPage + 1, products.length)}-{Math.min(currentPage * itemsPerPage, products.length)} dari {products.length} produk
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
                disabled={currentPage >= Math.ceil(products.length / itemsPerPage)}
                onClick={() => setCurrentPage(prev => prev + 1)}
                className="px-[12px] py-[6px] border border-slate-200 rounded-[8px] text-[13px] disabled:opacity-50 hover:bg-slate-50"
              >
                Selanjutnya
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Right Column: Cart */}
      <div className="w-full lg:w-[380px] shrink-0 bg-white rounded-[16px] shadow-sm border border-slate-100 flex flex-col h-full overflow-hidden">
        
        {/* Cart Header */}
        <div className="p-[20px] border-b border-slate-100">
          <h2 className="text-[16px] font-bold text-slate-800 mb-[4px]">Keranjang Belanja</h2>
          <p className="text-[12px] text-slate-500">
            Kasir: {currentUser ? (currentUser.nama || currentUser.username) : 'Memuat...'}
          </p>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-[20px] space-y-[16px] scrollbar-thin scrollbar-thumb-slate-200">
          {cart.map((item) => (
            <div key={item.id_produk} className="flex justify-between items-start group">
              <div className="flex-1 pr-[12px]">
                <div className="text-[14px] font-semibold text-slate-800 mb-[2px]">{item.nama}</div>
                <div className="text-[13px] text-slate-500">{formatRupiah(item.harga)}</div>
              </div>
              
              <div className="flex items-center gap-[12px] bg-slate-50 rounded-full px-[8px] py-[4px] border border-slate-100 shrink-0">
                <button 
                  onClick={() => updateQty(item.id_produk, -1)}
                  className="w-[24px] h-[24px] flex items-center justify-center rounded-full bg-white border border-slate-200 text-slate-600 hover:text-rose-500 hover:border-rose-200 transition-colors shadow-sm"
                >
                  <IconMinus size={14} stroke={2} />
                </button>
                <span className="text-[13px] font-semibold text-slate-800 min-w-[16px] text-center">
                  {item.qty}
                </span>
                <button 
                  onClick={() => updateQty(item.id_produk, 1)}
                  disabled={item.qty >= item.stok}
                  className="w-[24px] h-[24px] flex items-center justify-center rounded-full bg-white border border-slate-200 text-slate-600 hover:text-blue-500 hover:border-blue-200 disabled:opacity-50 transition-colors shadow-sm"
                >
                  <IconPlus size={14} stroke={2} />
                </button>
              </div>
            </div>
          ))}

          {cart.length === 0 && (
            <div className="text-center text-slate-400 text-[13px] py-[40px]">
              Keranjang masih kosong
            </div>
          )}
        </div>

        {/* Cart Footer / Summary */}
        <div className="p-[20px] border-t border-slate-100 bg-slate-50/50">
          <div className="space-y-[10px] mb-[20px]">
            <div className="flex justify-between items-center text-[13px] text-slate-500">
              <span>Subtotal</span>
              <span className="font-medium text-slate-800">{formatRupiah(subtotal)}</span>
            </div>
            <div className="flex justify-between items-center text-[13px] text-slate-500">
              <span>PPN 11%</span>
              <span className="font-medium text-slate-800">{formatRupiah(ppn)}</span>
            </div>
            <div className="pt-[10px] mt-[10px] border-t border-slate-200/60 flex justify-between items-center">
              <span className="text-[15px] font-bold text-slate-800">Total</span>
              <span className="text-[18px] font-bold text-[#10253b]">{formatRupiah(total)}</span>
            </div>
          </div>

          <button 
            disabled={cart.length === 0 || isProcessing}
            onClick={processTransaction}
            className="w-full bg-[#1A2F5A] hover:bg-[#162647] disabled:opacity-50 disabled:cursor-not-allowed text-white text-[14px] font-semibold py-[14px] rounded-[12px] transition-colors shadow-md"
          >
            {isProcessing ? 'Memproses...' : 'Proses Transaksi'}
          </button>
        </div>

      </div>

      {/* Receipt Modal */}
      {receiptData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-[16px] shadow-2xl w-full max-w-md overflow-hidden flex flex-col">
            <div className="p-6 bg-slate-50 border-b border-slate-100 text-center">
              <h3 className="font-bold text-lg text-slate-800">KDMP Store</h3>
              <p className="text-sm text-slate-500">{receiptData.cabang}</p>
            </div>
            
            <div className="p-6 flex-1 overflow-y-auto">
              <div className="flex justify-between text-sm text-slate-500 mb-6 border-b border-dashed border-slate-200 pb-4">
                <div>
                  <p>No: TRX-{receiptData.transaksi.id_transaksi}</p>
                  <p>Kasir: {receiptData.kasir}</p>
                </div>
                <div className="text-right">
                  <p>{new Date(receiptData.transaksi.tanggal).toLocaleString('id-ID')}</p>
                </div>
              </div>

              <div className="space-y-4 mb-6 border-b border-dashed border-slate-200 pb-4">
                {receiptData.cart.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <div className="flex-1">
                      <p className="font-medium text-slate-800">{item.nama}</p>
                      <p className="text-slate-500">{item.qty} x {formatRupiah(item.harga)}</p>
                    </div>
                    <div className="font-medium text-slate-800">
                      {formatRupiah(item.qty * item.harga)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{formatRupiah(receiptData.subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>PPN (11%)</span>
                  <span>{formatRupiah(receiptData.ppn)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg text-slate-800 pt-2 border-t border-slate-100 mt-2">
                  <span>Total</span>
                  <span>{formatRupiah(receiptData.total)}</span>
                </div>
              </div>
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-100">
              <button 
                onClick={() => setReceiptData(null)}
                className="w-full bg-[#1A2F5A] hover:bg-[#162647] text-white py-3 rounded-xl font-medium transition-colors shadow-md"
              >
                Tutup & Transaksi Baru
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
