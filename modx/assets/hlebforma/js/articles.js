/* Editorial UI, independent from native cart/auth. */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const node=(tag,text,cls)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;};
const safeUrl=(value)=>{try{const u=new URL(value,location.href);return /^https?:$/.test(u.protocol)&&u.origin===location.origin?u.href:'';}catch(e){return '';}};
const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
for(const root of $$('[data-hf-article-list]')){
  const filters=$$('[data-ar-filter]',root),tiles=$$('[data-article-category]',root),count=$('[data-ar-count]',root),empty=$('[data-ar-empty]',root);
  const filter=key=>{let n=0;for(const b of filters)b.setAttribute('aria-pressed',String(b.dataset.arFilter===key));for(const p of tiles){p.hidden=key!=='all'&&p.dataset.articleCategory!==key;if(!p.hidden)n++;}if(count)count.textContent='Материалов: '+n;if(empty)empty.hidden=n>0;};
  filters.forEach(b=>b.addEventListener('click',()=>filter(b.dataset.arFilter)));filter('all');
}
for(const root of $$('[data-hf-article]')){
  const content=$('[data-ar-body]',root),finder=$('[data-ar-finder]',root),table=$('[data-ar-table]',root);
  if(content&&finder){const first=$('section',content);if(first&&first.parentElement===content)first.after(finder);}
  const toc=$('[data-ar-toc]',root),links=$('[data-ar-toc-links]',root);
  if(content&&toc&&links){
    const headings=$$('h2',content).filter(h=>!finder?.contains(h));
    if(finder){const first=headings[0];headings.splice(first?1:0,0,$('h2',finder));}
    const existing=new Set($$('[id]').map(e=>e.id));
    headings.filter(Boolean).forEach((h,i)=>{
      const section=h.closest('section'),target=h.id?h:section?.id?section:h;
      if(!target.id||document.getElementById(target.id)!==target){let key='hf-article-section-'+(i+1);while(existing.has(key))key+='x';target.id=key;existing.add(key);}
      const a=node('a',h.textContent.trim());a.href='#'+encodeURIComponent(target.id);links.append(a);
    });toc.hidden=!links.children.length;
  }
  if(finder&&table){
    const weight=$('[data-ar-weight]',finder),shape=$('[data-ar-shape]',finder),match=$('[data-ar-match]',finder),out=$('[data-ar-recommend]',finder);
    const rows=$$('[data-ar-candidate]',table).map(r=>({min:Number(r.dataset.min),max:Number(r.dataset.max),shape:r.dataset.shape,title:r.dataset.title,photo:safeUrl(r.dataset.photo),price:Number(r.dataset.price),url:safeUrl($('a',r)?.href),sku:$('a',r)?.textContent||'',weight:r.cells[2]?.textContent||'',priceText:r.cells[4]?.textContent||''})).filter(p=>p.url&&p.price>0&&(p.min>0||p.max>0));
    function rank(p,w){const exact=p.min>0&&p.max>0&&p.min<=w&&w<=p.max;const distance=p.min>0&&p.max>0?Math.max(p.min-w,w-p.max,0):Math.abs((p.min||p.max)-w);return {p,exact,distance};}
    function render(){
      const w=Number(weight.value);out.replaceChildren();
      if(!Number.isFinite(w)||w<1||w>100000){match.textContent='Укажите вес теста от 1 до 100 000 г.';return;}
      const ranked=rows.filter(p=>!shape.value||p.shape===shape.value).map(p=>rank(p,w)).sort((a,b)=>Number(b.exact)-Number(a.exact)||a.distance-b.distance||a.p.price-b.p.price);
      const exact=ranked.filter(r=>r.exact),items=(exact.length?exact:ranked).slice(0,3);
      match.textContent=items.length?(exact.length?'Модели с указанной вместимостью, соответствующей вашему весу.':'Точного совпадения нет. Ближайшие модели по данным каталога — сравните вместимость и уточните выбор.'):'Нет моделей с известной вместимостью для выбранной формы.';
      for(const {p} of items){const article=node('article',undefined,'ar-product'),link=node('a');link.href=p.url;const img=node('img');img.alt=p.title;img.loading='lazy';img.src=p.photo||'/assets/components/minishop3/img/web/ms3_small.png';link.append(img,node('span',p.sku,'ar-kicker'),node('strong',p.title));const price=node('div',undefined,'ar-price');price.append(node('b',p.priceText));const btn=node('a','Подробнее ↗','button button-outline btn btn-outline');btn.href=p.url;article.append(link,node('p',p.weight+' теста'),price,btn);out.append(article);}
    }
    weight.addEventListener('input',render);shape.addEventListener('change',render);render();
  }
  for(const slider of $$('[data-ar-slider]',root)){
    const slides=$$('[data-ar-slide]',slider),toggle=$('[data-ar-toggle]',slider),status=$('[data-ar-slider-status]',slider);
    if(slides.length<2||!toggle)continue;
    let active=0,playing=!reduced(),touch=null,timer=0;
    function show(index,direction=1,announce=false){
      const previous=active;active=(index+slides.length)%slides.length;
      slides.forEach((s,i)=>{const on=i===active;s.removeAttribute('data-motion');s.dataset.active=String(on);s.toggleAttribute('inert',!on);if(on)s.removeAttribute('aria-hidden');else s.setAttribute('aria-hidden','true');if(previous!==active&&!reduced()){const dir=direction<0?'prev':'next';if(on)s.dataset.motion='enter-'+dir;else if(i===previous)s.dataset.motion='exit-'+dir;}});
      if(announce&&status)status.textContent='Товар '+(active+1)+' из '+slides.length;
    }
    function start(){clearInterval(timer);toggle.hidden=false;toggle.textContent=playing?'Ⅱ':'▶';toggle.setAttribute('aria-label',playing?'Приостановить смену товаров':'Возобновить смену товаров');if(!playing)return;timer=setInterval(()=>{const rect=slider.getBoundingClientRect();if(document.hidden||touch||slider.contains(document.activeElement)||rect.bottom<=0||rect.top>=innerHeight||(matchMedia('(hover:hover)').matches&&slider.matches(':hover')))return;show(active+1);},5000);}
    toggle.addEventListener('click',()=>{playing=!playing;start();});
    slider.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();if(e.target.closest('[data-ar-slide]'))toggle.focus();const dir=e.key==='ArrowLeft'?-1:1;show(active+dir,dir,true);start();});
    slider.addEventListener('touchstart',e=>{if(e.touches.length===1&&e.target.closest('.ar-slides'))touch={x:e.touches[0].clientX,y:e.touches[0].clientY};},{passive:true});
    slider.addEventListener('touchend',e=>{if(!touch)return;const t=touch;touch=null;if(!e.changedTouches.length)return;const dx=e.changedTouches[0].clientX-t.x,dy=e.changedTouches[0].clientY-t.y;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4){if(e.cancelable)e.preventDefault();const dir=dx<0?1:-1;show(active+dir,dir,true);start();}},{passive:false});
    slider.addEventListener('touchcancel',()=>{touch=null;},{passive:true});start();
  }
  const engagement=$('[data-ar-engagement]',root);
  if(!engagement)continue;
  const key='hf.article.engagement.v1:'+engagement.dataset.resourceId,views=$('[data-ar-views]',engagement),like=$('[data-ar-like]',engagement),count=$('[data-ar-like-count]',engagement),share=$('[data-ar-share]',engagement),fallback=$('[data-ar-share-fallback]',engagement),copyStatus=$('[data-ar-share-status]',engagement);
  let state={views:0,liked:false},available=true;
  function load(){try{const p=JSON.parse(localStorage.getItem(key)||'{}');state={views:Number.isSafeInteger(p.views)&&p.views>=0?p.views:0,liked:p.liked===true};}catch(e){available=false;}}
  function save(){try{localStorage.setItem(key,JSON.stringify(state));}catch(e){available=false;}}
  function sync(){views.textContent=available?state.views.toLocaleString('ru-RU'):'—';count.textContent=available?(state.liked?'1':'0'):'—';like.setAttribute('aria-pressed',String(available&&state.liked));like.disabled=!available;}
  load();if(available){state.views=Math.min(Number.MAX_SAFE_INTEGER,state.views+1);save();}sync();share.disabled=false;
  like.addEventListener('click',()=>{load();if(available){state.liked=!state.liked;save();}sync();});
  share.addEventListener('click',async()=>{
    const url=location.origin+location.pathname;fallback.hidden=true;copyStatus.textContent='';
    if(typeof navigator.share==='function'){try{await navigator.share({title:document.title,url});return;}catch(e){if(e.name==='AbortError')return;}}
    try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);if(!window.hfNotify?.('Ссылка скопирована','success'))copyStatus.textContent='Ссылка скопирована';return;}}catch(e){}
    fallback.hidden=false;const input=$('[data-ar-share-url]',fallback);input.value=url;input.focus();input.select();copyStatus.textContent='Скопируйте ссылку вручную.';
  });
}
})();
