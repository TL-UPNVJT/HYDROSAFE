# HYDROSAFE

Pusat informasi air dan bahaya bawah tanah Kabupaten Bangkalan untuk warga, pemerintah desa, pelajar, dan peneliti.

Web: https://tl-upnvjt.github.io/HYDROSAFE/

> Web ini alat penapisan dan pencatatan, bukan alat prediksi. Peringatan resmi tetap berasal dari BPBD, Dinas ESDM, Badan Geologi, dan BMKG.

## Mengapa dibuat

- Pada 2026 tiga kecamatan di Bangkalan (Klampis, Modung, Labang) mencatat gas atau cairan diduga minyak keluar dari sumur bor.
- Sebanyak 57 desa terdampak kekeringan pada Oktober 2026, sehingga dorongan untuk mengebor tetap tinggi.
- Peta geologi yang tersedia terlalu kasar untuk menilai satu titik sumur, dan belum ada data uji gas yang terbuka untuk umum.

## Kerangka

| Tahap | Pertanyaan | Dasar | Halaman | Status |
|---|---|---|---|---|
| 1. Penapisan | Desa mana yang perlu diperiksa lebih dulu? | Berita kejadian, peta geologi | `desa.html`, `peta.html` | Tersedia, keyakinan rendah |
| 2. Mikrozonasi | Bagian desa mana yang berbahaya, dan sampai kedalaman berapa diperiksa? | Uji metana, pengamatan lapangan | `mikrozonasi.html` | Alat tersedia, data belum ada |
| 3. Sumber air | Air apa yang sesuai untuk zona itu? | Matriks keputusan, hujan rata-rata | `kajian.html`, `kalkulator.html` | Tersedia, belum ditinjau ahli |
| 4. Resapan | Di mana luapan hujan boleh diresapkan? | Peta gas, uji resap, muka air tanah | `kajian.html#resapan` | Penyaringan awal |
| 5. Penerimaan | Apakah warga bersedia beralih? | Kuesioner, wawancara | `kajian.html#warga` | Alat tersedia, belum ada responden |

## Yang berubah di versi 17

1. **Aturan merah diperbaiki.** Merah memerlukan bukti di desa itu sendiri: kejadian tercatat atau uji lapangan. Dekat atau satu kecamatan dengan kejadian hanya menghasilkan kuning. Hasilnya 3 rawan tinggi, 207 waspada, 71 belum cukup data (versi 16: 75, 149, 57).
2. **Cek risiko titik** (`risiko.html`): desa atau koordinat, kedalaman, faktor, langkah, sumber, dan tingkat kepercayaan.
3. **Dasbor** (`data.html#dasbor`): jumlah desa menurut status, kelengkapan data, sebaran, dan kedalaman kejadian.
4. **Sumber** (`sumber.html`): status verifikasi, temuan batas kedalaman, dan permohonan data ESDM.
5. **Peta:** titik survei air tanah, titik uji gas, dan sumber pada tiap kejadian.
6. **Data baru** di `data-bukti.js`. Jangan mengisi angka tanpa dokumen.

Batas kedalaman aman dari ESDM belum ditemukan, jadi web tidak menyebutkannya.

## Yang berubah di versi 16

1. **Peta tapak** di halaman Mikrozonasi: petak 1, 2, 5, atau 10 m di sekitar satu patokan, untuk gas metana dan tekanan.
2. **Perbandingan antartitik** menurut jarak, untuk menguji apakah gas sudah berbeda pada jarak 1 m.
3. Lembar lapangan, muat CSV, dan unduhan GeoJSON per petak. Contohnya memakai data simulasi yang diberi tanda.

## Yang berubah di versi 15

1. **Cek Sebelum Ngebor** di Beranda: pilih desa dan rencana kedalaman, lalu lihat status dan langkahnya.
2. **Panel alat pantau** (`alat.html`): metana, tekanan, dan air hujan. Memakai data simulasi yang diberi tanda sampai `dataAlat` di `pengaturan.js` diisi.
3. **Status warna:** merah rawan tinggi, kuning waspada, abu-abu belum cukup data. Hijau hanya untuk kotak mikrozonasi yang sudah diuji dan gasnya tidak terdeteksi.
4. **Status panen dan injeksi air hujan hari ini** di halaman Hujan.
5. **Lapor cepat** di Beranda dan tanda baru "Air sumur tiba-tiba hangat".
6. **Hujan harian 2016-2025** bisa diunduh dari halaman Data.

Web ini tidak memberi angka kedalaman aman karena belum ada uji gas yang mendukungnya.

## Yang berubah di versi 13

Versi 13 menggabungkan mikrozonasi (versi 12) dengan fitur untuk umum dan akademik.

1. **Beranda menurut peran:** warga, pemerintah desa, serta pelajar dan peneliti.
2. **Halaman Data:** ringkasan 18 kecamatan, penyaring 281 desa, uji asumsi, dan unduhan CSV serta GeoJSON dengan arti kolom.
3. **Tab Istilah** di halaman Metode.
4. "Cek desa" berganti nama menjadi "Profil desa".

Versi 14 memperbesar kembali peta mikrozonasi dan memperjelas kalimat pemicu geologi di Profil desa.

## Yang berubah di versi 11

1. **Halaman baru Mikrozonasi.** Desa dibagi menjadi kotak 250 atau 500 m. Kotak berwarna hanya kalau ada uji di dalamnya. Titik dapat dicatat, diunduh (CSV dan GeoJSON), dan dimuat kembali.
2. **Bahaya dan keyakinan data dipisah.** Setiap kotak menampilkan keduanya, beserta kedalaman yang sudah diperiksa.
3. **Kelas "Konsultasi dulu" menjadi abu-abu** dan diberi keterangan bahwa data belum cukup. Warna hijau toska sebelumnya mudah dibaca sebagai aman.
4. **Kejadian gas, minyak, dan air dibedakan** di peta dan cerita kejadian.
5. **Gunung lumpur Bujel Tasek ditampilkan** sebagai tanda gas alami. Tidak menambah skor.
6. **Resapan dipisah menjadi tiga alasan:** dicoret karena kerawanan gas, menunggu survei dan uji gas, dan perlu uji lapangan.
7. **Uji kepekaan ditambah empat baris** di halaman Metode.
8. **Status Sendang Dajah diperbarui:** api padam, tetapi pengamanan sumur belum selesai per 24 Desember 2026.

Rumus skor dan jumlah desa per kelas **tidak berubah**: 75 tunda, 149 survei dulu, 57 konsultasi dulu.

Versi 12 merapikan keterangan kotak di peta mikrozonasi.

## Hasil uji model penapisan

| Uji | Hasil |
|---|---|
| Kejadian yang disembunyikan dan dikenali kembali | 0 dari 3 |
| Pemicu patahan ditiadakan | 111 dari 281 desa berubah (40%) |
| Batas kejadian 3 dan 10 km | 103 desa berubah (37%) |
| Satu kecamatan ikut merah | 49 desa berubah (17%) |
| Kejadian minyak tidak dihitung | 29 desa berubah (10%) |
| Gunung lumpur ikut dihitung | 2 desa berubah (1%) |

Model belum mampu mengenali lokasi baru. Karena itu uji lapangan pada tahap 2 diperlukan.

## Menambah hasil uji lapangan

1. Catat titik di halaman Mikrozonasi, lalu unduh CSV.
2. Minta ahli atau petugas memeriksa hasilnya.
3. Salin titik yang disetujui ke `data-mikrozonasi.js`. Contoh bentuknya ada di berkas itu.
4. Bulatkan koordinat menjadi tiga angka di belakang koma dan minta izin pemilik sumur, karena berkas ini terbuka untuk umum.
5. Naikkan nomor versi `?v=` di semua berkas HTML dan `sw.js`, serta nama `hydrosafe-16` di `sw.js`.

Hasil yang diterbitkan hanya bisa menaikkan kehati-hatian rekomendasi desa. Hasil "tidak terdeteksi" tidak pernah melonggarkannya.

## Yang belum ada

Data uji metana, komposisi gas dan isotop, peta lipatan antiklin, kejadian sebelum 2026, penilaian AHP oleh ahli, dan tinjauan ahli atas batas keyakinan data.

## Lisensi dan sumber

Lihat `LISENSI.txt` dan bagian Sumber data di `metode.html`.
