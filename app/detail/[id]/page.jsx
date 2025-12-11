import { getBookById } from "@/lib/actions";
import DetailBook from "@/components/DetailBook";
import Sidebar from "@/components/Sidebar";

export default async function Page({ params }) {
    const {id} =  await params;

  if (!id || isNaN(id)) {
    return <div className="p-10 text-red-600">ID buku tidak valid</div>;
  }

  const book = await getBookById(id);

  if (!book) {
    return <div className="p-10 text-red-600">Buku tidak ditemukan</div>;
  }

  return (
    <div className="flex min-h-screen">

      {/* ✅ SIDEBAR */}
      <Sidebar />

      {/* ✅ DETAIL CONTENT */}
      <div className="flex-1">
        <DetailBook book={book} />
      </div>

    </div>
  );
}
