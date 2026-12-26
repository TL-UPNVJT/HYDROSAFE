(function(){
"use strict";
var $=function(i){return document.getElementById(i)},T=HS.TINGKAT,K=HS_KEJADIAN,F=HS_KEC.features;
var B=K.filter(function(k){return k.gas&&k.kode}),kena=0;
$("uji1").innerHTML="<table><thead><tr><th>Kejadian yang disembunyikan</th><th>Hasil model</th><th>Kejadian lain terdekat</th></tr></thead><tbody>"+B.map(function(k){var s=HS.skor(k.lat,k.lng,k.kode,K.filter(function(x){return x!==k}),HS_TETANGGA);if(s.tingkat==="tinggi")kena++;return"<tr><td>"+k.desa+", "+k.kec+"</td><td>"+T[s.tingkat].teks+"</td><td>"+s.jarak.toLocaleString("id-ID",{maximumFractionDigits:0})+" km</td></tr>"}).join("")+"</tbody></table>";
$("simpul1").innerHTML="<p><strong>"+kena+" dari "+B.length+" kejadian ditandai lebih tinggi.</strong> "+(kena===0?"Artinya, model ini tidak dapat menemukan lokasi baru. Ia hanya menunjukkan kedekatan dengan kejadian yang sudah diketahui, sehingga tidak boleh dipakai sebagai alat prediksi.":"Jumlah kejadian masih terlalu sedikit untuk menyimpulkan ketepatan model.")+"</p>";
var hit=function(o){return F.map(function(f){var p=f.properties;return HS.skor(p.lat,p.lng,p.id,K,HS_TETANGGA,o).tingkat})},a=hit();
$("uji2").innerHTML="<table><thead><tr><th>Perubahan asumsi</th><th>Kecamatan yang tingkatnya berubah</th></tr></thead><tbody>"+[["Batas jarak 3 dan 10 km",{dekat:3,sedang:10,bJarak:1,bRiwayat:1}],["Batas jarak 7 dan 20 km",{dekat:7,sedang:20,bJarak:1,bRiwayat:1}],["Bobot jarak dua kali lipat",{dekat:5,sedang:15,bJarak:2,bRiwayat:1}],["Bobot riwayat dua kali lipat",{dekat:5,sedang:15,bJarak:1,bRiwayat:2}]].map(function(u){var h=hit(u[1]),n=[];h.forEach(function(x,i){if(x!==a[i])n.push(F[i].properties.nama)});return"<tr><td>"+u[0]+"</td><td>"+n.length+" dari 18"+(n.length?": "+n.join(", "):"")+"</td></tr>"}).join("")+"</tbody></table>";
var c={tinggi:0,sedang:0,kurang:0};HS_DESA.forEach(function(d){c[HS.skor(d[2],d[3],d[1],K,HS_TETANGGA).tingkat]++});
$("sebar").textContent="Dari "+HS_DESA.length+" desa dan kelurahan, "+c.tinggi+" berada pada tingkat lebih tinggi, "+c.sedang+" sedang, dan "+c.kurang+" datanya belum cukup. Sebagian besar masuk tingkat sedang, jadi model ini masih kasar.";
})();
