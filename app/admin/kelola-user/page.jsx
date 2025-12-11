"use client";
// Menandakan bahwa file ini berjalan di sisi client (browser)

import { useEffect, useState } from "react";
// useState → untuk menyimpan data sementara
// useEffect → untuk menjalankan proses otomatis saat halaman dibuka

import SidebarAdmin from "@/components/SidebarAdmin";
// Sidebar menu khusus admin

import Topbar from "@/components/Topbar";
// Header / topbar halaman admin

import Image from "next/image";
// Komponen gambar bawaan Next.js agar lebih optimal

import AddUserModal from "@/components/UserAddModal";
// Modal popup untuk menambah user baru

import {
  getAllUsers,  // Mengambil semua data user dari database
  storeUser,    // Menyimpan user baru ke database
  deleteUser,   // Menghapus user dari database
  updateUser,   // Mengupdate data user di database
} from "@/lib/actions";

export default function KelolaUser() {

  // Menyimpan filter role yang aktif (Semua, Siswa, Petugas)
  const [filter, setFilter] = useState("Semua");

  // Menyimpan semua data user dari database
  const [users, setUsers] = useState([]);

  // Mengatur tampil / tidaknya modal tambah user
  const [showAdd, setShowAdd] = useState(false);

  // Mengatur tampil / tidaknya modal edit user
  const [showEdit, setShowEdit] = useState(false);

  // Menyimpan data user yang sedang diedit
  const [editUser, setEditUser] = useState(null);

  // Fungsi untuk mengambil semua data user dari database
  const loadUsers = async () => {
    const data = await getAllUsers(); // Ambil data dari server
    setUsers(data); // Simpan ke state users
  };

  // useEffect akan berjalan otomatis saat halaman pertama kali dibuka
  useEffect(() => {
    loadUsers(); // Langsung memuat data user
  }, []);

  // Menentukan user yang ditampilkan berdasarkan filter role
  const filteredUsers =
    filter === "Semua"
      ? users // Jika filter "Semua", tampilkan semua user
      : users.filter((u) => u.role.toLowerCase() === filter.toLowerCase());
      // Jika bukan "Semua", tampilkan hanya role yang dipilih

  // ✅ FUNGSI TAMBAH USER
  const addNewUser = async (form) => {
    const fd = new FormData();
    // Mengubah data form menjadi FormData agar bisa dikirim ke server

    fd.append("username", form.username);
    fd.append("email", form.email);
    fd.append("password", form.password);
    fd.append("role", form.role);

    await storeUser(fd, form.role); // Simpan user ke database
    setShowAdd(false); // Tutup modal tambah
    loadUsers(); // Perbarui data user
  };

  // ✅ FUNGSI HAPUS USER
  const handleDeleteUser = async (id) => {
    if (!confirm("Yakin ingin menghapus user ini?")) return;
    // Konfirmasi sebelum menghapus

    await deleteUser(id); // Hapus user dari database
    loadUsers(); // Perbarui tampilan tabel
  };

  // ✅ FUNGSI SIMPAN HASIL EDIT USER
  const saveEditUser = async () => {
    if (!editUser || !editUser.id) {
      alert("User belum dipilih!");
      return;
    }

    const fd = new FormData();
    fd.append("username", editUser.username);
    fd.append("role", editUser.role);
    // Data yang diedit hanya username dan role

    await updateUser(editUser.id, fd); // Update data user di database

    setShowEdit(false); // Tutup modal edit
    setEditUser(null); // Reset data edit
    loadUsers(); // Perbarui tabel user
  };

  return (
    <div className="flex bg-[#FFFFD7] min-h-screen">
      <SidebarAdmin />

      <div className="flex-1 p-10">
        <Topbar />

        {/* BUTTON TAMBAH USER */}
        <div className="flex justify-end mb-6">
          <button
            onClick={() => setShowAdd(true)}
            className="px-6 py-2 bg-[#958BE6] text-white rounded-lg shadow"
          >
            Tambah User +
          </button>
        </div>

        {/* FILTER */}
        <div className="flex justify-center gap-5 mt-6 mb-10">
          {["Semua", "Siswa", "Petugas"].map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`px-6 py-2 rounded-xl border font-medium shadow transition-all ${filter === t
                  ? "bg-[#C5E1FF] shadow-md scale-105"
                  : "bg-white hover:bg-gray-200"
                }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* TABEL USER */}
        <div className="max-w-5xl mx-auto bg-white rounded-xl shadow border">
          <table className="w-full text-sm border-collapse">
            <thead className="bg-[#E9EFFC] text-gray-700">
              <tr>
                <th className="p-3 border-b">Profile</th>
                <th className="p-3 border-b">Nama</th>
                <th className="p-3 border-b">Email</th>
                <th className="p-3 border-b">Role</th>
                <th className="p-3 border-b">Status</th>
                <th className="p-3 border-b">Aksi</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map((u) => (
                <tr key={u.id} className="text-center">
                  <td className="p-3 border-b">
                    <Image
                      src="/profile.png"
                      width={45}
                      height={45}
                      alt="profile"
                      className="rounded-full mx-auto"
                    />
                  </td>

                  <td className="p-3 border-b font-medium">{u.username}</td>
                  <td className="p-3 border-b">{u.email}</td>
                  <td className="p-3 border-b capitalize">{u.role}</td>

                  {/* ✅ ONLINE / OFFLINE */}
                  <td className="p-3 border-b font-semibold">
                    {u.session_version % 2 === 1 ? (
                      <span className="text-green-600">Online</span>
                    ) : (
                      <span className="text-gray-400">Offline</span>
                    )}
                  </td>

                  <td className="p-3 border-b">
                    <div className="flex justify-center gap-4">
                      <Image
                        src="/icons/edit.png"
                        width={22}
                        height={22}
                        alt="edit"
                        className="cursor-pointer"
                        onClick={() => {
                          setEditUser({ ...u });
                          setShowEdit(true);
                        }}
                      />

                      <Image
                        src="/icons/trash.png"
                        width={22}
                        height={22}
                        alt="hapus"
                        className="cursor-pointer"
                        onClick={() => handleDeleteUser(u.id)}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ✅ MODAL TAMBAH */}
        {showAdd && (
          <AddUserModal
            onClose={() => setShowAdd(false)}
            onSubmit={addNewUser}
          />
        )}

        {/* ✅ MODAL EDIT INLINE (TANPA FILE BARU) */}
        {showEdit && editUser && (
          <div className="fixed inset-0 z-50 bg-transparent flex items-center justify-center">
            <div className="bg-[#FFFFD7] w-[380px] rounded-xl shadow-lg p-6 border border-gray-300">
              <h2 className="text-lg font-bold mb-5 text-center">
                Edit User
              </h2>

              <div className="flex flex-col gap-4">
                <div>
                  <label className="text-sm font-medium">Nama</label>
                  <input
                    type="text"
                    value={editUser.username}
                    onChange={(e) =>
                      setEditUser({ ...editUser, username: e.target.value })
                    }
                    className="w-full border px-3 py-2 rounded-lg mt-1"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Role</label>
                  <select
                    value={editUser.role}
                    onChange={(e) =>
                      setEditUser({ ...editUser, role: e.target.value })
                    }
                    className="w-full border px-3 py-2 rounded-lg mt-1"
                  >
                    <option value="siswa">Siswa</option>
                    <option value="petugas">Petugas</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div className="flex justify-end gap-3 mt-4">
                  <button
                    onClick={() => {
                      setShowEdit(false);
                      setEditUser(null);
                    }}
                    className="px-4 py-2 bg-gray-300 rounded-lg"
                  >
                    Batal
                  </button>

                  <button
                    onClick={saveEditUser}
                    className="px-4 py-2 bg-[#958BE6] text-white rounded-lg"
                  >
                    Simpan
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
