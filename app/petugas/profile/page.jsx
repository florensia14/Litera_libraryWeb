import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import SidebarAdmin from "@/components/SidebarPetugas";

export default async function ProfileAdmin() {
  const session = await getServerSession(authOptions);
  const user = session?.user;

  return (
    <div className="flex bg-[#FFFFD7] min-h-screen">
      <SidebarAdmin />

      <div className="flex-1 p-10">
 

        <div className="max-w-3xl mx-auto mt-14">
          <div className="bg-white border border-gray-300 shadow-lg rounded-2xl p-10">

            <h1 className="text-3xl font-bold text-center mb-10 text-[#3c3c3c]">
              Profil Admin
            </h1>

            <div className="flex flex-col items-center mb-8">
              <img
                src="/icons/admin.png"
                className="w-28 h-28 rounded-full shadow-md border-2 border-gray-200"
              />

              <p className="mt-4 text-xl font-semibold text-gray-700">
                {user?.username}
              </p>

              <span className="px-4 py-1 mt-2 text-sm rounded-full bg-purple-200 text-purple-800 font-semibold">
                Admin
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-8">

              <div className="bg-[#f6f6f6] p-5 rounded-xl border shadow-sm">
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-semibold text-gray-800 text-lg mt-1">
                  {user?.email}
                </p>
              </div>

              <div className="bg-[#f6f6f6] p-5 rounded-xl border shadow-sm">
                <p className="text-sm text-gray-500">Role</p>
                <p className="font-semibold text-gray-800 text-lg mt-1 capitalize">
                  {user?.role}
                </p>
              </div>

            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
