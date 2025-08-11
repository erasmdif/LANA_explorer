import { SCALE_FACTOR } from './config.js';

export async function renderTiffToCanvas(url, canvas, scale=SCALE_FACTOR){
  const buf = await (await fetch(url)).arrayBuffer();
  const ifds = UTIF.decode(buf);              // usa window.UTIF
  UTIF.decodeImage(buf, ifds[0]);
  const { width:w, height:h } = ifds[0];
  const rgba = UTIF.toRGBA8(ifds[0]);

  const src = document.createElement('canvas');
  src.width = w; src.height = h;
  src.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(rgba), w, h), 0, 0);

  const tw = Math.max(1, Math.round(w * scale));
  const th = Math.max(1, Math.round(h * scale));
  canvas.width = tw; canvas.height = th;
  const ctx = canvas.getContext('2d'); ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(src, 0, 0, tw, th);
}

export function renderRasterToCanvas(url, canvas, scale=SCALE_FACTOR){
  return new Promise((res, rej)=>{
    const img = new Image();
    img.onload = ()=>{
      const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
      const tw = Math.max(1, Math.round(w * scale)), th = Math.max(1, Math.round(h * scale));
      canvas.width = tw; canvas.height = th;
      const ctx = canvas.getContext('2d'); ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, tw, th);
      res();
    };
    img.onerror = ()=>rej(new Error('Errore immagine: '+url));
    img.src = url;
  });
}
