import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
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

  // Sample Quiz Level 1 Questions
  await prisma.question.createMany({
    data: [
      {
        level: "QUIZ_1",
        content: "Apa itu Bitcoin?",
        options: JSON.stringify([
          "Mata uang digital terdesentralisasi",
          "Saham perusahaan teknologi",
          "Obligasi pemerintah digital",
          "Reksa dana berbasis blockchain",
        ]),
        correctAnswer: "Mata uang digital terdesentralisasi",
        explanation:
          "Bitcoin adalah mata uang digital yang tidak dikontrol oleh pemerintah atau bank manapun.",
        orderIndex: 1,
      },
      {
        level: "QUIZ_1",
        content: "Apa itu blockchain?",
        options: JSON.stringify([
          "Buku besar digital yang terdesentralisasi",
          "Sistem perbankan tradisional",
          "Platform media sosial berbayar",
          "Aplikasi dompet digital",
        ]),
        correctAnswer: "Buku besar digital yang terdesentralisasi",
        explanation:
          "Blockchain adalah teknologi penyimpanan data yang terdistribusi dan tidak dapat diubah.",
        orderIndex: 2,
      },
      {
        level: "QUIZ_1",
        content: "FOMO dalam investasi berarti...",
        options: JSON.stringify([
          "Fear Of Missing Out — rasa takut ketinggalan peluang",
          "First Order Market Operation",
          "Financial Opportunity Management Online",
          "Foreign Market Option",
        ]),
        correctAnswer: "Fear Of Missing Out — rasa takut ketinggalan peluang",
        explanation:
          "FOMO adalah kondisi psikologis yang dapat mendorong keputusan investasi yang tidak rasional.",
        orderIndex: 3,
      },
    ],
    skipDuplicates: true,
  });

  console.log("Seed selesai ✓");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
