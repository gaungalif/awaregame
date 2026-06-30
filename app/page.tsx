import Link from "next/link";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function LandingPage() {
  const session = await auth();
  if (session?.user) redirect("/game/dashboard");

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white">
      <section className="flex flex-col items-center justify-center min-h-screen px-4 text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="inline-block px-4 py-1 rounded-full bg-amber-500/20 text-amber-400 text-sm font-medium border border-amber-500/30">
            Edukasi Cryptocurrency & Bitcoin
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
            A.W.A.R.E
          </h1>

          <p className="text-slate-300 text-lg md:text-xl leading-relaxed">
            Seberapa baik kamu mengenali risiko FOMO dalam dunia cryptocurrency?
            Uji literasi keuangan digitalmu melalui game edukatif ini.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left mt-8">
            {[
              {
                label: "Quiz Berlevel",
                desc: "3 level quiz dari dasar sampai simulasi FOMO nyata",
              },
              {
                label: "Memory Game",
                desc: "Latih ingatan tentang konsep crypto penting",
              },
              {
                label: "Analisis FOMO",
                desc: "Dapatkan profil literasi & rekomendasi edukasi personalmu",
              },
            ].map((f) => (
              <div
                key={f.label}
                className="rounded-xl border border-slate-700 bg-slate-800/50 p-4"
              >
                <p className="font-semibold text-white">{f.label}</p>
                <p className="text-slate-400 text-sm mt-1">{f.desc}</p>
              </div>
            ))}
          </div>

          <Link
            href="/login"
            className="inline-block mt-8 px-8 py-4 bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold rounded-xl text-lg transition-colors"
          >
            Let&apos;s Play →
          </Link>
        </div>
      </section>
    </main>
  );
}
