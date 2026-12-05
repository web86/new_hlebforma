/* Browser-local comparison. Store only public, rendered product snapshots. */
(function(){
'use strict';
const KEY='hf.compare.v1',MAX=4;
const fields=['Вес теста до выпечки','Форма','Натуральный ротанг','Материал','Размеры','Рисунок','Артикул','Страна производства'];
const legacySizes=[['Диаметр','Ø'],['Длина','Д'],['Ширина','Ш'],['Высота','В']];
const safeUrl=value=>{try{const u=new URL(String(value),location.origin);return u.origin===location.origin&&/^https?:$/.test(u.protocol)?u.href:'';}catch(e){return '';}};
const clean=value=>String(value??'').slice(0,350);
function normalize(raw){
  if(!raw||typeof raw!=='object'||!/^\d+$/.test(String(raw.id)))return null;
  const url=safeUrl(raw.url);if(!url)return null;
  const specs={};for(const f of fields)if(raw.specs&&typeof raw.specs[f]==='string')specs[f]=clean(raw.specs[f]);
  // Keep previously selected products compatible with the compact specification row.
  if(!specs['Размеры']&&raw.specs){
    const parts=legacySizes.filter(([key])=>typeof raw.specs[key]==='string'&&raw.specs[key].trim()).map(([key,prefix])=>prefix+' '+clean(raw.specs[key]).trim());
    if(parts.length)specs['Размеры']=parts.join(' · ');
  }
  const oldMaterial=specs['Материал']?.trim().toLowerCase();
  if(oldMaterial==='да'||oldMaterial==='нет'||oldMaterial==='натуральный ротанг'){
    if(!specs['Натуральный ротанг'])specs['Натуральный ротанг']=oldMaterial==='нет'?'Нет':'Да';
    delete specs['Материал'];
  }
  return {id:String(raw.id),url,title:clean(raw.title),photo:raw.photo?safeUrl(raw.photo):'',price:clean(raw.price),specs};
}
let selected=[];
function load(){
  try{const raw=JSON.parse(localStorage.getItem(KEY)||'[]');
    if(Array.isArray(raw)){const unique=new Map();for(const item of raw){const value=normalize(item);if(value&&!unique.has(value.id)&&unique.size<MAX)unique.set(value.id,value);}selected=[...unique.values()];}
  }catch(e){/* storage disabled or corrupt; current-page state still works */}
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(selected));}catch(e){}}
load();
const add=document.querySelector('[data-hf-compare-add]');
const control=document.querySelector('[data-hf-compare-control]');
const removeCurrent=document.querySelector('[data-hf-compare-remove]');
const status=document.querySelector('[data-hf-compare-status]');
function notify(text,type='success'){
  if(window.hfNotify?.(text,type)){if(status)status.textContent='';}
  else if(status)status.textContent=text;
}
let current=null;
if(add){
  const root=add.closest('[data-hf-product]');
  const specs={};
  root.querySelectorAll('.detail-features > div').forEach(row=>{
    const key=row.querySelector('dt')?.textContent.trim(),value=row.querySelector('dd')?.textContent.trim();
    if(fields.includes(key)&&value)specs[key]=value;
  });
  const rattan=root.querySelector('[data-hf-rattan]')?.dataset.hfRattan;
  if(rattan==='yes'||rattan==='no')specs['Натуральный ротанг']=rattan==='yes'?'Да':'Нет';
  const photo=root.querySelector('[data-pdp-thumb] img')?.getAttribute('src')||root.querySelector('[data-pdp-image]')?.getAttribute('src')||'';
  current=normalize({id:add.dataset.productId,url:add.dataset.productUrl,title:add.dataset.productTitle,photo,price:root.querySelector('.detail-price > span')?.textContent.trim()||'',specs});
  if(current){
    add.hidden=false;
    if(control)control.hidden=false;
    if(selected.some(p=>p.id===current.id)){selected=selected.map(p=>p.id===current.id?current:p);save();}
  }
}
function element(tag,text,className){
  const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(className)node.className=className;return node;
}
const dialog=element('dialog',undefined,'hf-modal hf-compare-dialog');
dialog.id='hf-compare';dialog.setAttribute('aria-labelledby','hf-compare-title');
const head=element('div',undefined,'hf-modal-head'),heading=element('h2','Сравнение товаров');heading.id='hf-compare-title';
const close=element('button','×','hf-modal-close');close.type='button';close.setAttribute('aria-label','Закрыть сравнение');head.append(heading,close);
const body=element('div',undefined,'hf-compare-body');dialog.append(head,body);document.body.append(dialog);
let previousFocus=null;
function update(){
  const n=selected.length;
  const headerCount=document.getElementById('compare-count');
  if(headerCount){headerCount.textContent=String(n);headerCount.hidden=n===0;}
  document.querySelectorAll('[data-hf-compare-count]').forEach(el=>el.textContent=String(n));
  document.querySelectorAll('[data-hf-compare-open]').forEach(el=>el.hidden=false);
  if(add&&current){
    const active=selected.some(p=>p.id===current.id);
    if(control)control.classList.toggle('is-selected',active);
    add.querySelector('[data-hf-compare-label]').textContent=active?'Сравнение':'Сравнить';
    add.setAttribute('aria-label',active?'Открыть сравнение ('+n+')':'Добавить товар в сравнение');
    if(active){add.setAttribute('aria-haspopup','dialog');add.setAttribute('aria-controls','hf-compare');}
    else{add.removeAttribute('aria-haspopup');add.removeAttribute('aria-controls');}
    const count=add.querySelector('[data-hf-compare-count]');
    if(count)count.hidden=!active;
    if(removeCurrent)removeCurrent.hidden=!active;
  }
  if(dialog.open)render();
}
function render(){
  body.replaceChildren();
  if(!selected.length){body.append(element('p','Добавьте товары на их страницах, чтобы сравнить характеристики.','hf-compare-note'));const a=element('a','В каталог ↗','button button-outline');a.href='/katalog/';body.append(a);return;}
  body.append(element('p',selected.length===1?'Добавьте ещё одну модель для сравнения.':selected.length===MAX?'Выбрано '+MAX+' товара — это максимум. Чтобы добавить другую модель, уберите одну из выбранных.':'Сравните выбранные модели.','hf-compare-note'));
  const scroll=element('div',undefined,'hf-compare-scroll');scroll.tabIndex=0;scroll.setAttribute('aria-label','Таблица сравнения, горизонтальная прокрутка');
  const table=element('table',undefined,'hf-compare-table'),thead=element('thead'),tr=element('tr');
  const first=element('th','Характеристика');first.scope='col';tr.append(first);
  for(const p of selected){
    const th=element('th');th.scope='col';
    if(p.photo){const img=element('img');img.src=p.photo;img.alt='';img.loading='lazy';th.append(img);}
    const a=element('a',p.title||'Товар');a.href=p.url;th.append(a);
    const remove=element('button','Убрать','hf-compare-remove');remove.type='button';remove.dataset.removeId=p.id;remove.setAttribute('aria-label','Убрать '+p.title);th.append(remove);tr.append(th);
  }
  thead.append(tr);table.append(thead);const tbody=element('tbody');
  for(const field of ['Цена',...fields]){
    const values=selected.map(p=>field==='Цена'?p.price:p.specs[field]);
    if(!values.some(Boolean))continue;
    const row=element('tr'),label=element('th',field);label.scope='row';row.append(label);
    for(const value of values)row.append(element('td',value||'—'));tbody.append(row);
  }
  table.append(tbody);scroll.append(table);body.append(scroll);
  body.append(element('p','Цены и характеристики сохранены при просмотре товара. Актуальные данные — на его странице.','hf-compare-note'));
  const clear=element('button','Очистить сравнение','button button-outline');clear.type='button';clear.dataset.clear='1';body.append(clear);
}
function open(trigger){
  previousFocus=trigger;
  render();
  if(!dialog.open){if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');}
}
function closeDialog(){
  if(typeof dialog.close==='function'&&dialog.open)dialog.close();else dialog.removeAttribute('open');
  if(previousFocus?.getClientRects().length)previousFocus.focus({preventScroll:true});
}
close.addEventListener('click',closeDialog);
dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog();
});
body.addEventListener('click',e=>{
  const remove=e.target.closest('[data-remove-id]'),clear=e.target.closest('[data-clear]');
  if(remove)selected=selected.filter(p=>p.id!==remove.dataset.removeId);else if(clear)selected=[];else return;
  save();update();close.focus();notify(remove?'Товар убран из сравнения.':'Список сравнения очищен.');
});
if(add&&current){
  add.addEventListener('click',()=>{
    if(selected.some(p=>p.id===current.id)){open(add);return;}
    if(selected.length>=MAX){open(add);notify('Можно сравнить до '+MAX+' товаров. Уберите одну модель.','error');return;}
    selected.push(current);
    notify('Товар добавлен в сравнение.');
    save();update();
  });
  if(removeCurrent)removeCurrent.addEventListener('click',()=>{
    selected=selected.filter(p=>p.id!==current.id);
    notify('Товар убран из сравнения.');
    save();update();add.focus({preventScroll:true});
  });
}
document.addEventListener('click',e=>{
  const trigger=e.target.closest('[data-hf-compare-open],[data-action="compare"]');if(!trigger)return;e.preventDefault();open(trigger);
});
window.addEventListener('storage',e=>{if(e.key===KEY||e.key===null){selected=[];load();update();}});
window.addEventListener('pageshow',()=>{load();if(current&&selected.some(p=>p.id===current.id)){selected=selected.map(p=>p.id===current.id?current:p);save();}update();});
update();
})();
