/* Bloc Circuits fermés : classement, matchs, buteurs (horse-ball.org). Données: data/cf.json, mises à jour automatiquement */
(function(){
const PUB=window.MODE==="public",K=PUB?"hb-cf-pub":"hb-cf",$=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const RAW="https://raw.githubusercontent.com/YannDevMondor/horseball-checklist/main/data/cf.json";
let D=null,pref={};try{pref=JSON.parse(localStorage.getItem(K)||"{}")}catch(e){}
pref.c=pref.c||"PE";pref.t=pref.t||"LOIRE / RHONE";
const M=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."],J=["dim.","lun.","mar.","mer.","jeu.","ven.","sam."];
const dt=s=>{const d=new Date(s+"T12:00");return `${J[d.getDay()]} ${d.getDate()} ${M[d.getMonth()]} ${d.getFullYear()}`};
const nz=s=>String(s).toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^A-Z0-9 ]/g," ").replace(/\s+/g," ").trim();
const key=t=>{const w=nz(t).split(" ");return w[0]==="LOIRE"?"LOIRE":w[0]};
const lieu=j=>String(j).replace(/ - JOURNEE.*/,"").replace(/\b\w+/g,w=>w[0]+w.slice(1).toLowerCase());
const cap=s=>String(s).toLowerCase().replace(/(^|[ \-'])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase());
function render(cur){let box=$("cfbox");if(!box){box=document.createElement("section");box.id="cfbox";box.className="lgbox";const lg=$("league");lg.parentNode.insertBefore(box,lg.nextSibling)}
if(cur!=="circuits"||!D){box.hidden=true;return}box.hidden=false;
if(!D.cats[pref.c])pref.c=Object.keys(D.cats)[0];const C=D.cats[pref.c];
const teams=C.rank.map(r=>r.eq),t=teams.includes(pref.t)?pref.t:(teams.find(x=>key(x)==="LOIRE")||teams[0]);
const mine=C.buteurs.filter(b=>key(b[4])===key(t)),me=find(C,pref.p);
const tm=C.matches.filter(m=>m.a===t||m.b===t),played=tm.filter(m=>"sa" in m),next=tm.filter(m=>!("sa" in m)).sort((a,b)=>a.d.localeCompare(b.d));
const nd=next[0]?next.filter(m=>m.d.slice(0,7)===next[0].d.slice(0,7)&&lieu(m.j)===lieu(next[0].j)):[];
const res=m=>{const us=m.a===t,s1=us?m.sa:m.sb,s2=us?m.sb:m.sa,o=us?m.b:m.a;return `<li><span class="${s1>s2?"w":s1<s2?"l":"n"}">${s1>s2?"V":s1<s2?"D":"N"}</span> ${esc(cap(o))} <b>${s1} – ${s2}</b>${m.prol?" (prol.)":""} <small>${esc(lieu(m.j))}</small></li>`};
const rk=C.rank.find(r=>r.eq===t);
box.innerHTML=`<h2>Circuits fermés <small>${esc(C.nom)}</small></h2>
<p class="lgnote">Choisis la <b>catégorie</b>, ton <b>équipe</b> et tape ton <b>nom</b> (majuscules et accents sans importance). horse-ball.org n'affiche pas les numéros : les buts sont retrouvés par le nom. Résultats mis à jour automatiquement depuis horse-ball.org.</p>
<div class="lgsel"><label>Catégorie<select id="cfC">${Object.keys(D.cats).map(c=>`<option value="${c}"${c===pref.c?" selected":""}>${esc(D.cats[c].nom)}</option>`).join("")}</select></label>
<label>Équipe<select id="cfT">${teams.map(x=>`<option${x===t?" selected":""}>${esc(x)}</option>`).join("")}</select></label>
<label>Joueur (nom)<input id="cfP" list="cfL" value="${esc(pref.p||"")}" placeholder="Tape ton nom" autocomplete="off"><datalist id="cfL">${mine.map(b=>`<option value="${esc(cap(b[1]))}">`).join("")}</datalist></label></div>
<div class="lgc"><b>Prochaine étape</b>${nd.length?`<p>${esc(lieu(nd[0].j))}, ${dt(nd[0].d)}${nd.length>1?` et ${dt(nd[nd.length-1].d)}`:""}</p><ul class="cfm">${nd.map(m=>`<li>${esc(cap(m.a===t?m.b:m.a))} <small>${dt(m.d)}</small></li>`).join("")}</ul>`:"<p>Saison terminée.</p>"}</div>
<div class="lgc"><b>Classement</b><p>${rk?`${rk.pos}<sup>${rk.pos>1?"e":"er"}</sup> sur ${C.rank.length} · ${rk.pts} pts`:""} <small>(au ${dt(C.maj)})</small></p>
<table><tr><th></th><th>Équipe</th><th>J</th><th>G</th><th>P</th><th>+/-</th><th>Pts</th></tr>${C.rank.map(r=>`<tr${r.eq===t?' class="me"':""}><td>${r.pos}</td><td>${esc(cap(r.eq))}</td><td>${r.j}</td><td>${r.g}</td><td>${r.p}</td><td>${r.ga}</td><td><b>${r.pts}</b></td></tr>`).join("")}</table></div>
<div class="lgc"><b>Derniers résultats</b>${played.length?`<ul class="cfm">${played.slice(-6).reverse().map(res).join("")}</ul>`:"<p>Pas encore de match joué.</p>"}</div>
<div class="lgc"><b>Buts</b><p>${me?`${esc(cap(me[1]))} : <b>${me[2]} but${me[2]>1?"s":""}</b> en ${me[3]} match${me[3]>1?"s":""} · ${me[0]}<sup>${me[0]>1?"e":"er"}</sup> au classement des buteurs`:pref.p?`« ${esc(pref.p)} » n'a pas encore de but enregistré sur horse-ball.org dans cette catégorie.`:"Tape ton nom pour voir tes buts. Si tu n'es pas trouvé, c'est que tu n'as pas encore de but enregistré sur horse-ball.org."}</p>
${mine.length?`<p class="cfb">Buteurs de l'équipe : ${mine.slice(0,5).map(b=>`${esc(cap(b[1]))} ${b[2]}`).join(" · ")}</p>`:""}</div>
<button id="cfUp" class="lgup">Mettre à jour</button><p class="foot">Source : horse-ball.org (données non officielles) · vérifié ${D.lu?dtl(D.lu):""}</p>`;
$("cfUp").onclick=()=>{$("cfUp").textContent="Mise à jour…";load(true)};
$("cfC").onchange=e=>{pref.c=e.target.value;sv();render(cur)};$("cfT").onchange=e=>{pref.t=e.target.value;sv();render(cur)};$("cfP").onchange=e=>{pref.p=e.target.value.trim();sv();render(cur)}}
function find(C,q){q=nz(q);if(q.length<3)return null;const w=q.split(" ");return C.buteurs.find(b=>nz(b[1])===q)||C.buteurs.find(b=>{const n=nz(b[1]);return w.every(x=>n.split(" ").includes(x))})||C.buteurs.find(b=>nz(b[1]).includes(q))||null}
const dtl=s=>{const d=new Date(s.replace("Z",":00Z"));return `le ${d.getDate()} ${M[d.getMonth()]} à ${String(d.getHours()).padStart(2,"0")}h${String(d.getMinutes()).padStart(2,"0")}`};
const sv=()=>{try{localStorage.setItem(K,JSON.stringify(pref))}catch(e){}};
let last="";window.CF=cur=>{last=cur;render(cur)};
function load(btn){const msg=t=>{const b=$("cfUp");if(b)b.textContent=t};
 fetch(RAW+"?t="+Date.now(),{cache:"no-store"}).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>fetch("../data/cf.json?t="+Date.now(),{cache:"no-store"}).then(r=>r.json()))
 .then(j=>{const nw=!D||j.maj!==D.maj;D=j;render(last);if(btn)msg(nw&&btn?"À jour":"Déjà à jour")}).catch(()=>msg("Pas de connexion, réessaie"))}
load(false);
})();
