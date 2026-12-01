/* Shared helpers for the Happy Holidays concept mock-ups. Demo only. */
(function(){
  const I='../v1/img';
  const oldItems=[
    ['almonds.jpg','1lb. Roasted Salted Almonds','$8.75'],
    ['almonds.jpg','1/2lb. Roasted Salted Almonds','$4.39'],
    ['almonds.jpg','1lb. Roasted No Salt Almonds','$8.75'],
    ['almonds.jpg','1/2lb. Smoked Almonds','$5.89'],
    ['deluxe-mixed-nuts.jpg','1lb. Salted Deluxe Mixed Nuts','$12.45'],
    ['deluxe-mixed-nuts.jpg','1lb. No Salt Deluxe Mixed Nuts','$12.45']
  ];
  const newItems=[
    ['almonds.jpg','Almonds','5 styles · 4 sizes','from $4.29'],
    ['pistachios.jpg','Pistachios','2 styles · 3 sizes','from $8.55'],
    ['deluxe-mixed-nuts.jpg','Deluxe Mixed Nuts','3 styles · 3 sizes','from $6.10'],
    ['cashews.jpg','Cashews','4 styles · 2 sizes','from $4.75']
  ];

  function oldPreview(){
    return `<div class="mini mini-old">
      <header><h1>SOMIS NUT HOUSE</h1><p>Nuts · Candy · Dried Fruit · Gifts</p></header>
      <nav><span>Home</span><span>Shop</span><span>Gifts</span><span>Photos</span><span>Policies</span><span>Contact Us</span></nav>
      <div class="mini-body"><h2>Products</h2><div class="mini-grid">${
        oldItems.map(([img,name,pr])=>`<div class="p"><div class="im" style="background-image:url(${I}/${img})"></div>${name}<b>${pr}</b><span class="btn">Add to cart</span></div>`).join('')
      }</div></div></div>`;
  }
  function newPreview(){
    return `<div class="mini mini-new">
      <header>
        <div class="brand"><span class="mk" aria-hidden="true"></span><b>SOMIS<i>NUT HOUSE</i></b></div>
        <nav><span class="on">Home</span><span>Shop</span><span>Gifts</span><span>Cart</span></nav>
      </header>
      <div class="hero">
        <div><h1>NUTS, CANDY &amp; DRIED FRUIT, YOUR WAY</h1>
        <p>Pick a variety, then the size, on one page.</p>
        <span class="pill">Shop now</span></div>
        <div class="hero-im" style="background-image:url(${I}/deluxe-mixed-nuts.jpg)"></div>
      </div>
      <div class="mini-body"><h2>Customer favorites</h2><div class="mini-grid">${
        newItems.map(([img,name,opts,pr])=>`<div class="p"><div class="im" style="background-image:url(${I}/${img})"></div><div class="bd"><h3>${name}</h3><div class="opts">${opts}</div><div class="pr">${pr}</div></div></div>`).join('')
      }</div></div></div>`;
  }

  document.querySelectorAll('[data-preview="old"]').forEach(el=>{el.innerHTML=oldPreview()});
  document.querySelectorAll('[data-preview="new"]').forEach(el=>{el.innerHTML=newPreview()});

  /* Snow */
  const snowHost=document.querySelector('.snow-host');
  if(snowHost && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    const n=Math.min(48, Math.max(24, Math.round(innerWidth/28)));
    for(let i=0;i<n;i++){
      const s=document.createElement('span');
      s.className='flake';
      s.setAttribute('aria-hidden','true');
      s.textContent=['❄','❅','❆','•'][i%4];
      s.style.left=(Math.random()*100)+'%';
      s.style.fontSize=(7+Math.random()*12)+'px';
      s.style.opacity=(0.35+Math.random()*0.55).toFixed(2);
      s.style.animationDuration=(10+Math.random()*14)+'s';
      s.style.animationDelay=(-Math.random()*20)+'s';
      s.style.setProperty('--drift',(Math.random()*60-30)+'px');
      snowHost.appendChild(s);
    }
  }

  /* Split-screen slider (Concept A). On small screens the two sites stack and the divider is hidden. */
  const compare=document.getElementById('compare');
  if(compare){
    const divider=compare.querySelector('.divider');
    const mq=matchMedia('(max-width:700px)');
    const layout=()=>{compare.classList.toggle('stacked', mq.matches);if(mq.matches)compare.style.setProperty('--pos','50%')};
    mq.addEventListener('change',layout);layout();
    const set=pct=>{
      const p=Math.max(8, Math.min(92, pct));
      compare.style.setProperty('--pos', p+'%');
      divider.setAttribute('aria-valuenow', Math.round(p));
    };
    set(50);
    const at=ev=>{
      const r=compare.getBoundingClientRect();
      const x=(ev.touches?ev.touches[0].clientX:ev.clientX)-r.left;
      set(x/r.width*100);
    };
    let drag=false;
    const down=ev=>{if(compare.classList.contains('stacked'))return;drag=true;compare.classList.add('dragging');at(ev);ev.preventDefault()};
    const move=ev=>{if(drag){at(ev);ev.preventDefault()}};
    const up=()=>{drag=false;compare.classList.remove('dragging')};
    divider.addEventListener('pointerdown',e=>{divider.setPointerCapture(e.pointerId);down(e)});
    divider.addEventListener('pointermove',move);
    divider.addEventListener('pointerup',up);
    divider.addEventListener('pointercancel',up);
    compare.addEventListener('pointerdown',e=>{if(e.target===divider||divider.contains(e.target))return;down(e)});
    compare.addEventListener('pointermove',move);
    compare.addEventListener('pointerup',up);
    compare.addEventListener('pointercancel',up);
    divider.addEventListener('keydown',e=>{
      if(compare.classList.contains('stacked'))return;
      const now=parseFloat(getComputedStyle(compare).getPropertyValue('--pos'))||50;
      if(e.key==='ArrowLeft'){set(now-3);e.preventDefault()}
      if(e.key==='ArrowRight'){set(now+3);e.preventDefault()}
      if(e.key==='Home'){set(8);e.preventDefault()}
      if(e.key==='End'){set(92);e.preventDefault()}
    });
  }
})();
