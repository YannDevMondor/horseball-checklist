/* Bloc Méditerranean League : prochain match, véto, classement, buteurs. Données: ../data/ml.json */
(function(){
const PUB=window.MODE==="public",K=PUB?"hb-league-pub":"hb-league",$=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
let D=null,pref={};try{pref=JSON.parse(localStorage.getItem(K)||"{}")}catch(e){}
pref.c=pref.c||"U16";pref.t=pref.t||"LOI";if(!PUB)pref.p=pref.p||"4";
const J=["dim.","lun.","mar.","mer.","jeu.","ven.","sam."],M=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
const dt=s=>{const d=new Date(s),h=d.getHours()||d.getMinutes()?` à ${String(d.getHours()).padStart(2,"0")}h${String(d.getMinutes()).padStart(2,"0")}`:" (horaire pas encore publié)";return `${J[d.getDay()]} ${d.getDate()} ${M[d.getMonth()]}${h}`};
let C=null;const nm=c=>(C.teams[c]||{nom:c}).nom;
function table(){const T={};for(const c in C.teams)T[c]={c,j:0,v:0,n:0,d:0,bp:0,bc:0};
for(const m of C.matches)if(m.st==="fin"){for(const [x,y,sx,sy] of [[m.a,m.b,m.sa,m.sb],[m.b,m.a,m.sb,m.sa]]){const r=T[x]||(T[x]={c:x,j:0,v:0,n:0,d:0,bp:0,bc:0});r.j++;r.bp+=sx;r.bc+=sy;sx>sy?r.v++:sx<sy?r.d++:r.n++}}
for(const r of Object.values(T))r.pts=3*r.v+2*r.n+r.d;
return Object.values(T).sort((a,b)=>b.pts-a.pts||(b.bp-b.bc)-(a.bp-a.bc)||b.bp-a.bp||nm(a.c).localeCompare(nm(b.c)))}
function scorers(){const S={};for(const m of C.matches)for(const k in m.g||{})S[k]=(S[k]||0)+m.g[k];return S}
function render(cur){const box=$("league");if(!box)return;if(cur!=="lm"||!D){box.hidden=true;return}box.hidden=false;
if(!D.cats[pref.c])pref.c=Object.keys(D.cats)[0];C=D.cats[pref.c];
const t=C.teams[pref.t]?pref.t:Object.keys(C.teams)[0],team=C.teams[t],pl=team.j.find(p=>p[0]===pref.p)||(PUB?["",""]:team.j[0])||["",""],key=t+"#"+pl[0],now=Date.now();
const next=C.matches.filter(m=>(m.a===t||m.b===t)&&m.st!=="fin"&&new Date(m.d).getTime()>now-(m.st==="live"?3*3600e3:1800e3)).sort((a,b)=>a.d.localeCompare(b.d))[0];
const vet=((C.vet||{})[t]||[]).filter(v=>new Date(v).getTime()>now-1800e3).sort()[0];
const stg=D.stages.find(s=>new Date(s.du+"T00:00").getTime()>now);
const OF=C.off&&C.off.rows&&new Date(C.off.maj)>=new Date(Math.max(0,...C.matches.filter(m=>m.st==="fin").map(m=>new Date(m.d).getTime())))?C.off.rows.map(r=>r.length>4?{c:r[0],j:r[1],v:r[2],d:r[4],bp:r[5],bc:0,pts:r[6]}:{c:r[0],j:r[1],v:"",d:"",bp:r[2],bc:0,pts:r[3]}):null;const tb=OF||table(),rk=tb.findIndex(r=>r.c===t)+1,S=scorers(),sc=Object.entries(S).sort((a,b)=>b[1]-a[1]),my=S[key]||0,myRk=my?sc.filter(x=>x[1]>my).length+1:0;
box.innerHTML=`<h2>Méditerranean League </h2>
<p class="lgnote">Choisis ta <b>catégorie</b>, ton <b>équipe</b> et ton <b>numéro</b> de joueur : l'appli les garde en mémoire. Tu vois alors ton prochain match, l'heure de la visite vétérinaire, le classement de ton équipe et tes buts. Les résultats officiels sont récupérés automatiquement dès qu'ils sont publiés (en général le soir de chaque étape) : touche « Mettre à jour » pour les charger.</p>
<div class="lgsel"><label>Catégorie<select id="lgC">${Object.keys(D.cats).map(c=>`<option value="${c}"${c===pref.c?" selected":""}>${esc(D.cats[c].nom)}</option>`).join("")}</select></label><label>Équipe<select id="lgT">${Object.keys(C.teams).sort((a,b)=>nm(a).localeCompare(nm(b))).map(c=>`<option value="${c}"${c===t?" selected":""}>${esc(nm(c))}</option>`).join("")}</select></label>
<label>Joueur<select id="lgP">${pl[0]?"":'<option value="" selected>Choisis ton numéro</option>'}${team.j.map(p=>`<option value="${esc(p[0])}"${p===pl?" selected":""}>n°${esc(p[0])} ${esc(p[1])}</option>`).join("")}</select></label></div>
<div class="lgc"><b>Prochain match</b>${next?`<p>${dt(next.d)}${next.st==="live"?' <em class="live">en cours</em>':""}<br>${esc(nm(next.a))} – ${esc(nm(next.b))}${next.st==="live"?` <strong>${next.sa} – ${next.sb}</strong>`:""}</p>`:"<p>Pas de match prévu pour l'instant.</p>"}</div>
<div class="lgc"><b>Prochaine visite vétérinaire</b><p>${vet?dt(vet):stg?`Horaire pas encore publié (prochaine étape : ${esc(stg.lieu)}, ${new Date(stg.du).getDate()} ${M[new Date(stg.du).getMonth()]})`:"Saison terminée"}</p></div>
<div class="lgc"><b>Classement de l'équipe</b><p>${tb.some(r=>r.j)?`${rk}<sup>${rk>1?"e":"er"}</sup> sur ${tb.length} équipes`:"Aucun match terminé pour l'instant"}</p>
<table><tr><th></th><th>Équipe</th><th>J</th><th>V</th><th>D</th><th>+/-</th><th>Pts</th></tr>${tb.map((r,i)=>`<tr${r.c===t?' class="me"':""}><td>${i+1}</td><td>${esc(nm(r.c))}</td><td>${r.j}</td><td>${r.v}</td><td>${r.d}</td><td>${r.bp-r.bc}</td><td><b>${r.pts}</b></td></tr>`).join("")}</table></div>
${pl[1]?`<div class="lgc"><b>${esc(pl[1])}</b><p>${my} but${my>1?"s":""} marqué${my>1?"s":""}${myRk?` · ${myRk}<sup>${myRk>1?"e":"er"}</sup> au classement des buteurs`:""}</p></div>`:""}
<button id="lgUp" class="lgup">Mettre à jour</button><p class="foot">Résultats du ${dt(D.maj)} · source : ${esc(D.src)}</p>`;
$("lgUp").onclick=()=>{$("lgUp").textContent="Mise à jour…";load(true)};
$("lgC").onchange=e=>{pref.c=e.target.value;pref.t="";pref.p="";sv();render(cur)};$("lgT").onchange=e=>{pref.t=e.target.value;pref.p="";sv();render(cur)};$("lgP").onchange=e=>{pref.p=e.target.value;sv();render(cur)}}
const sv=()=>{try{localStorage.setItem(K,JSON.stringify(pref))}catch(e){}};
let last="";window.LG=cur=>{last=cur;render(cur)};
function load(btn){fetch("https://raw.githubusercontent.com/YannDevMondor/horseball-checklist/main/data/ml.json?t="+Date.now(),{cache:"no-store"}).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>fetch("../data/ml.json?t="+Date.now(),{cache:"no-store"}).then(r=>r.json())).then(j=>{const nw=!D||j.maj!==D.maj;D=j;render(last);if(btn){const b=$("lgUp");if(b)b.textContent=nw?"À jour : nouveaux résultats":"Déjà à jour"}}).catch(()=>{const b=$("lgUp");if(b)b.textContent="Pas de connexion, réessaie"})}
load(false);
})();
