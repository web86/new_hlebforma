(()=>{'use strict';
const $=(selector,root=document)=>root.querySelector(selector);
const mobileMenuNode=$('#mobile-menu-dialog');
const trigger=$('[data-action="menu"]');
if(mobileMenuNode&&trigger){
const mobileMenu=$('#mobile-menu-dialog'),mobileMenuTrigger=$('[data-action="menu"]');
function openMobileMenu(){
  if(mobileMenu.open)return;
  mobileMenu.showModal();
  document.body.classList.add('mobile-menu-open');
  mobileMenuTrigger.setAttribute('aria-expanded','true');
}
function closeMobileMenu(){
  if(mobileMenu.open)mobileMenu.close();
  document.body.classList.remove('mobile-menu-open');
  mobileMenuTrigger.setAttribute('aria-expanded','false');
}
$('#mobile-menu-close').addEventListener('click',closeMobileMenu);
mobileMenu.addEventListener('close',()=>{
  if(!mobileMenu.open){
    document.body.classList.remove('mobile-menu-open');
    mobileMenuTrigger.setAttribute('aria-expanded','false');
  }
});
mobileMenu.addEventListener('cancel',e=>{e.preventDefault();closeMobileMenu()});
mobileMenu.addEventListener('click',e=>{
  if(e.target!==mobileMenu)return;
  const rect=mobileMenu.getBoundingClientRect();
  if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)closeMobileMenu();
});
mobileMenu.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMobileMenu));
window.matchMedia('(min-width: 881px)').addEventListener('change',e=>{if(e.matches)closeMobileMenu()});

mobileMenuTrigger.addEventListener('click',openMobileMenu);
}
const header=$('.header-v3');
if(header){
  const sync=()=>header.classList.toggle('is-scrolled',window.scrollY>8);
  window.addEventListener('scroll',sync,{passive:true});
  window.addEventListener('pageshow',sync);
  sync();
}
const toast=$('#toast');
let timer;
document.querySelectorAll('.header-actions [data-action]:not([data-action="menu"]):not([data-action="compare"]):not([data-action="cart"])').forEach(button=>{
  button.addEventListener('click',()=>{
    if(!toast)return;
    toast.textContent='Эта функция будет доступна после подключения магазина.';
    toast.classList.add('show');
    clearTimeout(timer);
    timer=setTimeout(()=>toast.classList.remove('show'),3300);
  });
});
const subscribe=$('#subscribe');
if(subscribe)subscribe.addEventListener('submit',event=>event.preventDefault());
})();
