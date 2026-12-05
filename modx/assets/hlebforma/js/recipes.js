/* Native MODX recipe pages. Server renders the original quantities and one product. */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const fmt=n=>Number(n).toLocaleString('ru-RU',{maximumFractionDigits:1});
const node=(tag,text,cls)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;};
const safeUrl=v=>{if(!v)return '';try{const u=new URL(v,location.href);return /^https?:$/.test(u.protocol)&&u.origin===location.origin?u.href:'';}catch(e){return '';}};
// Largest remainder at 0.1 g: the displayed amounts sum to the requested weight.
function scale(amounts,target){
  if(!Number.isFinite(target)||target<250||target>2000||!amounts.length||amounts.some(n=>!Number.isFinite(n)||n<=0))return null;
  const base=amounts.reduce((a,b)=>a+b,0),units=Math.round(target*10);
  const rows=amounts.map((n,i)=>{const exact=n/base*units,whole=Math.floor(exact);return {i,whole,frac:exact-whole};});
  let remaining=units-rows.reduce((s,r)=>s+r.whole,0);
  const ranked=rows.slice().sort((a,b)=>b.frac-a.frac||a.i-b.i);
  for(let i=0;i<remaining;i++)ranked[i].whole++;
  return rows.map(r=>r.whole/10);
}
function pick(products,w){
  return products.map(p=>({p,exact:p.min>0&&p.max>0&&p.min<=w&&w<=p.max,distance:p.min>0&&p.max>0?Math.max(p.min-w,w-p.max,0):Math.abs((p.min||p.max)-w)}))
    .sort((a,b)=>Number(b.exact)-Number(a.exact)||a.distance-b.distance||a.p.price-b.p.price||a.p.id-b.p.id)[0]||null;
}
function productCard(p){
  const el=node('article',undefined,'rc-product'),link=node('a');link.href=p.url;
  const img=node('img');img.src=p.photo||'/assets/components/minishop3/img/web/ms3_small.png';img.alt=p.title;img.loading='lazy';
  link.append(img,node('span',p.sku,'rc-kicker'),node('strong',p.title));el.append(link);
  if(p.weight)el.append(node('p',p.weight+' теста'));
  const price=node('div',undefined,'rc-price');if(p.oldPrice>p.price)price.append(node('del',p.oldPriceText));price.append(node('b',p.priceText));
  const button=node('a','Подробнее ↗','button button-dark btn btn-primary');button.href=p.url;el.append(price,button);return el;
}
for(const root of $$('[data-hf-recipe-list]')){
  const filters=$$('[data-rc-filter]',root),count=$('[data-rc-count]',root);
  if(!count)continue;
  function update(){let n=0;for(const tile of $$('.rc-tile',root)){tile.hidden=!filters.every(f=>f.value==='all'||tile.getAttribute('data-rc-'+f.dataset.rcFilter)===f.value);if(!tile.hidden)n++;}count.textContent=n?'Рецептов: '+n:'Нет рецептов по выбранным фильтрам';}
  filters.forEach(f=>f.addEventListener('change',update));update();
}
for(const root of $$('[data-hf-recipe]')){
  const steps=$('[data-rc-steps]',root);
  if(steps){$$('h2',steps).forEach((h,i)=>{const title=h.textContent.trim(),label=node('label',undefined,'rc-step-title'),input=node('input');input.type='checkbox';input.setAttribute('aria-label','Отметить этап: '+title);label.append(input,node('span',String(i+1).padStart(2,'0'),'rc-step-num'),node('strong',title));h.replaceChildren(label);});}
  const form=$('[data-rc-scale]',root);
  if(!form)continue;
  const input=$('[data-rc-weight]',form),grams=$$('[data-rc-grams]',root),amounts=grams.map(e=>Number(e.dataset.rcGrams)),status=$('[data-rc-scale-status]',root),display=$('[data-rc-weight-display]',root);
  const panel=$('[data-rc-baskets]',root),info=$('[data-rc-basket-info]',root),note=$('[data-rc-basket-note]',root);
  const products=$$('[data-rc-candidate]',root).map(el=>{const d=el.dataset;return {id:Number(d.id),title:d.title,url:safeUrl(d.url),photo:safeUrl(d.photo),sku:d.sku,min:Number(d.min),max:Number(d.max),weight:d.weight,price:Number(d.price),priceText:d.priceText,oldPrice:Number(d.oldPrice),oldPriceText:d.oldPriceText};}).filter(p=>p.url&&Number.isFinite(p.price)&&p.price>0&&(p.min>0||p.max>0));
  function apply(w,announce){
    const values=scale(amounts,w);if(!values)return false;
    grams.forEach((el,i)=>el.textContent=fmt(values[i])+' г');display.textContent=fmt(w)+' г';
    const result=pick(products,w);info.textContent=info.dataset.shapeLabel+' форма · '+fmt(w)+' г теста';panel.replaceChildren();
    note.textContent=result?.exact?'Подходит по указанной вместимости.':result?'Точного совпадения нет. Ближайшая модель — проверьте вместимость.':'Подходящая модель пока не найдена.';
    if(result)panel.append(productCard(result.p));
    status.textContent=announce?'Вес пересчитан. Время расстойки и выпечки уточняйте по состоянию теста.':'';
    return true;
  }
  form.addEventListener('submit',e=>{e.preventDefault();if(input.reportValidity())apply(Number(input.value),true);});
  $('[data-rc-reset]',root)?.addEventListener('click',()=>{input.value=form.dataset.baseWeight;apply(Number(input.value),false);});
  $('[data-rc-print]',root)?.addEventListener('click',()=>window.print());
}
})();
