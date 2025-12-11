"use client";

import Image from "next/image";
import Link from "next/link";
import { signIn, getSession } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Masuk() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [waiting, setWaiting] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setWaiting(true);

    const email = e.target.email.value;
    const password = e.target.password.value;

    // Proses login (tidak lagi men-signOut sebelumnya)
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    // error spesifik dari authorize()
    if (res?.error === "MENUNGGU_VERIFIKASI") {
      setError("Akun kamu masih menunggu verifikasi admin.");
      setWaiting(false);
      return;
    }
    if (res?.error === "DITOLAK_ADMIN") {
      setError("Pendaftaran kamu ditolak oleh admin.");
      setWaiting(false);
      return;
    }
    if (res?.error) {
      setError("Email atau password salah!");
      setWaiting(false);
      return;
    }

    // Ambil session terbaru
    const session = await getSession();
    if (!session) {
      setError("Terjadi kesalahan. Coba lagi.");
      setWaiting(false);
      return;
    }

    // Redirect berdasarkan role
    const role = session.user.role;
    if (role === "admin") router.push("/admin");
    else if (role === "petugas") router.push("/petugas");
    else router.push("/homepage");

    setWaiting(false);
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#B7B0F3]">
      <h1 className="text-xl font-semibold mb-10 text-gray-800">📖 Selamat Datang!</h1>

      <div className="relative bg-[#FFFFD7] p-10 rounded-xl shadow-md w-[380px]">
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-[#FFFFD7] p-1 rounded-full shadow">
          <Image src="/user.png" width={60} height={60} alt="User" />
        </div>

        <form onSubmit={handleLogin} className="mt-10 w-full space-y-5">
          {error && <p className="text-red-600 text-sm text-center">{error}</p>}

          <input
            name="email"
            type="email"
            placeholder="Email"
            required
            className="border p-3 w-full rounded-lg"
          />

          <input
            name="password"
            type="password"
            placeholder="Kata Sandi"
            required
            className="border p-3 w-full rounded-lg"
          />

          <button
            type="submit"
            disabled={waiting}
            className={`w-full py-2 rounded-md ${
              waiting ? "bg-gray-400" : "bg-[#B7B0F3] text-white"
            }`}
          >
            {waiting ? "Menunggu..." : "Masuk"}
          </button>
        </form>

        <p className="text-center text-sm mt-6">
          Belum punya akun?{" "}
          <Link href="/daftar" className="text-[#B7B0F3] font-semibold">
            Daftar
          </Link>
        </p>
      </div>
    </div>
  );
}
