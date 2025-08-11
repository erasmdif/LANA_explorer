import { waitForGlobals, $, $$ } from './utils.js';
import { loadCSV, groupByScriba } from './data.js';
import { renderSingle } from './renderSingle.js';
import { renderCompare, allTavoletteOf } from './renderCompare.js';
import { makeGroupEditor } from './groups.js';
import { initLightbox } from './lightbox.js';
import { initChartsPanel } from './charts.js';
import { startTutorial } from './tutorial.js';


(async function boot(){
  await waitForGlobals(['Papa','UTIF']); // assicurati che le libs UMD siano pronte
  initLightbox();

  const data = await loadCSV();
  const map = groupByScriba(data);

  // Vista singola – nessun auto-render
  const scribas = [...map.keys()].sort();
  const sel = $('#scribaSelect'); sel.innerHTML = scribas.map(s=>`<option value="${s}">${s}</option>`).join('');
  $('#renderSingleBtn').addEventListener('click', ()=>{
    renderSingle(map, sel.value, $('#tavFilter').value || '');
  });
  $('#tavFilter').addEventListener('keydown', e=>{ if(e.key==='Enter') $('#renderSingleBtn').click(); });

  // Confronto
  const list = $('#scribaList'); const selected = new Set();
  scribas.forEach(s=>{
    const b=document.createElement('button'); b.type='button'; b.className='chip'; b.textContent=s;
    b.onclick=()=>{ b.classList.toggle('active'); selected.has(s)?selected.delete(s):selected.add(s); updateGlobalTavs(); };
    list.appendChild(b);
  });
  const tavSelGlobal = $('#tavSelectGlobal');
  function updateGlobalTavs(){
    const arr = allTavoletteOf(map, [...selected]);
    tavSelGlobal.innerHTML = arr.map(t=>`<option value="${t}">${t}</option>`).join('');
  }
  $('#selAllTav').onclick=()=>[...tavSelGlobal.options].forEach(o=>o.selected=true);
  $('#selNoneTav').onclick=()=>[...tavSelGlobal.options].forEach(o=>o.selected=false);

  // Colonne/gruppi
  const useGroups = $('#useGroups'); const addGroupBtn = $('#addGroupBtn'); const groupsWrap = $('#groupsWrap');
  let ge=null;
  useGroups.onchange=()=>{
    const on = useGroups.checked;
    addGroupBtn.disabled = !on; groupsWrap.style.display = on ? '' : 'none';
    if(on){ ge = makeGroupEditor(map, scribas); ge.addGroup(); } else { groupsWrap.innerHTML=''; ge=null; }
  };
  addGroupBtn.onclick=()=>{ ge && ge.addGroup(); };

  // Avvio confronto su richiesta
  $('#compareBtn').onclick=()=>{
    if(!useGroups.checked){
      const scribasChosen = [...selected];
      if(scribasChosen.length<2){ $('#compareOut').textContent='Seleziona almeno due scribi.'; return; }
      const tavs = [...tavSelGlobal.options].filter(o=>o.selected).map(o=>o.value);
      const columns = scribasChosen.map(s=>({ scribes:[s], tavs }));
      renderCompare(map, columns, tavs);
    } else {
      const cols = ge ? ge.groups.map(g=>({ scribes:[...g.scribes], tavs:[...g.tavs] })) : [];
      if(!cols.some(c=>c.scribes.length)){ $('#compareOut').textContent='Configura almeno una colonna.'; return; }
      const fallback = [...tavSelGlobal.options].filter(o=>o.selected).map(o=>o.value);
      renderCompare(map, cols, fallback);
    }
  };

$('#startTutorial')?.addEventListener('click', startTutorial);
await initChartsPanel(map);

})();
