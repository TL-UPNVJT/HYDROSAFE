(function(){
"use strict";
var $=function(i){return document.getElementById(i)},F=HS_KEC.features,JAM=3600000;
var f=function(n,d){return n.toLocaleString("id-ID",{maximumFractionDigits:d||0})};
var ambil=function(k){try{return JSON.parse(localStorage.getItem("hs-"+k))}catch(e){return null}},simpan=function(k,v){try{localStorage.setItem("hs-"+k,JSON.stringify(v))}catch(e){}};
var aman=function(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
// Kategori hujan harian BMKG (mm per hari)
var KAT=[[.5,"Tidak hujan","#D9E0E2"],[20,"Ringan","#9ADCE0"],[50,"Sedang","#3FAFBC"],[100,"Lebat","#0E7C95"],[150,"Sangat lebat","#0A4A5E"],[1e9,"Ekstrem","#3A1748"]];
var kat=function(v){return KAT.filter(function(k){return v<k[0]})[0]};
var tglJkt=function(g){return new Date(Date.now()+g*86400000).toLocaleDateString("en-CA",{timeZone:"Asia/Jakarta"})};
var nama=function(t,p){return new Date(t+"T12:00:00").toLocaleDateString("id-ID",p?{day:"numeric",month:"short"}:{weekday:"long",day:"numeric",month:"long"})};
function json(u){var c=window.AbortController?new AbortController():null,t=setTimeout(function(){if(c)c.abort()},15000);
 return fetch(u,c?{signal:c.signal}:{}).then(function(r){if(!r.ok)throw Error(r.status);return r.json()}).then(function(d){clearTimeout(t);return d},function(e){clearTimeout(t);throw e})}
// Ambil dengan simpanan di perangkat supaya jatah gratis tidak cepat habis
function hemat(kunci,umur,tua,muat){var s=ambil(kunci);if(s&&Date.now()-s.p<umur)return Promise.resolve(s);
 return muat().then(function(v){var b={p:Date.now(),v:v};simpan(kunci,b);return b},function(e){if(s&&Date.now()-s.p<tua){s.lama=true;return s}throw e})}
var semuaP=hemat("hujan",3*JAM,24*JAM,function(){var q=F.map(function(x){return x.properties});
 return json("https://api.open-meteo.com/v1/forecast?latitude="+q.map(function(p){return p.lat.toFixed(2)}).join(",")+"&longitude="+q.map(function(p){return p.lng.toFixed(2)}).join(",")+"&daily=precipitation_sum&past_days=30&forecast_days=7&timezone=Asia%2FJakarta").then(function(d){
  if(!Array.isArray(d)||d.length!==F.length)throw Error("bentuk data");var o={tgl:d[0].daily.time,h:{}};d.forEach(function(x,i){o.h[q[i].id]=x.daily.precipitation_sum});return o})});
function nasa(){return hemat("nasa",12*JAM,72*JAM,function(){var a=tglJkt(-30),b=tglJkt(0);return json("https://power.larc.nasa.gov/api/temporal/daily/point?parameters=PRECTOTCORR&community=AG&longitude=112.93&latitude=-7.03&start="+a.replace(/-/g,"")+"&end="+b.replace(/-/g,"")+"&format=JSON").then(function(d){
 var p=d.properties.parameter.PRECTOTCORR,o={tgl:[],h:[]};Object.keys(p).sort().forEach(function(k){if(p[k]>=0){o.tgl.push(k.slice(0,4)+"-"+k.slice(4,6)+"-"+k.slice(6));o.h.push(p[k])}});if(!o.tgl.length)throw Error("kosong");return o})})}
F.slice().sort(function(a,b){return a.properties.nama<b.properties.nama?-1:1}).forEach(function(x){$("kec").add(new Option(x.properties.nama,x.properties.id))});
function isiDesa(id){$("desa").innerHTML="";HS_DESA.forEach(function(d,i){if(d[1]===id)$("desa").add(new Option(d[0],i))})}
var ing=ambil("desa"),mulai=HS_DESA.filter(function(d){return ing?d[1]===ing[0]&&d[4]===ing[1]:d[0]==="Sendang Dajah"})[0]||HS_DESA[0];
$("kec").value=mulai[1];isiDesa(mulai[1]);$("desa").value=HS_DESA.indexOf(mulai);
var atap=ambil("atap");if(atap&&atap[0]>0)$("luas").value=atap[0];var koef=atap&&atap[1]||.85;
$("kec").onchange=function(){isiDesa(this.value);ganti()};$("desa").onchange=ganti;$("luas").oninput=function(){if(D)ringkas()};
var D=null,no=0;
document.addEventListener("desaganti",function(e){var d=HS_DESA[e.detail];$("kec").value=d[1];isiDesa(d[1]);$("desa").value=e.detail;ganti()});
function ganti(){var d=HS_DESA[$("desa").value];U.pilihDesa(+$("desa").value);muatHujan(d[1]);muatBMKG(d)}
function muatHujan(kode){semuaP.then(function(s){D={tgl:s.v.tgl,h:s.v.h[kode],sumber:"Open-Meteo, titik tengah Kecamatan "+$("kec").selectedOptions[0].text,p:s.p,lama:s.lama,pra:true};gambar()},function(){
 return nasa().then(function(s){D={tgl:s.v.tgl,h:s.v.h,sumber:"NASA POWER, satu titik untuk seluruh Bangkalan",p:s.p,lama:s.lama,pra:false};gambar()})}).catch(function(){D=null;
 $("ringkas").innerHTML='<div class="catatan"><h3>Data hujan harian sedang tidak bisa dimuat</h3><p>Coba lagi nanti. <a href="kalkulator.html">Kalkulator panen hujan</a> tetap bisa dipakai karena memakai rata-rata yang tersimpan di web.</p></div>';$("grafik").innerHTML=$("tabel").innerHTML=$("ketgrafik").textContent=""})}
function gambar(){ringkas();grafik()}
function ringkas(){var kini=tglJkt(0),L=+$("luas").value,lalu=[],nanti=[];D.tgl.forEach(function(t,i){if(D.h[i]===null)return;(t<kini?lalu:nanti).push(D.h[i])});
 var j=function(a){return a.reduce(function(x,y){return x+y},0)},kr=0;for(var i=lalu.length-1;i>=0&&lalu[i]<1;i--)kr++;
 var lt=function(mm){return L>0&&L<=5000?"sekitar "+f(mm*L*koef)+" liter dari atap "+f(L)+" m²":"isi luas atap 1-5.000 m² untuk melihat liternya"},akhir=D.tgl.filter(function(t){return t<kini}).pop();
 $("ringkas").innerHTML='<div class="angka-besar">'+(D.pra?'<div><b>'+f(j(nanti))+' mm</b>perkiraan hujan 7 hari mulai hari ini, '+lt(j(nanti))+'</div>':'<div><b>Belum tersedia</b>perkiraan jumlah hujan 7 hari ke depan sedang tidak bisa dimuat</div>')+
 '<div><b>'+f(j(lalu))+' mm</b>hujan pada '+lalu.length+' hari yang datanya tersedia, '+lt(j(lalu))+'</div>'+
 '<div><b>'+(kr===lalu.length?"Minimal ":"")+kr+' hari</b>tanpa hujan berturut-turut sampai '+nama(akhir,1)+' (hujan di bawah 1 mm)</div></div>'+
 '<p class="bantu">Sumber: '+D.sumber+". Diambil "+new Date(D.p).toLocaleString("id-ID",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit",timeZone:"Asia/Jakarta"})+(D.lama?". Sumber sedang tidak bisa dihubungi, jadi ini data simpanan.":".")+" Angka liter memakai koefisien atap "+f(koef,2)+" dan menganggap tandon tidak meluap.</p>"+injeksi(kini,L)}
function injeksi(kini,L){var i=D.tgl.indexOf(kini),v=D.pra&&i>=0?D.h[i]:null,dn=HS_DESA[$("desa").value],r=U.rekDesa(+$("desa").value).rek,j=v===null?["Hujan hari ini belum tersedia","cloud"]:v<1?["Rendah: hampir tidak ada air untuk ditampung","sun"]:v<20?["Sedang: hujan bisa menambah isi tandon","cloud-rain"]:["Tinggi: peluang besar mengisi tandon","cloud-rain"];
 return'<div class="injeksi"><span>'+ikon(j[1])+"</span><div><h2>Status panen dan injeksi air hujan hari ini</h2><p><b>"+j[0]+".</b> "+(v===null?"":"Perkiraan hujan "+f(v,1)+" mm"+(L>0&&L<=5000?", sekitar "+f(v*L*koef)+" liter dari atapmu":"")+".")+"</p><p><b>Injeksi ke tanah di "+dn[0]+":</b> "+(r==="tunda"?"jangan dilakukan. Status desa ini rawan tinggi.":r==="survei"?"tunggu survei geologi dan uji gas.":"hanya setelah uji lapangan dan izin.")+'</p><p class="bantu">Web tidak mengukur tekanan air tanah, jadi curah hujan tidak dipakai untuk menyatakan tekanannya stabil. <a href="kajian.html#resapan">Lihat syarat injeksi</a></p></div></div>'}
function grafik(){var kini=tglJkt(0),n=D.tgl.length,mx=Math.max(20,Math.max.apply(0,D.h.map(function(x){return x||0}))),st=[5,10,20,50,100,200].filter(function(x){return mx/x<=5})[0]||400,atas=Math.ceil(mx/st)*st,W=$("grafik").clientWidth<600?360:900,H=W===360?270:300,l=W===360?34:44,r=4,a=34,b=28,w=(W-l-r)/n,bb=Math.max(3,Math.min(18,w-2)),Y=function(v){return a+(H-a-b)*(1-v/atas)};
 $("ketgrafik").textContent=(D.pra?"Biru tua sudah lewat, biru muda perkiraan mulai hari ini. ":"Data cadangan sampai "+nama(D.tgl[n-1],1)+". ")+"Tekan batang untuk melihat angkanya.";
 var s='<svg viewBox="0 0 '+W+' '+H+'" role="group" aria-label="Grafik hujan harian"><text x="0" y="12">Milimeter per hari</text>';
 for(var v=0;v<=atas;v+=st)s+='<line x1="'+l+'" x2="'+(W-r)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="#DCE5E7"/><text x="'+(l-6)+'" y="'+(Y(v)+4)+'" text-anchor="end">'+v+'</text>';
 var jr=W===360?10:5;D.tgl.forEach(function(t,i){var q=D.h[i]||0,x=l+w*i+(w-bb)/2,h=Y(0)-Y(q);
  s+='<g tabindex="0" data-i="'+i+'" role="img" aria-label="'+nama(t)+": "+f(q,1)+' mm"><rect x="'+(l+w*i)+'" y="'+a+'" width="'+w+'" height="'+(H-a-b)+'" fill="transparent"/><rect class="batang'+(t>=kini?" pra":"")+'" x="'+x+'" y="'+Y(q)+'" width="'+bb+'" height="'+h+'" rx="'+Math.min(3,h/2)+'"/></g>';
  if(i%jr===0&&i<n-2)s+='<text x="'+(x+bb/2)+'" y="'+(H-8)+'" text-anchor="'+(i?"middle":"start")+'">'+nama(t,1)+'</text>'});
 $("grafik").innerHTML=s+'</svg><div id="petunjuk"></div>';var tip=$("petunjuk"),sv=$("grafik").firstChild;
 sv.querySelectorAll("g").forEach(function(g){var i=+g.dataset.i;g.onmouseenter=g.onfocus=g.onclick=function(){var z=sv.clientWidth/W;tip.textContent=nama(D.tgl[i],1)+": "+(D.h[i]===null?"tidak ada data":f(D.h[i],1)+" mm, "+kat(D.h[i])[1].toLowerCase());tip.style.display="block";var hw=tip.offsetWidth/2;tip.style.left=Math.max(hw,Math.min(sv.clientWidth-hw,(l+w*(i+.5))*z))+"px";tip.style.top=Math.max(34,Y(D.h[i]||0)*z-6)+"px"};g.onmouseleave=g.onblur=function(){tip.style.display="none"}});
 $("tabel").innerHTML='<table class="angka"><thead><tr><th>Tanggal</th><th>Hujan (mm)</th><th>Kategori</th></tr></thead><tbody>'+D.tgl.map(function(t,i){return"<tr><td>"+nama(t)+(t>=kini?" (perkiraan)":"")+"</td><td>"+(D.h[i]===null?"-":f(D.h[i],1))+"</td><td>"+(D.h[i]===null?"-":kat(D.h[i])[1])+"</td></tr>"}).reverse().join("")+"</tbody></table>"}
function muatBMKG(d){var n=++no,kode="35.26."+d[1]+"."+d[4];$("judulbmkg").textContent="Prakiraan BMKG tiap 3 jam di "+d[0];$("bmkg").innerHTML="<p>Memuat prakiraan...</p>";
 json("https://www.bmkg.go.id/publik/cuaca/"+kode).then(function(x){if(n!==no)return;var g={},kini=Date.now()-1.5*JAM;
  x.data[0].cuaca.forEach(function(h){h.forEach(function(c){if(Date.parse(c.datetime)<kini||typeof c.t!=="number")return;var t=c.local_datetime.slice(0,10);(g[t]=g[t]||[]).push(c)})});var k=Object.keys(g).sort();if(!k.length)throw Error("kosong");
  $("bmkg").innerHTML=k.map(function(t){return"<h3>"+nama(t)+'</h3><div class="jam" tabindex="0" role="group" aria-label="'+nama(t)+'">'+g[t].map(function(c){var h=/hujan|petir/i.test(c.weather_desc);return'<div'+(h?' class="basah"':"")+">"+ikon(/petir/i.test(c.weather_desc)?"cloud-lightning":h?"cloud-rain":/kabur|kabut/i.test(c.weather_desc)?"cloud-fog":/cerah berawan/i.test(c.weather_desc)?"cloud-sun":/cerah/i.test(c.weather_desc)?"sun":"cloud")+"<span>"+c.local_datetime.slice(11,16).replace(":",".")+"</span><b>"+aman(c.weather_desc)+"</b><span>"+f(c.t)+"°C</span><span>lembap "+f(c.hu)+"%</span></div>"}).join("")+"</div>"}).join("")+'<p class="bantu">Sumber: BMKG. Kotak biru berarti ada hujan. BMKG tidak memberi jumlah milimeternya di data ini.</p>'
 }).catch(function(){if(n===no)$("bmkg").innerHTML='<p>Prakiraan BMKG sedang tidak bisa dimuat. Buka langsung di <a href="https://www.bmkg.go.id/cuaca/prakiraan-cuaca">situs BMKG</a>.</p>'})}
ganti();
// Peta hujan: tingkat hujan terberat BMKG di desa terdekat dari titik tengah tiap kecamatan
var TK=[["Tidak ada hujan","#D9E0E2"],["Hujan ringan","#9ADCE0"],["Hujan sedang","#3FAFBC"],["Hujan lebat","#0E7C95"],["Hujan petir","#5B3A8C"]];
$("legenda").innerHTML=TK.map(function(k){return'<li><span class="kotak" style="background:'+k[1]+'"></span>'+k[0]+"</li>"}).join("")+'<li><span class="kotak" style="background:#fff;border:1px solid #93A5AA"></span>Tidak termuat</li>';
var tk=function(w){return/petir/i.test(w)?4:!/hujan/i.test(w)?0:/lebat/i.test(w)?3:/sedang/i.test(w)?2:1};
var petaP=null;function muatPeta(){return petaP=petaP||hemat("petabmkg",3*JAM,12*JAM,function(){var o={h:{}},sisa=F.map(function(x){return x.properties}),satu=function(){var p=sisa.shift();if(!p)return Promise.resolve();
  var d=HS_DESA.filter(function(q){return q[1]===p.id}).sort(function(m,n){return HS.jarak(p.lat,p.lng,m[2],m[3])-HS.jarak(p.lat,p.lng,n[2],n[3])})[0];
  return json("https://www.bmkg.go.id/publik/cuaca/35.26."+d[1]+"."+d[4]).then(function(x){o.h[p.id]={desa:d[0],c:[].concat.apply([],x.data[0].cuaca).filter(function(c){return c.weather_desc}).map(function(c){return[c.local_datetime.slice(0,16),tk(c.weather_desc)]})}},function(){}).then(satu)};
  return Promise.all([satu(),satu(),satu()]).then(function(){var n=Object.keys(o.h).length;if(!n)throw Error("kosong");if(n<F.length)petaP=null;return o})}).catch(function(e){petaP=null;throw e})}
var hari=0,zona=null,tanda=null,peta=null;
if(window.L){peta=L.map("peta",{scrollWheelZoom:false,zoomSnap:.25,zoomDelta:.5,minZoom:9,maxZoom:13}).setView([-7.04,112.93],10);
 L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:13,attribution:'&copy; kontributor <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, hujan: <a href="https://www.bmkg.go.id/">BMKG</a>'}).addTo(peta);
 peta.fitBounds(L.geoJSON(HS_KEC).getBounds(),{padding:[4,4]});peta.on("zoomend",tulis)}else $("peta").innerHTML='<p style="padding:20px">Peta tidak bisa dimuat.</p>';
function tulis(){if(!tanda)return;if(peta.getZoom()>=9.5)tanda.addTo(peta);else peta.removeLayer(tanda)}
function gambarPeta(nilai,ket){if(zona)peta.removeLayer(zona);if(tanda)peta.removeLayer(tanda);tanda=L.layerGroup();
  zona=L.geoJSON(HS_KEC,{style:function(x){var v=nilai(x.properties.id);return{color:"#fff",weight:2,fillColor:v?TK[v.k][1]:"#fff",fillOpacity:.68}},onEachFeature:function(x,l){var p=x.properties,v=nilai(p.id);
   L.tooltip({permanent:true,direction:"center",className:"nama-kec",interactive:false}).setLatLng([p.lat,p.lng]).setContent(p.nama+(v&&v.t?"<small>"+v.t+"</small>":"")).addTo(tanda);
   l.on("click",function(){$("kec").value=p.id;isiDesa(p.id);ganti();$("petainfo").innerHTML="<b>"+p.nama+":</b> "+(v?v.r:"data tidak termuat")+"."})}}).addTo(peta);tulis();$("petainfo").textContent=ket}
var giliran=0;function warnai(){if(!peta)return;var no=++giliran,t=tglJkt(hari),jam=function(x){return x.slice(11,16).replace(":",".")};if(!zona)$("petainfo").textContent="Memuat prakiraan BMKG untuk 18 kecamatan...";
 muatPeta().then(function(s){if(no!==giliran)return;var akhir="",ada=0,batas=hari?"":new Date(Date.now()-1.5*JAM).toLocaleString("sv-SE",{timeZone:"Asia/Jakarta"}).slice(0,16),n={};F.forEach(function(x){var id=x.properties.id,q=s.v.h[id];if(!q)return;var c=q.c.filter(function(a){return a[0].slice(0,10)===t&&a[0]>=batas});if(!c.length)return;ada++;akhir=c[c.length-1][0];var k=Math.max.apply(0,c.map(function(a){return a[1]})),hj=c.filter(function(a){return a[1]>0});
   n[id]={k:k,t:hj.length?jam(hj[0][0]):"",r:TK[k][0].toLowerCase()+(hj.length?" sekitar pukul "+hj.map(function(a){return jam(a[0])}).join(", "):"")+" (prakiraan untuk Desa/Kelurahan "+q.desa+")"}});
  gambarPeta(function(id){return n[id]},ada?"Prakiraan BMKG "+nama(t)+", sampai pukul "+jam(akhir)+". Warna menunjukkan hujan terberat hari itu. Angka di peta adalah jam mulai hujan. Tekan kecamatan untuk rinciannya."+(ada<F.length?" "+(F.length-ada)+" kecamatan tidak termuat.":"")+(s.lama?" BMKG sedang tidak bisa dihubungi, jadi ini data simpanan.":""):"Prakiraan BMKG untuk hari ini belum tersedia. Pilih hari lain.")
 }).catch(function(){return semuaP.then(function(s){if(no!==giliran)return;var i=s.v.tgl.indexOf(t);if(i<0)throw Error();gambarPeta(function(id){var v=s.v.h[id][i];return v===null?null:{k:v<.5?0:v<20?1:v<50?2:3,t:f(v,v<10?1:0)+" mm",r:"sekitar "+f(v,1)+" mm"}},"BMKG sedang tidak bisa dimuat. Ini perkiraan model Open-Meteo untuk "+nama(t)+".")})
 }).catch(function(){if(no!==giliran)return;if(tanda){peta.removeLayer(tanda);tanda=null}if(zona)peta.removeLayer(zona);zona=L.geoJSON(HS_KEC,{interactive:false,style:{color:"#0B6A88",weight:2,fill:false}}).addTo(peta);$("petainfo").innerHTML='Warna hujan sedang tidak bisa dimuat. Coba lagi nanti atau buka <a href="https://www.bmkg.go.id/cuaca/prakiraan-cuaca">situs BMKG</a>.'})}
$("hari").onclick=function(e){var b=e.target.closest("button");if(!b)return;hari=+b.dataset.h;this.querySelectorAll("button").forEach(function(x){x.setAttribute("aria-pressed",x===b)});warnai()};
document.addEventListener("tampil",function(e){if(e.detail==="harian"&&D)grafik();if(e.detail==="petahujan"&&peta){peta.invalidateSize();peta.fitBounds(L.geoJSON(HS_KEC).getBounds(),{padding:[4,4],animate:false});warnai()}});
var lw=innerWidth;addEventListener("resize",function(){if(innerWidth!==lw){lw=innerWidth;if(D)grafik()}});
})();
