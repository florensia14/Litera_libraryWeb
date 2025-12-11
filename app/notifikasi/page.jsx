"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import { getNotifikasiByUser } from "@/lib/actions";

export default function NotifikasiPage() {
  const { data: session, status } = useSession();
  const [notif, setNotif] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ RESET STATE SAAT USER BERGANTI / LOGOUT
  useEffect(() => {
    setNotif([]);
  }, [session?.user?.id]);

  // ✅ LOAD NOTIFIKASI BERDASARKAN USER AKTIF
  useEffect(() => {
    if (status === "loading") return;

    // ✅ JIKA BELUM LOGIN → KOSONGKAN NOTIF
    if (!session?.user?.id) {
      setNotif([]);
      setLoading(false);
      return;
    }

    const load = async () => {
      setLoading(true);
      const data = await getNotifikasiByUser(session.user.id);
      setNotif(data);
      setLoading(false);
    };

    load();
  }, [session?.user?.id, status]);

  return (
    <div className="flex bg-[#FFFFD7] min-h-screen">
      <Sidebar activeMenu="notifikasi" />

      <div className="flex-1 p-10">
        <Topbar />

        <h2 className="text-xl font-bold mb-8 text-center underline">
          Notifikasi
        </h2>

        {loading && (
          <p className="text-center text-gray-500">Memuat notifikasi...</p>
        )}

        {!loading && notif.length === 0 && (
          <p className="text-center text-gray-500 italic">
            Belum ada notifikasi.
          </p>
        )}

        <div className="flex flex-col items-center gap-4">
          {notif.map((item) => (
            <div
              key={`${item.notif_id}-${item.created_at}`}
              className="w-[420px] bg-white rounded-xl shadow border p-4"
            >
              {/* ✅ JUDUL */}
              <p className="font-semibold text-center mb-1">
                Buku{" "}
                <span className="font-bold">{item.title || "-"}</span>{" "}
                {item.type === "disetujui" && (
                  <span className="text-green-600 font-bold">
                    &nbsp;(Disetujui)
                  </span>
                )}
                {item.type === "ditolak" && (
                  <span className="text-red-600 font-bold">
                    &nbsp;(Ditolak)
                  </span>
                )}
                {item.type === "diambil" && (
                  <span className="text-blue-600 font-bold">
                    &nbsp;(Diambil)
                  </span>
                )}
                {item.type === "dikembalikan" && (
                  <span className="text-gray-700 font-bold">
                    &nbsp;(Dikembalikan)
                  </span>
                )}
              </p>

              {/* ✅ PESAN */}
              <p className="text-sm text-gray-600 text-center mb-2 whitespace-pre-line">
                {item.message}
              </p>

              {/* ✅ TANGGAL */}
              <div className="flex justify-between text-xs text-gray-500">
                <span>
                  Mulai :{" "}
                  {item.tanggal_pinjam
                    ? new Date(item.tanggal_pinjam).toLocaleDateString("id-ID")
                    : "-"}
                </span>
                <span>
                  Berakhir :{" "}
                  {item.tanggal_kembali
                    ? new Date(item.tanggal_kembali).toLocaleDateString("id-ID")
                    : "-"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
