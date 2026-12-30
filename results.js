/* Safin's page: who voted, what they voted, and the button that turns votes into points. */
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let key=decodeURIComponent(location.hash.replace(/^#k=/,''))||sessionStorage.getItem('cf_key')||'',D=null,who='',err='',info='';
if(location.hash)history.replaceState(null,'',location.pathname);
const api=(p,o={})=>fetch(p,{...o,headers:{'X-Key':key,'Content-Type':'application/json'}});
const ar=(q,en)=>(q.o.find(o=>o.en===en)||{ar:en}).ar,nm=n=>{const q=D.q.find(q=>!q.h);return ar(q,n)};
const votes=q=>{const m=new Map();D.voters.forEach(v=>{const x=v.a[q.id];if(x)m.set(x,[...(m.get(x)||[]),v.name])});return[...m].map(([en,by])=>({en,by})).sort((a,b)=>b.by.length-a.by.length)};
/* top answers -> points that add up to 100 (largest remainder) */
function points(q){const top=votes(q).slice(0,q.h?8:6),n=top.reduce((s,x)=>s+x.by.length,0);if(!n)return[];const r=top.map(x=>({...x,e:100*x.by.length/n}));r.forEach(x=>x.p=Math.floor(x.e));let left=100-r.reduce((s,x)=>s+x.p,0);[...r].sort((a,b)=>(b.e-b.p)-(a.e-a.p)).slice(0,left).forEach(x=>x.p++);return r}
/* a question needs 3 voters and 2 different answers before the game can use it */
const ready=q=>{const v=votes(q);return v.length>1&&v.reduce((s,x)=>s+x.by.length,0)>2};
const usable=()=>D.q.filter(ready),people=()=>D.voters.filter(v=>Object.keys(v.a).length);
async function load(){err='';if(key)try{const r=await api('/api/results');if(r.ok){D=await r.json();sessionStorage.setItem('cf_key',key)}else{D=null;err=r.status===503?'المفتاح السري SURVEY_KEY مو محطوط بـ Coolify.':'المفتاح غلط.'}}catch(e){err='ما في اتصال بالسيرفر.'}draw()}
function draw(){if(!D){$('app').innerHTML=`<h1>نتائج التصويت</h1><section><label for="k">المفتاح السري</label><input id="k" type="password" autocomplete="off"><button class="main" data-x="login">افتح النتائج</button><p role="alert">${err}</p></section>`;return}
const P=people(),U=usable(),me=D.voters.find(v=>v.name===who);
$('app').innerHTML=`<h1>نتائج التصويت</h1>${D.lasting?'':'<p class="warn">انتبه: الأصوات بتنمحي مع أول Deploy جديد. ضيف Persistent Storage على المسار /data بـ Coolify قبل ما تبعت الرابط.</p>'}
<section><h2>${P.length} صوّتوا، و${U.length} سؤال جاهز من ${D.q.length}</h2><div class="row"><button data-x="link">انسخ رابط التصويت</button><button data-x="load">حدّث</button><button class="main" data-x="use" ${U.length?'':'disabled'}>حط النقاط باللعبة</button></div><p role="status">${err||info||'السؤال بيصير جاهز لما يصوّتوا عليه 3 أشخاص ويطلع جوابين مختلفين. كبسة «حط النقاط» لازم تكون من نفس المتصفح اللي رح تلعبوا عليه.'}</p></section>
<section class="people"><h2>مين صوّت</h2><div class="row">${P.map(v=>`<button data-w="${esc(v.name)}" class="${v.name===who?'on':''}" aria-pressed="${v.name===who}">${esc(nm(v.name))} (${Object.keys(v.a).length})</button>`).join('')||'لسا ما حدا صوّت.'}</div>
${me?`<div>${D.q.filter(q=>me.a[q.id]).map(q=>`<div class="mine"><span>${esc(q.q.ar)}</span><b>${esc(ar(q,me.a[q.id]))}</b></div>`).join('')}</div><button class="red" data-x="del">امسح صوت ${esc(nm(who))}</button>`:''}</section>
${D.q.map((q,i)=>`<section><h2>${i+1}. ${esc(q.q.ar)}</h2>${points(q).map(x=>`<div class="a"><b>${esc(ar(q,x.en))}</b><b>${x.p}</b><i style="width:${x.p}%"></i><small>${x.by.map(n=>esc(nm(n))).join('، ')}</small></div>`).join('')||'<p>لسا ما في أصوات.</p>'}</section>`).join('')}`}
const X={login(){key=$('k').value.trim();load()},load(){info='';load()},
async link(){const l=location.origin+'/vote';try{await navigator.clipboard.writeText(l);info='انتسخ الرابط: '+l}catch(e){info=l}draw()},
use(){const q={};usable().forEach(x=>q[x.id]=points(x).map(a=>({en:a.en,ar:ar(x,a.en),p:a.p})));try{localStorage.setItem('xi_usev','true');localStorage.setItem('xi_votes',JSON.stringify({n:people().length,at:Date.now(),q}));info=`تم! ${Object.keys(q).length} سؤال صاروا باللعبة بنقاط العيلة. إذا صوّت حدا بعد هيك، اكبس مرة تانية.`}catch(e){info='المتصفح ما سمح بالحفظ.'}draw()},
async del(){if(!confirm(`امسح كل أصوات ${nm(who)}؟ ما في رجعة.`))return;const r=await api('/api/remove',{method:'POST',body:JSON.stringify({name:who})}).catch(()=>null);const ok=r&&r.ok;who='';await load();if(!ok){err='ما انمسح الصوت، جرّب مرة تانية.';draw()}}};
$('app').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.w){who=who===b.dataset.w?'':b.dataset.w;draw()}else X[b.dataset.x]()};
$('app').onkeydown=e=>{if(e.key==='Enter'&&e.target.id==='k')X.login()};
load();
