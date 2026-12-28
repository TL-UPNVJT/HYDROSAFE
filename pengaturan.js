// PENGATURAN HYDROSAFE
// Tempel alamat server laporan (Google Apps Script) di antara tanda kutip.
// Contoh: "https://script.google.com/macros/s/AKfy.../exec"
// Dibiarkan kosong pun web tetap berjalan; laporan hanya tersimpan di perangkat pelapor.
window.HYDROSAFE_PENGATURAN = {
  serverLaporan: "",

  // Alamat data alat pantau (JSON), misalnya dari Firebase Realtime Database.
  // Contoh: "https://nama-proyek-default-rtdb.asia-southeast1.firebasedatabase.app/alat.json"
  // Dibiarkan kosong: halaman Alat pantau memakai DATA SIMULASI yang diberi tanda jelas.
  // Jangan menaruh kunci rahasia di sini karena berkas ini bisa dibaca siapa pun.
  dataAlat: ""
};
