/* Hleb-Forma: client-side filters on server-rendered real catalogue cards. */
(function(){
function rules(){
  const normalize=v=>String(v??'').toLowerCase().replace(/ё/g,'е').trim().replace(/\s+/g,' ');
  const compact=v=>normalize(v).replace(/[^a-zа-я0-9]/g,'');
  const defs=[
    ['round','Круглая','круглый','круглые','круглые формы'],
    ['oval','Овальная','овальный','овальные','овальные формы'],
    ['baguette','Багетная','багетный','багетные'],
    ['ring','Круглая с отверстием','круглые с отверстием','круглая без середины','с отверстием'],
    ['rectangle','Прямоугольная','прямоугольные'],
    ['square','Квадратная','квадратные'],
    ['triangle','Треугольная','треугольные'],
    ['heart','Сердце','сердечко','сердечки'],
    ['diamond','Ромб','ромбовидная','ромбовидные'],
    ['boat','Лодочка','лодочки'],
    ['other','Другая','прочая']
  ];
  const shapes=new Map();
  const labels=new Map();
  for(const [code,label,...aliases] of defs){
    labels.set(code,label);
    for(const value of [code,label,...aliases])shapes.set(normalize(value),code);
  }
  const shapeKey=v=>shapes.get(normalize(v))||normalize(v);
  const shapeLabel=(key,value)=>labels.get(key)||String(value??'').trim();
  const positive=v=>{const n=Number(v);return Number.isFinite(n)&&n>0?n:0;};
  function weightRange(min,max){
    min=positive(min);max=positive(max);
    if(!min&&!max||min&&max&&min>max)return null;
    return [min||max,max||min];
  }
  const weightBands={small:[0,400],mid:[400,600],large:[600,850],xl:[850,Infinity]};
  const priceBands={low:[0,700],mid:[700,900],high:[900,Infinity]};
  const inBand=(range,band)=>Boolean(range&&band&&range[1]>band[0]&&range[0]<=band[1]);
  const discount=item=>item.oldPrice>item.price&&item.price>0?100*(item.oldPrice-item.price)/item.oldPrice:0;
  function match(item,state){
    if(state.shape&&item.shape!==state.shape)return false;
    if(state.weight&&!inBand(item.weight,weightBands[state.weight]))return false;
    if(state.price&&!inBand([item.price,item.price],priceBands[state.price]))return false;
    if(state.sale&&!discount(item))return false;
    const q=normalize(state.q);
    if(q){
      const text=normalize(item.name+' '+item.sku+' '+item.shapeText);
      if(!q.split(' ').every(word=>text.includes(word))&&!(compact(q)&&compact(item.sku).includes(compact(q))))return false;
    }
    return true;
  }
  function compare(a,b,sort){
    let result=0;
    if(sort==='price-up')result=a.price-b.price;
    else if(sort==='price-down')result=b.price-a.price;
    else if(sort==='discount')result=discount(b)-discount(a);
    else if(sort==='weight-up'||sort==='weight-down'){
      if(a.weight&&!b.weight)return -1;
      if(b.weight&&!a.weight)return 1;
      if(a.weight&&b.weight)result=(a.weight[1]-b.weight[1])*(sort==='weight-up'?1:-1);
    }
    return result||a.index-b.index;
  }
  function plural(n){
    const tens=n%100,ones=n%10;
    return tens>=11&&tens<=14?'товаров':ones===1?'товар':ones>=2&&ones<=4?'товара':'товаров';
  }
  return {shapeKey,shapeLabel,positive,weightRange,match,compare,plural};
}
(function initCatalog(){
  'use strict';
  const root=document.querySelector('[data-hf-catalog]');
  if(!root)return;
  const grid=root.querySelector('[data-cat-grid]');
  if(!grid)return;
  const r=rules();
  const $=s=>root.querySelector(s);
  const items=[...grid.querySelectorAll('[data-cat-card]')].map((node,index)=>{
    const d=node.dataset;
    return {node,index,name:d.catName||'',sku:d.catSku||'',shapeText:d.catShape||'',shape:r.shapeKey(d.catShape),weight:r.weightRange(d.catMin,d.catMax),price:r.positive(d.catPrice),oldPrice:r.positive(d.catOldPrice)};
  });
  const controls=Object.fromEntries([...root.querySelectorAll('[data-cat-filter]')].map(el=>[el.dataset.catFilter,el]));
  const shapeValues=new Map();
  for(const item of items)if(item.shape&&!shapeValues.has(item.shape))shapeValues.set(item.shape,r.shapeLabel(item.shape,item.shapeText));
  for(const [key,label] of [...shapeValues].sort((a,b)=>a[1].localeCompare(b[1],'ru'))){
    const option=document.createElement('option');
    option.value=key;option.textContent=label;controls.shape.append(option);
  }
  $('[data-cat-shape-group]').hidden=!shapeValues.size;
  const sidebar=$('[data-cat-sidebar]'),panel=$('[data-cat-panel]'),layout=$('[data-cat-layout]');
  const dialog=$('#hf-catalog-filter-dialog'),dialogBody=$('[data-cat-dialog-body]'),trigger=$('[data-cat-open]');
  const count=$('[data-cat-count]'),filterCount=$('[data-cat-filter-count]'),chips=$('[data-cat-chips]'),empty=$('[data-cat-empty]');
  const keys=['q','shape','weight','price','sale','sort'];
  const filterKeys=['q','shape','weight','price','sale'];
  const selectValue=(el,value)=>[...el.options].some(o=>o.value===value)?value:'';
  const read=()=>Object.fromEntries(keys.map(k=>[k,k==='sale'?controls[k].checked:controls[k].value]));
  let lastSort=null;
  function loadUrl(){
    const params=new URLSearchParams(location.search);
    controls.q.value=(params.get('q')||'').slice(0,120);
    controls.shape.value=selectValue(controls.shape,r.shapeKey(params.get('shape')));
    for(const k of ['weight','price','sort'])controls[k].value=selectValue(controls[k],params.get(k)||'');
    controls.sale.checked=params.get('sale')==='1';
  }
  function writeUrl(state){
    const url=new URL(location.href);
    for(const k of keys){
      const value=k==='sale'?(state.sale?'1':''):state[k].trim();
      if(value)url.searchParams.set(k,value);else url.searchParams.delete(k);
    }
    if(url.href!==location.href){
      try{history.replaceState(history.state,'',url.href);}catch(e){/* filtering still works without history */}
    }
  }
  function chipLabel(key,state){
    if(key==='q')return 'Поиск: '+state.q.trim();
    if(key==='sale')return 'Со скидкой';
    return controls[key].selectedOptions[0]?.textContent||'';
  }
  function update(syncUrl=true){
    const state=read();
    let visible=0;
    for(const item of items){
      const show=r.match(item,state);
      item.node.hidden=!show;if(show)visible++;
    }
    if(state.sort!==lastSort){
      const fragment=document.createDocumentFragment();
      for(const item of [...items].sort((a,b)=>r.compare(a,b,state.sort)))fragment.append(item.node);
      grid.append(fragment);lastSort=state.sort;
    }
    grid.hidden=visible===0;
    empty.hidden=visible!==0;
    count.textContent='Найдено: '+visible+' '+r.plural(visible);
    chips.replaceChildren();
    let active=0;
    for(const key of filterKeys){
      if(!(key==='q'?state.q.trim():state[key]))continue;
      active++;
      const chip=document.createElement('button');
      chip.type='button';chip.className='cat-chip';chip.dataset.catClear=key;
      const label=document.createElement('span');label.textContent=chipLabel(key,state);
      const close=document.createElement('span');close.textContent='×';close.setAttribute('aria-hidden','true');
      chip.append(label,close);chip.setAttribute('aria-label','Убрать фильтр: '+label.textContent);chips.append(chip);
    }
    filterCount.textContent=String(active);filterCount.hidden=!active;
    if(syncUrl)writeUrl(state);
  }
  function reset(){
    for(const k of filterKeys){if(k==='sale')controls[k].checked=false;else controls[k].value='';}
    update();
  }
  controls.q.addEventListener('input',()=>update());
  for(const k of keys.filter(k=>k!=='q'))controls[k].addEventListener('change',()=>update());
  root.addEventListener('click',e=>{
    const resetBtn=e.target.closest('[data-cat-reset]');
    if(resetBtn){reset();if(resetBtn.closest('[data-cat-empty]'))controls.q.focus();return;}
    const clear=e.target.closest('[data-cat-clear]');
    if(clear&&filterKeys.includes(clear.dataset.catClear)){
      const k=clear.dataset.catClear;
      if(k==='sale')controls[k].checked=false;else controls[k].value='';
      update();
      controls.q.focus();
    }
  });
  function closeDrawer(){
    if(dialog.open)dialog.close();
    else if(layout.classList.contains('cat-inline-filters')){
      layout.classList.remove('cat-inline-filters');trigger.setAttribute('aria-expanded','false');
    }
  }
  trigger.addEventListener('click',()=>{
    if(typeof dialog.showModal!=='function'){
      const open=layout.classList.toggle('cat-inline-filters');trigger.setAttribute('aria-expanded',String(open));return;
    }
    if(dialog.open)return;
    dialogBody.append(panel);dialog.showModal();
    document.body.classList.add('catalog-filter-open');trigger.setAttribute('aria-expanded','true');
  });
  root.querySelectorAll('[data-cat-close]').forEach(el=>el.addEventListener('click',closeDrawer));
  dialog.addEventListener('close',()=>{
    sidebar.append(panel);
    document.body.classList.remove('catalog-filter-open');
    trigger.setAttribute('aria-expanded','false');
    if(trigger.getClientRects().length)trigger.focus();
  });
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const b=dialog.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeDrawer();
  });
  const desktop=matchMedia('(min-width: 881px)');
  desktop.addEventListener('change',e=>{if(e.matches)closeDrawer();});
  window.addEventListener('popstate',()=>{loadUrl();update(false);});
  loadUrl();update(false);
  sidebar.hidden=false;
  $('[data-cat-toolbar]').hidden=false;
  $('[data-cat-results]').hidden=false;
  layout.classList.add('is-enhanced');
})();
})();
