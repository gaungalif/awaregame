import Link from "next/link";

export default function DonePage() {
  return (
    <div className="text-center space-y-6 py-12">
      <div className="text-6xl">🎉</div>
      <h1 className="text-3xl font-bold text-white">Terima kasih!</h1>
      <p className="text-slate-400 leading-relaxed">
        Responmu telah tersimpan untuk keperluan penelitian. Semoga game ini
        membantumu lebih sadar tentang risiko FOMO dalam investasi crypto.
      </p>
      <Link
        href="/"
        className="inline-block px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold rounded-xl transition-colors"
      >
        Kembali ke Beranda
      </Link>
    </div>
  );
}
