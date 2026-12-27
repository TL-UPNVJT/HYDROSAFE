// Hasil uji lapangan yang SUDAH diperiksa pengelola dan boleh dilihat umum. Kosong = belum ada uji.
// Cara menambah: isi titik di halaman Mikrozonasi, unduh CSV, minta ahli memeriksa, lalu salin ke daftar di bawah.
// Privasi: bulatkan koordinat menjadi 3 angka di belakang koma (sekitar 100 m) dan minta izin pemilik sumur.
// Titik di sini hanya bisa menaikkan kehati-hatian rekomendasi desa, tidak pernah menurunkannya.
//
// Bentuk satu titik:
// {desa:"12.2011", lat:-7.115, lng:112.786, tgl:"2027-02-10", j:"air", n:0.4, dalam:30, tanda:0, lab:true}
//   desa  : kode kecamatan.kode desa, seperti di alamat desa.html?desa=12.2011
//   j     : "air" (metana terlarut, mg/L) atau "udara" (% volume)
//   n     : hasil uji. Tulis 0 kalau tidak terdeteksi, null kalau hanya diamati
//   dalam : kedalaman sumur yang diuji dalam meter, null kalau tidak diketahui
//   tanda : 0 tidak ada, 1 bau atau gelembung, 2 semburan atau api
//   lab   : true kalau diuji laboratorium
window.HS_MIKRO = [
];
