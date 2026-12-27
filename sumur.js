(function(){
"use strict";
var $=function(i){return document.getElementById(i)},ambil=function(k){try{return JSON.parse(localStorage.getItem("hs-"+k))}catch(e){return null}},simpan=function(k,v){try{localStorage.setItem("hs-"+k,JSON.stringify(v));return true}catch(e){return false}};
var aman=function(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var TANDA=["Bau gas, belerang, atau minyak","Air bergelembung, mendesis, atau bergemuruh","Air hangat, lumpur, atau cairan keluar sendiri dari lubang","Alat pendeteksi gas berbunyi"];
var TAHAP=[
{nama:"1. Sebelum mengebor",siap:["Sudah berkonsultasi dengan pemerintah desa dan Dinas ESDM Jawa Timur","Sudah melihat hasil <a href=\"desa.html\">hasil cek desa</a> untuk desa ini","Sudah bertanya kepada tetangga tentang bau gas atau gelembung di sumur mereka","Sudah ada pemeriksaan bawah tanah oleh ahli, misalnya geolistrik","Juru bor tahu risiko gas dan menjelaskan alat serta rencana berhentinya","Titik bor jauh dari dapur, tungku, dan bangunan"],tanda:["Sumur tetangga berbau gas atau bergelembung","Pernah ada gas atau minyak keluar di sekitar lokasi"],
 stop:{judul:"Tunda pengeboran",langkah:["Jangan mulai mengebor.","Laporkan temuan ini kepada pemerintah desa dan Dinas ESDM Jawa Timur.","Tunggu pemeriksaan ahli sebelum memutuskan.","Pakai sumber air lain dulu, misalnya air hujan."]}},
{nama:"2. Saat mengebor",siap:["Alat pendeteksi gas metana menyala dan dijaga petugas terlatih","Tidak ada rokok, tungku, atau api di sekitar lubang","Warga dan anak-anak berada di luar area kerja","Jalan keluar tidak terhalang","Kedalaman dan jenis tanah dicatat secara rutin","Semua pekerja tahu siapa yang memberi perintah berhenti"],tanda:TANDA},
{nama:"3. Saat menguras",siap:["Juru bor hadir selama pengurasan","Pemakaian pompa besar dan kedalamannya sudah disetujui juru bor atau ahli","Muka air diukur sebelum dan selama dipompa","Alat pendeteksi gas metana tetap menyala","Tidak ada api, dan sambungan listrik berada jauh dari lubang","Warga berada di luar area kerja"],tanda:TANDA.concat(["Pompa mendadak mati atau air berhenti mengalir tanpa sebab jelas"])},
{nama:"4. Saat dipakai",siap:["Kepala sumur punya lubang udara ke luar ruangan","Sumur dan tandon tidak berada di ruang tertutup","Mutu air sudah diuji","Tidak ada api di dekat kepala sumur","Kondisi sumur dicatat paling sedikit sebulan sekali"],tanda:["Bau gas, belerang, atau minyak","Air keran menyembur-nyembur atau bergelembung","Air mendadak hangat, keruh, atau berlumpur","Tanaman di sekitar sumur mendadak layu"]}];
var STOP={judul:"Hentikan dan menjauh sekarang",langkah:["Jauhkan semua orang dari lubang.","Jangan menyulut api, merokok, atau menyalakan dan mematikan alat listrik di dekat lubang.","Jangan mencoba menutup lubang atau menarik pompa sendiri.","Dari tempat yang jauh, hubungi pemerintah desa, BPBD, pemadam kebakaran, atau polisi.","Jangan kembali sampai petugas mengizinkan."]};
var S=ambil("sumur");if(!S||!Array.isArray(S.siap)||S.siap.length!==4)S={t:0,siap:TAHAP.map(function(){return[]})};
var tanda=[[],[],[],[]]; // tanda bahaya sengaja tidak disimpan supaya selalu diperiksa ulang
$("tahap").innerHTML=TAHAP.map(function(t,i){return'<button type="button" data-i="'+i+'">'+t.nama+"</button>"}).join("");
$("tahap").onclick=function(e){var b=e.target.closest("button");if(!b)return;S.t=+b.dataset.i;simpan("sumur",S);gambar()};
function kotak(a,jenis,pilih){return'<div class="centang '+jenis+'">'+a.map(function(x,i){return'<label><input type="checkbox" data-j="'+jenis+'" data-n="'+i+'"'+(pilih.indexOf(i)>=0?" checked":"")+"><span>"+x+"</span></label>"}).join("")+"</div>"}
function gambar(){var t=TAHAP[S.t];document.querySelectorAll("#tahap button").forEach(function(b,i){b.setAttribute("aria-pressed",i===S.t)});
 $("isi").innerHTML="<h2>Tanda bahaya</h2><p>Periksa ini lebih dulu. Tandai kalau ada.</p>"+kotak(t.tanda,"tanda",tanda[S.t])+"<h2>Yang harus siap</h2><p>Tandai hanya yang benar-benar sudah dilakukan.</p>"+kotak(t.siap,"siap",S.siap[S.t]);putus()}
$("isi").onchange=function(e){var x=e.target,a=x.dataset.j==="tanda"?tanda[S.t]:S.siap[S.t],n=+x.dataset.n,i=a.indexOf(n);if(x.checked&&i<0)a.push(n);if(!x.checked&&i>=0)a.splice(i,1);simpan("sumur",S);putus();
 if(x.dataset.j==="tanda"&&x.checked)$("putusan").scrollIntoView({block:"nearest"})};
function putus(){var t=TAHAP[S.t],b=t.stop||STOP,k=t.siap.filter(function(_,i){return S.siap[S.t].indexOf(i)<0});
 $("putusan").innerHTML=tanda[S.t].length?'<div class="hasil tinggi"><h2>'+b.judul+"</h2><ol>"+b.langkah.map(function(x){return"<li>"+x+"</li>"}).join("")+"</ol></div>"+(window.U?'<p><button type="button" class="kedua" data-baca="#putusan .hasil" hidden>'+ikon("volume-2")+"Dengarkan</button></p>":""):
 k.length?'<div class="hasil sedang"><h2>'+(S.t===3?"Perlu dilengkapi":"Tunda dulu")+"</h2><p>"+k.length+" dari "+t.siap.length+" hal belum siap:</p><ul>"+k.map(function(x){return"<li>"+x+"</li>"}).join("")+"</ul></div>":
 '<div class="hasil cukup"><h2>Daftar tahap ini lengkap</h2><p>'+(S.t<3?"Bicarakan hasilnya dengan juru bor sebelum melanjutkan.":"Teruskan pemeriksaan rutin.")+" Ini bukan jaminan bebas gas. Berhenti begitu satu tanda bahaya muncul.</p></div>";if(window.U)U.siapBaca()}
gambar();
// ---- Catatan sumur ----
var KON=["Normal","Air keruh","Ada gelembung","Ada bau gas atau minyak","Air hangat atau lumpur keluar sendiri","Suara gemuruh atau desis"];
$("kondisi").innerHTML=KON.map(function(k,i){return'<option value="'+i+'">'+k+"</option>"}).join("");
var hariIni=function(){return new Date().toLocaleDateString("en-CA",{timeZone:"Asia/Jakarta"})};$("tgl").value=hariIni();$("tgl").max=hariIni();
var C=ambil("catatan");if(!Array.isArray(C))C=[];
var ang=function(i){var v=$(i).value;return v===""?null:+v},f=function(n){return n.toLocaleString("id-ID",{maximumFractionDigits:1})};
$("form").onsubmit=function(e){e.preventDefault();var c={t:$("tgl").value,d:ang("dalam"),m:ang("muka"),k:+$("kondisi").value,n:$("ket").value.trim().slice(0,160)};C.push(c);C.sort(function(a,b){return a.t<b.t?-1:a.t>b.t?1:0});
 var ok=simpan("catatan",C);$("pesan").innerHTML=c.k>=2?'<div class="bahaya"><h3>'+STOP.judul+"</h3><ol>"+STOP.langkah.map(function(x){return"<li>"+x+"</li>"}).join("")+"</ol></div>":"<p>"+(ok?"Catatan tersimpan.":"Catatan tidak bisa disimpan di perangkat ini. Unduh sebelum menutup halaman.")+"</p>";
 $("dalam").value=$("muka").value=$("ket").value="";$("kondisi").value=0;daftar()};
function daftar(){$("aksi").hidden=!C.length;var m=C.filter(function(c){return c.m!==null}),r="";
 if(m.length>1){var s=m[m.length-1].m-m[0].m;r=s>0?'<div class="catatan"><h3>Muka air turun '+f(s)+" meter sejak catatan pertama</h3><p>Artinya tekanan air yang menahan di dalam lubang berkurang sekitar "+f(s*.0981)+" bar. Tidak ada angka turun yang bisa disebut bebas risiko. Tunjukkan catatan ini kepada juru bor atau ahli.</p></div>":'<p class="bantu">Muka air tidak turun dibanding catatan pertama.</p>'}
 $("ringkas").innerHTML=r;
 $("daftar").innerHTML=C.length?"<table><thead><tr><th>Tanggal</th><th>Bor (m)</th><th>Muka air (m)</th><th>Kondisi</th></tr></thead><tbody>"+C.slice().reverse().map(function(c){return"<tr><td>"+aman(c.t.split("-").reverse().join("/"))+"</td><td>"+(c.d===null?"-":f(c.d))+"</td><td>"+(c.m===null?"-":f(c.m))+"</td><td>"+(c.k>=2?"<strong>"+KON[c.k]+"</strong>":KON[c.k]||"-")+(c.n?"<br>"+aman(c.n):"")+"</td></tr>"}).join("")+"</tbody></table>":'<p class="bantu">Belum ada catatan.</p>'}
$("unduh").onclick=function(){var q=function(s){s=String(s===null?"":s);if(/^[=+\-@]/.test(s))s="'"+s;return'"'+s.replace(/"/g,'""')+'"'},u=URL.createObjectURL(new Blob(["\ufeff"+[["Tanggal","Kedalaman bor (m)","Muka air (m)","Kondisi","Keterangan"]].concat(C.map(function(c){return[c.t,c.d,c.m,KON[c.k],c.n]})).map(function(r){return r.map(q).join(";")}).join("\r\n")],{type:"text/csv"})),a=document.createElement("a");a.href=u;a.download="catatan-sumur-hydrosafe.csv";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},2000)};
var yakin=0;$("hapus").onclick=function(){if(Date.now()-yakin>5000){yakin=Date.now();this.textContent="Tekan lagi untuk menghapus";var b=this;setTimeout(function(){b.textContent="Hapus semua"},5000);return}C=[];simpan("catatan",C);$("pesan").innerHTML="<p>Semua catatan dihapus.</p>";this.textContent="Hapus semua";yakin=0;daftar()};
daftar();
})();
