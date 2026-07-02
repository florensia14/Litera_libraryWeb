
"use server";
import { revalidatePath } from "next/cache";
import connection from "./database";
import bcrypt from "bcryptjs"; 

/* ============================================================
   REGISTER USER (Sudah HASH PASSWORD) ✅ FIXED
============================================================ */
export async function storeUser(formData, role = "siswa") { // ✅ DEFAULT ROLE
  try {
    const email = formData.get("email");
    const username = formData.get("username");
    const password = formData.get("password"); 
    const status = "menunggu";
    

    // 🔐 HASH PASSWORD
    const hashedPassword = await bcrypt.hash(password, 10);
    console.log("PASSWORD ASLI:", password);
    console.log("HASH:", hashedPassword);

    await connection.execute(
      `INSERT INTO users (email, username, password, role, status, session_version)
       VALUES (?, ?, ?, ?, ?, 0)`,
      [email, username, hashedPassword, role, status]
    );

    revalidatePath("/masuk"); // opsional
    return { success: true };
  } catch (error) {
  console.error("========== ERROR ==========");
  console.error(error);
  console.error("code:", error.code);
  console.error("errno:", error.errno);
  console.error("sqlMessage:", error.sqlMessage);
  console.error("sql:", error.sql);
  console.error("===========================");

  throw error;
}
}

/* ============================================================
   LOGIN USER BY EMAIL
============================================================ */
export async function getUserByEmail(email) {
  try {
    const [rows] = await connection.execute(
      `SELECT id, email, username, password, role, status,
              IFNULL(session_version,0) AS session_version
       FROM users WHERE email=? LIMIT 1`,
      [email]
    );

    if (!rows.length) return null;
    return JSON.parse(JSON.stringify(rows[0]));
  } catch (error) {
    console.error("getUserByEmail ERROR:", error);
    throw new Error("Gagal mengambil user");
  }
}

/* ============================================================
   KELOLA USER (ADMIN)
============================================================ */

// ✅ AMBIL SEMUA USER + ONLINE OFFLINE
export async function getAllUsers() {
  const [rows] = await connection.execute(
    "SELECT id, username, email, role, status, session_version FROM users ORDER BY id DESC"
  );
  return JSON.parse(JSON.stringify(rows));
}

// ✅ AMBIL USER MENUNGGU
export async function getPendingUsers() {
  const [rows] = await connection.execute(
    "SELECT id, username, email, role FROM users WHERE status='menunggu'"
  );
  return JSON.parse(JSON.stringify(rows));
}

// ✅ SETUJUI USER
export async function approveUser(id) {
  await connection.execute(
    `UPDATE users
     SET status='disetujui', session_version = session_version + 1
     WHERE id=?`,
    [id]
  );
}

// ✅ TOLAK USER
export async function rejectUser(id) {
  await connection.execute(
    `UPDATE users
     SET status='ditolak', session_version = session_version + 1
     WHERE id=?`,
    [id]
  );
}

// ✅ HAPUS USER
export async function deleteUser(id) {
  const [[pinjam]] = await connection.execute(
    "SELECT id FROM peminjaman WHERE user_id=? LIMIT 1",
    [id]
  );

  if (pinjam) {
    return {
      success: false,
      message: "User masih memiliki peminjaman aktif"
    };
  }

  await connection.execute(
    "DELETE FROM users WHERE id=?",
    [id]
  );

  return { success: true };
}

// ✅ UPDATE USER (EDIT NAMA & ROLE)
export async function updateUser(id, formData) {
  const username = formData.get("username");
  const role = formData.get("role");

  await connection.execute(
    `UPDATE users 
     SET username=?, role=?, session_version=session_version+1 
     WHERE id=?`,
    [username, role, id]
  );

  return { success: true };
}

// ✅ SET USER ONLINE (OPSIONAL JIKA DIPAKAI)
export async function setUserOnline(id) {
  await connection.execute(
    `UPDATE users 
     SET session_version=session_version+1 
     WHERE id=?`,
    [id]
  );
}

/* ============================================================
   BUKU (CRUD)
============================================================ */
export async function getAllBooks() {
  const [rows] = await connection.execute(
    "SELECT * FROM books ORDER BY id DESC"
  );
  return JSON.parse(JSON.stringify(rows));
}

/* ✅ ADD BOOK (LENGKAP) */
export async function addBook(formData) {
  try {
    const title = formData.get("title");
    const author = formData.get("author");
    const cover = formData.get("cover");

    const publisher = formData.get("publisher");
    const year = Number(formData.get("year"));
    const pages = Number(formData.get("pages"));
    const language = formData.get("language");

    const rak = formData.get("rak");
    const stok = Number(formData.get("stok"));
    const kategori = formData.get("kategori");
    const sinopsis = formData.get("sinopsis");

    await connection.execute(
      `INSERT INTO books
       (title, author, cover, publisher, year, pages, language, rak, stok, kategori, sinopsis)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        author,
        cover,
        publisher,
        year,
        pages,
        language,
        rak,
        stok,
        kategori,
        sinopsis,
      ]
    );

    return { success: true };
  } catch (err) {
    console.error("🔥 ADD BOOK ERROR:", err);
    throw new Error("Terjadi error saat menyimpan buku.");
  }
}

/* ✅ UPDATE BOOK (LENGKAP) */
export async function updateBook(id, formData) {
  await connection.execute(
    `UPDATE books
     SET title=?, author=?, cover=?, publisher=?, year=?, pages=?, language=?, 
         rak=?, stok=?, kategori=?, sinopsis=?
     WHERE id=?`,
    [
      formData.get("title"),
      formData.get("author"),
      formData.get("cover"),
      formData.get("publisher"),
      Number(formData.get("year")),
      Number(formData.get("pages")),
      formData.get("language"),
      formData.get("rak"),
      Number(formData.get("stok")),
      formData.get("kategori"),
      formData.get("sinopsis"),
      id,
    ]
  );
}

/* ✅ DELETE BOOK */
export async function deleteBook(id) {
  try {
    // Hapus data yang berelasi terlebih dahulu
    await connection.execute(
      "DELETE FROM favorit WHERE book_id = ?",
      [id]
    );

    await connection.execute(
      "DELETE FROM notifications WHERE book_id = ?",
      [id]
    );

    await connection.execute(
      "DELETE FROM peminjaman WHERE book_id = ?",
      [id]
    );

    // Baru hapus bukunya
    await connection.execute(
      "DELETE FROM books WHERE id = ?",
      [id]
    );

    return {
      success: true,
    };

  } catch (error) {
    console.error("DELETE BOOK ERROR:", error);
    throw error;
  }
}

/* ============================================================
   PEMINJAMAN (ADMIN & PETUGAS)
============================================================ */
export async function getPengajuan() {
  const [rows] = await connection.execute(`
    SELECT p.id,
           u.username AS peminjam,
           b.title    AS buku,
           p.tanggal_pinjam   AS pinjam,
           p.tanggal_kembali  AS kembali,
           p.status
    FROM peminjaman p
    JOIN users u ON p.user_id = u.id
    JOIN books b ON p.book_id = b.id
    ORDER BY p.id DESC
  `);

  return JSON.parse(JSON.stringify(rows));
}

export async function approvePeminjaman(formData) {
  const id = formData.get("id");

  // 1. Ambil data peminjaman + judul buku + stok
  const [[data]] = await connection.execute(
    `
    SELECT 
      p.user_id, 
      p.book_id, 
      b.title, 
      b.stok,
      p.tanggal_pinjam
    FROM peminjaman p
    JOIN books b ON p.book_id = b.id
    WHERE p.id = ?
    `,
    [id]
  );

  if (!data) return { success: false };

  // ❌ JIKA STOK HABIS → TOLAK OTOMATIS
  if (data.stok <= 0) {
    return {
      success: false,
      message: "Stok buku habis, tidak bisa disetujui",
    };
  }

  // 2. Hitung tanggal kembali = 14 hari
  // ✅ Mengubah tanggal pinjam dari database (string)
  // menjadi objek Date JavaScript agar bisa dihitung
  const tanggalPinjam = new Date(data.tanggal_pinjam);

  // ✅ Menyalin tanggal pinjam ke variabel baru
  // supaya tanggal pinjam asli tidak ikut berubah
  const tanggalKembali = new Date(tanggalPinjam);

  // ✅ Menambahkan 14 hari dari tanggal pinjam
  // sesuai aturan lama peminjaman buku (2 minggu)
  tanggalKembali.setDate(tanggalKembali.getDate() + 14);

  //Mengubah format tanggal ke bentuk "YYYY-MM-DD"
  // agar sesuai dengan format tanggal di database MySQL
  const tglKembaliFix = tanggalKembali.toISOString().split("T")[0];
  // 3. UPDATE status peminjaman
  await connection.execute(
    `
    UPDATE peminjaman 
    SET status = 'Setuju',
        tanggal_kembali = ?
    WHERE id = ?
    `,
    [tglKembaliFix, id]
  );

  // ✅ 4. KURANGI STOK BUKU
  await connection.execute(
    `
    UPDATE books 
    SET stok = stok - 1
    WHERE id = ?
    `,
    [data.book_id]
  );

  // ✅ 5. NOTIFIKASI: DISETUJUI
  const messageDisetujui =
    `Peminjaman buku "${data.title}" disetujui.
    Maksimal pengembalian 2 minggu.
    Tanggal pengembalian maksimal: ${tglKembaliFix}`;

  await connection.execute(
    `
    INSERT INTO notifications (user_id, book_id, type, message)
    VALUES (?, ?, 'disetujui', ?)
    `,
    [data.user_id, data.book_id, messageDisetujui]
  );

  // ✅ 6. NOTIFIKASI TAMBAHAN: BUKU SUDAH DIAMBIL
  await connection.execute(
    `
    INSERT INTO notifications (user_id, book_id, type, message)
    VALUES (?, ?, 'diambil', ?)
    `,
    [
      data.user_id,
      data.book_id,
      `Buku "${data.title}" sudah diambil. Return date: ${tglKembaliFix}`
    ]
  );

  revalidatePath("/admin/pengajuan");
  return { success: true };
}

/* ============================================================
   AMBIL RIWAYAT PEMINJAMAN BERDASARKAN USER (UNTUK PROFILE)
============================================================ */
export async function getPeminjamanByUser(user_id) {
  try {
    const [rows] = await connection.execute(
      `
      SELECT 
        p.id,
        b.title AS title,
        p.tanggal_pinjam   AS tanggalPinjam,
        p.tanggal_kembali  AS pengembalian,
        p.status
      FROM peminjaman p
      JOIN books b ON p.book_id = b.id
      WHERE p.user_id = ?
      ORDER BY p.id DESC
      `,
      [user_id]
    );

    return JSON.parse(JSON.stringify(rows));
  } catch (error) {
    console.error("Gagal ambil peminjaman user:", error);
    throw error;
  }
}

/* ============================================================
   DETAIL BUKU BY ID
============================================================ */
export async function getBookById(id) {
  if (!id) return null;

  const [rows] = await connection.execute(
    `SELECT 
      id,
      title,
      author,
      cover,
      publisher,
      year,
      pages,
      language,
      rak,
      stok,
      kategori,
      sinopsis
     FROM books
     WHERE id = ?
     LIMIT 1`,
    [id]
  );

  return rows.length ? JSON.parse(JSON.stringify(rows[0])) : null;
}

/* ============================================================
   DASHBOARD ADMIN (STATISTIK)
============================================================ */
export async function getDashboardStats() {
  try {
    const [siswa] = await connection.execute(
      "SELECT COUNT(*) AS total FROM users WHERE role='siswa'"
    );

    const [buku] = await connection.execute(
      "SELECT COUNT(*) AS total FROM books"
    );

    const [petugas] = await connection.execute(
      "SELECT COUNT(*) AS total FROM users WHERE role='petugas'"
    );

    return {
      total_siswa: siswa[0].total,
      total_buku: buku[0].total,
      total_petugas: petugas[0].total,
    };
  } catch (error) {
    console.error("getDashboardStats ERROR:", error);
    throw new Error("Gagal mengambil statistik dashboard");
  }
}

/* ============================================================
   LAPORAN PEMINJAMAN (UNTUK TABLE ADMIN)
============================================================ */
export async function getLaporanPeminjaman() {
  try {
    const [rows] = await connection.execute(`
      SELECT 
        u.username AS peminjam,
        b.title    AS buku,
        p.tanggal_pinjam,
        p.tanggal_kembali,
        p.status
      FROM peminjaman p
      JOIN users u ON p.user_id = u.id
      JOIN books b ON p.book_id = b.id
      ORDER BY p.tanggal_pinjam DESC
    `);

    return JSON.parse(JSON.stringify(rows));
  } catch (error) {
    console.error("getLaporanPeminjaman ERROR:", error);
    throw new Error("Gagal mengambil laporan peminjaman");
  }
}

/* ============================================================
   DELETE PEMINJAMAN OLEH SISWA (PROFILE)
============================================================ */
export async function deletePeminjamanById(id) {
  // 1. Ambil status dulu
  const [[data]] = await connection.execute(
    "SELECT status FROM peminjaman WHERE id = ?",
    [id]
  );

  if (!data) {
    return { success: false, message: "Data tidak ditemukan" };
  }

  // ❌ JIKA SUDAH DISETUJUI ATAU DITOLAK → TIDAK BISA DIHAPUS
  if (
    data.status === "Setuju" ||
    data.status === "disetujui" ||
    data.status === "Ditolak" ||
    data.status === "ditolak"
  ) {
    return {
      success: false,
      message: "Maaf, data dengan status ini tidak bisa dihapus",
    };
  }

  // ✅ HANYA JIKA MASIH MENUNGGU → BOLEH HAPUS TOTAL
  if (data.status === "menunggu") {
    await connection.execute(
      "DELETE FROM peminjaman WHERE id = ?",
      [id]
    );

    return { success: true, type: "deleted_total" };
  }

  return { success: false, message: "Status tidak valid" };
}

/* ============================================================
   SISWA AJUKAN PEMINJAMAN (DETAIL BOOK)
============================================================ */
export async function createPeminjaman({ user_id, book_id, tanggal_pinjam }) {
  if (!user_id || !book_id || !tanggal_pinjam) {
    throw new Error("DATA PEMINJAMAN TIDAK LENGKAP");
  }

  await connection.execute(
    `INSERT INTO peminjaman 
     (user_id, book_id, tanggal_pinjam, tanggal_kembali, status)
     VALUES (?, ?, ?, NULL, 'menunggu')`,
    [user_id, book_id, tanggal_pinjam]
  );

  return { success: true };
}

// ============================================================
// AMBIL NOTIFIKASI SISWA (VERSI FIX DUPLIKAT)
// ============================================================
export async function getNotifikasiByUser(user_id) {
  const [rows] = await connection.execute(
    `
    SELECT 
      n.id AS notif_id,
      n.type,
      n.message,
      n.created_at,
      b.title,
      p.tanggal_pinjam,
      p.tanggal_kembali
    FROM notifications n
    LEFT JOIN books b 
      ON n.book_id = b.id
    LEFT JOIN peminjaman p 
      ON p.id = (
        SELECT p2.id 
        FROM peminjaman p2
        WHERE p2.book_id = n.book_id
        AND p2.user_id = n.user_id
        ORDER BY p2.id DESC
        LIMIT 1
      )
    WHERE n.user_id = ?
    ORDER BY n.created_at DESC
    `,
    [user_id]
  );

  return JSON.parse(JSON.stringify(rows));
}

/* ============================================================
                 FAVORIT BUKU (SISWA)
============================================================ */

// ✅ TAMBAH FAVORIT (SERVER ACTION VERSION)
export async function addFavorit(formData) {
  const user_id = formData.get("user_id");
  const book_id = formData.get("book_id");

  if (!user_id || !book_id) {
    throw new Error("USER ID / BOOK ID KOSONG");
  }

  // ✅ CEK DUPLIKAT
  const [[cek]] = await connection.execute(
    "SELECT id FROM favorit WHERE user_id=? AND book_id=?",
    [user_id, book_id]
  );

  if (cek) {
    return { success: false, message: "Buku sudah ada di favorit" };
  }

  // ✅ INSERT KE DATABASE
  await connection.execute(
    "INSERT INTO favorit (user_id, book_id) VALUES (?, ?)",
    [user_id, book_id]
  );

  revalidatePath("/suka"); // 🔥 auto refresh halaman suka
  return { success: true };
}

// ✅ AMBIL FAVORIT BERDASARKAN USER
export async function getFavoritByUser(user_id) {
  const [rows] = await connection.execute(
    `
    SELECT 
      f.id AS favorit_id,
      b.id AS book_id,
      b.title,
      b.author,
      b.cover,
      b.stok
    FROM favorit f
    JOIN books b ON f.book_id = b.id
    WHERE f.user_id = ?
    ORDER BY f.id DESC
    `,
    [user_id]
  );

  return JSON.parse(JSON.stringify(rows));
}

// ✅ HAPUS FAVORIT
export async function deleteFavorit(formData) {
  const favorit_id = formData.get("favorit_id");

  await connection.execute(
    "DELETE FROM favorit WHERE id = ?",
    [favorit_id]
  );

  revalidatePath("/suka");
  return { success: true };
}

/* ============================================================
   MARK AS RETURNED (ADMIN / PETUGAS)
============================================================ */
export async function markAsReturned(formData) {
  const id = formData.get("id");

  // 1. Ambil data peminjaman
  const [[data]] = await connection.execute(
    `
    SELECT 
      p.user_id,
      p.book_id,
      b.title
    FROM peminjaman p
    JOIN books b ON p.book_id = b.id
    WHERE p.id = ?
    `,
    [id]
  );

  if (!data) return { success: false };

  // 2. Update status jadi selesai
  await connection.execute(
    `UPDATE peminjaman SET status = 'selesai' WHERE id = ?`,
    [id]
  );

  // 3. Tambah stok buku kembali
  await connection.execute(
    `UPDATE books SET stok = stok + 1 WHERE id = ?`,
    [data.book_id]
  );

  // 4. Kirim notifikasi ke siswa (BUKU DIKEMBALIKAN)
  const message = `Buku "${data.title}" sudah dikembalikan. Terima kasih.`;

  await connection.execute(
    `
    INSERT INTO notifications (user_id, book_id, type, message)
    VALUES (?, ?, 'dikembalikan', ?)
    `,
    [data.user_id, data.book_id, message]
  );

  revalidatePath("/admin/pengajuan");
  revalidatePath("/petugas/pengajuan");

  return { success: true };
}

export async function rejectPeminjaman(formData) {
  const id = formData.get("id");

  // 1. Ambil data peminjaman + judul buku + user
  const [[data]] = await connection.execute(
    `
    SELECT p.user_id, p.book_id, b.title
    FROM peminjaman p
    JOIN books b ON p.book_id = b.id
    WHERE p.id = ?
    `,
    [id]
  );

  if (!data) return { success: false };

  // 2. Update status jadi Ditolak
  await connection.execute(
    "UPDATE peminjaman SET status='Ditolak' WHERE id=?",
    [id]
  );

  // 3. Buat notifikasi ke siswa
  const message = `Peminjaman buku "${data.title}" ditolak.`;

  await connection.execute(
    `
    INSERT INTO notifications (user_id, book_id, type, message)
    VALUES (?, ?, 'ditolak', ?)
    `,
    [data.user_id, data.book_id, message]
  );

  revalidatePath("/admin/pengajuan");
  revalidatePath("/petugas/pengajuan");

  return { success: true };
}
