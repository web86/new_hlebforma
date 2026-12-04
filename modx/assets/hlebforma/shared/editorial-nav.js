/* Shared editorial disclosure navigation: hover, touch and keyboard. */
(function(){
'use strict';
const hover=window.matchMedia('(hover: hover) and (pointer: fine)');
document.querySelectorAll('[data-editorial-nav]').forEach(group=>{
 const trigger=group.querySelector('.editorial-nav-trigger'),menu=group.querySelector('.editorial-submenu');
 if(!trigger||!menu)return;
 const setOpen=open=>{menu.hidden=!open;trigger.setAttribute('aria-expanded',String(open));};
 group.addEventListener('pointerenter',()=>{if(hover.matches)setOpen(true);});
 group.addEventListener('pointerleave',()=>{if(hover.matches&&!group.contains(document.activeElement))setOpen(false);});
 trigger.addEventListener('click',()=>setOpen(menu.hidden));
 group.addEventListener('focusout',e=>{if(!group.contains(e.relatedTarget))setOpen(false);});
 group.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&!menu.hidden){e.preventDefault();setOpen(false);trigger.focus();}
   else if(e.target===trigger&&e.key==='ArrowDown'){e.preventDefault();setOpen(true);menu.querySelector('a')?.focus();}
 });
 document.addEventListener('pointerdown',e=>{if(!group.contains(e.target))setOpen(false);});
 document.addEventListener('hleb-route',()=>setOpen(false));
});
})();
