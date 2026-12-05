/* Hleb-Forma notifications: one shared presentation layer, no order/auth mutations. */
(function(){
'use strict';
const stack=document.getElementById('hf-toast-stack');
if(!stack)return;
const MAX=4,records=new Map();
let nextId=0;
const popover=typeof stack.showPopover==='function'&&typeof stack.hidePopover==='function';
const titles={success:'Готово',info:'Информация',error:'Ошибка'};
const icons={success:'✓',info:'i',error:'!'};
if(popover)stack.setAttribute('popover','manual');
function activeDialog(){
  // Prefer the native modal top layer. Older browsers use the last open dialog.
  try{const modals=document.querySelectorAll('dialog:modal');if(modals.length)return modals[modals.length-1];}catch(e){}
  const list=document.querySelectorAll('dialog[open]');return list[list.length-1]||null;
}
function isOpen(){
  try{return stack.matches(':popover-open');}catch(e){return false;}
}
function hideTop(){if(popover&&isOpen()){try{stack.hidePopover();}catch(e){}}}
function mount(){
  // The rest of the document is inert while a modal dialog is open. Mount the
  // toast region in that dialog, and use a manual popover above its top layer.
  const parent=activeDialog()||document.body;
  if(stack.parentNode!==parent){hideTop();parent.append(stack);}
  stack.hidden=records.size===0;
  if(!records.size){hideTop();return;}
  if(popover&&!isOpen()){
    try{stack.showPopover();}catch(e){
      // Non-popover fallback still works in the active dialog.
      stack.removeAttribute('popover');
    }
  }
}
function stop(record){
  if(record.timer){clearTimeout(record.timer);record.timer=0;}
}
function remove(record){
  if(!records.has(record.id))return;
  stop(record);records.delete(record.id);
  const hadFocus=record.el.contains(document.activeElement);
  record.el.remove();
  if(hadFocus){
    const target=record.previousFocus;
    if(target?.isConnected&&!target.disabled&&target.getClientRects().length)target.focus({preventScroll:true});
  }
  mount();
}
function pause(record,reason){
  if(!records.has(record.id)||record.paused.has(reason))return;
  if(!record.paused.size&&record.timer){
    record.remaining=Math.max(0,record.remaining-(Date.now()-record.started));
    stop(record);
  }
  record.paused.add(reason);
}
function resume(record,reason){
  record.paused.delete(reason);
  if(!records.has(record.id)||record.paused.size||record.timer)return;
  if(record.remaining<=0){remove(record);return;}
  record.started=Date.now();
  record.timer=setTimeout(()=>remove(record),record.remaining);
}
function duration(kind,text){
  const base=kind==='error'?10000:kind==='info'?6500:5000;
  return Math.max(base,Math.min(16000,2500+text.length*55));
}
function show(value,type='info'){
  if(typeof value!=='string'||!value.trim())return false;
  const text=value.trim().slice(0,1200);
  const kind=type==='error'?'error':type==='success'?'success':'info';
  const same=[...records.values()].find(r=>r.kind===kind&&r.text===text);
  if(same){stop(same);same.remaining=duration(kind,text);resume(same,'duplicate');mount();return true;}
  while(records.size>=MAX){
    // Never displace an error in favour of a less important notice if avoidable.
    const all=[...records.values()],candidate=all.find(r=>r.kind!=='error')||all[0];remove(candidate);
  }
  const el=document.createElement('div');el.className='hf-notification hf-notification--'+kind;
  const mark=document.createElement('span');mark.className='hf-notification-icon';mark.setAttribute('aria-hidden','true');mark.textContent=icons[kind];
  const content=document.createElement('div');content.className='hf-notification-copy';
  const title=document.createElement('strong');title.className='hf-notification-title';title.textContent=titles[kind];
  const body=document.createElement('div');body.className='hf-notification-text';body.setAttribute('role',kind==='error'?'alert':'status');body.setAttribute('aria-atomic','true');
  content.append(title,body);
  const close=document.createElement('button');close.type='button';close.className='hf-notification-close';close.setAttribute('data-hf-toast-close','');close.setAttribute('aria-label','Закрыть уведомление');close.textContent='×';
  el.append(mark,content,close);
  const record={id:++nextId,kind,text,el,timer:0,remaining:duration(kind,text),started:0,paused:new Set(),previousFocus:document.activeElement};
  records.set(record.id,record);
  // Newest first; insert the live region before filling its text.
  stack.prepend(el);mount();body.textContent=text;
  close.addEventListener('click',()=>remove(record));
  el.addEventListener('mouseenter',()=>pause(record,'hover'));
  el.addEventListener('mouseleave',()=>resume(record,'hover'));
  el.addEventListener('focusin',()=>pause(record,'focus'));
  el.addEventListener('focusout',e=>{if(!el.contains(e.relatedTarget))resume(record,'focus');});
  if(document.hidden)pause(record,'hidden');
  resume(record,'initial');
  return true;
}
window.hfNotify=show;
// Keep the shared stack visible and operable across the site's native dialogs.
new MutationObserver(()=>{if(records.size)mount();}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
document.addEventListener('close',()=>{if(records.size)mount();},true);
document.addEventListener('visibilitychange',()=>{for(const r of records.values())document.hidden?pause(r,'hidden'):resume(r,'hidden');});
function bridge(){
  // MS3 UI modules hold this object by reference. Adapt methods, never API calls.
  const objects=new Set([window.ms3Message,window.ms3?.message].filter(o=>o&&typeof o==='object'));
  for(const m of objects){
    if(m.__hfNotificationBridge)continue;
    const originals={};
    for(const k of ['show','success','error','info','warning'])originals[k]=m[k];
    try{
      m.show=function(type,value){if(!show(value,type))return originals.show?.apply(this,arguments);};
      for(const type of ['success','error','info','warning']){
        m[type]=function(value){if(!show(value,type))return originals[type]?.apply(this,arguments);};
      }
      m.__hfNotificationBridge=true;
    }catch(e){/* A third-party frozen notifier can retain its own UI. */}
  }
}
bridge();
document.addEventListener('ms3:ready',bridge);
document.addEventListener('DOMContentLoaded',bridge);
})();
