/* Shared guest/account wishlist. Only IDs are stored in the guest browser. */
(function(){
'use strict';
const KEY='hf.favorites.v1',API='/favorites-api/',MAX=100,PAGE=12;
const root=document.querySelector('[data-hf-favorites-page]');
const $=s=>root?.querySelector(s);
const validId=v=>typeof v==='number'&&Number.isSafeInteger(v)&&v>0&&v<=2147483647;
function normalize(a){return Array.isArray(a)?[...new Set(a.filter(validId))].slice(0,MAX):[];}
let memory=[],storageOK=true;
function guest(){
  try{memory=normalize(JSON.parse(localStorage.getItem(KEY)||'[]'));storageOK=true;}
  catch(e){storageOK=false;}
  return [...memory];
}
function saveGuest(ids){
  memory=normalize(ids);
  try{localStorage.setItem(KEY,JSON.stringify(memory));storageOK=true;return true;}
  catch(e){storageOK=false;return false;}
}
const notify=(s,t='success')=>window.hfNotify?.(s,t);
let ids=[],auth=false,csrf='',ready=false,busy=false,shown=0,generation=0,mergePending=false,initError='';
const idOf=b=>Number(b.dataset.hfFavId);
function node(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
function heart(){
  const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
  for(const [k,v] of Object.entries({viewBox:'0 0 24 24',width:'20',height:'20',fill:'none',stroke:'currentColor','stroke-width':'1.6','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))s.setAttribute(k,v);
  p.setAttribute('d','M20.3 4.8a5.4 5.4 0 0 0-7.7 0L12 5.5l-.6-.7a5.4 5.4 0 1 0-7.7 7.6L12 21l8.3-8.6a5.4 5.4 0 0 0 0-7.6Z');s.append(p);return s;
}
function update(){
  const selected=new Set(ids);
  for(const b of document.querySelectorAll('[data-hf-fav-id]')){
    const on=ready&&selected.has(idOf(b));
    // After a failed initialization, the next click retries the authoritative state.
    // No account or guest mutation is allowed before successful initialization.
    b.disabled=busy||(!ready&&!initError);
    b.classList.toggle('active',on);
    b.setAttribute('aria-pressed',String(on));
    const labelText=!ready&&initError?'Повторить подключение избранного':on?'Убрать из избранного':'Добавить в избранное';
    b.setAttribute('aria-label',labelText);
    b.title=labelText;
    const label=b.querySelector('[data-hf-fav-label]');if(label)label.textContent=on?'В избранном':'В избранное';
  }
  for(const b of document.querySelectorAll('[data-hf-fav-count]')){
    b.textContent=String(ids.length);b.hidden=!ready||!ids.length;
  }
  for(const a of document.querySelectorAll('[data-hf-fav-link]'))a.setAttribute('aria-label','Избранное'+(ready&&ids.length?' — '+ids.length:''));
  if(root){
    $('[data-hf-fav-total]').textContent=ready?'Сохранено товаров: '+ids.length:'';
    $('[data-hf-fav-guest]').hidden=!ready||auth;
    $('[data-hf-fav-more]').disabled=busy;
    $('[data-hf-fav-retry]').disabled=busy;
  }
}
async function request(url=API,body=null){
  const opt={credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'},redirect:'error'};
  if(body){opt.method='POST';opt.headers['Content-Type']='application/json';opt.headers['X-HF-Favorites-CSRF']=csrf;opt.body=JSON.stringify(body);}
  const controller=new AbortController();
  opt.signal=controller.signal;
  const timer=setTimeout(()=>controller.abort(),12000);
  try{
    const r=await fetch(url,opt);
    const d=await r.json().catch(()=>null);
    if(!r.ok||d?.success!==true){
      const message=typeof d?.message==='string'&&d.message.trim()&&d.message.length<=350?d.message:'API избранного вернул некорректный ответ.';
      throw Error(message+' (HTTP '+r.status+')');
    }
    return d;
  }catch(e){
    if(controller.signal.aborted)throw Error('API избранного не отвечает. Повторите попытку.');
    if(e instanceof TypeError)throw Error('Не удалось подключиться к /favorites-api/. Проверьте доступность адреса и отсутствие перенаправления.');
    throw e;
  }finally{clearTimeout(timer);}
}
function applyState(d){
  if(typeof d.authenticated!=='boolean'||!Array.isArray(d.ids)||d.limit!==MAX||d.ids.some(x=>!validId(x))||d.ids.length>MAX||
    (d.authenticated&&(typeof d.csrf!=='string'||!/^[a-f0-9]{64}$/.test(d.csrf))))throw Error('Некорректный ответ избранного.');
  auth=d.authenticated;csrf=auth?d.csrf:'';ids=auth?normalize(d.ids):guest();ready=true;initError='';
}
function safeUrl(v){
  if(typeof v!=='string'||!v.trim())return '';
  try{const u=new URL(v,location.origin);return u.origin===location.origin&&/^https?:$/.test(u.protocol)?u.href:'';}catch(e){return '';}
}
const money=v=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(v)+' ₽';
function capacity(p){
  const min=Number(p.dough_min)||0,max=Number(p.dough_max)||0;
  if(min>0&&max>min)return 'Для '+min+'–'+max+' г теста';
  if(min>0)return (max===min?'Для ':'От ')+min+' г теста';
  if(max>0)return 'До '+max+' г теста';
  return 'Вместимость уточняется';
}
function image(src,alt,cls){
  const img=node('img',undefined,cls);img.alt=alt;img.loading='lazy';img.decoding='async';img.src=src;
  return img;
}
function card(p){
  const a=node('article',undefined,'product-card v3-card hf-fav-card');a.dataset.id=String(p.id);
  const w=node('button',undefined,'wish hf-fav-toggle');w.type='button';w.dataset.hfFavId=String(p.id);w.disabled=true;w.append(heart());a.append(w);
  const url=safeUrl(p.url),body=node('div',undefined,'v3-product-body');
  if(p.available!==true||!url){
    a.classList.add('hf-fav-unavailable');
    const visual=node('div',undefined,'v3-visual hf-fav-unavailable-visual');visual.append(heart());
    body.append(node('h3','Товар недоступен'),node('p','Возможно, товар больше не представлен в каталоге.','spec'));
    const remove=node('button','Убрать из избранного','button button-outline hf-fav-remove');remove.type='button';remove.dataset.hfFavId=String(p.id);remove.disabled=true;body.append(remove);
    a.append(visual,body);return a;
  }
  const title=typeof p.title==='string'?p.title:'Товар';
  const photo=safeUrl(p.photo)||'/assets/components/minishop3/img/web/ms3_small.png',bread=safeUrl(p.bread);
  const visual=node('a',undefined,'v3-visual');visual.href=url;
  const first=image(photo,title,bread&&bread!==photo?'basket-shot':'product-shot');
  first.addEventListener('error',()=>{first.src='/assets/components/minishop3/img/web/ms3_small.png';},{once:true});
  visual.append(first);
  if(bread&&bread!==photo){const second=image(bread,'Готовый хлеб','bread-shot');second.addEventListener('error',()=>{second.remove();first.className='product-shot';},{once:true});visual.append(second,node('span','Готовый хлеб','baked-hint'));}
  if(p.article)body.append(node('span',String(p.article),'sku'));
  const h=node('h3'),link=node('a',title);link.href=url;h.append(link);body.append(h,node('p',capacity(p),'spec'));
  const buy=node('div',undefined,'v3-buy'),prices=node('div',undefined,'v3-prices');
  const price=Number(p.price),old=Number(p.old_price);
  if(Number.isFinite(price)&&price>0){
    if(Number.isFinite(old)&&old>price){prices.classList.add('on-sale');prices.append(node('del',money(old),'old-price'));}
    prices.append(node('strong',money(price),'price'));
    const btn=node('button','В корзину ↗','buy');btn.type='button';btn.dataset.hfCartAdd=String(p.id);btn.dataset.hfCartProductUrl=url;btn.disabled=true;buy.append(prices,btn);
  }else{prices.append(node('strong','Цена уточняется','price'));buy.append(prices);}
  body.append(buy);a.append(visual,body);return a;
}
function status(text='',error=false){
  if(!root)return;
  const e=$('[data-hf-fav-state]');e.textContent=text;e.hidden=!text;e.classList.toggle('is-error',error);
}
async function render(reset=true){
  if(!root)return;
  const grid=$('[data-hf-fav-grid]'),more=$('[data-hf-fav-more]'),empty=$('[data-hf-fav-empty]'),retry=$('[data-hf-fav-retry]');
  const version=++generation;
  if(reset){grid.replaceChildren();shown=0;}
  more.hidden=true;retry.hidden=!mergePending;empty.hidden=!ready||ids.length>0;
  if(!ready){status(initError||'Не удалось загрузить избранное.',true);retry.hidden=false;return;}
  if(!ids.length){status();return;}
  const batch=ids.slice(shown,shown+PAGE);
  if(!batch.length){status();return;}
  status('Загружаем товары…');
  try{
    const d=await request(API+'?action=cards&ids='+encodeURIComponent(batch.join(',')));
    if(version!==generation)return;
    if(!Array.isArray(d.items)||d.items.length!==batch.length||d.items.some((p,i)=>p?.id!==batch[i]))throw Error('Не удалось получить товары.');
    const frag=document.createDocumentFragment();for(const p of d.items)frag.append(card(p));grid.append(frag);
    shown+=batch.length;status();more.hidden=shown>=ids.length;
    update();document.dispatchEvent(new Event('hf:favorites-rendered'));
  }catch(e){if(version===generation){status(e.message||'Не удалось получить товары.',true);retry.hidden=false;}}
}
async function merge(){
  mergePending=false;
  if(!auth)return;
  const pending=guest();if(!pending.length)return;
  try{
    const d=await request(API,{action:'merge',ids:pending});
    applyState(d);
    // Remove only IDs from this submitted snapshot that are confirmed saved or rejected as unavailable.
    const completed=new Set([...ids,...normalize(d.skipped)]);
    const remaining=guest().filter(id=>!pending.includes(id)||!completed.has(id));
    if(!saveGuest(remaining)){
      mergePending=true;notify('Избранное сохранено в аккаунте, но не удалось очистить гостевой список.','info');
    }
    if(normalize(d.skipped).length)notify('Недоступные товары не перенесены в аккаунт.','info');
  }catch(e){mergePending=true;notify(e.message||'Гостевой список сохранён на устройстве. Повторите синхронизацию.','error');}
}
async function refresh(){
  if(busy)return;
  busy=true;update();
  const oldIds=ids.join(','),oldAuth=auth,wasReady=ready;
  try{applyState(await request());await merge();}
  catch(e){
    const previousError=initError;
    ready=false;auth=false;csrf='';ids=[];mergePending=false;
    initError=e.message||'Избранное недоступно.';
    if(root)status(initError,true);
    if(initError!==previousError)notify(initError,'error');
    // Only a sanitized diagnostic, never cookies, response bodies or account data.
    console.warn('[Hleb-Forma favorites] initialization failed:',initError);
  }
  finally{
    busy=false;update();
    if(root&&(!wasReady||!ready||oldAuth!==auth||oldIds!==ids.join(',')||!shown))await render(true);
    else if(root)$('[data-hf-fav-retry]').hidden=!mergePending;
  }
}
async function toggle(b){
  const id=idOf(b);if(!validId(id)||busy)return;
  if(!ready){
    // Retry only; do not infer or replay an add/remove while the account state is unknown.
    await refresh();
    if(!ready)notify(initError||'Избранное недоступно.','error');
    return;
  }
  busy=true;update();
  const on=ids.includes(id);
  try{
    if(auth){applyState(await request(API,{action:on?'remove':'add',id}));}
    else{
      const local=guest(),has=local.includes(id);
      if(!has&&local.length>=MAX)throw Error('В избранном можно сохранить до 100 товаров.');
      const next=has?local.filter(x=>x!==id):[id,...local];
      const saved=saveGuest(next);ids=next;
      if(!saved)notify('Браузер не сохраняет избранное между посещениями.','info');
    }
    notify(ids.includes(id)?'Товар добавлен в избранное':'Товар убран из избранного');
  }catch(e){
    notify(e.message||'Не удалось изменить избранное.','error');
    if(auth){
      // No replay of an uncertain write; re-read the server state.
      try{applyState(await request());}catch(err){ready=false;auth=false;csrf='';ids=[];initError=err.message||'Не удалось обновить избранное.';}
    }
  }finally{busy=false;update();if(root)await render(true);}
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-hf-fav-id]');
  if(b){e.preventDefault();toggle(b);return;}
  if(e.target.closest('[data-hf-fav-retry]')){if(!busy){shown=0;refresh();}return;}
  if(e.target.closest('[data-hf-fav-more]')&&!busy)render(false);
});
window.addEventListener('storage',e=>{
  if((e.key===KEY||e.key===null)&&ready&&!auth&&!busy){ids=guest();update();if(root)render(true);}
});
window.addEventListener('pageshow',e=>{if(e.persisted)refresh();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
update();refresh();
})();
