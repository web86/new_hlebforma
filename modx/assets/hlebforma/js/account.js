/* Hleb-Forma account — native MiniShop3 customer APIs, no client-side credentials storage. */
(function(){
'use strict';
const root=document.querySelector('[data-hf-account]');
if(!root)return;
const $=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)];
const message=$('[data-hf-account-message]'),retry=$('[data-hf-account-retry]');
const mode=root.dataset.hfAccountMode,params=new URLSearchParams(location.search);
const returnToCheckout=params.get('next')==='checkout';
let resetToken=mode==='reset'?(params.get('token')||''):'';
if(mode==='reset'&&resetToken){try{history.replaceState(history.state,'',location.pathname);}catch(e){}}
const minPassword=Math.max(8,Number(root.dataset.hfPasswordMin)||8);
const profileFields=['first_name','last_name','phone'];
const addressFields=['name','country','index','region','city','street','building','room','entrance','floor','metro','comment'];
const fmt=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2});
const money=n=>n!==null&&n!==undefined&&Number.isFinite(Number(n))?fmt.format(Number(n))+' ₽':'—';
const idOf=x=>Number.isSafeInteger(Number(x))&&Number(x)>0?Number(x):0;
const text=v=>typeof v==='string'||typeof v==='number'?String(v):'';
const date=v=>{
  if(!v)return '';
  const d=/^\d+$/.test(String(v))?new Date(Number(v)*1000):new Date(String(v).replace(' ','T'));
  return Number.isNaN(d.getTime())?'':new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',year:'numeric'}).format(d);
};
function payload(r,fallback){
  if(r?.success!==true){
    const m=text(r?.message).trim(),e=new Error(m&&m.length<=350&&!/^ms3_/.test(m)?m:fallback);
    e.result=r;throw e;
  }
  return r.data??r.object??null;
}
function addressText(a){return [a.country,a.region,a.city,a.street,a.building?'д. '+a.building:'',a.room?'кв. '+a.room:'',a.index].map(text).filter(Boolean).join(', ');}
function element(tag,value,cls){const e=document.createElement(tag);if(value!==undefined)e.textContent=value;if(cls)e.className=cls;return e;}
function button(value,action,id){
  const b=element('button',value,'hf-ac-text-button');b.type='button';b.dataset.hfAcAction=action;if(id)b.dataset.id=String(id);return b;
}
function link(value,url){const a=element('a',value,'text-link');a.href=url;return a;}
function inputData(form,keys){return Object.fromEntries(keys.map(k=>[k,String(form.elements.namedItem(k)?.value||'').trim()]));}
function fill(form,data,keys){for(const k of keys){const input=form.elements.namedItem(k);if(input)input.value=text(data?.[k]);}}
function native(){const m=window.ms3;return m?.customerAPI&&m?.apiClient?.get?m:null;}
let started=false,busy=false,ready=false,customer=null,section='orders',addresses=[],editId=0,orderOffset=0,orderTotal=0,shownOrders=new Set(),authTab='login';
function say(value='',error=false){message.textContent=value;message.hidden=!value;message.classList.toggle('is-error',error);}
function controls(){
  root.setAttribute('aria-busy',String(busy));
  $$('button, input:not([readonly]), textarea').forEach(e=>{e.disabled=!ready||busy;});
  if(mode==='reset'&&!resetToken){const b=$('[data-hf-ac-form="reset"] button[type="submit"]');if(b)b.disabled=true;}
}
function auth(tab){
  authTab=tab;
  $('[data-hf-ac-auth]').hidden=false;
  $('[data-hf-ac-dashboard]').hidden=true;
  for(const f of $$('[data-hf-ac-form="login"],[data-hf-ac-form="register"],[data-hf-ac-form="forgot"]')){
    const active=f.dataset.hfAcForm===tab;
    if(!active)f.querySelectorAll('input[type="password"]').forEach(p=>p.value='');
    f.hidden=!active;
  }
  $$('[data-hf-ac-auth-tab]').forEach(b=>{if(b.hasAttribute('aria-pressed'))b.setAttribute('aria-pressed',String(b.dataset.hfAcAuthTab===tab));});
}
function profile(c){
  customer=c;
  const name=[c.first_name,c.last_name].map(text).filter(Boolean).join(' ')||'Покупатель';
  $('[data-hf-ac-name]').textContent=name;
  $('[data-hf-ac-email]').textContent=text(c.email);
  $('[data-hf-ac-avatar]').textContent=(name[0]||'?').toUpperCase();
  fill($('[data-hf-ac-form="profile"]'),c,[...profileFields,'email']);
  $('[data-hf-ac-email-state]').textContent=c.email_verified_at?'Email подтверждён.':'Email пока не подтверждён.';
  $('[data-hf-ac-verify]').hidden=Boolean(c.email_verified_at);
}
function pickSection(s){
  section=['orders','profile','addresses'].includes(s)?s:'orders';
  $$('[data-hf-ac-panel]').forEach(p=>p.hidden=p.dataset.hfAcPanel!==section);
  $$('[data-hf-ac-section]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.hfAcSection===section)));
}
async function orders(m,append=false){
  const target=$('[data-hf-ac-orders]');
  const offset=append?orderOffset:0;
  const d=payload(await m.customerAPI.getOrders({limit:10,offset}),'Не удалось загрузить заказы.');
  if(!Array.isArray(d?.items)&&!Array.isArray(d?.orders))throw Error('Некорректный список заказов.');
  const rows=d.items??d.orders;
  if(!append){target.replaceChildren();shownOrders.clear();}
  orderTotal=Number(d.total)||0;orderOffset=offset+rows.length;
  if(!rows.length&&!append){
    const empty=element('div',undefined,'hf-ac-empty');
    empty.append(element('h3','У вас пока нет заказов'),element('p','Выберите подходящую корзинку в каталоге.'),link('В каталог ↗','/katalog/'));
    target.append(empty);
  }
  for(const o of rows){
    const id=idOf(o.id);if(!id||shownOrders.has(id))continue;shownOrders.add(id);
    const row=element('article',undefined,'hf-ac-order');
    const info=element('div');info.append(element('strong','Заказ № '+(text(o.num)||'—')),element('small',date(o.createdon)));
    const right=element('div',undefined,'hf-ac-order-end');right.append(element('strong',money(o.cost)),element('span',text(o.status_name)||'Статус уточняется','hf-ac-status'));
    row.append(info,right,button('Подробнее ↗','order',id));target.append(row);
  }
  $('[data-hf-ac-more]').hidden=orderOffset>=orderTotal||!rows.length;
}
function detailRow(target,label,value){if(value===null||value===undefined||value==='')return;const row=element('div');row.append(element('span',label),element('strong',String(value)));target.append(row);}
async function orderDetail(m,id){
  const d=payload(await m.customerAPI.getOrder(id),'Заказ не найден или недоступен.');
  if(!d?.order||idOf(d.order.id)!==id||!Array.isArray(d.products))throw Error('Некорректный ответ о заказе.');
  const target=$('[data-hf-ac-order-detail]'),o=d.order,dialog=$('[data-hf-ac-order-dialog]');
  target.replaceChildren();$('#hf-ac-order-title').textContent='Заказ № '+text(o.num);
  target.append(element('p',[date(o.createdon),text(o.status_name)].filter(Boolean).join(' · '),'hf-ac-hint'));
  const list=element('div',undefined,'hf-ac-detail-items');
  for(const p of d.products){const r=element('div');r.append(element('span',(text(p.name)||'Товар')+' · '+text(p.count)+' шт.'),element('strong',money(p.cost)));list.append(r);}
  target.append(list);
  const totals=element('div',undefined,'hf-ac-detail-costs');
  detailRow(totals,'Доставка',d.delivery?.name);detailRow(totals,'Оплата',d.payment?.name);
  detailRow(totals,'Адрес',d.address?addressText(d.address):'');
  detailRow(totals,'Товары',money(o.cart_cost));detailRow(totals,'Стоимость доставки',money(o.delivery_cost));detailRow(totals,'Итого',money(o.cost));
  target.append(totals,link('Вопрос по заказу ↗','/#contacts'));
  if(typeof dialog.showModal==='function'){if(!dialog.open)dialog.showModal();}else dialog.setAttribute('open','');
}
async function loadAddresses(m){
  const d=payload(await m.apiClient.get('/api/v1/customer/addresses'),'Не удалось загрузить адреса.');
  if(!Array.isArray(d?.items))throw Error('Некорректный список адресов.');
  addresses=d.items.filter(a=>idOf(a.id));renderAddresses();
}
function renderAddresses(){
  const target=$('[data-hf-ac-addresses]');target.replaceChildren();
  if(!addresses.length){target.append(element('p','Сохранённых адресов пока нет. Добавьте адрес для следующих покупок.','hf-ac-hint'));return;}
  for(const a of [...addresses].sort((a,b)=>Number(b.is_default)-Number(a.is_default))){
    const row=element('article',undefined,'hf-ac-address'),head=element('div',undefined,'hf-ac-panel-head');
    head.append(element('strong',text(a.name)||'Адрес'));
    if(Number(a.is_default)===1)head.append(element('span','Основной','hf-ac-status'));
    const actions=element('div',undefined,'hf-ac-actions');
    actions.append(button('Изменить','address-edit',a.id));
    if(Number(a.is_default)!==1)actions.append(button('Сделать основным','address-default',a.id));
    actions.append(button('Удалить','address-delete',a.id));
    row.append(head,element('p',addressText(a)),actions);target.append(row);
  }
}
function openEditor(a){
  editId=a?idOf(a.id):0;
  $('[data-hf-ac-address-title]').textContent=editId?'Редактировать адрес':'Новый адрес';
  const f=$('[data-hf-ac-form="address"]');f.reset();fill(f,a,addressFields);
  $('[data-hf-ac-address-editor]').hidden=false;
  f.elements.namedItem('name').focus();
}
function closeEditor(){$('[data-hf-ac-address-editor]').hidden=true;editId=0;$('[data-hf-ac-form="address"]').reset();}
async function dashboard(m,c){
  $('[data-hf-ac-auth]').hidden=true;$('[data-hf-ac-dashboard]').hidden=false;
  profile(c);pickSection(location.hash==='#profile'?'profile':location.hash==='#addresses'?'addresses':'orders');
  if(section==='addresses')await loadAddresses(m);
  else if(section==='orders')await orders(m);
}
async function run(task){
  if(!ready||busy)return;
  const m=native();if(!m){say('MiniShop3 недоступен. Обновите страницу.',true);return;}
  busy=true;say();controls();
  try{await task(m);}catch(e){
    // Never log payloads, email, passwords or reset tokens.
    if(e.result?.code===401&&customer){customer=null;$('[data-hf-ac-dashboard]').hidden=true;auth('login');say('Сессия завершилась. Войдите снова.',true);}
    else say(e.message||'Не удалось выполнить действие. Попробуйте позже.',true);
  }finally{busy=false;controls();}
}
function checkPassword(f){
  const p=f.elements.namedItem('password').value,c=f.elements.namedItem('password_confirm').value;
  if(p.length<minPassword)throw Error('Пароль должен содержать не менее '+minPassword+' символов.');
  if(p!==c)throw Error('Пароли не совпадают.');
  return p;
}
function clearPasswords(f){f.querySelectorAll('input[type="password"]').forEach(e=>e.value='');}
async function init(){
  if(started||!native())return;
  started=true;busy=true;
  $$('[data-hf-ac-password-hint]').forEach(e=>e.textContent='Минимум '+minPassword+' символов.');
  try{
    if(mode==='reset'){
      if(!resetToken){say('Ссылка восстановления отсутствует. Запросите новое письмо.',true);retry.hidden=false;return;}
      $('[data-hf-ac-reset]').hidden=false;ready=true;say();return;
    }
    const m=native(),d=payload(await m.apiClient.get('/api/v1/customer/me'),'Не удалось проверить сессию.');
    if(typeof d?.authenticated!=='boolean')throw Error('Не удалось проверить сессию покупателя.');
    ready=true;say();
    if(d.authenticated&&idOf(d.customer?.id))await dashboard(m,d.customer);
    else auth('login');
    if(params.get('ms3_email_verified')==='1')say('Email подтверждён. Если необходимо, войдите в личный кабинет.');
  }catch(e){say(e.message||'Не удалось загрузить личный кабинет.',true);retry.hidden=false;}
  finally{busy=false;controls();}
}
root.addEventListener('submit',event=>{
  const f=event.target,kind=f.dataset.hfAcForm;if(!kind)return;
  event.preventDefault();
  if(!ready||busy||!f.reportValidity())return;
  run(async m=>{
    try{
      if(kind==='login'){
        const d=payload(await m.customerAPI.login(f.elements.email.value.trim(),f.elements.password.value),'Не удалось войти. Проверьте email и пароль.');
        clearPasswords(f);
        // The native processor rotates the httpOnly cookie. Reload to synchronize all storefront modules.
        if(!d?.customer&&!d?.token)throw Error('Не удалось подтвердить вход.');
        location.assign(returnToCheckout?'/checkout/':'/account/');
      }else if(kind==='register'){
        const p=checkPassword(f),data=inputData(f,['first_name','last_name','email','phone']);
        data.password=p;data.privacy_accepted=f.elements.privacy_accepted.checked;
        const d=payload(await m.customerAPI.register(data),'Не удалось зарегистрироваться. Если вы уже заказывали, восстановите пароль.');
        clearPasswords(f);f.reset();
        if(d?.email_verification_required){auth('login');say('Регистрация завершена. Проверьте почту и подтвердите email.');}
        else if(d?.token){location.assign(returnToCheckout?'/checkout/':'/account/');}
        else{auth('login');say('Регистрация завершена. Войдите в кабинет.');}
      }else if(kind==='forgot'){
        payload(await m.apiClient.post('/api/v1/customer/forgot-password',{email:f.elements.email.value.trim()}),'Не удалось отправить запрос.');
        say('Если такой email зарегистрирован, на него будет отправлена ссылка для восстановления. Проверьте также папку «Спам».');
      }else if(kind==='reset'){
        if(!resetToken)throw Error('Запросите новую ссылку восстановления.');
        const p=checkPassword(f);
        payload(await m.apiClient.post('/api/v1/customer/reset-password',{token:resetToken,password:p,password_confirm:p}),'Не удалось изменить пароль.');
        resetToken='';clearPasswords(f);f.reset();$('[data-hf-ac-reset]').hidden=true;retry.hidden=false;say('Пароль изменён. Войдите с новым паролем.');
      }else if(kind==='profile'){
        const data=payload(await m.customerAPI.updateProfile(inputData(f,profileFields)),'Не удалось сохранить данные.');
        if(!data?.customer)throw Error('Не удалось подтвердить сохранение.');
        profile(data.customer);say('Данные сохранены.');
      }else if(kind==='address'){
        const data=inputData(f,addressFields);
        const r=editId?await m.customerAPI.updateAddress(editId,data):await m.customerAPI.createAddress(data);
        payload(r,'Не удалось сохранить адрес.');closeEditor();await loadAddresses(m);say('Адрес сохранён.');
      }
    }finally{if(['login','register','reset'].includes(kind))clearPasswords(f);}
  });
});
root.addEventListener('click',event=>{
  const t=event.target.closest('button');if(!t||!ready||busy)return;
  if(t.dataset.hfAcAuthTab){auth(t.dataset.hfAcAuthTab);say();return;}
  if(t.dataset.hfAcSection){
    pickSection(t.dataset.hfAcSection);say();
    if(section==='orders')run(m=>orders(m));
    else if(section==='addresses')run(m=>loadAddresses(m));
    return;
  }
  if(t.hasAttribute('data-hf-ac-logout')){run(async m=>{payload(await m.apiClient.post('/api/v1/customer/logout',{}),'Не удалось выйти.');location.assign('/account/');});return;}
  if(t.hasAttribute('data-hf-ac-reload-orders')){run(m=>orders(m));return;}
  if(t.hasAttribute('data-hf-ac-more')){run(m=>orders(m,true));return;}
  if(t.hasAttribute('data-hf-ac-new-address')){openEditor(null);return;}
  if(t.hasAttribute('data-hf-ac-address-cancel')){closeEditor();return;}
  if(t.hasAttribute('data-hf-ac-order-close')){const d=$('[data-hf-ac-order-dialog]');if(typeof d.close==='function')d.close();else d.removeAttribute('open');return;}
  if(t.hasAttribute('data-hf-ac-verify')){run(async m=>{payload(await m.customerAPI.resendVerificationEmail(),'Не удалось запросить письмо.');say('Запрос отправлен. Проверьте почту.');});return;}
  if(t.hasAttribute('data-hf-ac-password-link')&&customer?.email){run(async m=>{payload(await m.apiClient.post('/api/v1/customer/forgot-password',{email:customer.email}),'Не удалось запросить письмо.');say('Если запрос принят, ссылка придёт на ваш email.');});return;}
  const action=t.dataset.hfAcAction,id=idOf(t.dataset.id);
  if(!id)return;
  if(action==='order'){run(m=>orderDetail(m,id));return;}
  const a=addresses.find(x=>idOf(x.id)===id);if(!a)return;
  if(action==='address-edit'){openEditor(a);return;}
  if(action==='address-delete'){
    if(!confirm('Удалить этот сохранённый адрес?'))return;
    run(async m=>{payload(await m.customerAPI.deleteAddress(id),'Не удалось удалить адрес.');if(editId===id)closeEditor();await loadAddresses(m);say('Адрес удалён.');});
  }else if(action==='address-default'){
    run(async m=>{payload(await m.customerAPI.setDefaultAddress(id),'Не удалось изменить основной адрес.');await loadAddresses(m);say('Основной адрес изменён.');});
  }
});
document.addEventListener('ms3:ready',init);document.addEventListener('DOMContentLoaded',init);
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
init();setTimeout(()=>{if(!started){say('Не удалось инициализировать MiniShop3. Обновите страницу.',true);retry.hidden=false;}},12000);
})();
