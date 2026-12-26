(function(){
"use strict";
var $=function(i){return document.getElementById(i)},B=["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
var f=function(n){return Math.round(n).toLocaleString("id-ID")};
$("bulan").innerHTML=B.map(function(b,i){return'<label>'+b+'<input type="number" min="0" max="2000" id="b'+i+'" value="'+HS.HUJAN[i]+'"></label>'}).join("");
$("ulang").onclick=function(){HS.HUJAN.forEach(function(v,i){$("b"+i).value=v});hitung()};
document.querySelectorAll("input,select").forEach(function(e){e.addEventListener("input",hitung)});
function hitung(){
 var luas=+$("luas").value,k=+$("atap").value,o=+$("orang").value,t=+$("tandon").value,h=B.map(function(_,i){return Math.max(0,+$("b"+i).value||0)});
 if(!(luas>0&&luas<=5000)||!(o>=1&&o<=200)||!(t>=50&&t<=200000)){$("keluar").innerHTML='<div class="catatan"><h3>Periksa isian</h3><p>Isi luas atap 1-5.000 m², jumlah orang 1-200, dan tandon 50-200.000 liter.</p></div>';$("grafik").innerHTML=$("tabel").innerHTML="";return}
 try{localStorage.setItem("hs-atap",JSON.stringify([luas,k]))}catch(e){}
 var butuh=o*+$("pakai").value,p=HS.panen(luas,k,h),th=p.reduce(function(a,b){return a+b},0);
 var kering=p.map(function(v,i){return i>=5&&i<=10?0:v}),n=HS.neraca(p,butuh,t),m=HS.neraca(kering,butuh,t),c=HS.tandonCukup(p,butuh),d=HS.tandonCukup(kering,butuh);
 var ukur=function(v,x){return v?"sekitar "+f(v)+" liter":x.reduce(function(a,b){return a+b},0)<butuh*365?"tidak cukup dengan atap ini, berapa pun tandonnya":"lebih dari 60.000 liter"};
 $("keluar").innerHTML='<h2>Tandon penuh bertahan '+f(Math.floor(t/butuh))+' hari tanpa hujan</h2><p>Kebutuhanmu '+f(butuh)+' liter per hari. Dalam setahun, atapmu bisa menghasilkan sekitar '+f(th)+' liter.</p>'+
 '<div class="angka-besar"><div>'+cincin(n.hari)+'<b>'+n.hari+' dari 365 hari</b>terpenuhi pada tahun dengan hujan rata-rata</div><div>'+cincin(m.hari)+'<b>'+m.hari+' dari 365 hari</b>terpenuhi jika tidak ada hujan sama sekali dari Juni sampai November</div></div>'+
 '<h3>Tandon supaya cukup sepanjang tahun</h3><ul><li>Hujan rata-rata: '+ukur(c,p)+'.</li><li>Kemarau panjang (skenario contoh): '+ukur(d,kering)+'.</li></ul>'+
 '<p class="catatan">Pakai angka kemarau panjang untuk berjaga-jaga. Hitungan rata-rata menganggap hujan turun merata tiap hari, padahal kenyataannya tidak, sehingga hasilnya cenderung terlalu optimistis.</p>';
 grafik(p,butuh)}
function cincin(n){var k=2*Math.PI*30;return'<svg class="cincin" viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="30"/><circle class="isi" cx="38" cy="38" r="30" stroke-dasharray="'+(k*n/365)+" "+k+'" transform="rotate(-90 38 38)"/><text x="38" y="43" text-anchor="middle">'+Math.floor(100*n/365)+"%</text></svg>"}
function grafik(p,butuh){var kb=HS.HARI.map(function(x){return x*butuh}),mx=Math.max.apply(0,p.concat(kb))||1,mag=Math.pow(10,Math.floor(Math.log10(mx))),st=[.2,.5,1,2,5].map(function(x){return x*mag}).filter(function(x){return mx/x<=5})[0],atas=Math.ceil(mx/st)*st;
 var sempit=$("grafik").clientWidth<600,W=sempit?360:900,H=sempit?290:330,l=sempit?52:66,r=8,a=46,bw=26,w=(W-l-r)/12,bb=Math.min(sempit?16:24,w-4),Y=function(v){return a+(H-a-bw)*(1-v/atas)};
 var s='<svg viewBox="0 0 '+W+' '+H+'" role="group" aria-label="Grafik panen air hujan per bulan"><text x="0" y="12">Liter per bulan</text>';
 for(var v=0;v<=atas+1e-6;v+=st)s+='<line x1="'+l+'" x2="'+(W-r)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="#DCE5E7"/><text x="'+(l-8)+'" y="'+(Y(v)+4)+'" text-anchor="end">'+f(v)+'</text>';
 p.forEach(function(q,i){var x=l+w*i+(w-bb)/2,y=Y(q),y0=Y(0),R=Math.min(4,y0-y);
  s+='<g tabindex="0" data-i="'+i+'" role="img" aria-label="'+B[i]+': panen '+f(q)+' liter, kebutuhan '+f(kb[i])+' liter"><rect x="'+(l+w*i)+'" y="'+a+'" width="'+w+'" height="'+(H-a-bw)+'" fill="transparent"/><path class="batang" d="M'+x+' '+y0+'V'+(y+R)+'Q'+x+' '+y+' '+(x+R)+' '+y+'H'+(x+bb-R)+'Q'+(x+bb)+' '+y+' '+(x+bb)+' '+(y+R)+'V'+y0+'Z"/><text x="'+(x+bb/2)+'" y="'+(H-8)+'" text-anchor="middle">'+(sempit?B[i][0]:B[i])+'</text></g>'});
 var ry=Y(butuh*365/12);s+='<line x1="'+l+'" x2="'+(W-r)+'" y1="'+ry+'" y2="'+ry+'" stroke="#10323A" stroke-width="2" pointer-events="none"/><text x="'+(W-r)+'" y="12" text-anchor="end" style="fill:#10323A;font-weight:600">Garis: kebutuhan '+f(butuh*365/12)+'</text>';
 $("grafik").innerHTML=s+'</svg><div id="petunjuk"></div>';
 var tip=$("petunjuk"),sv=$("grafik").firstChild;sv.querySelectorAll("g").forEach(function(g){var i=+g.dataset.i,on=function(){var z=sv.clientWidth/W;tip.textContent=B[i]+": panen "+f(p[i])+" L, butuh "+f(kb[i])+" L";tip.style.display="block";var hw=tip.offsetWidth/2;tip.style.left=Math.max(hw,Math.min(sv.clientWidth-hw,(l+w*(i+.5))*z))+"px";tip.style.top=Math.max(34,Y(p[i])*z-6)+"px"},off=function(){tip.style.display="none"};
  g.onmouseenter=g.onfocus=g.onclick=on;g.onmouseleave=g.onblur=off});
 $("tabel").innerHTML='<table class="angka"><thead><tr><th>Bulan</th><th>Panen (liter)</th><th>Kebutuhan (liter)</th></tr></thead><tbody>'+p.map(function(q,i){return"<tr><td>"+B[i]+"</td><td>"+f(q)+"</td><td>"+f(kb[i])+"</td></tr>"}).join("")+"</tbody></table>"}
hitung();document.addEventListener("tampil",hitung);var lw=innerWidth;addEventListener("resize",function(){if(innerWidth!==lw){lw=innerWidth;hitung()}});
})();
