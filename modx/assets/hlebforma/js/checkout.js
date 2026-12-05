/* Hleb-Forma checkout: only the native MiniShop3 draft/order API changes server state. */
(function(){
'use strict';
const root=document.querySelector('[data-hf-checkout]');
if(!root)return;
const $=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)];
const form=$('[data-hf-co-form]'),submit=$('[data-hf-co-submit]'),calculate=$('[data-hf-co-calculate]');
const feedback=$('[data-hf-co-feedback]'),reload=$('[data-hf-co-reload]'),checkOrder=$('[data-hf-co-check-order]');
const fields=['first_name','last_name','phone','email','country','region','city','index','street','building','room','entrance','floor','metro','text_address','comment','order_comment'];
const addressFields=fields.slice(4,-1),contactFields=fields.slice(0,4),baseRequired=['first_name','phone','email'];
const knownFields=new Set([...fields,'delivery_id','payment_id']);
const allowed=new Set((root.dataset.hfOfflinePayments||'').split(',').map(v=>v.trim()).filter(v=>/^\d+$/.test(v)&&Number(v)>0).map(Number));
const thanksPath='/order-success/';
const uuidPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const fmt=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2});
const money=n=>fmt.format(n)+' ₽';
function sameOrigin(value){
  try{const u=new URL(value,location.origin);return u.origin===location.origin&&/^https?:$/.test(u.protocol)?u:null;}catch(e){return null;}
}
function thanksReady(value){
  const u=value?sameOrigin(value):null;
  return Boolean(u&&u.pathname.replace(/\/+$/,'')===thanksPath.replace(/\/+$/,''));
}
function confirmationUrl(uuid){
  if(typeof uuid!=='string'||!uuidPattern.test(uuid))return '';
  const u=new URL(thanksPath,location.origin);u.searchParams.set('msorder',uuid);return u.href;
}
function native(){const ms=window.ms3;return ms?.orderAPI?.get&&ms?.cartAPI?.get&&ms?.apiClient?.post?ms:null;}
function errorText(result,fallback){
  const s=typeof result?.message==='string'?result.message.trim():'';
  return s&&s.length<=350&&!/^ms3_/.test(s)?s:fallback;
}
function failure(result,fallback){const e=new Error(errorText(result,fallback));e.result=result;return e;}
function payload(result,fallback){if(result?.success!==true||!result.data)throw failure(result,fallback);return result.data;}
function numeric(n){return n!==null&&n!==undefined&&n!==''&&Number.isFinite(Number(n));}
function parseCart(result){
  const d=payload(result,'Не удалось загрузить корзину.');
  if(!Array.isArray(d.items)||!d.status||!numeric(d.status.total_cost)||!Number.isSafeInteger(Number(d.status.total_count))||Number(d.status.total_count)<0)throw Error('Некорректный ответ корзины.');
  const items=d.items.map(p=>{
    if(!p.product_key||!Number.isSafeInteger(Number(p.product_id))||Number(p.product_id)<=0||!Number.isSafeInteger(Number(p.count))||Number(p.count)<1||!numeric(p.cost))throw Error('Некорректная позиция корзины.');
    return {key:String(p.product_key),id:Number(p.product_id),name:String(p.name||'Товар'),count:Number(p.count),cost:Number(p.cost),thumb:typeof p.thumb==='string'?p.thumb:''};
  });
  return {items,total:Number(d.status.total_cost),count:Number(d.status.total_count)};
}
function parseQuote(result){
  const d=payload(result,'MiniShop3 не смог рассчитать стоимость.');
  for(const k of ['cart_cost','delivery_cost','payment_cost','cost'])if(!numeric(d[k]))throw Error('Некорректный расчёт заказа.');
  return {cart:Number(d.cart_cost),delivery:Number(d.delivery_cost),payment:Number(d.payment_cost),total:Number(d.cost)};
}
function cartSignature(c){return JSON.stringify([c.total,c.items.map(x=>[x.key,x.count,x.cost]).sort((a,b)=>a[0].localeCompare(b[0]))]);}
function equalQuote(a,b){return Boolean(a&&b&&['cart','delivery','payment','total'].every(k=>Math.round(a[k]*100)===Math.round(b[k]*100)));}
function eligiblePayments(delivery,payments,allow){const ids=new Set((delivery?.payment_ids||[]).map(Number));return payments.filter(p=>ids.has(p.id)&&allow.has(p.id));}
function needed(delivery){return [...new Set([...baseRequired,...(delivery?.required_fields||[])])];}
function isPickup(delivery){return /самовывоз|pickup/i.test(delivery?.name||'')&&!needed(delivery).some(k=>addressFields.includes(k));}
function element(tag,text,className){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(className)e.className=className;return e;}
let cart=null,order=null,deliveries=[],payments=[],quote=null,quoteKey='',started=false,busy=false,ready=false,locked=false;
let storedDelivery=0,storedPayment=0;
let accountAddresses=[];
async function loadAccount(m){
  // Optional enhancement only; checkout must work if customer endpoints fail.
  try{
    const r=await m.apiClient.get('/api/v1/customer/me');
    if(r?.success!==true)return;
    const d=r.data??r.object;
    if(d?.authenticated===false){$('[data-hf-co-account-login]').hidden=false;return;}
    if(d?.authenticated!==true||!d.customer)return;
    for(const k of contactFields)if(!input(k).value&&typeof d.customer[k]==='string')input(k).value=d.customer[k];
    const a=await m.apiClient.get('/api/v1/customer/addresses');
    if(a?.success!==true||!Array.isArray(a.data?.items))return;
    accountAddresses=a.data.items.filter(x=>Number.isSafeInteger(Number(x.id))&&Number(x.id)>0);
    const select=$('[data-hf-co-saved]');
    for(const addr of accountAddresses){
      const o=document.createElement('option');o.value=String(addr.id);
      o.textContent=[addr.name,addr.city,addr.street,addr.building].filter(Boolean).join(' · ');select.append(o);
    }
    $('[data-hf-co-saved-wrap]').hidden=!accountAddresses.length;
  }catch(e){/* No profile or address data is required for guest checkout. */}
}
function message(text='',isError=false,keep=false){
  const shown=Boolean(text&&window.hfNotify?.(text,isError?'error':'info'));
  feedback.setAttribute('aria-live',shown?'off':'polite');
  feedback.textContent=text;feedback.hidden=!text||(shown&&!keep&&ready&&!locked&&!unsupportedRequired().length);
  feedback.classList.toggle('is-error',isError);
}
function select(name){return Number(form.querySelector('input[name="'+name+'"]:checked')?.value||0);}
function delivery(){return deliveries.find(x=>x.id===select('delivery_id'));}
function payment(){return payments.find(x=>x.id===select('payment_id'));}
function input(k){return form.elements.namedItem(k);}
function fieldValue(k){const el=input(k);return el&& !el.closest('[data-hf-co-extra][hidden]')&&!(addressFields.includes(k)&&$('[data-hf-co-address]').hidden)?String(el.value||'').trim():'';}
function errorField(k,text){
  const e=$$('[data-hf-co-error]').find(x=>x.dataset.hfCoError===k);
  if(e){e.textContent=text;e.hidden=!text;}
  const el=input(k);
  if(el&&el.setAttribute){if(text)el.setAttribute('aria-invalid','true');else el.removeAttribute('aria-invalid');}
}
function clearErrors(){for(const k of knownFields)errorField(k,'');}
function showErrors(result){
  const map=result?.errors||result?.data?.errors;
  if(map&&!Array.isArray(map)&&typeof map==='object'){
    for(const [k,v] of Object.entries(map))if(knownFields.has(k))errorField(k,Array.isArray(v)?v.join(' '):String(v));
  }
  const keys=Array.isArray(result?.data)?result.data:Array.isArray(result?.errors)?result.errors:[];
  for(const k of keys)if(typeof k==='string'&&knownFields.has(k))errorField(k,'Проверьте это поле.');
}
function refreshMethods(container,methods,name,current){
  const target=$(container),frag=document.createDocumentFragment();
  for(const method of methods){
    const label=element('label',undefined,'hf-co-method');
    const radio=element('input');radio.type='radio';radio.name=name;radio.value=String(method.id);radio.required=true;radio.checked=method.id===current;
    const copy=element('span'),title=element('strong',method.name||'Способ');copy.append(title);
    if(method.description)copy.append(element('small',String(method.description)));
    label.append(radio,copy);frag.append(label);
  }
  target.replaceChildren(frag);
}
function syncRequired(){
  const d=delivery(),req=new Set(needed(d));
  $('[data-hf-co-address]').hidden=!d||isPickup(d);
  for(const wrap of $$('[data-hf-co-extra]')){
    const el=wrap.querySelector('input,textarea');wrap.hidden=!req.has(el.name);
  }
  for(const k of fields){
    const el=input(k),hiddenAddress=addressFields.includes(k)&&$('[data-hf-co-address]').hidden;
    el.disabled=hiddenAddress||Boolean(el.closest('[data-hf-co-extra][hidden]'));
    el.required=!el.disabled&&req.has(k);
    const star=$('[data-hf-co-star="'+k+'"]');if(star)star.hidden=!el.required;
  }
}
function renderPayments(preferred){
  const valid=eligiblePayments(delivery(),payments,allowed);
  refreshMethods('[data-hf-co-payments]',valid,'payment_id',valid.some(p=>p.id===preferred)?preferred:(valid[0]?.id||0));
  if(!valid.length)$('[data-hf-co-payments]').append(element('p','Нет доступного офлайн-способа оплаты для этой доставки.','hf-co-hint'));
  syncRequired();
}
function unsupportedRequired(){return needed(delivery()).filter(k=>!knownFields.has(k));}
function addressReady(){
  return needed(delivery()).filter(k=>addressFields.includes(k)).every(k=>fieldValue(k)!=='');
}
function formKey(){
  return JSON.stringify([cart?cartSignature(cart):'',select('delivery_id'),select('payment_id'),addressFields.map(k=>[k,fieldValue(k)])]);
}
function quoteValid(){return Boolean(quote&&quoteKey===formKey());}
function displayQuote(){
  const current=quoteValid()?quote:null;
  $('[data-hf-co-cart-cost]').textContent=money(current?current.cart:cart?.total||0);
  $('[data-hf-co-delivery-cost]').textContent=current?money(current.delivery):'Не рассчитана';
  $('[data-hf-co-payment-row]').hidden=!current||current.payment===0;
  $('[data-hf-co-payment-cost]').textContent=current?money(current.payment):'—';
  $('[data-hf-co-total]').textContent=current?money(current.total):'—';
  $('[data-hf-co-quote-note]').textContent=current?'Стоимость рассчитана MiniShop3.':'Выберите способы доставки и оплаты, заполните необходимые поля и рассчитайте стоимость.';
}
function controls(){
  root.setAttribute('aria-busy',String(busy));
  for(const f of $$('[data-hf-co-fields]'))f.disabled=!ready||busy||locked;
  const configured=ready&&Boolean(delivery()&&payment())&&!unsupportedRequired().length;
  calculate.disabled=!configured||busy||locked||!addressReady();
  const ack=input('test_ack');ack.disabled=!ready||busy||locked;
  submit.disabled=!configured||busy||locked||!quoteValid()||!ack.checked||!thanksReady(root.dataset.hfThanksUrl);
  submit.textContent=busy?'Обрабатываем…':'Оформить тестовый заказ ↗';
}
function invalidate(){quote=null;quoteKey='';displayQuote();controls();}
function renderItems(){
  const target=$('[data-hf-co-items]'),frag=document.createDocumentFragment();
  for(const p of cart.items){
    const row=element('div',undefined,'hf-co-item'),img=element('img');
    try{const u=new URL(p.thumb||'/assets/components/minishop3/img/web/ms3_small.png',location.origin);img.src=/^https?:$/.test(u.protocol)?u.href:'/assets/components/minishop3/img/web/ms3_small.png';}catch(e){img.src='/assets/components/minishop3/img/web/ms3_small.png';}
    img.alt='';img.width=64;img.height=64;img.loading='lazy';
    const info=element('div');info.append(element('strong',p.name),element('small',p.count+' шт.'));
    row.append(img,info,element('strong',money(p.cost)));frag.append(row);
  }
  target.replaceChildren(frag);
}
function normalizeMethods(list){
  if(!Array.isArray(list))throw Error('Некорректный список способов.');
  return list.filter(p=>p&&Number.isSafeInteger(Number(p.id))&&Number(p.id)>0).map(p=>({...p,id:Number(p.id),name:String(p.name||''),description:String(p.description||''),payment_ids:Array.isArray(p.payment_ids)?p.payment_ids:[],required_fields:Array.isArray(p.required_fields)?p.required_fields.filter(k=>typeof k==='string'):[]}));
}
function restoreDraft(d){
  order=d;storedDelivery=Number(d.delivery_id)||0;storedPayment=Number(d.payment_id)||0;
  for(const k of fields){
    const value=d['address_'+k]??d[k]??d.properties?._validated?.[k]??'';
    if(typeof value==='string'||typeof value==='number')input(k).value=String(value);
  }
}
async function persistMethods(ms){
  const d=select('delivery_id'),p=select('payment_id');
  if(!d||!p)throw Error('Выберите доставку и оплату.');
  // Clear an incompatible old payment before changing delivery. Each call uses a fresh backend context.
  if(storedPayment&&storedPayment!==p&&storedDelivery!==d){
    payload(await ms.orderAPI.add('payment_id',''),'Не удалось изменить способ оплаты.');
    storedPayment=0;
  }
  if(storedDelivery!==d){payload(await ms.orderAPI.add('delivery_id',String(d)),'Не удалось выбрать доставку.');storedDelivery=d;}
  if(storedPayment!==p){payload(await ms.orderAPI.add('payment_id',String(p)),'Не удалось выбрать оплату.');storedPayment=p;}
  // Check the actual draft rather than assume event-modified fields were saved.
  const current=payload(await ms.orderAPI.get(),'Не удалось проверить заказ.').order;
  if(!current||Number(current.delivery_id)!==d||Number(current.payment_id)!==p)throw Error('MiniShop3 не подтвердил выбранные способы доставки и оплаты.');
  storedDelivery=d;storedPayment=p;order=current;
}
async function persistFields(ms,keys){
  const values=Object.fromEntries(keys.map(k=>[k,fieldValue(k)]));
  const result=await ms.apiClient.post('/api/v1/order/set',{fields:values});
  const data=payload(result,'Проверьте заполненные поля.');
  if(data.order)order=data.order;
}
async function calculateQuote({saveContact=false}={}){
  if(locked||!ready||!delivery()||!payment()||unsupportedRequired().length||!addressReady())return;
  const ms=native();if(!ms)throw Error('MiniShop3 недоступен.');
  await persistMethods(ms);
  await persistFields(ms,saveContact?fields:addressFields);
  const latest=parseCart(await ms.cartAPI.get({include_thumbs:1}));
  if(!latest.items.length){cart=latest;throw Error('Корзина пуста. Вернитесь в каталог.');}
  cart=latest;renderItems();
  quote=parseQuote(await ms.orderAPI.getCost());quoteKey=formKey();displayQuote();
}
async function runQuote(){
  if(busy||locked||!ready)return;
  if(!delivery()||!payment()||unsupportedRequired().length||!addressReady()){invalidate();return;}
  busy=true;message('');clearErrors();controls();
  try{await calculateQuote();}
  catch(e){invalidate();showErrors(e.result);message(e.message||'Не удалось рассчитать стоимость.',true);}
  finally{busy=false;controls();}
}
async function init(){
  if(started||!native())return;
  started=true;busy=true;controls();
  try{
    const ms=native();
    cart=parseCart(await ms.cartAPI.get({include_thumbs:1}));
    if(!cart.items.length){$('[data-hf-co-empty]').hidden=false;message();return;}
    if(!thanksReady(root.dataset.hfThanksUrl))throw Error('Не настроена страница подтверждения заказа (ms3_order_redirect_thanks_id).');
    if(!allowed.size)throw Error('Не настроены тестовые офлайн-способы оплаты (hf_checkout_offline_payment_ids).');
    const draft=payload(await ms.orderAPI.get(),'Не удалось загрузить заказ.').order;
    if(!draft)throw Error('Черновик заказа не найден.');
    const [d,p]=await Promise.all([
      ms.apiClient.get('/api/v1/delivery/list?include_payments=1&include_required_fields=1'),
      ms.apiClient.get('/api/v1/payment/list')
    ]);
    payments=normalizeMethods(payload(p,'Не удалось загрузить способы оплаты.').items);
    deliveries=normalizeMethods(payload(d,'Не удалось загрузить доставку.').items).filter(m=>eligiblePayments(m,payments,allowed).length>0);
    if(!deliveries.length)throw Error('Нет активной доставки с разрешённым способом оплаты. Проверьте их связь в MiniShop3.');
    restoreDraft(draft);
    await loadAccount(ms);
    refreshMethods('[data-hf-co-deliveries]',deliveries,'delivery_id',deliveries.some(x=>x.id===storedDelivery)?storedDelivery:deliveries[0].id);
    renderPayments(storedPayment);
    renderItems();form.hidden=false;ready=true;message();displayQuote();
    if(unsupportedRequired().length)message('Для этой доставки нужны дополнительные поля: '+unsupportedRequired().join(', ')+'. Проверьте настройки MiniShop3.',true);
    else if(addressReady())await calculateQuote();
  }catch(e){
    showErrors(e.result);message(e.message||'Не удалось подготовить оформление.',true,true);reload.hidden=false;
  }finally{busy=false;controls();}
}
function lockUncertain(uuid,text){
  locked=true;message(text,true);reload.hidden=false;
  const u=confirmationUrl(uuid);if(u){checkOrder.href=u;checkOrder.hidden=false;}
  controls();
}
form.addEventListener('input',e=>{
  if(e.target.name==='test_ack'){controls();return;}
  if(addressFields.includes(e.target.name))invalidate();
  if(knownFields.has(e.target.name))errorField(e.target.name,'');
});
form.addEventListener('change',e=>{
  if(e.target.matches('[data-hf-co-saved]')){
    const addr=accountAddresses.find(a=>String(a.id)===e.target.value);
    if(!addr)return;
    for(const k of addressFields)input(k).value=typeof addr[k]==='string'||typeof addr[k]==='number'?String(addr[k]):'';
    invalidate();runQuote();return;
  }
  if(e.target.name==='delivery_id'){
    const old=select('payment_id');renderPayments(old);clearErrors();invalidate();
    const unsupported=unsupportedRequired();
    message(unsupported.length?'Для этой доставки нужны дополнительные поля: '+unsupported.join(', ')+'.':'',Boolean(unsupported.length));
    if(!unsupported.length)runQuote();
  }else if(e.target.name==='payment_id'){invalidate();runQuote();}
  else if(addressFields.includes(e.target.name)){invalidate();}
  else if(e.target.name==='test_ack')controls();
});
calculate.addEventListener('click',runQuote);
form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(busy||locked||!ready||!quoteValid()||!input('test_ack').checked||!thanksReady(root.dataset.hfThanksUrl)||!form.reportValidity())return;
  if(!eligiblePayments(delivery(),payments,allowed).some(x=>x.id===select('payment_id'))||unsupportedRequired().length)return;
  const ms=native();if(!ms)return;
  const reviewed=quote,reviewedCart=cartSignature(cart);
  busy=true;message('');clearErrors();controls();
  let sent=false,draftUuid=order?.uuid;
  try{
    await calculateQuote({saveContact:true});
    draftUuid=order?.uuid||draftUuid;
    if(!equalQuote(reviewed,quote)||reviewedCart!==cartSignature(cart)){
      message('Состав или стоимость заказа изменились. Проверьте новую сумму и нажмите оформление ещё раз.',true,true);return;
    }
    sent=true;
    const result=await ms.orderAPI.submit();
    if(result?.success===true){
      // Only follow the native same-origin confirmation redirect, never an online-payment URL in staging.
      const u=result.data?.redirect?sameOrigin(result.data.redirect):null;
      const uuid=u?.searchParams.get('msorder')||'';
      if(u&&thanksReady(u.href)&&uuidPattern.test(uuid)){
        locked=true;message('Заказ оформлен. Открываем подтверждение…');location.assign(u.href);return;
      }
      lockUncertain(draftUuid,'MiniShop3 подтвердил отправку, но не вернул ожидаемую ссылку. Проверьте заказ; не оформляйте повторно.');return;
    }
    // A business error can occur after finalization. Retry is allowed only if the same draft still exists.
    showErrors(result);
    const latest=parseCart(await ms.cartAPI.get({include_thumbs:1}));
    const current=payload(await ms.orderAPI.get(),'Не удалось проверить черновик.').order;
    if(!draftUuid||current?.uuid!==draftUuid||!latest.items.length){
      lockUncertain(draftUuid,'Не удалось однозначно подтвердить результат. Проверьте заказ в магазине, не отправляйте его повторно.');return;
    }
    cart=latest;order=current;storedDelivery=Number(current.delivery_id)||0;storedPayment=Number(current.payment_id)||0;renderItems();
    invalidate();message(errorText(result,'Не удалось оформить заказ. Проверьте данные и рассчитайте стоимость снова.'),true);
  }catch(err){
    if(sent)lockUncertain(draftUuid,'Связь прервалась при отправке заказа. Не отправляйте его повторно до проверки результата.');
    else{invalidate();showErrors(err.result);message(err.message||'Не удалось подготовить заказ.',true);}
  }finally{busy=false;controls();}
});
document.addEventListener('ms3:ready',init);
document.addEventListener('DOMContentLoaded',init);
init();
setTimeout(()=>{if(!started){message('Не удалось инициализировать MiniShop3. Обновите страницу и проверьте штатные скрипты.',true);reload.hidden=false;}},12000);
})();
