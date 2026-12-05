/* Shared stats and sharing for MODX articles and recipes. */
(function(){
'use strict';
const API='/engagement-api';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const fmt=n=>Number(n).toLocaleString('ru-RU');
function validate(value,id){
  if(!value||value.success!==true||value.id!==id||
    !Number.isSafeInteger(value.views)||value.views<0||!Number.isSafeInteger(value.likes)||value.likes<0||
    typeof value.liked!=='boolean'||(value.liked&&value.likes<1)||
    typeof value.csrf!=='string'||!/^[a-f0-9]{64}$/.test(value.csrf))throw Error('Некорректный ответ статистики.');
  return value;
}
async function request(id,action,csrf,liked){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
  const options={method:action?'POST':'GET',credentials:'same-origin',cache:'no-store',redirect:'error',
    headers:{Accept:'application/json'},signal:controller.signal};
  if(action){options.headers['Content-Type']='application/json';options.headers['X-HF-Engagement-CSRF']=csrf;
    options.body=JSON.stringify(action==='like'?{id,action,liked}:{id,action});}
  try{
    const r=await fetch(action?API:API+'?id='+encodeURIComponent(id),options);
    const data=await r.json().catch(()=>null);
    if(!r.ok||data?.success!==true){const e=Error(typeof data?.message==='string'?data.message:'Не удалось загрузить статистику (HTTP '+r.status+').');e.status=r.status;throw e;}
    return validate(data,id);
  }catch(e){
    if(controller.signal.aborted)throw Error('Статистика не ответила вовремя.');
    throw e;
  }finally{clearTimeout(timer);}
}
function mountShare(root){
  const share=$('[data-ar-share]',root),fallback=$('[data-ar-share-fallback]',root),status=$('[data-ar-share-status]',root);
  if(!share||!fallback||!status)return;
  share.disabled=false;
  share.addEventListener('click',async()=>{
    const url=location.origin+location.pathname;fallback.hidden=true;status.textContent='';
    if(typeof navigator.share==='function'){try{await navigator.share({title:document.title,url});return;}catch(e){if(e.name==='AbortError')return;}}
    try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);if(!window.hfNotify?.('Ссылка скопирована','success'))status.textContent='Ссылка скопирована';return;}}catch(e){}
    fallback.hidden=false;const input=$('[data-ar-share-url]',fallback);input.value=url;input.focus();input.select();status.textContent='Скопируйте ссылку вручную.';
  });
}
function mountStats(root){
  if(!root.hasAttribute('data-hf-engagement-enabled'))return;
  const id=Number(root.dataset.resourceId);
  if(!Number.isSafeInteger(id)||id<=0)return;
  const views=$('[data-ar-views]',root),like=$('[data-ar-like]',root),count=$('[data-ar-like-count]',root),
    status=$('[data-hf-engagement-message]',root),retry=$('[data-hf-engagement-retry]',root);
  if(!views||!like||!count||!status||!retry)return;
  let state=null,busy=false,ready=false,viewConfirmed=false;
  function message(text='',canRetry=false){status.textContent=text;status.hidden=!text;retry.hidden=!canRetry;}
  function sync(){
    views.textContent=state?fmt(state.views):'—';count.textContent=state?fmt(state.likes):'—';
    like.setAttribute('aria-pressed',String(state?.liked===true));
    like.setAttribute('aria-label',state?.liked?'Убрать отметку «Нравится»':'Нравится');
    like.disabled=!ready||busy;retry.disabled=busy;
    root.setAttribute('aria-busy',String(busy));
  }
  async function load(countView){
    if(busy)return;
    busy=true;ready=false;message();sync();
    try{
      state=await request(id);
      // GET establishes the browser cookie; POST records a view only on a visible page.
      if(countView&&!viewConfirmed&&document.visibilityState==='visible'){
        state=await request(id,'view',state.csrf);
        viewConfirmed=true;
      }
      ready=true;
    }catch(e){message(e.message||'Не удалось загрузить статистику.',true);}
    finally{busy=false;sync();}
  }
  async function setLiked(){
    if(busy||!ready||!state)return;
    busy=true;message();sync();
    const desired=!state.liked;
    try{state=await request(id,'like',state.csrf,desired);}
    catch(e){
      // Do not blindly resend a possibly committed write. Read the server state instead.
      ready=false;
      try{state=await request(id);ready=true;message(state.liked===desired?'':'Не удалось изменить отметку. Нажмите ещё раз.');}
      catch(ignore){message('Не удалось подтвердить отметку. Повторите загрузку.',true);}
    }finally{busy=false;sync();}
  }
  like.addEventListener('click',setLiked);
  retry.addEventListener('click',()=>load(true));
  // No polling. A return to a tab/bfcache refreshes global counts and the local like state.
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&!busy)load(!viewConfirmed);});
  window.addEventListener('pageshow',e=>{if(e.persisted&&!busy)load(!viewConfirmed);});
  sync();
  if(document.visibilityState==='visible')load(true);
}
for(const root of $$('[data-ar-engagement]')){mountShare(root);mountStats(root);}
})();
