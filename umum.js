// Fungsi bersama: penyimpanan di perangkat, pengambilan data resmi, dan peta dasar.
(function(g){
"use strict";
var U={},JAM=3600000;
U.DT=function(){return{kejadian:g.HS_KEJADIAN,geo:g.HS_GEO,patahan:g.HS_PATAHAN,langka:g.HS_LANGKA,kering:g.HS_KERING}};
U.ambil=function(k){try{return JSON.parse(localStorage.getItem("hs-"+k))}catch(e){return null}};
U.simpan=function(k,v){try{localStorage.setItem("hs-"+k,JSON.stringify(v));return true}catch(e){return false}};
U.aman=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
U.f=function(n,d){return n.toLocaleString("id-ID",{maximumFractionDigits:d||0})};
U.tgl=function(t,p){return new Date(t).toLocaleDateString("id-ID",p?{day:"numeric",month:"short",year:"numeric",timeZone:"Asia/Jakarta"}:{weekday:"long",day:"numeric",month:"long",timeZone:"Asia/Jakarta"})};
function minta(u,teks){var c=g.AbortController?new AbortController():null,t=setTimeout(function(){if(c)c.abort()},15000);
 return fetch(u,c?{signal:c.signal}:{}).then(function(r){if(!r.ok)throw Error(r.status);return teks?r.text():r.json()}).then(function(d){clearTimeout(t);return d},function(e){clearTimeout(t);throw e})}
U.json=function(u){return minta(u)};U.teks=function(u){return minta(u,1)};
U.kec=function(id){return g.HS_KEC.features.filter(function(f){return f.properties.id===id})[0].properties};
U.desa=function(kode){var i=-1;g.HS_DESA.some(function(d,n){if(d[1]+"."+d[4]===kode){i=n;return true}});return i};
U.isiKec=function(s,awal){if(awal)s.add(new Option(awal,""));g.HS_KEC.features.map(function(f){return f.properties}).sort(function(a,b){return a.nama<b.nama?-1:1}).forEach(function(p){s.add(new Option(p.nama,p.id))})};
U.isiDesa=function(s,id,awal){s.innerHTML="";s.disabled=!id;if(awal||!id)s.add(new Option(id?awal:"Pilih kecamatan dulu",""));g.HS_DESA.forEach(function(d,i){if(d[1]===id)s.add(new Option(d[0],i))})};
// Desa yang memuat titik ini menurut batas sederhana; di tepi batas dipakai titik tengah terdekat
U.cincin=function(i){return g.HS_BATAS[i].map(function(r){var o=[];for(var k=0;k<r.length;k+=2)o.push([-6-r[k+1]/1000,112+r[k]/1000]);return o})};
U.desaDi=function(lat,lng){var h=-1;for(var i=0;i<g.HS_BATAS.length&&h<0;i++){var geo={type:"MultiPolygon",coordinates:U.cincin(i).map(function(r){return[r.map(function(p){return[p[1],p[0]]})]})};if(HS.dalamPoligon(lat,lng,geo))h=i}
 if(h<0&&g.HS_KEC.features.some(function(f){return HS.dalamPoligon(lat,lng,f.geometry)})){var m=1e9;g.HS_DESA.forEach(function(d,i){var j=HS.jarak(lat,lng,d[2],d[3]);if(j<m){m=j;h=i}})}return h};
U.kelas=function(v){return v>.666?"Tinggi":v>.333?"Sedang":"Rendah"};
// ---- InaRISK BNPB: indeks bahaya di satu titik. null = tidak masuk zona, undefined = gagal
U.BAHAYA=[["kekeringan","Kekeringan"],["cuaca_ekstrim","Cuaca ekstrem"],["banjir","Banjir"],["gempabumi","Gempa bumi"],["tanah_longsor","Tanah longsor"]];
var BNPB="https://gis.bnpb.go.id/server/rest/services/inarisk/layer_bahaya_";
U.inarisk=function(lat,lng){var k="ina"+lat.toFixed(3)+lng.toFixed(3),s=U.ambil(k);if(s)return Promise.resolve(s);
 var p=encodeURIComponent(JSON.stringify({x:lng,y:lat,spatialReference:{wkid:4326}}));
 return Promise.all(U.BAHAYA.map(function(b){return U.json(BNPB+b[0]+"/ImageServer/identify?f=json&geometryType=esriGeometryPoint&geometry="+p+"&returnGeometry=false&returnCatalogItems=false").then(function(d){if(d.error||d.value===undefined)throw 0;var v=parseFloat(d.value);return isFinite(v)&&v>0?v:null}).catch(function(){return"gagal"})})).then(function(a){
  if(a.every(function(v){return v==="gagal"}))throw Error("gagal");if(a.indexOf("gagal")<0)U.simpan(k,a);return a})};
U.gambarInarisk=function(peta,l){var b=peta.getBounds(),s=peta.getSize(),q=[b.getSouthWest(),b.getNorthEast()].map(function(x){return L.CRS.EPSG3857.project(x)});
 return L.imageOverlay(BNPB+l+"/ImageServer/exportImage?bbox="+q.map(function(x){return Math.round(x.x)+","+Math.round(x.y)}).join(",")+"&bboxSR=3857&imageSR=3857&size="+Math.round(s.x)+","+Math.round(s.y)+"&format=png32&transparent=true&f=image",b,{opacity:.7})};
// ---- BMKG
U.bmkg=function(i){var d=g.HS_DESA[i];return U.json("https://www.bmkg.go.id/publik/cuaca/35.26."+d[1]+"."+d[4]).then(function(x){var a=[].concat.apply([],x.data[0].cuaca).filter(function(c){return typeof c.t==="number"}),k=Date.now()-1.5*JAM,n=a.filter(function(c){return Date.parse(c.datetime)>=k});if(!n.length)throw Error();return n})};
U.peringatan=function(kec){return U.teks("https://www.bmkg.go.id/alerts/nowcast/id").then(function(t){var x=new DOMParser().parseFromString(t,"text/xml");if(x.getElementsByTagName("parsererror").length)throw Error();
 var isi=function(e,n){return((e.getElementsByTagName(n)[0]||{}).textContent||"").trim()},r=new RegExp("(^|[ ,])"+kec.toUpperCase().replace(/\s+/g,"\\s+")+"([,.]|$)");
 return[].slice.call(x.getElementsByTagName("item")).map(function(e){return{judul:isi(e,"title"),ket:isi(e,"description")}}).filter(function(p){return/Jawa Timur/i.test(p.judul)&&r.test(p.ket)})})};
var gp=null;U.gempa=function(){return gp=gp||U.json("https://www.bmkg.go.id/publik/gempa/dirasakan").then(function(d){return d.Infogempa.gempa.map(function(q){var c=q.Coordinates.split(",").map(Number);return{lat:c[0],lng:c[1],m:q.Magnitude,t:q.Tanggal+", "+q.Jam,w:q.Wilayah,d:q.Kedalaman,r:q.Dirasakan}})}).catch(function(e){gp=null;throw e})};
// ---- Laporan warga dari server Google Apps Script (hanya yang sudah diperiksa)
U.JENIS=["Bau gas atau minyak","Air bergelembung atau mendesis","Semburan air, lumpur, atau gas","Sumur kering atau krisis air","Banjir atau genangan","Tanah retak atau longsor","Lainnya","Air sumur tiba-tiba hangat"];
U.server=function(){var u=(g.HYDROSAFE_PENGATURAN||{}).serverLaporan||"";return/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u)?u:""};
U.laporan=function(){return U.server()?U.json(U.server()).then(function(d){return(d.laporan||[]).filter(function(l){return U.desa(l.desa)>=0&&U.JENIS[l.jenis]})}):Promise.resolve([])};
// ---- Peta dasar
U.peta=function(id,o){var m=L.map(id,Object.assign({scrollWheelZoom:false,zoomSnap:.25,zoomDelta:.5,minZoom:9,maxZoom:15},o||{})).setView([-7.04,112.93],10);m.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
 L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:15,attribution:'&copy; kontributor <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(m);return m};
U.google=function(lat,lng){return"https://www.google.com/maps/search/?api=1&query="+lat.toFixed(5)+","+lng.toFixed(5)};
U.lokasi=function(ok,gagal){if(!navigator.geolocation)return gagal("Perangkat ini tidak mendukung lokasi.");navigator.geolocation.getCurrentPosition(function(p){ok(p.coords.latitude,p.coords.longitude,p.coords.accuracy)},function(){gagal("Lokasi tidak bisa dibaca. Izinkan akses lokasi, atau pilih desa dari daftar.")},{timeout:15000,enableHighAccuracy:true})};
// Hasil uji lapangan yang sudah diterbitkan hanya boleh menaikkan kehati-hatian, tidak pernah menurunkannya
U.rekDesa=function(i,DT){var d=g.HS_DESA[i],a=HS.analisis(d[2],d[3],d[1],DT||U.DT(),null,d[0]),k=d[1]+"."+d[4];a.uji=HS.kelasSel((g.HS_MIKRO||[]).filter(function(p){return p.desa===k}));
 if(a.uji.kelas==="bahaya"&&a.rek!=="tunda"){a.rek="tunda";a.naik=true}else if(a.uji.kelas==="waspada"&&a.rek==="konsultasi"){a.rek="survei";a.naik=true}
 if(a.naik)a.hujan=true;return a};
U.warnaRek=function(){var DT=U.DT();return g.HS_DESA.map(function(d,i){return U.rekDesa(i,DT)})};
// ---- Bacakan teks dengan suara Indonesia yang ada di perangkat
var suara=null;function cariSuara(){suara=speechSynthesis.getVoices().filter(function(v){return/^(id|in)([-_]|$)/i.test(v.lang)})[0]||null;document.querySelectorAll("[data-baca]").forEach(function(b){b.hidden=!suara})}
if(g.speechSynthesis){cariSuara();speechSynthesis.onvoiceschanged=cariSuara}
U.siapBaca=function(){if(g.speechSynthesis)cariSuara()};
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-baca]");if(!b||!suara)return;if(speechSynthesis.speaking){speechSynthesis.cancel();return}var u=new SpeechSynthesisUtterance(document.querySelector(b.dataset.baca).innerText.replace(/\n+/g,". "));u.voice=suara;u.lang=suara.lang;u.rate=.92;speechSynthesis.speak(u)});
if("serviceWorker"in navigator&&/^https?:$/.test(location.protocol))addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})});
// ---- Tab: hanya satu bagian halaman yang tampil
var bg=[].slice.call(document.querySelectorAll("main [data-tab]")),bar=null;
U.buka=function(id,gulir){if(!bar||!bg.some(function(x){return x.id===id}))return;bg.forEach(function(x){x.hidden=x.id!==id});bar.querySelectorAll("button").forEach(function(b){var y=b.dataset.k===id;b.setAttribute("aria-pressed",y);if(y)b.parentNode.scrollLeft=b.offsetLeft-b.parentNode.clientWidth/2+b.offsetWidth/2});document.dispatchEvent(new CustomEvent("tampil",{detail:id}));if(gulir)bar.scrollIntoView({block:"start"})};
if(bg.length){bar=document.createElement("div");bar.className="tabbagian";bar.innerHTML='<div class="lebar" role="group" aria-label="Pilih bagian halaman">'+bg.map(function(x){return'<button type="button" data-k="'+x.id+'">'+x.dataset.tab+"</button>"}).join("")+"</div>";bg[0].parentNode.insertBefore(bar,bg[0]);
 bar.onclick=function(e){var b=e.target.closest("button");if(b){history.replaceState(null,"","#"+b.dataset.k);U.buka(b.dataset.k,bar.getBoundingClientRect().top<70)}};
 var dariHash=function(gulir){var t=location.hash.length>1&&document.getElementById(location.hash.slice(1)),x=t&&t.closest("[data-tab]");U.buka(x?x.id:bg[0].id,!!x&&gulir);return!!x};
 addEventListener("hashchange",function(){dariHash(true)});document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(a&&a.getAttribute("href")===location.hash)dariHash(true)});
 dariHash(false);addEventListener("load",function(){if(location.hash)dariHash(true)})}
U.unduhCsv=function(nama,baris){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+baris.map(function(b){return b.map(function(x){x=String(x==null?"":x);return/[;"\n]/.test(x)?'"'+x.replace(/"/g,'""')+'"':x}).join(";")}).join("\r\n")],{type:"text/csv"}));a.download=nama;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},2000)};
g.U=U;
// ---- Desa pilihan berlaku di semua halaman
var bilah=document.getElementById("bilahdesa");
U.desaku=function(){var a=U.ambil("desa");return Array.isArray(a)&&g.HS_DESA?U.desa(a.join(".")):-1};
function tulisBilah(){if(!bilah)return;var i=U.desaku();if(i<0){bilah.innerHTML=ikon("map-pin")+"<span>Pilih desamu</span>";return}var d=g.HS_DESA[i],k=U.rekDesa(i).rek;bilah.innerHTML='<i style="background:'+HS.REK[k].warna+'"></i><span><b>'+d[0]+"</b> <small>"+HS.REK[k].teks+"</small></span><em>Ganti</em>"}
U.pilihDesa=function(i){var d=g.HS_DESA[i];if(!d)return;U.simpan("desa",[d[1],d[4]]);tulisBilah()};
if(bilah){tulisBilah();bilah.onclick=function(){var q=document.createElement("dialog");q.className="dialogdesa";q.setAttribute("aria-label","Pilih desa");q.innerHTML='<form method="dialog"><h2>Pilih desamu</h2><p class="bantu">Pilihan ini dipakai di semua halaman.</p><label for="dkec">Kecamatan</label><select id="dkec"></select><label for="ddesa">Desa atau kelurahan</label><select id="ddesa"></select><div class="tombol2"><button type="submit" value="ok" id="dok">Pakai desa ini</button><button type="submit" value="batal" class="kedua">Batal</button></div></form>';document.body.appendChild(q);
 var k=q.querySelector("#dkec"),s=q.querySelector("#ddesa"),o=q.querySelector("#dok"),i=U.desaku(),cek=function(){o.disabled=s.value===""};U.isiKec(k,"Pilih kecamatan");if(i>=0)k.value=g.HS_DESA[i][1];U.isiDesa(s,k.value,"Pilih desa");if(i>=0)s.value=i;cek();k.onchange=function(){U.isiDesa(s,k.value,"Pilih desa");cek()};s.onchange=cek;
 q.onclose=function(){if(q.returnValue==="ok"&&s.value!==""){U.pilihDesa(+s.value);document.dispatchEvent(new CustomEvent("desaganti",{detail:+s.value}))}q.remove();bilah.focus()};if(q.showModal)q.showModal();else q.setAttribute("open","")}}
// ---- Menu
(function(){var b=document.getElementById("tombolmenu"),n=document.getElementById("menu");if(!b)return;var set=function(x){n.classList.toggle("buka",x);b.setAttribute("aria-expanded",x)};b.onclick=function(){set(!n.classList.contains("buka"))};document.addEventListener("click",function(e){if(!n.contains(e.target))set(false)});document.addEventListener("keydown",function(e){if(e.key==="Escape"&&n.classList.contains("buka")){set(false);b.focus()}});n.querySelector(".lain").addEventListener("click",function(e){if(e.target.closest("a"))set(false)})})();
})(window);
