import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function GameLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <header className="border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <span className="font-bold text-amber-400">A.W.A.R.E</span>
        <span className="text-slate-400 text-sm">{session.user.name}</span>
      </header>
      <div className="max-w-2xl mx-auto px-4 py-8">{children}</div>
    </div>
  );
}
