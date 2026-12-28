// Semua rumus HYDROSAFE ada di file ini, dipakai bersama oleh ketiga halaman.
(function(g){
"use strict";
function jarak(a,b,c,d){var r=Math.PI/180,x=Math.sin((c-a)*r/2),y=Math.sin((d-b)*r/2);
 return 12742*Math.asin(Math.sqrt(x*x+Math.cos(a*r)*Math.cos(c*r)*y*y));}
var BAKU={dekat:5,sedang:15,pemicu:2};
var TINGKAT={
 tinggi:{teks:"Kerawanan awal lebih tinggi",pendek:"Lebih tinggi",warna:"#D3412E"},
 sedang:{teks:"Kerawanan awal sedang",pendek:"Sedang",warna:"#F2A31B"},
 kurang:{teks:"Data belum cukup",pendek:"Data belum cukup",warna:"#93A5AA"}};
// Skor satu titik. kode = kode kecamatan, nama = nama desa yang memuat titik.
// Versi 17: merah hanya kalau ada kejadian tercatat DI DESA ITU. Dekat atau satu kecamatan saja tidak cukup.
function skor(lat,lng,kode,kejadian,o,nama){
 o=o||BAKU; var terdekat=null,jk=Infinity,riw=0;
 kejadian.forEach(function(k){ if(!k.gas)return;
  var j=jarak(lat,lng,k.lat,k.lng); if(j<jk){jk=j;terdekat=k;}
  if(k.kode&&k.kode===kode&&(k.desa===nama||o.sekecamatan))riw=2;});
 var sj=jk<=o.dekat?2:jk<=o.sedang?1:0;
 return {jarak:jk,terdekat:terdekat,skorJarak:sj,skorRiwayat:riw,total:sj+riw,
  tingkat:riw?"tinggi":sj?"sedang":"kurang"};}
function dalamPoligon(lat,lng,geom){
 var ps=geom.type==="Polygon"?[geom.coordinates]:geom.coordinates;
 return ps.some(function(poly){var masuk=false; poly.forEach(function(ring){
  for(var i=0,j=ring.length-1;i<ring.length;j=i++){var a=ring[i],b=ring[j];
   if((a[1]>lat)!==(b[1]>lat)&&lng<(b[0]-a[0])*(lat-a[1])/(b[1]-a[1])+a[0])masuk=!masuk;}});return masuk;});}
// ---- Algoritma rekomendasi (5 langkah) ----
var REK={
 tunda:{status:"Rawan tinggi",teks:"Tunda pengeboran",pendek:"Tunda",warna:"#D3412E",arti:"Minta kajian ahli dulu dan pakai sumber air lain."},
 survei:{status:"Waspada",teks:"Survei geologi dulu",pendek:"Survei dulu",warna:"#F2A31B",arti:"Jangan mengebor sebelum ada pemeriksaan bawah tanah."},
 konsultasi:{status:"Belum cukup data",teks:"Konsultasi dulu",pendek:"Konsultasi",warna:"#8799A0",arti:"Data belum cukup untuk menilai desa ini. Ini bukan tanda aman. Konsultasi dengan pemerintah desa dan ESDM sebelum mengebor."}};
function jarakGaris(lat,lng,garis){var kx=111.32*Math.cos(lat*Math.PI/180),ky=110.57,m=Infinity;
 for(var i=1;i<garis.length;i++){var ax=(garis[i-1][1]-lng)*kx,ay=(garis[i-1][0]-lat)*ky,bx=(garis[i][1]-lng)*kx,by=(garis[i][0]-lat)*ky,dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,-(ax*dx+ay*dy)/(dx*dx+dy*dy||1)));m=Math.min(m,Math.hypot(ax+t*dx,ay+t*dy));}return m;}
function geologi(lat,lng,g){var f=g.geo.features.filter(function(x){return dalamPoligon(lat,lng,x.geometry);})[0],p=null,j=Infinity;
 g.patahan.forEach(function(x){var d=jarakGaris(lat,lng,x[1]);if(d<j){j=d;p=x[0];}});
 return {formasi:f?f.properties.nama:null,patahan:p,jarak:j,langka:dalamPoligon(lat,lng,g.langka)};}
function analisis(lat,lng,kode,data,o,nama){
 // Langkah 1: kerawanan gas awal dari kejadian yang sudah diketahui
 var gas=skor(lat,lng,kode,data.kejadian,o,nama),batas=o&&o.patahan||5,minimal=o&&o.pemicu||2;
 // Langkah 2: pemicu geologi. Tidak menambah skor gas, hanya menentukan perlu tidaknya survei
 var geo=geologi(lat,lng,data),pemicu=[];
 if(geo.jarak<=batas)pemicu.push("dekat patahan aktif");
 if(geo.formasi==="Formasi Ngrayong")pemicu.push("batuan Formasi Ngrayong di permukaan");
 // Langkah 3: air tanah. Akuifer langka berarti pengeboran berpeluang kecil mendapat air
 if(geo.langka)pemicu.push("akuifer langka");
 var kering=data.kering[kode],kelasKering=kering>.666?"tinggi":kering>.333?"sedang":"rendah";
 // Langkah 5: keputusan (langkah 4, bahaya alam lain, hanya menambah saran)
 var rek=gas.skorRiwayat?"tunda":gas.skorJarak===2||gas.skorJarak===1&&pemicu.length||pemicu.length>=minimal?"survei":"konsultasi";
 return {gas:gas,geo:geo,pemicu:pemicu,kering:kelasKering,rek:rek,hujan:rek!=="konsultasi"||geo.langka};}
// ---- Mikrozonasi: hasil uji lapangan per kotak ----
// Batas metana: Office of Surface Mining AS, dikutip USGS (2012). Bukan baku mutu Indonesia.
var BATAS_METANA={air:[10,28],udara:[3,5]};
function metana(j,n){var b=BATAS_METANA[j];return n>=b[1]?["Bahaya","Jauhkan semua sumber api, tinggalkan ruang tertutup, dan hubungi petugas."]:n>=b[0]?["Pantau ketat","Ventilasi tempat itu dan minta pemeriksaan ulang oleh petugas."]:n>0?["Metana terdeteksi","Di bawah batas pemantauan, tetapi tetap perlu uji berkala karena kadarnya bisa berubah."]:["Tidak terdeteksi","Ini hanya berlaku pada titik dan waktu uji."]}
var MIKRO={
 bahaya:{teks:"Bahaya terukur",warna:"#D3412E",arti:"Jangan mengebor dan jangan meresapkan air. Jauhkan sumber api dan laporkan kepada BPBD serta Dinas ESDM."},
 waspada:{teks:"Ada petunjuk gas",warna:"#F2A31B",arti:"Tunda pengeboran. Minta uji ulang dan penilaian ahli."},
 nihil:{teks:"Gas tidak terdeteksi",warna:"#3B9A5B",arti:"Hanya berlaku pada titik, waktu, dan kedalaman yang diuji. Tetap konsultasi dengan Dinas ESDM sebelum mengebor."},
 belum:{teks:"Belum diperiksa",warna:"#A9B7BC",arti:"Belum ada uji gas di kotak ini. Ini bukan tanda aman."}};
// Satu titik: {lat,lng,tgl,j:"air"|"udara",n:angka|null,dalam:meter|null,tanda:0|1|2,lab:true|false}. tanda 1 = bau atau gelembung, 2 = semburan atau api
function kelasTitik(p){var uji=typeof p.n==="number";
 if(p.tanda===2||uji&&p.n>=BATAS_METANA[p.j][1])return"bahaya";
 if(p.tanda===1||uji&&p.n>0)return"waspada";
 return uji?"nihil":"belum"}
// dalam = kedalaman yang dicapai semua uji (yang paling dangkal), supaya hasil tidak berlebihan.
// Satu kotak memakai kelas terberat dari titik di dalamnya. Kotak tanpa titik tidak diisi dari kotak tetangga.
// Keyakinan adalah asumsi kerja: rendah = 1 hari uji; sedang = 2 hari; tinggi = 3 hari atau lebih dan ada hasil laboratorium.
function kelasSel(titik){var u=["belum","nihil","waspada","bahaya"],k=0,hari={},lab=false,dalam=null;
 titik.forEach(function(p){k=Math.max(k,u.indexOf(kelasTitik(p)));if(typeof p.n==="number"){hari[p.tgl]=1;lab=lab||!!p.lab;if(typeof p.dalam==="number")dalam=dalam===null?p.dalam:Math.min(dalam,p.dalam)}});
 var h=Object.keys(hari).length;
 return{kelas:u[k],hari:h,lab:lab,dalam:dalam,titik:titik.length,yakin:h===0?"belum ada uji":h>=3&&lab?"tinggi":h>=2?"sedang":"rendah"}}
// Kotak bersisi m meter. Titik asal tetap, jadi nomor kotak sama walaupun desa yang dibuka berbeda.
var ASAL=[-7.3,112.6];
function langkah(m){return[m/110574,m/(111320*Math.cos(7.05*Math.PI/180))]}
function sel(lat,lng,m){var s=langkah(m),b=Math.floor((lat-ASAL[0])/s[0]),k=Math.floor((lng-ASAL[1])/s[1]);return{b:b,k:k,id:"K"+m+"-"+b+"-"+k}}
function kotakSel(b,k,m){var s=langkah(m),y=ASAL[0]+b*s[0],x=ASAL[1]+k*s[1];return{batas:[[y,x],[y+s[0],x+s[1]]],tengah:[y+s[0]/2,x+s[1]/2]}}
// ---- Panen air hujan ----
var HARI=[31,28,31,30,31,30,31,31,30,31,30,31];
var HUJAN_MM_HARI=[10.44,10.49,8.67,6.18,3.90,2.38,1.05,0.28,0.44,1.78,4.28,9.37]; // NASA POWER 2001-2025
var HUJAN=HUJAN_MM_HARI.map(function(v,i){return Math.round(v*HARI[i]);});
// 1 mm hujan di atap 1 m2 = 1 liter
function panen(luas,koef,hujan){return hujan.map(function(h){return luas*h*koef;});}
// Neraca tandon harian, 3 tahun; tahun pertama hanya pemanasan. Mengembalikan jumlah hari terpenuhi tahun terakhir.
function neraca(bulanan,butuh,tandon){var isi=0,ok=0,kurang=[0,0,0,0,0,0,0,0,0,0,0,0];
 for(var t=0;t<3;t++)for(var b=0;b<12;b++)for(var h=0;h<HARI[b];h++){
  isi=Math.min(tandon,isi+bulanan[b]/HARI[b]);
  if(isi>=butuh-1e-9){isi-=butuh;if(t===2)ok++;}else{isi=0;if(t===2)kurang[b]++;}}
 return {hari:ok,kurang:kurang};}
function tandonCukup(bulanan,butuh){
 for(var v=250;v<=60000;v+=250)if(neraca(bulanan,butuh,v).hari===365)return v; return null;}
var api={metana:metana,MIKRO:MIKRO,kelasTitik:kelasTitik,kelasSel:kelasSel,sel:sel,kotakSel:kotakSel,REK:REK,analisis:analisis,geologi:geologi,jarak:jarak,skor:skor,BAKU:BAKU,TINGKAT:TINGKAT,dalamPoligon:dalamPoligon,HARI:HARI,HUJAN:HUJAN,panen:panen,neraca:neraca,tandonCukup:tandonCukup};
g.HS=api; if(typeof module!=="undefined")module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
