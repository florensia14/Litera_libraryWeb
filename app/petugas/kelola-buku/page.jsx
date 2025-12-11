"use client";

import { useEffect, useState } from "react";
import SidebarAdmin from "@/components/SidebarPetugas";
import Topbar from "@/components/Topbar";
import Image from "next/image";
import BookAddModal from "@/components/BookAddModal";

import {
  getAllBooks,
  addBook,
  updateBook,
  deleteBook
} from "@/lib/actions";

export default function KelolaBukuPage() {
  const [books, setBooks] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // ✅ STATE FORM HANYA DI SINI (WAJIB)
  const [form, setForm] = useState({
    title: "",
    author: "",
    publisher: "",
    year: "",
    pages: "",
    language: "",
    cover: "",
    rak: "",
    stok: "",
    kategori: "",
    sinopsis: "",
  });

  const loadBooks = async () => {
    const data = await getAllBooks();
    setBooks(data);
  };

  useEffect(() => {
    loadBooks();
  }, []);

  // ✅ EDIT BUKU
  const editBook = (b) => {
    setEditingId(b.id);
    setForm({
      title: b.title,
      author: b.author,
      publisher: b.publisher,
      year: b.year,
      pages: b.pages,
      language: b.language,
      cover: b.cover,
      rak: b.rak,
      stok: b.stok,
      kategori: b.kategori,
      sinopsis: b.sinopsis,
    });
    setShowAdd(true);
  };

  // ✅ HAPUS BUKU
  const handleDelete = async (id) => {
    if (!confirm("Yakin ingin hapus buku ini?")) return;
    await deleteBook(id);
    loadBooks();
  };

  // ✅ SIMPAN TAMBAH / EDIT
  const submitAdd = async () => {
    try {
      const formData = new FormData();
      Object.keys(form).forEach((k) => formData.append(k, form[k]));

      if (editingId) {
        await updateBook(editingId, formData);
      } else {
        await addBook(formData);
      }

      setShowAdd(false);
      setEditingId(null);

      // ✅ RESET FORM DENGAN BENAR (BUKAN useState LAGI)
      setForm({
        title: "",
        author: "",
        publisher: "",
        year: "",
        pages: "",
        language: "",
        cover: "",
        rak: "",
        stok: "",
        kategori: "",
        sinopsis: "",
      });

      await loadBooks();
    } catch (err) {
      console.error(err);
      alert("Terjadi error saat menyimpan buku.");
    }
  };

  return (
    <div className="flex bg-[#FFFFD7] min-h-screen">
      <SidebarAdmin />

      <div className="flex-1 p-10">
        <Topbar />

        {/* ✅ TOMBOL TAMBAH */}
        <div className="mb-6">
          <button
            onClick={() => {
              setEditingId(null);
              setForm({
                title: "",
                author: "",
                publisher: "",
                year: "",
                pages: "",
                language: "",
                cover: "",
                rak: "",
                stok: "",
                kategori: "",
                sinopsis: "",
              });
              setShowAdd(true);
            }}
            className="px-5 py-2 bg-[#958BE6] text-white rounded-lg shadow hover:opacity-90"
          >
            Tambah Buku +
          </button>
        </div>

        {/* ✅ PANEL TAMBAH / EDIT */}
        {showAdd && (
          <BookAddModal
            onClose={() => setShowAdd(false)}
            onSubmit={submitAdd}
            form={form}
            setForm={setForm}
            editing={editingId}
          />
        )}

        {/* ✅ TABEL */}
        <div className="bg-white border border-gray-300 rounded-xl shadow max-w-5xl mx-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#D3E6FF] text-gray-700">
              <tr>
                <th className="p-3 border">Cover</th>
                <th className="p-3 border">Judul</th>
                <th className="p-3 border">Penulis</th>
                <th className="p-3 border">Rak</th>
                <th className="p-3 border">Stok</th>
                <th className="p-3 border">Aksi</th>
              </tr>
            </thead>

            <tbody>
              {books.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center p-5 text-gray-500">
                    Belum ada buku.
                  </td>
                </tr>
              ) : (
                books.map((b) => (
                  <tr key={b.id} className="text-center">
                    <td className="p-3 border">
                      {b.cover?.startsWith("/") ? (
                        <Image
                          src={b.cover}
                          width={45}
                          height={60}
                          alt={b.title}
                          className="rounded-md mx-auto"
                        />
                      ) : (
                        <span className="text-gray-400">No Image</span>
                      )}
                    </td>

                    <td className="p-3 border">{b.title}</td>
                    <td className="p-3 border">{b.author}</td>
                    <td className="p-3 border">{b.rak}</td>
                    <td className="p-3 border">{b.stok}</td>

                    <td className="p-3 border">
                      <div className="flex justify-center gap-4">
                        <Image
                          src="/icons/edit.png"
                          width={22}
                          height={22}
                          alt="edit"
                          className="cursor-pointer"
                          onClick={() => editBook(b)}
                        />

                        <Image
                          src="/icons/trash.png"
                          width={22}
                          height={22}
                          alt="hapus"
                          className="cursor-pointer"
                          onClick={() => handleDelete(b.id)}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>

          </table>
        </div>
      </div>
    </div>
  );
}
