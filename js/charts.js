// js/charts.js
import { $, natCompare, resolvePath, waitForGlobals } from './utils.js';

/**
 * Inizializza la sezione 3 Grafici
 * @param {Map<string, Map<string, Array<{link,rigo,file,scriba}>>>} map - Map<scriba, Map<tavoletta, items>>
 */
export async function initChartsPanel(map){
  await waitForGlobals(['Chart']); // Chart.js UMD

  const scribas = [...map.keys()].sort(natCompare);

  // UI refs
  const list = $('#chartScribaList');
  const useGroups = $('#chartUseGroups');
  const addGroupBtn = $('#chartAddGroupBtn');
  const groupsWrap = $('#chartGroupsWrap');
  const toggleType = $('#chartToggleType');
  const typeLabel = $('#chartTypeLabel');
  const toggleDedup = $('#chartToggleDedup');
  const showBtn = $('#chartShowBtn');
  const hideBtn = $('#chartHideBtn');
  const canvas = /** @type {HTMLCanvasElement} */($('#chartCanvas'));
  const emptyMsg = $('#chartEmpty');

  // Build scriba chips
  const selected = new Set();
  scribas.forEach(s=>{
    const b=document.createElement('button'); b.type='button'; b.className='chip'; b.textContent=s;
    b.onclick=()=>{ b.classList.toggle('active'); selected.has(s)?selected.delete(s):selected.add(s); };
    list.appendChild(b);
  });

  // Group editor (locale allo strumento grafici)
  const groups = [];
  function addGroup(){
    const g = { label:'', scribes:new Set() };
    groups.push(g);
    const blk = document.createElement('div');
    blk.className='groupBlk';

    const hdr = document.createElement('div'); hdr.className='groupHdr';
    const ttl = document.createElement('div'); ttl.textContent = `Gruppo ${groups.length}`;
    const labelInput = document.createElement('input'); labelInput.placeholder='Etichetta (opzionale)';
    labelInput.className='groupLabelInput';
    labelInput.addEventListener('input', ()=>{ g.label = labelInput.value.trim(); });
    const rm = document.createElement('button'); rm.className='secondary'; rm.textContent='Rimuovi';
    rm.onclick=()=>{ groups.splice(groups.indexOf(g),1); blk.remove(); };
    hdr.append(ttl, labelInput, rm);
    blk.appendChild(hdr);

    const chips = document.createElement('div'); chips.className='miniChips';
    scribas.forEach(s=>{
      const b=document.createElement('button'); b.type='button'; b.className='chip'; b.textContent=s;
      b.onclick=()=>{ b.classList.toggle('active'); g.scribes.has(s)?g.scribes.delete(s):g.scribes.add(s); };
      chips.appendChild(b);
    });
    blk.appendChild(chips);

    groupsWrap.appendChild(blk);
  }

  useGroups.onchange=()=>{
    const on = useGroups.checked;
    addGroupBtn.disabled = !on;
    groupsWrap.style.display = on ? '' : 'none';
    if(on && groups.length===0) addGroup();
  };
  addGroupBtn.onclick=()=>addGroup();

  // Toggle testo
  function syncTypeLabel(){ typeLabel.textContent = toggleType.checked ? 'Torta' : 'Dispersione'; }
  toggleType.addEventListener('change', syncTypeLabel); syncTypeLabel();

  let chart = null;

  // Helpers: conteggi
  function countForScriba(s, dedup){
    const byS = map.get(s);
    if(!byS) return 0;
    if(dedup){
      // numero di tavolette distinte di quello scriba
      return byS.size;
    } else {
      // numero totale di attestazioni (tutte le immagini)
      let tot = 0;
      for(const arr of byS.values()) tot += arr.length;
      return tot;
    }
  }

  function buildSeries({dedup, useGroupsMode}){
    /** @type {{labels:string[], values:number[]}} */
    const out = { labels:[], values:[] };

    if(useGroupsMode){
      const validGroups = groups
        .map(g => ({ label: g.label || [...g.scribes].join(' + '), scribes: [...g.scribes] }))
        .filter(g => g.scribes.length > 0);

      validGroups.forEach(g=>{
        let sum = 0;
        g.scribes.forEach(s => { sum += countForScriba(s, dedup); });
        out.labels.push(g.label || 'Gruppo');
        out.values.push(sum);
      });
    } else {
      const sel = [...selected];
      sel.forEach(s=>{
        out.labels.push(s);
        out.values.push(countForScriba(s, dedup));
      });
    }
    return out;
  }

  // Colors
  function genColors(n){
    const arr = [];
    for(let i=0;i<n;i++){
      const h = Math.round((360 * i) / Math.max(1,n));
      arr.push(`hsl(${h} 70% 50%)`);
    }
    return arr;
  }

  // Render
  function renderChart(kind, labels, values){
    if(chart){ chart.destroy(); chart=null; }
    if(!labels.length){ canvas.style.display='none'; emptyMsg.style.display='block'; return; }
    canvas.style.display='block'; emptyMsg.style.display='none';

    const ctx = canvas.getContext('2d');
    const colors = genColors(labels.length);

    if(kind === 'pie'){
        chart = new Chart(ctx, {
          type: 'doughnut',            // <— doughnut
          data: {
            labels,
            datasets: [{
              data: values,
              backgroundColor: colors,
              borderWidth: 0,          // look pulito
              spacing: 3,              // gap tra fette
              hoverOffset: 8
            }]
          },
          options: {
            responsive: true,
            cutout: '58%',             // anello centrale
            animation: { animateRotate: true, animateScale: true, duration: 900 },
            plugins: {
              legend: { position: 'bottom' },
              tooltip: { callbacks: { label: (c)=> `${c.label}: ${c.raw}` } },
              title: { display: true, text: 'Distribuzione attestazioni' }
            }
          }
        });
    } else {
      // dispersione: x = indice (1..n), y = valore
      const points = values.map((v,i)=>({ x: i+1, y: v }));
      chart = new Chart(ctx, {
        type: 'scatter',
        data: {
          datasets: [{
            label: 'Attestazioni',
            data: points,
            pointBackgroundColor: colors,
            pointRadius: 5,
          }]
        },
        options: {
          responsive: true,
          scales: {
            x: {
              type: 'linear',
              ticks: {
                precision: 0,
                callback: (val)=> {
                  const idx = Number(val)-1;
                  return (idx>=0 && idx<labels.length) ? labels[idx] : '';
                }
              },
              title: { display: true, text: 'Scriba / Gruppo (indice)' },
              suggestedMin: 0.5, suggestedMax: labels.length + 0.5
            },
            y: {
              beginAtZero: true,
              title: { display: true, text: 'Conteggio attestazioni' }
            }
          },
          plugins: {
            tooltip: {
              callbacks: {
                title: (items)=> {
                  if(!items?.length) return '';
                  const i = items[0].raw.x - 1;
                  return labels[i] || '';
                },
                label: (c)=> ` ${c.raw.y}`
              }
            },
            legend: { display: false },
            title: { display: true, text: 'Attestazioni per scriba' }
          }
        }
      });
    }
  }

  // Actions
  showBtn.onclick = ()=>{
    const dedup = toggleDedup.checked;
    const useGroupsMode = useGroups.checked;
    const kind = toggleType.checked ? 'pie' : 'scatter';

    const { labels, values } = buildSeries({ dedup, useGroupsMode });
    renderChart(kind, labels, values);
  };

  hideBtn.onclick = ()=>{
    if(chart){ chart.destroy(); chart=null; }
    canvas.style.display='none';
    emptyMsg.style.display='block';
  };

  // All'avvio: nessun grafico
  hideBtn.click();
}
