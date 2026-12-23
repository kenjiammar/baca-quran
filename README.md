# Baca Qur'an

Versi online (GitHub Pages): https://kenjiammar.github.io/baca-quran/

Aplikasi web sederhana untuk belajar membaca Al-Qur'an, dirancang ramah untuk usia 50 tahun ke atas: tulisan besar, tombol lebar, kontras tinggi, dan langkah yang pendek-pendek.

## Cara membuka

- Langsung: buka `index.html` dengan browser (klik dua kali).
- Atau lewat server lokal:

```sh
cd ~/vault/www/islami/baca
python3 -m http.server 8123
# lalu buka http://127.0.0.1:8123
```

Tidak perlu internet untuk belajar. Koneksi hanya dipakai untuk memuat font Arab (Amiri) dari Google Fonts dan untuk memutar suara ayat dari qari; jika offline, font bawaan perangkat yang dipakai.

## Isi pelajaran (18 pelajaran)

1. **Mengenal huruf** - 28 huruf hijaiyah dibagi 3 pelajaran, ditambah **Cara Mengingat Huruf** dan **Tempat Keluar Huruf (makhraj)**.
2. **Harakat** - fathah, kasrah, dhammah, lalu campuran.
3. **Panjang, sukun & sambung** - sukun, tanwin, mad, tasydid, huruf bersambung.
4. **Membaca kata & ayat** - kata sehari-hari, lalu Surah Al-Fatihah, Al-Ikhlas, dan An-Nas.

## Suara

- **Huruf, harakat, dan kata**: rekaman tersimpan di folder `audio/` - tidak perlu internet.
- **Ayat Al-Qur'an**: rekaman qari Syaikh Mahmoud Khalil Al-Husary, juga tersimpan di `audio/ayat/`.
- Beberapa contoh tajwid (mad, tanwin, tasydid) memakai suara Arab bawaan perangkat bila tersedia.

Semua media ada di dalam repo, jadi aplikasi bisa dipakai sepenuhnya tanpa internet setelah dibuka.

## Latihan bersuara

Dari beranda, pilih **Latihan bebas → Bersuara**. Di sana Anda bisa:

- melihat contoh bacaan (kata atau ayat pendek) dan mendengarkan contohnya,
- **merekam suara sendiri**, lalu memutar ulang untuk dibandingkan,
- memakai **Periksa bacaan (otomatis)** bila browser mendukung pengenalan suara: komputer menampilkan kata yang dikenali dan menandai bagian yang belum tepat,
- membuka **Tempat keluar huruf** untuk setiap huruf pada bacaan tersebut.

Yang penting jujur: penilaian otomatis hanya membandingkan kata yang dikenali komputer. Ia **belum bisa menilai tajwid, panjang-pendek, atau makhraj secara tepat**. Untuk koreksi yang benar, gunakan contoh qari, panduan makhraj, dan bimbingan guru.

Rekaman tidak dikirim ke mana-mana; hanya tersimpan sementara di perangkat selama halaman terbuka.

## Latihan menulis

Pilih **Menulis** di beranda. Huruf contoh ditampilkan besar di kanvas; tebalkan dengan jari atau mouse, lalu sembunyikan contoh dan coba dari ingatan. Huruf bisa dipilih lewat daftar atau tombol sebelumnya/berikutnya.

## Hafalan adaptif

Latihan **Hafalan** mencatat huruf yang pernah salah dan lebih sering menanyakannya lagi - nama, bentuk, jumlah titik, makhraj, atau harakatnya. Cocok untuk sesi pendek 10-15 menit sehari.

## Latihan makhraj

Pilih **Makhraj** di beranda untuk latihan per huruf: huruf besar, tempat keluar, contoh suara (jika perangkat punya suara Arab), dan hitungan 3 kali ucapan. Bisa disaring per area: tenggorokan, lidah, bibir, atau rongga.

## Metode mengingat (usia 50+)

Pelajaran "Cara Mengingat Huruf" memakai cara yang paling didukung bukti penelitian:

1. **Pengelompokan** - huruf yang bentuknya mirip dipelajari bersama.
2. **Menghitung titik** - bentuk sama, titik yang membedakan.
3. **Ulangi berselang (spaced repetition)** - ulangan terjadwal: besok, 3 hari, 7 hari, 21 hari, 45 hari. Jadwal ulangan muncul di beranda.
4. **Uji diri sendiri (active recall)** - latihan menjawab, bukan hanya membaca.
5. **Multisensori** - lihat, dengar, ucapkan keras, dan tulis di kertas.
6. **Sesi pendek tanpa tekanan** - tanpa batas waktu dan tanpa nilai.

Setiap pelajaran berisi penjelasan singkat, contoh, dan latihan pilihan ganda. Progres tersimpan otomatis di browser (localStorage), jadi bisa dilanjutkan kapan saja. Ada juga **latihan bebas** untuk huruf, harakat, dan kata, serta **latihan bersuara**.

## Ramah usia 50+

- Tombol **A− / A+** di kanan atas untuk memperbesar atau memperkecil semua tulisan.
- Tulisan Arab besar, tombol jawaban lebar, dan sedikit teks per layar.
- Tanpa batas waktu dan tanpa nilai yang harus dikejar; boleh mengulang sesuka hati.

## Struktur

```
baca/
├── index.html   # kerangka halaman
├── style.css    # tampilan
├── data.js      # huruf, harakat, kata, ayat, susunan pelajaran
├── app.js       # logika latihan, soal, dan penyimpanan progres
└── audio/       # rekaman huruf, harakat, kata, dan ayat
```

Ingin menambah pelajaran? Tambahkan objek ke array `LESSONS` di `data.js` mengikuti pola yang sudah ada.

## Catatan

Aplikasi ini alat bantu latihan. Belajar membaca Al-Qur'an sebaiknya tetap bersama guru atau dengan mendengarkan qari agar pelafalan benar.
