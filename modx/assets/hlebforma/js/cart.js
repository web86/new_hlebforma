/* Hleb-Forma cart UI — native MiniShop3 v1.15 REST client; no local cart. */
(function(){
'use strict';
const drawer=document.querySelector('#hf-cart-drawer');
if(!drawer)return;
const views=[...document.querySelectorAll('[data-hf-cart-view]')];
const page=views.find(v=>v.dataset.hfCartView==='page');
const checkoutPage=Boolean(document.querySelector('[data-hf-checkout]'));
const maxCount=Number.isSafeInteger(Number(drawer.dataset.hfCartMax))&&Number(drawer.dataset.hfCartMax)>0?Number(drawer.dataset.hfCartMax):1000;
const idParam=drawer.dataset.hfCartIdParam||'id';
const qtyInput=document.querySelector('[data-hf-pdp-qty]');
const sticky=document.querySelector('[data-hf-pdp-sticky]');
const moneyFormat=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2,minimumFractionDigits:0});
function money(n){return moneyFormat.format(n)+' ₽';}
function clampCount(value,max){
  const n=Number(value);
  return Number.isFinite(n)?Math.min(max,Math.max(1,Math.floor(n))):1;
}
function cartPayload(result){
  if(!result||result.success!==true)throw new Error(typeof result?.message==='string'&&result.message?result.message:'MiniShop3 не подтвердил запрос.');
  const d=result.data;
  if(!d||!Array.isArray(d.items)||!d.status||!Number.isSafeInteger(Number(d.status.total_count))||Number(d.status.total_count)<0||d.status.total_cost===null||d.status.total_cost===undefined||!Number.isFinite(Number(d.status.total_cost))||Number(d.status.total_cost)<0)throw new Error('MiniShop3 вернул некорректные данные корзины.');
  const keys=new Set();
  const items=d.items.map(row=>{
    const key=String(row.product_key||''),id=Number(row.product_id),count=Number(row.count),price=Number(row.price),cost=Number(row.cost);
    if(!key||keys.has(key)||!Number.isSafeInteger(id)||id<=0||!Number.isSafeInteger(count)||count<=0||row.price===null||row.cost===null||!Number.isFinite(price)||price<0||!Number.isFinite(cost)||cost<0)throw new Error('MiniShop3 вернул некорректную позицию корзины.');
    keys.add(key);
    return {key,id,name:String(row.name||'Товар'),count,price,cost,thumb:typeof row.thumb==='string'?row.thumb:''};
  });
  return {items,count:Number(d.status.total_count),total:Number(d.status.total_cost)};
}
function countText(n){
  const last=n%10,teen=n%100>=11&&n%100<=14;
  return n+' '+(!teen&&last===1?'товар':!teen&&last>=2&&last<=4?'товара':'товаров');
}
const sameOrigin=value=>{
  try{const u=new URL(value,location.origin);return u.origin===location.origin&&['http:','https:'].includes(u.protocol)?u.href:'';}catch(e){return '';}
};
function imageUrl(value){
  try{const u=new URL(value,location.origin);return ['http:','https:'].includes(u.protocol)?u.href:'';}catch(e){return '';}
}
const productUrls=new Map();
document.querySelectorAll('[data-hf-cart-add]').forEach(button=>{
  const id=Number(button.dataset.hfCartAdd),url=sameOrigin(button.dataset.hfCartProductUrl||'');
  if(id>0&&url)productUrls.set(id,url);
});
function productUrl(id){
  if(productUrls.has(id))return productUrls.get(id);
  const url=new URL('/',location.origin);url.searchParams.set(idParam,String(id));return url.href;
}
const $=(root,selector)=>root.querySelector(selector);
const node=(tag,text,className)=>{
  const e=document.createElement(tag);
  if(text!==undefined)e.textContent=text;
  if(className)e.className=className;
  return e;
};
function btn(label,action,item,className,aria){
  const b=node('button',label,className);b.type='button';b.dataset.hfCartItemAction=action;b.dataset.hfCartKey=item.key;
  if(aria)b.setAttribute('aria-label',aria);
  return b;
}
let state=null,busy=false,valid=false,started=false,feedback='Загружаем корзину…',error=false,previousFocus=null;
function nativeClient(){
  const ms=window.ms3;
  return ms?.cartAPI?.get&&ms?.apiClient?.post?ms:null;
}
let lastNotice='';
function syncControls(){
  const enabled=valid&&!busy;
  const loading=feedback==='Загружаем корзину…';
  const key=feedback&&!loading?(error?'error:':'success:')+feedback:'';
  if(!key)lastNotice='';
  if(key&&key!==lastNotice&&window.hfNotify?.(feedback,error?'error':'success'))lastNotice=key;
  document.querySelectorAll('[data-hf-cart-add]').forEach(b=>b.disabled=!enabled);
  if(qtyInput){
    const value=clampCount(qtyInput.value,maxCount);
    qtyInput.disabled=!enabled;qtyInput.max=String(maxCount);
    document.querySelectorAll('[data-hf-pdp-step]').forEach(b=>b.disabled=!enabled||(Number(b.dataset.hfPdpStep)<0?value<=1:value>=maxCount));
  }
  document.querySelectorAll('[data-hf-cart-item-action]').forEach(b=>{
    const item=state?.items.find(x=>x.key===b.dataset.hfCartKey);
    b.disabled=checkoutPage||!enabled||!item||(b.dataset.hfCartItemAction==='inc'&&item.count>=maxCount)||(b.dataset.hfCartItemAction==='dec'&&item.count<=1);
  });
  document.querySelectorAll('[data-hf-checkout-link]').forEach(a=>{
    a.hidden=checkoutPage;
    const canProceed=enabled&&Boolean(state?.items.length);
    if(canProceed){a.removeAttribute('aria-disabled');a.removeAttribute('tabindex');}
    else{a.setAttribute('aria-disabled','true');a.tabIndex=-1;}
  });
  views.forEach(v=>{
    v.setAttribute('aria-busy',String(busy));
    const retry=$(v,'[data-hf-cart-refresh]');
    retry.hidden=valid&&!error||busy;retry.disabled=busy;
    const message=$(v,'[data-hf-cart-feedback]');
    // Keep progress and unrecoverable errors inline; routine messages use the shared stack.
    const inline=Boolean(feedback&&(loading||(error&&!valid)||key!==lastNotice));
    message.setAttribute('aria-live',key&&key===lastNotice?'off':'polite');
    message.textContent=feedback;
    message.classList.toggle('is-error',error);
    message.hidden=!inline;
  });
  if(sticky){sticky.hidden=!valid;document.body.classList.toggle('hf-has-mobile-buy',valid);}
}
function syncPreview(){
  if(!qtyInput)return;
  const n=clampCount(qtyInput.value,maxCount);
  if(sticky){
    const unit=Number(sticky.dataset.hfUnitPrice);
    if(Number.isFinite(unit))$(sticky,'[data-hf-pdp-preview]').textContent=money(unit*n);
    $(sticky,'[data-hf-pdp-count]').textContent='за '+n+' шт.';
  }
  syncControls();
}
function updateHeader(){
  const n=state?.count||0,header=document.getElementById('cart-count');
  if(header){header.hidden=!n;header.textContent=String(n);}
  document.querySelectorAll('[data-hf-cart-mobile-count]').forEach(e=>{e.hidden=!n;e.textContent=' ('+n+')';});
  document.querySelectorAll('[data-action="cart"]').forEach(e=>e.setAttribute('aria-label',n?'Корзина: '+countText(n):'Корзина'));
}
function makeItem(item){
  const el=node('article',undefined,'hf-cart-item');
  const photo=node('a',undefined,'hf-cart-photo');photo.href=productUrl(item.id);photo.setAttribute('aria-label',item.name);
  const img=node('img');img.src=item.thumb?imageUrl(item.thumb)||'/assets/components/minishop3/img/web/ms3_small.png':'/assets/components/minishop3/img/web/ms3_small.png';img.alt='';img.loading='lazy';img.width=100;img.height=100;
  img.addEventListener('error',()=>{if(!img.src.endsWith('/ms3_small.png'))img.src='/assets/components/minishop3/img/web/ms3_small.png';},{once:true});photo.append(img);
  const info=node('div',undefined,'hf-cart-item-info'),title=node('a',item.name,'hf-cart-item-title');title.href=productUrl(item.id);
  const price=node('p',money(item.price)+' / шт.','hf-cart-unit');
  const count=node('div',undefined,'hf-cart-qty');count.setAttribute('role','group');count.setAttribute('aria-label','Количество: '+item.name);
  const minus=btn('−','dec',item,'hf-cart-qty-button','Уменьшить количество '+item.name);
  const value=node('span',String(item.count),'hf-cart-qty-value');
  const plus=btn('+','inc',item,'hf-cart-qty-button','Увеличить количество '+item.name);
  if(checkoutPage){info.append(title,price,node('p',item.count+' шт.','hf-cart-unit'));}
  else{count.append(minus,value,plus);info.append(title,price,count);}
  const side=node('div',undefined,'hf-cart-item-end'),cost=node('strong',money(item.cost),'hf-cart-line-cost');
  const remove=btn('×','remove',item,'hf-cart-remove','Удалить '+item.name);remove.title='Удалить товар';if(!checkoutPage)side.append(remove);side.append(cost);
  el.append(photo,info,side);return el;
}
function render(){
  updateHeader();
  for(const view of views){
    const count=$(view,'[data-hf-cart-count-text]'),empty=$(view,'[data-hf-cart-empty]'),content=$(view,'[data-hf-cart-content]'),list=$(view,'[data-hf-cart-items]');
    if(count)count.textContent=state?countText(state.count):'';
    empty.hidden=!state||state.items.length!==0;
    content.hidden=!state||state.items.length===0;
    list.replaceChildren();
    if(state&&state.items.length){
      const frag=document.createDocumentFragment();
      state.items.forEach(item=>frag.append(makeItem(item)));list.append(frag);
      $(view,'[data-hf-cart-total]').textContent=money(state.total);
    }
  }
  syncControls();
}
function showDrawer(trigger){
  if(drawer.open)return;
  previousFocus=trigger;
  const mobile=document.getElementById('mobile-menu-dialog');
  if(mobile?.open&&typeof mobile.close==='function')mobile.close();
  if(typeof drawer.showModal==='function')drawer.showModal();else drawer.setAttribute('open','');
  document.body.classList.add('hf-cart-open');
  $(drawer,'.hf-cart-close').focus({preventScroll:true});
}
function closeDrawer(){
  if(!drawer.open)return;
  if(typeof drawer.close==='function')drawer.close();else{drawer.removeAttribute('open');onClosed();}
}
function onClosed(){
  document.body.classList.remove('hf-cart-open');
  if(previousFocus?.getClientRects().length)previousFocus.focus({preventScroll:true});
}
drawer.addEventListener('close',onClosed);
drawer.addEventListener('click',e=>{
  if(e.target!==drawer)return;
  const r=drawer.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDrawer();
});
function message(e){
  const text=String(e?.message||'').trim();
  return text&&!/^ms3_/.test(text)&&text.length<=350?text:'Не удалось выполнить запрос к корзине. Попробуйте обновить её.';
}
async function refresh(){
  if(busy)return;
  const ms=nativeClient();
  if(!ms){valid=false;error=true;feedback='Клиент MiniShop3 ещё не готов. Проверьте подключение штатных скриптов и обновите страницу.';syncControls();return;}
  busy=true;error=false;feedback=state?'':'Загружаем корзину…';syncControls();
  try{
    state=cartPayload(await ms.cartAPI.get({include_thumbs:1}));
    valid=true;feedback='';
  }catch(e){valid=false;error=true;feedback=message(e);console.warn('[Hleb-Forma cart] get',e);}
  finally{busy=false;render();}
}
async function mutate(action,data,trigger){
  if(busy||!valid)return;
  const ms=nativeClient();if(!ms){valid=false;error=true;feedback='Корзина недоступна. Обновите страницу.';showDrawer(trigger);syncControls();return;}
  busy=true;error=false;feedback='';syncControls();
  const isAdd=action==='add';
  const focusKey=trigger.dataset.hfCartKey,focusAction=trigger.dataset.hfCartItemAction;
  const focusView=trigger.closest('[data-hf-cart-view]');
  try{
    // CartController accepts include_thumbs in the POST JSON. All quantities/prices/totals come from MS3.
    state=cartPayload(await ms.apiClient.post('/api/v1/cart/'+action,{...data,include_thumbs:1}));
    valid=true;
    if(isAdd){showDrawer(trigger);}
    else if(action==='remove')feedback='Товар удалён из корзины';
  }catch(e){
    console.warn('[Hleb-Forma cart] mutation',e);
    if(isAdd)showDrawer(trigger);
    // An interrupted POST may already have succeeded. Never repeat it automatically.
    // Refresh the authoritative state instead.
    try{state=cartPayload(await ms.cartAPI.get({include_thumbs:1}));valid=true;feedback=message(e)+' Корзина обновлена; проверьте количество.';}
    catch(syncError){valid=false;feedback='Не удалось подтвердить изменение. Обновите корзину перед повторной попыткой.';console.warn('[Hleb-Forma cart] sync',syncError);}
    error=true;
  }finally{
    busy=false;render();
    if(focusView&&focusKey){
      const target=[...focusView.querySelectorAll('[data-hf-cart-item-action]')].find(b=>b.dataset.hfCartKey===focusKey&&b.dataset.hfCartItemAction===focusAction&&!b.disabled);
      if(target)target.focus({preventScroll:true});
      else if(drawer.open)$(drawer,'.hf-cart-close').focus({preventScroll:true});
    }
  }
}
document.addEventListener('click',e=>{
  const checkout=e.target.closest('[data-hf-checkout-link]');
  if(checkout&&(checkoutPage||checkout.getAttribute('aria-disabled')==='true')){e.preventDefault();return;}
  const open=e.target.closest('[data-hf-cart-open],[data-action="cart"]');
  if(open){e.preventDefault();showDrawer(open);if(!busy&&nativeClient())refresh();return;}
  const close=e.target.closest('[data-hf-cart-close]');
  if(close){closeDrawer();return;}
  const retry=e.target.closest('[data-hf-cart-refresh]');
  if(retry){refresh();return;}
  const step=e.target.closest('[data-hf-pdp-step]');
  if(step&&qtyInput&&!step.disabled){
    qtyInput.value=String(clampCount(clampCount(qtyInput.value,maxCount)+Number(step.dataset.hfPdpStep),maxCount));syncPreview();return;
  }
  const add=e.target.closest('[data-hf-cart-add]');
  if(add&&!add.disabled){
    const id=Number(add.dataset.hfCartAdd);
    if(!Number.isSafeInteger(id)||id<=0)return;
    const count=add.hasAttribute('data-hf-cart-use-qty')&&qtyInput?clampCount(qtyInput.value,maxCount):1;
    if(qtyInput&&add.hasAttribute('data-hf-cart-use-qty'))qtyInput.value=String(count);
    mutate('add',{id,count,options:{}},add);return;
  }
  const b=e.target.closest('[data-hf-cart-item-action]');
  if(!b||b.disabled)return;
  const item=state?.items.find(x=>x.key===b.dataset.hfCartKey);
  if(!item)return;
  const action=b.dataset.hfCartItemAction;
  if(action==='remove')mutate('remove',{product_key:item.key},b);
  else if(action==='inc'&&item.count<maxCount)mutate('change',{product_key:item.key,count:item.count+1},b);
  else if(action==='dec'&&item.count>1)mutate('change',{product_key:item.key,count:item.count-1},b);
});
if(qtyInput){
  qtyInput.max=String(maxCount);
  qtyInput.addEventListener('input',syncPreview);
  qtyInput.addEventListener('change',()=>{qtyInput.value=String(clampCount(qtyInput.value,maxCount));syncPreview();});
}
function start(){
  if(started||!nativeClient())return;
  started=true;refresh();
}
// Favorites renders current catalog cards after the initial cart bootstrap.
document.addEventListener('hf:favorites-rendered',()=>{
  document.querySelectorAll('[data-hf-cart-add]').forEach(button=>{
    const id=Number(button.dataset.hfCartAdd),url=sameOrigin(button.dataset.hfCartProductUrl||'');
    if(id>0&&url)productUrls.set(id,url);
  });
  syncControls();
});
document.addEventListener('ms3:ready',start);
document.addEventListener('DOMContentLoaded',start);
window.addEventListener('pageshow',e=>{if(e.persisted&&nativeClient()&&!busy)refresh();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&nativeClient()&&(drawer.open||page)&&!busy)refresh();});
start();
setTimeout(()=>{
  if(started)return;
  if(nativeClient()){start();return;}
  valid=false;error=true;feedback='Не удалось инициализировать MiniShop3. Проверьте штатные скрипты магазина.';syncControls();
},12000);
syncControls();
})();
