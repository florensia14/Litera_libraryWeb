"use client";

import "./globals.css";
import { SessionProvider } from "next-auth/react";
import { Inter, Domine } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const domine = Domine({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-domine",
});

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${domine.variable}`}>
      <body>
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
