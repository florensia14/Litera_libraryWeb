import NextAuth from "next-auth";
// Import NextAuth sebagai sistem autentikasi utama

import CredentialsProvider from "next-auth/providers/credentials";
// Provider login menggunakan email & password (manual login)

import bcrypt from "bcryptjs"; 
// Library untuk membandingkan password input dengan hash di database

import { getUserByEmail } from "@/lib/actions";
// Fungsi untuk mengambil data user berdasarkan email dari database


export const authOptions = {
  pages: { signIn: "/masuk" },
  // Mengatur halaman login custom, jika belum login akan diarahkan ke "/masuk"

  providers: [
    CredentialsProvider({
      async authorize(credentials) {
        // Fungsi ini dijalankan setiap kali user mencoba login

        const { email, password } = credentials;
        // Mengambil email & password dari input login

        const user = await getUserByEmail(email);
        console.log("USER DARI DB:", user);
        // Mengambil data user dari database berdasarkan email

        if (!user) {
          console.log("❌ USER TIDAK DITEMUKAN");
          return null; 
          // Jika user tidak ditemukan, maka login gagal
        }

        const passwordValid = await bcrypt.compare(password, user.password);
        console.log("INPUT PASSWORD:", password);
        console.log("HASH DB:", user.password);
        console.log("COMPARE:", passwordValid);
        // Membandingkan password input dengan password hash di database

        console.log("HASIL COMPARE:", passwordValid);

        if (!passwordValid) {
          console.log("❌ PASSWORD SALAH");
          return null; 
          // Jika password salah, maka login ditolak
        }

        if (user.status === "menunggu" && user.role !== "admin") {
          throw new Error("MENUNGGU");
          // Jika status user masih menunggu verifikasi dan bukan admin, login ditolak sementara
        }

        if (user.status === "ditolak") {
          throw new Error("DITOLAK");
          // Jika status user ditolak, maka tidak bisa login sama sekali
        }

        return {
          id: user.id,                     // ID user
          email: user.email,               // Email user
          username: user.username,         // Username user
          role: user.role,                 // Role user (admin, petugas, siswa)
          status: user.status,             // Status user (menunggu, aktif, ditolak)
          session_version: user.session_version, 
          // Versi session untuk keamanan (anti login ganda / logout paksa)
        };
        // Data ini akan disimpan ke token & session
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      // Callback JWT dijalankan saat login dan setiap request

      if (user) {
        // Jika baru login, masukkan data user ke token
        token.id = user.id;
        token.email = user.email;
        token.username = user.username;
        token.role = user.role;
        token.status = user.status;
        token.session_version = user.session_version;
        return token;
      }

      const dbUser = await getUserByEmail(token.email);
      // Ambil ulang data user dari database berdasarkan email di token

      if (!dbUser) return {};
      // Jika user sudah tidak ada di database, logout otomatis

      if (dbUser.session_version !== token.session_version) {
        return {};
        // Jika session_version berbeda, maka token tidak valid → logout paksa
      }

      token.role = dbUser.role;
      token.status = dbUser.status;
      // Update role & status jika ada perubahan di database

      return token;
    },

    async session({ session, token }) {
      // Callback session untuk menentukan data yang bisa diakses di frontend

      if (!token.id) return null;
      // Jika token tidak valid, session dianggap logout

      session.user = {
        id: token.id,                   // ID user
        email: token.email,             // Email user
        username: token.username,       // Username user
        role: token.role,               // Role user
        status: token.status,           // Status user
        session_version: token.session_version, 
        // Session version untuk validasi login
      };

      return session;
      // Mengembalikan session yang sudah diisi data user
    },
  },

  session: { strategy: "jwt" },
  // Menggunakan sistem session berbasis JWT

  secret: process.env.NEXTAUTH_SECRET || "LITERA_DEV_SECRET_12345",
  // Secret key untuk enkripsi token (diambil dari .env atau pakai default)
};

export const GET = NextAuth(authOptions);
// Mengaktifkan handler NextAuth untuk method GET

export const POST = NextAuth(authOptions);
// Mengaktifkan handler NextAuth untuk method POST
