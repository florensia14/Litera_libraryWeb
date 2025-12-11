// app/admin/notifikasi/page.jsx
"use client";
// Menandakan bahwa file ini berjalan di sisi client (browser)

import { useEffect, useState } from "react";
// useState → menyimpan data sementara (state)
// useEffect → menjalankan fungsi otomatis saat halaman pertama kali dibuka

import SidebarAdmin from "@/components/SidebarAdmin";
// Komponen sidebar khusus admin

import Topbar from "@/components/Topbar";
// Komponen header bagian atas

import { getPendingUsers, approveUser, rejectUser } from "@/lib/actions";
// getPendingUsers → mengambil daftar user yang menunggu persetujuan
// approveUser → menyetujui user
// rejectUser → menolak user

export default function NotifikasiAdmin() {

  // Menyimpan daftar user yang masih menunggu persetujuan
  const [pending, setPending] = useState([]);

  // useEffect dijalankan otomatis saat halaman pertama kali dibuka
  useEffect(() => {
    async function loadPending() {
      const data = await getPendingUsers(); // Ambil user yang pending dari database
      setPending(data || []); // Simpan ke state pending (jika kosong jadi array kosong)
    }
    loadPending(); // Panggil fungsi load data
  }, []);

  // ✅ FUNGSI SAAT ADMIN MENEKAN TOMBOL "SETUJU"
  async function handleApprove(id) {
    try {
      await approveUser(id); 
      // Menyetujui user:
      // - Update status user
      // - Menambah session_version (agar status online aktif)

      alert("Berhasil disetujui!");

      // Menghapus user yang sudah disetujui dari daftar notifikasi
      setPending((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      console.error(err);
      alert("Gagal menyetujui user.");
    }
  }

  // ✅ FUNGSI SAAT ADMIN MENEKAN TOMBOL "TOLAK"
  async function handleReject(id) {
    try {
      await rejectUser(id); // Menolak user (biasanya menghapus atau mengganti status user)
      alert("User ditolak!");

      // Menghapus user yang sudah ditolak dari daftar notifikasi
      setPending((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      console.error(err);
      alert("Gagal menolak user.");
    }
  }

  return (
    <div className="flex bg-[#FFFFD7] min-h-screen">
      <SidebarAdmin />

      <div className="flex-1 p-10">
        <Topbar />

        {/* Judul Halaman */}
        <h1 className="text-2xl font-semibold mb-6">Notifikasi</h1>

        {/* Box Notifikasi */}
        <div className="max-w-3xl bg-white rounded-xl shadow p-6 border">

          {/* Jika tidak ada user yang pending */}
          {pending.length === 0 ? (
            <p className="text-center text-gray-500 italic">
              Tidak ada permintaan baru.
            </p>
          ) : (
            // Jika ada user yang pending, tampilkan satu per satu
            pending.map((u) => (
              <div
                key={u.id}
                className="flex justify-between items-center border-b pb-4 mb-4"
              >

                {/* Data User */}
                <div>
                  <p className="font-semibold text-lg">{u.username}</p>
                  <p className="text-gray-600 text-sm">{u.email}</p>
                </div>

                {/* Tombol Aksi */}
                <div className="flex gap-3">

                  {/* Tombol Setuju */}
                  <button
                    onClick={() => handleApprove(u.id)}
                    className="px-4 py-1 bg-green-500 text-white rounded-md hover:bg-green-600"
                  >
                    Setuju
                  </button>

                  {/* Tombol Tolak */}
                  <button
                    onClick={() => handleReject(u.id)}
                    className="px-4 py-1 bg-red-500 text-white rounded-md hover:bg-red-600"
                  >
                    Tolak
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
