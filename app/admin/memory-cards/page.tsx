import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

async function createPair(formData: FormData) {
  "use server";
  const term = formData.get("term") as string;
  const definition = formData.get("definition") as string;
  const pairId = `pair_${Date.now()}`;

  await prisma.memoryCard.createMany({
    data: [
      { pairId, content: term },
      { pairId, content: definition },
    ],
  });

  revalidatePath("/admin/memory-cards");
}

async function deletePair(formData: FormData) {
  "use server";
  const pairId = formData.get("pairId") as string;
  await prisma.memoryCard.deleteMany({ where: { pairId } });
  revalidatePath("/admin/memory-cards");
}

export default async function AdminMemoryCardsPage() {
  const cards = await prisma.memoryCard.findMany({ orderBy: { createdAt: "desc" } });

  const pairs = cards.reduce((acc, card) => {
    if (!acc[card.pairId]) acc[card.pairId] = [];
    acc[card.pairId].push(card);
    return acc;
  }, {} as Record<string, typeof cards>);

  const pairCount = Object.keys(pairs).length;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Memory Cards</h1>
        <span className="text-slate-400 text-sm">{pairCount} pasang kartu</span>
      </div>

      <form
        action={createPair}
        className="rounded-xl border border-slate-700 bg-slate-900 p-6 space-y-4"
      >
        <h2 className="font-semibold text-lg">Tambah Pasangan Kartu</h2>
        <p className="text-slate-400 text-sm">Setiap pasangan terdiri dari 2 kartu yang harus dicocokkan pemain.</p>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-slate-400 mb-1">Kartu A (istilah / nama)</label>
            <input
              type="text"
              name="term"
              required
              placeholder="contoh: Bitcoin"
              className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-1">Kartu B (definisi / pasangan)</label>
            <input
              type="text"
              name="definition"
              required
              placeholder="contoh: Mata uang kripto pertama di dunia"
              className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-6 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold rounded-lg transition-colors"
        >
          Tambah Pasangan
        </button>
      </form>

      <div className="space-y-3">
        {pairCount === 0 ? (
          <p className="text-slate-600 text-sm">Belum ada kartu. Tambahkan pasangan kartu di atas.</p>
        ) : (
          Object.entries(pairs).map(([pairId, pairCards], idx) => (
            <div
              key={pairId}
              className="rounded-lg border border-slate-800 bg-slate-900 p-4 flex items-center gap-4"
            >
              <span className="text-slate-600 text-sm w-6 shrink-0">{idx + 1}.</span>
              <div className="flex-1 flex items-center gap-3">
                {pairCards.map((card) => (
                  <span
                    key={card.id}
                    className="flex-1 px-3 py-2 rounded-lg bg-slate-800 text-sm text-white text-center"
                  >
                    {card.content}
                  </span>
                ))}
                <span className="text-slate-600 text-lg">↔</span>
              </div>
              <form action={deletePair}>
                <input type="hidden" name="pairId" value={pairId} />
                <button type="submit" className="text-red-500 hover:text-red-400 text-xs">
                  Hapus
                </button>
              </form>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
