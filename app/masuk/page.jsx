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

    const email = e.target.email.value.trim();
    const password = e.target.password.value.trim();

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    console.log("LOGIN RESPONSE:", res);

    // ✅ AKUN MASIH MENUNGGU
    if (res?.error === "MENUNGGU") {
      setError("Akun kamu masih menunggu verifikasi admin.");
      setWaiting(false);
      return;
    }

    // ✅ AKUN DITOLAK
    if (res?.error === "DITOLAK") {
      setError("Akun kamu ditolak oleh admin.");
      setWaiting(false);
      return;
    }

    // ❌ PASSWORD SALAH
    if (res?.error === "CredentialsSignin") {
      setError("Email atau password salah!");
      setWaiting(false);
      return;
    }

    // ❌ ERROR LAIN
    if (res?.error) {
      setError("Terjadi kesalahan. Coba lagi.");
      setWaiting(false);
      return;
    }

    // ✅ LOGIN SUKSES → AMBIL SESSION
    const session = await getSession();

    if (!session || !session.user) {
      setError("Terjadi kesalahan mengambil session.");
      setWaiting(false);
      return;
    }

    const { role } = session.user;

    console.log("ROLE:", role);

    // ✅ REDIRECT SESUAI ROLE
    if (role === "admin") {
      router.push("/admin");
    } else if (role === "petugas") {
      router.push("/petugas");
    } else {
      router.push("/homepage");
    }

    setWaiting(false);
  }


  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#B7B0F3]">
      <h1 className="text-xl font-semibold mb-10 text-gray-800">
        📖 Selamat Datang!
      </h1>

      <div className="relative bg-[#FFFFD7] p-10 rounded-xl shadow-md w-[380px]">

        {/* FOTO USER */}
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-[#FFFFD7] p-1 rounded-full shadow">
          <Image src="/user.png" width={60} height={60} alt="User" />
        </div>

        <form onSubmit={handleLogin} className="mt-10 w-full space-y-5">
          {error && (
            <p className="text-red-600 text-sm text-center font-medium">
              {error}
            </p>
          )}

          <input
            name="email"
            type="email"
            placeholder="Email"
            className="border p-3 w-full rounded-lg"
            required
          />

          <input
            name="password"
            type="password"
            placeholder="Kata Sandi"
            className="border p-3 w-full rounded-lg"
            required
          />

          <button
            type="submit"
            disabled={waiting}
            className={`w-full py-2 rounded-md ${waiting ? "bg-gray-400 text-white" : "bg-[#B7B0F3] text-white"
              }`}
          >
            {waiting ? "Menunggu Verifikasi..." : "Masuk"}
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
