import {
  getPengajuan,
  approvePeminjaman,
  rejectPeminjaman,
  markAsReturned,
} from "@/lib/actions";

import SidebarAdmin from "@/components/SidebarPetugas";
import Topbar from "@/components/Topbar";

export default async function PengajuanPage() {
  const pengajuan = await getPengajuan();

  return (
    <div className="flex bg-[#FFFFD7] min-h-screen">
      <SidebarAdmin />

      <div className="flex-1 p-10">
        <Topbar />

        <h1 className="text-center text-xl font-bold mb-8">
          Pengajuan Peminjaman
        </h1>

        <div className="bg-white border border-gray-300 rounded-xl shadow max-w-4xl mx-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#D3E6FF]">
              <tr>
                <th className="p-3 border">Peminjam</th>
                <th className="p-3 border">Judul Buku</th>
                <th className="p-3 border">Tanggal Pinjam</th>
                <th className="p-3 border">Pengembalian</th>
                <th className="p-3 border">Status</th>
                <th className="p-3 border">Aksi</th>
              </tr>
            </thead>

            <tbody>
              {pengajuan.map((p) => (
                <tr key={p.id} className="text-center border-t">
                  <td className="p-3 border">{p.peminjam}</td>
                  <td className="p-3 border">{p.buku}</td>

                  <td className="p-3 border">
                    {p.pinjam
                      ? new Date(p.pinjam).toLocaleDateString("id-ID")
                      : "-"}
                  </td>

                  <td className="p-3 border">
                    {p.kembali
                      ? new Date(p.kembali).toLocaleDateString("id-ID")
                      : "-"}
                  </td>

                  <td className="p-3 border font-semibold">
                    {p.status === "menunggu" && (
                      <span className="text-gray-400">Menunggu</span>
                    )}
                    {p.status === "Setuju" && (
                      <span className="text-green-600">Disetujui</span>
                    )}
                    {p.status === "Ditolak" && (
                      <span className="text-red-500">Ditolak</span>
                    )}
                    {p.status === "selesai" && (
                      <span className="text-gray-700">Selesai</span>
                    )}
                  </td>

                  <td className="p-3 border">
                    <div className="flex justify-center gap-2">
                      {/* MENUNGGU */}
                      {p.status === "menunggu" && (
                        <>
                          <form action={rejectPeminjaman}>
                            <input type="hidden" name="id" value={p.id} />
                            <button className="px-3 py-1 bg-red-500 text-white text-xs rounded">
                              Tolak
                            </button>
                          </form>

                          <form action={approvePeminjaman}>
                            <input type="hidden" name="id" value={p.id} />
                            <button className="px-3 py-1 bg-green-500 text-white text-xs rounded">
                              Setuju
                            </button>
                          </form>
                        </>
                      )}

                      {/* SUDAH DISETUJUI → MARK AS RETURNED */}
                      {p.status === "Setuju" && (
                        <form action={markAsReturned}>
                          <input type="hidden" name="id" value={p.id} />
                          <button className="px-3 py-1 bg-blue-500 text-white text-xs rounded">
                            Sudah Dikembalikan
                          </button>
                        </form>
                      )}

                      {/* SELESAI */}
                      {p.status === "selesai" && (
                        <span className="px-3 py-1 bg-gray-400 text-white text-xs rounded">
                          Selesai
                        </span>
                      )}

                      {/* DITOLAK */}
                      {p.status === "Ditolak" && (
                        <span className="px-3 py-1 bg-red-500 text-white text-xs rounded">
                          Ditolak
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
