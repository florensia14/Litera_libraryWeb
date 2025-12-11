"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function SidebarAdmin() {
  const pathname = usePathname();
  const iconSize = 26;

  // MENU KHUSUS ADMIN
  const menus = [
    { name: "Profile", href: "/admin/profile", icon: "/icons/admin.png", rounded: true },
    { name: "Dashboard", href: "/admin", icon: "/icons/home.png" },
    { name: "Kelola Buku", href: "/admin/kelola-buku", icon: "/icons/plus.png" },
    { name: "Pengajuan", href: "/admin/pengajuan", icon: "/icons/request.png" },

    // KHUSUS ADMIN:
    { name: "Notifikasi", href: "/admin/notifikasi", icon: "/icons/notif.png" },
    { name: "Kelola User", href: "/admin/kelola-user", icon: "/icons/kelolauser.png" },
  ];

  return (
    <div className="w-64 bg-[#958BE6] text-white min-h-screen p-6 flex flex-col">
      <h1 className="text-2xl font-bold mb-10">Litera</h1>

      <nav className="flex flex-col gap-3">
        {menus.map((m, i) => {
          const active = pathname === m.href;

          return (
            <Link
              key={i}
              href={m.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl ${
                active ? "bg-[#F8D4E0] text-black shadow" : "hover:bg-[#c9b1ff]"
              }`}
            >
              <Image
                src={m.icon}
                width={iconSize}
                height={iconSize}
                alt={m.name}
                className={m.rounded ? "rounded-full" : ""}
              />
              <span className="text-lg">{m.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto">
        <Link
          href="/api/auth/signout"
          className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-300"
        >
          <Image src="/icons/logout.png" width={iconSize} height={iconSize} alt="logout" />
          <span className="text-lg">Log Out</span>
        </Link>
      </div>
    </div>
  );
}
