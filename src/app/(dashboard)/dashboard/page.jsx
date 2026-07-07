"use client";

import { useAuth } from "@/context/AuthContext";
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer, BarChart, Bar, CartesianGrid } from 'recharts';
import axios from "@/lib/axios";
import { useState, useEffect } from "react";

const areaData = [
  { name: 'Jan', value: 1200 },
  { name: 'Feb', value: 1800 },
  { name: 'Mar', value: 2400 },
  { name: 'Apr', value: 2800 },
  { name: 'Mei', value: 3600 },
  { name: 'Jun', value: 4100 },
];

const barData = [
  { name: 'Bdg', value: 82 },
  { name: 'Jkt', value: 76 },
  { name: 'Bks', value: 71 },
  { name: 'Srg', value: 44 },
  { name: 'Clg', value: 30 },
];

const tableData = [
  { id: 1, anggota: 'Siti Rahayu', jenis: 'Angsuran', jumlah: 'Rp 850.000', status: 'Lunas', color: 'text-emerald-600 bg-emerald-50' },
  { id: 2, anggota: 'Budi Santoso', jenis: 'Pinjaman', jumlah: 'Rp 5.000.000', status: 'Proses', color: 'text-blue-600 bg-blue-50' },
  { id: 3, anggota: 'Ani Mardiyah', jenis: 'Simpanan', jumlah: 'Rp 200.000', status: 'Berhasil', color: 'text-emerald-600 bg-emerald-50' },
  { id: 4, anggota: 'Rudi Hermawan', jenis: 'Angsuran', jumlah: 'Rp 1.200.000', status: 'Terlambat', color: 'text-rose-600 bg-rose-50' },
];

const progressData = [
  { id: 1, title: 'Fase Perencanaan', percent: 100, color: 'bg-emerald-600' },
  { id: 2, title: 'Analisa & Perancangan', percent: 100, color: 'bg-emerald-600' },
  { id: 3, title: 'Pengembangan', percent: 20, color: 'bg-amber-500' },
  { id: 4, title: 'Implementasi', percent: 0, color: 'bg-slate-200' },
  { id: 5, title: 'Training & Serah Terima', percent: 0, color: 'bg-slate-200' },
];



export default function DashboardHome() {
  const { user } = useAuth();
  const [anggotaData, setAnggotaData] = useState([]);

  useEffect(() => {
    const fetchAnggota = async () => {
      try {
        const res = await axios.get("/anggota");

        if (res.data.success) {
          setAnggotaData(res.data.data);
        }
      } catch (err) {
        console.log(err);
      }
    };

    fetchAnggota();
  }, []);

  return (
    <div className="space-y-[24px]">

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-[24px]">
        <KpiCard
          title="Total Anggota"
          value={`${anggotaData.length}`}
          trend="+128 bulan ini"
          trendColor="text-emerald-600"
        />
        <KpiCard
          title="Total Simpanan"
          value="Rp 3,2 M"
          trend="+5,4% vs bln lalu"
          trendColor="text-emerald-600"
        />
        <KpiCard
          title="Pinjaman Aktif"
          value="Rp 1,8 M"
          trend="14 menunggak"
          trendColor="text-rose-500"
        />
        <KpiCard
          title="Penjualan Hari Ini"
          value="Rp 4,1 jt"
          trend="+12% vs kemarin"
          trendColor="text-emerald-600"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-[24px]">
        {/* Line Chart Area */}
        <div className="bg-white rounded-[16px] p-[24px] shadow-sm border border-slate-100 lg:col-span-2 flex flex-col h-[340px]">
          <div className="mb-[24px]">
            <h2 className="text-[14px] font-semibold text-[#10253b]">Tren Penjualan Bulanan</h2>
            <p className="text-[12px] text-slate-500 mt-1">Jan - Jun 2026 - Semua Cabang</p>
          </div>
          <div className="flex-1 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={areaData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#800000" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#800000" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  dy={10}
                />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#800000"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorValue)"
                  activeDot={{ r: 6, fill: '#800000', stroke: 'white', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart Area */}
        <div className="bg-white rounded-[16px] p-[24px] shadow-sm border border-slate-100 h-[340px] flex flex-col">
          <div className="mb-[24px]">
            <h2 className="text-[14px] font-semibold text-[#10253b]">Penjualan per Kota</h2>
            <p className="text-[12px] text-slate-500 mt-1">Bulan Juni 2026</p>
          </div>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 20, right: 0, left: 0, bottom: 0 }} barSize={36}>
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  dy={10}
                />
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar
                  dataKey="value"
                  fill="#800000"
                  radius={[4, 4, 0, 0]}
                  label={{ position: 'top', fill: '#64748b', fontSize: 10, formatter: (val) => `${val}jt` }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-[24px]">

        {/* Table Area */}
        <div className="bg-white rounded-[16px] p-[24px] shadow-sm border border-slate-100 lg:col-span-2">
          <div className="flex items-center justify-between mb-[20px]">
            <h2 className="text-[14px] font-semibold text-[#10253b]">Transaksi Terbaru</h2>
            <span className="text-[11px] font-medium text-[#185fa5] bg-[#eaf5ff] px-2.5 py-1 rounded-md">20 Cabang</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr>
                  <th className="pb-[16px] text-[12px] font-medium text-slate-500 border-b border-slate-100">Anggota</th>
                  <th className="pb-[16px] text-[12px] font-medium text-slate-500 border-b border-slate-100">Jenis</th>
                  <th className="pb-[16px] text-[12px] font-medium text-slate-500 border-b border-slate-100">Jumlah</th>
                  <th className="pb-[16px] text-[12px] font-medium text-slate-500 border-b border-slate-100">Status</th>
                </tr>
              </thead>
              <tbody>
                {tableData.map((row) => (
                  <tr key={row.id} className="group">
                    <td className="py-[14px] text-[13px] font-medium text-[#10253b] border-b border-slate-50 group-hover:bg-slate-50/50 transition-colors">{row.anggota}</td>
                    <td className="py-[14px] text-[13px] text-slate-600 border-b border-slate-50 group-hover:bg-slate-50/50 transition-colors">{row.jenis}</td>
                    <td className="py-[14px] text-[13px] text-slate-600 font-medium border-b border-slate-50 group-hover:bg-slate-50/50 transition-colors">{row.jumlah}</td>
                    <td className="py-[14px] border-b border-slate-50 group-hover:bg-slate-50/50 transition-colors">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-semibold ${row.color}`}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}

function KpiCard({ title, value, trend, trendColor }) {
  return (
    <div className="bg-white rounded-[16px] p-[24px] shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
      <div className="text-[13px] font-medium text-slate-500 mb-[8px]">{title}</div>
      <div className="text-[28px] font-bold text-[#10253b] leading-tight mb-[6px] tracking-tight">{value}</div>
      <div className={`text-[12px] font-medium ${trendColor}`}>
        {trend}
      </div>
    </div>
  );
}
