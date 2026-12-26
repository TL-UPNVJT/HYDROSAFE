(function(){
"use strict";
var $=function(i){return document.getElementById(i)},K=HS_KEJADIAN,F=HS_KEC.features,T=HS.TINGKAT,titik=null,pin=null,peta=null,teksSalin="";
var fmt=function(n,d){return n.toLocaleString("id-ID",{maximumFractionDigits:d||0,minimumFractionDigits:d||0})};
F.slice().sort(function(a,b){return a.properties.nama<b.properties.nama?-1:1}).forEach(function(f){$("kec").add(new Option(f.properties.nama,f.properties.id))});
function kecDari(id){return F.filter(function(f){return f.properties.id===id})[0]}
function isiDesa(id){var s=$("desa");s.innerHTML="";s.disabled=!id;s.add(new Option(id?"Pilih desa":"Pilih kecamatan dulu",""));
 HS_DESA.forEach(function(d,i){if(d[1]===id)s.add(new Option(d[0],i))})}
$("kec").onchange=function(){isiDesa(this.value);titik=null;hapusPin();kosong();if(peta&&this.value){var p=kecDari(this.value).properties;peta.setView([p.lat,p.lng],11)}};
$("desa").onchange=function(){if(this.value==="")return;var d=HS_DESA[this.value];try{localStorage.setItem("hs-desa",JSON.stringify([d[1],d[4]]))}catch(e){}
 pilih(d[2],d[3],d[1],"Desa/kelurahan "+d[0]+", Kecamatan "+kecDari(d[1]).properties.nama,"dari titik tengah desa")};
$("dalam").oninput=function(){gambarLog();if(titik)tampil()};
function kosong(){$("hasil").innerHTML='<div class="hasil"><h2>Pilih desamu</h2><p>Hasil cek dan alasannya akan muncul di sini.</p></div>'}
function hapusPin(){if(pin&&peta){peta.removeLayer(pin);pin=null}}
function pilih(lat,lng,kode,nama,cara){titik={lat:lat,lng:lng,kode:kode,nama:nama,cara:cara};
 if(peta){hapusPin();pin=L.circleMarker([lat,lng],{radius:11,color:"#0B6A88",weight:4,fill:false,interactive:false}).addTo(peta);peta.setView([lat,lng],Math.max(peta.getZoom(),11))}
 tampil()}
function pilihBebas(lat,lng,cara){var f=F.filter(function(x){return HS.dalamPoligon(lat,lng,x.geometry)})[0];
 if(!f){$("gpsinfo").textContent="Lokasi itu di luar Kabupaten Bangkalan. Versi ini baru mencakup Bangkalan.";return false}
 $("kec").value=f.properties.id;isiDesa(f.properties.id);pilih(lat,lng,f.properties.id,"Titik pilihan di Kecamatan "+f.properties.nama,cara);return true}
$("gps").onclick=function(){var i=$("gpsinfo");if(!navigator.geolocation){i.textContent="Perangkat ini tidak mendukung lokasi. Pilih desa dari daftar.";return}
 i.textContent="Mencari lokasi...";navigator.geolocation.getCurrentPosition(function(p){
  if(pilihBebas(p.coords.latitude,p.coords.longitude,"dari lokasi perangkat"))i.textContent="Lokasi ditemukan, ketelitian sekitar "+fmt(p.coords.accuracy)+" meter.";
 },function(){i.textContent="Lokasi tidak bisa dibaca. Izinkan akses lokasi, atau pilih desa dari daftar."},{timeout:15000})};
var saran={
tinggi:["Jangan mulai mengebor sebelum berkonsultasi dengan pemerintah desa, BPBD Bangkalan, dan Dinas ESDM Jawa Timur.","Minta pemeriksaan bawah tanah oleh ahli, misalnya survei geolistrik dan penilaian geologi.","Dahulukan air hujan untuk minum dan memasak."],
sedang:["Konsultasikan rencana pengeboran dengan pemerintah desa dan Dinas ESDM Jawa Timur.","Tanyakan kepada tetangga apakah sumur mereka pernah berbau gas atau bergelembung.","Pastikan juru bor punya alat pendeteksi gas dan rencana berhenti."],
kurang:["Data belum menunjukkan kerawanan tinggi, tetap konsultasi sebelum mengebor.","Tidak adanya laporan bukan bukti bahwa tidak ada gas.","Tanyakan riwayat sumur di sekitar lokasi kepada warga dan pemerintah desa."]};
function tampil(){var s=HS.skor(titik.lat,titik.lng,titik.kode,K,HS_TETANGGA),t=T[s.tingkat],k=s.terdekat,d=parseFloat($("dalam").value);
 var rj=s.skorJarak===2?"sampai 5 km":s.skorJarak===1?"5 sampai 15 km":"lebih dari 15 km";
 var rr=s.skorRiwayat===2?"Ada kejadian di kecamatan ini":s.skorRiwayat===1?"Ada kejadian di kecamatan tetangga":"Belum ada kejadian tercatat di kecamatan ini dan tetangganya";
 var dt="";if(d>0){var sama=K.filter(function(x){return x.gas&&x.dalam<=d}).length;
  dt='<div class="catatan"><h3>Rencana '+fmt(d)+' meter</h3><p>'+(sama?sama+" dari 6 kejadian gas atau minyak pada 2026 terjadi pada kedalaman itu atau lebih dangkal.":"Lebih dangkal daripada semua kejadian yang tercatat, tetapi ini belum berarti bebas gas.")+" Kedalaman tidak menambah atau mengurangi skor.</p></div>"}
 $("hasil").innerHTML='<div class="hasil '+s.tingkat+'"><p class="bantu">'+titik.nama+'</p><h2>'+t.teks+'</h2><p>Skor '+s.total+' dari 4, dihitung '+titik.cara+'.</p></div>'+
 '<table class="skor"><thead><tr><th>Alasan</th><th>Skor</th></tr></thead><tbody><tr><td>Kejadian terdekat '+(s.jarak<.5?'di desa ini':fmt(s.jarak,1)+' km')+': '+k.desa+', '+k.kec+' ('+rj+')</td><td>'+s.skorJarak+' dari 2</td></tr><tr><td>'+rr+'</td><td>'+s.skorRiwayat+' dari 2</td></tr><tr><td>Kondisi geologi bawah tanah</td><td>Belum dinilai</td></tr></tbody></table>'+dt+
 '<h3>Yang sebaiknya dilakukan</h3><ul>'+saran[s.tingkat].map(function(x){return"<li>"+x+"</li>"}).join("")+'</ul>'+
 '<h3>Imbuhan air tanah</h3><p>'+(s.tingkat==="kurang"?"Belum bisa dinilai dari web ini. Perlu uji lapisan tanah, mutu air, dan izin.":"Jangan dilakukan sebelum ada kajian ahli. Risikonya meliputi perubahan tekanan, perpindahan gas, dan mutu air.")+'</p>'+
 '<p><a href="sumur.html">Buka daftar persiapan sumur</a></p><p><a href="cuaca.html">Pantau hujan di desamu</a> atau <a href="kalkulator.html">hitung ukuran tandon</a></p><button type="button" class="kedua" id="salin">Salin hasil untuk konsultasi</button><p class="bantu" id="salininfo" role="status"></p>';
 teksSalin="Hasil cek HYDROSAFE (data per "+HS_DIPERBARUI+")\nLokasi: "+titik.nama+"\nTingkat: "+t.teks+" (skor "+s.total+" dari 4, geologi belum dinilai)\nKejadian terdekat: "+k.desa+", "+k.kec+", "+fmt(s.jarak,1)+" km"+(d>0?"\nRencana kedalaman: "+fmt(d)+" m":"")+"\nIni penapisan awal, bukan prediksi. Mohon arahan sebelum pengeboran.";
 $("salin").onclick=function(){var i=$("salininfo"),ok=function(){i.textContent="Hasil sudah disalin. Tempel di WhatsApp atau surat."},no=function(){i.innerHTML="";var a=document.createElement("textarea");a.value=teksSalin;a.rows=7;a.style.width="100%";i.appendChild(a);a.select()};
  if(navigator.clipboard)navigator.clipboard.writeText(teksSalin).then(ok,no);else no()}}
function gambarLog(){var d=parseFloat($("dalam").value),H=432,y0=36,W=$("log").clientWidth<480?390:520,sk=2.6,Y=function(m){return y0+m*sk};
 var s='<svg class="logbor" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Kedalaman keluarnya gas: 20, 42, 51, 100, 105, dan 130 meter"><rect x="62" y="'+y0+'" width="46" height="'+(150*sk)+'" fill="#EAF1F2"/><rect x="78" y="'+y0+'" width="14" height="'+(130*sk)+'" fill="#0B6A88"/><line x1="62" x2="'+(W-4)+'" y1="'+y0+'" y2="'+y0+'" stroke="#10323A" stroke-width="2"/><text x="62" y="24">Permukaan tanah</text>';
 [0,50,100,150].forEach(function(m){s+='<text x="50" y="'+(Y(m)+5)+'" text-anchor="end">'+m+' m</text>'});
 K.filter(function(k){return k.gas}).sort(function(a,b){return a.dalam-b.dalam}).forEach(function(k){var y=Y(k.dalam),ty=y+(k.id==="modung"?-3:k.id==="klampis"?9:5);
  s+='<circle cx="85" cy="'+y+'" r="7" fill="#A93226" stroke="#fff" stroke-width="2"/><line x1="94" x2="122" y1="'+y+'" y2="'+(ty-5)+'" stroke="#7D9298"/><text x="126" y="'+ty+'"><tspan class="tebal">'+k.dalamTeks+'</tspan> '+k.desa+', '+k.kab+'</text>'});
 if(d>0){var m=Math.min(d,150),y=Y(m);s+='<line x1="62" x2="'+(W-4)+'" y1="'+y+'" y2="'+y+'" stroke="#10323A" stroke-width="2" stroke-dasharray="6 4"/><line x1="'+(W-160)+'" x2="'+(W-124)+'" y1="19" y2="19" stroke="#10323A" stroke-width="2" stroke-dasharray="6 4"/><text class="tebal" x="'+(W-4)+'" y="24" text-anchor="end">Rencana '+fmt(d)+' m</text>'}
 $("log").innerHTML=s+"</svg>"}
gambarLog();
$("tanda").onchange=function(){var n=this.querySelectorAll("input:checked").length;$("bahaya").innerHTML=n?'<div class="bahaya"><h3>Hentikan pengeboran sekarang</h3><ol><li>Jauhkan semua orang dari lubang bor.</li><li>Jangan merokok, menyalakan api, atau menyalakan dan mematikan alat listrik di dekat lubang.</li><li>Dari tempat yang jauh, hubungi pemerintah desa, BPBD, pemadam kebakaran, atau polisi.</li><li>Jangan mendekat lagi sampai petugas mengizinkan.</li></ol></div>':""};
function sumber(k){return k.sumber.map(function(s){return'<a href="'+s[1]+'" target="_blank" rel="noopener">'+s[0]+"</a>"}).join(", ")}
$("daftar").innerHTML=K.map(function(k){return"<article><h3>"+k.desa+", "+k.kec+", "+k.kab+"</h3><p><strong>"+k.tgl+", kedalaman "+k.dalamTeks+(k.gas?"":" (tanpa gas)")+"</strong></p><p>"+k.isi+"</p><p>"+k.status+'</p><p class="bantu">Sumber: '+sumber(k)+"</p></article>"}).join("");
if(!window.L){$("peta").innerHTML='<p style="padding:20px">Peta tidak bisa dimuat. Cek lokasi lewat daftar desa tetap berfungsi.</p>';return}
peta=L.map("peta",{scrollWheelZoom:false,zoomSnap:.25,zoomDelta:.5,minZoom:9,maxZoom:14}).setView([-7.04,112.93],10); // zoom dibatasi supaya peta tidak tampak lebih teliti dari datanya
var gagal=0,ada=false,ubin=L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:14,attribution:'&copy; kontributor <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(peta);
ubin.on("tileload",function(){ada=true});ubin.on("tileerror",function(){if(++gagal===3&&!ada)$("petainfo").textContent="Peta dasar sedang tidak bisa dimuat. Warna kecamatan, titik kejadian, dan cek desa tetap berfungsi."});
var zona=L.geoJSON(HS_KEC,{style:function(f){var p=f.properties;p.t=HS.skor(p.lat,p.lng,p.id,K,HS_TETANGGA).tingkat;return{color:"#fff",weight:2,fillColor:T[p.t].warna,fillOpacity:.5}},
 onEachFeature:function(f,l){l.on("click",function(e){if(pilihBebas(e.latlng.lat,e.latlng.lng,"dari titik yang kamu tekan")){var s=HS.skor(e.latlng.lat,e.latlng.lng,titik.kode,K,HS_TETANGGA);L.popup().setLatLng(e.latlng).setContent("<strong>"+T[s.tingkat].teks+"</strong><p>Kecamatan "+f.properties.nama+', skor '+s.total+' dari 4</p><p><a href="#hasil">Lihat alasan dan saran</a></p>').openOn(peta)}})}}).addTo(peta);
var nama=L.layerGroup();F.forEach(function(f){var p=f.properties;L.tooltip({permanent:true,direction:"center",className:"nama-kec",interactive:false}).setLatLng([p.lat,p.lng]).setContent(p.nama+"<small>"+T[p.t].pendek+"</small>").addTo(nama)});
function label(){if(peta.getZoom()>=9.5)nama.addTo(peta);else peta.removeLayer(nama)}
peta.on("zoomend",label);
K.forEach(function(k){L.circleMarker([k.lat,k.lng],{radius:8,color:k.gas?"#fff":"#10323A",weight:2,fillColor:k.gas?"#10323A":"#fff",fillOpacity:1}).bindPopup("<strong>"+k.desa+", "+k.kec+"</strong><p>"+k.tgl+", "+k.dalamTeks+"</p><p>"+k.isi+"</p><p>Titik tengah desa, bukan lokasi sumur.</p>").addTo(peta)});
peta.fitBounds(zona.getBounds(),{padding:[4,4]});label();
})();
