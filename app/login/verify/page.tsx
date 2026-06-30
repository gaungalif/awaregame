export default function VerifyPage() {
  return (
    <main className="min-h-screen bg-slate-900 flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-4">
        <div className="text-5xl">✉️</div>
        <h1 className="text-2xl font-bold text-white">Cek email kamu!</h1>
        <p className="text-slate-400">
          Kami sudah kirim link masuk. Klik link di email untuk melanjutkan.
        </p>
        <p className="text-slate-600 text-sm">
          Tidak menerima email? Cek folder spam atau coba lagi.
        </p>
      </div>
    </main>
  );
}
