{
const CAV=false;
const PUB=window.MODE==="public";
const KEY=PUB?"hb-pub-v1":"hb-v1";
try{if(!PUB&&!localStorage.getItem(KEY)){const old=["hb-groom-v1","hb-cav-v1"];for(const o of old){const v=localStorage.getItem(o);if(v){localStorage.setItem(KEY,v);const tb=localStorage.getItem(o+"-tab");if(tb)localStorage.setItem(KEY+"-tab",tb);break}}}}catch(e){}
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const now=()=>Date.now();
const pl=(n,w)=>n+" "+w+(n>1?"s":"");

/* ---------- État ---------- */
const FULL=()=>{const nz=x=>String(x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim().split(" ").filter(w=>w&&w!=="et"&&w!=="de").map(w=>w.replace(/[st]$/,"")).sort().join(" "),seen=new Set(LAMOTTE.flatMap(s=>s[3].map(i=>nz(i[1])))),ex=[];for(const x of [...SEED_YANN,...[SEED,SEED_PUB].flatMap(S=>Object.values(S).flatMap(v=>v.extra||[]))]){const n=nz(x.t);if(!seen.has(n)){seen.add(n);ex.push({id:x.id,s:x.s,t:x.t,ok:1})}}return{extra:ex,removed:[]}};
const fresh=t=>{const SD=PUB?SEED_PUB:SEED,s=/^u[0-9a-z]+$/.test(t)?FULL():SD[t]||SD[t==="circuits"?"lm":""]||{extra:[],removed:[]};return{pris:{},pt:0,extra:s.extra.map(x=>({id:x.id,s:x.s,t:x.t,ok:!!x.ok})),removed:[...s.removed],req:{},kept:{},tri:{},lbl:Object.fromEntries(Object.entries(s.lbl||{}).map(([k,v])=>[k,{t:v,ts:0}]))}};
const norm=(v,t)=>{const f=fresh(t);if(!v||typeof v!=="object")return f;return{pris:{...(v.pris||{})},pt:Number(v.pt)||0,extra:Array.isArray(v.extra)?v.extra.filter(x=>x&&x.id&&x.t).map(x=>({id:String(x.id),s:Number(x.s)||0,t:String(x.t).slice(0,120),ok:!!x.ok})):f.extra,removed:Array.isArray(v.removed)?v.removed.map(String):f.removed,req:{...(v.req||{})},kept:{...(v.kept||{})},tri:{...(v.tri||{})},lbl:{...(v.lbl||{})}}};
let state={},cur=TABS[0][0];
const IDS=()=>TABCFG.map(o=>o.id);
try{const s=JSON.parse(localStorage.getItem(KEY)||"null")||{};if(!s.circuits&&s.lm)s.circuits=JSON.parse(JSON.stringify(s.lm));for(const t of IDS())state[t]=norm(s[t],t);cur=localStorage.getItem(KEY+"-tab")||cur}catch(e){for(const t of IDS())state[t]=fresh(t)}
if(!TABS.some(t=>t[0]===cur))cur=TABS[0][0];
for(const t of IDS())state[t].req={};
if(!CAV)for(const t of IDS()){const st=state[t];st.extra.forEach(x=>x.ok=true);for(const id in st.tri)if(st.tri[id]==="s"&&!st.removed.includes(id)){st.removed.push(id);delete st.pris[id];delete st.req[id]}st.tri={}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}}

/* ---------- Listes ---------- */
const DEF=SECTIONS.map(([k,n,it])=>[k,n,"",it.map(i=>[i[0],i[1],0,i[2]||""])]);
const lay=t=>LAYOUT[t]||DEF;
const BASE={};for(const [k,,it] of SECTIONS)for(const i of it)BASE[i[0]]=k;
function where(t,id,s0){const L=lay(t);if(L.some(x=>x[3].some(i=>i[0]===id)))return -1;if(L.some(x=>x[0]===s0))return s0;const f=(FALLBACK[t]||FALLBACK._)[s0];return f!==undefined&&L.some(x=>x[0]===f)?f:L[0][0]}
const sec=(t,k)=>{const s=state[t],rm=new Set(s.removed),L=lay(t),S=L.find(x=>x[0]===k);if(!S)return[];const ex=new Map(s.extra.map(x=>[x.id,x]));
const out=S[3].filter(i=>!rm.has(i[0])&&(i[0]!=="partPapiers"||papiers(t))).map(i=>{const e=ex.get(i[0]);return{id:i[0],t:i[1],reco:!!i[2],note:i[3]||(e&&!e.ok?(CAV?"Ajouté":"Ajouté, pas encore validé"):""),add:!!(e&&!e.ok)}});
for(const id in BASE)if(!rm.has(id)&&where(t,id,BASE[id])===k){const b=SECTIONS.find(x=>x[0]===BASE[id])[2].find(i=>i[0]===id);out.push({id,t:b[1],note:b[2]||""})}
const nz=v=>v.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g,""),seen=new Set(L.flatMap(x=>x[3]).filter(i=>!rm.has(i[0])).map(i=>nz((s.lbl[i[0]]||{}).t||i[1])));
for(const x of s.extra)if(!rm.has(x.id)&&where(t,x.id,x.s)===k&&!seen.has(nz(x.t)))out.push({id:x.id,t:x.t,note:x.ok?"":(CAV?"Ajouté":"Ajouté, pas encore validé"),add:!x.ok});
for(const o of out){const l=s.lbl[o.id];if(l&&l.t)o.t=l.t}return out};
function papiers(t){const s=state[t],rm=new Set(s.removed),nz=v=>String(v).toLowerCase().normalize("NFD").replace(/[^a-z]/g,""),ok=v=>nz(v).includes("papiersdelequide");
 if(!rm.has("xmxqi8qfhrkd"))return true;if(s.extra.some(x=>!rm.has(x.id)&&ok(x.t)))return true;return Object.entries(s.lbl).some(([id,l])=>!rm.has(id)&&l&&ok(l.t)&&id!=="partPapiers")}
const all=t=>lay(t).flatMap(x=>sec(t,x[0]));
const active=(t,items)=>items.filter(i=>state[t].tri[i.id]!=="s");
function counts(t,items=all(t)){const a=active(t,items),left=a.filter(i=>!state[t].pris[i.id]).length;return{left,total:a.length}}

/* ---------- Rendu ---------- */
document.body.classList.toggle("cav",CAV);
function theme(){const th=THEME[cur],b=document.body;b.style.setProperty("--blue",th[0]);b.style.setProperty("--org",th[4]);b.classList.toggle("tric",th[3]==="tri");const l=$("logo");l.hidden=!th[1];if(th[1]&&l.getAttribute("src")!=="../"+th[1])l.src="../"+th[1];l.alt="Logo "+th[2];const m=document.querySelector('meta[name=theme-color]');if(m)m.content=th[0]}
function renderTabs(){$("tabs").innerHTML=`<button class="tabcfg" aria-label="Gérer mes onglets">⚙︎ Onglets</button>`+TABS.map(([id,n])=>{const c=counts(id);return `<button role="tab" data-t="${id}" aria-selected="${id===cur}">${esc(n)}<b class="${c.left?"":"z"}">${c.left}</b></button>`}).join("");const nv=$("tabs"),sb=nv.querySelector("[aria-selected=true]");if(sb&&(sb.offsetLeft<nv.scrollLeft||sb.offsetLeft+sb.offsetWidth>nv.scrollLeft+nv.clientWidth))nv.scrollLeft=sb.offsetLeft-16}
function renderList(){const s=state[cur];
const L=lay(cur),blk=!!LAYOUT[cur];$("list").classList.toggle("blocks",blk);
$("list").innerHTML=L.map(([k,name,col])=>{const items=sec(cur,k);if(!items.length)return "";const c=counts(cur,items);
return (blk?`<section class="blk" style="--c:${col}">`:"")+`<h2 data-k="${k}">${esc(name)}<small>${c.left} / ${c.total} restant${c.left>1?"s":""}</small></h2><ul>`+items.map(i=>{const tr=s.tri[i.id]||"",rq=!!s.req[i.id];
return `<li class="${s.pris[i.id]?"on":""} ${tr==="s"?"del":""}" data-i="${esc(i.id)}"><label><input type="checkbox" ${s.pris[i.id]?"checked":""}><span class="t">${esc(i.t)}${i.reco?"<sup>*</sup>":""}${i.note?`<small>${esc(i.note)}</small>`:""}${rq&&!CAV?`<small class="rqn">Suppression demandée par la cavalière</small>`:""}</span></label>`+
(CAV?`<button class="rq" aria-pressed="${rq}">${rq?"Demandé":"Retirer ?"}</button>`:`<span class="tri" role="group" aria-label="Tri">${rq?`<button class="k">Garder</button>`:""}<button class="s">Suppr.</button><button class="ed" aria-label="Modifier le libellé"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></button></span>`)+`</li>`}).join("")+
`</ul><form class="add" data-k="${k}"><input type="text" maxlength="120" placeholder="Ajouter un article…" aria-label="Ajouter un article dans ${esc(name)}"><span class="ab"><button type="submit">Ajouter ici</button><button type="button" class="all">Ajouter dans toutes les listes</button></span></form>`+(blk?"</section>":"")}).join("")+(L.some(x=>x[3].some(i=>i[2]))?`<p class="foot">* Pas obligatoire, mais fortement recommandé.</p>`:"")}
function renderTop(){const c=counts(cur);$("num").textContent=c.left;$("num").classList.toggle("z",!c.left);$("lbl").textContent=c.left?`${c.left>1?"articles":"article"} encore à emmener sur ${c.total}`:"Tout est pris, bonne route !";$("bar").style.width=(c.total?(c.total-c.left)/c.total*100:0)+"%";
if(!CAV){const n=all(cur).filter(i=>state[cur].req[i.id]).length;$("reqs").classList.toggle("on",n>0);$("reqs").textContent=n?`${pl(n,"demande")} de suppression de la cavalière : touche « Suppr. » pour accepter ou « Garder » pour refuser.`:""}}
function render(){theme();renderTabs();renderList();renderTop();if(window.LG)LG(cur);if(window.CF)CF(cur);if(window.AM)AM(cur)}
function soft(){renderTabs();renderTop();document.querySelectorAll("#list h2").forEach(h=>{const c=counts(cur,sec(cur,Number(h.dataset.k)));h.querySelector("small").textContent=`${c.left} / ${c.total} restant${c.left>1?"s":""}`})}

/* ---------- Actions ---------- */
$("tabs").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.classList.contains("tabcfg")){openTabs(false);return}cur=b.dataset.t;try{localStorage.setItem(KEY+"-tab",cur)}catch(x){}render();scrollTo(0,0)});
$("list").addEventListener("change",e=>{const li=e.target.closest("li");if(!li)return;const s=state[cur],id=li.dataset.i;if(e.target.checked)s.pris[id]=true;else delete s.pris[id];s.pt=now();li.classList.toggle("on",e.target.checked);save();soft()});
$("list").addEventListener("click",e=>{const li=e.target.closest("li"),s=state[cur];
const t=e.target.closest(".tri button:not(.ed)");if(t&&li&&!CAV){const id=li.dataset.i;if(t.classList.contains("k")){s.kept[id]=now();delete s.req[id];save();render();toast("Demande refusée, article gardé");return}
const snap=JSON.stringify(s),nm=li.querySelector(".t").firstChild.textContent,tb=cur;if(!s.removed.includes(id))s.removed.push(id);delete s.pris[id];delete s.req[id];delete s.tri[id];save();render();toast(`« ${nm} » supprimé`,()=>{state[tb]=norm(JSON.parse(snap),tb);save();render()});return}
const ed=e.target.closest(".ed");if(ed&&li&&!CAV){editId=li.dataset.i;$("edTxt").value=li.querySelector(".t").firstChild.textContent;$("edit").classList.add("open");$("edTxt").focus();return}
const r=e.target.closest(".rq");if(r&&li){const id=li.dataset.i;if(s.req[id])delete s.req[id];else s.req[id]=now();save();render();return}
const a=e.target.closest(".add .all");if(a)addItem(a.closest("form"),true)});
$("list").addEventListener("submit",e=>{e.preventDefault();addItem(e.target,false)});
function addItem(f,every){const inp=f.querySelector("input"),t=inp.value.trim().slice(0,120);if(!t)return;const id="x"+now().toString(36)+Math.random().toString(36).slice(2,6),k=Number(f.dataset.k);for(const [tb] of (every?TABS:[[cur]]))state[tb].extra.push({id,s:k,t,ok:!CAV});save();render();toast(every?"Ajouté dans toutes les listes":"Ajouté");const n=document.querySelector(`#list form[data-k="${k}"] input`);if(n)n.focus()}

/* Renommer (groom) */
let editId=null;
function rename(every){const t=$("edTxt").value.trim().slice(0,120);$("edit").classList.remove("open");if(!t||!editId)return;const ts=now();for(const [tb] of (every?TABS:[[cur]]))state[tb].lbl[editId]={t,ts};save();render();toast(every?"Renommé dans tous les onglets":"Renommé")}
if(!CAV){$("edOne").addEventListener("click",()=>rename(false));$("edAll").addEventListener("click",()=>rename(true));$("edNo").addEventListener("click",()=>$("edit").classList.remove("open"));$("edTxt").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();rename(false)}})}
/* Dialogue */
let act=null;
function ask(txt,ok,fn){$("dlgTxt").textContent=txt;$("yes").textContent=ok;$("yes").hidden=!fn;$("no").textContent=fn?"Annuler":"OK";act=fn;$("dlg").classList.add("open")}
$("no").addEventListener("click",()=>$("dlg").classList.remove("open"));
$("yes").addEventListener("click",()=>{$("dlg").classList.remove("open");if(act)act();act=null});
const tabName=()=>TABS.find(t=>t[0]===cur)[1];
$("reset").addEventListener("click",()=>ask(`Décocher tous les articles de l'onglet « ${tabName()} » ?`,"Tout décocher",()=>{state[cur].pris={};state[cur].pt=now();save();render()}));
if(!CAV){
$("triBtn").addEventListener("click",()=>{const off=document.body.classList.toggle("notri");$("triBtn").setAttribute("aria-pressed",String(!off))});
}

/* ---------- Envoi / réception ---------- */
const b64=u8=>{let s="";for(let i=0;i<u8.length;i+=8192)s+=String.fromCharCode.apply(null,u8.subarray(i,i+8192));return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
const unb64=s=>{s=s.replace(/-/g,"+").replace(/_/g,"/");const b=atob(s);const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
async function pack(obj){const raw=new TextEncoder().encode(JSON.stringify(obj));if(window.CompressionStream){try{const z=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer());return "z"+b64(z)}catch(e){}}return "j"+b64(raw)}
async function unpack(code){const k=code[0],u=unb64(code.slice(1));let raw=u;if(k==="z"){raw=new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer())}else if(k!=="j")throw 0;return JSON.parse(new TextDecoder().decode(raw))}
function payload(){const tabs={};for(const [t] of TABS){const s=state[t];tabs[t]={p:Object.keys(s.pris),pt:s.pt,x:s.extra.map(x=>[x.id,x.s,x.t,x.ok?1:0]),r:s.removed,q:s.req,k:s.kept,l:s.lbl}}return{v:1,f:"u",at:now(),tabs,o:TABCFG.filter(o=>o.on&&o.id[0]==="u").map(({id,n,lg})=>({id,n,lg}))}}
function diff(d){if(!d||d.v!==1||!d.tabs)throw 0;const ch=new Map(),add=(k,o,t)=>{if(!ch.has(k))ch.set(k,{...o,tabs:[]});ch.get(k).tabs.push(t)};
for(const [t] of TABS){const i=d.tabs[t];if(!i)continue;const s=state[t],vis=new Map(all(t).map(x=>[x.id,x.t])),rm=new Set(s.removed),nz=v=>String(v).toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g,""),names=new Set([...vis.values()].map(nz));
 for(const id of (i.r||[]).map(String))if(vis.has(id))add("d"+id,{ty:"d",id,t:vis.get(id)},t);
 for(const [id,k,txt,ok] of (i.x||[])){if(!id||!txt||rm.has(String(id))||s.extra.some(x=>x.id===String(id))||names.has(nz(txt)))continue;add("a"+id+txt,{ty:"a",id:String(id),k:Number(k)||0,t:String(txt).slice(0,120)},t)}
 for(const [id,l] of Object.entries(i.l||{}))if(l&&l.t&&vis.has(id)&&nz(l.t)!==nz(vis.get(id))&&(Number(l.ts)||0)>((s.lbl[id]||{}).ts||0))add("r"+id+l.t,{ty:"r",id,o:vis.get(id),t:String(l.t).slice(0,120),ts:Number(l.ts)},t)}
for(const o of (d.o||[]))if(o&&/^u[a-z0-9]+$/.test(o.id)&&!TABCFG.some(x=>x.id===o.id)&&d.tabs[o.id])ch.set("o"+o.id,{ty:"o",id:o.id,t:String(o.n||"Onglet").slice(0,30),lg:LOGOS[o.lg]?o.lg:"aucun",tabs:[]});
return [...ch.values()]}
function apply(list,d,chk){for(const c of list)if(c.ty==="o"){const i=d.tabs[c.id];TABCFG.push({id:c.id,n:c.t,lg:c.lg,on:1});state[c.id]=norm({extra:(i.x||[]).map(([id,s,t])=>({id,s,t,ok:true})),removed:i.r||[],lbl:i.l||{}},c.id);saveCfg()}
 applyCfg(TABCFG);for(const c of list)for(const t of c.tabs){const s=state[t];
 if(c.ty==="d"){if(!s.removed.includes(c.id))s.removed.push(c.id);delete s.pris[c.id]}
 else if(c.ty==="a"){if(!s.extra.some(x=>x.id===c.id))s.extra.push({id:c.id,s:c.k,t:c.t,ok:true})}
 else s.lbl[c.id]={t:c.t,ts:c.ts}}
 if(chk)for(const [t] of TABS){const i=d.tabs[t];if(!i)continue;const s=state[t];if((Number(i.pt)||0)>s.pt){s.pris={};for(const id of (i.p||[]))if(!s.removed.includes(String(id)))s.pris[String(id)]=true;s.pt=Number(i.pt)}}
 save();render()}
let REV=null;
function review(d){const list=diff(d),newer=TABS.some(([t])=>d.tabs[t]&&(Number(d.tabs[t].pt)||0)>state[t].pt);REV={d,list};$("recv").classList.remove("open");
 if(!list.length&&!newer){ask("Rien de nouveau dans cette liste : elle est identique à la tienne.","",null);return}
 const tn=t=>TABS.find(x=>x[0]===t)[1],tl=c=>c.tabs.length===TABS.length?"tous les onglets":c.tabs.map(tn).join(", ");
 $("revTxt").textContent=list.length?`${pl(list.length,"changement")} proposé${list.length>1?"s":""}. Décoche ce que tu refuses :`:"Pas de changement dans les articles.";
 $("revList").innerHTML=list.map((c,n)=>`<label><input type="checkbox" data-n="${n}" checked><span><span class="ty ${c.ty}">${c.ty==="o"?"Nouvel onglet":c.ty==="a"?"Ajout":c.ty==="d"?"Suppression":"Nouveau nom"}</span> ${c.ty==="r"?`${esc(c.o)} → <b>${esc(c.t)}</b>`:esc(c.t)}<small>${esc(tl(c))}</small></span></label>`).join("");
 $("revChk").checked=false;$("revChk").parentNode.hidden=!newer;$("rev").classList.add("open")}
$("revAll").addEventListener("click",()=>$("revList").querySelectorAll("input").forEach(i=>i.checked=true));
$("revNo").addEventListener("click",()=>{$("rev").classList.remove("open");REV=null;toast("Changements refusés")});
$("revGo").addEventListener("click",()=>{if(!REV)return;const ok=[...$("revList").querySelectorAll("input:checked")].map(i=>REV.list[Number(i.dataset.n)]);apply(ok,REV.d,$("revChk").checked);$("rev").classList.remove("open");toast(ok.length?`${pl(ok.length,"changement")} appliqué${ok.length>1?"s":""}`:"Aucun changement appliqué");REV=null});
const otherUrl=()=>new URL(PUB?"../public/":"../checklist/",location.href).href;
const HELP={send:"<h3>Envoyer ma liste</h3><p>Envoie ta liste (articles et coches) par WhatsApp ou SMS. Tu choisis l'application et la personne, elle reçoit un lien.</p><p>Exemple : la veille du départ, coche ce qui est prêt et envoie ta liste à ton groom.</p><p>Tes onglets perso partent aussi : la personne qui reçoit peut les accepter.</p>",
get:"<h3>Recevoir une liste</h3><p>Sert notamment à <b>prévenir son groom</b> des articles <b>déjà préparés</b> et de ceux <b>qui manquent</b> : le cavalier coche ce qui est prêt et envoie sa liste, le groom la reçoit.</p><ol><li>Touche le lien reçu. Si l'appli ne s'ouvre pas, copie le lien, touche « Recevoir une liste », puis « Coller » et « Mettre à jour ».</li><li>Coche <b>« Reprendre aussi ses coches »</b> pour voir ce qui est déjà prêt : ce qui reste décoché est ce qui manque.</li><li>Les ajouts, suppressions et changements de nom proposés s'affichent un par un : décoche ce que tu refuses, puis « Appliquer ». Rien ne change sans ton accord.</li></ol>",
tri:"<h3>Modifier la liste</h3><p><b>Bouton foncé</b> : mode modification. La case « Ajouter un article… » apparaît en bas de chaque bloc (« Ajouter ici » ou « dans toutes les listes »), « Suppr. » retire un article et le crayon le renomme.</p><p><b>Bouton clair</b> : liste épurée, sans ces boutons, pour cocher tranquillement au moment de charger le van.</p><p>Tout est enregistré automatiquement.</p>",
reset:"<h3>Tout décocher</h3><p>Remet à zéro les coches de l'onglet affiché, pour préparer le prochain départ. Les articles restent, seules les coches disparaissent. L'appli demande confirmation.</p>"};
document.querySelectorAll(".hlp").forEach(b=>b.addEventListener("click",()=>{$("aideTxt").innerHTML=HELP[b.dataset.h];$("aide").classList.add("open")}));
$("aideOk").addEventListener("click",()=>$("aide").classList.remove("open"));
$("send").addEventListener("click",async()=>{const code=await pack(payload());const url=otherUrl()+"#d="+code;const text="Ma check-list horseball. Ouvre le lien, ou copie-le et colle-le dans « Recevoir une liste » de ton appli :";
 if(navigator.share){try{await navigator.share({title:"Check-list horseball",text,url});return}catch(e){if(e&&e.name==="AbortError")return}}
 try{await navigator.clipboard.writeText(text+"\n"+url);toast("Lien copié : colle-le dans un SMS ou WhatsApp")}catch(e){$("code").value=url;$("recv").classList.add("open");toast("Copie ce lien à la main")}});
$("get").addEventListener("click",()=>{$("code").value="";$("recv").classList.add("open");$("code").focus()});
$("rClose").addEventListener("click",()=>$("recv").classList.remove("open"));
$("rPaste").addEventListener("click",async()=>{try{$("code").value=await navigator.clipboard.readText()}catch(e){toast("Colle le lien dans la case (appui long > Coller)")}});
$("rGo").addEventListener("click",()=>doImport($("code").value));
async function doImport(txt){const m=String(txt).match(/#d=([A-Za-z0-9_-]+)/)||String(txt).trim().match(/^([zj][A-Za-z0-9_-]+)$/);if(!m){ask("Je ne reconnais pas ce lien. Copie bien le lien entier reçu par message.","",null);return}
 try{review(await unpack(m[1]))}catch(e){ask("Ce lien est abîmé ou incomplet. Demande un nouvel envoi.","",null)}}
let tt;function toast(s,undo){const t=$("toast");t.textContent=s;if(undo){const b=document.createElement("button");b.textContent="Annuler";b.onclick=()=>{undo();t.classList.remove("on")};t.append(" ",b)}t.classList.toggle("act",!!undo);t.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("on"),undo?6000:2600)}


/* ---------- Gestion des onglets ---------- */
function saveCfg(){try{localStorage.setItem(TABKEY,JSON.stringify(TABCFG))}catch(e){}}
let TD=null;
const dlg=document.createElement("div");dlg.className="dlg";dlg.id="tabDlg";
dlg.innerHTML=`<div><h3 id="tdT"></h3><p id="tdSub" class="tdsub"></p><div id="tdList"></div>
<button id="tdFull" class="tdfull">➕ Ajouter une nouvelle liste complète</button>
<div class="tdadd"><b>Ajouter un onglet</b><input id="tdN" maxlength="30" placeholder="Nom (ex. Concours de Lyon)" aria-label="Nom du nouvel onglet">
<label>Logo <select id="tdL"></select></label><label>Liste de départ <select id="tdS"></select></label><button id="tdAdd">Ajouter l'onglet</button></div>
<div class="row"><button id="tdNo">Annuler</button><button class="go" id="tdOk">Enregistrer</button></div></div>`;
document.body.append(dlg);
const lgOpts=sel=>Object.keys(LOGO_NOM).map(k=>`<option value="${k}"${k===sel?" selected":""}>${esc(LOGO_NOM[k])}</option>`).join("");
const lgImg=k=>LOGOS[k]&&LOGOS[k][1]?`<img src="../${LOGOS[k][1]}" alt="">`:`<span class="nolg"></span>`;
function drawTabs(){$("tdList").innerHTML=TD.map((o,i)=>`<div class="tdr${o.on?"":" off"}" data-i="${i}"><label class="tdon"><input type="checkbox" ${o.on?"checked":""} aria-label="Afficher ${esc(o.n)}"></label>
<span class="tdc"><input class="tdn" value="${esc(o.n)}" maxlength="30" aria-label="Nom de l'onglet"><span class="tdlg">${lgImg(o.lg)}<select class="tdl" aria-label="Logo">${lgOpts(o.lg)}</select></span></span>
<span class="tdmv"><button class="up" aria-label="Monter"${i?"":" disabled"}>▲</button><button class="dn" aria-label="Descendre"${i<TD.length-1?"":" disabled"}>▼</button>${o.id[0]==="u"?`<button class="del" aria-label="Supprimer l'onglet">✕</button>`:""}</span></div>`).join("");
$("tdS").innerHTML=`<option value="">Liste complète (la plus complète)</option>`+TD.map(o=>`<option value="${o.id}">Copie de « ${esc(o.n)} »</option>`).join("")}
function openTabs(first){TD=TABCFG.map(o=>({...o}));$("tdT").textContent=first?"Bienvenue ! Choisis tes onglets":"Mes onglets";
$("tdSub").textContent=first?"Coche les onglets qui t'intéressent, renomme-les si tu veux et choisis leur logo. Tu pourras tout changer plus tard avec « ⚙︎ Onglets »."
:"Coche pour afficher, décoche pour cacher. Renomme, choisis le logo, change l'ordre, ou ajoute ton propre onglet.";
$("tdN").value="";$("tdL").innerHTML=lgOpts("loire");drawTabs();dlg.classList.add("open")}
$("tdList").addEventListener("input",e=>{const r=e.target.closest(".tdr");if(!r)return;const o=TD[Number(r.dataset.i)];
 if(e.target.classList.contains("tdn"))o.n=e.target.value;else if(e.target.type==="checkbox"){o.on=e.target.checked?1:0;r.classList.toggle("off",!o.on)}
 else if(e.target.classList.contains("tdl")){o.lg=e.target.value;drawTabs()}});
$("tdList").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const i=Number(b.closest(".tdr").dataset.i);
 if(b.classList.contains("up")&&i>0)[TD[i-1],TD[i]]=[TD[i],TD[i-1]];else if(b.classList.contains("dn")&&i<TD.length-1)[TD[i+1],TD[i]]=[TD[i],TD[i+1]];
 else if(b.classList.contains("del")){TD.splice(i,1)}drawTabs()});
$("tdAdd").addEventListener("click",()=>{const n=$("tdN").value.trim().slice(0,30);if(!n){$("tdN").focus();toast("Donne un nom à l'onglet");return}
 TD.push({id:"u"+now().toString(36),n,lg:$("tdL").value,on:1,from:$("tdS").value});$("tdN").value="";drawTabs();toast("Onglet « "+n+" » ajouté : touche Enregistrer")});
$("tdFull").addEventListener("click",()=>{let n=$("tdN").value.trim().slice(0,30)||"Nouvelle liste",k=2;const b=n;while(TD.some(o=>o.n===n))n=b+" "+k++;
 TD.push({id:"u"+now().toString(36),n,lg:$("tdL").value,on:1,from:""});$("tdN").value="";drawTabs();toast("« "+n+" » ajoutée avec la liste complète : touche Enregistrer (tu pourras la renommer)")});
$("tdNo").addEventListener("click",()=>{dlg.classList.remove("open");if(FIRST_RUN){FIRST_RUN=false;saveCfg()}});
$("tdOk").addEventListener("click",()=>{if(!TD.some(o=>o.on)){toast("Garde au moins un onglet");return}
 for(const o of TD){o.n=(o.n||"").trim().slice(0,30)||"Onglet";if(!state[o.id]){if(o.from&&state[o.from]){const c=JSON.parse(JSON.stringify(state[o.from]));c.pris={};c.pt=0;c.req={};state[o.id]=c}else state[o.id]=fresh(o.id)}delete o.from}
 for(const id in state)if(id[0]==="u"&&!TD.some(o=>o.id===id))delete state[id];
 applyCfg(TD);saveCfg();FIRST_RUN=false;if(!TABS.some(t=>t[0]===cur))cur=TABS[0][0];try{localStorage.setItem(KEY+"-tab",cur)}catch(x){}
 save();dlg.classList.remove("open");render();toast("Onglets enregistrés")});

render();
if(FIRST_RUN&&!location.hash.startsWith("#d="))openTabs(true);
if(location.hash.startsWith("#d=")){const h=location.hash;try{history.replaceState(null,"",location.pathname)}catch(e){}doImport(h)}
if("serviceWorker" in navigator){const had=!!navigator.serviceWorker.controller;let rl=false;
 navigator.serviceWorker.addEventListener("controllerchange",()=>{if(had&&!rl){rl=true;location.reload()}});
 navigator.serviceWorker.register("../sw.js",{scope:"../",updateViaCache:"none"}).then(r=>{r.update();document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")r.update().catch(()=>{})})}).catch(()=>{})}
}
