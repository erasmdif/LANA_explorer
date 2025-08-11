// js/tutorial.js (FIX: no scroll lock after closing)
import { $, $$ } from './utils.js';

export function startTutorial(){
  const steps = [
    {
      title: "Visualizza uno scriba",
      content: `
        <p>Usa il <b>menù a tendina</b> per scegliere lo scriba e il campo a destra per <b>filtrare per tavoletta</b>.</p>
        <p>Quando sei pronto, clicca <b>Mostra</b> per vedere i segni.</p>
      `,
      target: "#viewPanel .controls",
      position: "top",
    },
    {
      title: "Confronto: scegli gli scribi",
      content: `
        <p>Seleziona <b>due o più scribi</b> cliccando sulle chip. Le chip attive sono evidenziate.</p>
        <p>Più sotto potrai filtrare per <b>tavoletta</b> o organizzare in <b>colonne</b>.</p>
      `,
      target: "#scribaList",
      position: "top",
    },
    {
      title: "Filtro per tavoletta",
      content: `
        <p>Qui puoi <b>limitare</b> le tavolette visualizzate nel confronto.</p>
        <p>Usa i pulsanti <b>Seleziona/Deseleziona tutto</b>, poi clicca <b>Confronta</b>.</p>
      `,
      target: "#tavSelectGlobal",
      position: "right",
      onTargetResolve: (el)=> el?.closest('.controls')
    },
    {
      title: "Organizza in colonne",
      content: `
        <p>Attiva <b>Raggruppa in colonne</b> per creare una o più colonne.</p>
        <p>In ogni colonna puoi inserire <b>più scribi</b> (es. H103+H103dubbio) e leggere i risultati affiancati.</p>
      `,
      target: "#groupsWrap",
      position: "left",
      onEnter: ()=>{
        const cb = $("#useGroups"); if(cb && !cb.checked){ cb.checked = true; cb.dispatchEvent(new Event('change')); }
        const wrap = $("#groupsWrap"); if(wrap && !wrap.children.length){ $("#addGroupBtn")?.click(); }
      }
    },
    {
      title: "Grafici: dispersione ↔ torta",
      content: `
        <p>Visualizza le <b>attestazioni</b> per scriba come <b>grafico a dispersione</b> o <b>a torta</b> con lo switch.</p>
        <p>Con l'altro toggle puoi <b>raggruppare per tavoletta</b> (deduplica le occorrenze sulla stessa tavoletta).</p>
      `,
      target: "#chartsPanel .controls",
      position: "top",
      onEnter: ()=>{
        const cb = $("#useGroups"); if(cb && cb.checked){ cb.checked = false; cb.dispatchEvent(new Event('change')); }
      }
    },
    {
      title: "Grafici: gruppi personalizzati",
      content: `
        <p>Attiva <b>Usa gruppi</b> per unire <b>più scribi</b> nello stesso <b>pallino</b> (dispersione) o nella stessa <b>fetta</b> (torta).</p>
        <p>Puoi anche assegnare una <b>etichetta</b> al gruppo.</p>
      `,
      target: "#chartGroupsWrap",
      position: "left",
      onEnter: ()=>{
        const cb = $("#chartUseGroups"); if(cb && !cb.checked){ cb.checked = true; cb.dispatchEvent(new Event('change')); }
        const wrap = $("#chartGroupsWrap"); if(wrap && !wrap.children.length){ $("#chartAddGroupBtn")?.click(); }
      },
      onExit: ()=>{
        const cb = $("#chartUseGroups"); if(cb && cb.checked){ cb.checked = false; cb.dispatchEvent(new Event('change')); }
      }
    },
  ];

  // UI tutorial
  const overlay = document.createElement('div'); overlay.className = 'tutorial-overlay';
  const hl = document.createElement('div'); hl.className = 'tutorial-highlight';
  const box = document.createElement('div'); box.className = 'tutorial-box';
  const title = document.createElement('h3'); title.className = 'tutorial-title';
  const content = document.createElement('div'); content.className = 'tutorial-content';
  const nav = document.createElement('div'); nav.className = 'tutorial-nav';
  const prev = document.createElement('button'); prev.className='tutorial-button tutorial-prev'; prev.innerHTML='&larr; Indietro';
  const next = document.createElement('button'); next.className='tutorial-button tutorial-next'; next.innerHTML='Avanti &rarr;';
  const close = document.createElement('button'); close.className='tutorial-button tutorial-close'; close.textContent='Chiudi';

  nav.append(prev, next, close);
  box.append(title, content, nav);
  document.body.append(overlay, hl, box);

  let idx = 0;
  let active = true;

  function getTargetEl(step){
    if(!step.target) return null;
    const raw = document.querySelector(step.target);
    if(!raw) return null;
    return typeof step.onTargetResolve === 'function' ? (step.onTargetResolve(raw) || raw) : raw;
  }

  function placeBox(position){
    box.style.top=''; box.style.left=''; box.style.right=''; box.style.transform='';
    switch (position){
      case 'top':
        box.style.top='20px'; box.style.left='50%'; box.style.transform='translateX(-50%)'; break;
      case 'right':
        box.style.top='50%'; box.style.right='20px'; box.style.transform='translateY(-50%)'; break;
      case 'left':
        box.style.top='50%'; box.style.left='20px'; box.style.transform='translateY(-50%)'; break;
      case 'center':
      default:
        box.style.top='50%'; box.style.left='50%'; box.style.transform='translate(-50%, -50%)'; break;
    }
  }

  // highlight: può evitare lo scroll (per non “combattere” con l'utente)
  function highlight(el, doScroll=true){
    if(!el){ hl.style.opacity='0'; return; }
    const r = el.getBoundingClientRect();
    hl.style.width = (r.width + 20) + 'px';
    hl.style.height = (r.height + 20) + 'px';
    hl.style.left = (r.left - 10) + 'px';
    hl.style.top = (r.top - 10) + 'px';
    hl.style.opacity='1';
    if(doScroll) el.scrollIntoView({ behavior:'smooth', block:'center' });
  }

  function showStep(i){
    // onExit precedente
    const prevStep = steps[idx];
    if(prevStep && typeof prevStep.onExit === 'function') prevStep.onExit();

    idx = i;
    const step = steps[idx];
    title.innerHTML = step.title;
    content.innerHTML = step.content;
    placeBox(step.position || 'center');

    if(typeof step.onEnter === 'function') step.onEnter();

    const targetEl = getTargetEl(step);
    highlight(targetEl, true);

    prev.disabled = (idx === 0);
    next.textContent = (idx === steps.length - 1) ? 'Fine' : 'Avanti →';
  }

  function cleanupUI(){
    // richiudi eventuali pannelli rimasti aperti
    const cb1 = $("#useGroups"); if(cb1 && cb1.checked){ cb1.checked=false; cb1.dispatchEvent(new Event('change')); }
    const cb2 = $("#chartUseGroups"); if(cb2 && cb2.checked){ cb2.checked=false; cb2.dispatchEvent(new Event('change')); }
  }

  function end(){
    if(!active) return;
    active = false;

    document.removeEventListener('keydown', onKey);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('scroll', onScroll);

    overlay.remove(); hl.remove(); box.remove();

    cleanupUI();
  }

  function onKey(e){
    if(e.key === 'ArrowRight') next.click();
    else if(e.key === 'ArrowLeft') prev.click();
    else if(e.key === 'Escape') end();
  }

  // listener che NON fanno scrollIntoView, solo riposizionano il riquadro
  const onResize = () => { if(active) highlight(getTargetEl(steps[idx]), false); };
  const onScroll = ()  => { if(active) highlight(getTargetEl(steps[idx]), false); };

  prev.onclick = ()=>{ if(idx>0) showStep(idx-1); };
  next.onclick = ()=>{ if(idx<steps.length-1) showStep(idx+1); else end(); };
  close.onclick = end;

  window.addEventListener('resize', onResize);
  window.addEventListener('scroll', onScroll, { passive:true });
  document.addEventListener('keydown', onKey);

  showStep(0);
}
