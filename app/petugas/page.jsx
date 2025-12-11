"use client";

import SidebarAdmin from "@/components/SidebarPetugas";
import Topbar from "@/components/Topbar";
import { useEffect, useState } from "react";
import { getDashboardStats, getLaporanPeminjaman } from "@/lib/actions";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    total_siswa: 0,
    total_buku: 0,
    total_petugas: 0,
  });

  const [laporan, setLaporan] = useState([]);
  const [filteredLaporan, setFilteredLaporan] = useState([]);

  const [search, setSearch] = useState("");
  const [tanggal, setTanggal] = useState("");

  // ✅ LOAD DATA
  useEffect(() => {
    const loadData = async () => {
      try {
        const dashboardData = await getDashboardStats();
        const laporanData = await getLaporanPeminjaman();

        setStats(dashboardData);
        setLaporan(laporanData);
        setFilteredLaporan(laporanData);
      } catch (err) {
        console.error("Dashboard load error:", err);
      }
    };

    loadData();
  }, []);

  // ✅ ✅ ✅ FILTER SEARCH + KALENDER (FIX TOTAL)
  useEffect(() => {
  let result = laporan;

  // ✅ FILTER SEARCH
  if (search) {
    result = result.filter(
      (item) =>
        item.peminjam.toLowerCase().includes(search.toLowerCase()) ||
        item.buku.toLowerCase().includes(search.toLowerCase())
    );
  }

  // ✅✅✅ FILTER TANGGAL TANPA TIMEZONE ERROR
  if (tanggal) {
    result = result.filter((item) => {
      if (!item.tanggal_pinjam) return false;

      // ✅ Ambil tanggal asli TANPA toISOString()
      const d = new Date(item.tanggal_pinjam);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");

      const tanggalDB = `${yyyy}-${mm}-${dd}`;

      return tanggalDB === tanggal;
    });
  }

  setFilteredLaporan(result);
}, [search, tanggal, laporan]);


  return (
    <div className="flex bg-[#FFFFD7] min-h-screen">
      <SidebarAdmin role="admin" />

      <div className="flex-1 p-8">
        <Topbar />

        {/* ✅ CARD TOTAL */}
        <div className="flex justify-center gap-10 mt-6">
          {[
            { label: "Total Siswa", value: stats.total_siswa },
            { label: "Total Buku", value: stats.total_buku },
            { label: "Total Petugas", value: stats.total_petugas },
          ].map((box, i) => (
            <div key={i} className="w-44">
              <div className="bg-[#77B0FF] text-white text-center py-1 rounded-t-lg font-semibold">
                {box.label}
              </div>
              <div className="bg-white p-4 border border-gray-300 rounded-b-lg shadow text-center">
                <p className="text-3xl font-bold">{box.value}</p>
              </div>
            </div>
          ))}
        </div>

        <h2 className="text-center mt-10 text-xl underline font-bold">
          Laporan Peminjaman
        </h2>

        {/* ✅ SEARCH + KALENDER */}
        <div className="flex ml-20 gap-4 mt-4">
          <input
            type="text"
            placeholder="Cari nama siswa/buku"
            className="border rounded px-3 py-2 w-56 bg-white"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <input
            type="date"
            className="border rounded px-3 py-2 w-40 bg-white"
            value={tanggal}
            onChange={(e) => setTanggal(e.target.value)}
          />
        </div>

        {/* ✅ TABLE */}
        <div className="mt-6 bg-white border rounded-lg shadow w-[85%] mx-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#A7D1FF] font-semibold">
              <tr>
                <th className="p-3 border">Peminjam</th>
                <th className="p-3 border">Judul Buku</th>
                <th className="p-3 border">Tanggal Pinjam</th>
                <th className="p-3 border">Pengembalian</th>
                <th className="p-3 border">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredLaporan.length === 0 ? (
                <tr className="text-center">
                  <td colSpan="5" className="p-3 border text-gray-500">
                    Data tidak ditemukan
                  </td>
                </tr>
              ) : (
                filteredLaporan.map((row, i) => (
                  <tr key={i} className="text-center">
                    <td className="p-3 border">{row.peminjam}</td>
                    <td className="p-3 border">{row.buku}</td>

                    <td className="p-3 border">
                      {row.tanggal_pinjam
                        ? new Date(row.tanggal_pinjam).toLocaleDateString("id-ID")
                        : "-"}
                    </td>

                    <td className="p-3 border">
                      {row.tanggal_kembali
                        ? new Date(row.tanggal_kembali).toLocaleDateString("id-ID")
                        : "-"}
                    </td>

                    <td
                      className={`p-3 border font-bold ${
                        row.status === "Setuju"
                          ? "text-green-600"
                          : row.status === "Ditolak"
                          ? "text-red-500"
                          : "text-orange-500"
                      }`}
                    >
                      {row.status}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <button className="mt-4 bg-red-500 text-white py-2 px-4 rounded shadow ml-20">
          Export PDF
        </button>
      </div>
    </div>
  );
}
