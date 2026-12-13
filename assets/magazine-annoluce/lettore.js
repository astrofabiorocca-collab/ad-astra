(()=>{
const editions={ventunesimo:window.VentunesimoArticles[0],annoluce:window.AnnoLuceArticles[0]};
for(const a of [...window.VentunesimoArticles,...window.AnnoLuceArticles])editions[a.id]=a;
const dialog=document.getElementById('mag-reader'),spread=document.getElementById('mag-reader-spread'),stage=document.getElementById('mag-reader-stage'),count=document.getElementById('mag-reader-count');
let current=editions.ventunesimo,page=0,single=innerWidth<760,zoom=1,opener,turning=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function shown(){return current.pages.slice(page,page+(single||current.coverFirst&&page===0?1:2))}
function render(){
 const list=shown();spread.replaceChildren(...list.map((src,i)=>{const img=document.createElement('img');img.src=src;img.alt=current.title+', pagina '+(page+i+1);img.draggable=false;return img}));
 const terminal=!single&&list.length===1&&page>0;const slots=terminal?2:list.length;const height=Math.max(150,Math.min(stage.clientHeight-58,(stage.clientWidth-48)/(slots*.70707)))*zoom;
 spread.style.height=height+'px';spread.style.width=height*.70707*slots+'px';
 spread.dataset.terminal=String(terminal);if(terminal){const img=spread.querySelector('img');img.style.width='50%';img.style.flex='none'}
 spread.dataset.cover=current.coverFirst&&page===0?'true':'false';
 count.textContent=(page+1)+(list.length>1?'–'+(page+list.length):'')+' / '+current.pages.length;
 document.getElementById('mag-reader-prev').disabled=page===0||turning;
 document.getElementById('mag-reader-next').disabled=page+list.length>=current.pages.length||turning;
 document.getElementById('mag-reader-mode').textContent=single?'Doppia pagina':'Pagina singola';
 document.getElementById('mag-reader-image').href=current.pages[page];
 const text=document.getElementById('mag-reader-text');if(text)text.hidden=!current.coverFirst;
}
window.openMagazineReader=(articleId)=>{
 const magazine=document.getElementById('magazine-panel').dataset.magazine;current=editions[articleId]||(magazine==='ventunesimo'?editions['ventunesimo-01']:editions.annoluce)||editions.ventunesimo;opener=document.activeElement;page=0;zoom=1;single=innerWidth<760;
 document.getElementById('mag-reader-title').textContent=current.title;document.getElementById('mag-reader-pdf').href=current.pdf+'?v='+(current.version||'rev02-20261206');document.getElementById('mag-reader-text').href=current.text||'ventunesimo-01.html';
 document.getElementById('mag-reader-zoom').value=1;dialog.showModal();render();document.getElementById('mag-reader-close').focus();
};
async function move(dir){
 if(turning)return;let next;
 if(single)next=page+dir;
 else if(current.coverFirst)next=dir>0?(page===0?1:page+2):(page<=1?0:page-2);
 else next=page+dir*2;
 if(next<0||next>=current.pages.length)return;
 const old=spread.querySelectorAll('img'),source=dir>0?old[old.length-1]:old[0],url=source?.src,oldpage=page;
 turning=true;dialog.setAttribute('aria-busy','true');
 try{
  const ready=new Image();ready.src=current.pages[next];await ready.decode();
  const width=source.getBoundingClientRect().width,height=spread.clientHeight;page=next;render();
  if(reduced.matches||!url)return;
  const leaf=document.createElement('div');leaf.className='mag-paper-curl';
  leaf.style.cssText=`position:absolute;top:0;left:${dir>0?Math.max(0,spread.clientWidth-width):0}px;width:${width}px;height:${height}px;z-index:9;pointer-events:none;transform-style:preserve-3d;perspective:${width*4}px`;
  const parts=[],N=40,slice=width/N;
  for(let i=0;i<N;i++){
   const strip=document.createElement('div'),front=document.createElement('div'),back=document.createElement('div');
   strip.style.cssText=`position:absolute;top:0;left:0;width:${slice+.65}px;height:100%;transform-origin:left center;transform-style:preserve-3d`;
   front.style.cssText=`position:absolute;inset:0;backface-visibility:hidden;background-image:url("${url}");background-size:${width}px ${height}px;background-position:${-i*slice}px 0`;
   back.style.cssText='position:absolute;inset:0;backface-visibility:hidden;transform:rotateY(180deg);background:#f5f6f8';
   strip.append(front,back);leaf.append(strip);parts.push({strip,front});
  }
  spread.append(leaf);const start=performance.now();
  await new Promise(resolve=>{function tick(now){const t=Math.min(1,(now-start)/820),ease=t*t*(3-2*t);let x=0,z=0;
   for(let i=0;i<N;i++){const local=Math.max(0,Math.min(1,ease*1.55-(1-i/(N-1))*.55)),a=Math.PI*local;parts[i].strip.style.transform=`translate3d(${dir>0?x:width-x-slice}px,0,${z}px) rotateY(${-dir*a}rad)`;parts[i].front.style.filter=`brightness(${1-.26*Math.sin(a)})`;x+=Math.cos(a)*slice;z+=Math.sin(a)*slice}
   leaf.style.opacity=t>.92?String((1-t)/.08):'1';if(t<1)requestAnimationFrame(tick);else resolve()};requestAnimationFrame(tick)});leaf.remove();
 }catch(e){page=oldpage;count.textContent='Pagina non caricata. Riprova.'}
 finally{turning=false;dialog.removeAttribute('aria-busy');render()}
}
document.getElementById('mag-reader-close').onclick=()=>dialog.close();dialog.addEventListener('close',()=>opener?.focus());
document.getElementById('mag-reader-prev').onclick=()=>move(-1);document.getElementById('mag-reader-next').onclick=()=>move(1);
document.getElementById('mag-reader-mode').onclick=()=>{single=!single;if(!single&&page>0)page=current.coverFirst?(page%2?page:page-1):Math.floor(page/2)*2;render()};
document.getElementById('mag-reader-zoom').oninput=e=>{zoom=+e.target.value;render()};document.getElementById('mag-reader-fit').onclick=()=>{zoom=1;document.getElementById('mag-reader-zoom').value=1;render()};
const fullButton=document.getElementById('mag-reader-full');
let readerExpanded=false,ownsFullscreen=false;
const fullStyle=document.createElement('style');fullStyle.textContent=`
#mag-reader.reader-expanded{position:fixed;inset:0;margin:0;width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;border:0;border-radius:0;box-sizing:border-box;display:flex;flex-direction:column}
#mag-reader.reader-expanded>header,#mag-reader.reader-expanded>footer{flex:0 0 auto}
#mag-reader.reader-expanded .mg-reader-stage{flex:1 1 0;min-height:0;height:auto}
`;document.head.append(fullStyle);
function syncExpanded(){dialog.classList.toggle('reader-expanded',readerExpanded);fullButton.textContent=readerExpanded?'Esci da schermo intero':'Schermo intero';fullButton.setAttribute('aria-pressed',String(readerExpanded));if(dialog.open)requestAnimationFrame(render)}
async function leaveExpanded(){readerExpanded=false;syncExpanded();if(ownsFullscreen&&document.fullscreenElement){try{await document.exitFullscreen()}catch(e){}}ownsFullscreen=false}
fullButton.setAttribute('aria-pressed','false');
fullButton.onclick=async()=>{
 if(readerExpanded){await leaveExpanded();return}
 readerExpanded=true;syncExpanded();
 // A modal dialog cannot itself be a Fullscreen API target.
 if(!document.fullscreenElement&&document.documentElement.requestFullscreen){try{await document.documentElement.requestFullscreen();ownsFullscreen=true}catch(e){/* Expanded viewport remains available when native fullscreen is denied. */}}
 if(!dialog.open){await leaveExpanded();return}syncExpanded();
};
document.addEventListener('fullscreenchange',()=>{if(ownsFullscreen&&!document.fullscreenElement){ownsFullscreen=false;readerExpanded=false;syncExpanded()}});
dialog.addEventListener('cancel',e=>{if(readerExpanded){e.preventDefault();leaveExpanded()}});
dialog.addEventListener('close',()=>leaveExpanded());
dialog.addEventListener('keydown',e=>{if(e.target.matches('input'))return;if(e.key==='ArrowRight'){e.preventDefault();move(1)}if(e.key==='ArrowLeft'){e.preventDefault();move(-1)}});
let touch;stage.addEventListener('touchstart',e=>touch=e.changedTouches[0].clientX,{passive:true});stage.addEventListener('touchend',e=>{if(touch!=null&&Math.abs(e.changedTouches[0].clientX-touch)>60)move(e.changedTouches[0].clientX<touch?1:-1);touch=null},{passive:true});
addEventListener('resize',()=>{if(dialog.open)render()});
const cover=document.getElementById('mag-cover'),button=document.createElement('button');button.className='mag-cover-open';button.type='button';button.setAttribute('aria-label','Apri il leggio della copertina in evidenza');cover.before(button);button.append(cover);button.onclick=()=>window.openMagazineReader();button.disabled=false;
// Richiamo diretto da Notizie: usa esclusivamente articoli del catalogo esistente.
const requestedArticle=new URLSearchParams(location.search).get('articolo');
if(requestedArticle&&editions[requestedArticle])window.openMagazineReader(requestedArticle);
})();
