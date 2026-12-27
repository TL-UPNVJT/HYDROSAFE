(function(){
"use strict";
var $=function(i){return document.getElementById(i)},f=U.f,M=HS.MIKRO,TANDA=["Tidak ada","Bau atau gelembung","Semburan atau api"],hariIni=new Date().toLocaleDateString("en-CA",{timeZone:"Asia/Jakarta"});
// ---- Titik uji
function sah(p){return!!p&&typeof p.lat==="number"&&typeof p.lng==="number"&&isFinite(p.lat)&&isFinite(p.lng)&&U.desa(p.desa)>=0&&(p.j==="air"||p.j==="udara")&&(p.n===null||typeof p.n==="number"&&p.n>=0&&!(p.j==="udara"&&p.n>100))&&(p.dalam===null||typeof p.dalam==="number"&&p.dalam>=0&&p.dalam<=500)&&[0,1,2].indexOf(p.tanda)>=0&&/^\d{4}-\d\d-\d\d$/.test(p.tgl)&&!isNaN(Date.parse(p.tgl))&&p.tgl<=hariIni}
var milik=U.ambil("mikro");milik=(Array.isArray(milik)?milik:[]).filter(sah);
var umum=(window.HS_MIKRO||[]).filter(sah);
var q=/[?&]desa=(\d\d\.\d{4})/.exec(location.search),di=q?U.desa(q[1]):U.desaku();if(di<0)di=U.desa("12.2011");
var sisi=+U.ambil("sisi")===500?500:250,peta=null,lapis=null,pilih=null,SEL=[];
var kode=function(){return HS_DESA[di][1]+"."+HS_DESA[di][4]},semua=function(){return umum.concat(milik).filter(function(p){return p.desa===kode()})};
function simpan(){return U.simpan("mikro",milik)}
// Kotak masuk daftar kalau titik tengahnya di dalam desa, atau kalau ada titik uji di dalamnya
function hitung(){var c=U.cincin(di),geo={type:"MultiPolygon",coordinates:c.map(function(r){return[r.map(function(p){return[p[1],p[0]]})]})},s=90,n=-90,w=180,e=-180,isi={};
 c.forEach(function(r){r.forEach(function(p){s=Math.min(s,p[0]);n=Math.max(n,p[0]);w=Math.min(w,p[1]);e=Math.max(e,p[1])})});
 semua().forEach(function(p){var x=HS.sel(p.lat,p.lng,sisi);(isi[x.id]=isi[x.id]||{b:x.b,k:x.k,t:[]}).t.push(p)});
 var a=HS.sel(s,w,sisi),z=HS.sel(n,e,sisi);SEL=[];
 for(var b=a.b;b<=z.b;b++)for(var k=a.k;k<=z.k;k++){var id="K"+sisi+"-"+b+"-"+k,g=HS.kotakSel(b,k,sisi);if(isi[id]||HS.dalamPoligon(g.tengah[0],g.tengah[1],geo)){SEL.push({id:id,b:b,k:k,batas:g.batas,tengah:g.tengah,h:HS.kelasSel(isi[id]?isi[id].t:[]),t:isi[id]?isi[id].t:[]});delete isi[id]}}
 Object.keys(isi).forEach(function(id){var x=isi[id],g=HS.kotakSel(x.b,x.k,sisi);SEL.push({id:id,b:x.b,k:x.k,batas:g.batas,tengah:g.tengah,h:HS.kelasSel(x.t),t:x.t})})}
function hasil(t){return t.n===null?"hanya diamati":t.n===0?"tidak terdeteksi":f(t.n,2)+(t.j==="udara"?"% di udara":" mg/L dalam air")}
function kalimat(h){var x="<b>"+M[h.kelas].teks+(h.kelas==="nihil"&&h.dalam!==null?" sampai "+f(h.dalam,1)+" m":"")+".</b> "+M[h.kelas].arti;
 if(h.kelas==="nihil")x+=h.dalam===null?" Kedalaman uji tidak dicatat, jadi hasil ini belum bisa dipakai untuk menilai kedalaman mana pun.":" Di bawah "+f(h.dalam,1)+" m belum diperiksa.";return x}
function tampilSel(){var s=SEL.filter(function(x){return x.id===pilih})[0],w={bahaya:"tinggi",waspada:"sedang",nihil:"",belum:""};
 $("hsel").innerHTML=s?'<div class="hasil '+w[s.h.kelas]+'"><h3>Kotak '+s.id+"</h3><p>"+kalimat(s.h)+"</p><p>Keyakinan data: <b>"+s.h.yakin+"</b>. "+(s.t.length?s.t.length+" titik: "+s.t.map(function(t){return U.aman(U.tgl(t.tgl,1))+", "+hasil(t)+(t.tanda?", "+TANDA[t.tanda].toLowerCase():"")}).join("; ")+".":"")+"</p></div>":'<p class="bantu">Tekan satu kotak untuk melihat rinciannya.</p>'}
function gambar(){hitung();var d=HS_DESA[di],n={bahaya:0,waspada:0,nihil:0,belum:0};SEL.forEach(function(s){n[s.h.kelas]++});var uji=SEL.length-n.belum;
 $("ringkas").innerHTML="<b>"+U.aman(d[0])+", Kecamatan "+U.kec(d[1]).nama+".</b> "+uji+" dari "+SEL.length+" kotak sudah punya hasil. "+(uji?"":"Belum ada uji gas yang tercatat, jadi semua kotak abu-abu. Itu bukan tanda aman. ")+"Penapisan desa: <b>"+HS.REK[U.rekDesa(di).rek].teks+"</b>.";
 var k=HS_KEJADIAN.filter(function(x){return x.gas&&x.desa===d[0]&&x.kode===d[1]})[0];$("awasan").hidden=!k;if(k)$("awasan").innerHTML="<b>Desa ini punya riwayat "+(k.jenis==="minyak"?"cairan diduga minyak":"semburan gas")+" ("+k.tgl+").</b> Jangan mengambil sampel di dekat lokasi kejadian tanpa izin dan pendampingan BPBD.";
 $("lgmikro").innerHTML=Object.keys(M).map(function(x){return'<li><span class="kotak" style="background:'+M[x].warna+'"></span>'+M[x].teks+" ("+n[x]+")</li>"}).join("");
 $("rencana").innerHTML="<b>"+U.aman(d[0])+"</b> terbagi menjadi "+SEL.length+" kotak berukuran "+sisi+" m, dan "+n.belum+" di antaranya belum punya hasil. Berkas ini berisi nomor kotak dan titik tengahnya untuk dibuka di GPS atau aplikasi peta.";
 if(lapis){lapis.clearLayers();SEL.forEach(function(s){L.rectangle(s.batas,{color:s.id===pilih?"#091C24":"#fff",weight:s.id===pilih?3:1,fillColor:M[s.h.kelas].warna,fillOpacity:s.h.kelas==="belum"?.45:.75}).bindTooltip("<b>"+s.id+"</b><br>"+M[s.h.kelas].teks+(s.h.hari?"<br>Keyakinan "+s.h.yakin:""),{sticky:true}).on("click",function(e){L.DomEvent.stop(e);klik(e.latlng,s.id)}).addTo(lapis)});
  L.polygon(U.cincin(di),{color:"#10262E",weight:2.5,fill:false,interactive:false}).addTo(lapis);
  semua().forEach(function(p){L.circleMarker([p.lat,p.lng],{radius:5,color:"#fff",weight:2,fillColor:"#091C24",fillOpacity:1,interactive:false}).addTo(lapis)});
  SEL.filter(function(s){return s.id===pilih}).forEach(function(s){L.rectangle(s.batas,{color:"#091C24",weight:3,fill:false,interactive:false}).addTo(lapis)})}
 tampilSel();tabel()}
function klik(ll,id){pilih=id;$("xlat").value=ll.lat.toFixed(5);$("xlng").value=ll.lng.toFixed(5);$("xinfo").textContent="Koordinat diisi dari peta.";gambar()}
function sorot(){if(peta){peta.invalidateSize();peta.fitBounds(L.latLngBounds([].concat.apply([],U.cincin(di))),{padding:[14,14],animate:false})}}
function tabel(){var a=milik.filter(function(p){return p.desa===kode()});
 $("ttitik").innerHTML=a.length?'<div class="tabel"><table><thead><tr><th>Tanggal</th><th>Kotak</th><th>Hasil</th><th>Kedalaman</th><th>Tanda</th><th>Kelas titik</th><th></th></tr></thead><tbody>'+a.map(function(p){return"<tr><td>"+U.aman(U.tgl(p.tgl,1))+"</td><td>"+HS.sel(p.lat,p.lng,sisi).id+"</td><td>"+hasil(p)+(p.lab?", laboratorium":"")+"</td><td>"+(p.dalam===null?"-":f(p.dalam,1)+" m")+"</td><td>"+TANDA[p.tanda]+"</td><td>"+M[HS.kelasTitik(p)].teks+'</td><td><button type="button" class="kedua" data-h="'+milik.indexOf(p)+'">Hapus</button></td></tr>'}).join("")+"</tbody></table></div>":'<p class="bantu">Belum ada titik uji untuk desa ini.</p>'}
$("ttitik").onclick=function(e){var b=e.target.closest("[data-h]");if(!b)return;if(!b.dataset.ya){b.dataset.ya=1;b.textContent="Yakin?";return}milik.splice(+b.dataset.h,1);simpan();gambar()};
// ---- Isian
function pindah(i,p){di=i;pilih=null;var d=HS_DESA[i];$("xkec").value=d[1];U.isiDesa($("xdesa"),d[1]);$("xdesa").value=i;gambar();if(!p)sorot()}
U.isiKec($("xkec"));$("xsisi").value=sisi;$("xtgl").value=$("xtgl").max=hariIni;
$("xkec").onchange=function(){U.isiDesa($("xdesa"),this.value);pindah(+$("xdesa").value)};$("xdesa").onchange=function(){U.pilihDesa(+this.value);pindah(+this.value)};
document.addEventListener("desaganti",function(e){pindah(e.detail)});
$("xsisi").onchange=function(){sisi=+this.value;pilih=null;U.simpan("sisi",sisi);gambar()};
var angka=function(i){return $(i).value===""?null:+$(i).value};
$("ftitik").onsubmit=function(e){e.preventDefault();var lat=+$("xlat").value,lng=+$("xlng").value,i=U.desaDi(lat,lng),n=angka("xn"),t=+$("xtanda").value;
 if(i<0){$("xinfo").textContent="Titik ini di luar Kabupaten Bangkalan. Periksa koordinatnya.";return}
 if(n===null&&t===0){$("xinfo").textContent="Isi hasil metana, atau pilih tanda yang terlihat di lapangan.";return}
 var p={desa:HS_DESA[i][1]+"."+HS_DESA[i][4],lat:lat,lng:lng,tgl:$("xtgl").value,j:$("xj").value,n:n,dalam:angka("xdalam"),tanda:t,lab:$("xlab").value==="1"};
 if(!sah(p)){$("xinfo").textContent="Ada isian yang tidak wajar. Periksa kadar, kedalaman, dan tanggalnya.";return}
 milik.push(p);var ok=simpan(),beda=i!==di;if(beda)pindah(i);pilih=HS.sel(lat,lng,sisi).id;gambar();
 var c=HS.kelasTitik(p);$("xinfo").innerHTML=(ok?"Titik tersimpan":"Perangkat ini tidak bisa menyimpan. Unduh CSV sekarang")+(beda?" di "+U.aman(HS_DESA[i][0]):"")+". <b>"+M[c].teks+".</b> "+(c==="bahaya"?M[c].arti+' <a href="lapor.html">Buka halaman Lapor</a>':"");["xn","xdalam"].forEach(function(x){$(x).value=""});$("xtanda").value="0"};
$("xgps").onclick=function(){$("xinfo").textContent="Mencari lokasi...";U.lokasi(function(a,b,t){var i=U.desaDi(a,b);if(i<0){$("xinfo").textContent="Lokasimu di luar Kabupaten Bangkalan.";return}if(i!==di)pindah(i);klik(L.latLng(a,b),HS.sel(a,b,sisi).id);$("xinfo").textContent="Lokasi ditemukan, ketelitian sekitar "+f(t)+" meter."+(t>sisi/2?" Ini terlalu kasar untuk kotak "+sisi+" m.":"")},function(e){$("xinfo").textContent=e})};
// ---- Unduh dan muat
function simpanBerkas(nama,isi,jenis){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([isi],{type:jenis}));a.download=nama;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},2000)}
function csv(b){return"\ufeff"+b.map(function(r){return r.map(function(x){x=String(x==null?"":x);return/[;"\n]/.test(x)?'"'+x.replace(/"/g,'""')+'"':x}).join(";")}).join("\r\n")}
var koma=function(n){return n===null?"":String(n).replace(".",",")},KOL=["kode_desa","desa","lintang","bujur","tanggal","jenis_uji","metana","kedalaman_m","tanda","laboratorium"];
$("xcsv").onclick=function(){simpanBerkas("hydrosafe-titik-uji.csv",csv([KOL].concat(milik.map(function(p){return[p.desa,HS_DESA[U.desa(p.desa)][0],koma(p.lat),koma(p.lng),p.tgl,p.j,koma(p.n),koma(p.dalam),p.tanda,p.lab?1:0]}))),"text/csv")};
$("xrencana").onclick=function(){simpanBerkas("hydrosafe-kotak-"+kode()+".csv",csv([["kotak","lintang_tengah","bujur_tengah","kelas","keyakinan"]].concat(SEL.map(function(s){return[s.id,koma(+s.tengah[0].toFixed(5)),koma(+s.tengah[1].toFixed(5)),M[s.h.kelas].teks,s.h.yakin]}))),"text/csv")};
$("xgeo").onclick=function(){simpanBerkas("hydrosafe-mikrozonasi-"+kode()+".geojson",JSON.stringify({type:"FeatureCollection",features:SEL.map(function(s){var a=s.batas[0],b=s.batas[1],r=function(y,x){return[+x.toFixed(6),+y.toFixed(6)]};return{type:"Feature",properties:{kotak:s.id,desa:HS_DESA[di][0],kelas:M[s.h.kelas].teks,keyakinan:s.h.yakin,titik:s.t.length,kedalaman_uji_m:s.h.dalam},geometry:{type:"Polygon",coordinates:[[r(a[0],a[1]),r(a[0],b[1]),r(b[0],b[1]),r(b[0],a[1]),r(a[0],a[1])]]}}})}),"application/geo+json")};
$("xmuat").onclick=function(){$("xfile").click()};
// Hanya berkas berpola sama dengan unduhan web ini. Baris yang tidak wajar dilewati dan dihitung
function baca(t){var b=t.replace(/^\ufeff/,"").split(/\r?\n/).filter(function(x){return x.trim()}),pisah=(b[0]||"").indexOf(";")>=0?";":",",kp=(b[0]||"").split(pisah).map(function(x){return x.trim().replace(/^"|"$/g,"")}),ix=KOL.map(function(k){return kp.indexOf(k)}),num=function(x){x=x.trim();return x===""?null:Number(x.replace(",","."))};
 if(ix.some(function(i,n){return i<0&&KOL[n]!=="desa"}))return null;var ok=[],salah=0;
 b.slice(1).forEach(function(r){var c=r.split(pisah).map(function(x){return x.replace(/^"|"$/g,"")}),v=function(k){return c[kp.indexOf(k)]||""},p={desa:v("kode_desa").trim(),lat:num(v("lintang")),lng:num(v("bujur")),tgl:v("tanggal").trim(),j:v("jenis_uji").trim(),n:num(v("metana")),dalam:num(v("kedalaman_m")),tanda:Number(v("tanda")||0),lab:v("laboratorium").trim()==="1"};
  if(sah(p)&&(p.n!==null||p.tanda>0)&&U.desaDi(p.lat,p.lng)>=0){var i=U.desaDi(p.lat,p.lng);p.desa=HS_DESA[i][1]+"."+HS_DESA[i][4];ok.push(p)}else salah++});return{ok:ok,salah:salah}}
$("xfile").onchange=function(){var b=this.files[0],x=this;if(!b)return;var r=new FileReader();r.onload=function(){var h=baca(String(r.result));x.value="";if(!h){$("xinfo").textContent="Susunan kolom tidak dikenali. Pakai berkas hasil tombol Unduh titik (CSV).";return}
 var ada={};milik.forEach(function(p){ada[JSON.stringify(p)]=1});var baru=h.ok.filter(function(p){var k=JSON.stringify(p);if(ada[k])return false;ada[k]=1;return true});milik=milik.concat(baru);simpan();gambar();$("xinfo").textContent=baru.length+" titik dimuat, "+(h.ok.length-baru.length)+" sudah ada, "+h.salah+" baris dilewati karena tidak wajar."};r.readAsText(b)};
// ---- Tabel arti dan peta
$("tarti").innerHTML="<table><thead><tr><th>Warna</th><th>Syarat</th><th>Yang dilakukan</th></tr></thead><tbody>"+[["bahaya","Semburan atau api, atau metana minimal 28 mg/L dalam air atau 5% di udara"],["waspada","Bau atau gelembung, atau metana terdeteksi di bawah batas bahaya"],["nihil","Sudah diuji dan metana tidak terdeteksi"],["belum","Belum ada hasil metana dan tidak ada tanda yang dicatat"]].map(function(x){return'<tr><td><span class="kotak" style="display:inline-block;vertical-align:-3px;background:'+M[x[0]].warna+'"></span> <b>'+M[x[0]].teks+"</b></td><td>"+x[1]+"</td><td>"+M[x[0]].arti+"</td></tr>"}).join("")+"</tbody></table>";
var dl=HS_KEJADIAN.filter(function(k){return k.gas}).map(function(k){return k.dalam});$("rentang").textContent=Math.min.apply(0,dl)+" sampai "+Math.max.apply(0,dl);
if(window.L){peta=U.peta("petamikro",{maxZoom:17});peta.eachLayer(function(l){if(l.options.maxZoom)l.options.maxNativeZoom=19,l.options.maxZoom=17});lapis=L.layerGroup().addTo(peta);peta.on("click",function(e){klik(e.latlng,HS.sel(e.latlng.lat,e.latlng.lng,sisi).id)})}else $("petamikro").innerHTML="<p>Peta tidak bisa dimuat.</p>";
pindah(di);document.addEventListener("tampil",function(e){if(e.detail==="kotak")sorot()});
})();
