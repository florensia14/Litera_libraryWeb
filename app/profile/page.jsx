"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Sidebar from "@/components/Sidebar";
import { useSession } from "next-auth/react";
import { getPeminjamanByUser, deletePeminjamanById } from "@/lib/actions";

export default function ProfilePage() {
  const { data: session } = useSession();
  const [peminjaman, setPeminjaman] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ LOAD DATA RIWAYAT USER
  useEffect(() => {
    if (!session?.user?.id) return;

    const load = async () => {
      setLoading(true);
      const data = await getPeminjamanByUser(session.user.id);
      setPeminjaman(data);
      setLoading(false);
    };

    load();
  }, [session]);

  // ✅ HAPUS SESUAI ATURAN
  const deletePeminjaman = async (id) => {
    const res = await deletePeminjamanById(id);

    // ❌ JIKA SUDAH DISETUJUI
    if (!res.success) {
      alert(res.message);
      return;
    }

    // ✅ JIKA PENDING → HAPUS TOTAL
    if (res.type === "deleted_total") {
      alert("Data peminjaman berhasil dihapus");
    }

    // ✅ JIKA DITOLAK → HANYA HILANG DI SISWA
    if (res.type === "hidden_siswa") {
      alert("Data dihapus dari riwayat kamu");
    }

    // ✅ REFRESH DATA
    const data = await getPeminjamanByUser(session.user.id);
    setPeminjaman(data);
  };

  if (!session) return null;

  return (
    <div className="flex bg-[#FFFFD7] min-h-screen">
      <Sidebar activeMenu="profile" />

      <div className="flex-1 p-10">
        {/* ✅ HEADER PROFILE */}
        <div className="flex flex-col sm:flex-row items-center justify-between mb-6 pr-0 sm:pr-10 gap-4">
          <div className="flex items-center gap-4">
            <Image
              src="/icons/profile.png"
              width={70}
              height={70}
              alt="profile"
            />
            <div>
              <p className="text-xl font-bold">{session.user.username}</p>
              <p className="text-gray-600">{session.user.email}</p>
            </div>
          </div>
        </div>

        <div className="border-b border-black/30 w-full mb-6"></div>

        <h2 className="text-lg font-semibold mb-4">Riwayat Peminjaman</h2>

        <div className="flex justify-center mt-4 px-2">
          <div className="bg-white border rounded-lg shadow w-full max-w-[800px] overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#EDEAFF]">
                <tr>
                  <th className="p-3 text-left">Judul Buku</th>
                  <th className="p-3">Tanggal Pinjam</th>
                  <th className="p-3">Pengembalian</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Aksi</th>
                </tr>
              </thead>

              <tbody>
                {/* ✅ KONDISI KOSONG */}
                {!loading && peminjaman.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center p-4 text-gray-500">
                      Belum ada peminjaman.
                    </td>
                  </tr>
                )}

                {/* ✅ MAPPING DATA */}
                {peminjaman.map((item) => (
                  <tr key={item.id} className="border-t">
                    <td className="p-3">{item.title}</td>

                    <td className="p-3 text-center">
                      {new Date(item.tanggalPinjam).toLocaleDateString("id-ID")}
                    </td>

                    <td className="p-3 text-center">
                      {item.pengembalian
                        ? new Date(item.pengembalian).toLocaleDateString("id-ID")
                        : "-"}
                    </td>

                    <td className="p-3 text-center capitalize">
                      {item.status}
                    </td>

                    <td className="text-center">
                      <button onClick={() => deletePeminjaman(item.id)}>
                        <Image
                          src="/icons/trash.png"
                          width={22}
                          height={22}
                          alt="delete"
                        />
                      </button>
                    </td>
                  </tr>
                ))}

                {/* ✅ LOADING */}
                {loading && (
                  <tr>
                    <td colSpan="5" className="text-center p-4 text-gray-500">
                      Memuat data...
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
