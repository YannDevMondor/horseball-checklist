/* Bloc Amateur : classement national club/amateur (horse-ball.org). Données: data/am.json, mises à jour automatiquement */
(function(){
const PUB=window.MODE==="public",K=PUB?"hb-am-pub":"hb-am",$=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const RAW="https://raw.githubusercontent.com/YannDevMondor/horseball-checklist/main/data/am.json";
let D=null,pref={};try{pref=JSON.parse(localStorage.getItem(K)||"{}")}catch(e){}
pref.r=pref.r||"Auvergne Rhône Alpes";
const M=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
const dt=s=>{const d=new Date(s+"T12:00");return `${d.getDate()} ${M[d.getMonth()]} ${d.getFullYear()}`};
const cap=s=>String(s).toLowerCase().replace(/(^|[ \-'])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase());
const f2=n=>(Math.round(n*100)/100).toLocaleString("fr-FR");
const lbl=r=>`${cap(r[3])} (${r[5]==="F"?"féminine":"mixte"}) · n°${r[1]}`;
function render(cur){let box=$("ambox");if(!box){box=document.createElement("section");box.id="ambox";const lg=$("league");lg.parentNode.insertBefore(box,lg.nextSibling)}
if(cur!=="amateur"||!D){box.hidden=true;return}box.hidden=false;
const regs=[...new Set(D.rows.map(r=>r[6]))].sort((a,b)=>a.localeCompare(b));if(!regs.includes(pref.r))pref.r=regs[0];
const R=D.rows.filter(r=>r[6]===pref.r),cl=[...new Set(R.map(r=>r[4]))].sort((a,b)=>a.localeCompare(b));
if(!cl.includes(pref.c))pref.c="";
const T=R.filter(r=>r[4]===pref.c),me=T.find(r=>r[1]===pref.e)||T[0],rr=me?R.indexOf(me)+1:0;
box.innerHTML=`<h2>Amateur <small>Classement national club</small></h2>
<p class="lgnote">Choisis ta <b>région</b>, ton <b>club</b> et ton <b>équipe</b> (le n° est le code de l'équipe). Il n'existe pas de résultats de matchs ni de buteurs publiés pour les amateurs : seul le classement national est disponible. Mis à jour automatiquement depuis horse-ball.org.</p>
<div class="lgsel"><label>Région<select id="amR">${regs.map(x=>`<option${x===pref.r?" selected":""}>${esc(x)}</option>`).join("")}</select></label>
<label>Club<select id="amC"><option value="">— choisis ton club —</option>${cl.map(x=>`<option value="${esc(x)}"${x===pref.c?" selected":""}>${esc(cap(x))}</option>`).join("")}</select></label>
${T.length?`<label>Équipe<select id="amE">${T.map(r=>`<option value="${r[1]}"${r===me?" selected":""}>${esc(lbl(r))}</option>`).join("")}</select></label>`:""}</div>
${me?`<div class="lgc"><b>${esc(cap(me[3]))} (${me[5]==="F"?"féminine":"mixte"})</b><p><b>${me[0]}<sup>${me[0]>1?"e":"er"}</sup></b> au classement national sur ${D.rows.length} équipes · ${rr}<sup>${rr>1?"e":"re"}</sup> de la région</p>
<p>Indice : ${f2(me[2])} → <b>${f2(me[8])}</b> <span class="${me[7]>0?"up":me[7]<0?"dn":""}">(${me[7]>0?"+":""}${f2(me[7])} sur la période)</span></p></div>`:""}
<div class="lgc"><b>Classement de la région</b><table><tr><th>Nat.</th><th>Équipe</th><th></th><th>Évol.</th><th>Indice</th></tr>${R.slice(0,15).concat(R.slice(15).filter(r=>r===me)).map(r=>`<tr${r===me?' class="me"':""}><td>${r[0]}</td><td>${esc(cap(r[3]))}</td><td>${r[5]}</td><td>${r[7]>0?"+":""}${f2(r[7])}</td><td><b>${f2(r[8])}</b></td></tr>`).join("")}</table>${R.length>15?`<p class="foot">${R.length} équipes dans la région, les 15 premières sont affichées.</p>`:""}</div>
<button id="amUp" class="lgup">Mettre à jour</button><p class="foot">Classement national au ${dt(D.maj)} · source : horse-ball.org (données non officielles)</p>`;
$("amUp").onclick=()=>{$("amUp").textContent="Mise à jour…";load(true)};
$("amR").onchange=e=>{pref.r=e.target.value;pref.c="";pref.e=0;sv();render(cur)};$("amC").onchange=e=>{pref.c=e.target.value;pref.e=0;sv();render(cur)};if($("amE"))$("amE").onchange=e=>{pref.e=Number(e.target.value);sv();render(cur)}}
const sv=()=>{try{localStorage.setItem(K,JSON.stringify(pref))}catch(e){}};
let last="";window.AM=cur=>{last=cur;render(cur)};
function load(btn){const msg=t=>{const b=$("amUp");if(b)b.textContent=t};
 fetch(RAW+"?t="+Date.now(),{cache:"no-store"}).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>fetch("../data/am.json?t="+Date.now(),{cache:"no-store"}).then(r=>r.json()))
 .then(j=>{const nw=!D||j.maj!==D.maj;D=j;render(last);if(btn)msg(nw?"À jour":"Déjà à jour")}).catch(()=>msg("Pas de connexion, réessaie"))}
load(false);
})();
