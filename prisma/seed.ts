import "dotenv/config";
import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Default admin user
  await prisma.user.upsert({
    where: { email: "gaungalif.ai@gmail.com" },
    update: { role: "ADMIN" },
    create: {
      email: "gaungalif.ai@gmail.com",
      name: "Admin",
      role: "ADMIN",
    },
  });

  // Pre-Assessment Questions (skala FOMO)
  const preQuestions = [
    "Saya merasa khawatir ketika melihat orang lain mendapat keuntungan besar dari investasi crypto.",
    "Saya cenderung membeli aset crypto karena banyak teman yang melakukannya.",
    "Saya pernah berinvestasi crypto tanpa memahami cara kerjanya.",
    "Saya merasa tertinggal jika tidak ikut tren investasi crypto terbaru.",
    "Saya sulit menahan diri untuk tidak membeli crypto saat harganya sedang naik drastis.",
  ];

  // Post-Assessment Questions (Likert FOMO Scale)
  const postQuestions = [
    "Setelah bermain game ini, saya lebih memahami risiko investasi cryptocurrency.",
    "Saya menyadari bahwa keputusan investasi berdasarkan FOMO sangat berbahaya.",
    "Saya sekarang lebih berhati-hati sebelum mengikuti tren investasi crypto.",
    "Game ini membantu saya memahami konsep dasar literasi keuangan digital.",
    "Saya merasa lebih percaya diri untuk mengevaluasi risiko crypto setelah bermain.",
    "Saya akan lebih kritis terhadap klaim keuntungan besar dari investasi crypto.",
    "Saya memahami pentingnya analisis mendalam sebelum berinvestasi.",
    "Game ini mengubah cara pandang saya tentang FOMO dalam investasi crypto.",
  ];

  await prisma.assessmentQuestion.createMany({
    data: [
      ...preQuestions.map((content, i) => ({
        type: "PRE" as const,
        content,
        orderIndex: i + 1,
      })),
      ...postQuestions.map((content, i) => ({
        type: "POST" as const,
        content,
        orderIndex: i + 1,
      })),
    ],
    skipDuplicates: true,
  });

  // Hapus soal lama, isi ulang dengan format yang benar (array, bukan JSON string)
  await prisma.question.deleteMany({});

  await prisma.question.createMany({
    data: [
      // ── QUIZ 1: Basic Crypto ──────────────────────────────────────────────
      {
        level: "QUIZ_1", orderIndex: 1,
        content: "Apa itu Bitcoin?",
        options: ["Mata uang digital terdesentralisasi", "Saham perusahaan teknologi", "Obligasi pemerintah digital", "Reksa dana berbasis blockchain"],
        correctAnswer: "Mata uang digital terdesentralisasi",
        explanation: "Bitcoin adalah mata uang digital yang tidak dikontrol oleh pemerintah atau bank manapun.",
      },
      {
        level: "QUIZ_1", orderIndex: 2,
        content: "Apa itu blockchain?",
        options: ["Buku besar digital yang terdesentralisasi", "Sistem perbankan tradisional", "Platform media sosial berbayar", "Aplikasi dompet digital"],
        correctAnswer: "Buku besar digital yang terdesentralisasi",
        explanation: "Blockchain adalah teknologi penyimpanan data yang terdistribusi dan tidak dapat diubah.",
      },
      {
        level: "QUIZ_1", orderIndex: 3,
        content: "FOMO dalam investasi berarti...",
        options: ["Fear Of Missing Out — rasa takut ketinggalan peluang", "First Order Market Operation", "Financial Opportunity Management Online", "Foreign Market Option"],
        correctAnswer: "Fear Of Missing Out — rasa takut ketinggalan peluang",
        explanation: "FOMO adalah kondisi psikologis yang mendorong keputusan investasi tidak rasional.",
      },
      {
        level: "QUIZ_1", orderIndex: 4,
        content: "Siapa yang menciptakan Bitcoin?",
        options: ["Satoshi Nakamoto", "Elon Musk", "Vitalik Buterin", "Mark Zuckerberg"],
        correctAnswer: "Satoshi Nakamoto",
        explanation: "Bitcoin dibuat oleh seseorang (atau kelompok) dengan nama samaran Satoshi Nakamoto pada 2009.",
      },
      {
        level: "QUIZ_1", orderIndex: 5,
        content: "Apa yang dimaksud dengan 'mining' dalam crypto?",
        options: ["Proses validasi transaksi dan mendapatkan reward", "Membeli crypto di bursa", "Menyimpan crypto di dompet", "Menukar crypto ke rupiah"],
        correctAnswer: "Proses validasi transaksi dan mendapatkan reward",
        explanation: "Mining adalah proses komputasi untuk memvalidasi transaksi dan mendapatkan koin baru sebagai hadiah.",
      },
      // ── QUIZ 2: Literasi Keuangan Digital ────────────────────────────────
      {
        level: "QUIZ_2", orderIndex: 1,
        content: "Apa risiko utama investasi cryptocurrency?",
        options: ["Volatilitas harga yang sangat tinggi", "Bunga yang terlalu besar", "Pajak yang rumit", "Sulitnya membuka rekening"],
        correctAnswer: "Volatilitas harga yang sangat tinggi",
        explanation: "Crypto bisa naik atau turun puluhan persen dalam satu hari, jauh lebih volatil dari aset tradisional.",
      },
      {
        level: "QUIZ_2", orderIndex: 2,
        content: "Apa itu DeFi (Decentralized Finance)?",
        options: ["Layanan keuangan berbasis blockchain tanpa perantara", "Bank digital milik pemerintah", "Aplikasi belanja online berbasis crypto", "Dana investasi reksa dana digital"],
        correctAnswer: "Layanan keuangan berbasis blockchain tanpa perantara",
        explanation: "DeFi memungkinkan transaksi keuangan seperti pinjaman dan perdagangan tanpa bank atau broker.",
      },
      {
        level: "QUIZ_2", orderIndex: 3,
        content: "Apa yang sebaiknya dilakukan sebelum berinvestasi crypto?",
        options: ["Riset mendalam tentang proyek dan teknologinya", "Langsung beli saat harga naik", "Ikuti saran teman di media sosial", "Investasikan semua tabungan sekaligus"],
        correctAnswer: "Riset mendalam tentang proyek dan teknologinya",
        explanation: "DYOR (Do Your Own Research) adalah prinsip dasar sebelum berinvestasi di aset apapun.",
      },
      {
        level: "QUIZ_2", orderIndex: 4,
        content: "Apa itu 'diversifikasi portofolio' dalam investasi?",
        options: ["Menyebarkan investasi ke berbagai aset untuk mengurangi risiko", "Membeli satu aset dalam jumlah besar", "Menjual semua aset saat harga turun", "Hanya berinvestasi di crypto terbesar"],
        correctAnswer: "Menyebarkan investasi ke berbagai aset untuk mengurangi risiko",
        explanation: "Diversifikasi mengurangi dampak kerugian jika satu aset mengalami penurunan drastis.",
      },
      {
        level: "QUIZ_2", orderIndex: 5,
        content: "Apa yang dimaksud dengan 'cut loss' dalam investasi?",
        options: ["Menjual aset yang merugi untuk mencegah kerugian lebih besar", "Membeli lebih banyak saat harga turun", "Menahan aset sampai harga kembali naik", "Menukar aset ke mata uang lain"],
        correctAnswer: "Menjual aset yang merugi untuk mencegah kerugian lebih besar",
        explanation: "Cut loss adalah strategi disiplin untuk membatasi kerugian sebelum semakin membesar.",
      },
      // ── QUIZ 3: Simulasi FOMO ─────────────────────────────────────────────
      {
        level: "QUIZ_3", orderIndex: 1,
        content: "Sebuah coin tiba-tiba naik 500% dalam 24 jam karena viral di TikTok. Apa yang sebaiknya kamu lakukan?",
        options: ["Analisis fundamental coin tersebut sebelum memutuskan", "Langsung beli sebanyak mungkin sebelum terlambat", "Pinjam uang untuk beli karena kesempatan langka", "Ikuti semua teman yang sudah beli"],
        correctAnswer: "Analisis fundamental coin tersebut sebelum memutuskan",
        explanation: "Kenaikan drastis yang dipicu viral sering berujung pada pump & dump. Analisis dulu sebelum bertindak.",
      },
      {
        level: "QUIZ_3", orderIndex: 2,
        content: "Influencer terkenal mempromosikan sebuah token dengan janji untung 10x dalam seminggu. Ini adalah...",
        options: ["Tanda potensi scam atau pump & dump", "Peluang investasi terbaik tahun ini", "Rekomendasi dari ahli keuangan terpercaya", "Bukti token tersebut memiliki teknologi bagus"],
        correctAnswer: "Tanda potensi scam atau pump & dump",
        explanation: "Janji keuntungan tidak realistis dari influencer sering kali adalah skema manipulasi harga.",
      },
      {
        level: "QUIZ_3", orderIndex: 3,
        content: "Apa dampak psikologis FOMO terhadap keputusan investasi?",
        options: ["Mendorong keputusan impulsif tanpa analisis yang matang", "Membantu investor menemukan peluang terbaik", "Meningkatkan kemampuan analisis pasar", "Tidak berpengaruh pada keputusan keuangan"],
        correctAnswer: "Mendorong keputusan impulsif tanpa analisis yang matang",
        explanation: "FOMO membuat investor bertindak berdasarkan emosi, bukan data, sehingga meningkatkan risiko kerugian.",
      },
      {
        level: "QUIZ_3", orderIndex: 4,
        content: "Kamu melihat orang-orang di grup Telegram ramai membicarakan sebuah coin. Langkah terbaik adalah...",
        options: ["Verifikasi informasi dari sumber resmi dan terpercaya", "Segera beli agar tidak ketinggalan momentum", "Ajak teman-teman ikut beli bersama", "Percaya karena banyak orang tidak mungkin salah"],
        correctAnswer: "Verifikasi informasi dari sumber resmi dan terpercaya",
        explanation: "Grup Telegram sering digunakan untuk manipulasi harga. Selalu verifikasi dari whitepaper atau sumber resmi.",
      },
      {
        level: "QUIZ_3", orderIndex: 5,
        content: "Apa strategi paling aman untuk berinvestasi crypto jangka panjang?",
        options: ["Dollar Cost Averaging — investasi rutin dengan jumlah tetap", "All-in saat harga sedang murah", "Ikuti prediksi YouTuber crypto terpopuler", "Beli saat ada berita viral"],
        correctAnswer: "Dollar Cost Averaging — investasi rutin dengan jumlah tetap",
        explanation: "DCA mengurangi dampak volatilitas dengan membeli secara rutin, tidak tergantung pada timing pasar.",
      },
      // ── DAILY CHALLENGE ───────────────────────────────────────────────────
      {
        level: "DAILY", orderIndex: 1,
        content: "Hari ini: Ethereum saat ini sedang menggunakan mekanisme konsensus apa?",
        options: ["Proof of Stake (PoS)", "Proof of Work (PoW)", "Delegated Proof of Stake", "Proof of Authority"],
        correctAnswer: "Proof of Stake (PoS)",
        explanation: "Ethereum beralih dari PoW ke PoS melalui 'The Merge' pada September 2022, mengurangi energi hingga 99.9%.",
      },
    ],
  });

  console.log("Seed selesai ✓");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
