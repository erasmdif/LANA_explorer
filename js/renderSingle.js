import { resolvePath, natCompare } from './utils.js';
import { renderTiffToCanvas, renderRasterToCanvas } from './image.js';
import { openLightbox } from './lightbox.js';

function thumb(item){
  const ext = item.link.toLowerCase().split('.').pop();
  const box = document.createElement('div'); box.className='thumb';
  const canvas = document.createElement('canvas'); canvas.width=64; canvas.height=48;
  box.appendChild(canvas);

  const url = resolvePath(item.link);
  const p = (ext==='tif' || ext==='tiff') ? renderTiffToCanvas(url, canvas)
                                          : renderRasterToCanvas(url, canvas);
  p.catch(console.error);

  const cap = document.createElement('div'); cap.className='cap'; cap.textContent=item.rigo||''; box.appendChild(cap);
  box.style.cursor='zoom-in'; box.addEventListener('click', ()=>openLightbox(item));
  return box;
}

export function renderSingle(map, scriba, filter=''){
  const out = document.getElementById('singleOut'); out.innerHTML='';
  const byS = map.get(scriba); if(!byS){ out.textContent=`Nessun dato per ${scriba}`; return; }
  const tavs = [...byS.keys()].filter(t=>t.toLowerCase().includes(filter.toLowerCase())).sort(natCompare);
  if(!tavs.length){ out.textContent='Nessuna tavoletta corrispondente al filtro.'; return; }
  for(const t of tavs){
    const h = document.createElement('div'); h.className='tav'; h.textContent=t; out.appendChild(h);
    const grid = document.createElement('div'); grid.className='thumbs';
    byS.get(t).slice().sort((a,b)=>natCompare(a.rigo||'', b.rigo||'')).forEach(it=>grid.appendChild(thumb(it)));
    out.appendChild(grid);
  }
}
