"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import Image from "next/image";
import Link from "next/link";

export default function SukaPage() {
  const [favorit, setFavorit] = useState([]);

  const loadFavorit = () => {
    let fav = JSON.parse(localStorage.getItem("suka") || "[]");
    fav = fav.filter((b) => b?.id && b?.title && b?.cover);
    setFavorit(fav);
  };

  useEffect(() => {
    loadFavorit();

    const handler = () => loadFavorit();
    window.addEventListener("suka", handler);

    return () => window.removeEventListener("suka", handler);
  }, []);

  // FIX cover path
  const fixCover = (cover) => {
    if (!cover) return "/books/default.png";
    return cover.startsWith("/") ? cover : `/books/${cover}`;
  };

  // UNLIKE dari halaman favorit
  const handleUnlike = (book) => {
    let saved = JSON.parse(localStorage.getItem("suka") || "[]");
    saved = saved.filter((b) => b.id !== book.id);

    localStorage.setItem("suka", JSON.stringify(saved));
    setFavorit(saved);

    alert(`Buku "${book.title}" dihapus dari daftar favorit`);

    window.dispatchEvent(new Event("suka"));
  };

  return (
    <div className="flex bg-[#FFFFD7] min-h-screen">
      <Sidebar />

      <div className="flex-1 p-8">
        <Topbar />

        <h2 className="text-xl font-bold mb-6">Buku Favorit</h2>

        {favorit.length === 0 ? (
          <p className="text-gray-500 italic">Belum ada buku favorit.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {favorit.map((book) => (
              <div
                key={book.id}
                className="bg-white p-4 rounded-xl shadow flex flex-col sm:flex-row justify-between items-start border gap-4"
              >

                {/* Kiri (gambar + info + tombol) */}
                <div className="flex flex-1 gap-4">

                  {/* ✅ COVER */}
                  <Link href={`/detail/${book.id}`}>
                    <Image
                      src={fixCover(book.cover)}
                      width={120}
                      height={160}
                      alt={book.title}
                      className="rounded-lg object-cover cursor-pointer"
                    />
                  </Link>

                  {/* ✅ INFO + BUTTON */}
                  <div className="flex flex-col justify-between">
                    <div>
                      <p className="font-semibold">{book.title}</p>
                      <p className="text-sm text-gray-600">{book.author}</p>
                      <p className="text-green-600 text-sm">Stok {book.stok}</p>
                    </div>

                    {/* ✅ TOMBOL SELENGKAPNYA */}
                    <div className="w-full flex justify-center">
                      <Link href={`/detail/${book.id}`}>
                        <button className="mx-auto px-6 py-2 bg-[#958BE6] text-white rounded-lg text-sm shadow">
                          Selengkapnya
                        </button>
                      </Link>
                    </div>

                  </div>
                </div>

                {/* ✅ IKON LOVE (UNLIKE) */}
                <div
                  className="w-6 h-6 ml-3 cursor-pointer"
                  onClick={() => handleUnlike(book)}
                >
                  <Image
                    src="/icons/love2.png"
                    width={24}
                    height={24}
                    alt="love"
                  />
                </div>
              </div>
            ))}

          </div>
        )}
      </div>
    </div>
  );
}
