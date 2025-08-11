import { resolvePath } from './utils.js';
import { renderTiffToCanvas } from './image.js';

export function initLightbox(){
  const lbEl = document.getElementById('lightbox');
  document.getElementById('lbClose').addEventListener('click', ()=>lbEl.classList.remove('open'));
  lbEl.addEventListener('click', e=>{ if(e.target===lbEl) lbEl.classList.remove('open'); });
}

export async function openLightbox(item){
  const url = resolvePath(item.link);
  const ext = item.link.toLowerCase().split('.').pop();
  document.getElementById('lbTitle').textContent = `${item.scriba||''} ${item.file||''}`.trim();
  document.getElementById('lbDownload').href = url;

  const canv = document.getElementById('lbCanvas');
  const img  = document.getElementById('lbImg');
  img.style.display = 'none'; canv.style.display = 'none';

  if(ext==='tif' || ext==='tiff'){
    canv.style.display='block';
    await renderTiffToCanvas(url, canv, 0.75);
  } else {
    img.style.display='block';
    img.src = url;
  }
  document.getElementById('lightbox').classList.add('open');
}
