/* data.js - isi pelajaran: huruf, harakat, kata, ayat, dan susunan pelajaran */

const HIJAIYAH = [
  { ar: "ا", name: "Alif", base: "a", dots: 0, spoken: "ألف", makhrajGroup: "Rongga", makhraj: "rongga mulut dan tenggorokan (mad)", note: "bunyi “a”" },
  { ar: "ب", name: "Ba", base: "b", dots: 1, spoken: "باء", makhrajGroup: "Bibir", makhraj: "dua bibir tertutup" },
  { ar: "ت", name: "Ta", base: "t", dots: 2, spoken: "تاء", makhrajGroup: "Lidah", makhraj: "ujung lidah + pangkal gigi atas" },
  { ar: "ث", name: "Tsa", base: "ts", dots: 3, spoken: "ثاء", makhrajGroup: "Lidah", makhraj: "ujung lidah + ujung gigi atas", note: "ujung lidah menyentuh gigi atas" },
  { ar: "ج", name: "Jim", base: "j", dots: 1, spoken: "جيم", makhrajGroup: "Lidah", makhraj: "tengah lidah + langit-langit" },
  { ar: "ح", name: "Ha", base: "h", dots: 0, spoken: "حاء", makhrajGroup: "Tenggorokan", makhraj: "tengah tenggorokan", note: "bunyi dari tengah tenggorokan" },
  { ar: "خ", name: "Kha", base: "kh", dots: 1, spoken: "خاء", makhrajGroup: "Tenggorokan", makhraj: "ujung tenggorokan (dekat mulut)" },
  { ar: "د", name: "Dal", base: "d", dots: 0, spoken: "دال", makhrajGroup: "Lidah", makhraj: "ujung lidah + pangkal gigi atas" },
  { ar: "ذ", name: "Dzal", base: "dz", dots: 1, spoken: "ذال", makhrajGroup: "Lidah", makhraj: "ujung lidah + ujung gigi atas" },
  { ar: "ر", name: "Ra", base: "r", dots: 0, spoken: "راء", makhrajGroup: "Lidah", makhraj: "ujung lidah, dekat gusi" },
  { ar: "ز", name: "Zai", base: "z", dots: 1, spoken: "زاي", makhrajGroup: "Lidah", makhraj: "ujung lidah + gigi bawah" },
  { ar: "س", name: "Sin", base: "s", dots: 0, spoken: "سين", makhrajGroup: "Lidah", makhraj: "ujung lidah + gigi bawah" },
  { ar: "ش", name: "Syin", base: "sy", dots: 3, spoken: "شين", makhrajGroup: "Lidah", makhraj: "tengah lidah + langit-langit" },
  { ar: "ص", name: "Shad", base: "sh", dots: 0, spoken: "صاد", makhrajGroup: "Lidah", makhraj: "ujung lidah + gigi bawah (tebal)", note: "bunyi tebal" },
  { ar: "ض", name: "Dhad", base: "dh", dots: 1, spoken: "ضاد", makhrajGroup: "Lidah", makhraj: "tepi lidah + gusi geraham atas", note: "bunyi tebal" },
  { ar: "ط", name: "Tha", base: "th", dots: 0, spoken: "طاء", makhrajGroup: "Lidah", makhraj: "ujung lidah + pangkal gigi atas (tebal)", note: "bunyi tebal" },
  { ar: "ظ", name: "Zha", base: "zh", dots: 1, spoken: "ظاء", makhrajGroup: "Lidah", makhraj: "ujung lidah + ujung gigi atas (tebal)", note: "bunyi tebal" },
  { ar: "ع", name: "‘Ain", base: "'", dots: 0, spoken: "عين", makhrajGroup: "Tenggorokan", makhraj: "tengah tenggorokan", note: "bunyi dari tenggorokan" },
  { ar: "غ", name: "Ghain", base: "gh", dots: 1, spoken: "غين", makhrajGroup: "Tenggorokan", makhraj: "ujung tenggorokan (dekat mulut)" },
  { ar: "ف", name: "Fa", base: "f", dots: 1, spoken: "فاء", makhrajGroup: "Bibir", makhraj: "bibir bawah + ujung gigi atas" },
  { ar: "ق", name: "Qaf", base: "q", dots: 2, spoken: "قاف", makhrajGroup: "Lidah", makhraj: "pangkal lidah + langit-langit lunak" },
  { ar: "ك", name: "Kaf", base: "k", dots: 0, spoken: "كاف", makhrajGroup: "Lidah", makhraj: "pangkal lidah, sedikit di depan qaf" },
  { ar: "ل", name: "Lam", base: "l", dots: 0, spoken: "لام", makhrajGroup: "Lidah", makhraj: "ujung tepi lidah + gusi atas" },
  { ar: "م", name: "Mim", base: "m", dots: 0, spoken: "ميم", makhrajGroup: "Bibir", makhraj: "dua bibir, disertai ghunnah" },
  { ar: "ن", name: "Nun", base: "n", dots: 1, spoken: "نون", makhrajGroup: "Lidah", makhraj: "ujung lidah + gusi atas, disertai ghunnah" },
  { ar: "و", name: "Wau", base: "w", dots: 0, spoken: "واو", makhrajGroup: "Bibir", makhraj: "dua bibir membulat" },
  { ar: "ه", name: "Ha", base: "h", dots: 0, spoken: "هاء", makhrajGroup: "Tenggorokan", makhraj: "pangkal tenggorokan", note: "bunyi ringan dari ujung tenggorokan" },
  { ar: "ي", name: "Ya", base: "y", dots: 2, spoken: "ياء", makhrajGroup: "Lidah", makhraj: "tengah lidah" },
];

const HARAKAT = {
  fathah: { mark: "\u064E", vowel: "a", name: "Fathah", desc: "garis kecil di atas huruf" },
  kasrah: { mark: "\u0650", vowel: "i", name: "Kasrah", desc: "garis kecil di bawah huruf" },
  dhammah: { mark: "\u064F", vowel: "u", name: "Dhammah", desc: "tanda seperti w kecil di atas huruf" },
};

const WORDS = [
  { ar: "كَتَبَ", tr: "kataba", arti: "menulis" },
  { ar: "قَلَمٌ", tr: "qalamun", arti: "pena" },
  { ar: "كِتَابٌ", tr: "kitaabun", arti: "buku" },
  { ar: "مَسْجِدٌ", tr: "masjidun", arti: "masjid" },
  { ar: "نُورٌ", tr: "nuurun", arti: "cahaya" },
  { ar: "رَحْمَةٌ", tr: "rahmatun", arti: "rahmat" },
  { ar: "يَوْمٌ", tr: "yaumun", arti: "hari" },
  { ar: "بَيْتٌ", tr: "baitun", arti: "rumah" },
  { ar: "عَيْنٌ", tr: "'ainun", arti: "mata" },
  { ar: "غَنَمٌ", tr: "ghanamun", arti: "kambing" },
  { ar: "شَمْسٌ", tr: "syamsun", arti: "matahari" },
  { ar: "قَمَرٌ", tr: "qamarun", arti: "bulan" },
  { ar: "جَبَلٌ", tr: "jabalun", arti: "gunung" },
  { ar: "مَلِكٌ", tr: "malikun", arti: "raja" },
  { ar: "عِلْمٌ", tr: "'ilmun", arti: "ilmu" },
  { ar: "صَبْرٌ", tr: "shabrun", arti: "sabar" },
  { ar: "حَمْدٌ", tr: "hamdun", arti: "pujian" },
  { ar: "ذِكْرٌ", tr: "dzikrun", arti: "ingat" },
  { ar: "سَلَامٌ", tr: "salaamun", arti: "kedamaian" },
];

const FATIHAH = [
  {
    ar: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
    tr: "bismillahir rahmaanir rahiim",
    arti: "Dengan nama Allah, Yang Maha Pengasih, Maha Penyayang.",
  },
  {
    ar: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ",
    tr: "alhamdu lillaahi rabbil 'aalamiin",
    arti: "Segala puji bagi Allah, Tuhan seluruh alam.",
  },
  {
    ar: "الرَّحْمَٰنِ الرَّحِيمِ",
    tr: "ar-rahmaanir rahiim",
    arti: "Yang Maha Pengasih, Maha Penyayang.",
  },
  {
    ar: "مَالِكِ يَوْمِ الدِّينِ",
    tr: "maaliki yaumid diin",
    arti: "Pemilik hari pembalasan.",
  },
  {
    ar: "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ",
    tr: "iyyaaka na'budu wa iyyaaka nasta'iin",
    arti: "Hanya kepada-Mu kami menyembah, dan hanya kepada-Mu kami meminta pertolongan.",
  },
  {
    ar: "اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ",
    tr: "ihdinash shiraathal mustaqiim",
    arti: "Tunjukilah kami jalan yang lurus.",
  },
  {
    ar: "صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ",
    tr: "shiraathal ladziina an'amta 'alaihim ghairil maghdhuubi 'alaihim wa ladh-dhaalliin",
    arti: "Yaitu jalan orang-orang yang telah Engkau beri nikmat, bukan jalan mereka yang dimurkai, dan bukan pula jalan orang yang tersesat.",
  },
];

const IKHLAS = [
  { ar: "قُلْ هُوَ اللَّهُ أَحَدٌ", tr: "qul huwallahu ahad", arti: "Katakanlah: Dialah Allah Yang Maha Esa." },
  { ar: "اللَّهُ الصَّمَدُ", tr: "allahu sh shamad", arti: "Allah yang menjadi tempat bergantung segala sesuatu." },
  { ar: "لَمْ يَلِدْ وَلَمْ يُولَدْ", tr: "lam yalid wa lam yuulad", arti: "Dia tidak beranak dan tidak diperanakkan." },
  { ar: "وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ", tr: "wa lam yakul lahu kufuwan ahad", arti: "Dan tidak ada sesuatu pun yang setara dengan Dia." },
];

const ANNAS = [
  { ar: "قُلْ أَعُوذُ بِرَبِّ النَّاسِ", tr: "qul a'uudzu bi rabbin naas", arti: "Katakanlah: Aku berlindung kepada Tuhannya manusia," },
  { ar: "مَلِكِ النَّاسِ", tr: "malikin naas", arti: "Raja manusia," },
  { ar: "إِلَٰهِ النَّاسِ", tr: "ilaahin naas", arti: "Sembahan manusia," },
  { ar: "مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ", tr: "min syarril waswaasil khannaas", arti: "dari kejahatan (bisikan) setan yang bersembunyi," },
  { ar: "الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ", tr: "alladzii yuwaswisu fii shuduurin naas", arti: "yang membisikkan (kejahatan) ke dalam dada manusia," },
  { ar: "مِنَ الْجِنَّةِ وَالنَّاسِ", tr: "minal jinnati wan naas", arti: "dari (golongan) jin dan manusia." },
];

const LESSONS = [
  /* ---------- 1. mengenal huruf ---------- */
  {
    id: "huruf-1",
    group: "Mengenal Huruf",
    title: "Huruf Hijaiyah 1",
    subtitle: "10 huruf pertama",
    steps: [
      {
        type: "note",
        title: "Kita mulai pelan-pelan",
        text: "Assalamu’alaikum. Kita mulai dari 10 huruf Arab pertama.\n\nTidak perlu dihafal sekaligus. Cukup lihat bentuknya, lalu baca namanya pelan-pelan.",
      },
      { type: "teach", title: "Kenali huruf-huruf ini", kind: "letters", letters: "ابتثجحخدذر" },
      { type: "quiz", kind: "name", letters: "ابتثجحخدذر", count: 6 },
      { type: "quiz", kind: "pick", letters: "ابتثجحخدذر", count: 6 },
      {
        type: "note",
        title: "Ingat",
        text: "Bahasa Arab ditulis dan dibaca dari kanan ke kiri.\n\nJika ada yang lupa, tidak apa-apa. Pelajaran bisa diulang kapan saja.",
      },
    ],
  },
  {
    id: "huruf-2",
    group: "Mengenal Huruf",
    title: "Huruf Hijaiyah 2",
    subtitle: "10 huruf berikutnya",
    steps: [
      {
        type: "note",
        title: "Lanjutan",
        text: "Beberapa huruf bentuknya mirip dan hanya berbeda pada titik. Perhatikan titiknya dengan tenang.",
      },
      { type: "teach", title: "Kenali huruf-huruf ini", kind: "letters", letters: "زسشصضطظعغف" },
      { type: "quiz", kind: "name", letters: "زسشصضطظعغف", count: 6 },
      { type: "quiz", kind: "pick", letters: "زسشصضطظعغف", count: 6 },
    ],
  },
  {
    id: "huruf-3",
    group: "Mengenal Huruf",
    title: "Huruf Hijaiyah 3",
    subtitle: "8 huruf terakhir",
    steps: [
      { type: "teach", title: "Kenali huruf-huruf ini", kind: "letters", letters: "قكلمنوهي" },
      { type: "quiz", kind: "name", letters: "قكلمنوهي", count: 6 },
      { type: "quiz", kind: "pick", letters: "قكلمنوهي", count: 6 },
      {
        type: "note",
        title: "Alhamdulillah",
        text: "Semua huruf hijaiyah sudah dikenalkan.\n\nBerikutnya kita belajar harakat: tanda kecil yang menentukan bunyi vokal.",
      },
    ],
  },

  {
    id: "mengingat-huruf",
    group: "Mengenal Huruf",
    title: "Cara Mengingat Huruf",
    subtitle: "Metode untuk usia 50+",
    steps: [
      {
        type: "note",
        title: "Mengingat dengan cara yang tepat",
        text: "Daya ingat tetap bisa dilatih di usia 50 tahun ke atas. Yang paling berpengaruh bukan bakat, tetapi caranya.\n\nLima cara yang paling didukung bukti penelitian:\n\n1. Kelompokkan huruf yang bentuknya mirip - sedikit demi sedikit.\n2. Hitung titiknya - bentuk sering sama, titik yang membedakan.\n3. Baca dengan suara keras sambil melihat huruf.\n4. Tulis di kertas - tangan ikut membantu ingatan.\n5. Uji diri sendiri, lalu ulangi berselang: besok, 3 hari, 7 hari, 21 hari.",
      },
      {
        type: "teach",
        title: "Kelompokkan huruf yang mirip",
        kind: "custom",
        items: [
          { arabic: "ب ت ث", main: "Badan sama", sub: "Ba 1 titik bawah · Ta 2 atas · Tsa 3 atas" },
          { arabic: "ج ح خ", main: "Badan sama", sub: "Ha tanpa titik · Jim 1 tengah · Kha 1 atas" },
          { arabic: "د ذ", main: "Badan sama", sub: "Dal tanpa titik · Dzal 1 titik atas" },
          { arabic: "ر ز", main: "Badan sama", sub: "Ra tanpa titik · Zai 1 titik atas" },
          { arabic: "س ش", main: "Badan sama", sub: "Sin tanpa titik · Syin 3 titik atas" },
          { arabic: "ص ض", main: "Badan sama", sub: "Shad tanpa titik · Dhad 1 titik atas" },
          { arabic: "ط ظ", main: "Badan sama", sub: "Tha tanpa titik · Zha 1 titik atas" },
          { arabic: "ع غ", main: "Badan sama", sub: "‘Ain tanpa titik · Ghain 1 titik atas" },
          { arabic: "ف ق", main: "Badan sama", sub: "Fa 1 titik atas · Qaf 2 titik atas" },
          { arabic: "ك ل م ن ه ي", main: "Bentuk khas", sub: "kenali satu per satu" },
        ],
      },
      { type: "quiz", kind: "dots", letters: "ابتثجحخدذرزسشصضطظعغفقكلمنهوي", count: 8 },
      { type: "quiz", kind: "name", letters: "ابتثجحخدذرزسشصضطظعغفقكلمنهوي", count: 8 },
      {
        type: "note",
        title: "Jadwal mengulang",
        text: "Mengulang di waktu yang tepat membuat ingatan bertahan jauh lebih lama daripada belajar sekali dalam waktu panjang.\n\nAplikasi ini menjadwalkan ulangan: besok, 3 hari, 7 hari, lalu 21 hari setelah selesai. Ulangan muncul di beranda. Anda juga boleh mengulang pelajaran kapan saja.\n\nTips: ucapkan huruf dengan keras, lalu tulis 3 kali di kertas.",
      },
    ],
  },

  {
    id: "makhraj",
    group: "Mengenal Huruf",
    title: "Tempat Keluar Huruf",
    subtitle: "Makhraj, dasar tajwid",
    steps: [
      {
        type: "note",
        title: "Kenapa makhraj penting?",
        text: "Setiap huruf keluar dari tempat tertentu di mulut, tenggorokan, atau bibir. Jika tempatnya tepat, bunyinya jelas dan tidak tertukar.\n\nContoh: ح keluar dari tengah tenggorokan, sedangkan ه dari pangkal tenggorokan. Keduanya sering tertukar.",
      },
      { type: "map", title: "Peta tempat keluar huruf" },
      {
        type: "teach",
        title: "Lima tempat utama",
        kind: "custom",
        items: [
          { arabic: "ا و ي", main: "Rongga mulut", sub: "huruf panjang (mad): a, uu, ii" },
          { arabic: "ء ه", main: "Pangkal tenggorokan", sub: "hamzah dan ha ringan" },
          { arabic: "ع ح", main: "Tengah tenggorokan", sub: "‘ain dan ha tebal" },
          { arabic: "غ خ", main: "Ujung tenggorokan", sub: "ghain dan kha" },
          { arabic: "ق ك ج ش ي ض ل ن ر ط د ت ص ز س ظ ذ ث", main: "Lidah", sub: "dari pangkal lidah sampai ujungnya" },
          { arabic: "ف و ب م", main: "Bibir", sub: "fa: bibir + gigi · ba, mim, wau: dua bibir" },
        ],
      },
      {
        type: "note",
        title: "Catatan",
        text: "Huruf و dan ي punya dua tempat: saat dibaca sebagai huruf panjang (mad) keluar dari rongga mulut; saat menjadi konsonan keluar dari bibir atau lidah.\n\nTidak perlu dihafal semua sekaligus. Latihan bersuara akan menampilkan tempat keluar untuk setiap huruf.",
      },
      { type: "quiz", kind: "makhraj", letters: "ابتثجحخدذرزسشصضطظعغفقكلمنهوي", count: 8 },
      {
        type: "note",
        title: "Latihan lagi",
        text: "Ingin latihan per huruf? Di beranda, buka Latihan bebas → Makhraj. Ucapkan huruf 3 kali sambil memperhatikan tempat keluarnya.\n\nUntuk merekam suara Anda sendiri, gunakan Latihan bebas → Bersuara.",
      },
    ],
  },

  /* ---------- 2. harakat ---------- */
  {
    id: "fathah",
    group: "Harakat (Baris)",
    title: "Fathah",
    subtitle: "Baris atas, bunyi “a”",
    steps: [
      {
        type: "note",
        title: "Apa itu harakat?",
        text: "Harakat adalah tanda kecil di atas atau di bawah huruf. Tanda inilah yang menentukan bunyinya.\n\nFathah adalah garis kecil di atas huruf, dibaca “a” seperti pada kata “bapak”.",
      },
      { type: "teach", title: "Baca huruf-huruf ini", kind: "syllables", harakat: "fathah", letters: "بتنمكس" },
      { type: "quiz", kind: "harakat", harakat: ["fathah"], letters: "بتنمكس", count: 6 },
    ],
  },
  {
    id: "kasrah",
    group: "Harakat (Baris)",
    title: "Kasrah",
    subtitle: "Baris bawah, bunyi “i”",
    steps: [
      {
        type: "note",
        title: "Kasrah",
        text: "Kasrah adalah garis kecil di bawah huruf, dibaca “i” seperti pada kata “ibu”.",
      },
      { type: "teach", title: "Baca huruf-huruf ini", kind: "syllables", harakat: "kasrah", letters: "جقلهير" },
      { type: "quiz", kind: "harakat", harakat: ["kasrah"], letters: "جقلهير", count: 6 },
    ],
  },
  {
    id: "dhammah",
    group: "Harakat (Baris)",
    title: "Dhammah",
    subtitle: "Baris depan, bunyi “u”",
    steps: [
      {
        type: "note",
        title: "Dhammah",
        text: "Dhammah adalah tanda seperti huruf w kecil di atas huruf, dibaca “u” seperti pada kata “buku”.",
      },
      { type: "teach", title: "Baca huruf-huruf ini", kind: "syllables", harakat: "dhammah", letters: "زفدعو" },
      { type: "quiz", kind: "harakat", harakat: ["dhammah"], letters: "زفدعو", count: 6 },
    ],
  },
  {
    id: "campuran-harakat",
    group: "Harakat (Baris)",
    title: "Campuran Harakat",
    subtitle: "Latihan ketiga harakat",
    steps: [
      {
        type: "note",
        title: "Sekarang dicampur",
        text: "Perhatikan tanda di atas atau di bawah huruf sebelum menjawab. Tidak perlu cepat - ketelitian lebih penting.",
      },
      {
        type: "quiz",
        kind: "harakat",
        harakat: ["fathah", "kasrah", "dhammah"],
        letters: "بتثجحخدذرزسشصضطظعغفقكلمنهوي",
        count: 10,
      },
      {
        type: "note",
        title: "Bagus",
        text: "Tiga harakat dasar sudah dilatih. Berikutnya kita belajar sukun, tanwin, mad, dan tasydid.",
      },
    ],
  },

  /* ---------- 3. sukun, tanwin, mad, tasydid, sambung ---------- */
  {
    id: "sukun",
    group: "Panjang, Sukun & Sambung",
    title: "Sukun",
    subtitle: "Huruf tanpa vokal",
    steps: [
      {
        type: "note",
        title: "Sukun",
        text: "Sukun adalah lingkaran kecil di atas huruf. Artinya huruf itu dibaca tanpa vokal dan menempel pada huruf sebelumnya.\n\nContoh: مِ + نْ dibaca “min”, bukan “mine”.",
      },
      {
        type: "teach",
        title: "Contoh huruf sukun",
        kind: "custom",
        items: [
          { arabic: "بَتْ", main: "bat", sub: "ba + ta sukun" },
          { arabic: "مِنْ", main: "min", sub: "mi + nun sukun" },
          { arabic: "قُمْ", main: "qum", sub: "qu + mim sukun" },
          { arabic: "عَنْ", main: "'an", sub: "‘a + nun sukun" },
          { arabic: "لَمْ", main: "lam", sub: "la + mim sukun" },
          { arabic: "كُنْ", main: "kun", sub: "ku + nun sukun" },
        ],
      },
      { type: "quiz", kind: "sukun", count: 8 },
      {
        type: "note",
        title: "Jangan ditambah “e”",
        text: "Bacalah dengan satu tarikan: min, qum, lam.\n\nJangan menjadi “mine”, “qume”, atau “lame”.",
      },
    ],
  },
  {
    id: "tanwin",
    group: "Panjang, Sukun & Sambung",
    title: "Tanwin",
    subtitle: "Bunyi “an”, “in”, “un”",
    steps: [
      {
        type: "note",
        title: "Tanwin",
        text: "Tanwin adalah harakat ganda di akhir kata. Bunyinya ditambah “n”.",
      },
      {
        type: "teach",
        title: "Tiga macam tanwin",
        kind: "custom",
        items: [
          { arabic: "بًا", main: "ban", sub: "tanwin fathah + alif" },
          { arabic: "بٍ", main: "bin", sub: "tanwin kasrah" },
          { arabic: "بٌ", main: "bun", sub: "tanwin dhammah" },
        ],
      },
      { type: "quiz", kind: "tanwin", count: 8 },
      {
        type: "note",
        title: "Ingat",
        text: "Tanwin fathah biasanya diikuti alif, seperti بًا.\n\nTanwin dibaca “n” di akhir kata.",
      },
    ],
  },
  {
    id: "mad",
    group: "Panjang, Sukun & Sambung",
    title: "Bunyi Panjang (Mad)",
    subtitle: "Dibaca dua kali lebih panjang",
    steps: [
      {
        type: "note",
        title: "Bunyi panjang",
        text: "Ada tiga huruf panjang (mad): ا, و, ي. Jika salah satunya mengikuti harakat yang sesuai, bunyinya dibaca dua kali lebih panjang.\n\nTidak perlu menghitung. Cukup tahan bunyinya dua kali lebih lama.",
      },
      {
        type: "teach",
        title: "Pendek dan panjang",
        kind: "custom",
        items: [
          { arabic: "بَ", main: "ba", sub: "pendek" },
          { arabic: "بَا", main: "baa", sub: "panjang (mad)" },
          { arabic: "بِ", main: "bi", sub: "pendek" },
          { arabic: "بِي", main: "bii", sub: "panjang (mad)" },
          { arabic: "بُ", main: "bu", sub: "pendek" },
          { arabic: "بُو", main: "buu", sub: "panjang (mad)" },
        ],
      },
      { type: "quiz", kind: "mad", count: 8 },
      {
        type: "note",
        title: "Sedikit lebih baik",
        text: "Panjang mad sekitar dua harakat. Lebih baik sedikit terlalu panjang daripada terlalu pendek.",
      },
    ],
  },
  {
    id: "tasydid",
    group: "Panjang, Sukun & Sambung",
    title: "Tasydid",
    subtitle: "Huruf ditekan dua kali",
    steps: [
      {
        type: "note",
        title: "Tasydid",
        text: "Tasydid adalah tanda seperti huruf w kecil di atas huruf. Artinya huruf itu dibaca dua kali, dengan tekanan.",
      },
      {
        type: "teach",
        title: "Contoh huruf bertasydid",
        kind: "custom",
        items: [
          { arabic: "إِنَّ", main: "inna", sub: "nun ditekan" },
          { arabic: "رَبِّ", main: "rabbi", sub: "ba ditekan" },
          { arabic: "جَنَّةٌ", main: "jannatun", sub: "nun ditekan" },
          { arabic: "مُحَمَّدٌ", main: "muhammadun", sub: "mim ditekan" },
          { arabic: "الَّذِي", main: "alladzi", sub: "lam ditekan" },
        ],
      },
      {
        type: "quiz",
        bank: [
          { prompt: "Bagaimana cara membacanya?", arabic: "إِنَّ", options: ["ina", "inna", "anna"], answer: "inna", explain: "Nun bertasydid dibaca dua kali: in-na." },
          { prompt: "Bagaimana cara membacanya?", arabic: "رَبِّ", options: ["rabi", "rabbi", "rubbi"], answer: "rabbi", explain: "Ba bertasydid: rab-bi." },
          { prompt: "Bagaimana cara membacanya?", arabic: "جَنَّةٌ", options: ["janatun", "jannatun", "jannatu"], answer: "jannatun", explain: "Nun bertasydid: jan-na-tun." },
          { prompt: "Bagaimana cara membacanya?", arabic: "مُحَمَّدٌ", options: ["muhamadun", "muhammadun", "mahmudun"], answer: "muhammadun", explain: "Mim bertasydid: mu-ham-ma-dun." },
          { prompt: "Bagaimana cara membacanya?", arabic: "الَّذِي", options: ["aladzi", "alladzi", "alladzii"], answer: "alladzi", explain: "Lam bertasydid: al-la-dzi." },
        ],
      },
      {
        type: "note",
        title: "Ingat",
        text: "Contoh: إِنَّ dibaca “in-na”, bukan “ina”.\n\nTekan huruf yang bertasydid.",
      },
    ],
  },
  {
    id: "sambung",
    group: "Panjang, Sukun & Sambung",
    title: "Huruf Bersambung",
    subtitle: "Huruf menyatu menjadi kata",
    steps: [
      {
        type: "note",
        title: "Huruf berubah bentuk",
        text: "Saat bersambung menjadi kata, bentuk huruf bisa berubah: di awal, di tengah, atau di akhir kata.\n\nAda enam huruf yang tidak mau bersambung ke huruf berikutnya: ا د ذ ر ز و.",
      },
      {
        type: "teach",
        title: "Bentuk huruf ba",
        kind: "custom",
        items: [
          { arabic: "بـ", main: "di awal", sub: "bersambung ke huruf sesudahnya" },
          { arabic: "ـبـ", main: "di tengah", sub: "disambung dari dua arah" },
          { arabic: "ـب", main: "di akhir", sub: "menempel pada huruf sebelumnya" },
        ],
      },
      { type: "teach", title: "Contoh kata bersambung", kind: "words", words: [0, 3, 5, 4] },
      { type: "quiz", kind: "word", words: [0, 2, 3, 5, 18, 4], count: 6 },
      {
        type: "note",
        title: "Tidak perlu menghafal",
        text: "Semua bentuk itu akan dikenali sendiri dengan sering membaca kata.",
      },
    ],
  },

  /* ---------- 4. kata & ayat ---------- */
  {
    id: "kata-1",
    group: "Membaca Kata & Ayat",
    title: "Kata Sederhana",
    subtitle: "Kata-kata sehari-hari",
    steps: [
      {
        type: "note",
        title: "Membaca kata utuh",
        text: "Sekarang kita membaca kata utuh. Perhatikan setiap harakat, lalu gabungkan.",
      },
      { type: "teach", title: "Baca kata-kata ini", kind: "words", words: [0, 1, 2, 3, 4, 5, 6, 7, 8] },
      { type: "quiz", kind: "word", words: [0, 1, 2, 3, 4, 5, 6, 7, 8], count: 8 },
    ],
  },
  {
    id: "kata-2",
    group: "Membaca Kata & Ayat",
    title: "Kata dengan Sukun & Panjang",
    subtitle: "Latihan gabungan",
    steps: [
      {
        type: "note",
        title: "Latihan gabungan",
        text: "Kata-kata ini memakai sukun, mad, tanwin, dan tasydid sekaligus. Baca pelan-pelan.",
      },
      { type: "teach", title: "Baca kata-kata ini", kind: "words", words: [9, 10, 11, 12, 13, 14, 15, 16, 17, 18] },
      { type: "quiz", kind: "word", words: [9, 10, 11, 12, 13, 14, 15, 16, 17, 18], count: 8 },
    ],
  },
  {
    id: "fatihah",
    group: "Membaca Kata & Ayat",
    title: "Surah Al-Fatihah",
    subtitle: "Membaca ayat sungguhan",
    steps: [
      {
        type: "note",
        title: "Saatnya membaca ayat",
        text: "Al-Fatihah adalah surah pertama dalam Al-Qur’an dan dibaca di setiap shalat.\n\nBaca pelan-pelan. Jika sudah selesai mencoba, buka cara membacanya.",
      },
      { type: "read", title: "Al-Fatihah ayat 1-4", note: "Baca dulu tanpa melihat cara bacanya.", surah: 1, startAyah: 1, verses: FATIHAH.slice(0, 4) },
      { type: "read", title: "Al-Fatihah ayat 5-7", surah: 1, startAyah: 5, verses: FATIHAH.slice(4) },
      {
        type: "note",
        title: "Bagus",
        text: "Membaca Al-Qur’an memang perlu latihan berulang. Ulangi surah ini beberapa kali di lain waktu.",
      },
    ],
  },
  {
    id: "surat-pendek",
    group: "Membaca Kata & Ayat",
    title: "Surah Pendek",
    subtitle: "Al-Ikhlas & An-Nas",
    steps: [
      { type: "read", title: "Surah Al-Ikhlas", note: "Baca pelan-pelan, lalu cocokkan dengan cara bacanya.", surah: 112, startAyah: 1, verses: IKHLAS },
      { type: "read", title: "Surah An-Nas", surah: 114, startAyah: 1, verses: ANNAS },
      {
        type: "note",
        title: "Alhamdulillah",
        text: "Teruslah berlatih dengan mushaf dan bimbingan guru.\n\nSemoga Allah memudahkan langkah Anda.",
      },
    ],
  },
];
