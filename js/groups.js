import { allTavoletteOf } from './renderCompare.js';

export function makeGroupEditor(map, scribas){
  const wrap = document.getElementById('groupsWrap'); wrap.innerHTML='';
  const groups = [];
  function addGroup(){
    const g = { scribes:new Set(), tavs:new Set(), tavSel:null };
    groups.push(g);
    const blk = document.createElement('div'); blk.className='groupBlk';
    const hdr = document.createElement('div'); hdr.className='groupHdr';
    hdr.innerHTML = `<div>Colonna ${groups.length}</div>`;
    const rm = document.createElement('button'); rm.className='secondary'; rm.textContent='Rimuovi';
    rm.onclick=()=>{ groups.splice(groups.indexOf(g),1); blk.remove(); };
    hdr.appendChild(rm); blk.appendChild(hdr);

    const chips = document.createElement('div'); chips.className='miniChips';
    scribas.forEach(s=>{
      const b=document.createElement('button'); b.type='button'; b.className='chip'; b.textContent=s;
      b.onclick=()=>{ b.classList.toggle('active'); g.scribes.has(s)?g.scribes.delete(s):g.scribes.add(s); updateTavSel(); };
      chips.appendChild(b);
    });
    blk.appendChild(chips);

    const lab = document.createElement('div'); lab.className='hint'; lab.textContent='Filtra tavolette per questa colonna:'; blk.appendChild(lab);
    const tavSel = document.createElement('select'); tavSel.multiple=true; blk.appendChild(tavSel);
    g.tavSel = tavSel;

    const btns=document.createElement('div'); btns.className='btns';
    const all=document.createElement('button'); all.type='button'; all.className='secondary'; all.textContent='Seleziona tutto';
    const none=document.createElement('button'); none.type='button'; none.className='secondary'; none.textContent='Deseleziona tutto';
    all.onclick=()=>{ [...tavSel.options].forEach(o=>o.selected=true); syncTavs(); };
    none.onclick=()=>{ [...tavSel.options].forEach(o=>o.selected=false); syncTavs(); };
    btns.append(all,none); blk.appendChild(btns);

    function updateTavSel(){
      const union = allTavoletteOf(map, [...g.scribes]);
      tavSel.innerHTML = union.map(t=>`<option value="${t}" selected>${t}</option>`).join('');
      syncTavs();
    }
    function syncTavs(){ g.tavs = new Set([...tavSel.options].filter(o=>o.selected).map(o=>o.value)); }

    tavSel.addEventListener('change', syncTavs);
    wrap.appendChild(blk);
  }
  return { addGroup, groups };
}
