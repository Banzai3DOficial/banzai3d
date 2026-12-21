(() => {
 const area=document.querySelector('#projetos');
 if(!area) return;
 const pick=s=>area.querySelector(s);
 const windowEl=pick('.janela-obras'), strip=pick('.trilho'), cards=[...strip.querySelectorAll('.obra')];
 const dots=[...area.querySelectorAll('.marcas-obras button')], pause=pick('#project-pause');
 const modal=pick('#ampliacao'), image=modal.querySelector('img'), close=modal.querySelector('button');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'), compact=matchMedia('(max-width:760px)');
 const hover=matchMedia('(any-hover:hover)');
 const n=cards.length;
 const entry=new IntersectionObserver(([event])=>{
   if(!event.isIntersecting)return;
   entry.disconnect();
   if(!reduce.matches && !document.body.classList.contains('pausado')){
     strip.classList.add('revelar');
     setTimeout(()=>strip.classList.remove('revelar'),800);
   }
 },{threshold:.06});
 entry.observe(windowEl);
 let current=1, paused=reduce.matches, inView=false, timer=0, over=null, focus=null, start=null, block=0;
 function schedule(){
   clearTimeout(timer);
   if(inView && !paused && !document.hidden && !modal.open && !over && !focus && !start)
     timer=setTimeout(()=>go(current+1),7600);
 }
 function resetTilt(card){
   card.classList.remove('segue');
   for(const k of ['--rx','--ry','--fx','--fy','--luz']) card.style.removeProperty(k);
 }
 function highlight(){
   const active=over || focus || cards[current];
   for(const card of cards)card.classList.toggle('em-foco',card===active);
   schedule();
 }
 function go(next,manual=false){
   current=(next+n)%n;
   over=focus=null;
   if(manual)setPause(true);
   cards.forEach((card,i)=>{
     const mid=Math.floor(n/2);
     const pos=(i-current+n+mid)%n-mid;
     const side=Math.max(-2,Math.min(2,pos));
     resetTilt(card);
     card.dataset.pos=side;
     const inactive=Math.abs(pos)>1 || (compact.matches && pos!==0);
     card.tabIndex=inactive?-1:0;
     card.setAttribute('aria-hidden',String(inactive));
     dots[i].setAttribute('aria-pressed',String(i===current));
     if(Math.abs(pos)<=2 && (inView || manual)) loadCover(card);
   });
   pick('.indice').textContent=String(current+1).padStart(2,'0')+' / '+n;
   highlight();
 }
 function loadCover(card){
   const cover=card.querySelector('image[data-src]');
   if(!cover)return;
   cover.setAttribute('href',cover.dataset.src);
   cover.removeAttribute('data-src');
 }
 const near=new IntersectionObserver(([e])=>{
   if(!e.isIntersecting)return;
   near.disconnect();
   for(let j=-2;j<=2;j++) loadCover(cards[(current+j+n)%n]);
 },{rootMargin:'250px'});
 near.observe(windowEl);
 const figure=modal.querySelector('figure'), controls=figure.querySelector('figcaption');
 const [previous,next]=controls.querySelectorAll('button');
 let photos=[],index=0,swipe=null;
 function showPhoto(offset){
   index=(index+photos.length+offset)%photos.length;
   const [src,alt,ratio]=photos[index];
   const poster=ratio==='arte';
   modal.classList.toggle('arte',poster);
   if(ratio)modal.style.setProperty('--ratio',poster?1.25:ratio);
   image.src=src;image.alt=alt;
   controls.querySelector('span').textContent=(index+1)+' / '+photos.length;
 }
 previous.onclick=()=>showPhoto(-1);
 next.onclick=()=>showPhoto(1);
 modal.addEventListener('keydown',e=>{
   if(photos.length<2||!['ArrowRight','ArrowLeft'].includes(e.key))return;
   e.preventDefault();showPhoto(e.key==='ArrowRight'?1:-1);
 });
 figure.addEventListener('touchstart',e=>{
   swipe=e.touches.length===1 && !e.target.closest('button')?e.touches[0]:null;
 },{passive:true});
 figure.addEventListener('touchcancel',()=>{swipe=null});
 figure.addEventListener('touchend',e=>{
   if(!swipe||photos.length<2)return;
   const point=e.changedTouches[0],dx=point.clientX-swipe.clientX,dy=point.clientY-swipe.clientY;
   swipe=null;
   if(Math.abs(dx)>38 && Math.abs(dx)>1.3*Math.abs(dy))showPhoto(dx<0?1:-1);
 },{passive:true});
 function setPause(value){
   paused=value;
   const title=value?'Reproduzir galeria':'Pausar galeria';
   pause.setAttribute('aria-pressed',String(value));pause.setAttribute('aria-label',title);pause.title=title;
   pause.querySelector('path').setAttribute('d',value?'M7 5L18 12 7 19Z':'M8 6v12M16 6v12');
   schedule();
 }
 pause.addEventListener('click',()=>setPause(!paused));
 pick('#project-prev').onclick=()=>go(current-1,true);
 pick('#project-next').onclick=()=>go(current+1,true);
 dots.forEach((button,i)=>button.onclick=()=>go(i,true));
 cards.forEach((card,i)=>{
   card.addEventListener('pointerenter',e=>{
     if(e.pointerType!=='mouse'||compact.matches||!hover.matches||modal.open)return;
     over=card;highlight();
   });
   card.addEventListener('pointermove',e=>{
     if(over!==card||reduce.matches||document.body.classList.contains('pausado'))return;
     const rect=card.getBoundingClientRect();
     const x=e.clientX/rect.width-rect.left/rect.width-.5,y=(e.clientY-rect.top)/rect.height-.5;
     card.classList.add('segue');
     card.style.setProperty('--rx',(-y*13)+'deg');card.style.setProperty('--ry',(x*19)+'deg');
     card.style.setProperty('--fx',x*20+'px');card.style.setProperty('--fy',y*13+'px');
     card.style.setProperty('--luz',(50+x*57)+'%');
   });
   card.addEventListener('pointerleave',()=>{if(over===card){over=null;resetTilt(card);highlight()}});
   card.onfocus=()=>{if(card.matches(':focus-visible')){focus=card;highlight()}};
   card.onblur=()=>{focus=null;highlight()};
   card.addEventListener('click',e=>{
     if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
     if(!modal.showModal)return;
     e.preventDefault();
     if(performance.now()<block)return;
     if(compact.matches && i!==current){go(i,true);return}
     photos=card.dataset.fotos?JSON.parse(card.dataset.fotos):[[card.href,card.dataset.name+' — apresentação original da BANZAI 3D']];
     modal.classList.toggle('album',!!card.dataset.fotos);
     const view=card.querySelector('svg.recorte image');
     const ratio=Number(view.getAttribute('width'))/Number(view.getAttribute('height'));
     modal.style.setProperty('--ratio',ratio);
     controls.hidden=photos.length<2;
     index=0;showPhoto(0);
     pick('#nome-ampliado').textContent=card.dataset.name;
     modal.showModal();modal.scrollTop=0;schedule();
   });
 });
 close.onclick=()=>modal.close();
 modal.addEventListener('click',e=>{
   if(e.target!==modal)return;
   const box=modal.getBoundingClientRect();
   if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)modal.close();
 });
 modal.onclose=()=>{over=null;swipe=null;image.removeAttribute('src');highlight()};
 area.addEventListener('keydown',e=>{
   if(modal.open||!['ArrowRight','ArrowLeft'].includes(e.key))return;
   e.preventDefault();
   const focused=cards.indexOf(document.activeElement);
   go((focused>=0?focused:current)+(e.key==='ArrowRight'?1:-1),true);
   if(focused>=0)cards[current].focus({preventScroll:true});
 });
 windowEl.addEventListener('touchstart',e=>{
   start=e.touches.length===1?e.touches[0]:null;schedule();
 },{passive:true});
 windowEl.addEventListener('touchend',e=>{
   if(!start)return;
   const point=e.changedTouches[0],dx=point.clientX-start.clientX,dy=point.clientY-start.clientY;
   start=null;
   if(Math.abs(dx)>38 && Math.abs(dx)>1.3*Math.abs(dy)){block=performance.now()+360;go(current+(dx<0?1:-1),true)}
   else schedule();
 },{passive:true});
 windowEl.addEventListener('touchcancel',()=>{start=null;schedule()});
 compact.addEventListener('change',()=>go(current));
 reduce.addEventListener('change',()=>{if(reduce.matches)setPause(true);go(current)});
 document.addEventListener('visibilitychange',schedule);
 setPause(paused);go(current);
 new IntersectionObserver(([entry])=>{inView=entry.intersectionRatio>.5;schedule()},{threshold:[0,.5,.6]}).observe(windowEl);
})();
