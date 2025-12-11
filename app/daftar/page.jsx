"use client";

import Link from "next/link";
import { useState } from "react";
import { storeUser } from "@/lib/actions";

export default function Daftar() {
  const [error, setError] = useState("");

  async function handleRegister(e) {
    e.preventDefault();
    setError("");

    try {
      const formData = new FormData(e.target);
      await storeUser(formData, "siswa"); // daftar sebagai siswa

      // 🟢 langsung pindah page
      window.location.href = "/masuk";

    } catch (err) {
      console.error(err);
      setError("Terjadi kesalahan.");
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#B7B0F3]">
      <h1 className="text-xl font-semibold mb-10 text-gray-800">📚 Daftar Akun</h1>

      <div className="bg-[#FFFFD7] p-10 rounded-xl shadow-md w-[380px]">

        <form onSubmit={handleRegister} className="w-full space-y-5">
          {error && <p className="text-red-600 text-center text-sm">{error}</p>}

          <input name="username" type="text" placeholder="Username" required className="border p-3 w-full rounded" />
          <input name="email" type="email" placeholder="Email" required className="border p-3 w-full rounded" />
          <input name="password" type="password" placeholder="Kata Sandi" required className="border p-3 w-full rounded" />

          <button
            type="submit"
            className="w-full py-2 bg-[#B7B0F3] text-white rounded-md"
          >
            Daftar
          </button>
        </form>

        <p className="text-center mt-4 text-sm">
          Sudah punya akun?{" "}
          <Link href="/masuk" className="text-[#B7B0F3] font-semibold">
            Masuk
          </Link>
        </p>

      </div>
    </div>
  );
}
