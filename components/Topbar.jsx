"use client";

import { useSession } from "next-auth/react";
import Image from "next/image";

export default function Topbar() {
  const { data: session, status } = useSession();

  if (status === "loading") return null;
  if (!session) return null;

  const role = session.user.role || "";
  const username = session.user.username || "";

  const isSiswa = role === "siswa";

  return (
    <div className="w-full flex flex-col sm:flex-row justify-between items-center px-4 sm:px-10 py-2 border-b border-gray-300 -translate-y-2 sm:-translate-y-4 gap-3 sm:gap-0">
      
      {/* ✅ ROLE (DISIMPAN DI KIRI, HILANG DI SISWA) */}
      {!isSiswa ? (
        <p className="text-sm sm:text-lg font-medium text-center sm:text-left">
          Kamu login sebagai{" "}
          <span className="text-red-500 underline font-semibold capitalize">
            {role}
          </span>
        </p>
      ) : (
        <div />
      )}

      {/* ✅ USERNAME + FOTO */}
      <div className="flex items-center gap-3 sm:gap-4">
        <p className="text-sm sm:text-lg text-center">
          Selamat Datang,{" "}
          <span className="font-semibold capitalize">{username}</span>!
        </p>

        <Image
          src="/icons/profile.png"
          width={40}
          height={40}
          alt="profile"
          className="rounded-full sm:w-[48px] sm:h-[48px]"
        />
      </div>
    </div>
  );
}
