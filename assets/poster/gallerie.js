window.AdAstraImageUrl=window.AdAstraImageUrl||function(value){return value;};
(() => {
 'use strict';
 const viewer=document.querySelector('.poster-viewer');
 if(!viewer)return;
 let trigger;
 const requested=new URLSearchParams(location.search).get('tavola');
 for(const button of document.querySelectorAll('.poster-open')){
  const id=(button.dataset.posterSrc||'').match(/\/([A-Z]{2}-\d+)\.png$/)?.[1];
  if(id){button.id='tavola-'+id;if(id===requested)queueMicrotask(()=>button.click());}
 }
 document.querySelectorAll('.poster-open').forEach(button=>button.addEventListener('click',()=>{
  trigger=button;
  document.getElementById('poster-viewer-title').textContent=button.dataset.posterTitle;
  const img=document.getElementById('poster-viewer-image');
  img.src=window.AdAstraImageUrl(button.dataset.posterSrc);img.alt=button.dataset.posterTitle;
  const description=document.getElementById('poster-viewer-description');
  if(description)description.textContent=button.dataset.posterDescription||'';
  const download=document.getElementById('poster-viewer-download');
  if(download)download.href=button.dataset.posterSrc;
  const pdf=document.getElementById('poster-viewer-pdf');
  if(pdf){pdf.hidden=!button.dataset.posterPdf;if(button.dataset.posterPdf)pdf.href=button.dataset.posterPdf;else pdf.removeAttribute('href');}
  viewer.showModal();viewer.querySelector('.poster-viewer-scroll').scrollTo(0,0);
 }));
 viewer.querySelector('.poster-close').addEventListener('click',()=>viewer.close());
 viewer.addEventListener('click',event=>{if(event.target===viewer&& (event.clientX<viewer.getBoundingClientRect().left||event.clientX>viewer.getBoundingClientRect().right||event.clientY<viewer.getBoundingClientRect().top||event.clientY>viewer.getBoundingClientRect().bottom))viewer.close();});
 viewer.addEventListener('close',()=>trigger?.focus({preventScroll:true}));
})();
