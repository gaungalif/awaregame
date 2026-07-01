import { auth } from "@/auth";
import { LogoutButton } from "@/components/LogoutButton";
import { redirect } from "next/navigation";
import Link from "next/link";

const NAV = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/questions", label: "Soal Quiz" },
  { href: "/admin/assessment", label: "Soal Assessment" },
  { href: "/admin/memory-cards", label: "Memory Cards" },
  { href: "/admin/daily-challenge", label: "Daily Challenge" },
  { href: "/admin/results", label: "Hasil & Export" },
  { href: "/admin/users", label: "Users" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user || (session.user as { role?: string }).role !== "ADMIN") redirect("/");

  return (
    <div className="min-h-screen bg-slate-950 text-white flex">
      {/* Sidebar */}
      <aside className="w-56 border-r border-slate-800 flex flex-col p-4 gap-1 shrink-0">
        <p className="font-bold text-amber-400 px-3 py-2 mb-2">A.W.A.R.E Admin</p>
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          >
            {item.label}
          </Link>
        ))}
        <div className="mt-auto pt-4 border-t border-slate-800">
          <LogoutButton className="w-full px-3 py-2 rounded-lg text-sm text-slate-500 hover:bg-slate-800 hover:text-white transition-colors text-left" />
        </div>
      </aside>

      <main className="flex-1 p-8 overflow-y-auto">{children}</main>
    </div>
  );
}
