// Jerry's private list of shops. The private key is in the link after #k= and never leaves this phone.
(()=>{
const FB_CFG={apiKey:'AIzaSyDRNEk_zRe_0xckGN6zW1SYKC0P3FEP8M0',authDomain:'shop-book-dcad3.firebaseapp.com',projectId:'shop-book-dcad3',storageBucket:'shop-book-dcad3.firebasestorage.app',messagingSenderId:'34070670818',appId:'1:34070670818:web:8b80624d6261610f159dbb'};
const NS_SID='shopbook-new-shops-list-01',PUB={x:'YK_7UoQg3YL2RFYJHs3Ydz3boAbLraqF1XbRkWAd9rU',y:'BkLPm1Lggp5smp16GsLYWtup7uZs0lZGyG8Idn7F-34'};
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Anyone can send a record to this list, so nothing in it is trusted: text is escaped, counts are made numbers.
const num=v=>Number(v)||0;
const ub=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const day=t=>t?new Date(t).toLocaleDateString([], {day:'numeric',month:'short',year:'numeric'}):'?';
const ago=t=>{const d=Math.floor((Date.now()-t)/864e5);return d<=0?'today':d===1?'yesterday':d+' days ago'};
const PL={S:'Small',M:'Medium',B:'Big'};
let key=null;
function getKey(){
  let d=(location.hash.match(/k=([A-Za-z0-9_-]{40,})/)||[])[1];
  if(d){try{localStorage.setItem('ns.k',d)}catch(e){}history.replaceState(null,'',location.pathname)}
  else try{d=localStorage.getItem('ns.k')}catch(e){}
  if(!d)return Promise.resolve(null);
  return crypto.subtle.importKey('jwk',{kty:'EC',crv:'P-256',x:PUB.x,y:PUB.y,d},{name:'ECDH',namedCurve:'P-256'},false,['deriveKey']);
}
async function open1(r){
  const o=JSON.parse(r.d);
  const e=await crypto.subtle.importKey('raw',ub(o.e),{name:'ECDH',namedCurve:'P-256'},false,[]);
  const k=await crypto.subtle.deriveKey({name:'ECDH',public:e},key,{name:'AES-GCM',length:256},false,['decrypt']);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub(o.iv)},k,ub(o.c))));
}
function wa(p){let n=String(p||'').replace(/[^0-9+]/g,'');if(!n)return'';if(n.startsWith('+'))n=n.slice(1);else if(n.startsWith('0'))n='263'+n.slice(1);return 'https://wa.me/'+n}
async function load(){
  $('#sum').textContent='Loading…';
  if(!key)key=await getKey().catch(()=>null);
  if(!key){$('#sum').textContent='This page needs your private link. Open the link Claude gave you.';return}
  SBSync.init(FB_CFG);
  const {recs}=await SBSync.pull(NS_SID);
  const out=[];for(const r of recs){if(r.k!=='ns')continue;try{out.push(await open1(r))}catch(e){}}
  out.sort((a,b)=>(b.started||0)-(a.started||0));
  const wk=out.filter(x=>Date.now()-(x.started||0)<7*864e5).length,paid=out.filter(x=>x.paid).length;
  $('#sum').textContent=out.length+' shop'+(out.length===1?'':'s')+' · '+wk+' new this week · '+paid+' paying';
  $('#list').innerHTML=out.map(x=>{const w=wa(x.phone);return '<div class="card"><b>'+esc(x.shop)+'</b>'+
    (Date.now()-(x.started||0)<7*864e5?'<span class="tag">New</span>':'')+(x.paid?'<span class="tag paid">Paying</span>':'')+
    '<div>'+(x.phone?esc(x.phone)+(w?' · <a href="'+w+'" target="_blank" rel="noopener">WhatsApp</a> · <a href="tel:'+esc(x.phone)+'">Call</a>':''):'<span class="mut">No phone given</span>')+'</div>'+
    '<div class="mut">Started '+day(x.started)+' · last opened '+ago(x.seen)+'</div>'+
    '<div class="mut">'+num(x.items)+' items · '+num(x.sales)+' sales · '+(x.paid?esc(PL[x.plan]||x.plan)+' plan, paid to '+day(x.paidUntil):'free trial')+' · '+(x.iphone?'iPhone':'Android')+(num(x.phones)>1?' · '+num(x.phones)+' phones':'')+'</div>'+
    '<div class="mut">Shop code '+esc(x.code)+'</div></div>'}).join('')||'<p class="mut">No shops yet.</p>';
}
$('#again').addEventListener('click',()=>load().catch(()=>{$('#sum').textContent='No internet. Try again.'}));
load().catch(()=>{$('#sum').textContent='No internet. Try again.'});
})();
