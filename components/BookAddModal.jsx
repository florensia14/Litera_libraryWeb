"use client";
import { useState } from "react";

export default function BookAddModal({
  onClose,
  onSubmit,
  form = {},
  setForm = () => {},
}) {
  const categories = ["Fiksi", "Romance", "Mata Pelajaran", "Fantasi", "Komedi"];
  const [openDropdown, setOpenDropdown] = useState(false);

  return (
    // ✅ OVERLAY GELAP + CENTER
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">

      {/* ✅ MODAL DI TENGAH */}
      <div className="bg-[#FFFDD7] border border-[#B3D5FF] p-6 w-[600px] max-h-[90vh] rounded-xl shadow-xl flex flex-col">

        {/* HEADER */}
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-lg font-semibold text-gray-700">
            Tambah / Edit Buku
          </h2>
          <button
            onClick={onClose}
            className="text-gray-600 hover:text-black text-xl"
          >
            ✖
          </button>
        </div>

        {/* ✅ FORM GRID 2 KOLOM (MODEL A) */}
        <div className="grid grid-cols-2 gap-4 overflow-y-auto pr-2 flex-1">

          <input
            className="border p-2 rounded"
            placeholder="Judul"
            value={form.title || ""}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />

          <input
            className="border p-2 rounded"
            placeholder="Penulis"
            value={form.author || ""}
            onChange={(e) => setForm({ ...form, author: e.target.value })}
          />

          <input
            className="border p-2 rounded"
            placeholder="Penerbit"
            value={form.publisher || ""}
            onChange={(e) => setForm({ ...form, publisher: e.target.value })}
          />

          <input
            className="border p-2 rounded"
            type="number"
            placeholder="Tahun Terbit"
            value={form.year || ""}
            onChange={(e) => setForm({ ...form, year: e.target.value })}
          />

          <input
            className="border p-2 rounded"
            type="number"
            placeholder="Jumlah Halaman"
            value={form.pages || ""}
            onChange={(e) => setForm({ ...form, pages: e.target.value })}
          />

          <input
            className="border p-2 rounded"
            placeholder="Bahasa"
            value={form.language || ""}
            onChange={(e) => setForm({ ...form, language: e.target.value })}
          />

          {/* FULL WIDTH */}
          <input
            className="border p-2 rounded col-span-2"
            placeholder="/books/nama.png"
            value={form.cover || ""}
            onChange={(e) => setForm({ ...form, cover: e.target.value })}
          />

          <input
            className="border p-2 rounded"
            placeholder="Rak"
            value={form.rak || ""}
            onChange={(e) => setForm({ ...form, rak: e.target.value })}
          />

          <input
            className="border p-2 rounded"
            type="number"
            placeholder="Stok"
            value={form.stok || ""}
            onChange={(e) => setForm({ ...form, stok: e.target.value })}
          />

          {/* KATEGORI FULL */}
          <div className="relative col-span-2">
            <input
              className="border p-2 rounded cursor-pointer w-full"
              placeholder="Kategori"
              value={form.kategori || ""}
              onClick={() => setOpenDropdown(!openDropdown)}
              readOnly
            />
            {openDropdown && (
              <div className="absolute bg-white border rounded shadow-md w-full z-20">
                {categories.map((cat) => (
                  <div
                    key={cat}
                    onClick={() => {
                      setForm({ ...form, kategori: cat });
                      setOpenDropdown(false);
                    }}
                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                  >
                    {cat}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* SINOPSIS FULL */}
          <textarea
            className="border p-2 rounded col-span-2 min-h-[120px]"
            placeholder="Sinopsis"
            value={form.sinopsis || ""}
            onChange={(e) =>
              setForm({ ...form, sinopsis: e.target.value })
            }
          />
        </div>

        {/* BUTTONS */}
        <div className="mt-6 flex justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
          >
            Batal
          </button>
          <button
            onClick={onSubmit}
            className="px-4 py-2 bg-[#958BE6] text-white rounded hover:bg-[#7f73d4]"
          >
            Simpan
          </button>
        </div>

      </div>
    </div>
  );
}
