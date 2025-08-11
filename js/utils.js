export const $ = (sel, root=document) => root.querySelector(sel);
export const $$ = (sel, root=document) => [...root.querySelectorAll(sel)];

export function resolvePath(link=''){
  const clean = link.replace(/^\/+/, '');
  return './' + clean;
}

export function natCompare(a, b){
  const ax=[], bx=[];
  a.replace(/(\d+)|(\D+)/g, (_,d,t)=>ax.push([d||Infinity,t||'']));
  b.replace(/(\d+)|(\D+)/g, (_,d,t)=>bx.push([d||Infinity,t||'']));
  while(ax.length && bx.length){
    const [ad,at]=ax.shift(), [bd,bt]=bx.shift();
    const n=(+ad)-(+bd); if(n) return n;
    if(at!==bt) return at>bt?1:-1;
  }
  return ax.length-bx.length;
}

export function waitForGlobals(names){
  return new Promise(res=>{
    const t=setInterval(()=>{
      if(names.every(n=>window[n])){ clearInterval(t); res(); }
    },30);
  });
}
