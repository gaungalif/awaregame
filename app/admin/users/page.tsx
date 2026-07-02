import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

const PROTECTED_ADMIN_EMAIL = "gaungalif.ai@gmail.com";

async function deleteUser(formData: FormData) {
  "use server";
  const id = formData.get("id") as string;
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user || user.email === PROTECTED_ADMIN_EMAIL) return;
  await prisma.user.delete({ where: { id } });
  revalidatePath("/admin/users");
}

export default async function AdminUsersPage() {
  const [users, admins] = await Promise.all([
    prisma.user.findMany({
      where: { role: "USER" },
      include: {
        gameSessions: {
          select: { status: true, totalScore: true, startedAt: true },
          orderBy: { startedAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findMany({
      where: { role: "ADMIN" },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Admin</h2>
          <span className="text-slate-400 text-sm">{admins.length} admin</span>
        </div>
        <div className="rounded-xl border border-slate-800 divide-y divide-slate-800/50">
          {admins.map((a) => (
            <div key={a.id} className="px-4 py-3 flex items-center justify-between">
              <div>
                <p className="text-white font-medium">{a.name ?? "—"}</p>
                <p className="text-slate-500 text-xs">{a.email}</p>
              </div>
              {a.email === PROTECTED_ADMIN_EMAIL ? (
                <span className="text-slate-600 text-xs">Admin utama</span>
              ) : (
                <form action={deleteUser}>
                  <input type="hidden" name="id" value={a.id} />
                  <button type="submit" className="text-red-500 hover:text-red-400 text-xs">
                    Hapus
                  </button>
                </form>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Users</h1>
        <span className="text-slate-400 text-sm">{users.length} responden</span>
      </div>

      {users.length === 0 ? (
        <p className="text-slate-500 text-sm">Belum ada responden.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 text-left">
                <th className="px-4 py-3 font-medium">Nama</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium text-center">Sesi</th>
                <th className="px-4 py-3 font-medium text-center">Skor Tertinggi</th>
                <th className="px-4 py-3 font-medium">Status Terakhir</th>
                <th className="px-4 py-3 font-medium">Terdaftar</th>
                <th className="px-4 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => {
                const latestSession = u.gameSessions[0];
                const bestScore = Math.max(0, ...u.gameSessions.map((s) => s.totalScore));
                const STATUS_LABEL: Record<string, string> = {
                  IN_PROGRESS: "Sedang bermain",
                  COMPLETED: "Selesai",
                  ABANDONED: "Ditinggalkan",
                };
                return (
                  <tr
                    key={u.id}
                    className={`border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors ${
                      i % 2 === 0 ? "bg-slate-900" : "bg-slate-950"
                    }`}
                  >
                    <td className="px-4 py-3 text-white font-medium">{u.name ?? "—"}</td>
                    <td className="px-4 py-3 text-slate-400">{u.email}</td>
                    <td className="px-4 py-3 text-center text-slate-300">
                      {u.gameSessions.length}
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-amber-400">
                      {u.gameSessions.length > 0 ? `${bestScore} poin` : "—"}
                    </td>
                    <td className="px-4 py-3">
                      {latestSession ? (
                        <span
                          className={`text-xs px-2 py-1 rounded-full font-medium ${
                            latestSession.status === "COMPLETED"
                              ? "bg-green-900 text-green-300"
                              : latestSession.status === "IN_PROGRESS"
                              ? "bg-blue-900 text-blue-300"
                              : "bg-slate-800 text-slate-400"
                          }`}
                        >
                          {STATUS_LABEL[latestSession.status]}
                        </span>
                      ) : (
                        <span className="text-slate-600 text-xs">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-xs">
                      {new Date(u.createdAt).toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <form action={deleteUser}>
                        <input type="hidden" name="id" value={u.id} />
                        <button
                          type="submit"
                          className="text-red-500 hover:text-red-400 text-xs"
                        >
                          Hapus
                        </button>
                      </form>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
