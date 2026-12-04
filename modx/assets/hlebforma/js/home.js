(function(){
'use strict';
const host=document.querySelector('.wide-hero');
if(!host)return;
const scenes=[...host.querySelectorAll('.wide-scene')],dots=[...host.querySelectorAll('[data-wide-dot]')];
let active=0,paused=window.matchMedia('(prefers-reduced-motion: reduce)').matches,timer=null;
const descriptions=["От круглой буханки до ароматного батона — подберите ротанговую корзинку под форму и вес вашего теста.","Для домашней выпечки и профессиональных пекарен. Подберём нужные формы, размеры и количество корзинок.","Природная красота ротанга, выразительная фактура плетения и традиции ремесленного хлебопечения."],captions=["Для красивого домашнего хлеба","Для профессиональных пекарен","Натуральный ротанг"];
const description=host.querySelector('#wide-description'),caption=host.querySelector('.wide-scene-caption');
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const mobileHero=window.matchMedia('(max-width: 640px)');
let textTimer=null;
function show(i){active=mobileHero.matches?0:(i+scenes.length)%scenes.length;scenes.forEach((el,j)=>{el.classList.toggle('current',j===active);el.setAttribute('aria-hidden',String(j!==active));});dots.forEach((el,j)=>{el.classList.toggle('current',j===active);el.setAttribute('aria-current',String(j===active));});
clearTimeout(textTimer);
if(caption)caption.textContent=captions[active];
if(mobileHero.matches||description.textContent===descriptions[active]||reducedMotion.matches){description.textContent=descriptions[active];description.classList.remove('changing');return;}
description.classList.add('changing');
textTimer=setTimeout(()=>{description.textContent=descriptions[active];description.classList.remove('changing');},220);
}
function stop(){if(timer){clearInterval(timer);timer=null;}}
function play(){stop();if(!mobileHero.matches&&!paused&&!reducedMotion.matches&&!document.hidden&&!host.contains(document.activeElement))timer=setInterval(()=>show(active+1),7000);}
dots.forEach((b,i)=>{b.setAttribute('aria-label',`Показать слайд ${i+1} и остановить автопереключение`);b.addEventListener('click',()=>{paused=true;stop();show(i);});});
host.addEventListener('focusin',stop);host.addEventListener('focusout',e=>{if(!host.contains(e.relatedTarget))play();});
document.addEventListener('visibilitychange',play);
const syncMobileHero=()=>{if(mobileHero.matches){stop();show(0);}else{play();}};
if(mobileHero.addEventListener)mobileHero.addEventListener('change',syncMobileHero);else if(mobileHero.addListener)mobileHero.addListener(syncMobileHero);

show(0);play();
})();
