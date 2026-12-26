// Semua rumus HYDROSAFE ada di file ini, dipakai bersama oleh ketiga halaman.
(function(g){
"use strict";
function jarak(a,b,c,d){var r=Math.PI/180,x=Math.sin((c-a)*r/2),y=Math.sin((d-b)*r/2);
 return 12742*Math.asin(Math.sqrt(x*x+Math.cos(a*r)*Math.cos(c*r)*y*y));}
var BAKU={dekat:5,sedang:15,bJarak:1,bRiwayat:1};
var TINGKAT={
 tinggi:{teks:"Kerawanan awal lebih tinggi",pendek:"Lebih tinggi",warna:"#A93226"},
 sedang:{teks:"Kerawanan awal sedang",pendek:"Sedang",warna:"#D98E04"},
 kurang:{teks:"Data belum cukup",pendek:"Data belum cukup",warna:"#8C999D"}};
// Skor satu titik. kode = kode kecamatan Bangkalan ("01".."18").
function skor(lat,lng,kode,kejadian,tetangga,o){
 o=o||BAKU; var terdekat=null,jk=Infinity,riw=0;
 kejadian.forEach(function(k){ if(!k.gas)return;
  var j=jarak(lat,lng,k.lat,k.lng); if(j<jk){jk=j;terdekat=k;}
  if(k.kode&&k.kode===kode)riw=2; else if(k.kode&&(tetangga[kode]||[]).indexOf(k.kode)>=0)riw=Math.max(riw,1);});
 var sj=jk<=o.dekat?2:jk<=o.sedang?1:0;
 var p=(sj*o.bJarak+riw*o.bRiwayat)/(2*o.bJarak+2*o.bRiwayat);
 return {jarak:jk,terdekat:terdekat,skorJarak:sj,skorRiwayat:riw,total:sj+riw,
  tingkat:p>=0.75?"tinggi":p>0?"sedang":"kurang"};}
function dalamPoligon(lat,lng,geom){
 var ps=geom.type==="Polygon"?[geom.coordinates]:geom.coordinates;
 return ps.some(function(poly){var masuk=false; poly.forEach(function(ring){
  for(var i=0,j=ring.length-1;i<ring.length;j=i++){var a=ring[i],b=ring[j];
   if((a[1]>lat)!==(b[1]>lat)&&lng<(b[0]-a[0])*(lat-a[1])/(b[1]-a[1])+a[0])masuk=!masuk;}});return masuk;});}
// ---- Algoritma rekomendasi (5 langkah) ----
var REK={
 tunda:{teks:"Tunda pengeboran",pendek:"Tunda",warna:"#A93226",arti:"Minta kajian ahli dulu dan pakai sumber air lain."},
 survei:{teks:"Survei geologi dulu",pendek:"Survei dulu",warna:"#D98E04",arti:"Jangan mengebor sebelum ada pemeriksaan bawah tanah."},
 konsultasi:{teks:"Konsultasi dulu",pendek:"Konsultasi",warna:"#2F7F95",arti:"Data belum menunjukkan kerawanan tinggi, tetap konsultasi dengan pemerintah desa dan ESDM."}};
function jarakGaris(lat,lng,garis){var kx=111.32*Math.cos(lat*Math.PI/180),ky=110.57,m=Infinity;
 for(var i=1;i<garis.length;i++){var ax=(garis[i-1][1]-lng)*kx,ay=(garis[i-1][0]-lat)*ky,bx=(garis[i][1]-lng)*kx,by=(garis[i][0]-lat)*ky,dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,-(ax*dx+ay*dy)/(dx*dx+dy*dy||1)));m=Math.min(m,Math.hypot(ax+t*dx,ay+t*dy));}return m;}
function geologi(lat,lng,g){var f=g.geo.features.filter(function(x){return dalamPoligon(lat,lng,x.geometry);})[0],p=null,j=Infinity;
 g.patahan.forEach(function(x){var d=jarakGaris(lat,lng,x[1]);if(d<j){j=d;p=x[0];}});
 return {formasi:f?f.properties.nama:null,patahan:p,jarak:j,langka:dalamPoligon(lat,lng,g.langka)};}
function analisis(lat,lng,kode,data,o){
 // Langkah 1: kerawanan gas awal dari kejadian yang sudah diketahui
 var gas=skor(lat,lng,kode,data.kejadian,data.tetangga,o),batas=o&&o.patahan||5;
 // Langkah 2: pemicu geologi. Tidak menambah skor gas, hanya menentukan perlu tidaknya survei
 var geo=geologi(lat,lng,data),pemicu=[];
 if(geo.jarak<=batas)pemicu.push("dekat patahan aktif");
 if(geo.formasi==="Formasi Ngrayong")pemicu.push("batuan Formasi Ngrayong di permukaan");
 // Langkah 3: air tanah. Akuifer langka berarti pengeboran berpeluang kecil mendapat air
 if(geo.langka)pemicu.push("akuifer langka");
 var kering=data.kering[kode],kelasKering=kering>.666?"tinggi":kering>.333?"sedang":"rendah";
 // Langkah 5: keputusan (langkah 4, bahaya alam lain, hanya menambah saran)
 var rek=gas.tingkat==="tinggi"?"tunda":gas.tingkat==="sedang"&&pemicu.length?"survei":pemicu.length>1?"survei":"konsultasi";
 return {gas:gas,geo:geo,pemicu:pemicu,kering:kelasKering,rek:rek,hujan:rek!=="konsultasi"||geo.langka};}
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
var api={REK:REK,analisis:analisis,geologi:geologi,jarak:jarak,skor:skor,BAKU:BAKU,TINGKAT:TINGKAT,dalamPoligon:dalamPoligon,HARI:HARI,HUJAN:HUJAN,panen:panen,neraca:neraca,tandonCukup:tandonCukup};
g.HS=api; if(typeof module!=="undefined")module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
