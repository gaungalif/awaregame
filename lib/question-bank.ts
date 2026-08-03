import { maxPointsFor } from "@/lib/scoring";
import type { GameLevel } from "@/app/generated/prisma/client";

// ─── Question builders ────────────────────────────────────────────────────
// Bank soal sumber: "Guideline_Soal_Game_AWARE_Crypto.pdf",
// "Bank Soal Game A.W.A.R.E Level 1 dan 2 PDF.pdf", "... Level 3 PDF.pdf"

function mcq(
  level: GameLevel,
  orderIndex: number,
  content: string,
  options: [string, string, string, string],
  correctAnswer: string,
  explanation: string
) {
  return {
    level,
    subGameType: "MCQ" as const,
    orderIndex,
    content,
    options,
    correctAnswer,
    explanation,
    maxPoints: maxPointsFor(level, "MCQ"),
  };
}

function trueFalse(
  level: GameLevel,
  orderIndex: number,
  content: string,
  correctAnswer: "BENAR" | "SALAH",
  explanation: string
) {
  return {
    level,
    subGameType: "TRUE_FALSE" as const,
    orderIndex,
    content,
    options: ["BENAR", "SALAH"],
    correctAnswer,
    explanation,
    maxPoints: maxPointsFor(level, "TRUE_FALSE"),
  };
}

function mitosFakta(
  level: GameLevel,
  orderIndex: number,
  content: string,
  correctAnswer: "FAKTA" | "MITOS",
  explanation: string
) {
  return {
    level,
    subGameType: "MITOS_FAKTA" as const,
    orderIndex,
    content,
    options: ["FAKTA", "MITOS"],
    correctAnswer,
    explanation,
    maxPoints: maxPointsFor(level, "MITOS_FAKTA"),
  };
}

function decision(
  level: GameLevel,
  orderIndex: number,
  content: string,
  choices: { text: string; isBest: boolean; feedback: string }[]
) {
  const maxPoints = maxPointsFor(level, "DECISION_SCENARIO");
  return {
    level,
    subGameType: "DECISION_SCENARIO" as const,
    orderIndex,
    content,
    options: choices.map((c) => ({
      text: c.text,
      score: c.isBest ? maxPoints : 0,
      feedback: c.feedback,
    })),
    correctAnswer: null,
    explanation: null,
    maxPoints,
  };
}

function dragMatch(
  level: GameLevel,
  orderIndex: number,
  content: string,
  pairs: { term: string; definition: string }[]
) {
  return {
    level,
    subGameType: "DRAG_MATCH" as const,
    orderIndex,
    content,
    options: pairs,
    correctAnswer: null,
    explanation: null,
    maxPoints: maxPointsFor(level, "DRAG_MATCH"),
  };
}

// ─── LEVEL 1: Pengetahuan Dasar & Sejarah Cryptocurrency ──────────────────

export const level1Questions = [
  mcq(
    "QUIZ_1",
    1,
    'Pada Oktober 2008, sebuah dokumen ilmiah bertajuk "Bitcoin: A Peer-to-Peer Electronic Cash System" dipublikasikan oleh sosok anonim bernama Satoshi Nakamoto. Latar belakang utama yang memicu lahirnya inovasi teknologi ini adalah:',
    [
      "Keinginan menciptakan mata uang tunggal untuk seluruh negara di kawasan Uni Eropa.",
      "Krisis keuangan global tahun 2008 akibat kegagalan sistemik perbankan terpusat dan inflasi mata uang fiat.",
      "Maraknya kasus kejahatan pencurian identitas dan pemalsuan kartu kredit fisik secara global.",
      "Keputusan lembaga riset pemerintah untuk menggantikan seluruh sistem kasir toko fisik dengan transaksi digital.",
    ],
    "Krisis keuangan global tahun 2008 akibat kegagalan sistemik perbankan terpusat dan inflasi mata uang fiat.",
    "Tepat Sekali! Bitcoin diciptakan sebagai respons langsung terhadap krisis finansial global 2008 untuk menyediakan sistem pembayaran elektronik terdesentralisasi tanpa ketergantungan pada perantara sentral (centralized intermediaries)."
  ),
  mcq(
    "QUIZ_1",
    2,
    "Perbedaan teknis mendasar antara mekanisme konsensus Proof of Work (PoW) dan Proof of Stake (PoS) dalam proses validasi blok di rantai blok (blockchain) adalah:",
    [
      "PoW menggunakan daya komputasi tinggi oleh penambang (miners), sedangkan PoS menggunakan sistem penguncian aset (staking) oleh validator.",
      "PoW hanya membutuhkan koneksi internet lambat, sedangkan PoS memerlukan server komputer supercepat.",
      "PoW dikelola penuh oleh bank sentral, sedangkan PoS dikelola secara penuh oleh entitas anonim.",
      "PoW tidak memicu konsumsi energi listrik, sedangkan PoS membutuhkan energi listrik dalam jumlah masif.",
    ],
    "PoW menggunakan daya komputasi tinggi oleh penambang (miners), sedangkan PoS menggunakan sistem penguncian aset (staking) oleh validator.",
    "Tepat Sekali! PoW mengandalkan kompetisi komputasi penambang untuk memecahkan teka-teki matematika, sementara PoS menggantikannya dengan mekanisme staking yang jauh lebih efisien dalam penggunaan energi."
  ),
  trueFalse(
    "QUIZ_1",
    3,
    "Suatu data transaksi aset kripto yang telah diverifikasi oleh nodes dan secara resmi dimasukkan ke dalam blok blockchain yang terkonfirmasi, masih dapat diedit atau dihapus kembali oleh pengirim kapan saja jika terjadi kesalahan penulisan.",
    "SALAH",
    "Salah/False! Salah satu sifat utama teknologi blockchain adalah immutable (kekal/tidak dapat diubah). Data yang telah masuk ke dalam blok terkonfirmasi sangat sulit atau hampir mustahil untuk diubah atau dihapus."
  ),
  trueFalse(
    "QUIZ_1",
    4,
    "Membagikan Public Key (alamat dompet/wallet address) kepada pihak lain bersifat aman karena fungsinya mirip seperti nomor rekening bank, sedangkan membagikan Private Key sama artinya dengan memberikan kepemilikan penuh atas seluruh aset di dalam dompet tersebut.",
    "BENAR",
    "Benar/True! Public Key aman disebarkan untuk menerima transfer dana, tetapi Private Key atau Seed Phrase bersifat rahasia mutlak yang memegang kontrol akses utama atas aset Anda."
  ),
  decision(
    "QUIZ_1",
    5,
    'Seorang pengguna baru menyadari bahwa ia lupa mencatat 12 kata Seed Phrase dari dompet kripto terdesentralisasinya (non-custodial wallet). Komputer tempat ia memasang aplikasi tersebut tiba-tiba rusak total. Pengguna tersebut berencana mencari tombol "Lupa Kata Sandi" atau menghubungi Customer Support resmi jaringan blockchain untuk meminta reset password. Apa keputusan yang paling tepat sesuai realita teknis blockchain?',
    [
      {
        text: "Menghubungi Customer Service jaringan blockchain melalui email untuk meminta bantuan reset kata sandi.",
        isBest: false,
        feedback: "Salah! Jaringan blockchain terdesentralisasi tidak memiliki kantor atau tim CS sentral yang memegang database kata sandi pengguna.",
      },
      {
        text: "Memahami bahwa dana telah hilang secara permanen karena sifat desentralisasi blockchain tidak memiliki layanan reset key, lalu menjadikan ini pelajaran untuk menyimpan Seed Phrase secara aman di masa depan.",
        isBest: true,
        feedback: "Tepat Sekali! Dalam arsitektur non-custodial, Anda bertanggung jawab penuh atas kunci Anda sendiri. Kehilangan Private Key/Seed Phrase berarti kehilangan akses permanen.",
      },
      {
        text: "Membayar jasa retas (hacker) di forum online yang berjanji bisa membobol jaringan blockchain untuk mengembalikan aset.",
        isBest: false,
        feedback: "Salah! Ini merupakan jebakan penipuan lanjutan. Karakteristik kriptografi blockchain tidak dapat dibobol hanya dengan klaim peretas biasa.",
      },
    ]
  ),
  decision(
    "QUIZ_1",
    6,
    "Anda baru saja membuat wallet kripto baru dan mendapatkan 12 kata rahasia (Seed Phrase). Anda harus memilih metode penyimpanan Seed Phrase terbaik untuk menghindari risiko kehilangan atau peretasan. Tindakan manakah yang paling bijak?",
    [
      {
        text: "Mengambil foto screenshot Seed Phrase tersebut dan menyimpannya di folder galeri ponsel yang terhubung ke cloud storage.",
        isBest: false,
        feedback: "Salah! Menyimpan Seed Phrase secara digital di perangkat terhubung internet sangat rentan terhadap serangan malware atau peretasan akun cloud.",
      },
      {
        text: "Menuliskan 12 kata tersebut secara fisik pada lembaran kertas/plat logam khusus (offline), lalu menyimpannya di tempat tersembunyi yang aman dari air dan api.",
        isBest: true,
        feedback: "Tepat Sekali! Penyimpanan secara fisik (offline) terisolasi sepenuhnya dari ancaman peretasan siber dan merupakan standar keamanan terbaik.",
      },
      {
        text: "Mengirimkan 12 kata tersebut ke obrolan pesan pribadi (chat room) teman dekat agar ada salinan cadangan online.",
        isBest: false,
        feedback: "Salah! Membagikan Seed Phrase melalui saluran obrolan digital mengeposisikan data rahasia Anda pada risiko penyadapan dan peretasan pihak ketiga.",
      },
    ]
  ),
  dragMatch(
    "QUIZ_1",
    7,
    "Pasangkan istilah teknis blockchain dasar berikut dengan deskripsi dan peranannya yang tepat!",
    [
      { term: "Distributed Ledger Technology (DLT)", definition: "Buku kas digital terdistribusi yang mencatat seluruh riwayat transaksi secara teratur di banyak komputer (nodes)." },
      { term: "Satoshi Nakamoto", definition: "Nama samaran anonim dari individu atau kelompok yang menerbitkan whitepaper Bitcoin pada tahun 2008." },
      { term: "Miners (Penambang)", definition: "Pengelola node pada jaringan PoW yang bersaing memecahkan teka-teki komputasi untuk memvalidasi transaksi." },
      { term: "Desentralisasi", definition: "Struktur jaringan yang tidak bergantung pada satu entitas atau perantara sentral, melainkan dikelola bersama oleh banyak pihak independen." },
    ]
  ),
  dragMatch(
    "QUIZ_1",
    8,
    "Pasangkan istilah kriptografi dan akses dompet berikut dengan fungsinya yang tepat!",
    [
      { term: "Public Key", definition: "Alamat unik bersifat terbuka (wallet address) yang digunakan sebagai tujuan penerimaan transfer aset digital." },
      { term: "Private Key", definition: "String kunci rahasia unik yang memberi wewenang penuh untuk menandatangani transaksi dan mengontrol aset." },
      { term: "Seed Phrase / Recovery Phrase", definition: "Urutan 12 hingga 24 kata acak yang berfungsi sebagai pemulihan cadangan utama seluruh isi dompet digital." },
      { term: "Proof of Stake (PoS)", definition: "Algoritma konsensus yang memvalidasi transaksi berdasarkan jumlah aset yang dikunci (staking) oleh validator." },
    ]
  ),
  mitosFakta(
    "QUIZ_1",
    9,
    '"Jaringan blockchain seperti Bitcoin menyimpan seluruh data transaksi publiknya di dalam satu server pusat raksasa milik perusahaan terpercaya agar data mudah diperbaiki jika terjadi kendala teknis."',
    "MITOS",
    "Mitos! Blockchain beroperasi secara terdesentralisasi. Data transaksi disebarkan dan disimpan secara bersamaan oleh ribuan komputer (nodes) independen di seluruh dunia, sehingga tidak bergantung pada satu server pusat."
  ),
  mitosFakta(
    "QUIZ_1",
    10,
    '"Satoshi Nakamoto merancang Bitcoin dengan mekanisme pasokan terbatas agar berfungsi sebagai sistem pembayaran elektronik peer-to-peer terdesentralisasi tanpa perlu memercayai perantara pihak ketiga."',
    "FAKTA",
    "Fakta! Tujuan utama penciptaan Bitcoin sesuai whitepaper 2008 adalah memungkinkan dua pihak bertransaksi secara langsung (peer-to-peer) tanpa memerlukan lembaga keuangan pihak ketiga."
  ),
];

// ─── LEVEL 2: What's Inside Crypto (Bluechip, Bitcoin, Altcoins & Tokenomics)

export const level2Questions = [
  mcq(
    "QUIZ_2",
    1,
    "Di dalam taksonomi aset digital, perbedaan teknis mendasar antara Koin (Coin) dan Token adalah:",
    [
      "Koin dikembangkan oleh pemerintah, sedangkan Token dikembangkan oleh komunitas anonim.",
      "Koin adalah aset native yang memiliki rantai blok (blockchain) independen sendiri, sedangkan Token diterbitkan di atas rantai blok yang sudah ada menggunakan smart contract.",
      "Koin tidak bisa ditransaksikan di bursa, sedangkan Token dapat diperjualbelikan secara bebas.",
      "Koin selalu memiliki harga yang stabil $1 USD, sedangkan Token nilainya selalu berubah-ubah.",
    ],
    "Koin adalah aset native yang memiliki rantai blok (blockchain) independen sendiri, sedangkan Token diterbitkan di atas rantai blok yang sudah ada menggunakan smart contract.",
    "Tepat Sekali! Koin (seperti BTC dan ETH) berjalan di atas rantai blok independen milik sendiri. Sedangkan Token (seperti token standar ERC-20) diterbitkan memanfaatkan infrastruktur smart contract rantai blok yang sudah ada."
  ),
  mcq(
    "QUIZ_2",
    2,
    "Peristiwa Bitcoin Halving yang terjadi secara terprogram setiap 210.000 blok (sekitar 4 tahun sekali) bertujuan untuk:",
    [
      "Mengurangi jumlah pengguna jaringan Bitcoin sebesar 50%.",
      "Memotong imbalan koin baru (block reward) kepada penambang sebesar 50% guna mengendalikan laju inflasi pasokan.",
      "Menghapus 50% akun dompet pasif dari buku kas blockchain.",
      "Menurunkan biaya transaksi (Gas Fees) sebesar 50% secara konstan.",
    ],
    "Memotong imbalan koin baru (block reward) kepada penambang sebesar 50% guna mengendalikan laju inflasi pasokan.",
    "Tepat Sekali! Bitcoin Halving memotong imbalan penambangan sebesar 50% secara berkala untuk menjaga kelangkaan matematis koin baru hingga mencapai batas maksimum 21 juta BTC."
  ),
  trueFalse(
    "QUIZ_2",
    3,
    'Ethereum dipelopori oleh Vitalik Buterin sebagai "Komputer Dunia" karena memperkenalkan teknologi Smart Contract—program komputer otomatis yang mengeksekusi perjanjian secara mandiri tanpa perantara saat syarat terpenuhi.',
    "BENAR",
    "Benar/True! Ethereum mengekspansi kegunaan blockchain melampaui transaksi transfer uang dengan memungkinkan pembuatan dApps dan Smart Contract otomatis."
  ),
  trueFalse(
    "QUIZ_2",
    4,
    "Gas Fees adalah biaya tambahan yang ditarik oleh aplikasi e-wallet konvensional sebagai pajak pemerintah ketika pengguna melakukan penarikan uang tunai ke rekening bank.",
    "SALAH",
    "Salah/False! Gas Fees dalam ekosistem blockchain adalah biaya bahan bakar transaksi yang dibayarkan kepada pengelola node/validator untuk memproses dan memasukkan data transaksi ke dalam mempool rantai blok."
  ),
  decision(
    "QUIZ_2",
    5,
    "Pasar kripto sedang mengalami penurunan harga ekstrem (crash/bear market). Anda ingin mengamankan nilai modal investasi Anda dari fluktuasi harga tanpa harus menarik dana menjadi uang tunai di rekening bank lokal. Langkah manakah yang paling tepat berdasarkan fungsi kategori aset Web3?",
    [
      {
        text: "Menukarkan seluruh portofolio ke aset Altcoin kategori Meme Token baru yang sedang viral.",
        isBest: false,
        feedback: "Salah! Meme Token baru memiliki risiko volatilitas dan kapitalisasi kecil yang sangat rentan mengalami penurunan harga lebih dalam.",
      },
      {
        text: "Mengonversi sementara portofolio ke dalam aset Stablecoin (seperti USDT atau USDC) yang memiliki patokan nilai 1:1 terhadap Dolar AS.",
        isBest: true,
        feedback: "Tepat Sekali! Stablecoin dirancang khusus untuk mematok nilai stabil terhadap mata uang fiat, sehingga berfungsi efektif sebagai tempat berlindung dari volatilitas.",
      },
      {
        text: "Membiarkan aset tetap berada pada Altcoin berkapitalisasi sangat kecil (Micro-cap) tanpa melakukan analisis risiko.",
        isBest: false,
        feedback: "Kurang Tepat! Membiarkan modal pada aset berisiko tinggi saat pasar crash dapat menyebabkan kerugian permanen yang masif.",
      },
    ]
  ),
  decision(
    "QUIZ_2",
    6,
    "Anda tertarik membeli sebuah token proyek Web3 baru. Saat memeriksa data Tokenomics di CoinMarketCap/CoinGecko, Anda menemukan data berikut: Circulating Supply baru 5% dari total aset, sedangkan 95% token sisanya akan dicetak (unlocked) secara masif dalam beberapa bulan ke depan tanpa batas Max Supply yang jelas. Keputusan analisis rasional apa yang harus diambil?",
    [
      {
        text: "Langsung membeli token dalam jumlah besar karena meyakini harganya pasti naik ratusan kali lipat.",
        isBest: false,
        feedback: "Salah! Pasokan beredar yang terlalu kecil dengan pelepasan token masif di masa depan berisiko tinggi memicu inflasi harga yang parah.",
      },
      {
        text: "Mewaspadai potensi tekanan jual dan inflasi tinggi akibat pelepasan pasokan token baru (token unlock), lalu membatalkan atau menunda pembelian hingga analisis pasokan lebih aman.",
        isBest: true,
        feedback: "Tepat Sekali! Memahami Tokenomics (Circulating vs Max Supply) adalah langkah penting dalam DYOR untuk menghindari jebakan inflasi pasokan aset.",
      },
      {
        text: "Mengasumsikan bahwa data pasokan token tidak berdampak sama sekali terhadap fluktuasi harga aset digital di pasar.",
        isBest: false,
        feedback: "Salah! Hukum penawaran dan permintaan (supply and demand) sangat memengaruhi pembentukan harga aset digital.",
      },
    ]
  ),
  dragMatch(
    "QUIZ_2",
    7,
    "Pasangkan kategori aset digital berikut dengan fungsi utamanya di dalam ekosistem!",
    [
      { term: "Bluechip Crypto", definition: "Aset kripto berkapitalisasi pasar terbesar dengan likuiditas tinggi dan rekam jejak teruji (contoh: BTC dan ETH)." },
      { term: "Altcoins", definition: "Kategori seluruh cryptocurrency alternatif yang diterbitkan di luar Bitcoin." },
      { term: "Decentralized Finance (DeFi)", definition: "Ekosistem aplikasi keuangan terbuka (seperti DEX dan Lending) yang beroperasi penuh via smart contract." },
      { term: "Non-Fungible Token (NFT)", definition: "Sertifikat kepemilikan digital unik yang tidak dapat dipertukarkan secara sepadan satu sama lain." },
    ]
  ),
  dragMatch(
    "QUIZ_2",
    8,
    "Pasangkan variabel analisis Tokenomics berikut dengan batasan definisinya yang tepat!",
    [
      { term: "Max Supply", definition: "Jumlah batas maksimum koin/token yang akan pernah diciptakan secara terprogram oleh protokol." },
      { term: "Circulating Supply", definition: "Jumlah koin/token yang saat ini aktif beredar di pasar publik dan dapat diperdagangkan." },
      { term: "Stablecoin", definition: "Aset kripto yang dirancang khusus untuk mematok nilainya secara stabil 1:1 terhadap mata uang fiat (seperti USD)." },
      { term: "Gas Fees", definition: "Biaya operasional komputasi yang dibayarkan pengguna kepada validator node untuk memproses transaksi." },
    ]
  ),
  mitosFakta(
    "QUIZ_2",
    9,
    '"Setiap unit Non-Fungible Token (NFT) bersifat identik dan dapat saling ditukarkan nilainya secara langsung satu sama lain seperti halnya lembaran uang kertas 100 ribu Rupiah."',
    "MITOS",
    "Mitos! NFT bersifat Unik dan Non-Fungible (tidak sepadan). Setiap NFT memiliki kelangkaan, data metadata, serta identitas digital tersendiri yang membuatnya berbeda dari token lainnya."
  ),
  mitosFakta(
    "QUIZ_2",
    10,
    '"Bitcoin sering dianalogikan sebagai \'Emas Digital\' (Store of Value) karena memiliki kelangkaan terprogram dengan batas pasokan maksimum sebanyak 21 Juta koin saja."',
    "FAKTA",
    "Fakta! Kelangkaan terprogram sebesar 21 Juta koin dan sifat desentralisasi Bitcoin menjadikannya aset lindung nilai terhadap inflasi, mirip dengan fungsi emas fisik."
  ),
];

// ─── LEVEL 3: Critical Thinking Skills, Decision Making & Mitigasi Risiko ──

export const level3Questions = [
  mcq(
    "QUIZ_3",
    1,
    "Saat menjelajahi bursa terdesentralisasi (DEX), Anda menemukan koin baru yang harganya melonjak 500% dalam beberapa jam. Namun saat memeriksa smart contract koin tersebut di blockchain explorer, Anda melihat fungsi transfer hanya berhasil jika dikirim ke satu alamat dompet tertentu milik pengembang. Ancaman cyber/scam jenis apa yang sedang Anda hadapi dan apa tindakan paling tepat?",
    [
      "Skema Phishing; Segera import seed phrase Anda ke DEX lain untuk menjualnya.",
      "Honeypot Smart Contract; Batalkan rencana pembelian karena koin ini dirancang agar pembeli tidak bisa menjualnya kembali.",
      "Rug Pull; Segera beli koin tersebut dalam jumlah besar sebelum liquidity pool ditarik.",
      "Aset Bluechip; Lakukan staking untuk mendapatkan imbal hasil guaranteed return harian.",
    ],
    "Honeypot Smart Contract; Batalkan rencana pembelian karena koin ini dirancang agar pembeli tidak bisa menjualnya kembali.",
    "Tepat Sekali! Ini adalah ciri khas Honeypot Smart Contract. Kode kontrak pintar dirancang sedemikian rupa sehingga investor publik dapat membeli token tersebut, namun terhalang oleh kode rahasia saat mencoba menjualnya kembali."
  ),
  mcq(
    "QUIZ_3",
    2,
    'Anda menerima email dari "Support Resmi Wallet" yang mengklaim bahwa dompet Anda memerlukan pembaruan protokol keamanan Web3 darurat dalam 24 jam. Email tersebut menyertakan tautan ke situs yang tampilan antarmukanya sangat mirip dengan dompet asli Anda dan meminta Anda memasukkan 12 kata Seed Phrase. Tindakan terbaik Anda adalah:',
    [
      "Memasukkan 12 kata Seed Phrase dengan cepat agar akses dompet tidak terblokir.",
      "Mengirimkan Seed Phrase tersebut melalui balasan email untuk verifikasi manual.",
      "Mengabaikan email, menandainya sebagai Phishing, dan tidak pernah membagikan Seed Phrase kepada siapa pun.",
      "Mengunggah tangkapan layar Seed Phrase tersebut ke media sosial untuk meminta pendapat orang lain.",
    ],
    "Mengabaikan email, menandainya sebagai Phishing, dan tidak pernah membagikan Seed Phrase kepada siapa pun.",
    "Tepat Sekali! Ini adalah indikator kuat Phishing Scam. Pihak resmi atau Customer Support tidak pernah meminta Seed Phrase / Private Key pengguna untuk alasan apa pun."
  ),
  mcq(
    "QUIZ_3",
    3,
    "Sebuah proyek koin Web3 baru diiklankan secara agresif oleh para influencer. Saat Anda mengevaluasi struktur proyeknya, Anda menemukan bahwa 90% pasokan token dipegang oleh satu dompet milik tim pengembang dan pengunci likuiditas (liquidity lock) tidak diaktifkan. Risiko utama yang paling berpotensi terjadi adalah:",
    [
      "Rug Pull; Tim dapat menjual seluruh token mereka secara mendadak atau menarik likuiditas dan menghilang.",
      "Sybil Attack; Pengguna biasa dapat memanipulasi hak suara tata kelola jaringan.",
      "Bitcoin Halving; Imbalan penambangan token tersebut akan terpotong 50% secara otomatis.",
      "Hard Fork; Jaringan blockchain akan otomatis terpecah menjadi dua rantai baru.",
    ],
    "Rug Pull; Tim dapat menjual seluruh token mereka secara mendadak atau menarik likuiditas dan menghilang.",
    "Tepat Sekali! Konsentrasi pasokan token yang sangat tinggi pada pengembang tanpa adanya pengunci likuiditas (liquidity lock) adalah red flag utama skema Rug Pull."
  ),
  mcq(
    "QUIZ_3",
    4,
    "Seorang investor kripto bermaksud menyimpan portofolio aset senilai ribuan Dolar AS yang tidak akan diperdagangkan dalam jangka waktu 3-5 tahun ke depan. Arsitektur dompet mana yang paling direkomendasikan berdasarkan standar mitigasi risiko keamanan siber?",
    [
      "Membiarkan aset tetap berada di dompet bursa terdesentralisasi (DEX) tanpa autentikasi.",
      "Dompet Hot Wallet berupa ekstensi browser di komputer publik.",
      "Hardware/Cold Wallet offline yang terisolasi dari jaringan internet harian.",
      "Menulis Private Key di dokumen aplikasi pesan obrolan online (Cloud Note).",
    ],
    "Hardware/Cold Wallet offline yang terisolasi dari jaringan internet harian.",
    'Tepat Sekali! "Hardware/Cold Wallet" menyimpan kunci privat secara luring (offline), sehingga terisolasi sepenuhnya dari peretasan siber, malware, dan phishing internet.'
  ),
  mcq(
    "QUIZ_3",
    5,
    "Anda diajak oleh seorang kawan untuk menginvestasikan dana pada aplikasi bursa perdagangan aset kripto lokal baru. Sebelum mentransfer dana, langkah verifikasi regulasi legalitas utama apa yang harus dilakukan sesuai aturan hukum di Indonesia?",
    [
      "Memeriksa apakah aplikasi tersebut memiliki saluran grup akun Telegram yang ramai.",
      "Memastikan platform terdaftar resmi di Bappebti / OJK sebagai pedagang aset kripto legal.",
      "Memeriksa apakah aplikasi tersebut menawarkan bonus pendaftaran berupa tunai instan.",
      "Memastikan platform tidak memerlukan proses verifikasi identitas (No-KYC).",
    ],
    "Memastikan platform terdaftar resmi di Bappebti / OJK sebagai pedagang aset kripto legal.",
    "Tepat Sekali! Memastikan platform terdaftar resmi di lembaga regulator berwenang (Bappebti/OJK) melindungi investor dari bursa bodong dan memberikan kepastian hukum."
  ),
  trueFalse(
    "QUIZ_3",
    6,
    "Menyimpan seluruh Private Key atau Seed Phrase Anda di dalam aplikasi catatan di HP/Cloud (Google Drive, iCloud, Notes) merupakan tindakan aman, karena data tersebut sudah terlindungi oleh password email atau lock screen smartphone Anda.",
    "SALAH",
    "Salah/False! Menyimpan seed phrase secara digital di perangkat terhubung internet membuat aset sangat rentan terkena malware, peretasan cloud, atau keylogger. Simpanlah secara offline atau gunakan Hardware Wallet."
  ),
  trueFalse(
    "QUIZ_3",
    7,
    "Jika Anda tidak sengaja mengirimkan aset kripto ke alamat dompet (wallet address) yang salah atau salah memilih jaringan rantai (chain), transaksi tersebut dapat dibatalkan dengan menghubungi Layanan Pelanggan (Customer Support) jaringan Blockchain.",
    "SALAH",
    "Salah/False! Transaksi pada blockchain bersifat immutable dan irreversible (tidak dapat dibatalkan atau diubah). Tidak ada kantor CS pusat pada sistem terdesentralisasi."
  ),
  trueFalse(
    "QUIZ_3",
    8,
    "Setelah selesai berinteraksi atau bertransaksi dengan aplikasi terdesentralisasi (dApp Web3), membiarkan koneksi dan izin akses (approval permission) dompet tetap aktif selamanya adalah tindakan aman selama situs tersebut tidak ditutup.",
    "SALAH",
    "Salah/False! Membiarkan izin akses aktif (Unlimited Allowance) membuka celah jika di kemudian hari smart contract dApp tersebut diretas. Pengguna disarankan melakukan revoke permissions secara berkala."
  ),
  trueFalse(
    "QUIZ_3",
    9,
    "Seluruh koin dan token baru yang terdaftar di bursa terdesentralisasi otomatis memiliki tingkat keamanan, likuiditas, dan kestabilan harga yang setara dengan aset Bluechip seperti Bitcoin (BTC) atau Ethereum (ETH).",
    "SALAH",
    "Salah/False! Token baru/kecil memiliki kapitalisasi pasar rendah, volatilitas sangat tinggi, dan risiko kegagalan proyek yang jauh lebih tinggi dibanding aset berkapitalisasi besar (Bluechip)."
  ),
  trueFalse(
    "QUIZ_3",
    10,
    "Prinsip manajemen risiko investasi kripto yang baik melarang penggunaan seluruh dana tabungan darurat atau modal utama pada satu aset kripto tunggal yang berisiko sangat tinggi.",
    "BENAR",
    "Benar/True! Mengalokasikan dana sesuai profil risiko dan melakukan diversifikasi portofolio adalah kunci perlindungan dari kerugian finansial total (Total Impairment)."
  ),
  decision(
    "QUIZ_3",
    11,
    'Anda baru saja menghubungkan dompet kripto (Hot Wallet) ke sebuah situs Web3 baru untuk menerima airdrop gratis. Beberapa jam kemudian, muncul notifikasi bahwa situs tersebut meminta Approval untuk akses izin transaksi bernilai "Unlimited" (Unlimited Allowance) pada aset Stablecoin (USDT/USDC) di dompet Anda. Apa tindakan yang paling bijak untuk diambil?',
    [
      {
        text: "Menyetujui (Approve) permintaan tersebut agar proses pencairan airdrop berjalan lancar dan cepat.",
        isBest: false,
        feedback: "Salah! Memberikan izin Unlimited memberi akses penuh bagi smart contract jahat untuk menguras dompet.",
      },
      {
        text: "Mengabaikannya begitu saja tanpa melakukan tindakan apa pun pada koneksi dompet Anda.",
        isBest: false,
        feedback: "Kurang Tepat! Membiarkan dompet terhubung ke situs berisiko tanpa revoke permissions masih menyisakan celah keamanan.",
      },
      {
        text: "Menolak transaksi (Reject), memutus koneksi dompet dari situs Web3 tersebut, dan melakukan revoke permissions.",
        isBest: true,
        feedback: "Tepat Sekali! Menerapkan prinsip Least Privilege dan membiasakan memutus koneksi dompet sangat krusial.",
      },
    ]
  ),
  decision(
    "QUIZ_3",
    12,
    "Anda menerima pesan pribadi di Telegram dari akun yang menggunakan foto profil dan nama mirip dengan Admin Resmi bursa terpercaya. Akun tersebut memberi tahu bahwa akun Anda memenangkan program giveaway 1 Bitcoin, tetapi meminta Anda membayar biaya registrasi administrasi sebesar 0.01 ETH terlebih dahulu. Apa tindakan Anda?",
    [
      {
        text: "Segera mengirim dana 0.01 ETH ke alamat yang diberikan agar hadiah 1 BTC dikirimkan.",
        isBest: false,
        feedback: "Salah! Ini adalah Advance-Fee Scam. Admin resmi tidak pernah meminta transfer dana via DM.",
      },
      {
        text: "Memblokir akun pengirim pesan, melaporkannya sebagai Spam/Fraud, dan mengabaikan tawaran tersebut.",
        isBest: true,
        feedback: "Tepat Sekali! Anda berhasil mengenali kejahatan berbasis rekayasa sosial (Social Engineering).",
      },
      {
        text: "Meneruskan pesan tersebut ke grup publik lain untuk menanyakan keabsahannya.",
        isBest: false,
        feedback: "Kurang Tepat! Berbagi tautan/kontak penipuan berisiko membahayakan orang lain.",
      },
    ]
  ),
  decision(
    "QUIZ_3",
    13,
    "Di media sosial, banyak akun membicarakan token meme baru yang harganya melonjak 1000% dalam 24 jam. Teman-teman Anda mendesak Anda untuk segera membeli menggunakan seluruh dana tabungan karena takut kehilangan kesempatan (Fear of Missing Out / FOMO). Bagaimana keputusan investasi yang rasional?",
    [
      {
        text: "Langsung membeli token tersebut tanpa melakukan riset demi mengikuti tren pasar.",
        isBest: false,
        feedback: "Salah! Pembelian impulsif karena FOMO di puncak harga berisiko tinggi menyebabkan kerugian besar.",
      },
      {
        text: "Menahan diri, menerapkan prinsip DYOR (baca whitepaper, audit, profil tim), serta tidak menggunakan dana kebutuhan dasar.",
        isBest: true,
        feedback: "Tepat Sekali! Disiplin riset mandiri dan kontrol emosi adalah fondasi manajemen risiko investasi.",
      },
      {
        text: "Mengajukan pinjaman online instan untuk membeli aset tersebut dalam jumlah lebih besar.",
        isBest: false,
        feedback: "Salah! Menggunakan uang pinjaman/utang berisiko tinggi pada pasar kripto sangat berbahaya secara finansial.",
      },
    ]
  ),
  decision(
    "QUIZ_3",
    14,
    "Beredar rumor di blog yang tidak terverifikasi bahwa salah satu proyek blockchain Layer-1 utama yang Anda pegang dalam portofolio mengalami kebocoran data. Harga aset mendadak turun 15%. Tindakan apa yang paling terstruktur untuk dilakukan?",
    [
      {
        text: "Panik dan langsung menjual seluruh portofolio aset seketika itu juga.",
        isBest: false,
        feedback: "Kurang Tepat! Menjual secara impulsif akibat berita tak terverifikasi (FUD) sering menyebabkan kerugian permanen.",
      },
      {
        text: "Memeriksa pengumuman resmi pengembang, laporan analisis independen, dan saluran resmi sebelum mengambil keputusan.",
        isBest: true,
        feedback: "Tepat Sekali! Verifikasi fakta dari sumber resmi mencegah keputusan salah akibat FUD.",
      },
      {
        text: "Mengabaikan seluruh informasi dan menambah posisi tanpa melakukan validasi laporan.",
        isBest: false,
        feedback: "Salah! Mengabaikan potensi risiko nyata tanpa klarifikasi faktual juga tindakan kurang bijak.",
      },
    ]
  ),
  decision(
    "QUIZ_3",
    15,
    "Anda berniat menaruh modal pada protokol pinjam-meminjam terdesentralisasi (DeFi Lending). Saat memeriksa dokumentasi proyek, Anda menemukan bahwa kode smart contract belum pernah diaudit oleh lembaga keamanan independen terkemuka (seperti CertiK/Hacken). Keputusan terbaik Anda adalah:",
    [
      {
        text: "Tetap mendepositkan modal penuh karena imbal hasil bunga (APY) yang ditawarkan sangat tinggi.",
        isBest: false,
        feedback: "Salah! Protokol tanpa audit independen memiliki risiko peretasan atau celah kode (exploit) sangat tinggi.",
      },
      {
        text: "Membatalkan penempatan dana sampai kontrak selesai diaudit secara independen dan transparan.",
        isBest: true,
        feedback: "Tepat Sekali! Audit keamanan independen adalah syarat krusial sebelum mempertaruhkan modal pada protokol Web3.",
      },
      {
        text: "Mengasumsikan bahwa seluruh protokol DeFi otomatis aman karena berjalan di atas blockchain.",
        isBest: false,
        feedback: "Salah! Blockchain tidak menjamin kode aplikasi di atasnya bebas dari kesalahan bug.",
      },
    ]
  ),
  dragMatch(
    "QUIZ_3",
    16,
    "Pasangkan istilah teknis ekosistem kripto berikut dengan deskripsi pencegahan dan cirinya yang tepat!",
    [
      { term: "Rug Pull", definition: "Skema penipuan di mana pengembang mempromosikan token secara agresif, mengumpulkan dana liquidity, lalu mendadak menarik seluruh dana dan menghilang." },
      { term: "Phishing Scam", definition: "Upaya penipuan melalui tautan/situs web palsu untuk memancing korban memasukkan Seed Phrase atau memberikan izin akses dompet." },
      { term: "Cold Wallet", definition: "Perangkat keras offline penyimpan Private Key yang terisolasi dari jaringan internet untuk proteksi aset jangka panjang." },
      { term: "DYOR", definition: "Prinsip evaluasi mandiri (Do Your Own Research) melalui analisis whitepaper, rekam jejak tim, serta audit smart contract independen." },
    ]
  ),
  dragMatch(
    "QUIZ_3",
    17,
    "Pasangkan elemen arsitektur keamanan dompet dengan fungsinya yang tepat!",
    [
      { term: "Public Key", definition: "Alamat dompet (wallet address) yang bersifat terbuka untuk publik, berfungsi mirip nomor rekening tujuan transfer." },
      { term: "Private Key", definition: "String kunci rahasia yang memberikan kepemilikan penuh dan akses otorisasi tanda tangan transaksi aset." },
      { term: "Seed Phrase", definition: "Daftar 12-24 kata acak yang berfungsi sebagai pemulihan cadangan utama (master recovery) untuk memulihkan seluruh dompet." },
      { term: "Hot Wallet", definition: "Aplikasi dompet digital yang selalu terhubung ke jaringan internet, efisien untuk transaksi harian bernilai kecil." },
    ]
  ),
  dragMatch(
    "QUIZ_3",
    18,
    "Pasangkan jenis bias emosional dengan dampak perilakunya dalam keputusan investasi!",
    [
      { term: "FOMO", definition: "Kecemasan tertinggal tren (Fear of Missing Out) yang memicu tindakan impulsif membeli aset di puncak harga." },
      { term: "FUD", definition: "Penyebaran rumor negatif tanpa validasi (Fear, Uncertainty, Doubt) yang memicu ketakutan dan aksi jual panik (panic sell)." },
      { term: "Skema Ponzi", definition: "Penawaran investasi palsu yang menjanjikan imbal hasil tetap tinggi (guaranteed return) dari dana investor baru." },
      { term: "Sybil Attack", definition: "Serangan siber di mana satu entitas membuat banyak identitas palsu untuk memanipulasi konsensus jaringan." },
    ]
  ),
  dragMatch(
    "QUIZ_3",
    19,
    "Pasangkan variabel tokenomics dengan dampak mekanismenya terhadap pasokan aset!",
    [
      { term: "Max Supply", definition: "Jumlah batas maksimum koin/token yang akan pernah diciptakan secara matematis dalam protokol." },
      { term: "Token Burn", definition: "Proses pemusnahan token secara permanen dari peredaran untuk menciptakan efek deflasi pasokan." },
      { term: "Bitcoin Halving", definition: "Pemotongan imbalan penambangan sebesar 50% setiap 210.000 blok untuk mengendalikan laju inflasi koin baru." },
      { term: "Circulating Supply", definition: "Jumlah koin/token yang saat ini aktif beredar dan dapat diperdagangkan di pasar publik." },
    ]
  ),
  dragMatch(
    "QUIZ_3",
    20,
    "Pasangkan sektor aplikasi Web3 dengan karakteristik fungsinya!",
    [
      { term: "DEX", definition: "Bursa terdesentralisasi yang memungkinkan pertukaran aset antar pengguna tanpa perantara sentral." },
      { term: "Stablecoin", definition: "Aset digital yang dirancang khusus mematok nilainya 1:1 terhadap mata uang fiat (seperti USD) untuk menjaga stabilitas." },
      { term: "NFT", definition: "Sertifikat kepemilikan digital unik (Non-Fungible) yang mewakili item koleksi, karya seni, atau hak akses." },
      { term: "Gas Fees", definition: "Biaya bahan bakar transaksi yang dibayarkan kepada validator node untuk memproses data di blockchain." },
    ]
  ),
  mitosFakta(
    "QUIZ_3",
    21,
    '"Jika sebuah platform investasi kripto menjanjikan keuntungan pasti/tetap (guaranteed fixed return) harian sebesar 5% tanpa risiko kerugian, hal ini dipastikan aman karena menggunakan teknologi algoritma blockchain yang canggih."',
    "MITOS",
    "Mitos! Pasar kripto bersifat sangat volatil. Janji keuntungan pasti/tetap tanpa risiko merupakan indikator utama dari Skema Ponzi / Penggandaan Dana."
  ),
  mitosFakta(
    "QUIZ_3",
    22,
    '"Seluruh transaksi aset kripto di jaringan publik seperti Bitcoin bersifat sepenuhnya anonim tak berjejak sehingga tidak dapat dilacak sama sekali oleh lembaga penegak hukum."',
    "MITOS",
    "Mitos! Transaksi blockchain bersifat pseudonymous dan transparan publik. Jejak transaksi tercatat permanen di ledger dan dapat dianalisis oleh perangkat forensik blockchain."
  ),
  mitosFakta(
    "QUIZ_3",
    23,
    '"Bitcoin memiliki pasokan maksimum terprogram sebesar 21 juta koin yang membuatnya sering dianalogikan sebagai Emas Digital (Store of Value)."',
    "FAKTA",
    "Fakta! Kelangkaan matematis Bitcoin (Max Supply 21 Juta) dirancang oleh Satoshi Nakamoto sebagai pelindung nilai dari deflasi/inflasi mata uang fiat."
  ),
  mitosFakta(
    "QUIZ_3",
    24,
    '"Menggunakan Hardware Wallet (Cold Wallet) otomatis menjamin 100% aset aman meskipun pengguna dengan sengaja membocorkan 12 kata Seed Phrase-nya ke situs Phishing."',
    "MITOS",
    "Mitos! Hardware Wallet mengisolasi kunci dari malware komputer, tetapi jika pengguna secara sadar membocorkan Seed Phrase (Social Engineering), peretas tetap dapat menguras aset dari dompet manapun."
  ),
  mitosFakta(
    "QUIZ_3",
    25,
    '"Aset Stablecoin seperti USDT atau USDC dirancang untuk mematok nilainya secara stabil 1:1 terhadap mata uang fiat (seperti Dolar AS) sebagai alat tukar dan pelindung dari volatilitas."',
    "FAKTA",
    "Fakta! Stablecoin berfungsi sebagai jembatan antara sistem keuangan tradisional dan ekosistem kripto untuk meminimalkan fluktuasi harga ekstrem."
  ),
];

export const dailyQuestion = {
  level: "DAILY" as const,
  orderIndex: 1,
  content: "Hari ini: Ethereum saat ini sedang menggunakan mekanisme konsensus apa?",
  options: ["Proof of Stake (PoS)", "Proof of Work (PoW)", "Delegated Proof of Stake", "Proof of Authority"],
  correctAnswer: "Proof of Stake (PoS)",
  explanation: "Ethereum beralih dari PoW ke PoS melalui 'The Merge' pada September 2022, mengurangi energi hingga 99.9%.",
};

export const allQuestions = [...level1Questions, ...level2Questions, ...level3Questions, dailyQuestion];
