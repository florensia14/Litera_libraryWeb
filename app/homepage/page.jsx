"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import BookCard from "@/components/BookCard";
import { getAllBooks } from "@/lib/actions";

export default function Homepage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [books, setBooks] = useState([]);
  const [filteredBooks, setFilteredBooks] = useState([]); // filter
  const [search, setSearch] = useState(""); // search
  const [category, setCategory] = useState("All"); // kategori 

  useEffect(() => {
    if (status === "loading") return;
    if (!session) router.push("/masuk");
  }, [session, status, router]);

  const loadBooks = async () => {
    try {
      const data = await getAllBooks();
      setBooks(data);
      setFilteredBooks(data); // ✅ set awal
    } catch (err) {
      console.error("loadBooks homepage error:", err);
    }
  };

  useEffect(() => {
    loadBooks();
  }, []);

  // ✅ FILTER SEARCH + KATEGORI
  useEffect(() => {
    let result = books;

    // Filter kategori
    if (category !== "All") {
      result = result.filter(
        (b) => b.kategori?.toLowerCase() === category.toLowerCase()
      );
    }


    // Filter search
    if (search) {
      result = result.filter((b) =>
        b.title.toLowerCase().includes(search.toLowerCase())
      );
    }

    setFilteredBooks(result);
  }, [search, category, books]);

  if (status === "loading" || !session) return null;

  return (
    <div className="flex bg-[#FFFFD7] min-h-screen">

      <Sidebar />

      <div className="flex-1 p-8">

        <Topbar user={session.user} />

        {/* ✅ SEARCH BAR AKTIF */}
        <div className="flex justify-center my-8 px-4">
          <div className="flex items-center w-full max-w-md bg-white shadow px-4 py-2 rounded-full border">
            <img src="/icons/search.png" alt="search" className="w-5 h-5 opacity-70" />

            <input
              type="text"
              placeholder="Cari judul buku..."
              className="ml-3 w-full outline-none"
              value={search}
              onChange={(e) => setSearch(e.target.value)} // ✅ AKTIF
            />
          </div>
        </div>

        {/* ✅ KATEGORI AKTIF */}
       <div className="flex justify-center gap-3 mt-5 flex-wrap px-4">
          {["All", "Fiksi", "Romance", "Mata Pelajaran", "Fantasi", "Komedi"].map(
            (ctg) => (
              <button
                key={ctg}
                onClick={() => setCategory(ctg)} // ✅ FILTER AKTIF
                className={`px-6 py-2 rounded-xl shadow-md border
                  ${category === ctg
                    ? "bg-[#F8D4E0] text-white"
                    : "bg-white hover:bg-gray-100"}`}
              >
                {ctg}
              </button>
            )
          )}
        </div>
 
        <h2 className="mt-10 text-3xl underline font-bold">Daftar Buku</h2>

        {/* ✅ HASIL FILTER */}
       <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-4 px-4">
          {filteredBooks.length === 0 ? (
            <p className="text-center col-span-2 text-gray-500">
              Buku tidak ditemukan
            </p>
          ) : (
            filteredBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))
          )}
        </div>

      </div>
    </div>
  );
}
