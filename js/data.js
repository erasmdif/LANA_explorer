import { CSV_URL } from './config.js';

export async function loadCSV(){
  const r = await fetch(CSV_URL);
  if(!r.ok) throw new Error('CSV non trovato');
  const text = await r.text();
  const parsed = Papa.parse(text, { header:true, skipEmptyLines:true }); // usa window.Papa
  return parsed.data.filter(r => r.scriba && r.tavoletta && r.link_file);
}

export function groupByScriba(rows){
  const map = new Map();
  for(const r of rows){
    const s = r.scriba.trim(), t = r.tavoletta.trim();
    const byS = map.get(s) || new Map();
    const arr = byS.get(t) || [];
    arr.push({ link: r.link_file, rigo: (r.rigo||'').trim(), file: r.link_file.split('/').pop(), scriba: s });
    byS.set(t, arr); map.set(s, byS);
  }
  return map;
}
