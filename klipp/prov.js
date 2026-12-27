/* Reklamprov: körs i en flik i Gustafs Chrome på https://gustaf-y.github.io/premiararet/qrcode.js
   window.provstart({N:3,mellan:900,vila:45000,varv:3,ids:[...]}). Läget sparas i sessionStorage och går att fortsätta.
   reklam = reklamfilm före klippet, fel150 = går inte att bädda in, trog = startade inte på 15 sekunder (provas igen) */
window.provstart = o => {
  const VARV = o.varv || 3, N = o.N || 3, NYCKEL = 'prov', g = JSON.parse(sessionStorage.getItem(NYCKEL) || '{"res":{},"trog":{}}'), res = window.__res = g.res, trog = window.__trog = g.trog, logg = [];
  (o.ids || []).forEach(i => { res[i] = res[i] || [] });
  document.open(); document.write('<!DOCTYPE html><meta charset="utf-8"><title>Reklamprov</title><style>body{background:#111;color:#eee;font:16px system-ui;margin:16px}#r{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}iframe{width:100%;aspect-ratio:16/9;border:0}</style><h1 id="s">Provar klipp, stäng inte fliken</h1><div id="r"></div>'); document.close();
  const blanda = l => l.map(i => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]), bra = k => res[k].every(x => x === 'ok');
  const ko = [], ids = Object.keys(res).filter(bra); for (let v = 0; v < VARV; v++) ko.push(...blanda(ids.filter(k => res[k].length + v < VARV)));
  const t00 = Date.now(); let nastaTid = 0, igang = N, spelade = 0;
  const spara = () => { sessionStorage.setItem(NYCKEL, JSON.stringify({ res, trog })); document.getElementById('s').textContent = 'Provar klipp, stäng inte fliken: ' + ko.length + ' kvar' };
  const nasta = p => {
    const nu = Date.now(); if (nu < nastaTid) return setTimeout(() => nasta(p), nastaTid - nu + Math.random() * 300); nastaTid = nu + (o.mellan || 900);
    let id; while (ko.length) { const k = ko.shift(); if (!bra(k) || res[k].length >= VARV) continue; id = k; break }
    if (!id) { igang--; if (!igang) document.getElementById('s').textContent = 'Klart'; return }
    p.id = id; p.t0 = Date.now(); p.fran = null; spelade++; p.y.mute(); p.y.loadVideoById({ videoId: id, startSeconds: p.st = 8 + Math.floor(Math.random() * 10) })
  };
  const klar = (p, s) => {
    const id = p.id; p.id = null;
    if (s.startsWith('trog')) { trog[id] = (trog[id] || 0) + 1; logg.push(Math.round((Date.now() - t00) / 1000) + s.slice(4)); if (trog[id] < 6) ko.push(id); nastaTid = Math.max(nastaTid, Date.now() + (o.vila || 45000)) }
    else res[id].push(s);
    p.y.stopVideo(); spara(); setTimeout(() => nasta(p), 300)
  };
  window.__lage = () => JSON.stringify({ kvar: ko.length, s: Math.round((Date.now() - t00) / 1000), spelade, igang, synlig: !document.hidden, tre: Object.values(res).filter(l => l.length >= VARV && l.every(x => x === 'ok')).length, bra: Object.values(res).filter(l => l.every(x => x === 'ok')).length, nej: Object.values(res).filter(l => l.some(x => x !== 'ok')).length, vilar: Math.max(0, Math.round((nastaTid - Date.now()) / 1000)), trog: logg.length, logg: logg.slice(-14).join(' ') });
  const kor = () => {
    for (let n = 0; n < N; n++) {
      const p = { n }, e = document.getElementById('r').appendChild(document.createElement('div')).appendChild(document.createElement('div'));
      p.y = new YT.Player(e, { width: 480, height: 270, playerVars: { controls: 0, autoplay: 1, mute: 1, rel: 0, playsinline: 1, iv_load_policy: 3, disablekb: 1, origin: location.origin }, events: { onReady: () => nasta(p), onError: ev => p.id && klar(p, 'fel' + ev.data) } });
      setInterval(() => {
        if (!p.id || !p.y.getPlayerState) return; const s = p.y.getPlayerState(), t = p.y.getCurrentTime() || 0, nu = Date.now() - p.t0;
        if (s === -1 && t > .5 && t < 7 && nu > 900) return klar(p, 'reklam');
        if (s === 1 && t >= p.st - 2) { if (p.fran == null) p.fran = t; else if (t - p.fran > 1.4) return klar(p, 'ok') }
        if (nu > 15000) klar(p, 'trog' + s)
      }, 200)
    }
  };
  if (window.YT && YT.Player) kor(); else { window.onYouTubeIframeAPIReady = kor; const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.append(s) }
  return ko.length
};
