// Kejadian pengeboran sumur di Madura sepanjang 2026, disusun dari laporan media.
// Titik = titik tengah wilayah desa, BUKAN rumah atau lokasi sumur warga.
// gas:true dihitung dalam skor. gas:false hanya ditampilkan.
// jenis: "gas", "minyak", atau "air". Hanya membedakan tampilan; pengaruhnya pada skor diuji di halaman Metode.
// Menambah kejadian: salin satu baris, ganti isinya, lalu naikkan nomor versi (?v=) di ketiga file html.
window.HS_DIPERBARUI = "26 Desember 2026";
window.HS_KEJADIAN = [
 {id:"labang", jenis:"gas", desa:"Sendang Dajah", kec:"Labang", kode:"12", kab:"Bangkalan", lat:-7.1146, lng:112.7855, tgl:"26 November 2026", dalam:130, dalamTeks:"125-130 m", gas:true,
  isi:"Air hangat dan lumpur keluar pada 24 November, lalu menjadi api setinggi sekitar 15 meter dua hari kemudian. Api padam 23 Desember setelah pemasangan penutup sumur.",
  status:"Api padam belum berarti lokasi aman. Pada 24 Desember warga masih dilarang mendekat karena pengamanan sumur belum selesai. Jenis gas masih diperdebatkan dan hasil uji kimia belum kami temukan.",
  sumber:[["Mata Madura","https://matamaduranews.com/28-hari-api-bangkalan-sumur-gas-padam/"],["Kompas.com","https://surabaya.kompas.com/read/2026/12/23/150406478/semburan-api-sumur-bor-di-bangkalan-berhasil-ditutup-setelah-3-kali"],["Radar Bangsa","https://radarbangsa.co.id/api-sumur-bor-bangkalan-padam-warga-labang-dilarang-mendekat/"]]},
 {id:"modung", jenis:"gas", desa:"Serabi Timur", kec:"Modung", kode:"16", kab:"Bangkalan", lat:-7.1839, lng:113.0250, tgl:"21 Juli 2026", dalam:100, dalamTeks:"100 m", gas:true,
  isi:"Tercium bau gas saat pemasangan pipa dan gas menyala ketika disulut. Air bercampur gas lalu menyembur saat pipa diangkat.",
  status:"Sehari kemudian dilaporkan tidak ada lagi tanda gas keluar.",
  sumber:[["Kompas.com","https://surabaya.kompas.com/read/2026/07/21/112843578/sentuh-kedalaman-100-meter-sumur-bor-di-bangkalan-keluarkan-gas"],["Bangsa Online","https://bangsaonline.com/berita/164651/sumur-bor-kedalaman-100-meter-di-bangkalan-keluarkan-gas-mudah-terbakar"]]},
 {id:"klampis", jenis:"minyak", desa:"Panyaksagan", kec:"Klampis", kode:"07", kab:"Bangkalan", lat:-6.9486, lng:112.9187, tgl:"8 Januari 2026", dalam:105, dalamTeks:"105 m", gas:true,
  isi:"Keluar cairan berbau gas yang diduga minyak bumi dan menyala saat disulut.",
  status:"Dinas ESDM Jatim mengambil sampel. Hasil ujinya belum kami temukan.",
  sumber:[["Kompas.com","https://surabaya.kompas.com/read/2026/01/08/170708178/bor-sumur-105-meter-warga-bangkalan-temukan-cairan-diduga-minyak-menyala"],["detikJatim","https://www.detik.com/jatim/berita/d-8326693/esdm-jatim-buka-suara-soal-sumur-keluar-minyak-tanah-di-bangkalan"]]},
 {id:"omben", jenis:"gas", desa:"Karang Gayam", kec:"Omben", kode:"", kab:"Sampang", lat:-7.0769, lng:113.3444, tgl:"6 Juli 2026", dalam:42, dalamTeks:"42 m", gas:true,
  isi:"Gas keluar dari lubang bor dan tersulut api setinggi sekitar satu meter.",
  status:"Lokasi diamankan polisi dan TNI.",
  sumber:[["Surya","https://surabaya.tribunnews.com/jawa-timur/1943793/semburan-gas-dari-sumur-bor-di-sampang-picu-kobaran-api"]]},
 {id:"banyuates", jenis:"gas", desa:"Planggaran Timur", kec:"Banyuates", kode:"", kab:"Sampang", lat:-6.9777, lng:113.1686, tgl:"14 Januari 2026", dalam:51, dalamTeks:"51-53 m", gas:true,
  isi:"Gas berbau menyengat keluar dari pipa bor dan dapat menyala. Media berbeda sehari dalam menyebut tanggalnya.",
  status:"Polisi berkoordinasi dengan ESDM.",
  sumber:[["Tribun Jatim","https://jatim.tribunnews.com/madura/530297/sumur-bor-di-sampang-keluarkan-gas-polisi-koordinasi-dengan-esdm"],["Suara Indonesia","https://suaraindonesia.co.id/news/peristiwa/6969e64de40b5/Warga-Sampang-Niat-Bor-Sumur-untuk-Kebutuhan-Pertanian-Malah-Keluar-Gas-Bumi"]]},
 {id:"pragaan", jenis:"gas", desa:"Karduluk", kec:"Pragaan", kode:"", kab:"Sumenep", lat:-7.0931, lng:113.7058, tgl:"26 Maret 2026", dalam:20, dalamTeks:"20 m", gas:true,
  isi:"Gas berbau menyengat keluar dan menyala saat disulut.",
  status:"Uji laboratorium pemerintah kabupaten menyatakan sumur mengandung gas. Pengeboran dihentikan.",
  sumber:[["Kompas.com","https://regional.kompas.com/read/2026/03/27/124643578/gas-menyengat-muncul-dari-sumur-bor-di-sumenep-tim-gabungan-bakal-lakukan"],["Salsabila FM","https://salsabilafm.com/article/uji-lab-keluar-pemkab-sumenep-hentikan-pengeboran-sumur-mengandung-gas"]]},
 {id:"jrangoan", jenis:"air", desa:"Jrangoan", kec:"Omben", kode:"", kab:"Sampang", lat:-7.1172, lng:113.2898, tgl:"5 Desember 2026", dalam:82, dalamTeks:"82 m", gas:false,
  isi:"Air menyembur setinggi 10-17 meter menurut laporan media.",
  status:"BPBD Sampang menyatakan semburan tidak mengandung gas, jadi tidak dihitung dalam skor.",
  sumber:[["Salsabila FM","https://salsabilafm.com/article/semburan-air-sumur-bor-mengecil-bpbd-sampang-alhamdulillah-tidak-mengandung-gas"]]}
];
// Tanda gas alami. Hanya ditampilkan di peta, tidak menambah skor. Titik = titik tengah desa.
window.HS_ALAMI = [
 {nama:"Gunung lumpur Bujel Tasek", desa:"Katol Barat", kec:"Geger", kode:"06", lat:-6.9932, lng:112.9853,
  isi:"Gunung lumpur aktif yang mengeluarkan lumpur bercampur gas di sumbu lipatan. Sumber berbeda menyebut desanya: Katol Barat atau Banyoning Laok.",
  sumber:[["Jusfarida dan Abdilbar, SEMITAN","https://ejurnal.itats.ac.id/semitan/article/view/1041"],["Istadi dkk., 2012","https://doi.org/10.5772/24944"]]}
];
