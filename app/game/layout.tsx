import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/LogoutButton";

export default async function GameLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if ((session.user as { role?: string }).role === "ADMIN") redirect("/admin/dashboard");

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <header className="border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <span className="font-bold text-amber-400">A.W.A.R.E</span>
        <div className="flex items-center gap-4">
          <span className="text-slate-400 text-sm">{session.user.name}</span>
          <LogoutButton className="text-xs text-slate-500 hover:text-white border border-slate-700 hover:border-slate-500 px-3 py-1 rounded-lg transition-colors" />
        </div>
      </header>
      <div className="max-w-2xl mx-auto px-4 py-8">{children}</div>
    </div>
  );
}
