/* Prototype v3 search UI, hydrated once per open from the MODX/MS3 public index. */
(function(){
'use strict';
const dialog=document.getElementById('hf-search-dialog');
if(!dialog)return;
const API='/search-api',PAGE=10,MAX=500;
const input=dialog.querySelector('#hf-search-input'),status=dialog.querySelector('[data-hf-search-status]'),retry=dialog.querySelector('[data-hf-search-retry]');
const sections=['products','articles'];
const parts=Object.fromEntries(sections.map(k=>[k,{list:dialog.querySelector('[data-hf-search-results="'+k+'"]'),count:dialog.querySelector('[data-hf-search-count="'+k+'"]'),more:dialog.querySelector('[data-hf-search-more="'+k+'"]')}]));
let data=null,loading=false,controller=null,sequence=0,lastFocus=null,visible={products:PAGE,articles:PAGE};
const money=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2});
function node(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
function safeUrl(v){if(typeof v!=='string'||!v.trim())return '';try{const u=new URL(v,location.origin);return u.origin===location.origin&&/^https?:$/.test(u.protocol)?u.href:'';}catch(e){return '';}}
function norm(v){return String(v??'').toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/[–—−]/g,'-').replace(/[×х]/g,'x').replace(/[^\p{L}\p{N}]+/gu,' ').trim();}
function compact(v){return norm(v).replace(/\s/g,'');}
function tokens(v){return norm(v).split(/\s+/).filter(Boolean);}
function matches(row,q){
  const n=norm(q);if(!n)return true;
  const hay=row.hay;
  if(row.sku&&compact(q)===row.sku)return true;
  return tokens(q).every(term=>hay.includes(term));
}
function score(row,q){
  const n=norm(q);
  if(!n)return 0;
  if(row.sku&&compact(q)===row.sku)return 100;
  if(row.titleKey===n)return 80;
  if(row.titleKey.startsWith(n))return 60;
  if(row.titleKey.includes(n))return 40;
  if(row.sku&&row.sku.includes(compact(q)))return 30;
  return 10;
}
function normalize(list,kind){
  if(!Array.isArray(list)||list.length>MAX)throw Error('Поиск вернул некорректный список.');
  const result=[],seen=new Set();
  for(const p of list){
    if(!p||!Number.isSafeInteger(p.id)||p.id<=0||seen.has(p.id)||typeof p.title!=='string'||!p.title.trim())continue;
    const url=safeUrl(p.url);if(!url)continue;
    seen.add(p.id);
    const article=typeof p.article==='string'?p.article:'',titleKey=norm(p.title),sku=compact(article);
    result.push({id:p.id,url,title:p.title,article,sku,titleKey,
      photo:safeUrl(p.photo),price:Number(p.price)||0,spec:typeof p.spec==='string'?p.spec:'',
      description:typeof p.description==='string'?p.description:'',kind:kind==='articles'?(p.kind==='Рецепт'?'Рецепт':'Статья'):'',
      hay:norm([p.title,article,sku,p.spec,p.terms,p.description,p.kind].filter(v=>typeof v==='string').join(' ')),
    });
  }
  return result;
}
function card(p,kind){
  const a=node('a',undefined,'hf-search-result');a.href=p.url;
  if(kind==='products'){
    const img=node('img');img.width=58;img.height=58;img.alt='';img.loading='lazy';img.decoding='async';
    const fallback='/assets/components/minishop3/img/web/ms3_small.png';
    img.src=p.photo||fallback;img.addEventListener('error',()=>{img.src=fallback;},{once:true});a.append(img);
  }else{
    const icon=node('span','✎','hf-search-article-icon');icon.setAttribute('aria-hidden','true');a.append(icon);
  }
  const copy=node('span',undefined,'hf-search-result-copy');copy.append(node('strong',p.title));
  const detail=kind==='products'?[p.article,p.spec].filter(Boolean).join(' · '):[p.kind,p.description].filter(Boolean).join(' · ');
  if(detail)copy.append(node('small',detail));
  if(kind==='products'&&Number.isFinite(p.price)&&p.price>0)copy.append(node('span',money.format(p.price)+' ₽','hf-search-price'));
  a.append(copy);return a;
}
function say(value='',error=false){status.textContent=value;status.classList.toggle('is-error',error);}
function render(){
  if(!data)return;
  const q=input.value.trim();
  let total=0;
  for(const kind of sections){
    const p=parts[kind];
    const rows=data[kind].filter(x=>matches(x,q)).sort((a,b)=>score(b,q)-score(a,q));
    total+=rows.length;
    p.count.textContent=rows.length?'('+rows.length+')':'';
    const frag=document.createDocumentFragment();
    for(const row of rows.slice(0,visible[kind]))frag.append(card(row,kind));
    if(!rows.length)frag.append(node('p',q?'Ничего не найдено.':kind==='articles'?'Пока нет опубликованных статей и рецептов.':'Нет доступных товаров.','hf-search-empty'));
    p.list.replaceChildren(frag);
    p.more.hidden=rows.length<=visible[kind];
    if(!p.more.hidden)p.more.textContent='Показать ещё ('+Math.min(PAGE,rows.length-visible[kind])+')';
  }
  const limited=data.limited?' Показаны первые 500 позиций каждого раздела.':'';
  say((q?'Найдено: '+total:'')+limited);
}
function clearLists(){
  for(const k of sections){parts[k].list.replaceChildren();parts[k].count.textContent='';parts[k].more.hidden=true;}
}
async function load(){
  if(loading)return;
  loading=true;data=null;clearLists();retry.hidden=true;say('Загружаем товары и статьи…');
  dialog.setAttribute('aria-busy','true');
  const id=++sequence,abort=new AbortController();controller=abort;
  const timer=setTimeout(()=>abort.abort(),12000);
  try{
    const r=await fetch(API,{credentials:'same-origin',cache:'no-store',redirect:'error',headers:{Accept:'application/json'},signal:abort.signal});
    const d=await r.json().catch(()=>null);
    if(id!==sequence||!dialog.open)return;
    if(!r.ok||d?.success!==true)throw Error('Не удалось загрузить поиск (HTTP '+r.status+').');
    data={products:normalize(d.products,'products'),articles:normalize(d.articles,'articles'),limited:d.limited===true};
    render();
  }catch(e){
    if(id!==sequence||!dialog.open)return;
    say(abort.signal.aborted?'Поиск не ответил вовремя.':e.message||'Поиск временно недоступен.',true);
    retry.hidden=false;
  }finally{
    clearTimeout(timer);
    if(id===sequence){loading=false;controller=null;dialog.setAttribute('aria-busy','false');}
  }
}
function open(trigger){
  if(dialog.open)return;
  // Do not open a second modal over an active cart, account or mobile menu dialog.
  if(document.querySelector('dialog[open]'))return;
  lastFocus=trigger?.isConnected?trigger:document.activeElement;
  input.value='';visible={products:PAGE,articles:PAGE};
  dialog.showModal();document.body.classList.add('hf-search-open');
  dialog.scrollTop=0;input.focus({preventScroll:true});load();
}
function close(){if(dialog.open)dialog.close();}
dialog.addEventListener('close',()=>{
  ++sequence;controller?.abort();controller=null;loading=false;data=null;
  dialog.setAttribute('aria-busy','false');document.body.classList.remove('hf-search-open');
  clearLists();say();retry.hidden=true;
  if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});lastFocus=null;
});
dialog.querySelector('[data-hf-search-close]').addEventListener('click',close);
retry.addEventListener('click',load);
input.addEventListener('input',()=>{visible={products:PAGE,articles:PAGE};render();});
dialog.addEventListener('click',e=>{
  const more=e.target.closest('[data-hf-search-more]');
  if(!more||!data)return;
  const kind=more.dataset.hfSearchMore;
  if(!sections.includes(kind))return;
  visible[kind]+=PAGE;render();
});
document.querySelectorAll('[data-action="search"]').forEach(b=>{
  b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-controls',dialog.id);
  b.addEventListener('click',()=>open(b));
});
document.addEventListener('keydown',e=>{
  if(e.isComposing||e.repeat||e.altKey||!(e.ctrlKey||e.metaKey)||e.key.toLowerCase()!=='k')return;
  if(!dialog.open&&document.querySelector('dialog[open]'))return;
  e.preventDefault();if(dialog.open)close();else open(document.querySelector('[data-action="search"]'));
});
})();
