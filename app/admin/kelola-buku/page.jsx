"use client";
// Menandakan bahwa file ini berjalan di sisi client (browser), wajib untuk useState & useEffect

import { useEffect, useState } from "react";
// useState → menyimpan data sementara (state)
// useEffect → menjalankan proses otomatis saat halaman dibuka

import SidebarAdmin from "@/components/SidebarAdmin";
// Komponen sidebar untuk menu admin

import Topbar from "@/components/Topbar";
// Komponen header atas halaman

import Image from "next/image";
// Komponen gambar bawaan Next.js agar lebih optimal

import BookAddModal from "@/components/BookAddModal";
// Modal (popup) untuk tambah & edit buku

import {
  getAllBooks,   // Mengambil semua data buku dari database
  addBook,       // Menyimpan buku baru ke database
  updateBook,    // Mengupdate data buku di database
  deleteBook     // Menghapus buku dari database
} from "@/lib/actions";

export default function KelolaBukuPage() {

  // Menyimpan seluruh data buku dari database
  const [books, setBooks] = useState([]);

  // Mengatur apakah modal tambah/edit ditampilkan atau tidak
  const [showAdd, setShowAdd] = useState(false);

  // Menyimpan id buku yang sedang diedit (null = mode tambah)
  const [editingId, setEditingId] = useState(null);

  // State untuk menyimpan semua input form buku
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

  // Fungsi untuk mengambil semua data buku dari database
  const loadBooks = async () => {
    const data = await getAllBooks(); // Ambil data dari server
    setBooks(data); // Simpan ke state books
  };

  // Dijalanakan otomatis saat halaman pertama kali dibuka
  useEffect(() => {
    loadBooks(); // Langsung memuat data buku
  }, []);

  // Fungsi saat tombol EDIT diklik
  const editBook = (b) => {
    setEditingId(b.id); // Menyimpan id buku yang akan diedit

    // Mengisi form dengan data buku yang dipilih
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

    setShowAdd(true); // Menampilkan modal edit
  };

  // Fungsi saat tombol HAPUS diklik
  const handleDelete = async (id) => {
    if (!confirm("Yakin ingin hapus buku ini?")) return;
    // Konfirmasi sebelum menghapus data

    await deleteBook(id); // Hapus data dari database
    loadBooks();          // Ambil ulang data terbaru
  };

  // Fungsi untuk menyimpan data saat TAMBAH atau EDIT buku
  const submitAdd = async () => {
    try {
      const formData = new FormData();
      // Mengubah object form menjadi FormData agar bisa dikirim ke server

      Object.keys(form).forEach((k) => formData.append(k, form[k]));
      // Memasukkan semua data form ke FormData

      if (editingId) {
        // Jika sedang edit → update buku
        await updateBook(editingId, formData);
      } else {
        // Jika tidak ada id → tambah buku baru
        await addBook(formData);
      }

      setShowAdd(false);   // Menutup modal
      setEditingId(null); // Reset status edit

      // Mengosongkan kembali semua input form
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

      await loadBooks(); // Memperbarui tabel buku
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
