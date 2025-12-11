"use client";

import { useState } from "react";

export default function AddUserModal({ onClose, onSubmit }) {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    role: "",
  });

  return (
    // ✅ OVERLAY SAMA PERSIS DENGAN BOOK ADD
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">

      {/* ✅ CARD MODAL SAMA WARNA & STYLE */}
      <div className="bg-[#FFFDD7] border border-[#B3D5FF] p-6 w-[400px] rounded-xl shadow-xl flex flex-col">

        {/* ✅ HEADER */}
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-lg font-semibold text-gray-700">
            Tambah User Baru
          </h2>
          <button
            onClick={onClose}
            className="text-gray-600 hover:text-black text-xl"
          >
            ✖
          </button>
        </div>

        {/* ✅ FORM */}
        <div className="flex flex-col gap-4">

          <input
            type="text"
            placeholder="Username"
            className="border p-2 rounded bg-white"
            value={form.username}
            onChange={(e) =>
              setForm({ ...form, username: e.target.value })
            }
          />

          <input
            type="email"
            placeholder="Email"
            className="border p-2 rounded bg-white"
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
          />

          <input
            type="password"
            placeholder="Password"
            className="border p-2 rounded bg-white"
            value={form.password}
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
          />

          {/* ✅ ROLE DROPDOWN */}
          <select
            className="border p-2 rounded bg-white"
            value={form.role}
            onChange={(e) =>
              setForm({ ...form, role: e.target.value })
            }
          >
            <option value="">Pilih Role</option>
            <option value="siswa">Siswa</option>
            <option value="petugas">Petugas</option>
          </select>
        </div>

        {/* ✅ BUTTON BAWAH (STYLE SAMA BOOK ADD) */}
        <div className="mt-6 flex justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
          >
            Batal
          </button>

          <button
            onClick={() => onSubmit(form)}
            className="px-4 py-2 bg-[#958BE6] text-white rounded hover:bg-[#7f73d4]"
          >
            Simpan
          </button>
        </div>

      </div>
    </div>
  );
}
