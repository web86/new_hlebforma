/* Hleb-Forma product gallery; no cart or review simulation. */
(function(){
'use strict';
function wrapIndex(index,count){
  if(!Number.isInteger(count)||count<1)return 0;
  return ((index%count)+count)%count;
}
function isSwipe(dx,dy){return Math.abs(dx)>=45&&Math.abs(dx)>Math.abs(dy)*1.3;}
(function init(){
  const root=document.querySelector('[data-hf-product]');
  if(!root)return;
  const gallery=root.querySelector('[data-pdp-gallery]');
  if(gallery){
    const stage=gallery.querySelector('[data-pdp-stage]');
    const size=gallery.querySelector('[data-pdp-size]');
    const image=gallery.querySelector('[data-pdp-image]');
    const zoom=gallery.querySelector('[data-pdp-zoom]');
    const caption=gallery.querySelector('[data-pdp-caption]');
    const thumbs=[...gallery.querySelectorAll('[data-pdp-thumb]')];
    const steps=[...gallery.querySelectorAll('[data-pdp-step]')];
    const dialog=gallery.querySelector('[data-pdp-lightbox]');
    const full=gallery.querySelector('[data-pdp-full]');
    const fullCaption=gallery.querySelector('[data-pdp-full-caption]');
    let active=0,start=null,lastSwipe=0;
    const title=image?.alt||'Фото товара';
    function select(index){
      if(!thumbs.length)return;
      active=wrapIndex(index,thumbs.length);
      const item=thumbs[active],isSize=item.dataset.pdpKind==='size';
      const label=item.dataset.pdpLabel||'Фото товара';
      if(size)size.hidden=!isSize;
      if(zoom)zoom.hidden=isSize;
      if(!isSize&&image&&zoom){
        const url=item.getAttribute('href');
        if(url&&image.getAttribute('src')!==url)image.src=url;
        image.alt=active===0?title:label+' — '+title;
        if(url)zoom.href=url;
        zoom.setAttribute('aria-label','Увеличить: '+label);
      }
      if(caption)caption.textContent=label;
      thumbs.forEach((thumb,i)=>{
        if(i===active)thumb.setAttribute('aria-current','true');
        else thumb.removeAttribute('aria-current');
      });
    }
    if(thumbs.length){
      thumbs.forEach((thumb,index)=>{
        thumb.hidden=false;
        thumb.addEventListener('click',event=>{
          if(thumb.tagName==='A'&&(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey))return;
          event.preventDefault();select(index);
        });
      });
      select(0);
    }
    if(thumbs.length>1){
      steps.forEach(step=>{
        step.hidden=false;
        step.addEventListener('click',()=>select(active+Number(step.dataset.pdpStep)));
      });
      gallery.addEventListener('keydown',event=>{
        if(dialog?.open||event.altKey||event.ctrlKey||event.metaKey)return;
        if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
        event.preventDefault();select(active+(event.key==='ArrowLeft'?-1:1));
      });
      stage.addEventListener('touchstart',event=>{
        if(event.touches.length!==1){start=null;return;}
        const t=event.touches[0];start={x:t.clientX,y:t.clientY};
      },{passive:true});
      stage.addEventListener('touchend',event=>{
        if(!start)return;
        const t=event.changedTouches[0];const dx=t.clientX-start.x,dy=t.clientY-start.y;start=null;
        if(isSwipe(dx,dy)){lastSwipe=Date.now();select(active+(dx<0?1:-1));}
      },{passive:true});
      stage.addEventListener('touchcancel',()=>{start=null;},{passive:true});
    }
    if(zoom){
      zoom.addEventListener('click',event=>{
        if(Date.now()-lastSwipe<350){event.preventDefault();return;}
        if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
        if(typeof dialog?.showModal!=='function')return;
        event.preventDefault();
        full.src=zoom.href;full.alt=image.alt;fullCaption.textContent=caption.textContent;
        if(!dialog.open)dialog.showModal();
      });
      if(dialog){
        dialog.querySelector('[data-pdp-close]').addEventListener('click',()=>dialog.close());
        dialog.addEventListener('click',event=>{
          if(event.target!==dialog)return;
          const r=dialog.getBoundingClientRect();
          if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
        });
        dialog.addEventListener('close',()=>{full.removeAttribute('src');zoom.focus({preventScroll:true});});
      }
    }
  }
  const share=root.querySelector('[data-pdp-share]');
  const shareDialog=root.querySelector('[data-pdp-share-dialog]');
  if(share&&shareDialog){
    const url=share.dataset.pdpUrl,title=share.dataset.pdpTitle;
    const enc=encodeURIComponent;
    shareDialog.querySelector('[data-pdp-whatsapp]').href='https://wa.me/?text='+enc(title+'\n'+url);
    shareDialog.querySelector('[data-pdp-telegram]').href='https://t.me/share/url?url='+enc(url)+'&text='+enc(title);
    shareDialog.querySelector('[data-pdp-email]').href='mailto:?subject='+enc(title)+'&body='+enc(title+'\n'+url);
    const status=shareDialog.querySelector('[data-pdp-share-status]'),input=shareDialog.querySelector('input');
    function shareNotice(text,type='success',keep=false){
      const shown=Boolean(window.hfNotify?.(text,type));
      status.setAttribute('aria-live',shown?'off':'polite');
      status.textContent=shown&&!keep?'':text;
    }
    share.hidden=false;
    function closeShare(){
      if(typeof shareDialog.close==='function'&&shareDialog.open)shareDialog.close();
      else shareDialog.removeAttribute('open');
      share.focus({preventScroll:true});
    }
    share.addEventListener('click',()=>{
      status.textContent='';
      if(shareDialog.open)return;
      if(typeof shareDialog.showModal==='function')shareDialog.showModal();else shareDialog.setAttribute('open','');
    });
    shareDialog.querySelector('[data-pdp-share-close]').addEventListener('click',closeShare);
    shareDialog.addEventListener('click',event=>{
      if(event.target!==shareDialog)return;
      const r=shareDialog.getBoundingClientRect();
      if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closeShare();
    });
    shareDialog.querySelector('[data-pdp-copy]').addEventListener('click',async()=>{
      try{
        if(typeof navigator.clipboard?.writeText==='function'){
          await navigator.clipboard.writeText(url);shareNotice('Ссылка скопирована');return;
        }
      }catch(e){/* manual copy fallback */}
      input.focus();input.select();
      let copied=false;
      try{copied=document.execCommand('copy');}catch(e){}
      shareNotice(copied?'Ссылка скопирована':'Ссылка выделена. Скопируйте её вручную.',copied?'success':'info',!copied);
    });
  }
})();
})();
