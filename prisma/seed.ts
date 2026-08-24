import "dotenv/config";
import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { level1Questions, level2Questions, level3Questions, dailyQuestion } from "../lib/question-bank";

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

  const assessmentQuestionSeeds = [
    ...preQuestions.map((content, i) => ({ type: "PRE" as const, content, orderIndex: i + 1 })),
    ...postQuestions.map((content, i) => ({ type: "POST" as const, content, orderIndex: i + 1 })),
  ];

  for (const { type, content, orderIndex } of assessmentQuestionSeeds) {
    await prisma.assessmentQuestion.upsert({
      where: { type_orderIndex: { type, orderIndex } },
      update: { content },
      create: { type, content, orderIndex },
    });
  }

  // Hapus soal lama, isi ulang dengan bank soal & guideline A.W.A.R.E terbaru
  // (GameAnswer & DailyChallenge lama dihapus dulu karena FK ke Question)
  await prisma.gameAnswer.deleteMany({});
  await prisma.dailyChallenge.deleteMany({});
  await prisma.question.deleteMany({});

  await prisma.question.createMany({
    data: [...level1Questions, ...level2Questions, ...level3Questions, dailyQuestion],
  });

  console.log(
    "Seed selesai ✓ —",
    level1Questions.length,
    "soal Level 1,",
    level2Questions.length,
    "soal Level 2,",
    level3Questions.length,
    "soal Level 3"
  );
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
