import { natCompare } from './utils.js';
import { openLightbox } from './lightbox.js';
import { renderTiffToCanvas, renderRasterToCanvas } from './image.js';
import { resolvePath } from './utils.js';

function thumb(item, showBadge=false){
  const ext = item.link.toLowerCase().split('.').pop();
  const box = document.createElement('div'); box.className='thumb';
  const canvas = document.createElement('canvas'); canvas.width=64; canvas.height=48; box.appendChild(canvas);
  const url = resolvePath(item.link);
  const p = (ext==='tif'||ext==='tiff') ? renderTiffToCanvas(url, canvas) : renderRasterToCanvas(url, canvas);
  p.catch(console.error);
  if(showBadge){ const b=document.createElement('div'); b.className='badge'; b.textContent=item.scriba; box.appendChild(b); }
  const cap=document.createElement('div'); cap.className='cap'; cap.textContent=item.rigo||''; box.appendChild(cap);
  box.style.cursor='zoom-in'; box.onclick=()=>openLightbox(item);
  return box;
}

export function allTavoletteOf(map, scribas){
  const set = new Set();
  scribas.forEach(s => { const byS=map.get(s); if(byS) [...byS.keys()].forEach(t=>set.add(t)); });
  return [...set].sort(natCompare);
}

export function renderCompare(map, columns, globalTavs){
  const out = document.getElementById('compareOut'); out.innerHTML='';
  const valid = columns.filter(c => c.scribes?.length);
  if(!valid.length){ out.textContent='Configura almeno una colonna.'; return; }

  const nonEmpty = a => Array.isArray(a) && a.length > 0;

  const colsWrap = document.createElement('div');
  colsWrap.className = `compareCols cols-${Math.min(4, valid.length)}`;

  for(const col of valid){
    const scribas = col.scribes;

    // 👇 Fallback corretto: se col.tavs è vuoto usa globalTavs,
    const base = nonEmpty(col.tavs) ? col.tavs : (nonEmpty(globalTavs) ? globalTavs : null);
    const tavs = base ?? allTavoletteOf(map, scribas);

    const card = document.createElement('div'); card.className='card';
    const head = document.createElement('div'); head.className='hd stickyTop'; head.textContent = scribas.join(' + ');
    const body = document.createElement('div'); body.className='bd';
    card.append(head, body);

    tavs.forEach(t=>{
      const th = document.createElement('div'); th.className='tav'; th.textContent=t;
      const grid = document.createElement('div'); grid.className='thumbs';
      let any=false;
      scribas.forEach(s=>{
        const items=(map.get(s)?.get(t))||[];
        items.forEach(it=>{ grid.appendChild(thumb(it, scribas.length>1)); any=true; });
      });
      if(!any){ const empty=document.createElement('div'); empty.className='muted'; empty.textContent='—'; grid.appendChild(empty); }
      const sep = document.createElement('div'); sep.className='sep';
      body.append(th, grid, sep);
    });

    colsWrap.appendChild(card);
  }
  out.appendChild(colsWrap);
}
