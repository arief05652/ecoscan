const wasteHandlingTips = {
  cloth_recycle: {
    icon: "🧥",
    title: "Kain / Pakaian",
    action: "Donasikan atau Daur Ulang",
    description:
      "Baju bekas, celana, kain perca, seprai, handuk, dan semua jenis tekstil. Jangan dibuang! Masih bisa dipakai orang lain atau diolah lagi.",
    detail:
      "Industri tekstil menyumbang 10% polusi karbon dunia. Dengan mendonasi atau mendaur ulang pakaian, kamu ikut menyelamatkan bumi.",
    stepByStep: [
      "🧺  Pisahkan pakaian yang masih layak pakai dengan yang sudah rusak.",
      "📦  Pakaian layak pakai → sumbangkan ke panti asuhan, korban bencana, atau dropbox donasi.",
      "✂️  Pakaian rusak → potong jadi kain lap, keset, atau bawa ke bank sampah.",
      "♻️  Kain perca bisa dibuat jadi quilt, tas belanja, atau boneka.",
    ],
    whyImportant:
      "Setiap kg kain yang didaur ulang menghemat 3.600 liter air — setara mandi selama 3 bulan!",
    funFact:
      "Tahukah kamu? Butuh 2.700 liter air untuk membuat satu kaos katun — cukup untuk minum 1 orang selama 2,5 tahun!",
    do: [
      "Donasi ke panti asuhan / yayasan",
      "Masukkan ke dropbox baju bekas (H&M, Uniqlo)",
      "Jual ke toko thrift / preloved",
      "Buat kerajinan dari kain perca",
      "Setorkan ke bank sampah terdekat",
    ],
    dont: [
      "Campur dengan sampah basah/organik",
      "Buang ke tempat pembuangan akhir (TPA)",
      "Bakar — menghasilkan asap beracun",
      "Buang dalam keadaan basah/lembab",
    ],
  },

  glass_recycle: {
    icon: "🍾",
    title: "Kaca / Beling",
    action: "♻️ Bisa Didaur Ulang Selamanya!",
    description:
      "Botol kaca, toples, gelas pecah, dan semua barang dari kaca. Kaca adalah satu-satunya material yang bisa didaur ulang 100% tanpa kehilangan kualitas.",
    detail:
      "Kaca yang dibuang ke TPA butuh 1 JUTA tahun untuk terurai. Tapi kalau didaur ulang, botol bekas bisa jadi botol baru hanya dalam 30 hari!",
    stepByStep: [
      "🥤  Bilas bersih botol/toples dari sisa makanan atau minuman.",
      "🏷️  Lepaskan tutup logam/plastik — pisahkan bahannya.",
      "🎨  Pisahkan berdasarkan warna: bening, hijau, coklat.",
      "🗑️  Masukkan ke tempat sampah kaca khusus atau bank sampah.",
    ],
    whyImportant:
      "Daur ulang 1 botol kaca menghemat energi setara menyalakan bola lampu 40 watt selama 4 jam!",
    funFact:
      "Kaca bisa didaur ulang tanpa batas — kualitasnya tidak pernah menurun. Botol kaca yang kamu buang hari ini bisa jadi botol baru yang sama bagusnya!",
    do: [
      "Bilas bersih sebelum dibuang",
      "Pisahkan berdasarkan warna",
      "Setorkan ke bank sampah / pengepul",
      "Kreatif: jadi vas bunga, lampu hias, atau terrarium",
      "Lapisi pecahan kaca dengan kertas/kardus saat buang",
    ],
    dont: [
      "Campur dengan sampah lain tanpa dibungkus",
      "Pecahkan tanpa membungkus — membahayakan petugas",
      "Buang dalam kantong plastik tipis (sobek)",
      "Campur kaca dengan keramik/porselen (beda bahan)",
    ],
  },

  hazardous_recycle: {
    icon: "☣️",
    title: "B3 – Bahan Berbahaya & Beracun",
    action: "⚠️ SERAHKAN KE PETUGAS KHUSUS!",
    description:
      "Baterai bekas, lampu neon, pestisida, minyak goreng bekas, obat kadaluarsa, dan limbah elektronik. BAHAN INI BERBAHAYA — jangan dibuang sembarangan!",
    detail:
      "Satu baterai AA bisa mencemari 600.000 liter air tanah! B3 mengandung zat kimia beracun yang bisa merusak lingkungan dan membahayakan kesehatan manusia jika tidak dikelola dengan benar.",
    stepByStep: [
      "🧤  Jangan sentuh langsung! Pakai sarung tangan jika perlu.",
      '📦  Simpan di wadah tertutup dan beri label "B3 - Berbahaya".',
      "📍  Cari dropbox B3 terdekat — biasanya di kecamatan/kelurahan.",
      "📞  Hubungi DLH (Dinas Lingkungan Hidup) kota kamu untuk penjemputan.",
    ],
    whyImportant:
      "Limbah B3 yang mencemari tanah bisa merusak air tanah yang jadi sumber air minum puluhan ribu orang!",
    funFact:
      "Baterai bekas bisa didaur ulang menjadi logam baru. Tapi kalau dibuang sembarangan, racunnya bisa bertahan di tanah hingga 100 tahun!",
    do: [
      "Simpan di wadah khusus tertutup & berlabel",
      "Hubungi DLH kota/kabupaten terdekat",
      "Manfaatkan dropbox B3 di pusat perbelanjaan",
      "Kumpulkan dan serahkan ke pengelola limbah B3 resmi",
      "Minyak goreng bekas → serahkan untuk diolah jadi biodiesel",
    ],
    dont: [
      "Buang ke tempat sampah biasa!",
      "Bakar — menghasilkan dioksin yang sangat beracun",
      "Campur dengan sampah rumah tangga lainnya",
      "Buang ke sungai atau selokan",
      "Buka atau bongkar kemasan B3",
    ],
  },

  incinerable: {
    icon: "🏭",
    title: "Sampah Bakar (RDF/Energi)",
    action: "Kirim ke PLTSa atau Pabrik Semen",
    description:
      "Sampah yang bisa dijadikan sumber energi: popok bekas, pembalut, tissue bekas, styrofoam kotor, dan sampah campuran yang tidak bisa didaur ulang.",
    detail:
      "Sampah ini tidak bisa didaur ulang tapi masih berguna! Di PLTSa (Pembangkit Listrik Tenaga Sampah), sampah dibakar dengan teknologi ramah lingkungan untuk menghasilkan listrik. Di pabrik semen, dijadikan bahan bakar alternatif (RDF).",
    stepByStep: [
      "🧹  Pisahkan dari sampah organik dan daur ulang.",
      "📦  Kumpulkan dalam karung atau kantong plastik besar.",
      "🚛  Setorkan ke TPS3R atau TPS terdekat yang bekerja sama dengan PLTSa.",
      "⚡  Sampahmu akan jadi listrik yang menerangi rumah-rumah!",
    ],
    whyImportant:
      "Dengan mengirim sampah ke PLTSa, kamu mengurangi sampah yang menggunung di TPA dan membantu menghasilkan energi bersih!",
    funFact:
      "PLTSa bisa menghasilkan listrik 700 kWh dari setiap ton sampah — cukup untuk 20 rumah selama sebulan!",
    do: [
      "Kumpulkan dalam kantong/kardus terpisah",
      "Setorkan ke TPS3R terdekat",
      "Kirim ke PLTSa jika ada di kotamu",
      "Manfaatkan program RDF pabrik semen (Semen Indonesia, dll)",
      "Kurangi pemakaian popok/pembalut sekali pakai",
    ],
    dont: [
      "Bakar sampah di halaman rumah — polusi & berbahaya",
      "Campur dengan sampah daur ulang yang masih bersih",
      "Buang sembarangan di pinggir jalan",
      "Campur sampah basah berlebihan (bikin susah dibakar)",
    ],
  },

  metal_recycle: {
    icon: "🥫",
    title: "Logam / Kaleng",
    action: "💰 Jual ke Pengepul — Bernilai Ekonomi!",
    description:
      "Kaleng minuman, kaleng susu, panci rusak, kawat, besi, aluminium, dan semua barang dari logam. Ini adalah sampah dengan nilai jual tertinggi!",
    detail:
      "Logam bisa didaur ulang tanpa batas tanpa kehilangan kualitas. Bahkan, mendaur ulang aluminium menghemat 95% energi dibanding membuat aluminium baru dari bijih tambang!",
    stepByStep: [
      "🥫  Bilas kaleng dari sisa makanan/minuman.",
      "👟  Pipihkan kaleng untuk menghemat tempat.",
      "🧲  Pisahkan logam besi (menempel magnet) dan non-besi (aluminium, tembaga).",
      "💰  Jual ke pengepul atau bank sampah — dapat uang!",
    ],
    whyImportant:
      "Daur ulang 1 kaleng aluminium menghemat energi yang cukup untuk menyalakan TV selama 3 jam!",
    funFact:
      "Aluminium adalah material yang paling ekonomis untuk didaur ulang. Satu ton aluminium daur ulang menghemat 14.000 kWh listrik — cukup untuk listrik rumah selama 1,5 tahun!",
    do: [
      "Kumpulkan dan pilah berdasarkan jenisnya",
      "Pipihkan kaleng untuk hemat tempat",
      "Jual ke pengepul logam / bank sampah",
      "Bersihkan dari sisa makanan/minuman",
      "Pisahkan besi (pakai magnet) dan non-besi",
    ],
    dont: [
      "Campur dengan sampah basah atau organik",
      "Buang ke tempat pembuangan akhir (sayang banget!)",
      "Biarkan dalam keadaan basah (karatan & bau)",
      "Campur dengan sampah B3 atau bahan berbahaya",
    ],
  },

  organic: {
    icon: "🌿",
    title: "Sampah Organik / Sisa Dapur",
    action: "🌱 Kompos, Maggot, atau Eco Enzyme!",
    description:
      "Sisa sayuran, kulit buah, nasi basi, ampas kopi, daun kering, dan semua sampah yang berasal dari makhluk hidup. Sampah ini bisa diolah jadi pupuk dan energi!",
    detail:
      "Sampah organik di TPA menghasilkan gas metana — 28 kali lebih kuat dari CO2 dalam memanaskan bumi. Tapi kalau diolah dengan benar, sampah organik jadi pupuk terbaik untuk tanamanmu!",
    stepByStep: [
      "🥗  Pisahkan sampah organik dari sampah kering/plastik.",
      "🪣  Masukkan ke komposter atau lubang biopori di halaman.",
      "🪱  Alternatif: beri makan maggot BSF — jadi pakan ternak kaya protein!",
      "🧪  Atau buat Eco Enzyme: campur 1:3:10 (gula:sisa buah:air) — jadi pembersih alami!",
    ],
    whyImportant:
      "Mengolah sampah organik sendiri bisa mengurangi 50-60% total sampah rumah tangga yang dikirim ke TPA!",
    funFact:
      "Maggot BSF bisa mengurai 5 kg sampah organik hanya dalam 24 jam! Hasilnya jadi pakan ternak yang kaya protein (40-50%).",
    do: [
      "Buat kompos sendiri di rumah — mudah!",
      "Beri makan maggot BSF (beli starter di marketplace)",
      "Buat eco enzyme sebagai pembersih alami",
      "Manfaatkan lubang biopori di halaman",
      "Setorkan ke bank sampah organik jika ada",
    ],
    dont: [
      "Campur dengan sampah plastik, kaca, atau logam",
      "Buang ke TPA — menghasilkan gas metana berbahaya",
      "Campur minyak atau lemak berlebihan (ganggu proses kompos)",
      "Buang ke sungai atau selokan",
    ],
  },

  paper_recycle: {
    icon: "📄",
    title: "Kertas / Kardus",
    action: "♻️ Daur Ulang Kertas Bersih",
    description:
      "Kertas HVS, kardus, majalah, koran, buku bekas, kertas kado, dan semua produk kertas. Serat kertas bisa didaur ulang 5-7 kali sebelum habis.",
    detail:
      "Mendaur ulang 1 ton kertas menyelamatkan 17 pohon dewasa! Tapi kertas yang kotor minyak atau bekas makanan TIDAK bisa didaur ulang — pisahkan ya!",
    stepByStep: [
      "📋  Pisahkan kertas bersih dari yang kotor/berminyak.",
      "📦  Pipihkan kardus untuk menghemat tempat.",
      "♻️  Kertas bersih → masukkan ke tempat sampah kertas / bank sampah.",
      "🎨  Kertas kotor berminyak → bisa jadi kompos (kecuali kertas glossy/majalah).",
    ],
    whyImportant:
      "Setiap 100 kg kertas daur ulang menyelamatkan 1 pohon dewasa. Bayangkan kalau semua kantor di Indonesia mendaur ulang kertas!",
    funFact:
      "Tahukah kamu? Kertas bisa didaur ulang 5-7 kali. Setiap kali seratnya makin pendek, sampai akhirnya jadi kertas berkualitas rendah seperti kardus atau kertas telur.",
    do: [
      "Kumpulkan kertas bersih (HVS, buku, majalah)",
      "Pipihkan kardus — jangan diremas!",
      "Setorkan ke bank sampah / pengepul",
      "Buat kerajinan dari kertas bekas (papercraft)",
      "Kertas bersih bisa dikomposkan (kecuali glossy)",
    ],
    dont: [
      "Campur kertas dengan minyak/sisa makanan",
      "Buang kertas yang masih bisa dipakai bolak-balik",
      "Campur kertas dengan plastik atau lakban",
      "Bakar kertas — polusi & sia-sia padahal bisa didaur ulang",
    ],
  },

  plastic_recycle: {
    icon: "🧴",
    title: "Plastik",
    action: "♻️ Pisahkan Jenisnya — Cek Kode Segitiga!",
    description:
      "Botol plastik, kemasan makanan, tas kresek, ember, mainan, dan semua barang plastik. Plastik adalah sampah yang paling merepotkan — tapi bisa dikelola!",
    detail:
      "Cari kode segitiga di bagian bawah kemasan. PET (1) dan HDPE (2) adalah yang paling mudah didaur ulang. #3-#7 lebih sulit dan mending dikurangi pemakaiannya. Plastik butuh 450 tahun untuk terurai di alam!",
    stepByStep: [
      "🔍  Cek kode daur ulang di bawah kemasan (segitiga dengan angka 1-7).",
      "🧴  Bilas bersih botol/kemasan dari sisa makanan atau minuman.",
      "🏷️  Lepaskan label dan tutup — beda jenis plastik.",
      "♻️  Pisahkan: PET (1) & HDPE (2) paling mudah didaur ulang.",
      "🧱  Atau kumpulkan untuk dibuat ecobrick — jadi bangunan berguna!",
    ],
    whyImportant:
      "Dari 9,2 miliar ton plastik yang pernah diproduksi, hanya 9% yang didaur ulang. Sisanya? Mencemari bumi kita selama ratusan tahun!",
    funFact:
      "Botol plastik PET butuh 450 tahun untuk terurai. Tapi kalau didaur ulang, bisa jadi botol baru, jaket polar, atau bahkan bahan bangunan!",
    do: [
      "Bilas bersih sebelum dibuang",
      "Pisahkan jenis plastik (cek kode segitiga)",
      "PET (1) & HDPE (2) → setorkan ke bank sampah",
      "Buat ecobrick untuk bangunan/meja/kursi",
      "Kreatif: jadi pot tanaman, tempat pensil, atau tas belanja",
    ],
    dont: [
      "Bakar plastik — menghasilkan dioksin penyebab kanker!",
      "Buang styrofoam ke TPA (tidak terurai)",
      "Campur plastik kotor minyak dengan plastik bersih",
      "Buang kantong/kresek sembarangan — mencemari lautan",
      "Gunakan sedotan dan sendok plastik sekali pakai",
    ],
  },
};

// Fungsi untuk menampilkan tips
function getWasteHandling(classId) {
  return (
    wasteHandlingTips[classId] || {
      icon: "❓",
      title: "Tidak Diketahui",
      action: "Konsultasikan ke petugas",
      description:
        "Maaf, AI belum bisa mengenali jenis sampah ini. Tapi jangan khawatir, kamu tetap bisa bertanya ke pengelola sampah setempat!",
      detail:
        "Jenis sampah tidak dikenali dalam database kami. Hubungi DLH setempat atau bank sampah terdekat untuk informasi lebih lanjut.",
      stepByStep: [
        "📸  Coba foto ulang dengan pencahayaan lebih baik.",
        "🔍  Pastikan objek sampah terlihat jelas di gambar.",
        "📞  Hubungi pengelola sampah setempat untuk info lebih lanjut.",
      ],
      whyImportant:
        "Setiap sampah yang dikelola dengan benar membantu mengurangi polusi dan menjaga bumi tetap sehat.",
      funFact:
        "Tahukah kamu? Sampah yang terkelola dengan baik bisa jadi sumber daya berharga — bukan sekadar barang buangan!",
      do: ["Cek ulang dengan foto baru", "Konsultasi ke petugas"],
      dont: ["Buang sembarangan", "Campur tanpa diketahui jenisnya"],
    }
  );
}
