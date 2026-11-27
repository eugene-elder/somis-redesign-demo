// Somis Nut House V1 demo: shared helpers. Static demo, browser storage only. No real payments, no real email.
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const money=n=>'$'+(+n).toFixed(2);
const P=window.PRODUCTS||[];
const bySlug=s=>P.find(p=>p.slug==s);
const OLD_SITE='../switchover/old-site-mock.html'; // in production: https://somisnuthouse.com/
const TOPS=['Nuts','Candy','Dried Fruit','Seeds','Snacks','Gifts'];
// ---- seasonal: chocolate is hidden from Jun 1 through Oct 31 and comes back Nov 1 (dates editable on seasonal.html) ----
function seasonRule(){return JSON.parse(localStorage.getItem('sv1season')||'{"off":"06-01","on":"11-01","enabled":true}')}
function demoDate(){return localStorage.getItem('sv1date')||new Date().toISOString().slice(0,10)}
function chocolateHidden(d){const r=seasonRule();if(!r.enabled)return false;const md=(d||demoDate()).slice(5);return r.off<r.on?(md>=r.off&&md<r.on):(md>=r.off||md<r.on)}
function visible(p){return !(p.seasonal&&chocolateHidden())}
// ---- sizes and weights ----
function lbOf(size){if(size=="Each")return 1;if(size=='8 oz')return .5;if(size=='16 oz')return 1;if(size=='32 oz')return 2;if(size=='3/4 lb')return .75;let m=size.match(/([\d.]+)\s*(lb|oz)/);return m?(m[2]=='oz'?m[1]/16:+m[1]):1}
const SIZE_ORDER=['8 oz','3/4 lb','16 oz','32 oz'];
function sizeSort(a,b){return lbOf(a)-lbOf(b)}
function minPrice(p){return Math.min(...p.options.map(o=>o.price))}
// ---- cart (separate from the old site's cart) ----
function cart(){return JSON.parse(localStorage.getItem('sv1cart')||'[]')}
function saveCart(c){localStorage.setItem('sv1cart',JSON.stringify(c));drawCount()}
function qtyOf(slug,c){return (c||cart()).filter(l=>l.slug==slug).reduce((a,l)=>a+l.qty,0)}
function addToCart(slug,style,size,qty){const p=bySlug(slug),c=cart();
 if(p.limit){const room=p.limit-qtyOf(slug,c);if(room<=0){toast(`Limit ${p.limit} per order for ${p.name}`);return false}if(qty>room){qty=room;toast(`Only ${p.limit} per order. Added ${qty}.`)}}
 const o=p.options.find(o=>(o.style||'')==(style||'')&&o.size==size);if(!o){toast('That option is not available');return false}
 const e=c.find(l=>l.slug==slug&&(l.style||'')==(style||'')&&l.size==size);e?e.qty+=qty:c.push({slug,style:style||'',size,price:o.price,qty});saveCart(c);return true}
// ---- boxes: each gift basket/box ships in its own box; smaller items share boxes up to BOX_LB (placeholder) ----
const BOX_LB=10;
function boxes(c){let own=0,lb=0;(c||cart()).forEach(l=>{const p=bySlug(l.slug);if(p.gift)own+=l.qty;else lb+=lbOf(l.size)*l.qty});return {own,shared:Math.ceil(lb/BOX_LB),lb}}
// ---- sample returning buyer and their last order (placeholder data) ----
const LAST_ORDER={no:'1047',date:'2026-04-12',who:'Sample returning buyer',lines:[
 {slug:'almonds',style:'Smoked',size:'16 oz',qty:1,paid:10.99},
 {slug:'pistachios',style:'Salted',size:'16 oz',qty:2,paid:17.49},
 {slug:'deluxe-mixed-nuts',style:'Unsalted',size:'16 oz',qty:1,paid:12.45},
 {slug:'dark-chocolate-pecan-turtles',style:'',size:'',qty:1,paid:12.99}]};
function nowPrice(l){const p=bySlug(l.slug);if(!p)return null;const o=p.options.find(o=>(o.style||'')==(l.style||'')&&(!l.size||o.size==l.size))||p.options[0];l.size=l.size||o.size;return o.price}
function chg(paid,now){const d=now-paid;if(Math.abs(d)<.005)return '<span class="chg eq">= same price</span>';
 return d>0?`<span class="chg up" title="Was ${money(paid)}">▲ ${money(d)} since last order</span>`:`<span class="chg dn" title="Was ${money(paid)}">▼ ${money(-d)} since last order</span>`}
// ---- layout ----
function chrome(active){
 const top=document.createElement('div');top.className='topbar';
 top.innerHTML=`<span class="demo">DEMO · new.somisnuthouse.com</span><span><a href="${OLD_SITE}" id="oldsite-top">Prefer the old site?</a> Carts are separate, so finish checkout on the site you started on.</span>`;
 const h=document.createElement('header');h.className='site';
 h.innerHTML=`<div class="in"><a class="brand" href="index.html"><span class="mk">🐿️</span><b>SOMIS<i>NUT HOUSE</i></b></a><nav class="main">
 ${[['index.html','Home','home'],['shop.html','Shop','shop'],['shop.html?c=Gifts','Gifts','gifts'],['cart.html','Cart <b id="ccount">0</b>','cart']].map(([u,t,k])=>`<a href="${u}" class="${k==active?'on':''} ${k=='cart'?'cartlink':''}">${t}</a>`).join('')}</nav></div>`;
 document.body.prepend(h);document.body.prepend(top);
 const f=document.createElement('footer');f.className='site';
 f.innerHTML=`<div class="in">
 <div><h4>Somis Nut House</h4>4475 E Los Angeles Ave, Somis, CA 93066<br>805-386-1211</div>
 <div><h4>Old site</h4><a href="${OLD_SITE}" id="oldsite-foot">Prefer the old site?</a><br><small>The old and new sites have separate carts. Finish checkout on the site you started on.</small></div>
 <div class="seals"><h4>Trust &amp; safety</h4><span class="ph" style="align-self:flex-start">Proposed, to confirm with Rebecca</span>
  <div class="seal"><b>TrustedSite</b> seal (free plan) <span class="ph">placeholder</span></div>
  <div class="seal"><b>Norton Safe Web</b>: site rated safe</div>
  <div class="seal"><b>McAfee</b>: review requested <span class="ph">placeholder</span></div></div>
 <div><h4>About this demo</h4><a href="guide.html">V1 demo guide</a> · <a href="site-check.html">Daily site check (sample)</a> · <a href="seasonal.html">Seasonal schedule</a><br><small>Demo only. No real orders, payments, or emails. Products and prices were copied from the current site on Nov 25, 2026.</small></div></div>`;
 document.body.append(f);
 const t=document.createElement('div');t.className='toast';t.id='toast';document.body.append(t);drawCount()}
function drawCount(){const e=$('#ccount');if(e)e.textContent=cart().reduce((a,l)=>a+l.qty,0)}
function toast(s){const e=$('#toast');if(!e)return;e.textContent=s;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2200)}
function card(p){const lim=p.limit?`<span class="tag lim">Limit ${p.limit}/order</span>`:'';const oos=p.options.every(o=>!o.instock)?'<span class="tag oos">Out of stock</span>':'';
 const st=[...new Set(p.options.map(o=>o.style).filter(Boolean))],sz=[...new Set(p.options.map(o=>o.size))];
 return `<a class="card" href="product.html?p=${p.slug}"><div class="im" style="background-image:url(${p.img||''})">${oos||lim}</div><div class="bd"><h3>${p.name}</h3>
 <div class="opts">${st.length>1?st.length+' styles · ':st.length?st[0]+' · ':''}${sz.length>1?sz.length+' sizes':sz[0]}</div><div class="pr">${p.options.length>1?'from ':''}${money(minPrice(p))}</div></div></a>`}
