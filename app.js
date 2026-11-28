// sfera che gira, la stessa della dashboard; si ferma quando la schermata d'attesa è nascosta
(function(){const c=document.getElementById('sfera'),x=c.getContext('2d'),N=260,P=[];for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.39996;P.push([Math.cos(a)*r,y,Math.sin(a)*r])}
let t=0;function f(){if(document.getElementById('attesa').style.display!=='none'){x.clearRect(0,0,340,340);t+=.006;const cs=Math.cos(t),sn=Math.sin(t);P.forEach(p=>{const X=p[0]*cs+p[2]*sn,Z=-p[0]*sn+p[2]*cs,d=(Z+1)/2;x.beginPath();x.arc(170+X*130,170+p[1]*130,.8+d*1.8,0,6.3);x.fillStyle=d>.75?'rgba(253,233,255,'+(.5+d*.5)+')':'rgba(169,155,255,'+(.15+d*.7)+')';x.fill()})}requestAnimationFrame(f)}f()})();
const NS = 'urn:x-cast:it.aiden';
const ctx = cast.framework.CastReceiverContext.getInstance();
const pezzi = {};   // id -> {tipo, mime, parti:[], totale}
const $ = id => document.getElementById(id);
let tTesto = null, tCasa = null;
const DURATA_IMMAGINE = 60;   // secondi: poi si torna alla schermata iniziale con la sfera (scelta di Stefano)

function casa() {   // schermata iniziale: sfera e scritta
  clearTimeout(tCasa);
  const img = $('img'); img.style.opacity = 0;
  setTimeout(() => { if (img.style.opacity === '0') { if (img.src.startsWith('blob:')) URL.revokeObjectURL(img.src); img.removeAttribute('src'); } }, 500);
  $('attesa').style.display = 'flex';
}

function testo(t, secondi) {
  const e = $('testo'); clearTimeout(tTesto);
  if (!t) { e.classList.remove('on'); return; }
  e.textContent = t; e.classList.add('on');
  if (secondi) tTesto = setTimeout(() => e.classList.remove('on'), secondi * 1000);
}

function completo(p, mittente, secondi) {
  const bin = atob(p.parti.join(''));
  const buf = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([buf], {type: p.mime}));
  if (p.tipo === 'immagine') {
    const img = $('img'); const vecchio = img.src;
    img.onload = () => {
      $('attesa').style.display = 'none'; img.style.opacity = 1;
      if (vecchio.startsWith('blob:')) URL.revokeObjectURL(vecchio);
      clearTimeout(tCasa); tCasa = setTimeout(casa, (secondi || DURATA_IMMAGINE) * 1000);
    };
    img.src = url;
  } else if (p.tipo === 'audio') {
    const a = $('audio');
    a.onended = () => { URL.revokeObjectURL(url); ctx.sendCustomMessage(NS, mittente, {evento: 'audio_finito', id: p.id}); };
    a.src = url; a.play().catch(e => ctx.sendCustomMessage(NS, mittente, {evento: 'errore', testo: String(e)}));
  }
}

ctx.addCustomMessageListener(NS, ev => {
  const m = ev.data;
  if (m.tipo === 'pezzo') {   // {tipo:'pezzo', id, cosa:'immagine'|'audio', mime, n, totale, dati}
    const p = pezzi[m.id] = pezzi[m.id] || {id: m.id, tipo: m.cosa, mime: m.mime, parti: [], ricevuti: 0, totale: m.totale};
    if (p.parti[m.n] === undefined) { p.parti[m.n] = m.dati; p.ricevuti++; }
    if (p.ricevuti === p.totale) { delete pezzi[m.id]; completo(p, ev.senderId, m.secondi); }
  } else if (m.tipo === 'casa') {
    casa();
  } else if (m.tipo === 'testo') {
    testo(m.testo, m.secondi);
  } else if (m.tipo === 'allarme') {
    $('allarme').classList.toggle('on', !!m.attivo);
  } else if (m.tipo === 'volume') {
    $('audio').volume = Math.max(0, Math.min(1, m.valore));
  } else if (m.tipo === 'ping') {
    ctx.sendCustomMessage(NS, ev.senderId, {evento: 'pong'});
  }
});

const opz = new cast.framework.CastReceiverOptions();
opz.disableIdleTimeout = true;   // resta acceso finché il PC non chiude
opz.customNamespaces = {[NS]: cast.framework.system.MessageType.JSON};
ctx.start(opz);
