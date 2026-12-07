{
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = s => !isFinite(s) || s < 0 ? '0:00' : Math.floor(s/60) + ':' + String(Math.floor(s%60)).padStart(2,'0');
const ms = d => d ? fmt(d/1000) : '';

const I = {
  home:'<path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z"/>',
  art:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  list:'<path d="M4 6h12M4 12h12M4 18h8"/><circle cx="19" cy="17" r="2.2"/><path d="M21.2 17V7"/>',
  mine:'<path d="M3 7h6l2 2h10v10H3z"/>',
  fav:'<path d="M12 20s-8-4.6-8-10.2A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8C20 15.4 12 20 12 20z"/>',
  play:'<path d="M7 4.5v15l13-7.5z" fill="currentColor" stroke="none"/>',
  pause:'<rect x="6" y="4.5" width="4" height="15" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4.5" width="4" height="15" rx="1" fill="currentColor" stroke="none"/>',
  prev:'<path d="M18 5v14L8 12z" fill="currentColor" stroke="none"/><path d="M6 5v14"/>',
  next:'<path d="M6 5v14l10-7z" fill="currentColor" stroke="none"/><path d="M18 5v14"/>',
  shuf:'<path d="M3 7h3c5 0 7 10 12 10h3M3 17h3c2 0 3.5-1.6 4.7-3.6M14 8.6C15 7.6 16.3 7 18 7h3M18 4l3 3-3 3M18 14l3 3-3 3"/>',
  rep:'<path d="M4 11V9a3 3 0 0 1 3-3h13M17 3l3 3-3 3M20 13v2a3 3 0 0 1-3 3H4M7 21l-3-3 3-3"/>',
  vol:'<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  mute:'<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="m17 9 5 6M22 9l-5 6"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  up:'<path d="M12 19V6M6 11l6-6 6 6"/>',
  dice:'<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/><circle cx="15" cy="9" r="1.2" fill="currentColor"/><circle cx="9" cy="15" r="1.2" fill="currentColor"/>'
};
const ic = (n, fill) => `<svg viewBox="0 0 24 24" fill="${fill||'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${I[n]}</svg>`;

/* ---------- данные ---------- */
const LIB = (window.PROFSOYUZ_LIB || []).filter(a => a.tracks && a.tracks.length);
const TR = new Map();
const ARTISTS = LIB.map((a, i) => {
  const tracks = a.tracks.map(t => {
    const o = {id:'i'+t.id, title:t.t, artist:t.a, album:t.al, year:t.y, cover:t.c, src:t.p, genre:t.g, dur:t.d, ex:t.e, artistKey:i, preview:true};
    if (!TR.has(o.id)) TR.set(o.id, o);
    return TR.get(o.id);
  });
  return {i, name:a.name, tracks, cover:tracks[0].cover};
});
const cov = (t, s) => t && t.cover ? (t.cover.includes('{s}') ? t.cover.replaceAll('{s}', s) : t.cover) : 'logo.svg';
// «В ротации»: по одному-два главных трека от каждого артиста в порядке рейтинга
const HOT = [...new Set(ARTISTS.flatMap(a => a.tracks.slice(0, a.i < 40 ? 2 : 1)))].slice(0, 80);
const ALL = [...TR.values()];
const YA = window.PROFSOYUZ_YA || {};
const yaId = t => t && !t.mine ? YA[t.id.slice(1)] : null;
/* ---------- друзья ---------- */
const FCOL = ['#ff3d8b','#2c8cff','#7a2cff','#16b39a','#ff8a1f','#e5371f'];
const FRIENDS = (window.PROFSOYUZ_FRIENDS || []).filter(f => f.tracks && f.tracks.length).map((f, fi) => {
  const tracks = f.tracks.map(t => {
    const id = 'i' + t.id;
    if (!TR.has(id)) TR.set(id, {id, title:t.t, artist:t.a, album:t.al, year:t.y, cover:t.c, src:t.p, genre:t.g, dur:t.d, ex:t.e, preview:true, added:t.added});
    else if (t.added && !TR.get(id).added) TR.get(id).added = t.added;
    return TR.get(id);
  });
  const top = [...tracks.reduce((m, t) => m.set(t.artist.split(/,| & | feat/)[0].trim(), (m.get(t.artist.split(/,| & | feat/)[0].trim()) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1]).map(x => x[0]);
  const covers = [...new Set(tracks.map(t => t.cover))].slice(0, 4);
  return {fi, name:f.name, color:f.color || FCOL[fi % FCOL.length], tracks, top, covers};
});
const GENRES = [...ALL.reduce((m, t) => m.set(t.genre, (m.get(t.genre)||0)+1), new Map())].filter(g => g[0] && g[1] > 25).sort((a,b) => b[1]-a[1]).map(g => g[0]);

/* ---------- состояние ---------- */
const store = {get:(k,d)=>{try{return JSON.parse(localStorage.getItem('pf:'+k)) ?? d}catch{return d}}, set:(k,v)=>localStorage.setItem('pf:'+k, JSON.stringify(v))};
let ME = store.get('me', null);
const favKey = () => ME && ME !== 'guest' ? 'favs:' + ME : 'favs';
const S = {view:'home', arg:null, queue:[], qi:-1, shuffle:store.get('shuf',false), repeat:store.get('rep',0), favs:new Set(store.get(favKey(),[])), genre:null, q:'', mood:null, friend:null, full:store.get('full',false), yaOn:false};
const MINE = new Map();
const au = $('#au');
au.volume = store.get('vol', 80)/100; $('#vol').value = Math.round(au.volume*100);

const sources = n => ['Аделина', 'Самир'].includes(n); // их лайки обновляются каждое утро
function saveFavs() { store.set(favKey(), [...S.favs]); }

/* ---------- профили ---------- */
const meFriend = () => FRIENDS.find(f => f.name === ME);
function syncMyFavs(first) {
  const f = meFriend(); if (!f) return;
  const k = 'seenT:' + ME, seen = new Set(store.get(k, []));
  const fresh = f.tracks.filter(t => !seen.has(t.id));
  if (first) S.favs = new Set([...f.tracks.map(t => t.id), ...S.favs]);
  else if (fresh.length) { S.favs = new Set([...fresh.map(t => t.id), ...S.favs]); setTimeout(() => toast(`${fresh.length} ${plural(fresh.length, 'новый трек', 'новых трека', 'новых треков')} в Любимом`), 900); }
  saveFavs(); store.set(k, f.tracks.map(t => t.id));
}
const plural = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? b : c;
function setMe(name) {
  ME = name; store.set('me', name);
  const had = store.get(favKey(), null);
  S.favs = new Set(had || []);
  if (name !== 'guest') syncMyFavs(!had);
  S.friend = null; S.mood = null;
  $('#who').hidden = true; document.body.classList.remove('locked');
  paintMe(); renderNav(); render();
  if (name !== 'guest') toast('Привет, ' + name + '!');
}
function paintMe() {
  const f = meFriend(), b = $('#mebtn');
  b.hidden = !ME;
  b.style.setProperty('--fc', f ? f.color : 'var(--bg3)');
  $('#meav').textContent = f ? f.name[0] : '?';
  $('#mename').textContent = f ? f.name : 'Гость';
}
function showWho() {
  $('#whogrid').innerHTML = FRIENDS.map(f => `<button class="whoc" data-me="${esc(f.name)}" style="--fc:${esc(f.color)}">
    <div class="mos">${f.covers.map(c => `<img src="${esc(c.replaceAll('{s}','200'))}" alt="">`).join('')}</div>
    <span class="whoav">${esc(f.name[0])}</span><b>${esc(f.name)}</b><span class="whot">${esc(f.top.slice(0,3).join(', '))}</span></button>`).join('');
  $('#who').hidden = false; document.body.classList.add('locked');
}

/* ---------- локальные файлы: IndexedDB ---------- */
const DB = new Promise(res => {
  const r = indexedDB.open('profsoyuz', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('files', {keyPath:'id'});
  r.onsuccess = () => res(r.result); r.onerror = () => res(null);
});
const dbAll = async () => { const d = await DB; if (!d) return []; return new Promise(r => { const q = d.transaction('files').objectStore('files').getAll(); q.onsuccess = () => r(q.result); q.onerror = () => r([]); }); };
const dbPut = async o => { const d = await DB; if (d) d.transaction('files','readwrite').objectStore('files').put(o); };
const dbDel = async id => { const d = await DB; if (d) d.transaction('files','readwrite').objectStore('files').delete(id); };
const base = n => n.replace(/\.[^.]+$/, '');
function mineTrack(rec) {
  const b = base(rec.name).replace(/^\d+[\s._-]+/, '');
  const m = b.split(/\s+[-–—]\s+/);
  return {id:rec.id, title:m[1] || b, artist:m[1] ? m[0] : 'Мои файлы', album:'Мои файлы', cover:null, blob:rec.blob, lrc:rec.lrc, mine:true, preview:false};
}
async function addFiles(list) {
  const files = [...list];
  const lrcs = new Map();
  for (const f of files) if (/\.lrc$/i.test(f.name)) lrcs.set(base(f.name).toLowerCase(), await f.text());
  let n = 0;
  for (const f of files) {
    if (!f.type.startsWith('audio') && !/\.(mp3|m4a|aac|flac|ogg|wav|opus)$/i.test(f.name)) continue;
    const rec = {id:'m'+f.name+f.size, name:f.name, blob:f, lrc:lrcs.get(base(f.name).toLowerCase()) || null};
    const old = MINE.get(rec.id); if (!rec.lrc && old) rec.lrc = old.lrc;
    await dbPut(rec); MINE.set(rec.id, mineTrack(rec)); n++;
  }
  // .lrc, добавленные отдельно, цепляем к уже загруженным трекам
  for (const [k, txt] of lrcs) for (const t of MINE.values()) if (base(t.id.slice(1).replace(/\d+$/, '')).toLowerCase() === k || (t.artist+' - '+t.title).toLowerCase() === k) { t.lrc = txt; }
  toast(n ? `Добавлено файлов: ${n}` : lrcs.size ? 'Тексты подключены' : 'Аудиофайлов не нашлось');
  go('mine');
}
dbAll().then(rs => { rs.forEach(r => MINE.set(r.id, mineTrack(r))); renderNav(); if (S.view === 'mine') render(); });

/* ---------- LRC ---------- */
function parseLrc(txt) {
  if (!txt) return null;
  const out = [];
  txt.split(/\r?\n/).forEach(l => {
    const tags = [...l.matchAll(/\[(\d+):(\d+(?:[.:]\d+)?)\]/g)];
    const text = l.replace(/\[[^\]]*\]/g, '').trim();
    tags.forEach(m => out.push({t:+m[1]*60 + parseFloat(m[2].replace(':','.')), text}));
  });
  return out.length ? out.sort((a,b) => a.t-b.t) : txt.split(/\r?\n/).filter(Boolean).map(text => ({t:-1, text}));
}

/* ---------- навигация ---------- */
const NAV = [['home','Главная','home'],['artists','Артисты','art'],['tracks','Треки','list'],['mine','Мои файлы','mine'],['favs','Любимое','fav']];
function renderNav() {
  const cnt = {artists:ARTISTS.length, tracks:ALL.length, mine:MINE.size || '', favs:S.favs.size || ''};
  const cur = S.view === 'artist' ? 'artists' : S.view === 'mix' ? 'favs' : S.view;
  $('#nav').innerHTML = NAV.map(([k,l,i]) => `<button data-go="${k}" aria-current="${cur===k}">${ic(i)}<span>${l}</span><span class="n">${cnt[k] ?? ''}</span></button>`).join('');
  $('#tabs').innerHTML = NAV.map(([k,l,i]) => `<button data-go="${k}" aria-current="${cur===k}">${ic(i)}<span>${l.split(' ')[0]}</span></button>`).join('');
  $('#railnote').textContent = `${ARTISTS.length} артистов, ${ALL.length} треков. Из каталога играют превью по 30 секунд, свои файлы целиком.`;
}
function go(view, arg) { S.view = view; S.arg = arg; if (view !== 'tracks') { S.q = ''; $('#q').value = ''; } renderNav(); render(); $('#main').scrollTop = 0; }

/* ---------- куски разметки ---------- */
const trackRow = (t, i, ctx) => `<div class="tr${cur()===t?' on':''}" role="button" tabindex="0" data-play="${esc(t.id)}" data-ctx="${ctx}">
  <span class="no">${i+1}</span><img loading="lazy" src="${esc(cov(t,100))}" alt="">
  <div><div class="tt">${t.added && Date.now() - Date.parse(t.added) < 7*864e5 && S.view === 'favs' ? '<span class="new">новое</span>' : ''}${esc(t.title)}</div><div class="ta">${t.ex?'<span class="e">E</span>':''}${esc(t.artist)}</div></div>
  <span class="tal">${esc(t.album || '')}</span>
  <button class="heart" data-fav="${esc(t.id)}" aria-pressed="${S.favs.has(t.id)}" aria-label="В любимое">${ic('fav', S.favs.has(t.id)?'currentColor':'none')}</button>
  <span class="dur">${t.mine ? '' : ms(t.dur)}</span></div>`;
const tcard = (t, ctx) => `<button class="card" data-play="${esc(t.id)}" data-ctx="${ctx}"><div class="cv"><img loading="lazy" src="${esc(cov(t,300))}" alt=""><span class="pl">${ic('play')}</span></div><b>${esc(t.title)}</b><span>${esc(t.artist)}</span></button>`;
const acard = a => `<button class="card ar" data-artist="${a.i}"><div class="cv"><img loading="lazy" src="${esc(cov(a,300))}" alt=""></div><b>${esc(a.name)}</b><span>${a.tracks.length} треков</span></button>`;
const CTX = {};
const list = (key, arr) => (CTX[key] = arr, arr);

function render() {
  const v = $('#view');
  if (S.q) return renderSearch(v);
  if (S.view === 'home') {
    const t = cur() || HOT[0];
    const fresh = list('fresh', [...ALL].filter(x => x.year >= '2025').sort((a,b) => b.year.localeCompare(a.year)).slice(0, 24));
    list('hot', HOT);
    v.innerHTML = `
    <div class="wave" id="wave"><canvas id="wcv"></canvas><img class="wstamp" src="logo.svg" alt="">
      <div class="wc">
        <h1 id="wh">${S.friend != null ? 'Волна · ' + esc(FRIENDS[S.friend].name) : 'Волна'}</h1>
        <p class="wsub" id="wsubt">${S.friend != null ? friendSub(FRIENDS[S.friend]) : `Бесконечный поток из ${ALL.length} треков. Выберите настроение или просто жмите.`}</p>
        <button class="wbtn" id="wplay" aria-label="Играть волну">${ic(cur() && !au.paused ? 'pause' : 'play')}</button>
        <div class="wnow" id="wnow" ${cur() ? '' : 'hidden'}><img src="${esc(cov(cur(),100))}" alt=""><span>${esc(cur() ? cur().title + ' · ' + cur().artist : '')}</span></div>
      </div>
    </div>
    <div class="moods">${MOODS.map((m,i) => `<button class="mood" data-mood="${i}" aria-pressed="${S.mood===i}"><i style="background:${m.c}"></i>${m.n}</button>`).join('')}</div>
    ${FRIENDS.length ? `<div class="sec"><div class="sechead"><h2>Волны друзей</h2></div><div class="friends">${[...FRIENDS].sort((a, b) => (b.name === ME) - (a.name === ME)).map(f => `<button class="fr" data-friend="${f.fi}" aria-pressed="${S.friend===f.fi}" style="--fc:${esc(f.color)}">
      <div class="mos">${f.covers.map(c => `<img loading="lazy" src="${esc(c.replace('{s}','200').replace('{s}','200'))}" alt="">`).join('')}</div>
      <div class="frb"><span class="av">${esc(f.name[0])}</span><div><b>${f.name === ME ? 'Моя волна' : esc(f.name)}</b><span>${f.name === ME ? '' : 'Волна · '}${esc(f.top.slice(0,3).join(', '))}</span></div><span class="frp">${ic('play')}</span></div>
    </button>`).join('')}</div></div>` : ''}
    <div class="sec"><div class="sechead"><h2>В ротации</h2><button class="link" data-go="tracks">Все треки</button></div><div class="rowscroll">${HOT.slice(0,24).map(x => tcard(x,'hot')).join('')}</div></div>
    <div class="sec"><div class="sechead"><h2>Состав профсоюза</h2><button class="link" data-go="artists">Все ${ARTISTS.length}</button></div><div class="rowscroll">${ARTISTS.slice(0,24).map(acard).join('')}</div></div>
    ${fresh.length ? `<div class="sec"><div class="sechead"><h2>Свежее, 2025–2026</h2></div><div class="rowscroll">${fresh.map(x => tcard(x,'fresh')).join('')}</div></div>` : ''}
    <div class="sec"><div class="sechead"><h2>Топ по артистам</h2></div><div class="tl">${HOT.slice(0,20).map((x,i) => trackRow(x,i,'hot')).join('')}</div></div>`;
    $('#wplay').onclick = () => cur() ? toggle() : startWave(S.mood ?? 0);
    if (S.friend != null) WAVE.target = FRIENDS[S.friend].color;
    startCanvas();
    tint(t);
  } else if (S.view === 'artists') {
    v.innerHTML = `<h1>Артисты</h1><p class="lead">${ARTISTS.length} артистов, которых слушают от 14 до 35: рэп, поп, инди и классика русского рока.</p><div class="agrid" style="margin-top:26px">${ARTISTS.map(acard).join('')}</div>`;
  } else if (S.view === 'artist') {
    const a = ARTISTS[S.arg]; list('artist', a.tracks);
    const albums = [...new Set(a.tracks.map(t => t.album).filter(Boolean))].length;
    v.innerHTML = `<div class="ahead" id="ahead"><img src="${esc(cov(a,400))}" alt=""><div><h1>${esc(a.name)}</h1><p>${a.tracks.length} треков, ${albums} релизов</p><div class="t-actions"><button class="btn" id="aplay">${ic('play')}Слушать</button><button class="btn ghost" id="ashuf">${ic('shuf')}Вперемешку</button></div></div></div>
    <div class="sec"><div class="tl">${a.tracks.map((t,i) => trackRow(t,i,'artist')).join('')}</div></div>`;
    $('#aplay').onclick = () => playList(a.tracks, 0);
    $('#ashuf').onclick = () => { const x = [...a.tracks]; shuffleArr(x); playList(x, 0); };
    tint(a.tracks[0], $('#ahead'));
  } else if (S.view === 'tracks') {
    const arr = list('tracks', S.genre ? ALL.filter(t => t.genre === S.genre) : ALL);
    v.innerHTML = `<h1>Треки</h1><div class="chips"><button data-genre="" aria-pressed="${!S.genre}">Все ${ALL.length}</button>${GENRES.map(g => `<button data-genre="${esc(g)}" aria-pressed="${S.genre===g}">${esc(g)}</button>`).join('')}</div><div class="tl" id="tl"></div>`;
    lazyRows($('#tl'), arr, 'tracks');
  } else if (S.view === 'mine') {
    const arr = list('mine', [...MINE.values()].sort((a,b) => (a.artist+a.title).localeCompare(b.artist+b.title)));
    v.innerHTML = `<h1>Мои файлы</h1>
    <div class="drop" id="drop" style="margin-top:22px"><div class="big">${ic('up')}</div><div><h2>Перетащите сюда свою музыку</h2><p class="lead">mp3, m4a, flac, ogg. Файлы остаются в браузере и играют целиком без интернета. Положите рядом .lrc с тем же именем, и текст пойдёт синхронно. Имя вида «Артист - Трек.mp3» разберётся само.</p><div class="acts"><button class="btn" id="pickd">Выбрать папку</button><button class="btn ghost" id="pickf">Выбрать файлы</button></div></div></div>
    <div class="sec"><div class="sechead"><h2>${arr.length ? arr.length + ' в коллекции' : 'Пока пусто'}</h2>${arr.length ? '<button class="link" id="clr">Очистить</button>' : ''}</div><div class="tl">${arr.map((t,i) => trackRow(t,i,'mine')).join('')}</div></div>`;
    const d = $('#drop');
    d.ondragover = e => { e.preventDefault(); d.classList.add('over'); };
    d.ondragleave = () => d.classList.remove('over');
    d.ondrop = e => { e.preventDefault(); d.classList.remove('over'); addFiles(e.dataTransfer.files); };
    $('#pickd').onclick = () => $('#dpick').click();
    $('#pickf').onclick = () => $('#fpick').click();
    if ($('#clr')) $('#clr').onclick = () => { if (confirm('Удалить все свои файлы из «Профсоюза»?')) { for (const id of MINE.keys()) dbDel(id); MINE.clear(); go('mine'); } };
  } else if (S.view === 'favs') {
    const arr = list('favs', [...S.favs].map(id => TR.get(id) || MINE.get(id)).filter(Boolean));
    v.innerHTML = `<h1>${meFriend() ? 'Любимое · ' + esc(ME) : 'Любимое'}</h1>${meFriend() && sources(ME) ? '<p class="lead">Каждое утро сюда сами добавляются новые лайки из Яндекс Музыки.</p>' : ''}${arr.length ? `<div class="t-actions" style="margin:20px 0"><button class="btn" style="background:var(--ink);color:var(--bg)" id="fplay">${ic('play')}Слушать всё</button></div><div class="tl">${arr.map((t,i) => trackRow(t,i,'favs')).join('')}</div>` : '<p class="empty">Нажмите на сердце у любого трека, и он окажется здесь.</p>'}`;
    if ($('#fplay')) { $('#fplay').onclick = () => playList(arr, 0); $('#fplay').insertAdjacentHTML('afterend', '<button class="btn" style="background:var(--bg2);color:var(--ink)" id="fshare">Поделиться подборкой</button>'); $('#fshare').onclick = () => shareMix(arr); }
  } else if (S.view === 'mix') {
    const arr = list('mix', S.arg.ids.map(id => TR.get('i' + id)).filter(Boolean));
    v.innerHTML = `<h1>${esc(S.arg.name || 'Подборка от друга')}</h1><p class="lead">${arr.length} треков. Сохраните к себе, чтобы не потерять.</p>
    <div class="mixhead"><button class="btn" style="background:var(--ink);color:var(--bg)" id="mplay">${ic('play')}Слушать</button><button class="btn" style="background:var(--bg2);color:var(--ink)" id="msave">${ic('fav')}Всё в любимое</button></div>
    <div class="tl">${arr.map((t,i) => trackRow(t,i,'mix')).join('')}</div>`;
    $('#mplay').onclick = () => arr.length && playList(arr, 0);
    $('#msave').onclick = () => { arr.forEach(t => S.favs.add(t.id)); saveFavs(); renderNav(); render(); toast('Сохранено в любимое'); };
  }
}
function lazyRows(el, arr, ctx) {
  let n = 0;
  const more = () => { el.insertAdjacentHTML('beforeend', arr.slice(n, n + 120).map((t,i) => trackRow(t, n + i, ctx)).join('')); n += 120; };
  more();
  const sent = document.createElement('div'); el.after(sent);
  const io = new IntersectionObserver(e => { if (e[0].isIntersecting && n < arr.length) more(); else if (n >= arr.length) io.disconnect(); }, {root:$('#main'), rootMargin:'600px'});
  io.observe(sent);
}
function renderSearch(v) {
  const q = S.q.toLowerCase().replace(/ё/g,'е');
  const m = s => (s||'').toLowerCase().replace(/ё/g,'е').includes(q);
  const as = ARTISTS.filter(a => m(a.name)).slice(0, 12);
  const ts = list('search', [...ALL, ...MINE.values()].filter(t => m(t.title) || m(t.artist) || m(t.album)).slice(0, 200));
  v.innerHTML = `<h1>«${esc(S.q)}»</h1>${as.length ? `<div class="sec"><h2 style="margin-bottom:16px">Артисты</h2><div class="rowscroll">${as.map(acard).join('')}</div></div>` : ''}
  <div class="sec"><h2 style="margin-bottom:16px">Треки</h2>${ts.length ? `<div class="tl">${ts.map((t,i) => trackRow(t,i,'search')).join('')}</div>` : '<p class="empty">Ничего не нашлось. Попробуйте латиницей или добавьте свой файл в «Мои файлы».</p>'}</div>`;
}


/* ---------- настроения и волна ---------- */
const gm = (...k) => t => k.some(x => (t.genre || '').toLowerCase().includes(x));
const MOODS = [
  {n:'Всё подряд', c:'linear-gradient(135deg,#e5371f,#ffb21f)', f:() => true},
  {n:'Рэп', c:'linear-gradient(135deg,#7a2cff,#ff2c8a)', f:gm('hip','rap','рэп','хип')},
  {n:'Поп', c:'linear-gradient(135deg,#ff5f9e,#ffd23f)', f:gm('pop','поп')},
  {n:'Рок', c:'linear-gradient(135deg,#2b2b2b,#e5371f)', f:gm('rock','рок','metal','punk')},
  {n:'Инди и альтернатива', c:'linear-gradient(135deg,#1fb5a9,#2c5cff)', f:gm('altern','indie','инди','альтер')},
  {n:'Танцевальное', c:'linear-gradient(135deg,#00d2ff,#7a2cff)', f:gm('dance','electr','house','электр','танц')},
  {n:'Свежее', c:'linear-gradient(135deg,#9dff3f,#1fb5a9)', f:t => t.year >= '2025'},
  {n:'Любимое', c:'linear-gradient(135deg,#e5371f,#7a0f0f)', f:t => S.favs.has(t.id)}
];
function spread(arr) {
  // чередуем артистов, чтобы подряд не шли два трека одного исполнителя
  for (let k = 1; k < arr.length; k++) if (arr[k].artist === arr[k-1].artist) { const j = arr.findIndex((x, m) => m > k && x.artist !== arr[k-1].artist); if (j > 0) [arr[k], arr[j]] = [arr[j], arr[k]]; }
  return arr;
}
function runWave(arr) {
  CTX.wave = arr;
  document.querySelectorAll('[data-mood]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.mood === S.mood));
  document.querySelectorAll('[data-friend]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.friend === S.friend));
  const sh = S.shuffle; S.shuffle = false; playList(arr, 0); S.shuffle = sh;
}
function waveHead(title, sub) { const h = $('#wh'), w = $('#wsubt'); if (h) h.textContent = title; if (w) w.textContent = sub; }
function startWave(i) {
  S.mood = i; S.friend = null;
  let arr = ALL.filter(MOODS[i].f);
  if (!arr.length) { toast('Здесь пока пусто'); arr = ALL; }
  waveHead(i ? 'Волна · ' + MOODS[i].n : 'Волна', `Бесконечный поток из ${ALL.length} треков. Выберите настроение или просто жмите.`);
  runWave(spread(shuffleArr([...arr])));
}
function friendSub(f) { return `Что сейчас слушает ${f.name}: ${f.top.slice(0, 4).join(', ')} и похожее.`; }
function friendWave(fi) {
  const f = FRIENDS[fi]; S.friend = fi; S.mood = null;
  // 70% — треки друга, 30% — другие песни его любимых артистов из каталога
  const own = new Set(f.tracks.map(t => t.id)), fav = new Set(f.top.slice(0, 25).map(a => a.toLowerCase()));
  const extra = shuffleArr(ALL.filter(t => !own.has(t.id) && fav.has(t.artist.split(/,| & | feat/)[0].trim().toLowerCase()))).slice(0, Math.round(f.tracks.length * .43));
  const mine = shuffleArr([...f.tracks]), out = [];
  while (mine.length || extra.length) { for (let k = 0; k < 2 && mine.length; k++) out.push(mine.pop()); if (extra.length) out.push(extra.pop()); }
  WAVE.target = f.color;
  waveHead('Волна · ' + f.name, friendSub(f));
  $('#wave')?.scrollIntoView({block:'nearest', behavior:'smooth'});
  runWave(spread(out));
}
const WAVE = {target:'#e5371f', rgb:[229,55,31], raf:0};
function startCanvas() {
  cancelAnimationFrame(WAVE.raf);
  const c = $('#wcv'); if (!c) return;
  const x = c.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const parse = s => { const m = String(s).match(/\d+/g); if (s[0] === '#') return [1,3,5].map(i => parseInt(s.slice(i, i+2), 16)); return m ? m.slice(0,3).map(Number) : [229,55,31]; };
  let t0 = performance.now();
  const frame = now => {
    if (!c.isConnected) return;
    const W = c.clientWidth, H = c.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    if (c.width !== W * dpr) { c.width = W * dpr; c.height = H * dpr; }
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const tg = parse(WAVE.target); WAVE.rgb = WAVE.rgb.map((v, i) => v + (tg[i] - v) * .04);
    const [r, g, b] = WAVE.rgb.map(Math.round);
    const speed = au.paused ? .25 : 1, T = (now - t0) / 1000 * speed + 10;
    x.fillStyle = '#0b0909'; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'lighter';
    const hue = [[r,g,b],[Math.min(255,b+90),r*.5,Math.min(255,g+60)],[Math.min(255,r+40),Math.min(255,g+90),b*.6]];
    for (let k = 0; k < 6; k++) {
      const cx = W/2 + Math.sin(T*.31 + k*1.7) * W * .32, cy = H/2 + Math.cos(T*.27 + k*2.3) * H * .28;
      const rad = Math.max(W, H) * (.32 + .1 * Math.sin(T*.5 + k));
      const [cr, cg, cb] = hue[k % 3].map(Math.round);
      const gr = x.createRadialGradient(cx, cy, 0, cx, cy, rad);
      gr.addColorStop(0, `rgba(${cr},${cg},${cb},.55)`); gr.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
      x.fillStyle = gr; x.fillRect(0, 0, W, H);
    }
    x.globalCompositeOperation = 'source-over';
    // звуковые кольца
    x.strokeStyle = 'rgba(255,255,255,.16)'; x.lineWidth = 1.5;
    for (let k = 0; k < 4; k++) {
      x.beginPath();
      const base = Math.min(W, H) * (.2 + k * .09);
      for (let a = 0; a <= 64; a++) {
        const ang = a / 64 * Math.PI * 2, rr = base + Math.sin(ang * (3 + k) + T * (1.2 + k * .3)) * (6 + k * 3) * (au.paused ? .4 : 1);
        const px = W/2 + Math.cos(ang) * rr, py = H/2 + Math.sin(ang) * rr;
        a ? x.lineTo(px, py) : x.moveTo(px, py);
      }
      x.stroke();
    }
    x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, 0, W, H);
    if (!still) WAVE.raf = requestAnimationFrame(frame);
  };
  WAVE.raf = requestAnimationFrame(frame);
}

/* ---------- цвет из обложки ---------- */
const tintCache = new Map();
function tint(t, el) {
  el = el || $('#wave'); if (!el || !t || !t.cover) return;
  const apply = c => { if (el.id === 'wave') { if (S.friend == null) WAVE.target = c; document.documentElement.style.setProperty('--dyn', c); } else el.style.background = c; };
  if (tintCache.has(t.cover)) return apply(tintCache.get(t.cover));
  const img = new Image(); img.crossOrigin = 'anonymous';
  img.onload = () => {
    try {
      const c = document.createElement('canvas'); c.width = c.height = 24;
      const x = c.getContext('2d', {willReadFrequently:true}); x.drawImage(img, 0, 0, 24, 24);
      const d = x.getImageData(0, 0, 24, 24).data;
      let best = null, bs = -1;
      for (let i = 0; i < d.length; i += 4) {
        const [r,g,b] = [d[i],d[i+1],d[i+2]], mx = Math.max(r,g,b), mn = Math.min(r,g,b);
        const s = (mx - mn) * (mx > 40 && mx < 235 ? 1 : .2);
        if (s > bs) { bs = s; best = [r,g,b]; }
      }
      const k = bs < 40 ? .55 : .78;
      const col = bs < 25 ? '#3a3330' : `rgb(${best.map(v => Math.round(v*k)).join(',')})`;
      tintCache.set(t.cover, col); apply(col);
    } catch { apply('var(--red)'); }
  };
  img.onerror = () => apply('var(--red)');
  img.src = cov(t, 60);
}

/* ---------- плеер ---------- */
const cur = () => S.queue[S.qi];
let objUrl = null, lyrics = null, lastLine = -1;
function shuffleArr(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function playList(arr, i) {
  S.queue = [...arr]; S.qi = i;
  if (S.shuffle) { const first = S.queue.splice(i, 1)[0]; shuffleArr(S.queue); S.queue.unshift(first); S.qi = 0; }
  load(true);
}
function load(autoplay) {
  const t = cur(); if (!t) return;
  if (objUrl) { URL.revokeObjectURL(objUrl); objUrl = null; }
  const ya = S.full ? yaId(t) : null;
  S.yaOn = !!ya;
  showYa(t, ya);
  if (ya) { au.pause(); au.removeAttribute('src'); au.load(); lyrics = null; paint(); return; }
  au.src = t.blob ? (objUrl = URL.createObjectURL(t.blob)) : t.src;
  lyrics = parseLrc(t.lrc); lastLine = -1;
  if (autoplay) au.play().catch(() => toast('Не удалось включить трек'));
  paint();
  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({title:t.title, artist:t.artist, album:t.album || 'Профсоюз', artwork:[{src:cov(t,512), sizes:'512x512'}]});
  }
}
function toggle() { if (!cur()) return playList(HOT, 0); if (S.yaOn) return toast('Пауза и звук — в плеере Яндекса'); au.paused ? au.play() : au.pause(); }
function showYa(t, ya) {
  const p = $('#yap');
  p.hidden = !S.full;
  $('#yaopen').href = 'https://music.yandex.ru/search?text=' + encodeURIComponent(t ? t.artist + ' ' + t.title : '');
  if (!S.full) { $('#yaf').removeAttribute('src'); return; }
  if (ya) {
    const [tid, aid] = ya.split(':');
    const src = `https://music.yandex.ru/iframe/track/${tid}/${aid}`;
    if ($('#yaf').getAttribute('src') !== src) $('#yaf').src = src;
    $('#yaf').hidden = false;
    $('#yaopen').href = `https://music.yandex.ru/album/${aid}/track/${tid}`;
    $('#yan').textContent = 'Целиком играет, если в этом браузере выполнен вход в Яндекс с подпиской Плюс. Следующий трек — кнопкой ⏭ внизу.';
  } else {
    $('#yaf').hidden = true; $('#yaf').removeAttribute('src');
    $('#yan').textContent = t && t.mine ? 'Это ваш файл, он и так играет целиком.' : 'Этого трека в Яндексе не нашлось, играет превью.';
  }
}
function setFull(on) {
  S.full = on; store.set('full', on);
  if (cur()) load(on ? false : true); else showYa(null, null);
  paintButtons();
  toast(on ? 'Полные версии через Яндекс Музыку' : 'Снова превью 30 секунд');
}
function step(d) {
  if (!S.queue.length) return;
  if (d < 0 && au.currentTime > 3) { au.currentTime = 0; return; }
  let n = S.qi + d;
  if (n >= S.queue.length) { if (S.repeat === 1) n = 0; else { au.pause(); return; } }
  if (n < 0) n = S.repeat === 1 ? S.queue.length - 1 : 0;
  S.qi = n; load(true);
}
au.onended = () => S.repeat === 2 ? (au.currentTime = 0, au.play()) : step(1);
au.onplay = au.onpause = () => { paintButtons(); const b = $('#wplay'); if (b) b.innerHTML = ic(au.paused ? 'play' : 'pause'); };
au.onerror = () => { if (au.src) { toast('Трек недоступен, переключаем'); setTimeout(() => step(1), 600); } };

function paint() {
  const t = cur(); if (!t) return;
  $('#pimg').src = cov(t, 120); $('#ptitle').textContent = t.title; $('#partist').textContent = t.artist;
  $('#pbadge').hidden = !t.preview || S.yaOn;
  $('#fya').hidden = !!t.mine;
  $('#fimg').src = cov(t, 800); $('#fblur').style.backgroundImage = `url("${cov(t, 300)}")`;
  $('#ftitle').textContent = t.title; $('#fartist').textContent = t.artist;
  document.title = `${t.title} · ${t.artist} — Профсоюз`;
  paintButtons(); paintRight();
  document.querySelectorAll('.tr').forEach(r => r.classList.toggle('on', r.dataset.play === t.id));
  const w = $('#wnow'); if (w) { w.hidden = false; w.querySelector('img').src = cov(t, 100); w.querySelector('span').textContent = t.title + ' · ' + t.artist; tint(t); }
}
function paintButtons() {
  const p = au.paused;
  $('#bplay').innerHTML = ic(p ? 'play' : 'pause'); $('#bplay').setAttribute('aria-label', p ? 'Играть' : 'Пауза');
  $('#bshuf').innerHTML = ic('shuf'); $('#bshuf').setAttribute('aria-pressed', S.shuffle);
  $('#brep').innerHTML = ic('rep') + (S.repeat === 2 ? '<span class="one">1</span>' : ''); $('#brep').setAttribute('aria-pressed', S.repeat > 0);
  $('#bprev').innerHTML = ic('prev'); $('#bnext').innerHTML = ic('next');
  $('#bmute').innerHTML = ic(au.muted || au.volume === 0 ? 'mute' : 'vol');
  const t = cur(), f = t && S.favs.has(t.id);
  $('#bfav').innerHTML = ic('fav', f ? 'currentColor' : 'none'); $('#bfav').setAttribute('aria-pressed', !!f);
  $('#fctl').innerHTML = `<button class="ib" data-a="shuf" aria-pressed="${S.shuffle}" aria-label="Перемешать">${ic('shuf')}</button><button class="ib" data-a="prev" aria-label="Предыдущий">${ic('prev')}</button><button class="pp" data-a="play" aria-label="Играть или пауза">${ic(p ? 'play' : 'pause')}</button><button class="ib" data-a="next" aria-label="Следующий">${ic('next')}</button><button class="ib" data-a="fav" aria-pressed="${!!f}" aria-label="В любимое">${ic('fav', f ? 'currentColor' : 'none')}</button>`;
  $('#fclose').innerHTML = ic('down');
  $('#bfull').setAttribute('aria-pressed', S.full); $('#fya').setAttribute('aria-pressed', S.full); $('#fyat').textContent = S.full ? 'Полные версии включены' : 'Слушать целиком';
}
function paintRight() {
  const fr = $('#fright'), t = cur();
  if (lyrics) {
    fr.innerHTML = `<div class="lyr">${lyrics.map((l,i) => `<p data-i="${i}">${esc(l.text) || '♪'}</p>`).join('')}</div>`;
  } else {
    const start = S.qi, up = S.queue.slice(start, start + 30);
    fr.innerHTML = `<div class="qhead">Дальше в очереди</div><div class="tl">${up.map((x,i) => `<div class="tr${i===0?' on':''}" role="button" tabindex="0" data-qi="${start+i}"><img loading="lazy" src="${esc(cov(x,100))}" alt=""><div><div class="tt">${esc(x.title)}</div><div class="ta">${esc(x.artist)}</div></div><span class="dur">${x.mine ? '' : ms(x.dur)}</span></div>`).join('')}</div>${t && t.mine ? '' : '<p class="ta" style="margin-top:18px;opacity:.7">Синхронный текст появится для своих файлов с .lrc рядом.</p>'}`;
  }
}
au.ontimeupdate = () => {
  const c = au.currentTime, d = au.duration || 0, v = d ? c / d * 1000 : 0;
  for (const [s, a, b] of [['#seek','#tcur','#tdur'], ['#fseek','#fcur','#fdur']]) {
    const r = $(s); if (!r.matches(':active')) { r.value = v; r.style.setProperty('--v', v/10 + '%'); }
    $(a).textContent = fmt(c); $(b).textContent = fmt(d);
  }
  $('#pmini').style.width = v/10 + '%';
  if (lyrics && lyrics[0].t >= 0) {
    let i = -1; for (let k = 0; k < lyrics.length; k++) if (lyrics[k].t <= c + .15) i = k; else break;
    if (i !== lastLine) {
      lastLine = i;
      document.querySelectorAll('.lyr p').forEach((p, k) => { p.classList.toggle('on', k === i); p.classList.toggle('past', k < i); });
      const el = document.querySelector('.lyr p.on'); if (el && $('#full').classList.contains('open')) el.scrollIntoView({block:'center', behavior:'smooth'});
    }
  }
};
for (const s of ['#seek', '#fseek']) $(s).oninput = e => { const v = +e.target.value; e.target.style.setProperty('--v', v/10 + '%'); if (au.duration) au.currentTime = v / 1000 * au.duration; };
$('#vol').oninput = e => { au.volume = e.target.value / 100; au.muted = false; e.target.style.setProperty('--v', e.target.value + '%'); store.set('vol', +e.target.value); paintButtons(); };
$('#vol').style.setProperty('--v', $('#vol').value + '%');
$('#bmute').onclick = () => { au.muted = !au.muted; paintButtons(); };
$('#bplay').onclick = toggle; $('#bnext').onclick = () => step(1); $('#bprev').onclick = () => step(-1);
$('#bshuf').onclick = () => { S.shuffle = !S.shuffle; store.set('shuf', S.shuffle); if (S.shuffle && S.queue.length) { const c = S.queue.splice(S.qi, 1)[0]; shuffleArr(S.queue); S.queue.unshift(c); S.qi = 0; } paintButtons(); paintRight(); toast(S.shuffle ? 'Перемешано' : 'По порядку'); };
$('#brep').onclick = () => { S.repeat = (S.repeat + 1) % 3; store.set('rep', S.repeat); paintButtons(); toast(['Без повтора','Повтор очереди','Повтор трека'][S.repeat]); };
$('#bfav').onclick = () => cur() && fav(cur().id);
$('#bfull').onclick = () => setFull(!S.full);
$('#fya').onclick = () => setFull(!S.full);
$('#yaclose').onclick = () => setFull(false);
$('#pnow').onclick = () => cur() && openFull(true);
$('#fclose').onclick = () => openFull(false);
$('#fctl').onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'play') toggle(); if (a === 'next') step(1); if (a === 'prev') step(-1); if (a === 'shuf') $('#bshuf').click(); if (a === 'fav') $('#bfav').click(); };
$('#fright').onclick = e => {
  const q = e.target.closest('[data-qi]'); if (q) { S.qi = +q.dataset.qi; load(true); return; }
  const p = e.target.closest('.lyr p'); if (p && lyrics[+p.dataset.i].t >= 0) au.currentTime = lyrics[+p.dataset.i].t;
};
function openFull(on) { $('#full').classList.toggle('open', on); if (on) { paintRight(); lastLine = -1; au.ontimeupdate(); } }
function fav(id) {
  S.favs.has(id) ? S.favs.delete(id) : S.favs.add(id);
  saveFavs();
  document.querySelectorAll(`[data-fav="${CSS.escape(id)}"]`).forEach(b => { const f = S.favs.has(id); b.setAttribute('aria-pressed', f); b.innerHTML = ic('fav', f ? 'currentColor' : 'none'); });
  paintButtons(); renderNav(); toast(S.favs.has(id) ? 'Добавлено в любимое' : 'Убрано из любимого');
  if (S.view === 'favs') render();
}
let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 1800); }

/* ---------- подборки по ссылке ---------- */
async function shareMix(arr) {
  const ids = arr.filter(t => !t.mine).map(t => t.id.slice(1)).slice(0, 150);
  if (!ids.length) return toast('Свои файлы по ссылке не передать');
  const name = prompt('Как назвать подборку?', 'Моя подборка') ?? null; if (name === null) return;
  const url = location.origin + location.pathname + '#mix=' + ids.join('.') + '&n=' + encodeURIComponent(name.slice(0, 60));
  try { if (navigator.share) await navigator.share({title:'Профсоюз: ' + name, url}); else { await navigator.clipboard.writeText(url); toast('Ссылка скопирована'); } }
  catch (e) { if (e.name !== 'AbortError') prompt('Скопируйте ссылку', url); }
}
function readHash() {
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.get('mix')) { go('mix', {ids:h.get('mix').split('.').filter(x => /^\d+$/.test(x)), name:h.get('n')}); history.replaceState(null, '', location.pathname); return true; }
}
window.addEventListener('hashchange', readHash);

/* ---------- установка как приложение ---------- */
let deferred = null;
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; $('#binst').hidden = false; });
$('#binst').onclick = async () => {
  if (deferred) { deferred.prompt(); await deferred.userChoice; deferred = null; $('#binst').hidden = true; }
  else $('#ioshint').hidden = false;
};
$('#ioshide').onclick = () => { $('#ioshint').hidden = true; store.set('ioshint', 1); };
if (!standalone && /iphone|ipad|ipod/i.test(navigator.userAgent)) $('#binst').hidden = false;
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});

/* ---------- события ---------- */
document.addEventListener('click', e => {
  const f = e.target.closest('[data-fav]'); if (f) { e.stopPropagation(); return fav(f.dataset.fav); }
  const g = e.target.closest('[data-go]'); if (g) return go(g.dataset.go);
  const a = e.target.closest('[data-artist]'); if (a) return go('artist', +a.dataset.artist);
  const md = e.target.closest('[data-mood]'); if (md) return startWave(+md.dataset.mood);
  const wm = e.target.closest('[data-me]'); if (wm) return setMe(wm.dataset.me);
  const fd = e.target.closest('[data-friend]'); if (fd) return friendWave(+fd.dataset.friend);
  const gn = e.target.closest('[data-genre]'); if (gn) { S.genre = gn.dataset.genre || null; return render(); }
  const p = e.target.closest('[data-play]');
  if (p && !p.closest('#fright')) {
    const arr = CTX[p.dataset.ctx] || ALL, i = arr.findIndex(t => t.id === p.dataset.play);
    if (cur() && cur().id === p.dataset.play) return toggle();
    if (i >= 0) playList(arr, i);
  }
});
document.addEventListener('keydown', e => {
  if (e.target.matches('input')) { if (e.key === 'Escape') { e.target.value = ''; e.target.dispatchEvent(new Event('input')); e.target.blur(); } return; }
  if (e.key === 'Enter' && e.target.matches('[data-play],[data-qi]')) return e.target.click();
  if (e.code === 'Space') { e.preventDefault(); toggle(); }
  else if (e.key === 'ArrowRight' && e.shiftKey) step(1);
  else if (e.key === 'ArrowLeft' && e.shiftKey) step(-1);
  else if (e.key === 'ArrowRight') au.currentTime += 5;
  else if (e.key === 'ArrowLeft') au.currentTime -= 5;
  else if (e.key === 'Escape') openFull(false);
  else if (e.key === '/') { e.preventDefault(); $('#q').focus(); }
});
let qt; $('#q').oninput = e => { clearTimeout(qt); qt = setTimeout(() => { S.q = e.target.value.trim(); render(); $('#main').scrollTop = 0; }, 150); };
$('#fpick').onchange = e => { addFiles(e.target.files); e.target.value = ''; };
$('#dpick').onchange = e => { addFiles(e.target.files); e.target.value = ''; };
if ('mediaSession' in navigator) {
  const ms_ = navigator.mediaSession;
  ms_.setActionHandler('play', () => au.play()); ms_.setActionHandler('pause', () => au.pause());
  ms_.setActionHandler('nexttrack', () => step(1)); ms_.setActionHandler('previoustrack', () => step(-1));
}

$('#mebtn').onclick = showWho;
$('#whoguest').onclick = () => setMe('guest');
paintMe();
if (!ME) showWho(); else if (ME !== 'guest') syncMyFavs(false);
renderNav(); paintButtons();
if (!ARTISTS.length) $('#view').innerHTML = '<p class="empty">Библиотека не найдена: рядом с index.html должна лежать папка data с library.js.</p>';
else if (!readHash()) render();
}
