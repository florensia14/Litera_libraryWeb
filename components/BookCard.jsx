"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { addFavorit } from "@/lib/actions";

export default function BookCard({ book }) {
  const [liked, setLiked] = useState(false);
  const { data: session } = useSession(); // ✅ AMBIL USER LOGIN

  const imgSrc = book.cover?.startsWith("/")
    ? book.cover
    : `/books/${book.cover || "default.png"}`;

  // ✅ CEK STATUS LIKE DARI LOCALSTORAGE
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("suka") || "[]");
    setLiked(saved.some((b) => b.id === book.id));
  }, [book.id]);

  // ✅ TOGGLE FAVORIT (LOCALSTORAGE + DATABASE)
  const handleLove = async () => {
    if (!session?.user?.id) {
      alert("Silakan login terlebih dahulu!");
      return;
    }

    let saved = JSON.parse(localStorage.getItem("suka") || "[]");

    const cleanData = {
      id: book.id,
      title: book.title,
      author: book.author,
      cover: imgSrc,
      stok: book.stok,
    };

    // ✅ JIKA SUDAH ADA → HAPUS DARI LOCAL
    if (saved.some((b) => b.id === book.id)) {
      saved = saved.filter((b) => b.id !== book.id);
      setLiked(false);
      alert(`❌ Buku "${book.title}" dihapus dari favorit`);
    }
    // ✅ JIKA BELUM ADA → SIMPAN KE LOCAL + DATABASE
    else {
      saved.push(cleanData);
      setLiked(true);

      // ✅ KIRIM KE DATABASE
      const formData = new FormData();
      formData.append("user_id", session.user.id);
      formData.append("book_id", book.id);

      try {
        await addFavorit(formData);
      } catch (err) {
        console.error("Gagal simpan favorit ke DB:", err);
      }

      alert(`💜 Buku "${book.title}" ditambahkan ke favorit`);
    }

    localStorage.setItem("suka", JSON.stringify(saved));
    window.dispatchEvent(new Event("suka"));
  };

  return (
    <div
      className="
        flex bg-white rounded-xl shadow-md
        overflow-hidden
        h-[180px] md:h-[200px]
      "
    >
      {/* ✅ GAMBAR FULL KIRI */}
      <div className="relative w-32 md:w-40 h-full">
        <Image
          src={imgSrc}
          alt={book.title}
          loading="eager"
          fill
          className="object-cover rounded-l-xl"
          sizes="(max-width: 768px) 140px, 180px"
        />
      </div>

      {/* ✅ KONTEN */}
      <div className="flex-1 p-4 relative flex flex-col justify-between">

        {/* ✅ LIKE ICON */}
        <button
          onClick={handleLove}
          className="absolute top-3 right-3 cursor-pointer"
        >
          <Image
            src={liked ? "/icons/love2.png" : "/icons/love.png"}
            width={28}
            height={28}
            alt="love"
          />
        </button>

        {/* ✅ TEKS */}
        <div>
          <h3 className="text-lg font-semibold">{book.title}</h3>
          <p className="text-sm text-gray-600 mt-1">{book.author}</p>

          {/* ✅ STOK AUTO WARNA */}
          <p
            className={`font-medium mt-2 ${
              Number(book.stok) === 0 ? "text-red-600" : "text-green-600"
            }`}
          >
            Stok {book.stok}
          </p>
        </div>

        {/* ✅ TOMBOL SELENGKAPNYA */}
        <div className="w-full flex justify-center">
          <Link href={`/detail/${book.id}`}>
            <button className="px-4 py-2 bg-[#958BE6] text-white rounded-lg text-sm shadow-2xs">
              Selengkapnya
            </button>
          </Link>
        </div>

      </div>
    </div>
  );
}
