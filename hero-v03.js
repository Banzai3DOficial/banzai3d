(() => {
  const scene = document.querySelector('#inicio');
  const sticky = scene.querySelector('.hero-sticky');

  const button = sticky.querySelector('.motion-toggle');
  const menu = document.querySelector('#menu');
  const nav = document.querySelector('#navegacao');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 900px)');
  document.documentElement.classList.add('js');

  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  }
  menu.onclick = () => setMenu(menu.getAttribute('aria-expanded') !== 'true');
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('focusin', event => {
    if (!nav.contains(event.target) && !menu.contains(event.target)) setMenu(false);
  });
  narrow.addEventListener('change', () => setMenu(false));

  const ribbons = sticky.querySelector('.filamentos');
  const progress = sticky.querySelector('.progress span');
  const copy = sticky.querySelector('.hero-copy');
  const clamp = x => Math.min(1,Math.max(0,x));
  const smooth = x => clamp(x)**2*(3-2*clamp(x));

  // Dividimos as curvas em duas superfícies de cada lado. A geometria só
  // muda com o tamanho da tela. A rolagem desloca os grupos inteiros.
  function ribbon(side, compact) {
    const id='ouro'+side;
    const lines=compact ? 35 : 64;
    const start=side ? 160 : 71;
    const base=206;
    let bands='';
    for (let j=0;j<2;j++) {
      let paths='';
      for(let i=0;i<lines;i++){
        const t=i/(lines-1);
        const a=t*Math.PI;
        const y=start+275*t-32;
        const ridge=base+100*Math.cos(a+.36);
        const mid=base+24+68*Math.cos(a+.26);
        const bright=Math.pow(Math.sin(2.15*a+.33),12);
        const weight=(.7+bright*1.25).toFixed(2);
        const alpha=(.22+.44*bright+.1*Math.sin(a)).toFixed(2);
        const pts=[-40,y,100,y-126-30*t,130+76*t,ridge,300,mid,470-76*t,2*mid-ridge,485,base+60*t,640,base];
        const q=pts.map(x=>x.toFixed(1));
        paths+='<path d="M'+q.slice(0,2).join(' ')+'C'+q.slice(2).join(' ')+'" opacity="'+alpha+'" stroke-width="'+weight+'"/>';
      }
      bands+='<g class="cortina c'+j+'">'+paths+'</g>';
    }
    let seed=309+72*side;
    const rand=()=> (seed=seed*16807%2147483647)/2147483647;
    let sparks='';
    for(let i=0;i<(compact?36:83);i++){
      const x=rand()*550, y=rand()*465, r=.45+rand()**6*1.3;
      sparks+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r.toFixed(1)+'" opacity="'+(.12+rand()*.58).toFixed(2)+'"/>';
    }
    return '<div class="ala lado'+side+'"><svg viewBox="0 0 640 480" preserveAspectRatio="none" focusable="false">'+
      '<defs><linearGradient id="'+id+'" gradientUnits="userSpaceOnUse" x1="0" x2="620">'+
      '<stop stop-color="#bf7c32"/><stop offset=".22" stop-color="#ffc96b"/><stop offset=".37" stop-color="#fff1bc"/>'+
      '<stop offset=".53" stop-color="#d78937"/><stop offset=".68" stop-color="#ffde8a" stop-opacity=".78"/>'+
      '<stop offset=".98" stop-color="#dd8e31" stop-opacity="0"/></linearGradient></defs>'+
      '<g stroke="url(#'+id+')" fill="none">'+bands+'</g><g class="faíscas" fill="#ffcf79">'+sparks+'</g></svg></div>';
  }
  const compact=matchMedia('(max-width:700px)');
  function waves() {ribbons.innerHTML=ribbon(0,compact.matches)+ribbon(1,compact.matches)}
  waves();
  compact.addEventListener('change',waves);

  const stage=sticky.querySelector('.maquina');
  const layer=selector=>stage.querySelector(selector);
  const printer=layer('.estrutura'), bed=layer('.mecanismo'), part=layer('.peca');
  const rail=layer('.eixo'), head=layer('.cabeca'), nozzle=layer('.pingo');
  const printed=layer('#nivel'), roll=layer('.rolo'), stripes=layer('.estrias');
  const feed=layer('.fio'), sleeve=layer('.tubo'), gauge=layer('.medidor');
  const polish=layer('.final'), glint=layer('.reflexo');
  const journey=scene.closest('.jornada'), gallery=journey.querySelector('#projetos');
  const wave=gallery.querySelector('.soleira');
  document.querySelectorAll('a[href="#inicio"],a[href="index.html#inicio"]').forEach(link=>{
    link.addEventListener('click',e=>{
      if(e.metaKey || e.shiftKey || e.ctrlKey || e.altKey || e.button!==0) return;
      e.preventDefault();
      history.replaceState(null,'','#inicio');
      window.scrollTo({top:0,behavior:motion.matches?'instant':'smooth'});
    });
  });
  const path=layer('#b-core').getAttribute('d');
  const rings=path.split('M').slice(1).map(segment=>segment.split('Z')[0].trim().split(/\s+/).map(Number));
  // Calcular os limites da peça em cada altura uma única vez.
  const spans=Array.from({length:256},(_,row)=>{
    const xx=[];
    for(const pts of rings){
      let k=pts.length-2;
      for(let i=0;i<pts.length;i+=2){
        const y=pts[i+1], last=pts[k+1];
        if((y<=row)!==(last<=row)) xx.push(pts[k]+(pts[i]-pts[k])*(row-last)/(y-last));
        k=i;
      }
    }
    if(!xx.length) return row<60?[99,163]:[160,187];
    return [Math.min(...xx),Math.max(...xx)];
  });
  const limits=spans.map((_,i)=>{
    const local=spans.slice(Math.max(0,i-6),i+7);
    return [0,1].map(j=>local.reduce((a,b)=>a+b[j],0)/local.length);
  });
  const mix=(a,b,v)=>a+(b-a)*v;
  const attr=(el,key,n)=>el.setAttribute(key,n.toFixed(3));
  const move=(el,x,y)=>el.setAttribute('transform','translate('+x.toFixed(2)+' '+y.toFixed(2)+')');
  let paused=false, raf=0, prior=0, current=0, target=0, needsMeasure=true;
  let run=1, start=0, height=1, rise=0, intro=0, lastFrame=-1;
  let lastPrint=-1;
  function print(f){
    if(f===lastPrint) return;
    lastPrint=f;
    const retreat=smooth((f-.95)/.05);
    const deposited=clamp(f/.95);
    const y=255*(1-deposited);
    const i=Math.floor(y), j=Math.min(255,i+1);
    const left=mix(limits[i][0],limits[j][0],y-i);
    const right=mix(limits[i][1],limits[j][1],y-i);
    const t=.5+.475*Math.cos(11*Math.PI*deposited+.12);
    const x=mix(222.5+mix(left,right,t),467,retreat);
    const tip=137+y-12*retreat;
    const curve='M86 104C86 5 '+(x-20).toFixed(1)+' -26 '+x.toFixed(1)+' '+(tip-88).toFixed(1);
    feed.setAttribute('d',curve);sleeve.setAttribute('d',curve);
    move(rail,0,tip);move(head,x,0);
    attr(printed,'y',y-.8);
    attr(nozzle,'opacity',1-retreat);
    attr(gauge,'width',180*deposited);
    roll.setAttribute('transform','rotate('+(-195*f).toFixed(2)+')');
  }
  function paint(offset,boot) {
    const p=clamp(offset/run), q=clamp((offset-run)/height);
    const done=smooth((p-.68)/.26);
    const zoom=smooth(q/.66);
    const clear=smooth(q/.21);
    const show=1-smooth((q-.18)/.49);
    stage.classList.toggle('pronta',p>=.94);
    wave.style.opacity=smooth(q/.11);
    print(.035+.439*boot+.526*clamp(p/.69));
    printer.style.opacity=bed.style.opacity=1-done;
    stripes.style.opacity=1-done;
    polish.style.opacity=done;
    const gleam=clamp((p-.74)/.26);
    attr(glint,'opacity',.7*Math.sin(Math.PI*gleam));
    move(glint,310*gleam,0);
    // O centro do símbolo fica em (350,264.5). Aproximar até entrar na diagonal.
    const scale=(1+done*.59)*(1+5.6*zoom*zoom);
    const dx=-17*zoom*scale;
    part.setAttribute('transform','translate('+(350+dx).toFixed(1)+' '+(264.5-19.5*done).toFixed(1)+') scale('+scale.toFixed(4)+') translate(-350 -264.5)');
    part.style.opacity=show;
    stage.style.transform='translateY('+(-rise*zoom*.34).toFixed(2)+'px)';
    ribbons.style.opacity=(1-.32*done)*(1-zoom);
    ribbons.style.transform='scale('+(1+.14*done+.5*zoom)+')';
    copy.style.opacity=1-clear;
    copy.style.transform='translateY('+(-38*clear)+'px) scale('+(1-.035*done)+')';
    copy.style.visibility=clear===1?'hidden':'visible';
    sticky.classList.toggle('travessia',q>.012);
    progress.style.transform='scaleX('+p+')';
  }
  function tick(time){
    raf=0;
    if(paused || motion.matches || document.hidden) return;
    if(needsMeasure) {
      height=sticky.offsetHeight;
      const anchor=journey.getBoundingClientRect().top+scrollY;
      start=anchor-(parseFloat(getComputedStyle(scene).top)||0);
      run=Math.max(1,gallery.getBoundingClientRect().top+scrollY-anchor-height);
      rise=stage.clientHeight;
      current=Math.max(0,scrollY-start);
      needsMeasure=false;
      lastFrame=-1;
    }
    target=Math.min(run+height,Math.max(0,scrollY-start));
    const dt=prior?Math.min(50,time-prior):16;
    prior=time;
    intro=Math.min(1,intro+dt/1950);
    intro=Math.max(intro,clamp(current/(run*.52)));
    current+=(target-current)*(1-Math.exp(-dt/55));
    if(Math.abs(target-current)<.15) current=target;
    if(lastFrame!==current || intro<1 || booting) {
      paint(current,1-(1-intro)**2);
      lastFrame=current;
      booting=intro<1;
    }
    if(current!==target || intro<1) schedule();
    else prior=0;
  }
  let booting=true;
  function schedule(){if(!raf&&!paused&&!motion.matches)raf=requestAnimationFrame(tick)}
  function measure(){needsMeasure=true;schedule()}
  function state(){
    document.body.classList.toggle('static-motion',motion.matches);
    document.body.classList.toggle('pausado',paused);
    button.hidden=motion.matches;
    const text=paused?'Retomar animações':'Pausar animações';
    button.title=text;
    button.setAttribute('aria-label',text);
    button.querySelector('path').setAttribute('d',paused?'M5 3L17 10L5 17Z':'M5 3H8V17H5ZM12 3H15V17H12Z');
    if(motion.matches) paint(0,1);
    measure();
  }

  button.onclick=()=>{
    paused=!paused;
    state();
    // Os dois carrosséis mantêm seus próprios controles e respeitam pausas manuais.
    for (const control of document.querySelectorAll('#project-pause,#review-pause')) {
      if(paused && control.getAttribute('aria-pressed')==='false'){
        control.dataset.pausedByPage='1';
        control.click();
      } else if(!paused && control.dataset.pausedByPage){
        delete control.dataset.pausedByPage;
        if(control.getAttribute('aria-pressed')==='true') control.click();
      }
    }
  };
  document.addEventListener('click',event=>{
    if(event.isTrusted && event.target.closest('.reviews-controls,.project-controls')){
      const section=event.target.closest('section');
      const control=section.querySelector('[data-paused-by-page]');
      if(control) delete control.dataset.pausedByPage;
    }
  });
  paint(0,0);
  state();
  const sizeObserver=new ResizeObserver(measure);
  [sticky,stage,gallery].forEach(el=>sizeObserver.observe(el));
  motion.addEventListener('change',()=>{paused=false;state()});
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',measure);
  document.addEventListener('visibilitychange',measure);

  // Fora da tela, interrompa os ciclos decorativos e dispense o observador após cada entrada.
  if(!('IntersectionObserver' in window)) return;
  new IntersectionObserver(entries=>{
    sticky.classList.toggle('fora',!entries[0].isIntersecting);
  }).observe(sticky);
  const entry=new IntersectionObserver(records=>{
    for(const rec of records){
      if(!rec.isIntersecting) continue;
      const el=rec.target;
      entry.unobserve(el);
      if(!motion.matches && !paused && !el.matches(':focus-within,:target')) el.classList.add('entrou');
    }
  },{rootMargin:'0px 0px -3% 0px',threshold:0});
  const selector=[
    '.portfolio-copy','.portfolio-art','.services-heading','.service-entry','.intro-grid',
    '.desenho','.purpose-content','.values-list li','.destinations>div',
    '.reviews-intro','.reviews-content','.contact-heading','.channel-card','.footer-identity'
  ].join(',');
  document.querySelectorAll(selector).forEach(el=>entry.observe(el));
  const caption=document.querySelector('.portfolio-caption');
  const projectName=gallery.querySelector('#project-name');
  if(caption && projectName) new MutationObserver(()=>{
    if(motion.matches || paused) return;
    caption.animate([{opacity:.36,transform:'translateY(5px)'},{opacity:1,transform:'none'}],
      {duration:410,easing:'ease-out'});
  }).observe(projectName,{childList:true});
})();
