"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Sidebar() {
  const pathname = usePathname();

  const menus = [
    { name: "Profile", href: "/profile", icon: "/icons/profile.png" },
    { name: "Beranda", href: "/homepage", icon: "/icons/home.png" },
    { name: "Suka", href: "/suka", icon: "/icons/heart.png" },
    { name: "Notifikasi", href: "/notifikasi", icon: "/icons/notif.png" },
  ];

  return (
    <div className="w-64 bg-[#958BE6] text-white min-h-screen p-6 flex flex-col">

      <h1 className="text-4xl font-bold mb-10">Litera</h1>

      <nav className="flex flex-col gap-3">
        {menus.map((m, i) => {
          const active = pathname === m.href;

          return (
            <Link
              href={m.href}
              key={i}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition 
                ${active ? "bg-[#F8D4E0] text-bold shadow" : "hover:bg-[#c9b1ff]"}
              `}
            >
              <Image src={m.icon} width={26} height={26} alt={m.name} />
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
          <Image src="/icons/logout.png" width={26} height={26} alt="logout" />
          <span className="text-lg">Log Out</span>
        </Link>
      </div>
    </div>
  );
}
