{
const K='shopbook.v1';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,10);
const r2=n=>Math.round(n*100)/100;
const num=v=>{const n=parseFloat(String(v??'').replace(/,/g,''));return isFinite(n)?n:0};
const M={cashUSD:'Cash US$',cashZiG:'Cash ZiG',ecocash:'EcoCash',innbucks:'InnBucks',credit:'On credit'};
const mobile=m=>m==='ecocash'||m==='innbucks';
const sameDay=t=>new Date(t).toDateString()===new Date().toDateString();
const time=t=>new Date(t).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
const dt=t=>new Date(t).toLocaleDateString([], {day:'numeric',month:'short'})+', '+time(t);
const RS=['Damaged','Expired','Stolen','Lost','Used in the shop','Other'];
const EX=['Transport','Rent','Electricity','Wages','Airtime and data','Taxes and licences','Other'];
const SP=[['cashUSD','USD'],['cashZiG','ZiG'],['ecocash','USD'],['ecocash','ZiG'],['innbucks','USD'],['innbucks','ZiG'],['credit','USD']];
const spLabel=([m,c])=>m.startsWith('cash')||m==='credit'?M[m]:M[m]+' '+(c==='ZiG'?'ZiG':'US$');

function seed(){
  const P=[['Bread loaf',1,.8,20,5],['Sugar 2kg',2.5,2,12,4],['Cooking oil 2L',4,3.2,8,3],['Rice 2kg',2.8,2.2,10,3],['Orange drink 2L',3.5,2.7,6,2],['Soap bar',.5,.35,30,10],['Matches (10 boxes)',.5,.3,3,5],['Mealie meal 10kg',7,5.8,5,2]];
  return {v:2,shop:'My shop',rate:26.5,sample:true,
    products:P.map(([name,price,cost,qty,low])=>({id:uid(),name,price,cost,qty,low})),
    sales:[],moves:[],sms:[],people:[],exp:[],buys:[],quotes:[]};
}
let S=null;
try{S=JSON.parse(localStorage.getItem(K))}catch(e){}
if(!S||!S.products)S=seed();
/* ---------- free trial and unlock codes ---------- */
const SELLER={name:'Jerry',phone:'0784514518',wa:'+36 30 478 0955'}; // phone = EcoCash, wa = WhatsApp // put Jerry's EcoCash / WhatsApp number here
const KEY='sb-zw-7f3k9q-2026';
const DAY=864e5,TRIAL=30;
const AL='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const MON={'1':1,'3':3,'6':6,'Y':12};
const PLANS={S:{name:'Small',price:5,what:'1 phone. Works offline.'},M:{name:'Medium',price:12,what:'Up to 3 phones share one shop.'},B:{name:'Big',price:25,what:'Up to 10 phones, permission levels for staff, owner watches from their own phone.'}};
const plan=()=>lic().paid?(S.plan||'S'):'B';
const bigPlan=()=>plan()==='B';
function fnv(t){let x=0x811c9dc5;for(let i=0;i<t.length;i++){x^=t.charCodeAt(i);x=Math.imul(x,16777619)>>>0}return x}
function unlockFor(pc,m){let a=fnv(KEY+'|'+pc+'|'+m),b=fnv(m+'|'+pc+'|'+KEY+a),o='';for(let i=0;i<6;i++){const v=i<3?a:b;o+=AL[(v>>>(i%3*9))%AL.length]}return m+'-'+o}
const payCode=()=>S.code+'-'+(S.unlocks||0);
function lic(){
  const end=Math.max((S.trialStart||Date.now())+TRIAL*DAY,S.paidUntil||0);
  const d=Math.ceil((end-Date.now())/DAY);
  const st=d>7?'ok':d>0?'soon':d>-7?'grace':'locked';
  return{end,d,st,paid:(S.paidUntil||0)>=end&&S.unlocks>0};
}
/* ---------- protection ---------- */
// Data from other phones and pasted backups is checked before use: only plain text, numbers and lists get in.
const BADK=new Set(['__proto__','constructor','prototype']);
function clean(v,dep=0){
  if(dep>10)return null;
  if(typeof v==='string')return v.length>20000?v.slice(0,20000):v;
  if(typeof v==='number')return Number.isFinite(v)?v:0;
  if(typeof v==='boolean'||v==null)return v==null?null:v;
  if(Array.isArray(v))return v.slice(0,500000).map(x=>clean(x,dep+1));
  if(typeof v==='object'){const o={};for(const k of Object.keys(v)){if(BADK.has(k)||k.length>80)continue;o[k]=clean(v[k],dep+1)}return o}
  return null;
}
const isObj=v=>v&&typeof v==='object'&&!Array.isArray(v);
// PINs are kept scrambled (one-way), so they never show in backups or on other phones.
const SHK=[],SHH=[];{let n=2,c=0;const pr=x=>{for(let f=2;f*f<=x;f++)if(x%f===0)return false;return true};
  while(c<64){if(pr(n)){if(c<8)SHH[c]=(Math.pow(n,1/2)*2**32)|0;SHK[c++]=(Math.pow(n,1/3)*2**32)|0}n++}}
function sha256(m){const K=SHK,H=SHH;
  const b=Array.from(new TextEncoder().encode(m)),l=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);
  for(let i=7;i>=0;i--)b.push(i>3?0:(l>>>(i*8))&255);
  const r=(x,k)=>(x>>>k)|(x<<(32-k)),h=H.slice();
  for(let o=0;o<b.length;o+=64){const w=[];for(let i=0;i<64;i++){if(i<16)w[i]=(b[o+i*4]<<24)|(b[o+i*4+1]<<16)|(b[o+i*4+2]<<8)|b[o+i*4+3];
      else{const a=w[i-15],d=w[i-2];w[i]=(w[i-16]+(r(a,7)^r(a,18)^(a>>>3))+w[i-7]+(r(d,17)^r(d,19)^(d>>>10)))|0}}
    let [A,B,C,D,E,F,G,I]=h;
    for(let i=0;i<64;i++){const t1=(I+(r(E,6)^r(E,11)^r(E,25))+((E&F)^(~E&G))+K[i]+w[i])|0,t2=((r(A,2)^r(A,13)^r(A,22))+((A&B)^(A&C)^(B&C)))|0;I=G;G=F;F=E;E=(D+t1)|0;D=C;C=B;B=A;A=(t1+t2)|0}
    h[0]=(h[0]+A)|0;h[1]=(h[1]+B)|0;h[2]=(h[2]+C)|0;h[3]=(h[3]+D)|0;h[4]=(h[4]+E)|0;h[5]=(h[5]+F)|0;h[6]=(h[6]+G)|0;h[7]=(h[7]+I)|0}
  return h.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('')}
const PHM=new Map();
function pinHash(v){v=String(v);if(PHM.has(v))return PHM.get(v);let h=sha256('shopbook-pin|'+v);for(let i=0;i<2000;i++)h=sha256(h+'|'+v);h='h$'+h;PHM.set(v,h);return h}
const pinIs=(v,h)=>!!(v&&h)&&(String(h).startsWith('h$')?pinHash(v)===h:String(v)===String(h));
const hashPin=p=>!p?'':String(p).startsWith('h$')?String(p):pinHash(p);
// Too many wrong PINs: the phone makes you wait, longer each time.
function pinTry(){try{return JSON.parse(localStorage.getItem('sb.pinTry'))||{n:0,u:0}}catch(e){return{n:0,u:0}}}
function pinWait(){const w=Math.ceil((pinTry().u-Date.now())/1000);return w>0?w:0}
const waitTxt=w=>'Too many wrong PINs. Wait '+(w>90?Math.ceil(w/60)+' minutes':w+' seconds')+' and try again.';
function pinBad(){const o=pinTry();o.n++;if(o.n>=5)o.u=Date.now()+Math.min(1800,30*2**(o.n-5))*1000;try{localStorage.setItem('sb.pinTry',JSON.stringify(o))}catch(e){}return o.n>=5?waitTxt(pinWait()):'That PIN is not right.'}
function pinGood(){try{localStorage.removeItem('sb.pinTry')}catch(e){}}
// Paid time can only come from an unlock code: the count of codes used never goes back, so an old code can't be used twice.
const MAXAHEAD=800*DAY;
function unlockMark(){let n=0;try{n=+localStorage.getItem('sb.u')||0}catch(e){}return n}
function fix(){
  for(const k of ['sales','moves','sms','people','exp','products'])if(!Array.isArray(S[k]))S[k]=[];
  for(const s of S.sales)if(!s.pays)s.pays=[{m:s.m,cur:s.cur,amt:s.paid,ok:!!s.checked||!mobile(s.m)}];
  if(S.setup==null&&!S.sample)S.setup=true;
  if(!S.code){let c='';for(let i=0;i<6;i++)c+=AL[Math.floor(Math.random()*AL.length)];S.code=c}
  if(S.setup&&!S.trialStart)S.trialStart=Date.now();
  S.unlocks=S.unlocks||0;S.paidUntil=S.paidUntil||0;
  for(const k of ['buys','quotes'])if(!Array.isArray(S[k]))S[k]=[];
  S.seq=S.seq||{r:0,i:0,q:0};S.biz=S.biz||{addr:'',bp:'',vatNo:'',vat:false};
  S.tax=Object.assign({vat:15.5,wht:5,inc:0,fix:0},S.tax||{});
  S.staff=S.staff||[];S.mgr=isObj(S.mgr)?S.mgr:{pin:''};S.alias=isObj(S.alias)?S.alias:{};
  for(const k of ['sales','moves','sms','people','exp','products','buys','quotes','staff'])S[k]=S[k].filter(isObj);
  for(const p of S.products){p.name=String(p.name??'');if(p.bc!=null)p.bc=bcClean(p.bc);for(const f of ['price','cost','qty','low'])if(f in p)p[f]=num(p[f])}
  S.mgr.pin=hashPin(S.mgr.pin);for(const st of S.staff)st.pin=hashPin(st.pin);
  S.unlocks=Math.max(num(S.unlocks)||0,unlockMark());S.paidUntil=S.unlocks>0?Math.min(num(S.paidUntil)||0,Date.now()+Math.min(MAXAHEAD,S.unlocks*370*DAY)):0;
  if(S.trialStart>Date.now())S.trialStart=Date.now();
  if(S.plan&&!PLANS[S.plan])S.plan='S';
  if(!Array.isArray(S.rateLog)||!S.rateLog.length)S.rateLog=[{t:S.trialStart||Date.now(),r:S.rate}];
  S.v=2;
}
fix();try{if(S.setup)localStorage.setItem(K,JSON.stringify(S))}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}if(typeof syncSoon==='function')syncSoon();if(typeof mvSoon==='function')mvSoon()};

const usd=n=>(r2(n)<0?'−$':'$')+Math.abs(r2(n)).toFixed(2);
const zg=n=>'ZiG '+r2(n).toFixed(2);
const zig=n=>zg(n*S.rate);
const inCur=(n,c)=>c==='ZiG'?zg(n):usd(n);
const toUSD=(n,c,rate)=>c==='ZiG'?n/(rate||S.rate):n;
const bal=p=>r2(p.log.reduce((a,e)=>a+(e.void?0:e.amt),0));
const prod=id=>S.products.find(p=>p.id===id)||X[id];
const isLow=p=>!p.svc&&p.qty<=p.low;
const left=p=>p.svc?'Service':p.qty+' left';
const vr=()=>(S.tax.vat||0)/100,vpc=()=>S.tax.vat+'%';
const pad=n=>String(n).padStart(4,'0');
const exVat=n=>S.biz.vat?n/(1+vr()):n;
const vatIn=n=>S.biz.vat?n-n/(1+vr()):0;
const margin=p=>{const pr=exVat(p.price)-p.cost;return{pr:r2(pr),pc:p.cost>0?Math.round(pr/p.cost*100):null}};
const profitTxt=p=>{const m=margin(p);return `<span class="${m.pr<0?'low':''}">${m.pr<0?'loss':'profit'} ${usd(Math.abs(m.pr))} each${m.pc!=null?' ('+m.pc+'%)':''}</span>`};
const dateL=t=>new Date(t).toLocaleDateString([], {day:'numeric',month:'long',year:'numeric'});
const live=()=>S.sales.filter(s=>!s.void);
const howPaid=s=>s.pays.length>1?'Split: '+s.pays.map(p=>M[p.m]).join(' + '):M[s.pays[0].m];

let tab=S.setup?'sell':'setup',cart={},X={},q='',period=1;
const losses=days=>S.moves.filter(m=>m.d<0&&(m.why==='loss'||m.why==='count')&&inPeriod(m.t,days));
const lossVal=L=>r2(L.reduce((a,m)=>a+(-m.d)*(m.c!=null?m.c:((prod(m.id)||{}).cost||0)),0));
function inPeriod(t,days){if(days===1)return sameDay(t);const d=new Date();d.setHours(0,0,0,0);return t>=d.getTime()-(days-1)*864e5}

/* ---------- pop-up panel ---------- */
function sheet(html){const s=$('#sheet');s.innerHTML='<div class="bk" data-a="close"></div><div class="pn" role="dialog" aria-modal="true">'+html+'</div>';s.hidden=false;const f=s.querySelector('[autofocus]');if(f)f.focus()}
function close(){if(typeof scnStop==='function')scnStop();$('#sheet').hidden=true;$('#sheet').innerHTML='';if(typeof pendingDraw!=='undefined'&&pendingDraw){pendingDraw=false;render()}}
function msg(t){const e=$('#err');if(e)e.textContent=t}

/* ---------- Sell ---------- */
function vSell(){
  const list=S.products.filter(p=>!q||p.name.toLowerCase().includes(q.toLowerCase()));
  const d=duty();
  return `<h2>Sell</h2>
  ${S.mgr.pin&&curRole()!=='owner'&&S.staff.length?`<div class="duty"><span>Selling now: <b>${d?esc(d.name):'nobody chosen'}</b>${bigPlan()?' · '+RN[curRole()]:''}</span><button data-a="duty" class="${d?'':'pri'}">${d?'Change':'Choose name'}</button></div>`:''}
  ${isMgr()&&S.setup&&rateAge()>=2?`<div class="note">The rate was last changed ${rateAge()} days ago. Is 1 US$ still ${S.rate} ZiG? <button data-a="rate" style="min-height:34px;font-size:14px">Change rate</button></div>`:''}
  <div class="btns" style="margin:0 0 10px"><input id="q" type="search" placeholder="Search items" value="${esc(q)}" aria-label="Search items" style="flex:2"><button data-a="scanSell">📷 Scan</button><button data-a="other">+ Other</button></div>
  <button data-a="order" style="width:100%;margin:0 0 10px">Big order? Photo or paste the list</button>
  ${S.sample?'<p class="mut">These are sample items. Change them in Stock.</p>':''}
  <div class="grid">${list.map(p=>`<button class="prod ${cart[p.id]?'on':''}" data-a="add" data-i="${p.id}">
    ${cart[p.id]?`<span class="badge">${cart[p.id]}</span>`:''}
    <b>${esc(p.name)}</b><span class="p">${usd(p.price)}</span><span class="mut">${zig(p.price)}</span>
    <span class="mut ${isLow(p)?'low':''}">${left(p)}</span></button>`).join('')||'<p class="mut">No items found. Add items on the Stock screen.</p>'}</div>`;
}
function cartTotal(){let n=0,t=0;for(const id in cart){const p=prod(id);if(p){n+=cart[id];t+=p.price*cart[id]}}return{n,t:r2(t)}}
function drawBar(){
  const b=$('#bar'),{n,t}=cartTotal();
  if(tab!=='sell'||!n){b.hidden=true;return}
  b.hidden=false;b.innerHTML=`<button class="pri" data-a="checkout"><span>${n} item${n>1?'s':''} · ${usd(t)} · ${zig(t)}</span><span>Pay ›</span></button>`;
}

/* ---------- Stock ---------- */
function vStock(){
  const low=S.products.filter(isLow);
  const val=S.products.reduce((a,p)=>a+(p.svc?0:p.cost*Math.max(p.qty,0)),0);
  const lw=losses(7);
  const M_=isMgr();
  if(!M_)return `<h2>Stock</h2>
  <div class="big"><div><span class="mut">Items running low</span><b class="${low.length?'low':''}">${low.length}</b></div><div><span class="mut">Damaged or lost, last 7 days</span><b class="${lw.length?'low':''}">${lw.length}</b><span class="mut">time${lw.length===1?'':'s'}</span></div></div>
  ${low.length?`<a class="wa" style="margin-top:10px" href="https://wa.me/?text=${encodeURIComponent(restockText(low))}" target="_blank" rel="noopener">Send restock list on WhatsApp (${low.length} item${low.length>1?'s':''})</a>`:''}
  <button data-a="scanFind" style="width:100%;margin-top:10px">📷 Scan a barcode to find an item</button>
  <p class="mut">Tap an item to count it, add new stock that arrived, or record damaged or lost stock.</p>
  ${S.products.map(p=>`<div class="row" data-a="editP" data-i="${p.id}" role="button" tabindex="0"><div><b>${esc(p.name)}</b><br><span class="mut">Sells ${usd(p.price)}</span></div>
    <div class="amt ${isLow(p)?'low':''}">${left(p)}${isLow(p)?'<br><span class="tag t-bad">Low</span>':''}</div></div>`).join('')}`;
  return `<h2>Stock</h2>
  <div class="big"><div><span class="mut">Items running low</span><b class="${low.length?'low':''}">${low.length}</b></div><div><span class="mut">Stock value (what you paid)</span><b>${usd(val)}</b></div>
  <div><span class="mut">Damaged or lost, last 7 days</span><b class="${lw.length?'low':''}">${usd(lossVal(lw))}</b><span class="mut">${lw.length} time${lw.length===1?'':'s'}</span></div>
  <div><span class="mut">Damaged or lost, last 30 days</span><b>${usd(lossVal(losses(30)))}</b></div></div>
  <div class="btns" style="margin-top:0"><button class="pri" data-a="buy" style="min-height:52px;font-size:17px">Buy stock</button><button class="pri" data-a="scanBuy" style="min-height:52px;font-size:17px">📷 Scan invoice</button></div>
  <p class="mut" style="margin:4px 0 10px">Record what you bought and what it cost, including transport. Or take a photo of the supplier's invoice and the app fills it in. Your costs and profit update by themselves.</p>
  <div class="btns" style="margin-top:0"><button data-a="editP">+ Add an item</button><button data-a="bulk">+ Add many at once</button></div>
  <button data-a="scanFind" style="width:100%;margin-top:10px">📷 Scan a barcode to find or add an item</button>
  ${low.length?`<a class="wa" style="margin-top:10px" href="https://wa.me/?text=${encodeURIComponent(restockText(low))}" target="_blank" rel="noopener">Send restock list on WhatsApp (${low.length} item${low.length>1?'s':''})</a>`:''}
  <p class="mut">Tap an item to change its price, count it, or record damaged or lost stock.</p>
  ${S.products.map(p=>`<div class="row" data-a="editP" data-i="${p.id}" role="button" tabindex="0">
    <div><b>${esc(p.name)}</b><br><span class="mut">Sells ${usd(p.price)} · costs ${usd(p.cost)}</span><br><span class="mut">${profitTxt(p)}</span></div>
    <div class="amt ${isLow(p)?'low':''}">${left(p)}${isLow(p)?'<br><span class="tag t-bad">Low</span>':''}</div></div>`).join('')}
  <h3>Stock you bought</h3>
  ${S.buys.slice(-8).reverse().map(b=>`<div class="row" data-a="buyView" data-i="${b.id}" role="button" tabindex="0"><div><b>${esc(b.sup||'Stock bought')}</b><br><span class="mut">${dt(b.t)} · ${b.lines.length} item${b.lines.length>1?'s':''}</span></div><div class="amt">${usd(b.total)}</div></div>`).join('')||'<p class="mut">Tap Buy stock when you restock, so your costs stay correct.</p>'}
  <h3>Recent damaged or lost stock</h3>
  ${losses(30).slice(-10).reverse().map(m=>`<div class="row"><div><b>${-m.d} ${esc(m.name||(prod(m.id)||{}).name||'item')}</b><br><span class="mut">${esc(m.why==='count'?'Missing when counted':m.reason)} · ${dt(m.t)}</span></div><div class="amt low">−${usd(-m.d*(m.c!=null?m.c:((prod(m.id)||{}).cost||0)))}</div></div>`).join('')||'<p class="mut">Nothing recorded in the last 30 days.</p>'}`;
}
let buy=null;
function newBuy(pid){buy={cur:'USD',sup:'',lines:[{pid:pid||'',units:'',total:'',box:'',per:'',nn:'',np:''}],tr:'',tax:''};}
function buyCalc(){
  const rate=S.rate,f=v=>toUSD(num(v),buy.cur,rate);
  const L=buy.lines.map(l=>({...l,u:Math.round(num(l.units)),tot:f(l.total)}));
  const goods=L.reduce((a,l)=>a+l.tot,0),extra=f(buy.tr)+f(buy.tax);
  for(const l of L){l.share=goods>0?extra*l.tot/goods:0;l.unit=l.u>0?(l.tot+l.share)/l.u:0}
  return{L,goods:r2(goods),extra:r2(extra),all:r2(goods+extra)};
}
function buySheet(){
  const C=buyCalc(),cl=buy.cur==='ZiG'?'ZiG':'US$';
  const opts=pid=>`<option value="">Choose item…</option>${S.products.filter(p=>!p.svc).map(p=>`<option value="${p.id}" ${p.id===pid?'selected':''}>${esc(p.name)}</option>`).join('')}<option value="new" ${pid==='new'?'selected':''}>+ New item</option>`;
  sheet(`<h2>Buy stock</h2>
  <button data-a="scanBuy" style="width:100%">📷 Fill in from a photo of the invoice</button>
  <label for="bsup">Where did you buy? (optional)</label><input id="bsup" class="bf" data-f="sup" list="sups" value="${esc(buy.sup)}" placeholder="e.g. wholesaler name"><datalist id="sups">${[...new Set(S.buys.map(b=>b.sup).filter(Boolean))].map(x=>`<option value="${esc(x)}">`).join('')}</datalist>
  <label>Paid in</label><div class="pill"><button data-a="bcur" data-i="USD" class="${buy.cur==='USD'?'on':''}">US$</button><button data-a="bcur" data-i="ZiG" class="${buy.cur==='ZiG'?'on':''}">ZiG</button></div>
  ${buy.lines.map((l,k)=>{const c=C.L[k];return `<div class="card">
    <div style="display:flex;gap:8px;align-items:center"><select class="bl" data-k="${k}" data-f="pid" aria-label="Item">${opts(l.pid)}</select>${buy.lines.length>1?`<button data-a="bdel" data-i="${k}" aria-label="Remove line" style="min-height:40px">✕</button>`:''}</div>
    ${l.pid==='new'?`<div class="two"><div><label for="nn${k}">New item name</label><input id="nn${k}" class="bl" data-k="${k}" data-f="nn" value="${esc(l.nn)}"></div><div><label for="np${k}">Selling price US$</label><input id="np${k}" class="bl" data-k="${k}" data-f="np" inputmode="decimal" value="${esc(l.np)}"></div></div>`:''}
    <div class="two"><div><label for="bu${k}">How many units?</label><input id="bu${k}" class="bl" data-k="${k}" data-f="units" inputmode="numeric" value="${esc(l.units)}"></div>
    <div><label for="bt${k}">Total paid (${cl})</label><input id="bt${k}" class="bl" data-k="${k}" data-f="total" inputmode="decimal" value="${esc(l.total)}"></div></div>
    <p class="mut" style="margin:6px 0 0">Bought in boxes? <input class="bl mini" data-k="${k}" data-f="box" inputmode="numeric" value="${esc(l.box)}" aria-label="Number of boxes"> boxes of <input class="bl mini" data-k="${k}" data-f="per" inputmode="numeric" value="${esc(l.per)}" aria-label="Units in each box"></p>
    <p class="mut" style="margin:6px 0 0" id="bc${k}">${c.unit?`Real cost: <b>${usd(c.unit)}</b> each`:''}</p></div>`}).join('')}
  <button data-a="badd" style="width:100%;margin-top:8px">+ Another item</button>
  <h3>Extra costs</h3>
  <div class="two"><div><label for="btr">Transport (${cl})</label><input id="btr" class="bf" data-f="tr" inputmode="decimal" value="${esc(buy.tr)}"></div>
  <div><label for="btx">Tax or other (${cl})</label><input id="btx" class="bf" data-f="tax" inputmode="decimal" value="${esc(buy.tax)}"></div></div>
  ${S.biz.vat?`<label for="bvi">VAT on this invoice (${cl}). You claim this back, so it is not part of your cost.</label><input id="bvi" class="bf" data-f="vin" inputmode="decimal" value="${esc(buy.vin||'')}">`:`<p class="mut">Not registered for VAT? Wholesalers may add ${S.tax.wht}% tax. <button data-a="b5" style="min-height:34px;font-size:14px">Add ${S.tax.wht}% tax</button></p>`}
  <div class="big" id="btot"></div>
  <p class="low" id="err"></p>
  <div class="btns"><button data-a="close">Cancel</button><button class="pri" data-a="bsave">Save</button></div>`);
  buyTotals();
}
function buyTotals(){
  const C=buyCalc(),e=$('#btot');if(!e)return;
  e.innerHTML=`<div><span class="mut">Goods</span><b>${usd(C.goods)}</b></div><div class="hl"><span class="mut">Total with extras</span><b>${usd(C.all)}</b>${buy.cur==='ZiG'?`<span class="mut">ZiG ${r2(C.all*S.rate).toFixed(2)}</span>`:''}</div>`;
  C.L.forEach((c,k)=>{const el=$('#bc'+k);if(el)el.innerHTML=c.unit?`Real cost: <b>${usd(c.unit)}</b> each${c.share?` (includes ${usd(c.share/c.u)} extra costs)`:''}`:''});
}
function buySave(){
  const C=buyCalc();
  const L=C.L.filter(l=>l.pid&&(l.u>0||l.tot>0));
  if(!L.length)return msg('Choose an item and type how many you bought.');
  for(const l of L){if(l.u<=0)return msg('Type how many units for each item.');if(l.tot<=0)return msg('Type what you paid for each item.');if(l.pid==='new'&&(!l.nn.trim()||num(l.np)<=0))return msg('Type a name and selling price for the new item.')}
  const now=Date.now(),b={id:uid(),t:now,sup:buy.sup.trim(),cur:buy.cur,rate:S.rate,goods:C.goods,extra:C.extra,total:C.all,vin:S.biz.vat?r2(toUSD(num(buy.vin),buy.cur,S.rate)):0,lines:[]};
  const res=[];
  for(const l of L){
    let p;
    if(l.pid==='new'){p={id:uid(),name:l.nn.trim(),price:r2(num(l.np)),cost:0,qty:0,low:3};S.products.push(p)}else p=S.products.find(x=>x.id===l.pid);
    if(!p)continue;
    const old=Math.max(p.qty,0),oldC=p.cost;
    p.cost=r2(old>0&&oldC>0?(old*oldC+l.u*l.unit)/(old+l.u):l.unit);
    p.qty+=l.u;S.moves.push({t:now,id:p.id,d:l.u,why:'buy',bid:b.id});
    b.lines.push({id:p.id,name:p.name,u:l.u,paid:r2(l.tot),unit:r2(l.unit)});
    res.push({p,oldC,unit:l.unit});
  }
  S.buys.push(b);save();render();
  sheet(`<p><span class="tag t-ok">Saved</span></p><h2>Stock added</h2><p>You spent <b>${usd(b.total)}</b>${b.cur==='ZiG'?` (ZiG ${r2(b.total*b.rate).toFixed(2)})`:''}.</p>
  ${res.map(({p,oldC})=>{const m=margin(p);return `<div class="row"><div><b>${esc(p.name)}</b><br><span class="mut">Cost now ${usd(p.cost)}${oldC&&Math.abs(oldC-p.cost)>=.01?` (was ${usd(oldC)})`:''} · sells ${usd(p.price)}</span><br>${profitTxt(p)}</div>
    ${m.pr<=0||m.pc!=null&&m.pc<10?`<button data-a="editP" data-i="${p.id}">Change price</button>`:''}</div>`}).join('')}
  ${res.some(({p})=>margin(p).pr<=0)?'<div class="note">Some items now cost you more than you sell them for. Tap <b>Change price</b> to fix it.</div>':''}
  <div class="btns"><button class="pri" data-a="close">Done</button></div>`);
}
function buyView(id){
  const b=S.buys.find(x=>x.id===id);if(!b)return;
  sheet(`<h2>${esc(b.sup||'Stock bought')}</h2><p class="mut">${dt(b.t)}${b.cur==='ZiG'?' · paid in ZiG at '+b.rate:''}</p>
  ${b.lines.map(l=>`<div class="row"><div><b>${l.u} × ${esc(l.name)}</b><br><span class="mut">real cost ${usd(l.unit)} each</span></div><div class="amt">${usd(l.paid)}</div></div>`).join('')}
  <div class="row"><div>Extra costs</div><div class="amt">${usd(b.extra)}</div></div>${b.vin?`<div class="row"><div>VAT you can claim back</div><div class="amt">${usd(b.vin)}</div></div>`:''}<div class="row"><div><b>Total</b></div><div class="amt">${usd(b.total)}</div></div>
  <div class="btns"><button class="pri" data-a="close">Close</button></div>`);
}
function restockText(low){
  return `Order for ${S.shop}:\n`+low.map(p=>`- ${p.name}: ${Math.max(p.low*2-p.qty,1)} (have ${p.qty})`).join('\n');
}

/* ---------- Payments ---------- */
function openParts(){const r=[];for(const s of live())s.pays.forEach((p,i)=>{if(mobile(p.m)&&!p.ok)r.push({s,p,i})});return r}
function vPay(){
  const open=openParts().reverse();
  const recent=S.sms.slice(-15).reverse();
  return `<h2>Check payments</h2>
  <p>Copy the EcoCash or InnBucks message you received, paste it here, and tap Check. The app finds the sale it belongs to.</p>
  <textarea id="smsIn" rows="4" placeholder="Paste the payment message here"></textarea>
  <div class="btns"><button class="pri" data-a="check">Check</button><button data-a="sample">Try a sample message</button></div>
  <h3>Mobile money sales not yet checked (${open.length})</h3>
  ${open.map(({s,p,i})=>`<div class="row"><div><b>${M[p.m]} ${inCur(p.amt,p.cur)}</b><br><span class="mut">${dt(s.t)} · ${s.items.length} item${s.items.length>1?'s':''}</span></div>
    <button data-a="handCheck" data-i="${s.id}:${i}">Mark checked</button></div>`).join('')||'<p class="mut">All mobile money sales are checked.</p>'}
  <h3>Messages you checked</h3>
  ${recent.map(m=>`<div class="row"><div><b>${inCur(m.amt,m.cur)}</b> ${m.from?'from '+esc(m.from):''}<br><span class="mut">${m.ref?'Ref '+esc(m.ref)+' · ':''}${dt(m.t)}</span></div>
    <div class="amt">${m.st==='ok'?'<span class="tag t-ok">Matches a sale</span>':m.st==='dup'?'<span class="tag t-bad">Used before</span>':'<span class="tag t-warn">No sale found</span>'}</div></div>`).join('')||'<p class="mut">Nothing checked yet.</p>'}`;
}

/* ---------- Owed ---------- */
function vOwed(){
  const ppl=S.people.filter(p=>bal(p)>0.004).sort((a,b)=>bal(b)-bal(a));
  const we=S.people.filter(p=>bal(p)<-0.004).sort((a,b)=>bal(a)-bal(b));
  const tot=ppl.reduce((a,p)=>a+bal(p),0),wt=we.reduce((a,p)=>a-bal(p),0);
  const row=(p,v)=>`<div class="row" data-a="person" data-i="${p.id}" role="button" tabindex="0"><div><b>${esc(p.name)}</b><br><span class="mut">${p.phone?esc(p.phone):'No phone'}</span></div><div class="amt">${usd(v)}<br><span class="mut">Open ›</span></div></div>`;
  return `<h2>Money owed</h2>
  <div class="big"><div class="hl"><span class="mut">Customers owe you</span><b>${usd(tot)}</b><span class="mut">${ppl.length} ${ppl.length===1?'person':'people'}</span></div><div><span class="mut">You owe customers (change kept)</span><b>${usd(wt)}</b><span class="mut">${we.length} ${we.length===1?'person':'people'}</span></div></div>
  <button class="pri" data-a="addDebt" style="width:100%">+ Someone owes me</button>
  <h3>They owe you</h3>
  ${ppl.map(p=>row(p,bal(p))).join('')||'<p class="mut">Nobody owes you money right now.</p>'}
  <h3>You owe them</h3>
  <p class="mut">Customers who left their change with you. It comes off their next purchase when you sell to them on credit.</p>
  ${we.map(p=>row(p,-bal(p))).join('')||'<p class="mut">Nobody has change waiting.</p>'}
  <h3>Quotes</h3>
  ${S.quotes.slice(-15).reverse().map(x=>`<div class="row" data-a="qView" data-i="${x.id}" role="button" tabindex="0"><div><b>${esc(x.no)}</b>${x.to?' · '+esc(x.to):''}<br><span class="mut">${dt(x.t)}${x.done?' · turned into a sale':''}</span></div><div class="amt">${usd(x.total)}</div></div>`).join('')||'<p class="mut">To make a quote, add items on Sell, tap Pay, then Make a quote instead.</p>'}`;
}

/* ---------- Report ---------- */
function totals(days){
  const T=live().filter(s=>inPeriod(s.t,days));
  const by={};for(const k in M)by[k]={USD:0,ZiG:0,n:0};
  let total=0,profit=0;const best={};
  for(const s of T){
    total+=s.total;
    for(const i of s.items){profit+=(i.p-i.c)*i.q;const b=best[i.name]=best[i.name]||{q:0,v:0,pr:0};b.q+=i.q;b.v+=i.p*i.q;b.pr+=(exVat(i.p)-i.c)*i.q}
    for(const p of s.pays){by[p.m][p.cur]+=p.amt;by[p.m].n++}
    if(s.keep)by[s.keep.cur==='ZiG'?'cashZiG':'cashUSD'][s.keep.cur]+=s.keep.amt;
  }
  const E=S.exp.filter(e=>inPeriod(e.t,days));const spent=r2(E.reduce((a,e)=>a+e.amt,0));
  const L=losses(days);
  const vat=r2(vatIn(total)),cogs=r2(T.reduce((a,s)=>a+s.items.reduce((b,i)=>b+i.c*i.q,0),0));
  const gp=r2(total-vat-cogs);
  const bought=r2(S.buys.filter(b=>inPeriod(b.t,days)).reduce((a,b)=>a+b.total,0));
  const items=Object.entries(best).map(([n,b])=>[n,b]).sort((a,b)=>b[1].pr-a[1].pr);
  return{T,by,total:r2(total),profit:gp,cogs,vat,bought,items,best:Object.entries(best).sort((a,b)=>b[1].q-a[1].q).slice(0,5),E,spent,L,lost:lossVal(L)};
}
const PN={1:'Today',7:'Last 7 days',30:'Last 30 days'};
function vToday(){
  const R=totals(period),{T,by,total,profit,best,E,spent,lost,cogs,vat,bought,items}=R;
  const unchecked=T.reduce((a,s)=>a+s.pays.filter(p=>mobile(p.m)&&!p.ok).length,0);
  const net=r2(profit-spent-lost);
  const line=k=>{const b=by[k];if(!b.n)return '';const a=[b.USD?usd(b.USD):'',b.ZiG?zg(b.ZiG):''].filter(Boolean).join(' + ')||usd(0);return `<div class="row"><div><b>${M[k]}</b><br><span class="mut">${b.n} payment${b.n>1?'s':''}</span></div><div class="amt">${a}</div></div>`};
  return `<h2>${PN[period]}</h2>
  <div class="tools"><button data-a="books">📒 Profit and tax by month</button><button data-a="staff">👥 Staff and wages</button><button data-a="taxSet">🧾 Tax settings</button><button data-a="rate">💱 Exchange rate<br><span class="mut">1 US$ = ${S.rate} ZiG</span></button></div>
  <div class="pill">${[1,7,30].map(d=>`<button data-a="period" data-i="${d}" class="${period===d?'on':''}">${PN[d]}</button>`).join('')}</div>
  ${backupDue()?`<div class="note">It's been a while since your last backup. <button data-a="settings" style="min-height:34px;font-size:14px">Back up now</button></div>`:''}
  <div class="made ${net<0?'neg':''}"><span>${net<0?'You lost':'You made'}</span><b>${usd(Math.abs(net))}</b><span>${period===1?'today':PN[period].toLowerCase()}, after paying for goods and shop costs</span></div>
  <div class="calc">
    <div><span>Money from sales (${T.length} sale${T.length===1?'':'s'})</span><b>${usd(total)}</b></div>
    ${vat?`<div><span>− VAT in your prices</span><b>${usd(vat)}</b></div>`:''}
    <div><span>− What those goods cost you</span><b>${usd(cogs)}</b></div>
    <div class="sub"><span>= Profit on goods</span><b>${usd(profit)}</b></div>
    <div><span>− Shop costs (transport, rent…)</span><b>${usd(spent)}</b></div>
    ${lost?`<div><span>− Damaged or lost stock</span><b>${usd(lost)}</b></div>`:''}
    <div class="sub"><span>= You made</span><b class="${net<0?'low':''}">${usd(net)}</b></div>
  </div>
  <p class="mut">Cash spent buying stock in this time: ${usd(bought)}. That money comes back as you sell.</p>
  <div class="big">
    <div><span class="mut">Cash in drawer should be</span><b>${usd(by.cashUSD.USD)}</b><span class="mut">plus ${zg(by.cashZiG.ZiG)}</span></div>
    <div><span class="mut">Mobile money not checked</span><b class="${unchecked?'low':''}">${unchecked}</b><span class="mut">see Payments</span></div>
  </div>
  ${T.length?`<a class="wa" href="https://wa.me/?text=${encodeURIComponent(summaryText(R))}" target="_blank" rel="noopener">Send this summary on WhatsApp</a>`:''}
  <h3>How customers paid</h3>
  ${Object.keys(M).map(line).join('')||'<p class="mut">No sales yet.</p>'}
  <h3>Which items make you money</h3>
  ${items.slice(0,10).map(([n,b])=>`<div class="row"><div><b>${esc(n)}</b><br><span class="mut">${b.q} sold for ${usd(b.v)}</span></div><div class="amt ${b.pr<0?'low':''}">${b.pr<0?'loss ':''}${usd(Math.abs(b.pr))}<br><span class="mut">profit</span></div></div>`).join('')||'<p class="mut">No sales yet.</p>'}
  ${vat?`<h3>Tax</h3><div class="row"><div><b>VAT in your sales</b><br><span class="mut">${vpc()} included in your prices. See Profit and tax for what to pay ZIMRA.</span></div><div class="amt">${usd(vat)}</div></div>`:''}
  <h3>Money spent (${usd(spent)})</h3>
  <button data-a="addExp" style="width:100%">+ Record money spent</button>
  ${E.slice().reverse().map(e=>`<div class="row"><div><b>${esc(e.note)}</b><br><span class="mut">${dt(e.t)}${e.cur==='ZiG'?' · paid '+zg(e.orig):''}</span></div><div class="amt">${usd(e.amt)}<br><button data-a="delExp" data-i="${e.id}" style="min-height:32px;font-size:13px">Remove</button></div></div>`).join('')}
  <h3>Sales</h3>
  ${T.slice().reverse().slice(0,60).map(s=>`<div class="row" data-a="receipt" data-i="${s.id}" role="button" tabindex="0"><div><b>${period===1?time(s.t):dt(s.t)}</b> · ${s.items.map(i=>i.q+' '+esc(i.name)).join(', ')}<br><span class="mut">${esc(howPaid(s))}${s.who?' · '+esc((S.people.find(p=>p.id===s.who)||{}).name):''}${s.by?' · by '+esc(s.by):''}</span></div><div class="amt">${usd(s.total)}<br><span class="mut">${esc(s.inv||s.no||'')}</span></div></div>`).join('')||'<p class="mut">Sales you make will show here.</p>'}
  <h3>Shop settings</h3>
  <button data-a="settings" style="width:100%">Shop details, tax, plan and backup</button>
  <p class="mut" style="margin-top:14px">${keptTxt()} Back up now and then. <a href="privacy.html" target="_blank" rel="noopener">Privacy and terms</a></p>`;
}
function vStaffToday(){
  const R=totals(1),{T,by}=R,d=duty();
  return `<h2>Today</h2>
  <div class="big"><div class="hl"><span class="mut">Sales today</span><b>${T.length}</b></div><div><span class="mut">Cash in drawer should be</span><b>${usd(by.cashUSD.USD)}</b><span class="mut">plus ${zg(by.cashZiG.ZiG)}</span></div></div>
  ${can('costs')?'<button data-a="addExp" style="width:100%">+ Record money spent</button>':''}
  ${can('cancel')?'<p class="mut">Tap a sale to see it or cancel it.</p>':''}
  <h3>Sales today</h3>
  ${T.slice().reverse().map(s=>`<div class="row" data-a="receipt" data-i="${s.id}" role="button" tabindex="0"><div><b>${time(s.t)}</b> · ${s.items.map(i=>i.q+' '+esc(i.name)).join(', ')}<br><span class="mut">${esc(howPaid(s))}${s.by?' · by '+esc(s.by):''}</span></div><div class="amt">${usd(s.total)}</div></div>`).join('')||'<p class="mut">No sales yet today.</p>'}
  <h3>Manager</h3><p class="mut">Profit, reports, prices and settings need a ${bigPlan()?'manager or owner':'manager'} PIN.</p>
  <div class="btns" style="margin-top:0"><button class="pri" data-a="mgrOpen">Manager: unlock</button></div>`;
}
function summaryText(R){
  const {T,by,total,profit,spent,lost,best}=R;
  let t=`${S.shop} – ${PN[period]} (${new Date().toLocaleDateString()})\nSales: ${T.length}, total ${usd(total)}\nProfit on goods: ${usd(profit)}\nShop costs: ${usd(spent)}\n${lost?'Damaged or lost: '+usd(lost)+'\n':''}Money made after costs: ${usd(profit-spent-lost)}\n\n`;
  for(const k in M){const b=by[k];if(b.n)t+=`${M[k]}: ${[b.USD?usd(b.USD):'',b.ZiG?zg(b.ZiG):''].filter(Boolean).join(' + ')}\n`}
  if(best.length)t+='\nBest sellers: '+best.map(([n,b])=>`${n} (${b.q})`).join(', ');
  return t;
}

/* ---------- new shop setup ---------- */
const PACKS={
 tuck:['Tuck shop / grocery',[['Bread loaf',1,.8],['Sugar 2kg',2.5,2],['Cooking oil 2L',4,3.2],['Mealie meal 10kg',7,5.8],['Rice 2kg',2.8,2.2],['Salt 1kg',.5,.35],['Eggs (tray of 30)',5,4.2],['Milk 500ml',.8,.6],['Tea leaves 100g',1,.75],['Soft drink 500ml',.8,.6],['Soap bar',.5,.35],['Washing powder 1kg',2,1.6],['Matches (10 boxes)',.5,.3],['Candle',.2,.12]]],
 hardware:['Hardware',[['Cement 50kg',11,9.5],['Nails 1kg',2,1.5],['Screws (box)',2.5,1.8],['Wire 1kg',3,2.3],['PVC pipe 6m',6,4.5],['Paint 5L',15,12],['Paintbrush',2,1.3],['Padlock',4,2.8],['Light bulb',1.5,1],['Electrical tape',.5,.3],['Tile adhesive 20kg',9,7.2],['Sandpaper sheet',.3,.18]]],
 salon:['Salon / barber',[['Haircut',2,0,1],['Shave',1,0,1],['Braiding',15,0,1],['Wash and set',5,0,1],['Relaxer',8,0,1],['Nails',5,0,1],['Hair extensions (pack)',4,2.8],['Hair food',2,1.4],['Shampoo',3,2.1]]],
 clothes:['Clothing and shoes',[['T-shirt',5,3],['Jeans',12,8],['Dress',10,6.5],['Shoes',15,10],['Socks',1,.6],['Underwear',2,1.2],['Jacket',20,14]]],
 empty:['Something else',[]]
};
let su={step:1,pack:null,items:[]};
function vSetup(){
  if(su.step===1)return `<h2>Set up your shop</h2><p>This takes about 2 minutes. You can change everything later.</p>
    <label for="u1">Shop name (goes on receipts)</label><input id="u1" value="${esc(S.sample?'':S.shop)}" placeholder="e.g. Mai Rudo's Tuck Shop">
    <label for="u2">Shop phone number (optional, goes on receipts)</label><input id="u2" inputmode="tel" value="${esc(S.phone||'')}" placeholder="0772 123 456">
    <label for="u3">Today's rate: how many ZiG for 1 US$?</label><input id="u3" inputmode="decimal" value="${S.rate}">
    <div class="note"><b>Your details</b><br>${pnTxt()} <a href="privacy.html" target="_blank" rel="noopener">Privacy and terms</a></div>
    <label class="chk"><input type="checkbox" id="uns" ${S.nsOff?'':'checked'}> Send these shop details to ${esc(SELLER.name)}</label>
    <p class="low" id="err"></p>
    <div class="btns"><button class="pri" data-a="su1">Next</button></div>
    ${S.sample?'<p class="mut" style="margin-top:18px">Just looking? <button data-a="suDemo" style="min-height:36px">Try the demo shop first</button></p>':''}
    ${isIOS&&fbCfg()?'<p class="mut" style="margin-top:18px">Already made your shop in Safari? <button data-a="mvAsk" style="min-height:36px">Bring it here</button></p>':''}`;
  if(su.step===2)return `<h2>What do you sell?</h2><p>Pick the closest one. We'll fill in common items to save typing, and you fix the prices.</p>
    <div class="grid">${Object.entries(PACKS).map(([k,[n,l]])=>`<button class="prod" data-a="su2" data-i="${k}"><b>${esc(n)}</b><span class="mut">${l.length?l.length+' starter items':'Start with no items'}</span></button>`).join('')}</div>
    <div class="btns"><button data-a="suBack">Back</button></div>`;
  return `<h2>Check your items</h2><p>Change the prices to yours and type how many you have. Tap ✕ to remove one you don't sell.</p>
    ${su.items.map((it,k)=>`<div class="row" style="flex-wrap:wrap"><div style="flex:1 1 100%;display:flex;align-items:center;gap:8px"><b style="flex:1">${esc(it[0])}</b>${it[3]?'<span class="tag t-blue">Service</span>':''}<button data-a="suDel" data-i="${k}" aria-label="Remove ${esc(it[0])}" style="min-height:36px">✕</button></div>
      <div class="two" style="flex:1 1 100%"><div><label for="ip${k}" class="mut" style="margin:2px 0">Price US$</label><input id="ip${k}" class="su" data-k="${k}" data-f="1" inputmode="decimal" value="${it[1]}"></div>
      <div>${it[3]?'':`<label for="iq${k}" class="mut" style="margin:2px 0">How many you have</label><input id="iq${k}" class="su" data-k="${k}" data-f="4" inputmode="numeric" value="${it[4]??''}">`}</div></div></div>`).join('')||'<p class="mut">No items yet.</p>'}
    <h3>Add more items</h3>
    ${bulkForm()}
    <div class="btns"><button data-a="suAdd">Add these to the list</button></div>
    <p class="mut">Buying prices are filled in as a guess. You can fix them later in Stock to see your real profit.</p>
    ${S.sales.length?'<div class="note">Finishing clears the practice sales and items on this phone so your shop starts clean.</div>':''}
    <div class="btns"><button data-a="suBack">Back</button><button class="pri" data-a="suDone">Start selling</button></div>`;
}
function bulkForm(){return `<label for="bk">Type one item per line: name, price, how many</label><textarea id="bk" rows="4" placeholder="Bread, 1.00, 20&#10;Sugar 2kg, 2.50, 12&#10;Soap, 0.50, 30"></textarea><p class="low" id="err"></p>`}
function parseBulk(t){const out=[],bad=[];for(const line of t.split(/\n/)){const l=line.trim();if(!l)continue;const parts=l.split(/[,;\t]/).map(x=>x.trim());
  const name=parts[0],price=r2(num((parts[1]||'').replace(/[$]|usd/ig,''))),qty=Math.round(num(parts[2]));if(!name||!price){bad.push(l);continue}out.push([name,price,r2(price*.8),0,qty])}return{out,bad}}

const V={setup:vSetup,sell:vSell,stock:vStock,pay:vPay,owed:vOwed,today:()=>isMgr()?vToday():vStaffToday(),books:vBooks};
function render(){
  $('#shop').textContent=S.shop;
  if(tab==='books'&&!isMgr())tab='today';
  $('#rateBtn').textContent='1 US$ = '+S.rate+' ZiG';
  const rb=$('#roleBtn');rb.hidden=!S.mgr.pin||tab==='setup';const up=curRole()!=='cashier'&&curRole()!=='staff';rb.textContent=up?'Lock':(bigPlan()?'Unlock':'Manager');rb.dataset.a=up?'lock':'mgrOpen';
  $('#v').innerHTML=V[tab]();
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.i===tab||(tab==='books'&&b.dataset.i==='today')));
  $('#nav').hidden=tab==='setup';
  drawBar();homeBar();
  const L=lic(),b=$('#lic');
  if(tab==='setup'||L.st==='ok'){b.hidden=true}else{b.hidden=false;b.className=L.st;
    b.textContent=L.st==='soon'?`${L.paid?'Paid time':'Free trial'}: ${L.d} day${L.d>1?'s':''} left. Tap to pay ›`:L.st==='grace'?`Your time is up. Selling stops in ${L.d+7} day${L.d+7>1?'s':''}. Tap to pay ›`:'Selling is paused until you pay. Your records are safe. Tap to pay ›'}
}

/* ---------- checkout ---------- */
let pay={m:'cashUSD',cur:'USD',split:false};
const curFor=m=>m==='cashZiG'?'ZiG':m==='cashUSD'||m==='credit'?'USD':pay.cur;
function checkout(){
  const {t}=cartTotal();
  const ids=Object.keys(cart).filter(id=>prod(id));
  pay.c=curFor(pay.m);pay.due=pay.c==='ZiG'?r2(t*S.rate):t;
  const cash=pay.m==='cashUSD'||pay.m==='cashZiG';
  const people=`<datalist id="ppl">${S.people.map(p=>`<option value="${esc(p.name)}">`).join('')}</datalist>`;
  sheet(`<h2>Take payment</h2>
  ${ids.map(id=>{const p=prod(id);return `<div class="row"><div><b>${esc(p.name)}</b><br><span class="mut">${usd(p.price)} each</span></div>
    <div class="qty"><button data-a="minus" data-i="${id}" aria-label="One less">−</button><b>${cart[id]}</b><button data-a="plus" data-i="${id}" aria-label="One more">+</button></div></div>`}).join('')}
  <div class="big"><div class="hl"><span class="mut">Total</span><b>${usd(t)}</b></div><div><span class="mut">In ZiG</span><b>${r2(t*S.rate).toFixed(2)}</b></div></div>
  <label>How is the customer paying?</label>
  <div class="pill">${Object.keys(M).map(k=>`<button data-a="pm" data-i="${k}" class="${!pay.split&&pay.m===k?'on':''}">${M[k]}</button>`).join('')}<button data-a="split" class="${pay.split?'on':''}">Split payment</button></div>
  ${pay.split?`<p class="mut">Type how much came in each way. The app shows what is still left to pay.</p>
    ${SP.map((s,k)=>`<label for="s${k}">${spLabel(s)}</label><input id="s${k}" class="sp" inputmode="decimal">`).join('')}
    <div class="change" id="left">Still to pay: ${usd(t)}</div>
    <label for="who">Customer's name (needed for credit)</label><input id="who" list="ppl" autocomplete="off">${people}`:''}
  ${!pay.split&&mobile(pay.m)?`<div class="pill"><button data-a="pc" data-i="USD" class="${pay.cur==='USD'?'on':''}">In US$</button><button data-a="pc" data-i="ZiG" class="${pay.cur==='ZiG'?'on':''}">In ZiG</button></div>
    <div class="note">Customer sends <b>${inCur(pay.due,pay.cur)}</b>. Check their message later on the Payments screen.</div>`:''}
  ${!pay.split&&cash?`<label for="given">Customer gave (${pay.c==='ZiG'?'ZiG':'US$'})</label><input id="given" inputmode="decimal" placeholder="${pay.due.toFixed(2)}"><div class="change" id="chg"></div>
    <div id="keepBox" hidden><label class="chk"><input type="checkbox" id="keep"> Customer leaves the change with the shop</label>
    <div id="keepWho" hidden><label for="who">Customer's name</label><input id="who" list="ppl" autocomplete="off">${people}</div></div>`:''}
  ${!pay.split&&pay.m==='credit'?`<label for="who">Customer's name</label><input id="who" list="ppl" autocomplete="off">${people}
    <label for="ph">Phone (for reminders)</label><input id="ph" inputmode="tel" placeholder="0772 123 456">
    <label for="due">Pay by</label><select id="due"><option value="7">In 1 week</option><option value="14">In 2 weeks</option><option value="30">In 1 month</option><option value="0">No date</option></select>
    <p class="mut">This sale becomes an invoice you can send.</p>`:''}
  <p class="low" id="err"></p>
  <div class="btns"><button data-a="close">Back</button><button class="pri" data-a="done">Finish sale</button></div>
  <div class="btns"><button data-a="quote">Make a quote instead</button></div>`);
}
function splitParts(){const r=[];SP.forEach(([m,c],k)=>{const v=r2(num(($('#s'+k)||{}).value));if(v>0)r.push({m,cur:c,amt:v,ok:!mobile(m)})});return r}
function showLeft(){
  const {t}=cartTotal();const paid=splitParts().reduce((a,p)=>a+toUSD(p.amt,p.cur),0);const left=r2(t-paid);
  $('#left').innerHTML=Math.abs(left)<.01?'<span style="color:var(--grn)">Fully paid</span>':left>0?`Still to pay: ${usd(left)} (${zig(left)})`:`<span class="low">Too much by ${usd(-left)}</span>`;
}
function showChange(){
  const g=num(($('#given')||{}).value);const el=$('#chg');if(!el)return;
  const kb=$('#keepBox');
  if(!g){el.textContent='';kb.hidden=true;return}
  const ch=r2(g-pay.due);
  if(ch<0){el.innerHTML='<span class="low">Still short '+inCur(-ch,pay.c)+'</span>';kb.hidden=true;return}
  el.textContent=pay.c==='ZiG'?`Change: ${zg(ch)} (${usd(ch/S.rate)})`:`Change: ${usd(ch)} (${zig(ch)})`;
  kb.hidden=ch<=0;
}
function findPerson(name,phone){
  let p=S.people.find(x=>x.name.toLowerCase()===name.toLowerCase());
  if(!p){p={id:uid(),name,phone:'',log:[]};S.people.push(p)}
  if(phone)p.phone=phone;return p;
}
function finish(){
  const {t}=cartTotal();const ids=Object.keys(cart).filter(id=>prod(id));
  if(!ids.length){close();return}
  const name=(($('#who')||{}).value||'').trim();
  let pays,keep=null,creditAmt=0;
  if(pay.split){
    pays=splitParts();if(!pays.length)return msg('Type at least one amount.');
    const left=r2(t-pays.reduce((a,p)=>a+toUSD(p.amt,p.cur),0));
    if(Math.abs(left)>=.01)return msg(left>0?`Still ${usd(left)} to pay. Put the rest on credit or another way.`:`That is ${usd(-left)} too much.`);
    const cr=pays.find(p=>p.m==='credit');if(cr){if(!name)return msg('Type the customer\'s name for the credit part.');creditAmt=cr.amt}
  }else{
    pays=[{m:pay.m,cur:pay.c,amt:pay.due,ok:!mobile(pay.m)}];
    if(pay.m==='credit'){if(!name)return msg('Please type the customer\'s name.');creditAmt=t}
    if(pay.m==='cashUSD'||pay.m==='cashZiG'){
      const g=num($('#given').value);if(g&&g<pay.due)return msg('The customer has not given enough.');
      if(g>pay.due&&$('#keep').checked){if(!name)return msg('Type the name of the customer leaving their change.');keep={cur:pay.c,amt:r2(g-pay.due)}}
    }
  }
  const sid=uid(),now=Date.now();
  let who=null;
  if(creditAmt||keep){const p=findPerson(name,(($('#ph')||{}).value||'').trim());who=p.id;
    if(creditAmt)p.log.push({t:now,amt:creditAmt,note:'Goods on credit',sid});
    if(keep)p.log.push({t:now,amt:-r2(toUSD(keep.amt,keep.cur)),note:'Left change at the shop ('+inCur(keep.amt,keep.cur)+')',sid});}
  const s={id:sid,t:now,items:ids.map(id=>{const p=prod(id);return{id,name:p.name,q:cart[id],p:p.price,c:p.cost||0}}),total:t,rate:S.rate,pays,who,keep,no:'R-'+(S.sync&&S.sync.sid?S.sync.tag:'')+pad(++S.seq.r)};
  if(creditAmt){s.inv='INV-'+(S.sync&&S.sync.sid?S.sync.tag:'')+pad(++S.seq.i);const d=num(($('#due')||{}).value||7);if(d)s.due=now+d*DAY;
    const pe=S.people.find(x=>x.id===who),le=pe&&pe.log.find(e=>e.sid===sid&&e.amt>0);if(le)le.note='Invoice '+s.inv+(s.due?', pay by '+dateL(s.due):'')}
  if(S.biz.vat)s.vat=r2(vatIn(t));
  {const w=whoName();if(w)s.by=w}
  for(const i of s.items){const p=S.products.find(x=>x.id===i.id);if(p&&!p.svc){p.qty-=i.q;S.moves.push({t:now,id:i.id,d:-i.q,why:'sale',sid})}}
  S.sales.push(s);cart={};X={};pay={m:'cashUSD',cur:'USD',split:false};save();render();receipt(s.id);
}
function bizHead(){const b=S.biz;return `${S.shop}${b.addr?'\n'+b.addr:''}${S.phone?'\nTel '+S.phone:''}${b.bp?'\nBP No: '+b.bp:''}${b.vat&&b.vatNo?'\nVAT No: '+b.vatNo:''}`}
function receiptText(s){
  const cust=s.who&&S.people.find(x=>x.id===s.who);
  let t=`${bizHead()}\n\n${s.inv?'INVOICE '+s.inv:'Receipt '+(s.no||'')}\n${dt(s.t)}${s.inv&&cust?'\nTo: '+cust.name:''}${s.due?'\nPay by: '+dateL(s.due):''}\n\n`;
  for(const i of s.items)t+=`${i.q} x ${i.name}  ${usd(i.p*i.q)}\n`;
  t+=`\nTotal: ${usd(s.total)} (${zg(s.total*s.rate)})\nPaid: ${s.pays.map(p=>M[p.m]+' '+inCur(p.amt,p.cur)).join(' + ')}\n`;
  if(s.keep)t+=`Change kept for you at the shop: ${inCur(s.keep.amt,s.keep.cur)}\n`;
  if(s.vat)t+=`Prices include VAT ${vpc()}: ${usd(s.vat)}\n`;
  if(s.vat||S.biz.vat)t+='Not a fiscal tax invoice.\n';
  if(s.void)t+='CANCELLED\n';
  return t+'Thank you!';
}
function receipt(id){
  const s=S.sales.find(x=>x.id===id);if(!s)return;
  const p=s.who&&S.people.find(x=>x.id===s.who);
  const ph=p&&p.phone?intl(p.phone):'';
  sheet(`<h2>${s.void?'Cancelled sale':'Sale done'}</h2><pre>${esc(receiptText(s))}</pre>
  ${s.void?'':`<div class="btns"><a class="wa" href="https://wa.me/${ph}?text=${encodeURIComponent(receiptText(s))}" target="_blank" rel="noopener">Send receipt on WhatsApp</a></div>`}
  <div class="btns"><button data-a="copy" data-i="${s.id}">Copy</button><button data-a="print" data-i="${s.id}">Print or PDF</button></div>
  <div class="btns"><button class="pri" data-a="close">Next customer</button></div>
  ${s.void?'':`<div class="btns"><button class="bad" data-a="voidAsk" data-i="${s.id}">Cancel this sale</button></div>`}`);
}
function quoteText(x){
  let t=`${bizHead()}\n\nQUOTATION ${x.no}\n${dt(x.t)}${x.to?'\nFor: '+x.to:''}\nValid until: ${dateL(x.t+14*DAY)}\n\n`;
  for(const i of x.items)t+=`${i.q} x ${i.name}  ${usd(i.p*i.q)}\n`;
  t+=`\nTotal: ${usd(x.total)} (${zg(x.total*x.rate)} at today's rate)\n`;
  if(S.biz.vat)t+=`Prices include VAT ${vpc()}: ${usd(vatIn(x.total))}\n`;
  return t+'Thank you for asking!';
}
function qView(id){
  const x=S.quotes.find(q=>q.id===id);if(!x)return;
  sheet(`<h2>Quote ${esc(x.no)}</h2><pre>${esc(quoteText(x))}</pre>
  <div class="btns"><a class="wa" href="https://wa.me/${x.ph?intl(x.ph):''}?text=${encodeURIComponent(quoteText(x))}" target="_blank" rel="noopener">Send quote on WhatsApp</a></div>
  <div class="btns"><button data-a="print" data-i="q:${x.id}">Print or PDF</button><button data-a="qSale" data-i="${x.id}">Turn into a sale</button></div>
  <div class="btns"><button class="pri" data-a="close">Close</button></div>`);
}
function printDoc(id){
  let title,text;
  if(id.startsWith('q:')){const x=S.quotes.find(q=>q.id===id.slice(2));if(!x)return;title='Quotation '+x.no;text=quoteText(x)}
  else if(id.startsWith('b:')){title='Profit and tax, '+monthName(+id.slice(2));text=booksText(+id.slice(2))}
  else{const x=S.sales.find(q=>q.id===id);if(!x)return;title=(x.inv?'Invoice '+x.inv:'Receipt '+(x.no||''));text=receiptText(x)}
  let pa=$('#pa');if(!pa){pa=document.createElement('div');pa.id='pa';document.body.appendChild(pa)}
  pa.innerHTML=`<h1>${esc(title)}</h1><pre>${esc(text)}</pre>`;
  document.body.classList.add('printing');
  const done=()=>{document.body.classList.remove('printing');window.removeEventListener('afterprint',done)};
  window.addEventListener('afterprint',done);
  try{window.print()}catch(e){}
  setTimeout(done,60000);
}
const backupDue=()=>S.setup&&S.sales.length>5&&Date.now()-(S.lastBackup||S.trialStart||Date.now())>7*DAY;
function voidSale(id){
  const s=S.sales.find(x=>x.id===id);if(!s||s.void)return;
  s.void=true;const now=Date.now();
  for(const i of s.items){const p=S.products.find(x=>x.id===i.id);if(p){p.qty+=i.q;S.moves.push({t:now,id:i.id,d:i.q,why:'cancel',sid:id})}}
  for(const p of S.people)for(const e of p.log)if(e.sid===id)e.void=true;
  save();render();receipt(id);
}
const intl=ph=>{let d=String(ph).replace(/\D/g,'');if(d.startsWith('0'))d='263'+d.slice(1);return d};

/* ---------- stock editing ---------- */
function stockActs(id,p){if(!can('stock'))return `<h3>${p.qty} in stock</h3><p class="mut">A supervisor or manager can count it or record damaged stock.</p>`;return `<h3>${p.qty} in stock</h3>
  ${isMgr()?`<div class="btns" style="margin-top:0"><button class="pri" data-a="buy" data-i="${id}">Buy more of this</button></div>`:`<label for="rcv">New stock arrived (how many?)</label><div class="btns" style="margin:0"><input id="rcv" inputmode="numeric"><button class="pri" data-a="recv" data-i="${id}">Add</button></div>`}
  <label for="cnt">I counted the shelf (how many are there?)</label><div class="btns" style="margin:0"><input id="cnt" inputmode="numeric"><button data-a="count" data-i="${id}">Update</button></div>
  <h3>Damaged or lost</h3>
  <label for="lq">How many?</label><input id="lq" inputmode="numeric">
  <label>Why?</label><div class="pill">${RS.map((r,k)=>`<button data-a="lr" data-i="${k}" class="${k===0?'on':''}">${r}</button>`).join('')}</div>
  <div class="btns" style="margin-top:8px"><button class="bad" data-a="loss" data-i="${id}">Take out of stock</button></div>
  <p class="mut" id="cmsg"></p>`}
function editP(id){
  if(!id&&!isMgr())return needMgr(()=>editP());
  if(id&&!isMgr()){const p=prod(id);if(!p)return;
    return sheet(`<h2>${esc(p.name)}</h2><p class="mut">Sells for ${usd(p.price)} (${zig(p.price)}). Only the manager can change prices.</p>${p.svc?'<p>This is a service, so there is no stock to count.</p>':stockActs(id,p)}<div class="btns"><button data-a="close">Close</button></div>`)}
  const p=id?prod(id):{name:'',price:'',cost:'',qty:'',low:3};
  sheet(`<h2>${id?'Edit item':'New item'}</h2>
  <label for="pn">Name</label><input id="pn" value="${esc(p.name)}" ${id?'':'autofocus'}>
  <div class="two"><div><label for="pp">Selling price (US$)</label><input id="pp" inputmode="decimal" value="${p.price}"></div>
  <div><label for="pc">Cost to you (US$)</label><input id="pc" inputmode="decimal" value="${p.cost}"></div></div>
  <p class="mut" id="pm">${p.price!==''?profitTxt(p):''}</p>
  <label class="chk"><input type="checkbox" id="psv" ${p.svc?'checked':''}> This is a service, like a haircut (no stock to count)</label>
  ${id?'':'<label for="pq">How many you have now</label><input id="pq" inputmode="numeric" value="">'}
  <label for="pl">Warn me when it gets down to</label><input id="pl" inputmode="numeric" value="${p.low}">
  <label for="pbc">Barcode (optional)</label><div class="btns" style="margin-top:0"><input id="pbc" inputmode="numeric" value="${esc(p.bc||(!id?bcTake():'')||'')}" placeholder="Scan or type it" style="flex:2"><button data-a="scanP">📷 Scan</button></div><div id="pcam"></div>
  <p class="low" id="err"></p>
  <div class="btns"><button data-a="close">Back</button>${id?'':'<button data-a="saveP" data-i="+">Save, add another</button>'}<button class="pri" data-a="saveP" data-i="${id||''}">Save</button></div>
  ${id&&!p.svc?stockActs(id,p):''}${id?`<div class="btns"><button class="bad" data-a="delP" data-i="${id}">Remove this item</button></div>`:''}`);
}
function saveP(id){
  const again=id==='+';if(again)id='';
  const name=$('#pn').value.trim();if(!name)return msg('Please type a name.');
  const d={name,price:r2(num($('#pp').value)),cost:r2(num($('#pc').value)),low:Math.max(0,Math.round(num($('#pl').value))),svc:$('#psv').checked};
  const bc=bcClean(($('#pbc')||{}).value);const dup=bc&&S.products.find(x=>x.bc===bc&&x.id!==id);if(dup)return msg('That barcode is already on '+dup.name+'.');d.bc=bc;
  if(!d.price)return msg('Please type the selling price.');
  if(id)Object.assign(prod(id),d);
  else{const n={id:uid(),...d,qty:Math.round(num($('#pq').value))};S.products.push(n);if(n.qty)S.moves.push({t:Date.now(),id:n.id,d:n.qty,why:'start'})}
  save();close();render();
  if(again){editP();msg('');$('#err').style.color='var(--grn)';$('#err').textContent='Saved '+name+'. Add the next one.'}
}

/* ---------- payment message check ---------- */
function parse(text){
  const s=text.replace(/\s+/g,' ');
  const m=s.match(/(USD|US\$|ZWG|ZiG|ZWL|\$)\s?([\d,]+(?:\.\d{1,2})?)/i);
  if(!m)return null;
  const cur=/^(ZWG|ZiG|ZWL)$/i.test(m[1])?'ZiG':'USD';
  const ref=(s.match(/(?:Approval Code|Txn ID|Trans(?:action)? ID|Ref(?:erence)?(?: No)?)[:.\s]*([A-Z0-9][A-Z0-9.\-]{4,})/i)||[])[1]||'';
  const from=((s.match(/from ([A-Za-z][A-Za-z .'-]{1,40}?)(?=[,(.]| \d| on |$)/i)||[])[1]||'').trim();
  const via=/innbucks/i.test(s)?'innbucks':/ecocash/i.test(s)?'ecocash':'';
  return{amt:num(m[2]),cur,ref:ref.replace(/\.$/,''),from,via};
}
function check(){
  const raw=($('#smsIn').value||'').trim();if(!raw)return;
  const p=parse(raw);
  if(!p){sheet(`<h2>Couldn't read that</h2><p>No amount found in this message. Make sure you pasted the whole payment message.</p><div class="btns"><button class="pri" data-a="close">OK</button></div>`);return}
  const dup=S.sms.find(x=>(p.ref&&x.ref===p.ref)||x.raw===raw);
  let st='none',hit=null;
  if(dup)st='dup';
  else{
    hit=openParts().reverse().find(({s,p:q})=>q.cur===p.cur&&Math.abs(q.amt-p.amt)<.01&&(!p.via||p.via===q.m)&&Date.now()-s.t<48*3600e3);
    if(hit){st='ok';hit.p.ok=true}
  }
  S.sms.push({id:uid(),t:Date.now(),raw,...p,st,sale:hit&&hit.s.id});save();render();
  const head={ok:['t-ok','Payment matches a sale'],dup:['t-bad','Warning: this message was used before'],none:['t-warn','No matching sale found']}[st];
  const body={ok:`It matches the sale at ${hit&&time(hit.s.t)} for ${inCur(p.amt,p.cur)}.`,dup:`The same payment message (reference ${esc(p.ref||'–')}) was already checked on ${dup&&dt(dup.t)}. Someone may be showing an old or copied message.`,none:`There is no unchecked ${p.via?M[p.via]+' ':''}sale for ${inCur(p.amt,p.cur)} in the last 2 days. If you didn't sell anything for this amount, the message may be fake or for something else.`}[st];
  sheet(`<p><span class="tag ${head[0]}">${head[1]}</span></p><h2>${inCur(p.amt,p.cur)}${p.from?' from '+esc(p.from):''}</h2><p>${body}</p><div class="btns"><button class="pri" data-a="close">OK</button></div>`);
}
function sampleMsg(){
  const o=openParts().pop();
  const amt=o?o.p.amt:5,cur=o?o.p.cur:'USD',c=cur==='ZiG'?'ZWG':'USD';
  const code='MP'+String(Date.now()).slice(-8)+'.'+uid().slice(0,5).toUpperCase();
  $('#smsIn').value=o&&o.p.m==='innbucks'?`InnBucks: You have received ${c} ${amt.toFixed(2)} from TENDAI MOYO. Ref: ${code}. Your balance is ${c} 84.20.`
    :`EcoCash: You have received ${c} ${amt.toFixed(2)} from TENDAI MOYO (0772123456). Approval Code: ${code}. New wallet balance: ${c} 84.20.`;
}

/* ---------- money owed ---------- */
function person(id){
  const p=S.people.find(x=>x.id===id);if(!p)return;
  const b=bal(p);
  const txt=b>0?`Hello ${p.name}, this is a friendly reminder from ${S.shop}. Your balance is ${usd(b)} (${zig(b)}). Thank you.`:`Hello ${p.name}, ${S.shop} is keeping ${usd(-b)} (${zig(-b)}) of your change for you. Thank you.`;
  sheet(`<h2>${esc(p.name)}</h2><p class="mut">${esc(p.phone||'No phone number')}</p>
  <div class="big"><div class="hl"><span class="mut">${b>=0?'Owes you':'You owe them'}</span><b>${usd(Math.abs(b))}</b><span class="mut">${zig(Math.abs(b))}</span></div><div><span class="mut">Entries</span><b>${p.log.length}</b></div></div>
  ${b>0?`<label for="pd">They paid (US$)</label><div class="btns" style="margin:0"><input id="pd" inputmode="decimal"><button class="pri" data-a="paid" data-i="${p.id}">Record</button></div>`:''}
  ${b<0?`<label for="pd">Gave them back (US$)</label><div class="btns" style="margin:0"><input id="pd" inputmode="decimal" value="${(-b).toFixed(2)}"><button class="pri" data-a="gave" data-i="${p.id}">Record</button></div>`:''}
  <label for="pph">Phone</label><div class="btns" style="margin:0"><input id="pph" inputmode="tel" value="${esc(p.phone)}"><button data-a="savePh" data-i="${p.id}">Save</button></div>
  ${p.phone&&Math.abs(b)>.004?`<div class="btns"><a class="wa" href="https://wa.me/${intl(p.phone)}?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener">${b>0?'Send a reminder':'Tell them'} on WhatsApp</a></div>`:''}
  <h3>History</h3>${p.log.filter(e=>!e.void).slice().reverse().map(e=>`<div class="row"><div>${esc(e.note)}<br><span class="mut">${dt(e.t)}</span></div><div class="amt ${e.amt>0?'low':''}">${e.amt<0?'−'+usd(-e.amt):'+'+usd(e.amt)}</div></div>`).join('')||'<p class="mut">Nothing yet.</p>'}
  <div class="btns"><button data-a="close">Close</button></div>`);
}
function addDebt(){
  sheet(`<h2>Someone owes me</h2>
  <label for="dn">Name</label><input id="dn" list="ppl2" autocomplete="off" autofocus><datalist id="ppl2">${S.people.map(p=>`<option value="${esc(p.name)}">`).join('')}</datalist>
  <label for="dp">Phone (for reminders)</label><input id="dp" inputmode="tel" placeholder="0772 123 456">
  <label for="da">Amount (US$)</label><input id="da" inputmode="decimal">
  <label for="dw">What for</label><input id="dw" placeholder="e.g. groceries">
  <p class="low" id="err"></p>
  <div class="btns"><button data-a="close">Back</button><button class="pri" data-a="saveDebt">Save</button></div>`);
}

/* ---------- rate ---------- */
function setRate(r){const L=S.rateLog,last=L[L.length-1];if(last&&Date.now()-last.t<6*3600e3)L.pop();if(!L.length||L[L.length-1].r!==r2(r))L.push({t:Date.now(),r:r2(r)});if(L.length>60)L.splice(0,L.length-60)}
const rateAge=()=>{const L=S.rateLog;return L.length?Math.floor((Date.now()-L[L.length-1].t)/DAY):0};

/* ---------- manager and staff ---------- */
let role='';try{role=sessionStorage.getItem('sb.role')||''}catch(e){}
const PERMS={cashier:['sell'],staff:['sell','stock','costs'],supervisor:['sell','stock','costs','cancel'],manager:['sell','stock','costs','cancel','money'],owner:['sell','stock','costs','cancel','money','owner']};
const RN={cashier:'Cashier',supervisor:'Supervisor',manager:'Manager',owner:'Owner',staff:'Worker'};
const RD={cashier:'Sells, checks payments and records what customers owe.',supervisor:'Also counts stock, adds stock that arrived, records costs and cancels sales.',manager:'Also buys stock, changes prices, sees profit and reports, and changes the rate.',owner:'Everything, including staff, tax, plan and backup.'};
function curRole(){
  if(!S.mgr.pin||role==='mgr')return 'owner';
  if(PERMS[role])return role;
  if(!bigPlan())return 'staff';
  const d=duty();return d&&PERMS[d.role]?d.role:'cashier';
}
const can=p=>PERMS[curRole()].includes(p);
const isMgr=()=>can('money');
const whoName=()=>{const d=duty(),ph=S.sync&&S.sync.sid?S.sync.name:'';if(role==='mgr'||!S.mgr.pin)return S.staff.length?(bigPlan()?'Owner':'Manager')+(ph?' ('+ph+')':''):ph;return (d?d.name:RN[curRole()])+(ph?' ('+ph+')':'')};
const duty=()=>S.staff.find(x=>x.id===S.onDuty);
const PER={day:'a day',week:'a week',month:'a month'};
let after=null;
let needP='money';
function needMgr(fn,p){p=p||'money';if(can(p))return fn();after=fn;needP=p;
  const who=['supervisor','manager','owner'].filter(r=>PERMS[r].includes(p)).map(r=>RN[r].toLowerCase());
  sheet(`<h2>${bigPlan()&&S.staff.some(x=>x.role&&x.role!=='cashier')?'Needs '+(who[0]==='owner'?'the owner':'a '+who[0]):'Manager only'}</h2><p>${bigPlan()&&who.length>1?'Ask a '+who.slice(0,-1).join(', ')+' or '+who[who.length-1]+' to type their PIN.':'Only the manager can do this. Type the manager PIN.'}</p>
  <label for="mp">PIN</label><input id="mp" type="password" inputmode="numeric" autocomplete="off" autofocus><p class="low" id="err"></p>
  <div class="btns"><button data-a="close">Back</button><button class="pri" data-a="mgrIn">Unlock</button></div>`)}
const REQ={scanLink:'money',scanNew:'money',scanLinkTo:'money',buy:'money',bulk:'money',delP:'money',delP2:'money',rate:'money',delExp:'money',books:'money',scanBuy:'money',period:'money',
  voidAsk:'cancel',voidSale:'cancel',count:'stock',loss:'stock',recv:'stock',addExp:'costs',saveExp:'costs',
  settings:'owner',share:'owner',shareOn:'owner',linkAsk:'owner',linkGo:'owner',resetup:'owner',wipe:'owner',wipe2:'owner',cloudDel:'owner',cloudDel2:'owner',pnOff:'owner',restore:'owner',staff:'owner',taxSet:'owner',stEdit:'owner',stPay:'owner',pinSet:'owner',pinOff:'owner'};
function staffSheet(){
  const [a,b]=monthRange(0);
  sheet(`<h2>Staff${bigPlan()?', permissions':''} and wages</h2>
  ${S.staff.map(st=>{const paid=r2(S.exp.filter(e=>e.staff===st.id&&e.t>=a&&e.t<b).reduce((x,e)=>x+e.amt,0));
    return `<div class="card"><div style="display:flex;gap:8px;align-items:center"><b style="flex:1;font-size:18px">${esc(st.name)}</b><button data-a="stEdit" data-i="${st.id}">Edit</button></div>
    <p class="mut" style="margin:4px 0 8px">${bigPlan()?'<span class="tag t-blue">'+RN[st.role||'cashier']+'</span> · ':''}Pay: ${st.pay?usd(st.pay)+' '+PER[st.per||'month']:'not set'} · Paid this month: <b>${usd(paid)}</b>${st.pin?' · has own PIN':''}</p>
    <button class="pri" data-a="stPay" data-i="${st.id}" style="width:100%">Pay ${esc(st.name)}</button></div>`}).join('')||'<p class="mut">No workers added yet.</p>'}
  <button data-a="stEdit" style="width:100%;margin-top:10px">+ Add a worker</button>
  ${bigPlan()?`<div class="note"><b>Permission levels (Big plan).</b> ${Object.entries(RD).map(([r,t])=>'<br><b>'+RN[r]+':</b> '+t).join('')}</div>`:''}
  <h3>${bigPlan()?'Owner PIN':'Manager PIN'}</h3>
  <p class="mut">${S.mgr.pin?'A PIN is set. Workers can sell, check payments, count stock and record new stock, but they cannot see profit, change prices, buy stock, cancel sales or change settings.':'Set a PIN so workers can only sell and look after stock. Without a PIN, anyone using this phone sees everything, including profit.'}</p>
  <div class="btns" style="margin-top:0"><button ${S.mgr.pin?'':'class="pri"'} data-a="pinSet">${S.mgr.pin?'Change PIN':'Set a manager PIN'}</button>${S.mgr.pin?'<button data-a="pinOff">Remove PIN</button>':''}</div>
  ${S.mgr.pin&&role==='mgr'?'<div class="btns"><button data-a="lock">Lock now (hand phone to a worker)</button></div>':''}
  <div class="btns"><button data-a="close">Close</button></div>`)}
function stEdit(id){const st=S.staff.find(x=>x.id===id)||{name:'',phone:'',pay:'',per:'month',pin:''};
  sheet(`<h2>${id?'Edit worker':'Add a worker'}</h2>
  <label for="wn">Name</label><input id="wn" value="${esc(st.name)}" ${id?'':'autofocus'}>
  <label for="wp">Phone (optional)</label><input id="wp" inputmode="tel" value="${esc(st.phone||'')}">
  <div class="two"><div><label for="wa">Pay (US$)</label><input id="wa" inputmode="decimal" value="${st.pay||''}"></div>
  <div><label for="wf">How often</label><select id="wf">${Object.entries(PER).map(([k,v])=>`<option value="${k}" ${st.per===k?'selected':''}>${v}</option>`).join('')}</select></div></div>
  ${bigPlan()?`<label>What can they do?</label>${['cashier','supervisor','manager','owner'].map(r=>`<label class="chk" style="align-items:flex-start"><input type="radio" name="wr" value="${r}" ${(st.role||'cashier')===r?'checked':''}><span>${RN[r]}<br><span class="mut" style="font-weight:400">${RD[r]}</span></span></label>`).join('')}`:''}
  <label for="wpin">${bigPlan()?'Their PIN (needed for supervisors, managers and owners)':'Worker PIN (optional, so others can\'t sell in their name)'}</label><input id="wpin" type="password" inputmode="numeric" value="" placeholder="${st.pin?'Has a PIN. Leave empty to keep it':''}" autocomplete="off">${st.pin?'<label class="chk"><input type="checkbox" id="wrm"><span>Remove their PIN</span></label>':''}
  <p class="low" id="err"></p>
  <div class="btns"><button data-a="staff">Back</button><button class="pri" data-a="stSave" data-i="${id||''}">Save</button></div>
  ${id?`<div class="btns"><button class="bad" data-a="stDel" data-i="${id}">Remove worker</button></div>`:''}`)}
function stPay(id){const st=S.staff.find(x=>x.id===id);if(!st)return;
  sheet(`<h2>Pay ${esc(st.name)}</h2><p class="mut">This is added to your shop costs as wages.</p>
  <label>Paid in</label><div class="pill" id="ec"><button data-a="lr" data-i="USD" class="on">US$</button><button data-a="lr" data-i="ZiG">ZiG</button></div>
  <label for="ea">Amount</label><input id="ea" inputmode="decimal" value="${st.pay||''}">
  <label for="en">Note (optional)</label><input id="en" placeholder="e.g. December wages, advance">
  <p class="low" id="err"></p>
  <div class="btns"><button data-a="staff">Back</button><button class="pri" data-a="stPaid" data-i="${id}">Save payment</button></div>`)}
function dutySheet(){
  sheet(`<h2>Who is selling?</h2><p class="mut">Sales are recorded in this person's name.</p>
  <div class="grid">${S.staff.map(st=>`<button class="prod ${S.onDuty===st.id?'on':''}" data-a="dutyPick" data-i="${st.id}"><b>${esc(st.name)}</b></button>`).join('')}</div>
  <div id="dpin"></div><div class="btns"><button data-a="close">Close</button></div>`)}

/* ---------- tax settings ---------- */
function taxSheet(){const t=S.tax;
  sheet(`<h2>Tax settings</h2><p class="mut">Change these when the tax rules change, or when your accountant or ZIMRA gives you different numbers.</p>
  <h3>VAT</h3>
  <label class="chk"><input type="checkbox" id="svat" ${S.biz.vat?'checked':''}> We are registered for VAT. Our prices include VAT.</label>
  <label for="tv">VAT rate (%)</label><input id="tv" inputmode="decimal" value="${t.vat}">
  <div class="two"><div><label for="sbp">ZIMRA BP number</label><input id="sbp" value="${esc(S.biz.bp)}"></div><div><label for="svn">VAT number</label><input id="svn" value="${esc(S.biz.vatNo)}"></div></div>
  <label for="tw">Tax wholesalers add when you are not VAT registered (%)</label><input id="tw" inputmode="decimal" value="${t.wht}">
  <h3>Tax on your profit</h3>
  <label for="ti">Put aside this % of your profit for tax</label><input id="ti" inputmode="decimal" value="${t.inc}">
  <p class="mut">Leave at 0 if you don't pay tax on profit.</p>
  <label for="tf">Fixed tax or licence each month (US$)</label><input id="tf" inputmode="decimal" value="${t.fix}">
  <p class="mut">For example presumptive tax or a council shop licence, worked out per month.</p>
  <p class="low" id="err"></p>
  <div class="btns"><button data-a="close">Back</button><button class="pri" data-a="taxSave">Save</button></div>
  <p class="mut">This app helps you keep track. It is not a ZIMRA fiscal device. If you are VAT registered you still need one for official tax invoices.</p>`)}

/* ---------- profit and tax by month ---------- */
let bm=0;
function monthRange(k){const d=new Date();d.setDate(1);d.setHours(0,0,0,0);d.setMonth(d.getMonth()-k);const a=d.getTime();d.setMonth(d.getMonth()+1);return[a,d.getTime()]}
const monthName=k=>new Date(monthRange(k)[0]).toLocaleDateString([], {month:'long',year:'numeric'});
const expCat=e=>e.cat||EX.find(c=>e.note===c||e.note.startsWith(c+':'))||'Other';
function books(k){
  const [a,b]=monthRange(k),inR=t=>t>=a&&t<b;
  const T=live().filter(s=>inR(s.t));
  const sales=r2(T.reduce((x,s)=>x+s.total,0)),vatOut=r2(T.reduce((x,s)=>x+(s.vat||0),0));
  const cogs=r2(T.reduce((x,s)=>x+s.items.reduce((y,i)=>y+i.c*i.q,0),0));
  const gp=r2(sales-vatOut-cogs);
  const E=S.exp.filter(e=>inR(e.t)),cats={};for(const e of E){const c=expCat(e);cats[c]=r2((cats[c]||0)+e.amt)}
  const taxPaid=cats['Taxes and licences']||0,costs=r2(E.reduce((x,e)=>x+e.amt,0)-taxPaid);
  const L=S.moves.filter(m=>m.d<0&&(m.why==='loss'||m.why==='count')&&inR(m.t)),lost=lossVal(L);
  const pbt=r2(gp-costs-lost);
  const vatBack=r2(S.buys.filter(x=>inR(x.t)).reduce((y,x)=>y+(x.vin||0),0));
  const vatDue=r2(vatOut-vatBack);
  const incTax=r2(Math.max(pbt,0)*S.tax.inc/100),fixTax=r2(S.tax.fix||0),aside=r2(incTax+fixTax);
  const pat=r2(pbt-Math.max(aside,taxPaid));
  const bought=r2(S.buys.filter(x=>inR(x.t)).reduce((y,x)=>y+x.total,0));
  const byW={};for(const s of T){const w=s.by||'';if(!w)continue;const o=byW[w]=byW[w]||{n:0,v:0};o.n++;o.v+=s.total}
  return{T,sales,vatOut,cogs,gp,cats,costs,taxPaid,lost,pbt,vatBack,vatDue,incTax,fixTax,aside,pat,bought,byW};
}
function booksText(k){const B=books(k);
  let t=`${S.shop} – Profit and tax, ${monthName(k)}\n\nMoney from sales: ${usd(B.sales)} (${B.T.length} sales)\n`;
  if(B.vatOut)t+=`VAT in sales: ${usd(B.vatOut)}\n`;
  t+=`Cost of goods sold: ${usd(B.cogs)}\nProfit on goods: ${usd(B.gp)}\n\nShop costs:\n`;
  for(const [c,v] of Object.entries(B.cats))if(c!=='Taxes and licences')t+=`- ${c}: ${usd(v)}\n`;
  if(B.lost)t+=`- Damaged or lost stock: ${usd(B.lost)}\n`;
  t+=`\nProfit before tax: ${usd(B.pbt)}\n`;
  if(B.aside||B.taxPaid)t+=`Tax to put aside: ${usd(B.aside)}\nTax already paid: ${usd(B.taxPaid)}\n`;
  t+=`Profit after tax: ${usd(B.pat)}\n`;
  if(S.biz.vat)t+=`\nVAT: collected ${usd(B.vatOut)}, paid on stock ${usd(B.vatBack)}, to pay ZIMRA ${usd(B.vatDue)}\n`;
  return t;
}
function vBooks(){
  const B=books(bm),neg=B.pat<0;
  const row=(l,v,c='')=>`<div class="${c}"><span>${l}</span><b>${v}</b></div>`;
  return `<button data-a="tab" data-i="today" style="margin-bottom:8px">‹ Back</button>
  <h2>Profit and tax</h2>
  <label for="bmSel">Month</label><select id="bmSel">${Array.from({length:12},(_,k)=>`<option value="${k}" ${k===bm?'selected':''}>${monthName(k)}${k===0?' (so far)':''}</option>`).join('')}</select>
  <div class="made ${neg?'neg':''}"><span>${neg?'Loss':'Profit after tax'}</span><b>${usd(Math.abs(B.pat))}</b><span>${monthName(bm)}</span></div>
  <h3>1. Selling</h3>
  <div class="calc">${row(`Money from sales (${B.T.length})`,usd(B.sales))}${B.vatOut?row('− VAT in your prices',usd(B.vatOut)):''}${row('− What the goods cost you',usd(B.cogs))}${row('= Profit on goods',usd(B.gp),'sub')}</div>
  <h3>2. Running the shop</h3>
  <div class="calc">${Object.entries(B.cats).filter(([c])=>c!=='Taxes and licences').map(([c,v])=>row(c,usd(v))).join('')||row('No costs recorded','$0.00')}${B.lost?row('Damaged or lost stock',usd(B.lost)):''}${row('= Total costs',usd(r2(B.costs+B.lost)),'sub')}</div>
  <div class="btns" style="margin-top:4px"><button data-a="addExp">+ Record a cost</button><button data-a="staff">Pay wages</button></div>
  <h3>3. Tax</h3>
  <div class="calc">${row('Profit before tax',usd(B.pbt),'sub')}
    ${row(`Tax on profit (${S.tax.inc}%)`,usd(B.incTax))}${B.fixTax?row('Fixed monthly tax or licence',usd(B.fixTax)):''}
    ${row('= Tax to put aside',usd(B.aside),'sub')}${row('Tax you recorded as paid',usd(B.taxPaid))}
    ${row('Still to put aside',usd(Math.max(0,r2(B.aside-B.taxPaid))),'sub')}</div>
  ${S.biz.vat?`<div class="calc">${row('VAT you collected in sales',usd(B.vatOut))}${row('− VAT you paid on stock',usd(B.vatBack))}${row(B.vatDue<0?'= VAT ZIMRA owes you':'= VAT to pay ZIMRA',usd(Math.abs(B.vatDue)),'sub')}</div>`:''}
  <p class="mut">Change tax rates in <button data-a="taxSet" style="min-height:34px;font-size:14px">Tax settings</button>. When you pay tax, record it as a cost under "Taxes and licences".</p>
  <h3>4. Cash</h3>
  <div class="calc">${row('Spent buying stock this month',usd(B.bought))}${row('Customers owe you now',usd(r2(S.people.reduce((x,p)=>x+Math.max(bal(p),0),0))))}</div>
  ${Object.keys(B.byW).length?`<h3>Sales by worker</h3>${Object.entries(B.byW).map(([w,o])=>`<div class="row"><div><b>${esc(w)}</b><br><span class="mut">${o.n} sale${o.n>1?'s':''}</span></div><div class="amt">${usd(o.v)}</div></div>`).join('')}`:''}
  <div class="btns"><a class="wa" href="https://wa.me/?text=${encodeURIComponent(booksText(bm))}" target="_blank" rel="noopener">Send on WhatsApp</a><button data-a="print" data-i="b:${bm}">Print or PDF</button></div>
  <p class="mut">For your own records. An accountant can use this to fill in your tax forms.</p>`;
}

/* ---------- read a list: supplier invoice or customer order ---------- */
let rd=null,ocrW=null;
function readSheet(mode){
  rd={mode,lines:[],text:rd&&rd.mode===mode?rd.text:''};
  const buyM=mode==='buy';
  sheet(`<h2>${buyM?'Read a supplier invoice':'Big order'}</h2>
  <p>${buyM?'Take a clear photo of the invoice, or paste the text if the wholesaler sent it on WhatsApp. The app finds the items and matches them to your stock. You check everything before it is saved.':'Take a photo of the customer\'s list, or paste their WhatsApp message. The app finds the items so you don\'t have to tap them one by one. Then you can sell, give an invoice, or send a quote.'}</p>
  <label class="filebtn"><input type="file" accept="image/*" id="rimg">📷 Take or choose a photo</label>
  <p class="mut" id="rprog">${ocrW?'':'The first photo needs internet to get the reader (about 7 MB). After that it works offline.'}</p>
  <label for="rtxt">Or paste or type the list</label>
  <textarea id="rtxt" rows="6" placeholder="${buyM?'Cerevita 500g  10  2.50  25.00&#10;Coke 500ml  24  0.55  13.20':'10 sugar 2kg&#10;5 cooking oil&#10;2 cerevita'}">${esc(rd.text)}</textarea>
  <p class="low" id="err"></p>
  <div class="btns"><button data-a="close">Back</button><button class="pri" data-a="rGo">Find the items</button></div>`);
}
function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
// Make a phone photo easier to read: straighten it, even out shadows, turn it black and white, remove table lines.
function bwOf(g,w,h,t){
  const I=new Float64Array((w+1)*(h+1));
  for(let y=0;y<h;y++){let r=0;for(let x=0;x<w;x++){r+=g[y*w+x];I[(y+1)*(w+1)+x+1]=I[y*(w+1)+x+1]+r}}
  const s=Math.max(8,Math.round(Math.max(w,h)/40)),o=new Uint8Array(w*h);
  for(let y=0;y<h;y++){const y0=Math.max(0,y-s),y1=Math.min(h,y+s+1);for(let x=0;x<w;x++){const x0=Math.max(0,x-s),x1=Math.min(w,x+s+1);
    const sum=I[y1*(w+1)+x1]-I[y0*(w+1)+x1]-I[y1*(w+1)+x0]+I[y0*(w+1)+x0];o[y*w+x]=g[y*w+x]*(x1-x0)*(y1-y0)<sum*(1-t)?1:0}}
  return o;
}
function grayOf(src,w,h,ang){
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});
  x.fillStyle='#fff';x.fillRect(0,0,w,h);
  if(ang){x.translate(w/2,h/2);x.rotate(-ang*Math.PI/180);x.translate(-w/2,-h/2)}
  x.drawImage(src,0,0,w,h);
  const d=x.getImageData(0,0,w,h).data,g=new Uint8Array(w*h);
  for(let i=0;i<g.length;i++)g[i]=(d[i*4]*77+d[i*4+1]*150+d[i*4+2]*29)>>8;
  return g;
}
function skewOf(src,W,H){
  const k=600/Math.max(W,H),w=Math.max(1,Math.round(W*k)),h=Math.max(1,Math.round(H*k));
  const b=bwOf(grayOf(src,w,h,0),w,h,.15),pts=[];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(b[y*w+x])pts.push(x,y);
  if(pts.length<50)return 0;
  const sc=a=>{const r=a*Math.PI/180,sn=Math.sin(r),cs=Math.cos(r),n=h+w,hist=new Float64Array(2*n);
    for(let i=0;i<pts.length;i+=2){const v=Math.round(pts[i+1]*cs-pts[i]*sn)+n;hist[v]++}
    let s=0;for(let i=1;i<hist.length;i++){const d=hist[i]-hist[i-1];s+=d*d}return s};
  let best=0,bs=-1;for(let a=-15;a<=15;a+=.5){const s=sc(a);if(s>bs){bs=s;best=a}}
  const c0=best;for(let a=c0-.5;a<=c0+.5;a+=.1){const s=sc(a);if(s>bs){bs=s;best=a}}
  return Math.abs(best)<.2?0:best;
}
async function shrink(file){
  const bmp=await createImageBitmap(file);
  const k=Math.min(2,2400/Math.max(bmp.width,bmp.height)),w=Math.round(bmp.width*k),h=Math.round(bmp.height*k);
  const ang=skewOf(bmp,bmp.width,bmp.height);
  const b=bwOf(grayOf(bmp,w,h,ang),w,h,.14);
  // table lines: long straight runs of ink
  const L=Math.round(w*.1),V=Math.round(h*.05),kill=new Uint8Array(w*h);
  for(let y=0;y<h;y++){let s=-1;for(let x=0;x<=w;x++){const on=x<w&&b[y*w+x];if(on&&s<0)s=x;if(!on&&s>=0){if(x-s>=L)for(let i=s;i<x;i++)kill[y*w+i]=1;s=-1}}}
  for(let x=0;x<w;x++){let s=-1;for(let y=0;y<=h;y++){const on=y<h&&b[y*w+x];if(on&&s<0)s=y;if(!on&&s>=0){if(y-s>=V)for(let i=s;i<y;i++)kill[i*w+x]=1;s=-1}}}
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),im=x.createImageData(w,h);
  for(let i=0;i<w*h;i++){const v=b[i]&&!kill[i]?0:255;im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=v;im.data[i*4+3]=255}
  x.putImageData(im,0,0);return c;
}
async function ocr(file,prog){
  const base=new URL('ocr/',location.href).href;
  if(!window.Tesseract){prog('Getting the reader ready (first time only)…');await loadScript(base+'tesseract.min.js')}
  if(!ocrW)ocrW=await Tesseract.createWorker('eng',1,{workerPath:base+'worker.min.js',corePath:base,langPath:base.replace(/\/$/,''),gzip:true,
    logger:m=>{if(m.status==='recognizing text')prog('Reading the photo… '+Math.round(m.progress*100)+'%');else if(m.status&&m.progress!=null)prog('Getting the reader ready… '+Math.round(m.progress*100)+'%')}});
  if(!ocrW.set){await ocrW.setParameters({tessedit_pageseg_mode:'4',preserve_interword_spaces:'1'});ocrW.set=1}
  const img=await shrink(file);
  const {data}=await ocrW.recognize(img);
  return data.text;
}
async function readPhoto(file){
  const pr=t=>{const e=$('#rprog');if(e)e.textContent=t};
  try{const text=await ocr(file,pr);const ta=$('#rtxt');if(!ta)return;ta.value=text.trim();pr('Done. Check the text below, then tap Find the items.');if(text.trim())A.rGo()}
  catch(e){pr('');msg(navigator.onLine?'Could not read the photo. Try again with more light, or type the list.':'The reader needs internet the first time. Connect and try again, or type the list.')}
}
const norm=s=>String(s).toLowerCase().replace(/[^a-z0-9.]+/g,' ').replace(/\s+/g,' ').trim();
const UNIT=/^(kg|g|gm|gms|ml|l|lt|ltr|litre|litres|liter|pc|pcs|pack|pk|s)$/i;
const SKIP=/\b(sub ?total|total|vat|tax|change|cash|balance|due|tendered|date|time|tel|phone|invoice|receipt|thank|till|cashier|qty|quantity|description|price|amount|page|bp|tin|discount)\b/i;
function numOf(t){t=t.replace(/^[$]|^(usd|us\$|zwg|zig)/i,'');if(/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(t))t=t.replace(/,/g,'');else if(/^\d+,\d{1,2}$/.test(t))t=t.replace(',','.');return /^\d+(\.\d+)?$/.test(t)?parseFloat(t):null}
const numFix=t=>/\d/.test(t)&&/^[\dOoSlIB.,]+$/.test(t)&&(t.match(/\d/g)||[]).length*2>=t.length?t.replace(/[Oo]/g,'0').replace(/S/g,'5').replace(/[lI]/g,'1').replace(/B/g,'8'):t;
// The numbers a token could be. Photos often lose the decimal point, so 250 may be 2.50.
// Blurry photos also mix up 0 with 6, 8 or 9. Each guess costs a little, so the plain reading wins when it fits.
function cands(v,dot,dots){
  const lost=!dot&&Number.isInteger(v)&&v>=100,o=[[v,lost&&dots?1.5:0]];if(lost)o.push([v/100,dots?0:1]);
  const s=String(v);for(const d of '689'){let i=s.indexOf(d);while(i>=0){const w=parseFloat(s.slice(0,i)+'0'+s.slice(i+1));if(w>0)o.push([w,2]);i=s.indexOf(d,i+1)}if(s.split(d).length>2)o.push([parseFloat(s.split(d).join('0')),2.5])}
  return o;
}
function solve(N,dots){
  let best=null;
  for(let k=N.length-1;k>=2;k--)for(let i=0;i<k;i++)for(let j=0;j<k;j++){if(i===j)continue;
    if(!Number.isInteger(N[i].v))continue;
    for(const [q,cq] of cands(N[i].v,true))for(const [p,cp] of cands(N[j].v,N[j].dot,dots))for(const [t,ct] of cands(N[k].v,N[k].dot,dots)){
      if(q<1||q>9999||!(p>0&&t>0)||Math.abs(q*p-t)>Math.max(.015,t*.003))continue;
      const sc=(k===N.length-1?4:0)-cq-cp-ct+(i<j?1:0)-(q>=1000?2:0);
      if(!best||sc>best.sc)best={sc,q,t};
    }}
  if(best)return best;
  if(N.length>=2){const p=N[N.length-2],t=N[N.length-1],r=t.v/p.v;if(p.dot&&t.dot&&p.v>0&&!N.slice(0,-2).some(n=>Number.isInteger(n.v)&&n.v>0&&n.v<1000)&&r>=1.5&&r<10000&&Math.abs(r-Math.round(r))<=Math.round(r)*.015)return{q:Math.round(r),t:t.v}} // no clear quantity: total ÷ price
  if(N.length>=2){const t=N[N.length-1],r=N.slice(0,-1);const q=r.find(n=>Number.isInteger(n.v)&&n.v>0&&n.v<1000);
    if(q){let tv=t.v;if(!t.dot&&dots&&Number.isInteger(tv)&&tv>=100)tv/=100;return{q:q.v,t:tv}}
    const [a,b]=N.slice(-2);if(a.v>0&&Number.isInteger(r2(b.v/a.v))&&b.v/a.v<10000)return{q:Math.round(b.v/a.v),t:b.v};return{q:a.v,t:b.v}}
  if(N.length===1)return{q:'',t:N[0].v};
  return{q:'',t:''};
}
function readList(text,mode){
  const out=[];readList.sup='';
  const dots=(String(text).match(/\d\.\d\d\b/g)||[]).length>=2;
  let pend=null;
  for(const raw of String(text).split(/\n/)){
    const line=raw.replace(/[|_\[\]{}()!‘’“”"`~¢©®]+/g,' ').replace(/\s+/g,' ').trim();if(line.length<2)continue;let rawL=line;
    const tk=line.split(' ').map(t=>numFix(t.replace(/^[,;:]+|[,;:.]+$/g,'')));const nm=[],nums=[];
    for(let i=0;i<tk.length;i++){
      let t=tk[i];if(!t)continue;
      const m=t.match(/^(\d+)[xX*]+$/);if(m){nums.push({v:+m[1],dot:false});continue}
      if(/^[xX*@=:;.,'-]+$/.test(t))continue;
      const v=numOf(t);
      if(v!=null){if(tk[i+1]&&UNIT.test(tk[i+1])&&!nums.length&&nm.length){nm.push(t+tk[i+1]);i++;continue}nums.push({v,dot:/[.,]\d/.test(t)});continue}
      if(/^\d+(\.\d+)?(kg|g|ml|l|lt|ltr|s)$/i.test(t)){nm.push(t);continue}
      if(nums.length&&nm.length&&t.length<=2)continue; // stray marks between the name and the numbers
      nm.push(t);
    }
    while(nm.length>1&&nm[nm.length-1].length<=2&&!/\d/.test(nm[nm.length-1]))nm.pop();
    while(nm.length>1&&nm[0].length<=1)nm.shift();
    let name=nm.join(' ').replace(/^[-–•*.:,\s]+|[-–:,\s]+$/g,'');
    if(mode==='buy'&&dots&&nums.length===1&&!nums[0].dot&&/[a-z]{2}/i.test(name)&&tk[tk.length-1]===String(nums[0].v)){name+=' '+nums[0].v;nums.length=0} // "CEREVITA 500G" read as 5006
    const hasName=/[a-z]{2}/i.test(name);
    if(!hasName){
      // a till slip puts the item name on one line and "10 x 2.50  25.00" on the next
      if(pend&&nums.length){name=pend;pend=null;rawL=name+'  '+line}else continue;
    }else{
      const sk=(name.match(new RegExp(SKIP.source,'gi'))||[]).length;
      if(sk>=2||(sk&&name.split(' ').length<=3)){pend=null;continue}
      if(mode==='buy'&&!nums.length){if(pend&&!out.length&&!readList.sup)readList.sup=pend;pend=name;continue}
      pend=null;
    }
    let qty='',total='';
    if(mode==='order'){const q=nums.find(n=>Number.isInteger(n.v)&&n.v>0&&n.v<10000);qty=q?q.v:1}
    else{const s=solve(nums,dots);qty=s.q;total=s.t===''?'':r2(s.t)}
    out.push({raw:rawL,name,n:nums.length,qty:qty===''?'':String(qty),total:total===''?'':String(total)});
  }
  if(mode==='buy'&&!out.length&&pend&&!readList.sup)readList.sup=pend;
  return out;
}
function bigr(s){s=' '+s+' ';const m=new Map();for(let i=0;i<s.length-1;i++){const g=s.slice(i,i+2);m.set(g,(m.get(g)||0)+1)}return m}
function dice(a,b){if(!a||!b)return 0;if(a===b)return 1;const A=bigr(a),B=bigr(b);let n=0,ta=0,tb=0;for(const v of A.values())ta+=v;for(const v of B.values())tb+=v;for(const [g,v] of A)n+=Math.min(v,B.get(g)||0);return 2*n/(ta+tb)}
const ocrFix=s=>s.replace(/(^|[a-z])0(?=[a-z])/g,'$1o').replace(/([a-z])1(?=[a-z])/g,'$1l').replace(/([a-z])5(?=[a-z])/g,'$1s');
function score(name,p){
  const a=ocrFix(norm(name)),b=norm(p.name);let s=dice(a.replace(/ /g,''),b.replace(/ /g,''));
  const isSize=w=>/\d/.test(w),aw=a.split(' '),bw=b.split(' ').filter(w=>w.length>1);
  const words=bw.filter(w=>!isSize(w)),sizes=bw.filter(isSize);
  if(words.length){let w=0;for(const x of words){let best=0;for(const y of aw)if(!isSize(y))best=Math.max(best,dice(x,y));w+=best}w/=words.length;
    const aSz=aw.filter(isSize);if(sizes.length&&aSz.length)w*=sizes.some(z=>aSz.includes(z))?1:.9;s=Math.max(s,w*.97)}
  return s;
}
function matchItem(name,mode){
  const k=norm(name),al=S.alias[k];
  if(al&&S.products.find(p=>p.id===al))return{pid:al,top:[],unsure:false};
  const pool=S.products.filter(p=>mode==='order'||!p.svc);
  const top=pool.map(p=>({p,sc:score(name,p)})).sort((x,y)=>y.sc-x.sc).slice(0,3);
  const b=top[0];
  if(b&&b.sc>=.82&&(!top[1]||b.sc-top[1].sc>=.06))return{pid:b.p.id,top,unsure:false};
  const ok=top.filter(t=>t.sc>=.35);
  return{pid:b&&b.sc>=.45?b.p.id:(mode==='buy'?'new':''),top:ok,unsure:true};
}
function rReview(){
  const buyM=rd.mode==='buy',L=rd.lines;
  const opts=l=>`<option value="">Choose item…</option>${S.products.filter(p=>!buyM||!p.svc).map(p=>`<option value="${p.id}" ${p.id===l.pid?'selected':''}>${esc(p.name)}</option>`).join('')}${buyM?`<option value="new" ${l.pid==='new'?'selected':''}>+ New item</option>`:''}<option value="skip" ${l.pid==='skip'?'selected':''}>Leave this line out</option>`;
  const unsure=L.filter(l=>l.unsure&&l.pid!=='skip').length;
  sheet(`<h2>Check the items</h2>
  <p>We found <b>${L.length}</b> line${L.length===1?'':'s'}.${unsure?` <span class="tag t-warn">${unsure} to check</span>`:' <span class="tag t-ok">All matched</span>'}</p>
  ${L.map((l,k)=>{const p=l.pid&&l.pid!=='new'&&l.pid!=='skip'?prod(l.pid):null;return `<div class="card" style="${l.pid==='skip'?'opacity:.55':''}${l.unsure&&l.pid!=='skip'?';border-color:var(--amb)':''}">
    <p class="mut" style="margin:0">We read: “${esc(l.raw)}”</p>
    ${l.unsure&&l.pid!=='skip'&&l.top.length?`<p style="margin:8px 0 0"><b>Did you mean?</b></p><div class="pill">${l.top.map(t=>`<button data-a="rPick" data-i="${k}:${t.p.id}" class="${l.pid===t.p.id?'on':''}">${esc(t.p.name)}</button>`).join('')}</div>`:''}
    <select class="rl" data-k="${k}" data-f="pid" aria-label="Item">${opts(l)}</select>
    ${l.pid==='new'?`<div class="two"><div><label for="rn${k}">New item name</label><input id="rn${k}" class="rl" data-k="${k}" data-f="name" value="${esc(l.name)}"></div><div><label for="rp${k}">Selling price US$</label><input id="rp${k}" class="rl" data-k="${k}" data-f="np" inputmode="decimal" value="${esc(l.np||'')}"></div></div>`:''}
    ${l.pid==='skip'?'':`<div class="two"><div><label for="rq${k}">How many</label><input id="rq${k}" class="rl" data-k="${k}" data-f="qty" inputmode="numeric" value="${esc(l.qty)}"></div>
    <div>${buyM?`<label for="rt${k}">Total paid</label><input id="rt${k}" class="rl" data-k="${k}" data-f="total" inputmode="decimal" value="${esc(l.total)}">`:`<label>Price</label><p style="margin:10px 0 0"><b>${p?usd(p.price*(num(l.qty)||1)):'–'}</b></p>`}</div></div>`}
  </div>`}).join('')||'<p class="mut">No items found. Go back and check the text.</p>'}
  <p class="low" id="err"></p>
  <div class="btns"><button data-a="rBack">Back</button><button class="pri" data-a="rUse">${buyM?'Use these':'Make the sale'}</button></div>`);
}
function rUse(){
  const L=rd.lines.filter(l=>l.pid&&l.pid!=='skip');
  if(rd.lines.some(l=>!l.pid))return msg('Choose an item for each line, or pick "Leave this line out".');
  if(!L.length)return msg('Nothing to add.');
  for(const l of rd.lines)if(l.pid&&l.pid!=='skip'&&l.pid!=='new'&&(l.unsure||l.pid!==l.auto))S.alias[norm(l.name)]=l.pid;
  save();
  if(rd.mode==='buy'){
    newBuy();buy.sup=rd.sup||'';buy.lines=L.map(l=>({pid:l.pid,units:l.qty,total:l.total,box:'',per:'',nn:l.pid==='new'?l.name:'',np:l.np||''}));
    buySheet();
  }else{
    cart={};X={};for(const l of L){const q=Math.max(1,Math.round(num(l.qty)||1));cart[l.pid]=(cart[l.pid]||0)+q}
    tab='sell';render();checkout();
  }
}

/* ---------- barcodes: phone camera or a plug-in scanner ---------- */
let scn=null,zxP=null,bcNew='',bcPre='';
const bcTake=()=>{const c=bcPre;bcPre='';return c};
const BCF=['ean_13','ean_8','upc_a','upc_e','code_128','code_39','itf','qr_code'];
const ZXF=['EAN13','EAN8','UPCA','UPCE','Code128','Code39','ITF','QRCode'];
function bcClean(s){return String(s||'').replace(/\s+/g,'').slice(0,60)}
const byBC=c=>{c=bcClean(c);return c?S.products.find(p=>p.bc&&p.bc===c):null};
function beep(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const a=beep.c||(beep.c=new C()),o=a.createOscillator(),g=a.createGain();o.frequency.value=1600;g.gain.value=.12;o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+.09)}catch(e){}try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}}
async function bcReader(){
  if('BarcodeDetector' in window){try{const ok=await BarcodeDetector.getSupportedFormats();const f=BCF.filter(x=>ok.includes(x));if(f.includes('ean_13')){const d=new BarcodeDetector({formats:f});return async src=>{const r=await d.detect(src);return r[0]?r[0].rawValue:''}}}catch(e){}}
  if(!zxP){const base=new URL('bc/',location.href).href;
    zxP=loadScript(base+'zxing.js').then(()=>{ZXingWASM.prepareZXingModule({overrides:{locateFile:p=>base+p},fireImmediately:true})}).catch(e=>{zxP=null;throw e})}
  await zxP;
  const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});
  return async v=>{const w=v.videoWidth,h=v.videoHeight;if(!w||!h)return'';
    const cw=Math.round(w*.8),ch=Math.round(h*.5),k=Math.min(1,960/cw);c.width=Math.round(cw*k);c.height=Math.round(ch*k);
    x.drawImage(v,(w-cw)/2,(h-ch)/2,cw,ch,0,0,c.width,c.height);
    const r=await ZXingWASM.readBarcodes(x.getImageData(0,0,c.width,c.height),{formats:ZXF,tryHarder:true,maxNumberOfSymbols:1});
    return r[0]&&r[0].isValid?r[0].text:''};
}
function scnStop(){if(!scn)return;scn.off=true;clearTimeout(scn.tm);if(scn.st)scn.st.getTracks().forEach(t=>t.stop());scn=null}
// Puts a live camera into box; calls got(code) for each barcode it sees.
async function camInto(box,got){
  scnStop();const me={off:false,last:'',seen:0};scn=me;
  box.innerHTML='<div class="cam"><video playsinline muted></video><div class="aim"></div></div><p class="mut" data-s>Opening the camera…</p>';
  const v=box.querySelector('video'),say=t=>{const e=box.querySelector('[data-s]');if(e)e.textContent=t};
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){say('This phone cannot use the camera here. Type the number under the barcode instead.');return}
  let read;
  try{me.st=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false});
    if(me.off){me.st.getTracks().forEach(t=>t.stop());return}
    v.srcObject=me.st;await v.play();
  }catch(e){if(scn===me)scnStop();say('Could not open the camera. Allow the camera for Shop book when your phone asks, or type the number under the barcode.');return}
  say('Getting the scanner ready…');
  try{read=await bcReader()}catch(e){say(navigator.onLine?'Could not start the scanner. Close this and try again.':'The scanner needs internet the first time. Connect and try again, or type the number.');return}
  if(me.off)return;
  say('Hold the barcode inside the box.');
  const tick=async()=>{if(me.off)return;let c='';try{if(v.readyState>=2)c=bcClean(await read(v))}catch(e){}
    if(me.off)return;const now=Date.now();
    if(c){if(c===me.last&&now-me.seen<1500){me.seen=now}else{me.last=c;me.seen=now;const cm=box.querySelector('.cam');if(cm){cm.classList.add('hit');setTimeout(()=>cm.classList.remove('hit'),400)}beep();got(c)}}
    me.tm=setTimeout(tick,c?150:120)};
  tick();
}
function scanSheet(mode){
  bcNew='';
  sheet(`<h2>${mode==='sell'?'Scan to sell':'Scan an item'}</h2>
  <div id="scam"></div>
  <div id="sres">${mode==='sell'?'<p class="mut">Each beep adds one to the sale. To add the same item again, move the phone away and back.</p>':''}</div>
  <label for="sbc">Or type the number under the barcode</label>
  <div class="btns" style="margin-top:0"><input id="sbc" inputmode="numeric" style="flex:2"><button data-a="scanType" data-i="${mode}">OK</button></div>
  <p class="low" id="err"></p>
  <div class="btns"><button class="pri" data-a="close">Done</button></div>`);
  camInto($('#scam'),c=>scanGot(c,mode));
}
function scanGot(c,mode){
  const p=byBC(c),r=$('#sres');if(!r)return;
  if(p){
    if(mode==='sell'){cart[p.id]=(cart[p.id]||0)+1;drawBar();
      const lst=Object.keys(cart).map(id=>prod(id)).filter(Boolean);
      r.innerHTML=`<p style="color:var(--grn);font-weight:700;margin:6px 0">Added ${esc(p.name)} · ${usd(p.price)}</p>${lst.map(x=>`<div class="row"><div><b>${esc(x.name)}</b></div><div class="amt">${cart[x.id]} × ${usd(x.price)}</div></div>`).join('')}<p><b>Total ${usd(cartTotal().t)}</b> · ${zig(cartTotal().t)}</p>`;
    }else{scnStop();editP(p.id)}
    return;
  }
  bcNew=c;
  r.innerHTML=`<div class="note"><b>New barcode: ${esc(c)}</b><br>This barcode is not on any of your items yet.${isMgr()?'':' Ask the manager to add it.'}</div>
  <div class="btns"><button data-a="scanLink">It's an item I already have</button><button class="pri" data-a="scanNew">Add a new item</button></div>`;
}
function scanLinkSheet(){
  scnStop();
  const L=S.products.filter(p=>!p.svc);
  sheet(`<h2>Which item is it?</h2><p class="mut">Barcode ${esc(bcNew)}. Next time you scan it, the app will know.</p>
  <input id="lq" type="search" placeholder="Search items" aria-label="Search items">
  <div id="ll">${L.map(p=>`<div class="row" data-a="scanLinkTo" data-i="${p.id}" data-n="${esc(p.name.toLowerCase())}" role="button" tabindex="0"><div><b>${esc(p.name)}</b><br><span class="mut">${usd(p.price)}${p.bc?' · has another barcode':''}</span></div><div class="amt">›</div></div>`).join('')||'<p class="mut">No items yet.</p>'}</div>
  <div class="btns"><button data-a="close">Back</button></div>`);
}

/* ---------- several phones, one shop ---------- */
const FB_CFG={apiKey:'AIzaSyDRNEk_zRe_0xckGN6zW1SYKC0P3FEP8M0',authDomain:'shop-book-dcad3.firebaseapp.com',projectId:'shop-book-dcad3',storageBucket:'shop-book-dcad3.firebasestorage.app',messagingSenderId:'34070670818',appId:'1:34070670818:web:8b80624d6261610f159dbb'}; // public web settings, safe to publish
const fbCfg=()=>{try{const e=localStorage.getItem('sb.emu');if(e)return{cfg:{projectId:'demo-shopbook',apiKey:'x',appId:'x'},emu:JSON.parse(e)}}catch(e){}return FB_CFG?{cfg:FB_CFG}:null};
const LIMIT={S:1,M:3,B:10};
const KINDS={p:'products',s:'sales',m:'moves',e:'exp',b:'buys',q:'quotes',x:'sms',pe:'people',st:'staff'};
const CFGK=['shop','phone','rate','rateLog','tax','biz','mgr','plan','code','trialStart','paidUntil','unlocks','alias','nsOff'];
let SH={},SPN={};try{SH=JSON.parse(localStorage.getItem('shopbook.h'))||{};SPN=JSON.parse(localStorage.getItem("shopbook.p"))||{}}catch(e){}
const saveSP=()=>{try{localStorage.setItem('shopbook.p',JSON.stringify(SPN))}catch(e){}};
let syncT=null,syncUp=false,syncErr='',pendingDraw=false;
const shared=()=>!!(S.sync&&S.sync.sid);
function recOut(k,r){if(k==='p'){const {qty,...o}=r;return JSON.stringify(o)}return JSON.stringify(r)}
function allRecs(){
  const out=[];
  for(const [k,f] of Object.entries(KINDS))for(const r of S[f]){const id=k==='m'?r.mid:r.id;if(!id)continue;out.push({k,id,d:recOut(k,r)})}
  const c={};for(const f of CFGK)c[f]=S[f];out.push({k:'cfg',id:'shop',d:JSON.stringify(c)});
  out.push({k:'dv',id:S.sync.dev,d:JSON.stringify({tag:S.sync.tag,name:S.sync.name||'',t:S.sync.t||Date.now()})});
  return out;
}
function fbLoad(){const c=fbCfg();if(!c)return Promise.reject(new Error('no cloud'));
  return (window.SBSync?Promise.resolve():loadScript(new URL('fb.js',location.href).href)).then(()=>{SBSync.init(c.cfg,c.emu)})}
function syncOut(){
  if(!shared()||!window.SBSync)return;
  let nm=0;for(const m of S.moves)if(!m.mid){m.mid=uid();nm++}if(nm)try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}
  const now=allRecs(),seen=new Set(),ch=[];
  for(const r of now){const key=r.k+'_'+r.id,h=fnv(r.d);seen.add(key);if(SH[key]!==h){SH[key]=h;ch.push(r)}}
  for(const key in SH){if(seen.has(key)||key.startsWith('g_'))continue;const id=key.slice(key.indexOf('_')+1);delete SH[key];const g={k:'g',id:key,d:JSON.stringify({t:Date.now()})};SH['g_'+key]=fnv(g.d);ch.push(g,{k:key.slice(0,key.indexOf('_')),id,d:''})} // the deleted record is emptied online too
  try{localStorage.setItem('shopbook.h',JSON.stringify(SH))}catch(e){}
  if(!ch.length)return Promise.resolve();
  for(const r of ch)SPN[r.k+'_'+r.id]=1;saveSP();
  return SBSync.push(S.sync.sid,S.sync.dev,ch).then(()=>{for(const r of ch)delete SPN[r.k+'_'+r.id];saveSP();syncErr='';S.sync.last=Date.now();try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}const e=$('#sst');if(e)e.innerHTML='This phone: <b>'+esc(S.sync.name)+'</b> · up to date '+dt(S.sync.last)},e=>{syncErr=String(e&&e.message||e)});
}
function syncSoon(){if(!shared())return;clearTimeout(syncT);syncT=setTimeout(syncOut,700)}
function mergeIn(recs){
  let n=0;
  if(recs.some(x=>x.k==='end')){syncEnded(recs.find(x=>x.k==='end'));return 0}
  for(const x of recs){
    let d;try{d=clean(JSON.parse(x.d))}catch(e){continue}if(!isObj(d)||typeof x.k!=='string'||typeof x.id!=='string')continue;
    const key=x.k+'_'+x.id;
    if(x.k==='g'){const [k,...rest]=x.id.split('_'),id=rest.join('_'),f=KINDS[k];if(f){const before=S[f].length;S[f]=S[f].filter(r=>(k==='m'?r.mid:r.id)!==id);if(S[f].length!==before)n++}delete SH[x.id];SH[key]=fnv(x.d);continue}
    if(x.k==='cfg'){for(const f of CFGK)if(f in d){if(f==='paidUntil'||f==='unlocks')S[f]=Math.max(S[f]||0,d[f]||0);else if(f==='trialStart')S[f]=Math.min(S[f]||d[f],d[f]||S[f]);else S[f]=d[f]}n++;continue}
    if(x.k==='dv')continue;
    const f=KINDS[x.k];if(!f)continue;
    const i=x.k==='m'?S[f].findIndex(r=>r.mid===d.mid):S[f].findIndex(r=>r.id===d.id);
    if(x.k==='pe'&&i>=0){const old=S[f][i],m=new Map();for(const e of [...(old.log||[]),...(d.log||[])]){const kk=e.t+'|'+e.amt+'|'+e.note;const o=m.get(kk);m.set(kk,o?{...o,...e,void:o.void||e.void}:e)}d.log=[...m.values()].sort((a,b)=>a.t-b.t)}
    if(x.k==='p'&&i>=0)d.qty=S[f][i].qty;
    if(i>=0)S[f][i]=d;else S[f].push(d);
    n++;
  }
  if(n){recount();fix();for(const r of allRecs())SH[r.k+'_'+r.id]=fnv(r.d);try{localStorage.setItem('shopbook.h',JSON.stringify(SH))}catch(e){}}
  return n;
}
function recount(){const q={};for(const m of S.moves)q[m.id]=(q[m.id]||0)+m.d;for(const p of S.products)if(!p.svc)p.qty=q[p.id]||0}
function evenUp(){const q={},now=Date.now();for(const m of S.moves)q[m.id]=(q[m.id]||0)+m.d;
  for(const p of S.products)if(!p.svc){const d=(p.qty||0)-(q[p.id]||0);if(d)S.moves.push({id:p.id,mid:uid(),t:now,d,why:'start'})}}
function syncStart(){
  if(!shared())return;
  for(const k in SPN)delete SH[k];
  fbLoad().then(()=>{syncUp=true;
    SBSync.listen(S.sync.sid,S.sync.dev,Math.max(0,(S.sync.since||0)-60000),(recs,max,err,cache)=>{
      if(err){syncErr=String(err.message||err);return}
      syncErr='';if(max>(S.sync.since||0))S.sync.since=max;
      if(recs&&recs.length&&mergeIn(recs)){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}redraw()}
      else try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}
    });
    syncOut();
  }).catch(e=>{syncErr='offline'});
}
function redraw(){const a=document.activeElement;if(!$('#sheet').hidden||(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))){pendingDraw=true;return}render()}
const shopLink=()=>location.origin+location.pathname+'#join='+S.sync.sid;
function devList(){return S.devs||[]}
function shareSheet(){
  if(!fbCfg())return sheet(`<h2>Phones in this shop</h2><p>Sharing between phones is not switched on yet. It is coming soon.</p><div class="btns"><button class="pri" data-a="close">OK</button></div>`);
  if(!shared()){
    const pl=plan();
    if(pl==='S')return sheet(`<h2>Use more than one phone</h2><p>The <b>Small</b> plan is for one phone. With <b>Medium</b> (up to 3 phones) or <b>Big</b> (up to 10 phones and permission levels), all phones share the same items, sales and stock, and the owner can watch from their own phone.</p><div class="btns"><button data-a="close">Back</button><button class="pri" data-a="lic" data-i="M">See plans</button></div>`);
    return sheet(`<h2>Use more than one phone</h2><p>All phones will share the same items, stock, sales and money owed. Each phone still works without data and catches up when it is back online.</p>
    <p class="mut">Your ${pl==='M'?'Medium':'Big'} ${lic().paid?'plan':'free trial'} allows up to <b>${LIMIT[pl]} phones</b>.</p>
    <p class="low" id="err"></p><div class="btns"><button data-a="close">Back</button><button class="pri" data-a="shareOn">Start sharing</button></div>`);
  }
  const txt=`Join ${S.shop} on Shop book. Open this link on the phone: ${shopLink()}`;
  sheet(`<h2>Phones in this shop</h2>
  <p>To add a phone, send it this link. Open it on the new phone and tap Join.</p>
  <pre>${esc(shopLink())}</pre>
  <div class="btns"><a class="wa" href="https://wa.me/?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener">Send link on WhatsApp</a><button data-a="copyLink">Copy link</button></div>
  <div class="note">Only send this link to your own staff. Anyone with it can open your shop's records.</div>
  <p class="mut">Someone has the link who should not? A worker left, or a phone got lost?</p><div class="btns" style="margin-top:0"><button data-a="linkAsk">Change the link</button></div>
  <p class="mut" id="sst">This phone: <b>${esc(S.sync.name||'Phone '+S.sync.tag)}</b> · ${syncErr?'<span class="low">Waiting for internet</span>':S.sync.last?'up to date '+dt(S.sync.last):'saving…'}</p>
  <div class="btns"><button data-a="close">Close</button></div>`);
}
function joinCheck(){
  const m=location.hash.match(/join=([A-Za-z0-9]{20,})/);if(!m)return;
  history.replaceState(null,'',location.pathname);
  const sid=m[1];
  if(S.sync&&S.sync.sid===sid)return;
  if(!fbCfg())return;
  sheet(`<h2>Join a shop</h2><p id="jmsg">Looking for the shop…</p><p class="low" id="err"></p><div class="btns" id="jb"><button data-a="close">Not now</button></div>`);
  fbLoad().then(()=>SBSync.peek(sid)).then(c=>{
    if(!c||!c.d){$('#jmsg').textContent='This link does not work. Ask the owner to send it again.';return}
    let d={};try{d=JSON.parse(c.d)}catch(e){}
    joinSid=sid;
    $('#jmsg').innerHTML=`Join <b>${esc(d.shop||'this shop')}</b>? This phone will show the shop's items, stock and sales.${S.setup&&!S.sample&&S.sales.length?'<br><br><span class="low">The sales and items already on this phone will be replaced. Back them up first if you need them.</span>':''}`;
    $('#jb').innerHTML='<button data-a="close">Not now</button><button class="pri" data-a="joinGo">Join</button>';
  }).catch(e=>{$('#jmsg').textContent='No internet. Connect to the internet and open the link again.'});
}
let joinSid='';
const newSid=()=>Array.from(crypto.getRandomValues(new Uint8Array(20)),b=>AL[b%AL.length]).join('');
// A new link means a new online copy. The old one is closed and emptied, so every other phone has to join again.
async function changeLink(){
  if(navigator.onLine===false)throw new Error('offline');
  await fbLoad();
  clearTimeout(syncT);syncErr='';await inTime(syncOut());if(syncErr)throw new Error(syncErr);
  const {sid,dev}=S.sync,next=newSid();
  SBSync.stop();
  try{
    const {recs,max}=await inTime(SBSync.pull(sid));
    if(recs.some(r=>r.k==='end'))throw new Error('ended');
    mergeIn(recs.filter(r=>r.d&&r.dev!==dev));
    const keep=recs.filter(r=>r.d&&r.k!=='dv').map(r=>({k:r.k,id:r.id,d:r.d}));
    keep.push({k:'dv',id:dev,d:JSON.stringify({tag:S.sync.tag,name:S.sync.name||'',t:S.sync.t||Date.now()})});
    await inTime(SBSync.push(next,dev,keep));
    await inTime(SBSync.push(sid,dev,[{k:'end',id:'shop',d:JSON.stringify({t:Date.now(),why:'link'})}]));
    S.sync.sid=next;S.sync.since=max;S.oldSids=[...(S.oldSids||[]),sid];save();render();
  }finally{syncStart()}
  emptyOld();
}
// Empties closed copies. One that fails (no internet) is tried again the next time the app opens.
function emptyOld(){for(const sid of S.oldSids||[])blankOnline(sid).then(()=>{S.oldSids=(S.oldSids||[]).filter(x=>x!==sid);save()}).catch(()=>{})}
// What this phone holds, so sales made without internet are not lost when it joins again with the new link.
function localRecs(){const out=[];for(const k of ['p','s','m','e','b','q','x','pe'])for(const r of S[KINDS[k]]||[]){const id=k==='m'?r.mid:r.id;if(id)out.push({k,id,d:recOut(k,r)})}return out}
/* ---------- moving the shop from Safari to the home screen icon ----------
   On iPhone, the home screen icon keeps its own separate storage, so a shop made in Safari
   would start empty there. Safari puts a copy online under a short code; the home screen
   copy picks it up (by itself through its start link, or by typing the code), then the
   online copy is cleared. */
const isIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const isApp=()=>navigator.standalone===true||!!(window.matchMedia&&matchMedia('(display-mode: standalone)').matches);
const realShop=()=>!!(S.setup&&!S.sample);
const mvSid=c=>'mv'+c+'shopbookmove';
const MVCH=400000,MVMAX=14*DAY,MVLEN=10; // long code, so nobody can guess their way to a shop's copy
const mvOkLen=c=>c.length===MVLEN||c.length===6; // 6: codes made before 27 Dec 2026
const mvShow=c=>c.length===MVLEN?c.slice(0,5)+' '+c.slice(5):c;
let mvT=null;
function mvActive(){return isIOS&&!isApp()&&!!S.mv&&!!S.mv.code&&!S.mv.done}
function mvNewCode(){const old=S.mv&&S.mv.code;if(old&&!S.mv.done)blankOnline(mvSid(old)).catch(()=>{});let c='';for(const x of crypto.getRandomValues(new Uint8Array(MVLEN)))c+=AL[x%AL.length];S.mv={code:c,t:Date.now()};try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
// Done by itself: once a shop is set up in iPhone Safari, keep a copy ready so Add to Home Screen just works.
function mvAuto(force){if(S.cloudOff||!isIOS||isApp()||!realShop()||!fbCfg()||(S.mv&&S.mv.done))return;
  if(!S.mv||!S.mv.code||Date.now()-num(S.mv.t)>MVMAX-DAY)mvNewCode();
  mvManifest();if(force||!S.mv.up||Date.now()-S.mv.up>60000)mvUp().catch(()=>{})}
function mvManifest(){if(!mvActive())return;const l=document.querySelector('link[rel=manifest]');if(l)l.href='manifest.webmanifest?move='+S.mv.code}
function mvUp(){
  if(!S.mv||!S.mv.code||S.mv.done)return Promise.resolve();
  const {mv,sync,...rest}=S;const d=JSON.stringify(rest),ch=[];for(let i=0;i<d.length;i+=MVCH)ch.push(d.slice(i,i+MVCH));
  const recs=[{k:'mv',id:'0',d:JSON.stringify({n:ch.length,t:Date.now(),shop:S.shop})},...ch.map((x,i)=>({k:'mv',id:String(i+1),d:x}))];
  return fbLoad().then(()=>SBSync.push(mvSid(mv.code),'safari',recs)).then(()=>{S.mv.up=Date.now();try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}});
}
function mvSoon(){if(S.cloudOff||!isIOS||isApp()||!realShop()||(S.mv&&S.mv.done))return;clearTimeout(mvT);mvT=setTimeout(()=>mvAuto(true),Math.max(3000,30000-(Date.now()-((S.mv&&S.mv.up)||0))))}
function mvRead(code){
  return fbLoad().then(()=>SBSync.pull(mvSid(code))).then(({recs})=>{
    const m={};for(const r of recs)if(r.k==='mv')m[r.id]=r.d;
    let h=null;try{h=JSON.parse(m['0'])}catch(e){}
    if(!isObj(h))return{none:true};if(h.moved)return{moved:true};
    if(Date.now()-num(h.t)>MVMAX)return{none:true};
    let t='';for(let i=1;i<=num(h.n);i++){if(typeof m[String(i)]!=='string')return{none:true};t+=m[String(i)]}
    let d=null;try{d=clean(JSON.parse(t))}catch(e){}
    const parts={};for(const id of Object.keys(m))if(id!=='0')parts[id]=1;
    return isObj(d)&&Array.isArray(d.products)?{d,parts}:{none:true};
  });
}
function mvTake(code,auto){
  code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(!mvOkLen(code)){if(!auto)msg('Type all the letters and numbers of the code shown in Safari.');return}
  sheet(`<h2>Bringing your shop</h2><p id="jmsg">Getting your shop from Safari…</p><p class="low" id="err"></p><div class="btns" id="jb"></div>`);
  mvRead(code).then(r=>{
    if(r.d){
      const d=r.d,old=S;S=d;delete S.mv;delete S.sync;
      S.unlocks=Math.max(num(d.unlocks)||0,old.unlocks||0);try{localStorage.setItem('sb.u',String(S.unlocks))}catch(e){}
      S.trialStart=Math.min(num(d.trialStart)||Date.now(),old.trialStart||Date.now());
      fix();save();cart={};X={};su.step=1;tab='sell';render();scrollTo(0,0);
      try{localStorage.setItem('sb.mvd',code)}catch(e){}
      const sid=mvSid(code),wipe=Object.keys(r.parts||{}).map(id=>({k:'mv',id,d:''}));
      SBSync.push(sid,'app',[{k:'mv',id:'0',d:JSON.stringify({moved:1,t:Date.now()})},...wipe]).catch(()=>{});
      return sheet(`<h2>Your shop is here</h2><p><b>${esc(S.shop)}</b> came across with ${S.products.length} item${S.products.length===1?'':'s'} and ${S.sales.length} sale${S.sales.length===1?'':'s'}.</p><p>From now on, open Shop book from this icon on your home screen.</p><div class="btns"><button class="pri" data-a="close">Start selling</button></div>`);
    }
    if(auto&&r.none)return close();
    $('#jmsg').textContent=r.moved?'This shop has already been brought to the home screen. Open Shop book from the icon there.':'No shop found with that code. Check the code in Safari and try again.';
    $('#jb').innerHTML='<button data-a="close">Close</button>'+(r.moved?'':'<button class="pri" data-a="mvAsk">Try again</button>');
  }).catch(()=>{$('#jmsg').textContent='No internet. Connect to the internet and try again.';$('#jb').innerHTML='<button data-a="close">Close</button><button class="pri" data-a="mvAsk">Try again</button>'});
}
function mvCheck(){
  const m=location.search.match(/[?&]move=([A-Za-z0-9]{10}|[A-Za-z0-9]{6})(?![A-Za-z0-9])/);
  if(m){history.replaceState(null,'',location.pathname+location.hash);let done='';try{done=localStorage.getItem('sb.mvd')||''}catch(e){}
    if(!realShop()&&done!==m[1].toUpperCase()&&fbCfg())mvTake(m[1],true);return}
  mvAuto();mvMovedCheck();
}
function mvMovedCheck(){
  if(!mvActive()||!fbCfg())return;
  mvRead(S.mv.code).then(r=>{if(r.moved){S.mv.done=true;try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}render()}}).catch(()=>{});
}
function homeBar(){
  const b=$('#home');if(!b)return;
  const show=isIOS&&!isApp()&&realShop()&&tab!=='setup';
  b.hidden=!show;if(!show)return;
  b.className=S.mv&&S.mv.done?'moved':'';
  b.textContent=S.mv&&S.mv.done?'Your shop now lives in the Shop book icon on your home screen. Use it there, so all your sales stay in one place.':
    'Put Shop book on your home screen: tap Share, then Add to Home Screen. Your shop goes with it. Help ›';
}
function homeSheet(){
  if(!fbCfg())return sheet(`<h2>Home screen</h2><p>Before adding Shop book to your home screen, send yourself a backup from Today, then Shop settings. Then paste it into the home screen app.</p><div class="btns"><button class="pri" data-a="close">OK</button></div>`);
  if(S.mv&&S.mv.done)return sheet(`<h2>Your shop has moved</h2><p>Your shop is now in the <b>Shop book</b> icon on your home screen. Close Safari and open it from there.</p><div class="btns"><button class="pri" data-a="close">OK</button></div>`);
  if(!S.mv||!S.mv.code||Date.now()-num(S.mv.t)>MVMAX-DAY)mvNewCode();
  const c=S.mv.code;try{navigator.clipboard.writeText(c).catch(()=>{})}catch(e){}
  mvManifest();
  sheet(`<h2>Put Shop book on your home screen</h2><p id="hmsg">Getting your shop ready to go with it…</p>
  <div id="hsteps" hidden><ol style="padding-left:20px;margin:8px 0"><li>Tap the <b>Share</b> button in Safari (the square with an arrow going up).</li><li>Scroll down and tap <b>Add to Home Screen</b>, then tap <b>Add</b>.</li><li>Open <b>Shop book</b> from your home screen. Your shop will be there.</li></ol>
  <div class="note">If it asks for a code, type <b style="font-size:20px;letter-spacing:2px;white-space:nowrap">${esc(mvShow(c))}</b></div></div>
  <p class="low" id="err"></p><div class="btns"><button class="pri" data-a="close">OK</button></div>`);
  mvUp().then(()=>{const m=$('#hmsg');if(m)m.textContent='Your shop is ready to go. Now:';const s=$('#hsteps');if(s)s.hidden=false;homeBar()},
    ()=>{const m=$('#hmsg');if(m)m.innerHTML='<span class="low">No internet. Connect to the internet, then tap the bar again.</span>'});
}
function mvAskSheet(){
  sheet(`<h2>Bring your shop from Safari</h2><p>In Safari, open Shop book and tap the blue bar at the top. It shows a code. Type it here.</p>
  <label for="mvc">Code</label><input id="mvc" autocomplete="off" autocapitalize="characters" maxlength="14" style="font-size:22px;letter-spacing:3px;text-transform:uppercase"><div class="btns"><button data-a="mvPaste">Paste the code</button></div>
  <p class="low" id="err"></p><div class="btns"><button data-a="close">Back</button><button class="pri" data-a="mvGo">Bring my shop</button></div>`);
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')mvMovedCheck()});

/* ---------- new shop notice for Jerry ----------
   Once a day each real shop sends its name, phone and a few counts to Jerry's list.
   The shop is told first (setup, or pnCheck for older shops) and can switch it off in Shop settings.
   It is locked with Jerry's public key, so only Jerry's private link (new-shops.html) can read it. */
const NS_SID='shopbook-new-shops-list-01',NS_PUB={kty:'EC',crv:'P-256',x:'YK_7UoQg3YL2RFYJHs3Ydz3boAbLraqF1XbRkWAd9rU',y:'BkLPm1Lggp5smp16GsLYWtup7uZs0lZGyG8Idn7F-34'};
const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a)));
function nsSend(){
  if(S.nsOff||!S.pn||!realShop()||!fbCfg()||!window.crypto||!crypto.subtle)return;
  const day=new Date().toDateString();if(S.ns===day)return;
  const info={shop:S.shop,phone:S.phone||'',code:S.code,started:S.trialStart||0,seen:Date.now(),items:S.products.length,sales:S.sales.length,
    plan:plan(),paid:lic().paid,paidUntil:S.paidUntil||0,unlocks:S.unlocks||0,phones:shared()?devList().length||1:1,iphone:isIOS,icon:isApp()};
  (async()=>{
    const pub=await crypto.subtle.importKey('jwk',NS_PUB,{name:'ECDH',namedCurve:'P-256'},false,[]);
    const eph=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveKey']);
    const key=await crypto.subtle.deriveKey({name:'ECDH',public:pub},eph.privateKey,{name:'AES-GCM',length:256},false,['encrypt']);
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const c=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify(info)));
    const e=await crypto.subtle.exportKey('raw',eph.publicKey);
    await fbLoad();await SBSync.push(NS_SID,'ns',[{k:'ns',id:S.code,d:JSON.stringify({e:b64(e),iv:b64(iv),c:b64(c)})}]);
    S.ns=day;try{localStorage.setItem(K,JSON.stringify(S))}catch(x){}
  })().catch(()=>{});
}

const keptTxt=()=>shared()?'Your records are saved on this phone and online, so the phones in this shop can share them.':
  isIOS&&!isApp()&&S.mv&&S.mv.up&&!S.mv.done?'Your records are saved on this phone. A copy is kept online so it can move to your home screen.':'Your sales, stock and customer records are kept on this phone only.';
const pnTxt=()=>`${esc(SELLER.name)}, who runs Shop book, gets your shop name, phone number, shop code, plan, start date, last opened date and how many items and sales you have, once a day. This is to help you and look after your plan. Your customers' names and your sales amounts are not sent to ${esc(SELLER.name)}.`;
// Shops set up before this notice existed see it once, before anything more is sent.
function pnCheck(){
  if(!realShop()||S.pn||S.nsOff||!can('owner')||!$('#sheet').hidden)return;
  sheet(`<h2>Your shop's details</h2><p>${pnTxt()}</p><p><a href="privacy.html" target="_blank" rel="noopener">Privacy and terms</a></p><p class="mut">You can change this any time in Shop settings.</p><div class="btns"><button data-a="pnOff">Don't send</button><button class="pri" data-a="pnOk">OK</button></div>`);
}
/* ---------- deleting the online copy ----------
   The database lets phones overwrite records but not remove them, so each one is emptied. */
const inTime=p=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('slow')),25000))]);
function blankOnline(sid,dev){
  return inTime(fbLoad().then(()=>SBSync.pull(sid)).then(({recs})=>{const l=recs.filter(r=>r.d&&r.k!=='end').map(r=>({k:r.k,id:r.id,d:''}));return l.length?SBSync.push(sid,dev||'del',l):null}));
}
function nsClear(){delete S.ns;save();return inTime(fbLoad().then(()=>SBSync.push(NS_SID,'ns',[{k:'ns',id:S.code,d:''}]))).catch(e=>{S.ns='retry';save();throw e})}
async function cloudErase(){
  if(!fbCfg())return;
  if(navigator.onLine===false)throw new Error('offline');
  await fbLoad();
  if(shared()){
    const {sid,dev}=S.sync;clearTimeout(syncT);
    await inTime(SBSync.push(sid,dev,[{k:'end',id:'shop',d:JSON.stringify({t:Date.now()})}])); // tells the other phones to stop
    await blankOnline(sid,dev);await blankOnline(sid,dev); // twice, in case another phone was still sending
    SBSync.stop();S.sync=null;SH={};SPN={};saveSP();try{localStorage.removeItem('shopbook.h')}catch(e){}
  }
  S.cloudOff=true;
  for(const old of S.oldSids||[])await blankOnline(old);delete S.oldSids;
  if(S.mv&&S.mv.code){clearTimeout(mvT);await blankOnline(mvSid(S.mv.code));if(!S.mv.done)delete S.mv}
  await inTime(SBSync.push(NS_SID,'ns',[{k:'ns',id:S.code,d:''}]));
  S.nsOff=true;delete S.ns;S.pn=S.pn||Date.now();save();render();
}
function syncEnded(rec){
  if(!shared())return;
  let why='';try{why=JSON.parse(rec.d).why}catch(e){}
  if(why==='link')S.relink={code:S.code,tag:S.sync.tag};
  clearTimeout(syncT);SBSync.stop();S.sync=null;SH={};SPN={};saveSP();S.nsOff=true;S.pn=S.pn||Date.now();try{localStorage.removeItem('shopbook.h')}catch(e){}save();render();
  if(why==='link')return sheet(`<h2>The shop's link has changed</h2><p>Ask the owner for the new link, then open it on this phone and tap Join. The records on this phone are kept.</p><div class="btns"><button class="pri" data-a="close">OK</button></div>`);
  sheet(`<h2>Sharing has stopped</h2><p>The owner deleted this shop's online copy. This phone keeps the records it already has, but it no longer shares with the other phones.</p><div class="btns"><button class="pri" data-a="close">OK</button></div>`);
}

/* ---------- actions ---------- */
const A={
  home:()=>homeSheet(),
  mvAsk:()=>mvAskSheet(),
  mvGo:()=>mvTake(($('#mvc')||{}).value,false),
  mvPaste:()=>{try{navigator.clipboard.readText().then(t=>{const v=String(t||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(mvOkLen(v)){$('#mvc').value=v;mvTake(v,false)}else msg('No code found. Type it instead.')},()=>msg('Could not paste. Type the code instead.'))}catch(e){msg('Could not paste. Type the code instead.')}},
  tab:i=>{tab=i;q='';close();render();scrollTo(0,0)},
  close,
  add:i=>{if(!prod(i))return;cart[i]=(cart[i]||0)+1;render()},
  scanSell:()=>scanSheet('sell'),
  scanFind:()=>scanSheet('find'),
  scanType:i=>{const c=bcClean($('#sbc').value);if(!c)return msg('Type the number under the barcode.');$('#sbc').value='';msg('');scanGot(c,i)},
  scanLink:()=>scanLinkSheet(),
  scanNew:()=>{scnStop();bcPre=bcNew;editP()},
  scanLinkTo:i=>{const p=prod(i);if(!p||!bcNew)return;const was=!!p.bc;p.bc=bcNew;bcNew='';save();close();render();
    sheet(`<h2>Saved</h2><p>${esc(p.name)} now has this barcode${was?' (instead of its old one)':''}. Scan it any time to find it or sell it.</p><div class="btns"><button data-a="scanSell">Scan to sell</button><button class="pri" data-a="close">OK</button></div>`)},
  scanP:()=>{const box=$('#pcam');if(!box)return;if(scn){scnStop();box.innerHTML='';return}camInto(box,c=>{const i=$('#pbc');if(i)i.value=c;scnStop();box.innerHTML='<p class="mut" style="color:var(--grn)">Got it: '+esc(c)+'</p>'})},
  other:()=>sheet(`<h2>Other amount</h2><p class="mut">For something not in your item list, like a service or loose items.</p>
    <label for="on">What is it?</label><input id="on" placeholder="e.g. Haircut, loose tomatoes" autofocus>
    <label for="oa">Price (US$)</label><input id="oa" inputmode="decimal"><p class="mut" id="oz"></p><p class="low" id="err"></p>
    <div class="btns"><button data-a="close">Back</button><button class="pri" data-a="otherAdd">Add to sale</button></div>`),
  otherAdd:()=>{const a=r2(num($('#oa').value));if(a<=0)return msg('Type the price.');const id='x'+uid();X[id]={id,name:$('#on').value.trim()||'Other',price:a,cost:0,qty:0};cart[id]=1;close();render()},
  checkout:()=>{if(lic().st==='locked')return A.lic();checkout()},
  plus:i=>{cart[i]++;checkout()},
  minus:i=>{if(--cart[i]<=0)delete cart[i];render();Object.keys(cart).length?checkout():close()},
  pm:i=>{pay.m=i;pay.split=false;checkout()},
  split:()=>{pay.split=true;checkout()},
  pc:i=>{pay.cur=i;checkout()},
  done:finish,
  receipt,
  voidAsk:i=>sheet(`<h2>Cancel this sale?</h2><p>The items go back into stock and any credit from this sale is removed. Use this if you made a mistake or the customer returned everything.</p><div class="btns"><button data-a="receipt" data-i="${i}">Keep the sale</button><button class="bad" data-a="voidSale" data-i="${i}">Cancel sale</button></div>`),
  voidSale,
  copy:i=>{const s=S.sales.find(x=>x.id===i);try{navigator.clipboard.writeText(receiptText(s)).then(()=>{const b=document.querySelector('[data-a=copy]');if(b)b.textContent='Copied'},()=>{})}catch(e){}},
  editP,saveP,
  recv:i=>{const n=Math.round(num($('#rcv').value)),p=prod(i);if(n<=0)return;p.qty+=n;S.moves.push({t:Date.now(),id:i,d:n,why:'delivery',by:whoName()});save();render();editP(i);$('#cmsg').textContent=`Added ${n}. Now ${p.qty} in stock.`},
  count:i=>{const v=$('#cnt').value;if(v==='')return;const n=Math.round(num(v)),p=prod(i),d=n-p.qty;p.qty=n;S.moves.push({t:Date.now(),id:i,d,why:'count',name:p.name,c:p.cost});save();render();editP(i);$('#cmsg').innerHTML=d<0?`<span class="low">${-d} missing (worth ${usd(-d*p.cost)}).</span>`:d>0?`${d} more than expected.`:'Count matches. Nothing missing.'},
  lr:(i,b)=>{b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))},
  loss:i=>{const n=Math.round(num($('#lq').value)),p=prod(i);if(n<=0){$('#cmsg').textContent='Type how many.';return}
    const on=document.querySelector('[data-a=lr].on'),reason=RS[on?+on.dataset.i:0];
    p.qty-=n;S.moves.push({t:Date.now(),id:i,d:-n,why:'loss',reason,name:p.name,c:p.cost});save();render();editP(i);
    $('#cmsg').innerHTML=`<span class="low">Took out ${n} (${esc(reason.toLowerCase())}), worth ${usd(n*p.cost)}.</span>`},
  delP:i=>sheet(`<h2>Remove ${esc(prod(i).name)}?</h2><p>It will no longer show on the Sell screen. Past sales stay.</p><div class="btns"><button data-a="editP" data-i="${i}">Keep it</button><button class="bad" data-a="delP2" data-i="${i}">Remove</button></div>`),
  delP2:i=>{S.products=S.products.filter(p=>p.id!==i);delete cart[i];save();close();render()},
  check,sample:sampleMsg,
  handCheck:i=>{const [sid,k]=i.split(':');const s=S.sales.find(x=>x.id===sid);if(s&&s.pays[k]){s.pays[k].ok=true;save();render()}},
  addDebt,person,
  saveDebt:()=>{const name=$('#dn').value.trim(),a=r2(num($('#da').value));if(!name||a<=0)return msg('Please type a name and an amount.');
    const p=findPerson(name,$('#dp').value.trim());p.log.push({t:Date.now(),amt:a,note:$('#dw').value.trim()||'Owed'});save();close();render()},
  paid:i=>{const a=r2(num($('#pd').value));if(a<=0)return;const p=S.people.find(x=>x.id===i);p.log.push({t:Date.now(),amt:-a,note:'Paid'});save();render();person(i)},
  gave:i=>{const a=r2(num($('#pd').value));if(a<=0)return;const p=S.people.find(x=>x.id===i);p.log.push({t:Date.now(),amt:a,note:'Change given back'});save();render();person(i)},
  savePh:i=>{const p=S.people.find(x=>x.id===i);p.phone=$('#pph').value.trim();save();render();person(i)},
  period:i=>{period=+i;render()},
  addExp:()=>sheet(`<h2>Money spent</h2><p class="mut">Shop costs like transport, rent or electricity. Buying stock is not counted here.</p>
    <label>What for?</label><div class="pill">${EX.map((r,k)=>`<button data-a="lr" data-i="${k}" class="${k===0?'on':''}">${r}</button>`).join('')}</div>
    <label for="en">Note (optional)</label><input id="en" placeholder="e.g. kombi to town">
    <label>Paid in</label><div class="pill" id="ec"><button data-a="lr" data-i="USD" class="on">US$</button><button data-a="lr" data-i="ZiG">ZiG</button></div>
    <label for="ea">Amount</label><input id="ea" inputmode="decimal"><p class="low" id="err"></p>
    <div class="btns"><button data-a="close">Back</button><button class="pri" data-a="saveExp">Save</button></div>`),
  saveExp:()=>{const a=r2(num($('#ea').value));if(a<=0)return msg('Type the amount.');
    const on=document.querySelector('.pill:not(#ec) [data-a=lr].on'),cur=document.querySelector('#ec .on').dataset.i;
    const note=EX[on?+on.dataset.i:0]+($('#en').value.trim()?': '+$('#en').value.trim():'');
    S.exp.push({id:uid(),t:Date.now(),amt:r2(toUSD(a,cur)),cur,orig:a,note,cat:EX[on?+on.dataset.i:0],by:whoName()});save();close();render()},
  delExp:i=>{S.exp=S.exp.filter(e=>e.id!==i);save();render()},
  su1:()=>{const r=num($('#u3').value);if(r<=0)return msg('Please type today\'s rate, like 26.5');S.shop=$('#u1').value.trim()||'My shop';S.phone=$('#u2').value.trim();const no=!$('#uns').checked;if(no&&!S.nsOff&&S.ns)nsClear();S.nsOff=no;S.pn=Date.now();S.rate=r2(r);setRate(r);save();su.step=2;render();scrollTo(0,0)},
  su2:k=>{su.pack=k;su.items=PACKS[k][1].map(i=>[i[0],i[1],i[2],i[3]||0,'']);su.step=3;render();scrollTo(0,0)},
  suBack:()=>{su.step--;render();scrollTo(0,0)},
  suDel:k=>{su.items.splice(+k,1);render()},
  suAdd:()=>{const {out,bad}=parseBulk($('#bk').value);su.items.push(...out);render();if(bad.length)msg('Could not read: '+bad.join(' | ')+'. Use: name, price, how many')},
  suDemo:()=>{S.setup=true;S.trialStart=S.trialStart||Date.now();save();tab='sell';render()},
  suDone:()=>{const {out}=parseBulk(($('#bk')||{}).value||'');su.items.push(...out);const now=Date.now();
    S.products=su.items.map(([name,price,cost,svc,qty])=>({id:uid(),name,price:r2(num(price)),cost:r2(num(cost)),qty:svc?0:Math.round(num(qty)),low:svc?0:3,svc:!!svc}));
    S.moves=S.products.filter(p=>p.qty).map(p=>({t:now,id:p.id,d:p.qty,why:'start'}));
    Object.assign(S,{sales:[],sms:[],people:[],exp:[],sample:false,setup:true});S.trialStart=S.trialStart||now;cart={};X={};save();mvAuto();setTimeout(nsSend,1500);tab='sell';render();scrollTo(0,0);
    sheet(`<h2>You're ready</h2><p>${esc(S.shop)} is set up with ${S.products.length} item${S.products.length===1?'':'s'}.</p><p>Tap items to sell, then tap <b>Pay</b>. Check EcoCash and InnBucks messages on <b>Payments</b>, and see your money on <b>Today</b>.</p><p class="mut">Tip: send yourself a backup now and then from Today, then Shop settings.</p><div class="btns"><button class="pri" data-a="close">Start selling</button></div>`)},
  bulk:()=>sheet(`<h2>Add many items</h2>${bulkForm()}<div class="btns"><button data-a="close">Back</button><button class="pri" data-a="bulkSave">Add items</button></div>`),
  bulkSave:()=>{const {out,bad}=parseBulk($('#bk').value);if(!out.length)return msg('Nothing to add. Use: name, price, how many');const now=Date.now();
    for(const [name,price,cost,,qty] of out){const p={id:uid(),name,price,cost,qty,low:3};S.products.push(p);if(qty)S.moves.push({t:now,id:p.id,d:qty,why:'start'})}
    save();close();render();if(bad.length)sheet(`<h2>Added ${out.length}</h2><p>These lines could not be read:</p><pre>${esc(bad.join('\n'))}</pre><div class="btns"><button class="pri" data-a="close">OK</button></div>`)},
  resetup:()=>{su={step:1,pack:null,items:[]};tab='setup';close();render();scrollTo(0,0)},
  buy:i=>{newBuy(i);buySheet()},
  bcur:i=>{buy.cur=i;buySheet()},
  badd:()=>{buy.lines.push({pid:'',units:'',total:'',box:'',per:'',nn:'',np:''});buySheet();const s=$('#sheet .pn');if(s)s.scrollTop=s.scrollHeight},
  bdel:k=>{buy.lines.splice(+k,1);buySheet()},
  b5:()=>{const C=buyCalc();buy.tax=String(r2(C.goods*S.tax.wht/100*(buy.cur==='ZiG'?S.rate:1)));const e=$('#btx');if(e)e.value=buy.tax;buyTotals()},
  bsave:buySave,buyView,
  quote:()=>{const {t}=cartTotal(),ids=Object.keys(cart).filter(id=>prod(id));if(!ids.length)return;
    const to=(($('#who')||{}).value||'').trim(),ph=(($('#ph')||{}).value||'').trim();
    const x={id:uid(),t:Date.now(),no:'QUO-'+(S.sync&&S.sync.sid?S.sync.tag:'')+pad(++S.seq.q),to,ph,rate:S.rate,total:t,items:ids.map(id=>{const p=prod(id);return{id,name:p.name,q:cart[id],p:p.price}})};
    S.quotes.push(x);cart={};X={};save();render();qView(x.id)},
  qView,
  qSale:i=>{const x=S.quotes.find(q=>q.id===i);if(!x)return;cart={};X={};for(const it of x.items){if(S.products.find(p=>p.id===it.id))cart[it.id]=it.q;else{const id='x'+uid();X[id]={id,name:it.name,price:it.p,cost:0,qty:0};cart[id]=it.q}}
    x.done=true;save();tab='sell';close();render();checkout()},
  print:i=>printDoc(i),
  lic:i=>{const L=lic(),ph=SELLER.phone,until=new Date(L.end).toLocaleDateString([], {day:'numeric',month:'long',year:'numeric'});
    const pk=PLANS[i]?i:(S.wantPlan||S.plan||'S');S.wantPlan=pk;const P=PLANS[pk];
    const wa=`Hi ${SELLER.name}, I have paid for Shop book ${P.name} ($${P.price} a month). Shop: ${S.shop}. Payment code: ${payCode()}`;
    sheet(`<h2>${L.st==='ok'||L.st==='soon'?(L.paid?'Your plan':'Free trial'):'Time to pay'}</h2>
    <p>${L.paid?`You are on <b>${PLANS[S.plan||'S'].name}</b>. `:'The free trial has everything in Big, so you can try it all. '}${L.d>0?`${L.paid?'Paid':'Free'} until <b>${until}</b> (${L.d} day${L.d>1?'s':''} left).`:`Your time ended on <b>${until}</b>.`} ${L.st==='locked'?'You can still see all your records, but new sales are paused.':''}</p>
    <h3>Pick a plan</h3>
    ${Object.entries(PLANS).map(([k,x])=>`<button class="card plan ${k===pk?'on':''}" data-a="lic" data-i="${k}"><b>${x.name} · $${x.price} a month</b><span class="mut">${x.what}</span></button>`).join('')}
    <h3>How to pay</h3>
    <ol style="padding-left:20px;margin:0">
      <li>Send <b>$${P.price} a month</b> on EcoCash${ph?` to <b>${esc(ph)}</b> (${esc(SELLER.name)})`:` to ${esc(SELLER.name)}`}. Pay for 12 months and get 2 free ($${P.price*10}).</li>
      <li>Send ${esc(SELLER.name)} your payment code on WhatsApp${SELLER.wa?` (${esc(SELLER.wa)})`:''}, and say which plan:<div class="code">${payCode()}</div></li>
      <li>Type the unlock code you get back:</li></ol>
    <input id="uc" placeholder="e.g. 1-ABC234" autocapitalize="characters" style="text-transform:uppercase"><p class="low" id="err"></p>
    <div class="btns"><button class="pri" data-a="unlock">Unlock</button></div>
    ${SELLER.wa?`<div class="btns"><a class="wa" href="https://wa.me/${intl(SELLER.wa)}?text=${encodeURIComponent(wa)}" target="_blank" rel="noopener">Send payment code on WhatsApp</a></div>`:''}
    <div class="btns"><button data-a="close">Close</button></div>`)},
  unlock:()=>{const v=($('#uc').value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');const m=v[0],t=v.length===8?v[1]:'S';
    if(!MON[m]||!PLANS[t]||(v.length!==7&&v.length!==8)||unlockFor(payCode(),v.length===8?m+t:m).replace('-','')!==v)return msg('That code does not work. Check it and try again.');
    S.plan=t;
    const L=lic();S.paidUntil=Math.max(Date.now(),L.end)+MON[m]*30*DAY;S.unlocks++;try{localStorage.setItem('sb.u',String(S.unlocks))}catch(e){}save();render();
    sheet(`<p><span class="tag t-ok">Unlocked</span></p><h2>Thank you!</h2><p>${PLANS[S.plan].name} plan. Paid until <b>${new Date(S.paidUntil).toLocaleDateString([], {day:'numeric',month:'long',year:'numeric'})}</b>.</p><div class="btns"><button class="pri" data-a="close">Carry on</button></div>`)},
  rate:()=>{const L=S.rateLog.slice(-6).reverse();sheet(`<h2>Exchange rate</h2><p>How many ZiG for 1 US dollar? Prices in ZiG change straight away. Past sales keep the rate they were sold at.</p>
    <label for="rt">ZiG for 1 US$</label><input id="rt" inputmode="decimal" value="${S.rate}" autofocus><p class="mut" id="rtx">So $1.00 = ${zg(S.rate)}, $5.00 = ${zg(5*S.rate)}</p><p class="low" id="err"></p>
    <div class="btns"><button data-a="close">Back</button><button class="pri" data-a="saveRate">Save rate</button></div>
    <h3>Past rates</h3>${L.map(x=>`<div class="row"><div>${dt(x.t)}</div><div class="amt">${x.r} ZiG</div></div>`).join('')}`)},
  saveRate:()=>{const r=num($('#rt').value);if(r<=0)return msg('Please type a number, like 26.5');S.rate=r2(r);setRate(r);save();close();render()},
  settings:()=>sheet(`<h2>Shop settings</h2><label for="sn">Shop name (shows on receipts)</label><input id="sn" value="${esc(S.shop)}"><label for="sph">Shop phone (goes on receipts)</label><input id="sph" inputmode="tel" value="${esc(S.phone||'')}">
    <label for="sad">Address (optional, goes on receipts)</label><input id="sad" value="${esc(S.biz.addr)}" placeholder="e.g. Stand 123, Glen View 3">
    <div class="btns"><button data-a="close">Back</button><button class="pri" data-a="saveSet">Save</button></div>
    <h3>Tax, staff and rate</h3><div class="btns" style="margin-top:0"><button data-a="taxSet">Tax settings</button><button data-a="staff">Staff and PIN</button><button data-a="rate">Exchange rate</button></div>
    <h3>Phones in this shop</h3><p class="mut">${shared()?'This shop is shared between phones.':'Use Shop book on more than one phone (Medium and Big plans).'}</p><div class="btns" style="margin-top:0"><button data-a="share">${shared()?'See phones and add one':'Use more than one phone'}</button></div>
    <h3>Your plan</h3><div class="btns" style="margin-top:0"><button data-a="lic">See plan and pay</button></div>
    <h3>Backup</h3><p class="mut">${keptTxt()} Tap Copy backup, then paste it into a WhatsApp message to yourself. To bring it back, paste it below.</p>
    <div class="btns"><button data-a="backup">Copy backup</button><a class="wa" data-a="bk" href="https://wa.me/?text=${encodeURIComponent('Shop book backup '+new Date().toLocaleDateString()+'\n'+JSON.stringify(S))}" target="_blank" rel="noopener">Send backup on WhatsApp</a></div>
    <label for="rb">Restore from a backup</label><textarea id="rb" rows="3" placeholder="Paste a backup here"></textarea><p class="low" id="err"></p>
    <div class="btns"><button data-a="restore">Restore</button></div>
    <h3>Your privacy</h3><p class="mut">${pnTxt()} <a href="privacy.html" target="_blank" rel="noopener">Privacy and terms</a></p>
    <label class="chk"><input type="checkbox" id="nsk" ${S.nsOff?'':'checked'}> Send these shop details to ${esc(SELLER.name)}</label>
    <div class="btns" style="margin-top:0"><button class="bad" data-a="cloudDel">Delete my online copy</button></div>
    <h3>Set up again</h3><p class="mut">Go through the setup steps again, for example to set up a new shop on this phone.</p><div class="btns"><button data-a="resetup">Run setup again</button></div>
    <h3>Start fresh</h3><p class="mut">Removes the sample items and all sales, stock and people on this phone.</p><div class="btns"><button class="bad" data-a="wipe">Start fresh</button></div>`),
  saveSet:()=>{S.shop=$('#sn').value.trim()||'My shop';S.phone=$('#sph').value.trim();S.biz.addr=$('#sad').value.trim();save();close();render()},
  bk:()=>{S.lastBackup=Date.now();save()},
  backup:(i,b)=>{S.lastBackup=Date.now();save();try{navigator.clipboard.writeText(JSON.stringify(S)).then(()=>{b.textContent='Copied'},()=>{b.textContent='Could not copy'})}catch(e){}},
  restore:()=>{const t=$('#rb').value;const j=t.indexOf('{');let d=null;try{d=clean(JSON.parse(t.slice(j)))}catch(e){}
    if(!isObj(d)||!Array.isArray(d.products))return msg('That does not look like a backup. Paste the whole message.');const sy=S.sync,old=S;S=d;S.sync=sy;S.unlocks=Math.max(num(d.unlocks)||0,old.unlocks||0);S.trialStart=Math.min(num(d.trialStart)||Date.now(),old.trialStart||Date.now());if(old.code&&d.code!==old.code&&(old.unlocks||0)>0)S.code=old.code;fix();save();close();render()},
  wipe:()=>sheet(`<h2>Start fresh?</h2><p>Everything on this phone will be removed${shared()?', and removed from the other phones in this shop too':''}. This cannot be undone.</p><div class="btns"><button data-a="close">Cancel</button><button class="bad" data-a="wipe2">Yes, remove everything</button></div>`),
  cloudDel:()=>sheet(`<h2>Delete your online copy?</h2><p>This clears the shop details ${esc(SELLER.name)} has in the shop list and stops sending them.${shared()?' It also clears the online copy that your phones share. Sharing stops, and each phone keeps the records it already has.':''}</p><p>The records on this phone stay. This cannot be undone.</p><p class="low" id="err"></p><div class="btns"><button data-a="close">Cancel</button><button class="bad" data-a="cloudDel2">Yes, delete it</button></div>`),
  cloudDel2:()=>{const b=document.querySelector('[data-a=cloudDel2]');if(b){b.disabled=true;b.textContent='Deleting…'}
    cloudErase().then(()=>sheet(`<h2>Online copy deleted</h2><p>Your shop's details are cleared online. The records on this phone are still here, so back them up now and then.</p><div class="btns"><button class="pri" data-a="close">OK</button></div>`),
      ()=>{if(b){b.disabled=false;b.textContent='Yes, delete it'}msg('This did not finish. Connect to the internet and try again.')})},
  pnOk:()=>{S.pn=Date.now();save();close();nsSend()},
  pnOff:()=>{S.pn=Date.now();S.nsOff=true;save();if(S.ns)nsClear();close()},
  wipe2:()=>{const k=S;S={v:2,shop:k.shop,rate:k.rate,phone:k.phone,biz:k.biz,tax:k.tax,staff:k.staff,mgr:k.mgr,alias:k.alias,rateLog:k.rateLog,sync:k.sync,oldSids:k.oldSids,pn:k.pn,ns:k.ns,nsOff:k.nsOff,mv:k.mv,setup:true,sample:false,code:k.code,unlocks:k.unlocks,paidUntil:k.paidUntil,trialStart:k.trialStart,seq:k.seq,products:[],sales:[],moves:[],sms:[],people:[],exp:[],buys:[],quotes:[]};fix();cart={};X={};save();close();tab='stock';render()}
};
Object.assign(A,{
  mgrIn:()=>{const v=$('#mp').value||'';let r='';const w=pinWait();if(w)return msg(waitTxt(w));
    if(pinIs(v,S.mgr.pin))r='mgr';else if(bigPlan()){const st=S.staff.find(x=>pinIs(v,x.pin)&&PERMS[x.role]);if(st&&PERMS[st.role].includes(needP))r=st.role;else if(st)return msg(st.name+' is a '+RN[st.role].toLowerCase()+' and cannot do this.')}
    if(!r)return msg(pinBad());pinGood();role=r;try{sessionStorage.setItem('sb.role',r)}catch(e){}close();render();const f=after;after=null;if(f)f();setTimeout(pnCheck,300)},
  mgrOpen:()=>needMgr(()=>{tab='today';render()}),
  lock:()=>{role='';{const d=duty();if(d&&d.role&&d.role!=='cashier')S.onDuty='';save()}try{sessionStorage.removeItem('sb.role')}catch(e){}close();tab='sell';render();scrollTo(0,0)},
  staff:staffSheet,stEdit,stPay,
  stSave:id=>{const name=$('#wn').value.trim();if(!name)return msg('Type the worker\'s name.');const pin=$('#wpin').value.trim(),was=S.staff.find(x=>x.id===id),rm=$('#wrm')&&$('#wrm').checked;
    if(pin&&!/^\d{4,8}$/.test(pin))return msg('A PIN is 4 to 8 numbers.');
    if(pin&&pinIs(pin,S.mgr.pin))return msg('Use a different PIN from the manager PIN.');
    const rr=document.querySelector('input[name=wr]:checked'),wr=rr?rr.value:'cashier';
    if(bigPlan()&&wr!=='cashier'&&(rm||!(pin||(was&&was.pin))))return msg('A '+RN[wr].toLowerCase()+' needs a PIN of 4 to 8 numbers.');
    if(pin&&S.staff.some(x=>pinIs(pin,x.pin)&&x.id!==id))return msg('Someone else already uses that PIN.');
    const d={name,phone:$('#wp').value.trim(),pay:r2(num($('#wa').value)),per:$('#wf').value,pin:pin?pinHash(pin):rm?'':(was&&was.pin)||'',role:bigPlan()?wr:'cashier'};
    if(id)Object.assign(S.staff.find(x=>x.id===id),d);else S.staff.push({id:uid(),...d});save();render();staffSheet()},
  stDel:id=>{S.staff=S.staff.filter(x=>x.id!==id);if(S.onDuty===id)S.onDuty='';save();render();staffSheet()},
  stPaid:id=>{const st=S.staff.find(x=>x.id===id),a=r2(num($('#ea').value));if(a<=0)return msg('Type the amount.');const cur=document.querySelector('#ec .on').dataset.i,n=$('#en').value.trim();
    S.exp.push({id:uid(),t:Date.now(),amt:r2(toUSD(a,cur)),cur,orig:a,cat:'Wages',staff:id,note:'Wages: '+st.name+(n?' ('+n+')':'')});save();render();staffSheet()},
  pinSet:()=>sheet(`<h2>Manager PIN</h2><p class="mut">Pick 4 or more numbers that workers don't know. Don't forget it: you need it to see profit and change settings.</p>
    <label for="p1">New PIN</label><input id="p1" type="password" inputmode="numeric" autocomplete="off" autofocus><label for="p2">Type it again</label><input id="p2" type="password" inputmode="numeric" autocomplete="off"><p class="low" id="err"></p>
    <div class="btns"><button data-a="staff">Back</button><button class="pri" data-a="pinSave">Save PIN</button></div>`),
  pinSave:()=>{const a=$('#p1').value.trim(),b=$('#p2').value.trim();if(!/^\d{4,8}$/.test(a))return msg('Use 4 to 8 numbers.');if(a!==b)return msg('The two PINs are different. Try again.');
    if(S.staff.some(x=>pinIs(a,x.pin)))return msg('A worker already uses that PIN. Pick another.');
    S.mgr.pin=pinHash(a);role='mgr';try{sessionStorage.setItem('sb.role','mgr')}catch(e){}save();render();
    sheet(`<p><span class="tag t-ok">PIN saved</span></p><h2>Manager PIN is on</h2><p>When you give the phone to a worker, tap <b>Lock</b> at the top. Workers can sell and look after stock, but can't see profit or change prices. Tap <b>Manager</b> and type your PIN to see everything again.</p><div class="btns"><button class="pri" data-a="close">OK</button></div>`)},
  pinOff:()=>{S.mgr.pin='';save();render();staffSheet()},
  duty:dutySheet,
  dutyPick:id=>{const st=S.staff.find(x=>x.id===id);if(!st)return;
    if(st.pin){$('#dpin').innerHTML=`<label for="dp">${esc(st.name)}'s PIN</label><input id="dp" type="password" inputmode="numeric" autocomplete="off"><p class="low" id="err"></p><div class="btns"><button class="pri" data-a="dutyOk" data-i="${id}">OK</button></div>`;$('#dp').focus();return}
    S.onDuty=id;save();close();render()},
  dutyOk:id=>{const st=S.staff.find(x=>x.id===id);const w=pinWait();if(w)return msg(waitTxt(w));if(!pinIs($('#dp').value||'',st.pin))return msg(pinBad());pinGood();S.onDuty=id;save();close();render()},
  taxSet:taxSheet,
  taxSave:()=>{const v=num($('#tv').value),w=num($('#tw').value),i=num($('#ti').value),f=num($('#tf').value);
    if([v,w,i].some(x=>x<0||x>100))return msg('Percentages must be between 0 and 100.');if(f<0)return msg('The fixed amount cannot be below 0.');
    Object.assign(S.tax,{vat:r2(v),wht:r2(w),inc:r2(i),fix:r2(f)});Object.assign(S.biz,{vat:$('#svat').checked,bp:$('#sbp').value.trim(),vatNo:$('#svn').value.trim()});save();close();render()},
  books:()=>{bm=0;tab='books';close();render();scrollTo(0,0)},
  scanBuy:()=>readSheet('buy'),
  order:()=>readSheet('order'),
  rGo:()=>{const t=$('#rtxt').value;rd.text=t;const L=readList(t,rd.mode);if(!L.length)return msg('No items found. Put one item on each line, like: 10 sugar');rd.sup=readList.sup;
    rd.lines=L.map(l=>{const m=matchItem(l.name,rd.mode);return{...l,pid:m.pid,auto:m.pid,top:m.top,unsure:m.unsure}}).filter(l=>rd.mode!=='order'||l.n||l.top.length);
    if(!rd.lines.length)return msg('None of these look like your items. Check the list, or add the items in Stock first.');rReview()},
  rPick:i=>{const [k,id]=i.split(':');rd.lines[+k].pid=id;rReview()},
  rBack:()=>readSheet(rd.mode),
  rUse,
});
Object.assign(A,{
  share:shareSheet,
  shareOn:()=>{const sid=Array.from(crypto.getRandomValues(new Uint8Array(15)),b=>AL[b%AL.length]).join('')+uid().slice(0,5);
    evenUp();S.sync={sid,dev:uid()+uid(),tag:'A',name:'Phone A',t:Date.now(),since:0};SH={};save();
    const bt=document.querySelector('[data-a=shareOn]');if(bt){bt.disabled=true;bt.textContent='Getting ready…'}
    fbLoad().then(()=>Promise.race([syncOut(),new Promise((_,no)=>setTimeout(()=>no(new Error('slow')),25000))])).then(()=>{syncStart();shareSheet()}).catch(()=>{S.sync=null;SH={};save();if(bt){bt.disabled=false;bt.textContent='Start sharing'}msg('Could not connect. Check the internet and try again.')})},
  linkAsk:()=>sheet(`<h2>Change the link?</h2><p>The old link stops working, and <b>every other phone stops sharing</b>. Then you send the new link to the phones you want to keep.</p><p class="mut">Nothing is deleted from your shop. If you can, first check that your workers' phones have internet, so their latest sales are in. Anything already seen or copied by someone else cannot be taken back.</p><p class="low" id="err"></p><div class="btns"><button data-a="share">Back</button><button class="pri" data-a="linkGo">Change the link</button></div>`),
  linkGo:()=>{const b=document.querySelector('[data-a=linkGo]');if(b){b.disabled=true;b.textContent='Changing…'}
    changeLink().then(()=>{shareSheet();$('#sheet .pn').insertAdjacentHTML('afterbegin','<p><span class="tag t-ok">Link changed</span> Now send the new link to your workers.</p>')},
      ()=>{if(b){b.disabled=false;b.textContent='Change the link'}msg('The link was not changed. Check the internet and try again.')})},
  copyLink:(i,b)=>{try{navigator.clipboard.writeText(shopLink()).then(()=>{if(b)b.textContent='Copied'},()=>{})}catch(e){}},
  joinGo:()=>{const sid=joinSid;$('#jb').innerHTML='<button disabled>Joining…</button>';
    SBSync.pull(sid).then(({recs,max})=>{
      if(recs.some(r=>r.k==='end'))throw new Error('ended');
      recs=recs.filter(r=>r.d);
      const dv=recs.filter(r=>r.k==='dv'),c=recs.find(r=>r.k==='cfg');let cfg={};try{cfg=JSON.parse(c.d)}catch(e){}
      const paid=(cfg.paidUntil||0)>=Math.max((cfg.trialStart||0)+TRIAL*DAY,cfg.paidUntil||0)&&cfg.unlocks>0,pl=paid?(cfg.plan||'S'):'B';
      if(dv.length>=LIMIT[pl]){$('#jmsg').innerHTML=`<span class="low">This shop already has ${dv.length} phone${dv.length>1?'s':''}, the most its ${PLANS[pl].name} plan allows. The owner can move up to a bigger plan.</span>`;$('#jb').innerHTML='<button data-a="close">OK</button>';return}
      const tags=new Set(dv.map(r=>{try{return JSON.parse(r.d).tag}catch(e){return ''}}));let tag='A';for(const ch of AL)if(!tags.has(ch)){tag=ch;break}
      const back=S.relink&&cfg.code===S.relink.code?{recs:localRecs(),seq:S.seq,tag:S.relink.tag}:null;
      if(back&&back.tag&&!tags.has(back.tag))tag=back.tag;
      S={v:2,products:[],sales:[],moves:[],sms:[],people:[],exp:[],buys:[],quotes:[],staff:[],setup:true,sample:false,seq:{r:0,i:0,q:0}};
      S.sync={sid,dev:uid()+uid(),tag,name:'Phone '+tag,t:Date.now(),since:max};SH={};
      mergeIn(recs.filter(r=>r.k!=='g'));fix();S.sync.since=max;
      if(back){
        const there=new Set(recs.map(r=>r.k==='g'?r.id:r.k+'_'+r.id));
        const extra=back.recs.filter(r=>!there.has(r.k+'_'+r.id));
        if(extra.length){mergeIn(extra);for(const r of extra)delete SH[r.k+'_'+r.id]}
        S.seq=back.seq||S.seq;
      }
      save();role='';try{sessionStorage.removeItem('sb.role')}catch(e){}
      syncOut();syncStart();tab='sell';close();render();
      sheet(`<p><span class="tag t-ok">Joined</span></p><h2>${esc(S.shop)}</h2><p>This phone is now <b>${esc(S.sync.name)}</b> in ${esc(S.shop)}. Sales made here show on the other phones, and theirs show here.</p><div class="btns"><button class="pri" data-a="close">Start</button></div>`);
    }).catch(e=>{$('#jmsg').textContent=e&&e.message==='ended'?'This link no longer works. Ask the owner for the new one.':'Could not join. Check the internet and try again.';$('#jb').innerHTML='<button data-a="close">OK</button>'})},
});
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const n=b.dataset.a,f=A[n];if(!f)return;if(b.tagName!=='A')e.preventDefault();
  const rq=REQ[n];if(rq&&!can(rq)&&!(n==='period'&&b.dataset.i==='1'))return needMgr(()=>f(b.dataset.i||'',null),rq);f(b.dataset.i||'',b)});
document.addEventListener('change',e=>{if(e.target.id==='nsk'){S.nsOff=!e.target.checked;S.pn=S.pn||Date.now();save();if(S.nsOff)nsClear().catch(()=>{});else nsSend()}
  if(e.target.id==='keep')$('#keepWho').hidden=!e.target.checked;
  if(e.target.matches('select.bl')){buy.lines[+e.target.dataset.k].pid=e.target.value;buySheet()}
  if(e.target.matches('select.rl')){rd.lines[+e.target.dataset.k].pid=e.target.value;rReview()}
  if(e.target.id==='bmSel'){bm=+e.target.value;render()}
  if(e.target.id==='rimg'&&e.target.files[0])readPhoto(e.target.files[0]);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#sheet').hidden)close();if((e.key==='Enter'||e.key===' ')&&e.target.matches('.row[data-a]')){e.preventDefault();e.target.click()}});
document.addEventListener('input',e=>{const id=e.target.id;
  if(id==='q'&&/^\d{6,}$/.test(e.target.value.trim())&&byBC(e.target.value)){const p=byBC(e.target.value);cart[p.id]=(cart[p.id]||0)+1;q='';beep();render();const n=$('#q');if(n)n.focus();return}
  if(id==='lq'){const t=e.target.value.toLowerCase();document.querySelectorAll('#ll .row').forEach(r=>r.hidden=!!t&&!r.dataset.n.includes(t))}
  if(id==='q'){q=e.target.value;const pos=e.target.selectionStart;render();const n=$('#q');n.focus();try{n.setSelectionRange(pos,pos)}catch(_){}}
  if(id==='given')showChange();
  if(e.target.classList.contains('bl')){const l=buy.lines[+e.target.dataset.k],f=e.target.dataset.f;l[f]=e.target.value;
    if((f==='box'||f==='per')&&num(l.box)>0&&num(l.per)>0){l.units=String(Math.round(num(l.box)*num(l.per)));const u=$('#bu'+e.target.dataset.k);if(u)u.value=l.units}
    buyTotals()}
  if(e.target.classList.contains('bf')){buy[e.target.dataset.f]=e.target.value;buyTotals()}
  if(id==='pp'||id==='pc'){const pm=$('#pm');if(pm)pm.innerHTML=num($('#pp').value)?profitTxt({price:num($('#pp').value),cost:num($('#pc').value)}):''}
  if(e.target.classList.contains('su'))su.items[+e.target.dataset.k][+e.target.dataset.f]=e.target.value;
  if(e.target.classList.contains('sp'))showLeft();
  if(e.target.classList.contains('rl')&&e.target.tagName==='INPUT')rd.lines[+e.target.dataset.k][e.target.dataset.f]=e.target.value;
  if(id==='rt'&&$('#rtx')){const r=num(e.target.value);$('#rtx').textContent=r>0?`So $1.00 = ${zg(r)}, $5.00 = ${zg(5*r)}`:''}
  if(id==='oa'){const a=num(e.target.value);$('#oz').textContent=a?zig(a):''}});
render();joinCheck();mvCheck();syncStart();setTimeout(()=>{emptyOld();pnCheck();if(S.nsOff&&S.ns&&realShop())nsClear().catch(()=>{});else nsSend()},4000);
window.addEventListener('hashchange',joinCheck);
try{if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')&&!/claude/.test(location.hostname))navigator.serviceWorker.register('sw.js');if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
}
