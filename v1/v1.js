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
function priced(p){return p.options.filter(o=>o.price!=null)}
function minPrice(p){const x=priced(p);return x.length?Math.min(...x.map(o=>o.price)):null}
const priceTxt=n=>n==null?'<span class="ph">price to confirm</span>':money(n);
const APPROVED='<span class="ok-tag">Approved by Rebecca, Nov 27</span>';
// ---- cart (separate from the old site's cart) ----
function cart(){return JSON.parse(localStorage.getItem('sv1cart')||'[]')}
function saveCart(c){localStorage.setItem('sv1cart',JSON.stringify(c));drawCount()}
function qtyOf(slug,c){return (c||cart()).filter(l=>l.slug==slug).reduce((a,l)=>a+l.qty,0)}
function basketIn(c){const l=(c||cart()).find(l=>{const x=bySlug(l.slug);return x&&x.kind=='basket'});return l?bySlug(l.slug):null}
function addToCart(slug,style,size,qty){const p=bySlug(slug),c=cart();
 if(p.kind=='basket'){const b=basketIn(c);if(b&&b.slug!=slug){toast(`One gift basket per order. ${b.name} is already in your cart. Other items are fine.`);return false}}
 if(p.limit){const room=p.limit-qtyOf(slug,c);if(room<=0){toast(`Limit ${p.limit} per order for ${p.name}`);return false}if(qty>room){qty=room;toast(`Only ${p.limit} per order. Added ${qty}.`)}}
 const o=p.options.find(o=>(o.style||'')==(style||'')&&o.size==size);if(!o){toast('That option is not available');return false}
 if(o.price==null){toast('Price to confirm: this option can\'t be ordered in the demo yet');return false}
 const e=c.find(l=>l.slug==slug&&(l.style||'')==(style||'')&&l.size==size);e?e.qty+=qty:c.push({slug,style:style||'',size,price:o.price,qty});saveCart(c);return true}
// ---- boxes (Rebecca, Nov 27): a gift basket ships in its own box; everything else packs together with no weight limit.
// Almost every order is under 25 lb; rare big orders may go in 2 boxes, which the shipping software handles.
function boxes(c){let own=0,lb=0,n=0;(c||cart()).forEach(l=>{const p=bySlug(l.slug);if(p.kind=='basket')own+=l.qty;else{lb+=lbOf(l.size)*l.qty;n++}});return {own,shared:n?1:0,lb,big:lb>25}}
// ---- shipping zones (Rebecca, Nov 27). Rates are EXAMPLES ONLY: the real rate comes from the shipping software by weight and ZIP.
const ZONES={west:{name:'West (CA, NV, OR, AZ)',ex:10},other:{name:'All other states',ex:15},akhi:{name:'Alaska & Hawaii',ex:25}};
const STATES='AL,AK,AZ,AR,CA,CO,CT,DE,DC,FL,GA,HI,ID,IL,IN,IA,KS,KY,LA,ME,MD,MA,MI,MN,MS,MO,MT,NE,NV,NH,NJ,NM,NY,NC,ND,OH,OK,OR,PA,RI,SC,SD,TN,TX,UT,VT,VA,WA,WV,WI,WY'.split(',');
const TERR={PR:'Puerto Rico',GU:'Guam',VI:'US Virgin Islands',AS:'American Samoa',MP:'Northern Mariana Islands'};
const MILITARY=['AA','AE','AP'];
function zoneOf(st){if(['CA','NV','OR','AZ'].includes(st))return 'west';if(st=='AK'||st=='HI')return 'akhi';return 'other'}
function shipCost(c,st,pickup){if(pickup||!(c||cart()).length)return 0;const b=boxes(c);return ZONES[zoneOf(st)].ex*(b.own+b.shared)}
function addrProblem(a){const s=(a.street+' '+a.city).toUpperCase();
 if(a.country!='US')return 'Sorry, we only ship to US addresses. We can\'t ship internationally.';
 if(MILITARY.includes(a.state)||/\b(APO|FPO|DPO)\b/.test(s))return 'Sorry, we can\'t ship to military addresses (APO, FPO, DPO or AA, AE, AP).';
 if(!/^\d{5}(-\d{4})?$/.test(a.zip||''))return 'Please enter a 5-digit US ZIP code.';
 if(!STATES.includes(a.state)&&!TERR[a.state])return 'Please choose a US state or territory.';return ''}
function stateOptions(sel,withMil){return STATES.map(s=>`<option ${s==sel?'selected':''}>${s}</option>`).join('')+Object.entries(TERR).map(([k,v])=>`<option value="${k}" ${k==sel?'selected':''}>${k} (${v})</option>`).join('')+(withMil?MILITARY.map(m=>`<option ${m==sel?'selected':''}>${m}</option>`).join(''):'')}
// ---- sample returning buyer and their last order (placeholder data) ----
function reorderAll(){let n=0;LAST_ORDER.lines.forEach(l=>{const p=bySlug(l.slug);if(p&&visible(p)&&addToCart(l.slug,l.style,l.size,l.qty))n++});toast(n+' items from your last order added');return n}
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
 <div><h4>Somis Nut House</h4>4475 E Los Angeles Ave, Somis, CA 93066<br>805-386-1211<br><b>Store hours (Somis shop):</b> 9:00 AM to 5:00 PM every day. Closed Thanksgiving, Christmas, New Year's Day, July 4th and Easter.</div>
 <div><h4>Old site</h4><a href="${OLD_SITE}" id="oldsite-foot">Prefer the old site?</a><br><small>The old and new sites have separate carts. Finish checkout on the site you started on.</small></div>
 <div class="seals"><h4>Trust &amp; safety</h4><span class="ok-tag" style="align-self:flex-start">Approved by Rebecca, Nov 27</span>
  <div class="seal"><b>TrustedSite</b> seal (free plan) <span class="ph">placeholder</span></div>
  <div class="seal"><b>Norton Safe Web</b>: site rated safe</div>
  <div class="seal"><b>McAfee</b>: review requested <span class="ph">placeholder</span></div></div>
 <div><h4>About this demo</h4><a href="guide.html">V1 demo guide</a> · <a href="site-check.html">Daily site check (sample)</a> · <a href="seasonal.html">Seasonal schedule</a><br><small>Demo only. No real orders, payments, or emails. Products and prices were copied from the current site on Nov 25, 2026, then updated with Rebecca's answers of Nov 27, 2026.</small></div></div>`;
 document.body.append(f);
 const t=document.createElement('div');t.className='toast';t.id='toast';document.body.append(t);drawCount()}
function drawCount(){const e=$('#ccount');if(e)e.textContent=cart().reduce((a,l)=>a+l.qty,0)}
function toast(s){const e=$('#toast');if(!e)return;e.textContent=s;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2200)}
function card(p){const lim=p.limit?`<span class="tag lim">${p.kind=='basket'?'1 basket per order':'Up to '+p.limit+' per order'}</span>`:'';const oos=p.options.every(o=>!o.instock)?'<span class="tag oos">Out of stock</span>':'';
 const st=[...new Set(p.options.map(o=>o.style).filter(Boolean))],sz=[...new Set(p.options.map(o=>o.size))];
 return `<a class="card" href="product.html?p=${p.slug}"><div class="im" style="background-image:url(${p.img||''})">${oos||lim}</div><div class="bd"><h3>${p.name}</h3>
 <div class="opts">${st.length>1?st.length+' styles · ':st.length?st[0]+' · ':''}${sz.length>1?sz.length+' sizes':sz[0]}</div><div class="pr">${p.new_item?'<span class="ph">new item · price to confirm</span>':(priced(p).length>1?'from ':'')+priceTxt(minPrice(p))}</div></div></a>`}
