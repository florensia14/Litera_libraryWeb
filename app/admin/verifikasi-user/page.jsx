"use client";
// Menandakan bahwa file ini dijalankan di sisi client (browser)

import { useEffect, useState } from "react";
// useState → untuk menyimpan data sementara
// useEffect → untuk menjalankan fungsi otomatis saat halaman dibuka

import SidebarAdmin from "@/components/SidebarAdmin";
// Komponen sidebar admin

import Topbar from "@/components/Topbar";
// Komponen header/topbar bagian atas

export default function VerifikasiUserPage() {

  // Menyimpan daftar user yang masih menunggu verifikasi
  const [pendingUsers, setPendingUsers] = useState([]);

  // Fungsi untuk mengambil data user yang masih pending dari API
  async function fetchPending() {
    const res = await fetch("/api/admin/pending-users");
    // Mengambil data dari endpoint API

    const data = await res.json();
    // Mengubah response menjadi format JSON

    setPendingUsers(data);
    // Menyimpan data ke dalam state pendingUsers
  }

  // useEffect akan berjalan otomatis saat halaman pertama kali dibuka
  useEffect(() => {
    fetchPending();
    // Memanggil fungsi untuk mengambil data pending user
  }, []);

  // Fungsi untuk menyetujui user
  async function approveUser(id) {
    await fetch("/api/admin/approve-user", {
      method: "POST",
      body: JSON.stringify({ id }),
      // Mengirim id user ke server untuk disetujui
    });

    fetchPending();
    // Memperbarui kembali daftar user pending
  }

  // Fungsi untuk menolak / menghapus user
  async function deleteUser(id) {
    await fetch("/api/admin/delete-user", {
      method: "POST",
      body: JSON.stringify({ id }),
      // Mengirim id user ke server untuk ditolak / dihapus
    });

    fetchPending();
    // Memperbarui kembali daftar user pending
  }

  return (
    <div className="flex bg-[#FFFDC7] min-h-screen">
      <SidebarAdmin role="admin" />

      <div className="flex-1 p-4 sm:p-8">
        <Topbar />

        <h1 className="text-xl font-bold mb-6 text-center sm:text-left">
          Verifikasi User Baru
        </h1>

        <div className="bg-white rounded-lg shadow border p-4 w-full sm:w-[85%] mx-auto overflow-x-auto">
          {pendingUsers.length === 0 ? (
            <p className="text-center text-gray-600 py-4">
              Tidak ada user yang menunggu verifikasi.
            </p>
          ) : (
            <table className="w-full text-sm min-w-[600px]">
              <thead className="bg-[#D3E6FF]">
                <tr>
                  <th className="p-3 border">Nama</th>
                  <th className="p-3 border">Email</th>
                  <th className="p-3 border">Role</th>
                  <th className="p-3 border">Aksi</th>
                </tr>
              </thead>

              <tbody>
                {pendingUsers.map((u) => (
                  <tr key={u.id} className="text-center">
                    <td className="p-3 border">{u.username}</td>
                    <td className="p-3 border">{u.email}</td>
                    <td className="p-3 border capitalize">{u.role}</td>

                    <td className="p-3 border">
                      <div className="flex flex-col sm:flex-row gap-2 justify-center">
                        <button
                          onClick={() => approveUser(u.id)}
                          className="bg-green-500 text-white px-4 py-1 rounded text-xs"
                        >
                          Setujui
                        </button>

                        <button
                          onClick={() => deleteUser(u.id)}
                          className="bg-red-500 text-white px-4 py-1 rounded text-xs"
                        >
                          Tolak
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          )}
        </div>
      </div>
    </div>
  );
}
