"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { createPeminjaman } from "@/lib/actions";

export default function DetailBook({ book }) {
  const router = useRouter();
  const { data: session } = useSession();
  const [liked, setLiked] = useState(false);

  if (!book) return null;

  // ✅ Cover anti error
  const coverPath =
    book?.cover
      ? book.cover.startsWith("/")
        ? book.cover
        : `/${book.cover}`
      : "/books/default.jpg";

  // ✅ CEK STATUS LIKE
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("suka") || "[]");
    setLiked(saved.some((b) => b.id === book.id));
  }, [book.id]);

  // ✅ TOGGLE FAVORIT
  const handleLove = () => {
    let saved = JSON.parse(localStorage.getItem("suka") || "[]");

    const cleanData = {
      id: book.id,
      title: book.title,
      author: book.author,
      cover: coverPath,
      stok: book.stok,
    };

    if (saved.some((b) => b.id === book.id)) {
      saved = saved.filter((b) => b.id !== book.id);
      setLiked(false);
      alert(`❌ Buku "${book.title}" dihapus dari favorit`);
    } else {
      saved.push(cleanData);
      setLiked(true);
      alert(`✅ Buku "${book.title}" ditambahkan ke favorit`);
    }

    localStorage.setItem("suka", JSON.stringify(saved));
    window.dispatchEvent(new Event("suka"));
  };

  // ✅ PINJAM BUKU → PROTEKSI STOK 0
  const handlePinjam = async () => {
    if (book.stok === 0) {
      alert("❌ Stok buku sudah habis!");
      return;
    }

    if (!session?.user?.id) {
      alert("Session user tidak ditemukan!");
      return;
    }

    const today = new Date().toISOString().split("T")[0];

    await createPeminjaman({
      user_id: session.user.id,
      book_id: book.id,
      tanggal_pinjam: today,
    });

    alert("📚 Berhasil diajukan!");
    router.push("/profile");
  };

  return (
    <div className="bg-[#FFFFD7] min-h-screen px-10 py-8 relative">

      {/* ✅ BACK BUTTON */}
      <button
        onClick={() => router.push("/homepage")}
        className="absolute top-6 left-6 z-20"
      >
        <Image src="/icons/back.png" width={30} height={30} alt="back" />
      </button>

      <div className="max-w-[1100px] mx-auto flex gap-10 items-start mt-10">

        {/* ✅ COVER */}
        <div className="w-[280px] flex-shrink-0 flex justify-center">
          <Image
            src={coverPath}
            width={240}
            height={360}
            alt={book.title || "cover"}
            className="rounded-lg shadow-lg object-cover"
          />
        </div>

        {/* ✅ KANAN */}
        <div className="flex flex-col">

          {/* ✅ CARD BIRU */}
          <div className="bg-[#DEF1FF] rounded-xl border-2 border-blue-200 overflow-hidden">

            <div className="flex justify-between items-start p-5">
              <div>
                <h1 className="text-2xl font-bold">{book.title}</h1>
                <p className="text-gray-600">{book.author}</p>
              </div>

              <div className="flex flex-col items-end gap-2">
                <Image
                  src={liked ? "/icons/love2.png" : "/icons/love.png"}
                  width={26}
                  height={26}
                  alt="like"
                  className="cursor-pointer"
                  onClick={handleLove}
                />

                <span
                  className={`font-semibold ${
                    book.stok === 0 ? "text-red-500" : "text-green-500"
                  }`}
                >
                  Stok : {book.stok}/10
                </span>
              </div>
            </div>

            <div className="h-[2px] bg-black mx-5" />

            <div className="p-5 flex justify-between gap-6">
              <div>
                <h3 className="font-bold text-lg mb-2">Sinopsis</h3>
                <p className="text-sm leading-relaxed max-w-[90%]">
                  {book.sinopsis}
                </p>
              </div>

              <div className="flex items-end">
                {book.stok === 0 ? (
                  <button
                    disabled
                    className="bg-gray-400 text-white px-8 py-2 rounded-lg font-semibold shadow cursor-not-allowed"
                  >
                    Stok Habis
                  </button>
                ) : (
                  <button
                    onClick={handlePinjam}
                    className="bg-pink-300 hover:bg-pink-400 text-white px-8 py-2 rounded-lg font-semibold shadow"
                  >
                    Pinjam
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* ✅ CARD UNGU */}
          <div className="bg-[#B7B0F3] mt-6 p-5 rounded-xl text-sm leading-relaxed">
            <p><b>Penerbit:</b> {book.publisher || "-"}</p>
            <p><b>Tahun Terbit:</b> {book.year || "-"}</p>
            <p><b>Jumlah Halaman:</b> {book.pages || "-"}</p>
            <p><b>Rak:</b> {book.rak || "-"}</p>
            <p><b>Kategori / Genre:</b> {book.kategori || "-"}</p>
            <p><b>Bahasa:</b> {book.language || "-"}</p>
          </div>

        </div>
      </div>
    </div>
  );
}
