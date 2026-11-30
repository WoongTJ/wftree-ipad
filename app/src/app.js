'use strict';
(function(){
/* ---------- 상수 ---------- */
const BUILTIN = {
  trigger:{label:'트리거',mode:'흐름',icon:'bolt',d:'#7dd3fc',l:'#0284C7'},
  ai:{label:'AI 작업',mode:'흐름',icon:'cpu',d:'#c4b5fd',l:'#7C3AED'},
  human:{label:'사람 작업',mode:'흐름',icon:'user',d:'#86efac',l:'#15803D'},
  review:{label:'검토',mode:'흐름',icon:'eye',d:'#93c5fd',l:'#1D6FD8'},
  condition:{label:'조건',mode:'흐름',icon:'branch',d:'#fcd34d',l:'#B45309'},
  gate:{label:'품질 관문',mode:'흐름',icon:'shield',d:'#f9a8d4',l:'#DB2777'},
  wait:{label:'기다림',mode:'흐름',icon:'clock',d:'#fcd34d',l:'#B45309'},
  output:{label:'출력',mode:'흐름',icon:'file',d:'#86efac',l:'#15803D'},
  subflow:{label:'하위 흐름',mode:'흐름',icon:'layers',d:'#c4b5fd',l:'#7C3AED'},
  end:{label:'끝',mode:'흐름',icon:'stop',d:'#94a3b8',l:'#64748B'},
  store:{label:'저장소',mode:'구조',icon:'db',d:'#7dd3fc',l:'#0284C7'},
  service:{label:'서비스',mode:'구조',icon:'server',d:'#93c5fd',l:'#1D6FD8'},
  device:{label:'장치',mode:'구조',icon:'monitor',d:'#94a3b8',l:'#64748B'}
};
const PREFIX = {trigger:'T',ai:'A',human:'H',review:'R',condition:'C',gate:'G',wait:'W',output:'O',subflow:'SF',end:'E',store:'ST',service:'SV',device:'DV'};
const ICONS = {
  bolt:'M9 1.5 3.5 9H8l-1 5.5L12.5 7H8z',
  cpu:'M5 5h6v6H5zM6.5 1.5v2M9.5 1.5v2M6.5 12.5v2M9.5 12.5v2M1.5 6.5h2M1.5 9.5h2M12.5 6.5h2M12.5 9.5h2',
  user:'M8 8a2.7 2.7 0 1 0 0-5.4A2.7 2.7 0 0 0 8 8zM2.8 14c.6-2.7 2.7-4.2 5.2-4.2s4.6 1.5 5.2 4.2',
  eye:'M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8zM8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  branch:'M4 2v12M4 9c0-3 8-2 8-6M12 3v0',
  shield:'M8 1.5 13 3.5v4c0 3.2-2.2 5.7-5 7-2.8-1.3-5-3.8-5-7v-4zM5.6 8l1.7 1.7 3.2-3.3',
  clock:'M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM8 4.5V8l2.5 1.6',
  file:'M4 1.5h5l3 3v10H4zM9 1.5v3h3M6 8.5h4M6 11h4',
  layers:'M8 2 14 5 8 8 2 5zM2 8l6 3 6-3M2 11l6 3 6-3',
  stop:'M4 4h8v8H4z',
  db:'M2.5 4c0-1.4 2.5-2.5 5.5-2.5s5.5 1.1 5.5 2.5-2.5 2.5-5.5 2.5S2.5 5.4 2.5 4zM2.5 4v8c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5V4M2.5 8c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5',
  server:'M2 2.5h12v4.5H2zM2 9h12v4.5H2zM4.5 4.7h.1M4.5 11.2h.1',
  monitor:'M1.5 2.5h13v8.5h-13zM5.5 14h5M8 11v3',
  clipboard:'M5 2.5h6v2H5zM4 3.5H3v11h10v-11h-1M5.5 9l1.7 1.7 3.3-3.4',
  star:'M8 1.8l1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.6l-3.8 2 .7-4.3-3.1-3 4.3-.6z',
  flag:'M3 14.5V2M3 2.5h9l-2 3 2 3H3',
  check:'M2.5 8.5 6 12l7.5-8',
  alert:'M8 1.5 15 14H1zM8 6v4M8 12v.2',
  mail:'M1.5 3.5h13v9h-13zM1.5 4l6.5 5 6.5-5',
  link:'M6.5 9.5l3-3M5 7 3.5 8.5a2.5 2.5 0 0 0 3.5 3.5L8.5 10.5M11 9l1.5-1.5A2.5 2.5 0 0 0 9 4L7.5 5.5',
  tag:'M1.5 1.5h6l7 7-6 6-7-7zM5 5h.1',
  box:'M8 1.5 14 4.5v7L8 14.5 2 11.5v-7zM2 4.5l6 3 6-3M8 7.5v7',
  note:'M2.5 2.5h11v8l-3 3h-8zM10.5 13.5v-3h3',
  text:'M3 3h10M8 3v10M5.5 13h5',
  group:'M2 2h12v12H2z',
  lane:'M1.5 3h13M1.5 8h13M1.5 13h13'
};
const ICON_NAMES = Object.keys(ICONS);
const STATUSES = ['대기','진행 중','완료','막힘','잠정 채택','다음'];
const EVIDENCE = ['근거 확인','근거 미확인'];
const EDGE_KINDS = ['정상','되돌림','우회/백업','보고','선택적 병렬'];
const EDGE_STYLES = [['orthogonal','꺾인 선'],['straight','직선'],['curved','곡선']];
const GROUP_KINDS = ['레인','구역','상자'];
const GATE_RESULTS = ['','합격','불합격','검수 대기'];
const ID_RE = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const LS_THEME = 'wftree.theme', LS_AUTO = 'wftree.autosave', LS_COLOR = 'wftree.colorBy', LS_CHROME = 'wftree.chrome';
const ANN_GAP = 28, DEF_W = 200, DEF_H = 72;

/* ---------- 도우미 ---------- */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const clone = o => o === undefined ? undefined : JSON.parse(JSON.stringify(o));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const isObj = o => o && typeof o === 'object' && !Array.isArray(o);
const num = (v, d) => (typeof v === 'number' && isFinite(v)) ? v : d;
const icon = (name, size, cls) => ICONS[name] ? `<svg class="${cls||''}" width="${size||12}" height="${size||12}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[name]}"/></svg>` : '';
function md(text){
  const lines = String(text || '').split('\n'); let out = '', inList = false;
  const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  for (const ln of lines){
    const m = /^\s*[-*]\s+(.*)$/.exec(ln);
    if (m){ if (!inList){ out += '<ul>'; inList = true; } out += '<li>' + inline(m[1]) + '</li>'; continue; }
    if (inList){ out += '</ul>'; inList = false; }
    out += ln.trim() === '' ? '<div class="br"></div>' : '<div>' + inline(ln) + '</div>';
  }
  if (inList) out += '</ul>';
  return out;
}
function isoNow(){ const d = new Date(), o = -d.getTimezoneOffset(), p = n => String(Math.floor(Math.abs(n))).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}${o >= 0 ? '+' : '-'}${p(o / 60)}:${p(o % 60)}`; }
function nowStr(){ const d = new Date(); return String(d.getHours()).padStart(2,'0') + ':' + String(d.getMinutes()).padStart(2,'0') + ':' + String(d.getSeconds()).padStart(2,'0'); }

/* ---------- 상태 ---------- */
const APP_BUILD = '1.2.4-ipad.3';
const S = { doc:null, viewId:null, sel:null, tool:'select', cams:{}, undo:[], redo:[], drag:null, theme:'dark', colorBy:'status', autoTimer:null, warnings:[], multi:new Set(), back:[], flt:{status:'', type:'', owner:'', done:'all'}, autoGroup:true, runs:[], tab:'log', sim:null, rev:0, dirty:false, focus:null, fileLabel:null, handle:null, filePath:null, savedAt:'', ptrs:new Map(), pinch:null, holdTimer:null, textEdit:null };

/* ---------- 불러오기와 정규화 ---------- */
function normEvidence(o){
  if (Array.isArray(o)) o.forEach(normEvidence);
  else if (isObj(o)){ if (o.evidence === '근거 있음') o.evidence = '근거 확인'; Object.values(o).forEach(normEvidence); }
}
function isV11(doc){
  if (!Array.isArray(doc.nodes) || !doc.nodes.length) return false;
  const views = doc.views || []; if (!views.length) return true;
  const s = (views[0].nodes || [])[0]; if (!isObj(s)) return true;
  return !(s.type && s.title && 'x' in s && 'props' in s);
}
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function contentOf(n){ const o = {}; for (const k in n) if (k !== 'x' && k !== 'y') o[k] = clone(n[k]); return o; }
function placementOf(n, c){
  const p = {id:n.id, x:n.x, y:n.y};
  if ('w' in n) p.w = n.w; if ('h' in n) p.h = n.h;
  if ('title' in n && n.title !== c.title) p.title = n.title;
  if ('type' in n && n.type !== c.type) p.type = n.type;
  for (const f of ['annotation','style']) if (f in n && !eq(n[f], c[f])) p[f] = clone(n[f]);
  const po = isObj(n.props) ? n.props : {}, pc = isObj(c.props) ? c.props : {}, ov = {};
  for (const k in po) if (!eq(pc[k], po[k])) ov[k] = clone(po[k]);
  if (Object.keys(ov).length) p.props = ov;
  const skip = new Set(['id','type','title','x','y','w','h','props','annotation','style']);
  for (const k in n) if (!skip.has(k) && !eq(c[k], n[k])) p[k] = clone(n[k]);
  return p;
}
function normalize(raw){
  const doc = clone(raw); const warns = [];
  if (!isObj(doc)) throw new Error('JSON 객체가 아니다');
  if (!Array.isArray(doc.views)) throw new Error('views 목록이 없다');
  normEvidence(doc);
  if (isV11(doc)){
    const ids = new Set(doc.nodes.map(n => n.id));
    for (const v of doc.views) for (const n of v.nodes || []) if (n.id && !ids.has(n.id) && n.type && n.title){ doc.nodes.push(contentOf(n)); ids.add(n.id); warns.push(`보기 ${v.id}의 ${n.id}를 최상위 칸으로 올렸다`); }
  } else {
    const def = (doc.meta || {}).defaultView;
    const order = def ? doc.views.filter(v => v.id === def).concat(doc.views.filter(v => v.id !== def)) : doc.views.slice();
    const canon = new Map();
    for (const v of order) for (const n of v.nodes || []) { if (n.id && !canon.has(n.id)) canon.set(n.id, contentOf(n)); }
    for (const v of doc.views){
      v.nodes = (v.nodes || []).map(n => (!n.id || !canon.has(n.id) || !('x' in n) || !('y' in n)) ? clone(n) : placementOf(n, canon.get(n.id)));
    }
    const prev = Array.isArray(doc.nodes) ? doc.nodes : [];
    doc.nodes = prev.concat(Array.from(canon.values()).filter(c => !prev.some(p => p.id === c.id)));
    warns.push('v1 형식 파일을 최상위 칸 구조로 읽었다');
  }
  return {doc, warns};
}

/* ---------- 문서 접근 ---------- */
const view = () => (S.doc.views || []).find(v => v.id === S.viewId) || S.doc.views[0];
const canonOf = id => (S.doc.nodes || []).find(n => n.id === id);
const placeOf = (id, v) => ((v || view()).nodes || []).find(n => n.id === id);
const customTypes = () => Array.isArray(S.doc.customTypes) ? S.doc.customTypes : [];
function typeInfo(t){
  if (BUILTIN[t]) return BUILTIN[t];
  const ct = customTypes().find(c => c.id === t);
  if (ct){ const ds = ct.defaultStyle || {}; return {label:ct.title || ct.id, mode:ct.mode || '흐름', icon:ds.icon || 'tag', d:ds.color || '#94a3b8', l:ds.color || '#64748B', custom:true}; }
  return {label:t || '칸', mode:'흐름', icon:'box', d:'#94a3b8', l:'#64748B'};
}
function eff(place){
  const c = canonOf(place.id); const m = c ? clone(c) : clone(place);
  if (c) for (const k in place){ if (k === 'id') continue; if (k === 'props') m.props = Object.assign({}, isObj(m.props) ? m.props : {}, clone(place.props)); else m[k] = clone(place[k]); }
  m.x = num(place.x, 0); m.y = num(place.y, 0);
  const st = isObj(m.style) ? m.style : {};
  m._w = num(st.w, 0) || num(place.w, 0) || (c ? num(c.w, 0) : 0) || DEF_W;
  m._h = num(st.h, 0) || num(place.h, 0) || (c ? num(c.h, 0) : 0) || DEF_H;
  return m;
}
function viewsWith(id){ return (S.doc.views || []).filter(v => (v.nodes || []).some(n => n.id === id)); }
/* 편집 대상: 배치가 이미 그 키를 덮어쓰면 배치, 아니면 최상위 */
function targetFor(id, key){
  const p = placeOf(id), c = canonOf(id);
  if (!c) return p;
  if (p && key in p) return p;
  return c;
}
function propsTarget(id, k){
  const p = placeOf(id), c = canonOf(id);
  if (p && isObj(p.props) && k in p.props) return p.props;
  if (!c) { p.props = p.props || {}; return p.props; }
  c.props = isObj(c.props) ? c.props : {};
  return c.props;
}
function objTarget(id, key){ const t = targetFor(id, key); if (!isObj(t[key])) t[key] = {}; return t[key]; }
function allIds(){ const s = new Set(); (S.doc.nodes || []).forEach(n => s.add(n.id)); (S.doc.views || []).forEach(v => (v.nodes || []).forEach(n => s.add(n.id))); (S.doc.issues || []).forEach(i => s.add(i.id)); return s; }
function nextId(prefix, used){ let i = 1; while (used.has(prefix + i)) i++; return prefix + i; }
function viewLocalIds(v){ const s = new Set(); ['edges','groups','notes','textBoxes'].forEach(k => (v[k] || []).forEach(o => s.add(o.id))); (S.doc.textBoxes || []).forEach(t => s.add(t.id)); return s; }
function textBoxesOf(v){
  const out = [];
  (S.doc.textBoxes || []).forEach(t => { const vid = t.viewId || (S.doc.meta || {}).defaultView || S.doc.views[0].id; if (vid === v.id) out.push({o:t, src:'top'}); });
  (v.textBoxes || []).forEach(t => out.push({o:t, src:'view'}));
  return out;
}
function findTextBox(id){ const v = view(); return textBoxesOf(v).find(t => t.o.id === id); }

/* ---------- 실행취소 ---------- */
function snapshot(){ return JSON.stringify({doc:S.doc, viewId:S.viewId}); }
function pushUndo(){ S.undo.push(snapshot()); if (S.undo.length > 300) S.undo.shift(); S.redo = []; }
function restore(s){ const o = JSON.parse(s); S.rev++; S.doc = o.doc; S.viewId = o.viewId; if (S.sel && !selExists()) S.sel = null; }
/* 글 입력칸에 커서가 있으면 Ctrl+Z가 그 칸의 글 되돌리기로 가서 앱 실행취소가 안 먹는다. 앱 실행취소 앞에서 입력칸을 벗어난다(바뀐 값은 그때 반영된다). */
function leaveField(){ const a = document.activeElement; if (a && a !== document.body && /^(input|textarea|select)$/i.test(a.tagName)) a.blur(); }
function undo(){ leaveField(); if (!S.undo.length) return log('되돌릴 작업이 없다'); S.redo.push(snapshot()); restore(S.undo.pop()); changed('실행취소', true); }
function redo(){ leaveField(); if (!S.redo.length) return log('다시 할 작업이 없다'); S.undo.push(snapshot()); restore(S.redo.pop()); changed('다시 실행', true); }
function mutate(label, fn){ pushUndo(); fn(); changed(label); }
function changed(label, noPanelKeep){ S.rev++; S.dirty = true; updateTitle(); renderAll(); scheduleAutosave(); if (label) log(label); }
function selExists(){
  const s = S.sel, v = view(); if (!s) return false;
  if (s.k === 'node') return !!placeOf(s.id);
  if (s.k === 'edge') return (v.edges || []).some(e => e.id === s.id);
  if (s.k === 'group') return (v.groups || []).some(g => g.id === s.id);
  if (s.k === 'note') return (v.notes || []).some(n => n.id === s.id);
  if (s.k === 'tb') return !!findTextBox(s.id);
  return false;
}

/* ---------- 기록·자동 저장 ---------- */
function log(msg, warn){
  const ul = $('#log'); if (!ul) return;
  const li = document.createElement('li'); if (warn) li.className = 'warn';
  li.innerHTML = `<time>${nowStr()}</time>${esc(msg)}`;
  ul.prepend(li); while (ul.children.length > 80) ul.lastChild.remove();
}
function scheduleAutosave(){
  clearTimeout(S.autoTimer);
  $('#autosaveState').textContent = '자동 저장 대기';
  S.autoTimer = setTimeout(autosaveNow, 250);
}
const IDB_NAME = 'wftree-autosave', IDB_STORE = 'kv';
function idbOp(mode, fn){
  return new Promise((res, rej) => {
    try {
      if (!window.indexedDB) return rej(new Error('IndexedDB 없음'));
      const r = indexedDB.open(IDB_NAME, 1);
      r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(IDB_STORE)) r.result.createObjectStore(IDB_STORE); };
      r.onsuccess = () => {
        const db = r.result;
        try {
          const tx = db.transaction(IDB_STORE, mode), st = tx.objectStore(IDB_STORE), req = fn(st);
          req.onsuccess = () => res(req.result);
          req.onerror = () => rej(req.error);
          tx.oncomplete = () => { try { db.close(); } catch (e) {} };
        } catch (e){ try { db.close(); } catch (e2) {} rej(e); }
      };
      r.onerror = () => rej(r.error);
    } catch (e){ rej(e); }
  });
}
function autosavePayload(){ return {doc:S.doc, viewId:S.viewId, savedAt:new Date().toISOString()}; }
function autosaveNow(){
  const payload = autosavePayload();
  let lsOk = false, lsErr = null;
  try { localStorage.setItem(LS_AUTO, JSON.stringify(payload)); lsOk = true; }
  catch (e){ lsErr = e; }
  idbOp('readwrite', st => st.put(payload, 'auto')).then(() => {
    if (!lsOk) $('#autosaveState').textContent = '자동 저장됨(기기 저장소) ' + nowStr();
  }).catch(e => {
    if (!lsOk){ $('#autosaveState').textContent = '자동 저장 실패'; log('자동 저장 실패: ' + (lsErr || e).message, true); }
  });
  if (lsOk) $('#autosaveState').textContent = '자동 저장됨 ' + nowStr();
}
function readAutosaveLS(){
  try { const a = JSON.parse(localStorage.getItem(LS_AUTO) || 'null'); if (a && a.doc) return a; }
  catch (e){ log('자동 저장본을 읽지 못했다: ' + e.message, true); }
  return null;
}
function applyAutosave(a, source){
  loadDoc(a.doc, source);
  if (a.viewId && S.doc.views.some(v => v.id === a.viewId)) S.viewId = a.viewId;
}

/* ---------- 테마 ---------- */
function setTheme(t, persist){
  S.theme = t === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', S.theme);
  if (persist) try { localStorage.setItem(LS_THEME, S.theme); } catch (e) {}
  $('#themeDark').classList.toggle('on', S.theme === 'dark'); $('#themeLight').classList.toggle('on', S.theme === 'light');
  $('#themeDark').setAttribute('aria-pressed', S.theme === 'dark'); $('#themeLight').setAttribute('aria-pressed', S.theme === 'light');
  if (S.doc) renderAll();
}
const tagColor = ti => S.theme === 'light' ? ti.l : ti.d;
const tagInk = ti => ti.custom ? '#ffffff' : (S.theme === 'light' ? '#ffffff' : '#061b22');
const EDGE_COL = {dark:{'정상':'#2FD6C3','되돌림':'#f9a8d4','우회/백업':'#9FB3CC','보고':'#4DA3FF','선택적 병렬':'#fcd34d'}, light:{'정상':'#0F9C90','되돌림':'#DB2777','우회/백업':'#5B6B80','보고':'#1D6FD8','선택적 병렬':'#B45309'}};
const edgeCol = k => (EDGE_COL[S.theme][k] || EDGE_COL[S.theme]['정상']);
const STATUS_KEY = {'완료':'done', done:'done', '진행 중':'doing', '진행중':'doing', doing:'doing', '잠정 채택':'doing', '막힘':'blocked', blocked:'blocked', '병목':'blocked', '대기':'todo', todo:'todo', '미실행':'todo', '다음':'todo'};
const STATUS_VIS = [{key:'done', label:'완료'}, {key:'doing', label:'진행중'}, {key:'todo', label:'미실행'}, {key:'blocked', label:'병목'}];
const cssVar = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const statusOf = n => ((n && n.props) || {}).status || (n && n.status) || '';
const statusKey = n => STATUS_KEY[statusOf(n)] || 'todo';
const colorMode = () => S.colorBy === 'kind' ? 'kind' : 'status';
function parseRgb(c){
  c = String(c || '').trim();
  if (!c) return null;
  if (c[0] === '#'){
    let h = c.slice(1);
    if (h.length === 3) h = h.split('').map(x => x + x).join('');
    if (h.length === 6) return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    return null;
  }
  const m = /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/.exec(c);
  return m ? [+m[1], +m[2], +m[3]] : null;
}
function mixRgb(a, b, p){
  const A = parseRgb(a), B = parseRgb(b);
  if (!A || !B) return a;
  const m = i => Math.round(A[i] * p + B[i] * (1 - p));
  return '#' + [m(0), m(1), m(2)].map(x => x.toString(16).padStart(2, '0')).join('');
}
function kindColor(n){ const stl = (n && n.style) || {}; return stl.color || tagColor(typeInfo(n.type)); }
function nodePaint(n){
  if (colorMode() === 'kind'){
    const col = kindColor(n);
    return {mode:'kind', key:statusKey(n), fill:mixRgb(col, cssVar('--card'), 0.18), stroke:col, stripe:col, solid:col};
  }
  const k = statusKey(n), stroke = cssVar('--st-' + k), fill = cssVar('--st-' + k + '-bg');
  return {mode:'status', key:k, fill, stroke, stripe:stroke, solid:stroke};
}
function viewStatusCounts(v){
  const c = {done:0, doing:0, todo:0, blocked:0};
  for (const p of ((v || view()).nodes || [])){ const n = eff(p); if (n) c[statusKey(n)]++; }
  return c;
}
function selectedNodeIds(){
  const ids = Array.from(S.multi);
  if (S.sel && S.sel.k === 'node' && !ids.includes(S.sel.id)) ids.unshift(S.sel.id);
  return ids;
}
function setColorBy(mode, persist){
  S.colorBy = mode === 'kind' ? 'kind' : 'status';
  if (persist) try { localStorage.setItem(LS_COLOR, S.colorBy); } catch (e) {}
  const el = $('#colorBy'); if (el && el.value !== S.colorBy) el.value = S.colorBy;
  if (S.doc){ renderCanvas(); renderMiniLeg(); }
}


/* ---------- 카메라 ---------- */
function cam(){ const k = S.ov ? '__all__' : S.viewId; if (!S.cams[k]) S.cams[k] = {z:1, x:40, y:40, fresh:true}; return S.cams[k]; }
function applyCam(){ const c = cam(); $('#world').style.transform = `translate(${c.x}px,${c.y}px) scale(${c.z})`; const zi = $('#zoomPct'); if (document.activeElement !== zi) zi.value = Math.round(c.z * 100); renderMini(); }
function toWorld(cx, cy){ const r = $('#canvas').getBoundingClientRect(), c = cam(); return {x:(cx - r.left - c.x) / c.z, y:(cy - r.top - c.y) / c.z}; }
function zoomAt(f, cx, cy){
  const c = cam(), r = $('#canvas').getBoundingClientRect();
  if (cx == null){ cx = r.left + r.width / 2; cy = r.top + r.height / 2; }
  const nz = Math.min(3, Math.max(S.ov ? 0.06 : 0.2, c.z * f)); const wx = (cx - r.left - c.x) / c.z, wy = (cy - r.top - c.y) / c.z;
  c.z = nz; c.x = cx - r.left - wx * nz; c.y = cy - r.top - wy * nz; applyCam();
}
function contentBox(){
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const add = (x, y, w, h) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + w); y1 = Math.max(y1, y + h); };
  const v = view();
  for (const p of v.nodes || []){ const n = eff(p); add(n.x, n.y, n._w, n._h); const a = annBox(n); if (a) add(a.x, a.y, a.w, a.h); }
  for (const g of v.groups || []){ const b = groupBox(g); if (b) add(b.x, b.y - 12, b.w, b.h + 12); }
  for (const n of v.notes || []) add(num(n.x,0), num(n.y,0), num(n.w,200), num(n.h,80));
  for (const t of textBoxesOf(v)) add(num(t.o.x,0), num(t.o.y,0), num(t.o.w,220), num(t.o.h,100));
  return x0 === Infinity ? null : {x:x0, y:y0, w:x1 - x0, h:y1 - y0};
}
function fit(){
  if (S.ov) return ovFit();
  const b = contentBox(), r = $('#canvas').getBoundingClientRect(), c = cam(); c.fresh = false;
  if (!b){ c.z = 1; c.x = 40; c.y = 60; return applyCam(); }
  const pl = 40, pr = 40, pt = 64, pb = 36;
  c.z = Math.min(1.25, Math.max(0.2, Math.min((r.width - pl - pr) / b.w, (r.height - pt - pb) / b.h)));
  c.x = pl + (r.width - pl - pr - b.w * c.z) / 2 - b.x * c.z; c.y = pt + (r.height - pt - pb - b.h * c.z) / 2 - b.y * c.z; applyCam();
}
/* ---------- 도형 계산 ---------- */
/* 주석 상자 자리. 기본 자리(side)에 끌어 옮긴 만큼(dx, dy)을 더한다. 최소화(minimized)면 알약 하나 크기다. base=true면 끌어 옮긴 값을 빼고 기본 자리만 돌려준다. */
const ANN_PILL_W = 118, ANN_PILL_H = 24;
function annBox(n, base){
  const a = n.annotation; if (!isObj(a) || !a.text && a.text !== '') return null;
  const min = a.minimized === true, w = min ? ANN_PILL_W : num(a.w, 220), h = min ? ANN_PILL_H : (a.collapsed ? 28 : num(a.h, 120)), side = a.side === 'left' || a.side === 'bottom' ? a.side : 'right';
  const dx = base ? 0 : num(a.dx, 0), dy = base ? 0 : num(a.dy, 0);
  let x, y;
  if (side === 'left'){ x = n.x - ANN_GAP - w; y = n.y; }
  else if (side === 'bottom'){ x = n.x; y = n.y + n._h + ANN_GAP; }
  else { x = n.x + n._w + ANN_GAP; y = n.y; }
  return {x:x + dx, y:y + dy, w, h, side, min, moved:!!(dx || dy)};
}
function groupBox(g){
  if (typeof g.x === 'number' && typeof g.y === 'number') return {x:g.x, y:g.y, w:num(g.w, 300), h:num(g.h, 200), auto:false};
  const ms = (g.memberIds || []).map(id => placeOf(id)).filter(Boolean).map(eff); if (!ms.length) return null;
  const x0 = Math.min(...ms.map(n => n.x)) - 20, y0 = Math.min(...ms.map(n => n.y)) - 26;
  const x1 = Math.max(...ms.map(n => n.x + n._w)) + 20, y1 = Math.max(...ms.map(n => n.y + n._h)) + 20;
  return {x:x0, y:y0, w:x1 - x0, h:y1 - y0, auto:true};
}
function sideOf(A, B){
  const ac = {x:A.x + A._w / 2, y:A.y + A._h / 2}, bc = {x:B.x + B._w / 2, y:B.y + B._h / 2};
  const hx = Math.max(B.x - (A.x + A._w), A.x - (B.x + B._w)), vy = Math.max(B.y - (A.y + A._h), A.y - (B.y + B._h));
  if (hx >= vy){ const r = bc.x >= ac.x; return {horiz:true, sa:r ? 'R' : 'L', sb:r ? 'L' : 'R'}; }
  const dn = bc.y >= ac.y; return {horiz:false, sa:dn ? 'B' : 'T', sb:dn ? 'T' : 'B'};
}
function sidePoint(N, side, off){
  if (side === 'R') return {x:N.x + N._w, y:N.y + N._h / 2 + off};
  if (side === 'L') return {x:N.x, y:N.y + N._h / 2 + off};
  if (side === 'B') return {x:N.x + N._w / 2 + off, y:N.y + N._h};
  return {x:N.x + N._w / 2 + off, y:N.y};
}
const SIDE_DIR = {L:[1, 0], R:[-1, 0], T:[0, 1], B:[0, -1]};
/* 연결점(면): 파일에는 'top'|'right'|'bottom'|'left', 안에서는 T|R|B|L. 바깥쪽을 향한 방향 벡터가 OUT이다. */
const SIDE_CODE = {top:'T', right:'R', bottom:'B', left:'L'}, SIDE_NAME = {T:'top', R:'right', B:'bottom', L:'left'}, SIDE_LABEL = {T:'위', R:'오른쪽', B:'아래', L:'왼쪽'};
const SIDE_OUT = {T:[0, -1], R:[1, 0], B:[0, 1], L:[-1, 0]};
const sideCode = v => SIDE_CODE[v] || null;
function sideToward(N, pt){   // 점 pt 쪽을 바라보는 N의 면
  const dx = (pt.x - (N.x + N._w / 2)) / ((N._w / 2) || 1), dy = (pt.y - (N.y + N._h / 2)) / ((N._h / 2) || 1);
  return Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 'R' : 'L') : (dy >= 0 ? 'B' : 'T');
}
/* 선(점 목록)이 칸 A·B의 몸통을 지나가는지 본다. 자기 면에서 나가고 들어가는 끝은 봐 준다. */
function crossesBody(pts, A, B){
  for (const N of [A, B]){
    const x0 = N.x + 1.5, y0 = N.y + 1.5, x1 = N.x + N._w - 1.5, y1 = N.y + N._h - 1.5;
    for (let i = 0; i + 1 < pts.length; i++){
      const p = pts[i], q = pts[i + 1];
      if (Math.max(p.x, q.x) > x0 && Math.min(p.x, q.x) < x1 && Math.max(p.y, q.y) > y0 && Math.min(p.y, q.y) < y1) return true;
    }
  }
  return false;
}
function firstClear(cands, A, B){ for (const c of cands) if (!crossesBody(c, A, B)) return c; return cands[0]; }
/* 직각선: 시작점 s(바깥 방향 ds)에서 도착점 t(바깥 방향 dt)까지 점 목록 */
function routeOrth(s, ds, t, dt, A, B){
  const STUB = 22, sh = ds[0] !== 0, th = dt[0] !== 0, M = 12;
  const s1 = {x:s.x + ds[0] * STUB, y:s.y + ds[1] * STUB}, t1 = {x:t.x + dt[0] * STUB, y:t.y + dt[1] * STUB};
  let pts;
  const below = Math.max(A.y + A._h, B.y + B._h) + 28, rightOf = Math.max(A.x + A._w, B.x + B._w) + 28;
  if (sh && th){
    if (ds[0] === -dt[0] && (t.x - s.x) * ds[0] >= M){ const mx = (s.x + t.x) / 2; pts = [s, {x:mx, y:s.y}, {x:mx, y:t.y}, t]; }
    else if (ds[0] === dt[0]){
      const x = ds[0] > 0 ? Math.max(s1.x, t1.x) : Math.min(s1.x, t1.x), up = Math.min(A.y, B.y) - STUB;
      pts = firstClear([[s, {x, y:s.y}, {x, y:t.y}, t], [s, s1, {x:s1.x, y:up}, {x:t1.x, y:up}, t1, t], [s, s1, {x:s1.x, y:below}, {x:t1.x, y:below}, t1, t]], A, B);
    }
    else {
      const gap = A.y + A._h < B.y ? (A.y + A._h + B.y) / 2 : B.y + B._h < A.y ? (B.y + B._h + A.y) / 2 : below;
      pts = [s, s1, {x:s1.x, y:gap}, {x:t1.x, y:gap}, t1, t];
    }
  } else if (!sh && !th){
    if (ds[1] === -dt[1] && (t.y - s.y) * ds[1] >= M){ const my = (s.y + t.y) / 2; pts = [s, {x:s.x, y:my}, {x:t.x, y:my}, t]; }
    else if (ds[1] === dt[1]){
      const y = ds[1] > 0 ? Math.max(s1.y, t1.y) : Math.min(s1.y, t1.y), lf = Math.min(A.x, B.x) - STUB;
      pts = firstClear([[s, {x:s.x, y}, {x:t.x, y}, t], [s, s1, {x:lf, y:s1.y}, {x:lf, y:t1.y}, t1, t], [s, s1, {x:rightOf, y:s1.y}, {x:rightOf, y:t1.y}, t1, t]], A, B);
    }
    else {
      const gap = A.x + A._w < B.x ? (A.x + A._w + B.x) / 2 : B.x + B._w < A.x ? (B.x + B._w + A.x) / 2 : rightOf;
      pts = [s, s1, {x:gap, y:s1.y}, {x:gap, y:t1.y}, t1, t];
    }
  } else if (sh){
    if ((t.x - s.x) * ds[0] >= M && (s.y - t.y) * dt[1] >= M) pts = [s, {x:t.x, y:s.y}, t];
    else pts = [s, s1, {x:s1.x, y:t1.y}, {x:t.x, y:t1.y}, t];
  } else {
    if ((t.y - s.y) * ds[1] >= M && (s.x - t.x) * dt[0] >= M) pts = [s, {x:s.x, y:t.y}, t];
    else pts = [s, s1, {x:t1.x, y:s1.y}, {x:t1.x, y:t.y}, t];
  }
  const out = [];
  for (const q of pts){
    const l = out[out.length - 1]; if (l && Math.abs(l.x - q.x) < 0.01 && Math.abs(l.y - q.y) < 0.01) continue;
    const l2 = out[out.length - 2]; if (l && l2 && ((Math.abs(l2.x - l.x) < 0.01 && Math.abs(l.x - q.x) < 0.01) || (Math.abs(l2.y - l.y) < 0.01 && Math.abs(l.y - q.y) < 0.01))) out.pop();
    out.push(q);
  }
  return out;
}
/* 모든 선의 경로를 한꺼번에 계산한다. 같은 칸의 같은 변을 쓰는 선끼리 자리를 나눠 갖는다. */
function layoutEdges(v, E){
  const out = {}, slots = {}, info = {};
  const edges = (v.edges || []).filter(e => E[e.from] && E[e.to]);
  for (const e of edges){
    if (e.from === e.to) continue;
    const A = E[e.from], B = E[e.to], fs = sideCode(e.fromSide), ts = sideCode(e.toSide);
    let si;
    if (!fs && !ts) si = sideOf(A, B);   // 연결점이 없는 선: 두 칸의 위치로 자동
    else {
      const sa = fs || sideToward(A, sidePoint(B, ts, 0)), sb = ts || sideToward(B, sidePoint(A, fs, 0));
      si = {horiz:sa === 'L' || sa === 'R', sa, sb, explicit:true};
    }
    info[e.id] = si;
    const ctr = N => ({x:N.x + N._w / 2, y:N.y + N._h / 2}), ah = si.sa === 'L' || si.sa === 'R', bh = si.sb === 'L' || si.sb === 'R';
    (slots[e.from + '|' + si.sa] = slots[e.from + '|' + si.sa] || []).push({eid:e.id, end:'s', k:ah ? ctr(B).y : ctr(B).x});
    (slots[e.to + '|' + si.sb] = slots[e.to + '|' + si.sb] || []).push({eid:e.id, end:'t', k:bh ? ctr(A).y : ctr(A).x});
  }
  const offs = {};
  for (const key in slots){
    const arr = slots[key], [nid, side] = key.split('|'), N = E[nid], len = (side === 'L' || side === 'R') ? N._h : N._w;
    arr.sort((a, b) => a.k - b.k || (a.eid < b.eid ? -1 : 1));
    const n = arr.length, sp = n > 1 ? Math.min(22, (len - 14) / (n - 1)) : 0;
    arr.forEach((a, i) => { offs[a.eid + a.end] = (i - (n - 1) / 2) * sp; });
  }
  const selfIdx = {};
  for (const e of edges){
    const A = E[e.from], B = E[e.to], style = e.style || 'orthogonal';
    if (e.from === e.to){
      const i = selfIdx[e.from] = (selfIdx[e.from] || 0) + 1;
      const x0 = A.x + A._w, y0 = A.y + A._h / 2, k = 60 + i * 18;
      out[e.id] = {d:`M${x0},${y0 - 14} C${x0 + k},${y0 - 70} ${x0 + k},${y0 + 70} ${x0},${y0 + 14}`, lx:x0 + k * 0.75, ly:y0, ex:x0, ey:y0 + 14, dx:-k, dy:-56, horiz:true};
      continue;
    }
    const si = info[e.id], so = offs[e.id + 's'] || 0, to = offs[e.id + 't'] || 0;
    const s = sidePoint(A, si.sa, so), t = sidePoint(B, si.sb, to), dir = SIDE_DIR[si.sb];
    let g;
    if (si.explicit && style !== 'straight'){
      const ds = SIDE_OUT[si.sa], dt = SIDE_OUT[si.sb];
      if (style === 'curved'){
        const k = Math.max(40, Math.min(160, Math.hypot(t.x - s.x, t.y - s.y) / 2)), c1 = {x:s.x + ds[0] * k, y:s.y + ds[1] * k}, c2 = {x:t.x + dt[0] * k, y:t.y + dt[1] * k};
        g = {d:`M${s.x},${s.y} C${c1.x},${c1.y} ${c2.x},${c2.y} ${t.x},${t.y}`, lx:(s.x + 3 * c1.x + 3 * c2.x + t.x) / 8, ly:(s.y + 3 * c1.y + 3 * c2.y + t.y) / 8, dx:t.x - c2.x, dy:t.y - c2.y, horiz:Math.abs(t.x - s.x) >= Math.abs(t.y - s.y) ? false : true};
      } else {
        const pts = routeOrth(s, ds, t, dt, A, B); let bi = 0, bl = -1;
        for (let i = 0; i + 1 < pts.length; i++){ const l = Math.abs(pts[i + 1].x - pts[i].x) + Math.abs(pts[i + 1].y - pts[i].y); if (l > bl){ bl = l; bi = i; } }
        const a0 = pts[bi], a1 = pts[bi + 1], last = pts[pts.length - 1], prev = pts[pts.length - 2], ll = Math.hypot(last.x - prev.x, last.y - prev.y) || 1;
        g = {d:'M' + pts.map(q => `${q.x},${q.y}`).join(' L'), lx:(a0.x + a1.x) / 2, ly:(a0.y + a1.y) / 2, dx:(last.x - prev.x) / ll, dy:(last.y - prev.y) / ll, horiz:Math.abs(a1.x - a0.x) < 0.01};
      }
      g.ex = t.x; g.ey = t.y; g.pts = true; out[e.id] = g; continue;
    }
    if (style === 'straight') g = {d:`M${s.x},${s.y} L${t.x},${t.y}`, lx:(s.x + t.x) / 2, ly:(s.y + t.y) / 2, dx:t.x - s.x, dy:t.y - s.y};
    else if (style === 'curved'){
      let c1, c2;
      if (si.horiz){ const k = Math.max(40, Math.abs(t.x - s.x) / 2) * (t.x >= s.x ? 1 : -1); c1 = {x:s.x + k, y:s.y + so}; c2 = {x:t.x - k, y:t.y + to}; }
      else { const k = Math.max(40, Math.abs(t.y - s.y) / 2) * (t.y >= s.y ? 1 : -1); c1 = {x:s.x + so, y:s.y + k}; c2 = {x:t.x + to, y:t.y - k}; }
      g = {d:`M${s.x},${s.y} C${c1.x},${c1.y} ${c2.x},${c2.y} ${t.x},${t.y}`, lx:(s.x + 3 * c1.x + 3 * c2.x + t.x) / 8, ly:(s.y + 3 * c1.y + 3 * c2.y + t.y) / 8, dx:t.x - c2.x, dy:t.y - c2.y};
    } else if (si.horiz){
      let mx = (s.x + t.x) / 2 + so; const lo = Math.min(s.x, t.x) + 10, hi = Math.max(s.x, t.x) - 10; if (lo < hi) mx = Math.max(lo, Math.min(hi, mx));
      g = {d:`M${s.x},${s.y} H${mx} V${t.y} H${t.x}`, lx:mx, ly:(s.y + t.y) / 2, dx:dir[0], dy:dir[1]};
    } else {
      let my = (s.y + t.y) / 2 + so; const lo = Math.min(s.y, t.y) + 10, hi = Math.max(s.y, t.y) - 10; if (lo < hi) my = Math.max(lo, Math.min(hi, my));
      g = {d:`M${s.x},${s.y} V${my} H${t.x} V${t.y}`, lx:(s.x + t.x) / 2, ly:my, dx:dir[0], dy:dir[1]};
    }
    g.ex = t.x; g.ey = t.y; g.horiz = si.horiz; out[e.id] = g;
  }
  return out;
}
function textW(s, size){ let w = 0; for (const ch of String(s)) w += ch.charCodeAt(0) > 0x1100 ? size * 1.0 : size * 0.6; return w; }
/* 선 이름이 서로, 또 칸과 겹치지 않게 조금씩 비켜 놓는다. */
function placeLabels(v, E, G){
  const placed = [], boxes = Object.values(E).map(n => ({x:n.x, y:n.y, w:n._w, h:n._h})), res = {};
  const list = (v.edges || []).filter(e => e.label && G[e.id]);
  for (const e of list){
    const g = G[e.id], w = Math.min(260, textW(e.label, 11) + 12), h = 17;
    const cands = [[0, 0]]; for (let i = 1; i <= 6; i++){ const d = i * 18; if (g.horiz) cands.push([0, d], [0, -d]); else cands.push([d * 1.6, 0], [-d * 1.6, 0]); }
    let best = cands[0];
    for (const c of cands){ const r = {x:g.lx + c[0] - w / 2, y:g.ly + c[1] - h / 2, w, h}; if (!placed.some(p => hit(r, p, 2)) && !boxes.some(b => hit(r, b, 2))){ best = c; break; } }
    const r = {x:g.lx + best[0] - w / 2, y:g.ly + best[1] - h / 2, w, h}; placed.push(r); res[e.id] = {x:g.lx + best[0], y:g.ly + best[1]};
  }
  return res;
}
/* ---------- 그리기 ---------- */
function renderAll(){ renderTop(); renderLeft(); renderCanvas(); renderPanel(); renderFocusBar(); }
function renderTop(){
  const m = S.doc.meta || {};
  if (!$('#docName input')) $('#docName').textContent = (m.project || '제목 없음') + (m.version ? ' · ' + m.version : '');
  const stg = m.stage === '확정' ? '확정' : '초안'; $('#btnStage').textContent = stg; $('#btnStage').classList.toggle('final', stg === '확정');
  syncOvUi();
  $('#viewTabs').innerHTML = (S.doc.views.length > 1 ? `<button type="button" data-view="__all__" class="${S.ov ? 'on' : ''}" title="흐름도와 구조도를 한 화면에 놓고 본다">전체 보기</button>` : '') + S.doc.views.map(v => `<button type="button" data-view="${esc(v.id)}" class="${!S.ov && v.id === S.viewId ? 'on' : ''}">${esc(viewLabel(v).length < 16 ? viewLabel(v) : (viewKind(v)))}</button>`).join('') + '<button type="button" class="add" id="addView" title="보기 추가">+</button>';
  const nodes = S.doc.nodes || [];
  const st = n => (n.props || {}).status;
  const denom = nodes.filter(n => st(n) !== '다음').length, done = nodes.filter(n => st(n) === '완료').length, pct = denom ? Math.round(done / denom * 100) : 0;
  if (m.docKind === 'design'){
    const tent = nodes.filter(n => st(n) === '잠정 채택').length, unv = nodes.filter(n => (n.props || {}).evidence === '근거 미확인').length, und = nodes.filter(n => Array.isArray((n.props || {}).badges) && n.props.badges.includes('미정')).length;
    $('#progress').innerHTML = `<span>설계 문서 ·</span><span>잠정 채택 <b>${tent}</b></span><span>· 근거 미확인 <b>${unv}</b></span><span>· 미정 <b>${und}</b></span>`;
  } else {
    $('#progress').innerHTML = `<span>완료 <b>${done}/${denom}</b></span><span class="bar"><i style="width:${pct}%"></i></span><span>${pct}%</span>`;
  }
  $('#backBar').hidden = !S.back.length;
}
function palBtn(type){
  const ti = typeInfo(type);
  return `<button type="button" class="p" data-type="${esc(type)}" title="끌어서 놓거나 눌러서 추가"><span style="color:${tagColor(ti)}">${icon(ti.icon, 14)}</span>${esc(ti.label)}</button>`;
}
function renderLeft(){
  const m = S.doc.meta || {}, v = view();
  renderTree();
  $('#palFlow').innerHTML = Object.keys(BUILTIN).filter(k => BUILTIN[k].mode === '흐름').map(palBtn).join('');
  $('#palStruct').innerHTML = Object.keys(BUILTIN).filter(k => BUILTIN[k].mode === '구조').map(palBtn).join('');
  const cts = customTypes();
  $('#palCustom').innerHTML = cts.length ? cts.map(c => palBtn(c.id)).join('') : '<div class="empty">아직 없다. 아래에서 만든다.</div>';
  $('#addNote').innerHTML = icon('note', 14) + '메모';
  $('#addTextBox').innerHTML = icon('text', 14) + '글상자';
  $('#addGroup').innerHTML = icon('group', 14) + '묶음 상자';
  $('#addLane').innerHTML = icon('lane', 14) + '레인';
  const here = new Set((v.nodes || []).map(n => n.id));
  const opts = (S.doc.nodes || []).filter(n => !here.has(n.id));
  $('#shareSel').innerHTML = opts.length ? opts.map(n => `<option value="${esc(n.id)}">${esc(n.id)} · ${esc(n.title)}</option>`).join('') : '<option value="">넣을 칸이 없다</option>';
  renderFilters();
}
function renderCanvas(){
  if (S.ov) return renderOverview();
  const v = view(), world = $('#world'); const html = [];
  const places = (v.nodes || []).filter(p => p && p.id);
  const E = {}; places.forEach(p => { const n = eff(p); if (nodeVisible(n)) E[p.id] = n; });
  const sel = S.sel || {}, sim = S.sim || {hits:new Set(), fails:new Set(), edges:new Set()};
  const issuesBy = issuesByNode();
  for (const g of v.groups || []){
    const b = groupBox(g); if (!b) continue;
    const kind = g.kind || '상자', cls = kind === '레인' ? 'lane' : kind === '구역' ? 'zone' : 'box';
    const custom = GROUP_KINDS.indexOf(kind) < 0, gp = groupProgress(g);
    html.push(`<div class="group ${cls}${sel.k === 'group' && sel.id === g.id ? ' sel' : ''}" data-gid="${esc(g.id)}" style="left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px"><div class="gt" data-gid="${esc(g.id)}">${custom ? esc(kind) + ' · ' : ''}${esc(g.title || '')}${gp.denom ? ` · 완료 ${gp.done}/${gp.denom}<span class="gp"><i style="width:${Math.round(gp.done / gp.denom * 100)}%"></i></span>` : ''}</div><div class="rz" data-rz="group" data-id="${esc(g.id)}"></div></div>`);
  }
  const G = layoutEdges(v, E), L = placeLabels(v, E, G);
  const svg = [`<svg class="edges" xmlns="http://www.w3.org/2000/svg"><defs>`];
  EDGE_KINDS.forEach((k, i) => svg.push(`<marker id="mk${i}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${edgeCol(k)}"/></marker>`));
  svg.push(`<marker id="mkdone" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--done-edge)"/></marker>`);
  svg.push(`</defs><g transform="translate(20000,20000)">`);
  const labels = [];
  for (const p of places){ const n = E[p.id]; if (!n) continue; const a = annBox(n); if (!a) continue; const l = leadLine(n, a); svg.push(`<path class="lead" d="M${l[0]},${l[1]} L${l[2]},${l[3]}" stroke-dasharray="3 3"/>`); }
  const fltOn = filterActive();
  for (const e of v.edges || []){
    const g = G[e.id]; if (!g) continue; const A = E[e.from], B = E[e.to];
    const ki = Math.max(0, EDGE_KINDS.indexOf(e.kind || '정상')), isSel = sel.k === 'edge' && sel.id === e.id;
    const done = st(A) === '완료' && st(B) === '완료' && (e.kind || '정상') === '정상';
    const col = done ? 'var(--done-edge)' : edgeCol(e.kind || '정상');
    const dim = fltOn && (!nodeMatch(A) || !nodeMatch(B));
    const cls = ['ln', isSel ? 'sel' : '', done ? 'done' : '', sim.edges.has(e.id) ? 'sim' : '', dim ? 'dim' : ''].filter(Boolean).join(' ');
    svg.push(`<path class="${cls}" data-eid="${esc(e.id)}" d="${g.d}" stroke="${col}"${e.dashed ? ' stroke-dasharray="6 4"' : (e.kind === '선택적 병렬' ? ' stroke-dasharray="2 4"' : '')} marker-end="url(#${done ? 'mkdone' : 'mk' + ki})"/>`);
    svg.push(`<path class="hit" data-eid="${esc(e.id)}" d="${g.d}"/>`);
    const lp = L[e.id] || {x:g.lx, y:g.ly};
    if (e.label) labels.push(`<div class="elab${isSel ? ' sel' : ''}${dim ? ' dim' : ''}" data-eid="${esc(e.id)}" style="left:${lp.x}px;top:${lp.y}px;color:${col}">${esc(e.label)}</div>`);
    if (isSel) labels.push(`<button type="button" class="eplus" data-plus="${esc(e.id)}" title="눌러서 이 선 가운데에 끼울 칸 종류를 고른다" style="left:${lp.x + (e.label ? 0 : 0)}px;top:${lp.y + (e.label ? 20 : 0)}px">+</button>`);
  }
  svg.push(`<path id="tmpEdge" d=""/></g></svg>`);
  html.push(svg.join(''));
  for (const p of places){
    const n = E[p.id]; if (!n) continue;
    const ti = typeInfo(n.type), pr = isObj(n.props) ? n.props : {}, stl = isObj(n.style) ? n.style : {};
    const paint = nodePaint(n);
    const stc = paint.mode === 'status' ? ({done:'st-done', doing:'st-run', todo:'st-todo', blocked:'st-block'}[paint.key] || 'st-todo') : '';
    const stExtra = {'다음':'st-next', '잠정 채택':'st-tent'}[pr.status] || '';
    const stm = {'완료':icon('check', 11),'진행 중':icon('bolt', 11),'막힘':icon('alert', 11),'다음':icon('clock', 11),'잠정 채택':'잠정'}[pr.status] || '';
    const dim = (fltOn && !nodeMatch(n)) || (S.flt.done === 'dim' && pr.status === '완료');
    const modeCls = paint.mode === 'kind' ? 'cm-kind' : 'cm-status';
    const cls = ['node', modeCls, stc, stExtra, n._h < 62 ? 'compact' : '', stl.dashed ? 'dashed' : '', stl.color ? 'colored' : '', sel.k === 'node' && sel.id === p.id ? 'sel' : '', S.multi.has(p.id) ? 'msel' : '', dim ? 'dim' : '', sim.hits.has(p.id) ? 'sim-hit' : '', sim.fails.has(p.id) ? 'sim-fail' : ''].filter(Boolean).join(' ');
    const tc = stl.color || tagColor(ti), ink = stl.color ? '#ffffff' : tagInk(ti), ic = stl.icon || ti.icon;
    const shared = viewsWith(p.id).length > 1;
    const badges = (Array.isArray(pr.badges) ? pr.badges : []).map(b => `<span class="nb">${esc(b)}</span>`);
    if (pr.gate && pr.gate.result) badges.push(`<span class="nb">${esc(pr.gate.result)}</span>`);
    const iss = issuesBy[p.id]; if (iss) badges.unshift(`<span class="nb iss sev-${esc(iss.sev)}" title="${esc(iss.titles.join(' / '))}">문제 ${iss.n}</span>`);
    const chips = [];
    if (pr.owner) chips.push(`<span class="ch" title="담당: ${esc(pr.owner)}">${icon('user', 10)}${esc(pr.owner)}</span>`);
    if (pr.evidence) chips.push(`<span class="ch ${pr.evidence === '근거 확인' ? 'ev-ok' : 'ev-no'}">${esc(pr.evidence)}</span>`);
    if (pr.time) chips.push(`<span class="ch" title="시간: ${esc(pr.time)}">${icon('clock', 10)}${esc(pr.time)}</span>`);
    if (Array.isArray(pr.inputs) && pr.inputs.length) chips.push(`<span class="ch" title="입력: ${esc(pr.inputs.join(', '))}">입력 ${esc(pr.inputs[0])}${pr.inputs.length > 1 ? ' +' + (pr.inputs.length - 1) : ''}</span>`);
    html.push(`<div class="${cls}" data-id="${esc(p.id)}" data-type="${esc(n.type || '')}" data-st="${esc(paint.key)}" data-cm="${esc(paint.mode)}" style="left:${n.x}px;top:${n.y}px;width:${n._w}px;height:${n._h}px;--nc:${esc(paint.mode === 'kind' ? paint.solid : tc)}" title="${esc(n.title)}">`
      + `<div class="nrow"><span class="kind" style="background:${esc(tc)};color:${ink}">${icon(ic, 11)}<span>${esc(ti.label)}</span></span>${badges.length ? `<span class="nbi">${badges.join('')}</span>` : ''}${shared ? '<span class="nb share" title="여러 보기에서 같이 쓰는 칸">공유</span>' : ''}<span class="nid">${esc(p.id)}</span></div>`
      + `<div class="ntitle">${n._h < 62 ? `<span style="color:${esc(tc)}">${icon(ic, 12)}</span>` : ''}${esc(n.title || '')}</div>`
      + (pr.description ? `<div class="ndesc">${esc(pr.description)}</div>` : '')
      + (chips.length ? `<div class="nchips">${chips.join('')}</div>` : '')
      + (stm ? `<span class="stm">${stm}</span>` : '')
      + linkStripHTML(p.id)
      + ['right', 'left', 'top', 'bottom'].map(sd => `<span class="port p-${sd[0]}" data-port="${esc(p.id)}" data-side="${sd}"><span class="phint">끌어서 선 잇기 · ${SIDE_LABEL[SIDE_CODE[sd]]}</span></span>`).join('') + `</div>`);
    const a = annBox(n);
    if (a){
      const an = n.annotation;
      if (a.min) html.push(`<div class="ann annpill${sel.k === 'node' && sel.id === p.id ? ' sel' : ''}${dim ? ' dim' : ''}" data-ann="${esc(p.id)}" data-side="${a.side}" style="left:${a.x}px;top:${a.y}px;width:${a.w}px;height:${a.h}px" title="누르면 주석을 펼친다. 끌면 옮긴다."><button type="button" class="ann-restore" data-restore="${esc(p.id)}">펼치기 · ${esc(p.id)}</button></div>`);
      else html.push(`<div class="ann${an.collapsed ? ' collapsed' : ''}${sel.k === 'node' && sel.id === p.id ? ' sel' : ''}${dim ? ' dim' : ''}" data-ann="${esc(p.id)}" data-side="${a.side}" style="left:${a.x}px;top:${a.y}px;width:${a.w}px;height:${a.h}px">`
        + `<div class="ah" title="머리줄을 끌면 주석을 옮긴다"><span>주석 · ${esc(p.id)}</span><span class="ahb"><button type="button" class="ann-toggle" data-toggle="${esc(p.id)}">${an.collapsed ? '펼치기' : '접기'}</button><button type="button" class="ann-min" data-min="${esc(p.id)}" title="주석을 숨기고 펼치기 알약만 남긴다">최소화</button></span></div>`
        + (an.collapsed ? '' : `<div class="ab">${md(an.text)}</div><div class="rz" data-rz="ann" data-id="${esc(p.id)}"></div>`) + `</div>`);
    }
  }
  for (const nt of v.notes || []){
    html.push(`<div class="note${sel.k === 'note' && sel.id === nt.id ? ' sel' : ''}" data-note="${esc(nt.id)}" style="left:${num(nt.x,0)}px;top:${num(nt.y,0)}px;width:${num(nt.w,200)}px;height:${num(nt.h,80)}px"><div class="xh">메모</div><div class="xt">${md(nt.text)}</div><div class="rz" data-rz="note" data-id="${esc(nt.id)}"></div></div>`);
  }
  for (const t of textBoxesOf(v)){
    const o = t.o;
    html.push(`<div class="tbox${sel.k === 'tb' && sel.id === o.id ? ' sel' : ''}" data-tb="${esc(o.id)}" style="left:${num(o.x,0)}px;top:${num(o.y,0)}px;width:${num(o.w,220)}px;height:${num(o.h,100)}px"><div class="xh">글상자</div><div class="xt">${md(o.text)}</div><div class="rz" data-rz="tb" data-id="${esc(o.id)}"></div></div>`);
  }
  html.push(labels.join(''));
  if (!places.length && !(v.notes || []).length) html.push('<div class="empty-hint" style="top:60px">왼쪽 칸 상자를 끌어다 놓아 시작한다.</div>');
  world.innerHTML = html.join('');
  const c = cam(); if (c.fresh){ c.fresh = false; requestAnimationFrame(fit); }
  applyCam(); renderTabs(); applyCanvasFocus();
}
/* ---------- 오른쪽 패널 ---------- */
const F = (f, label, input) => `<div class="field"><label for="f-${f}">${esc(label)}</label>${input}</div>`;
const inp = (f, val, extra) => `<input id="f-${f}" data-f="${f}" value="${esc(val == null ? '' : val)}" ${extra || ''}>`;
const numInp = (f, val) => `<input id="f-${f}" data-f="${f}" type="number" step="1" min="0" value="${val == null ? '' : esc(val)}">`;
const ta = (f, val, rows) => `<textarea id="f-${f}" data-f="${f}" class="grow" rows="${rows || 2}">${esc(val == null ? '' : val)}</textarea>`;
const ta1 = (f, val) => `<textarea id="f-${f}" data-f="${f}" data-oneline="1" class="grow" rows="2">${esc(val == null ? '' : val)}</textarea>`;
function fitPanelField(el){
  if (!el || (el.tagName || '').toLowerCase() !== 'textarea') return;
  const st = getComputedStyle(el), lh = parseFloat(st.lineHeight) || (parseFloat(st.fontSize) || 12) * 1.45;
  const pad = (parseFloat(st.paddingTop) || 0) + (parseFloat(st.paddingBottom) || 0);
  const brd = (parseFloat(st.borderTopWidth) || 0) + (parseFloat(st.borderBottomWidth) || 0);
  const minH = lh * 2 + pad + brd;
  const pn = $('#panel'), keep = pn ? pn.scrollTop : 0;
  el.style.height = 'auto';
  el.style.height = Math.max(minH, el.scrollHeight + brd) + 'px';
  if (pn) pn.scrollTop = keep;
}
function fitPanelFields(root){
  const box = root || $('#panel'); if (!box) return;
  box.querySelectorAll('textarea').forEach(fitPanelField);
}
const sel = (f, val, opts) => `<select id="f-${f}" data-f="${f}">${opts.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o === '' ? '(없음)' : o]; return `<option value="${esc(v)}"${String(v) === String(val == null ? '' : val) ? ' selected' : ''}>${esc(l)}</option>`; }).join('')}</select>`;
const chk = (f, val) => `<input id="f-${f}" data-f="${f}" type="checkbox"${val ? ' checked' : ''} style="width:auto;min-height:0">`;
function renderPanel(){
  if (S.ov){ $('#panel').innerHTML = overviewPanelHTML(); return; }
  const pn = $('#panel'), focusF = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.f : null;
  const s = S.sel, v = view(); let h = '';
  if (s && s.k === 'node' && placeOf(s.id)){
    const p = placeOf(s.id), n = eff(p), ti = typeInfo(n.type), pr = isObj(n.props) ? n.props : {}, st = isObj(n.style) ? n.style : {}, an = isObj(n.annotation) ? n.annotation : null, gt = isObj(pr.gate) ? pr.gate : {};
    const typeOpts = Object.keys(BUILTIN).map(k => [k, BUILTIN[k].label + ' (' + k + ')']).concat(customTypes().map(c => [c.id, (c.title || c.id) + ' (사용자)']));
    if (n.type && !typeOpts.some(o => o[0] === n.type)) typeOpts.push([n.type, n.type]);
    const vs = viewsWith(s.id);
    h += `<div class="rhead"><div class="k">${esc(ti.label)} · ${esc(s.id)}</div><h2>${esc(n.title || '')}</h2><div class="s">${vs.length > 1 ? '공유 칸 · ' + vs.map(x => esc(x.title || x.id)).join(', ') : '이 보기에만 있는 칸'}</div></div><div class="fields">`;
    h += F('id', 'ID', inp('id', s.id)) + F('title', '제목', ta1('title', n.title)) + F('type', '종류', sel('type', n.type, typeOpts));
    const nSel = selectedNodeIds().length;
    const statusOpts = STATUSES.slice();
    if (pr.status && statusOpts.indexOf(pr.status) < 0) statusOpts.push(pr.status);
    const statusLab = nSel > 1 ? `상태 (선택한 ${nSel}개에 적용)` : '상태';
    h += `<div class="g2">${F('props-status', statusLab, sel('props-status', pr.status || '', [''].concat(statusOpts)))}${F('props-evidence', '근거', sel('props-evidence', pr.evidence || '', [''].concat(EVIDENCE)))}</div>`;
    h += `<div class="g2">${F('props-owner', '담당', ta1('props-owner', pr.owner))}${F('props-time', '시간', inp('props-time', pr.time))}</div>`;
    h += `<div class="g2">${F('props-ref', '참조', ta1('props-ref', pr.ref))}${F('props-decidedBy', '결정 주체', ta1('props-decidedBy', pr.decidedBy))}</div>`;
    h += F('props-badges', '배지 (쉼표로 나눔)', ta1('props-badges', (pr.badges || []).join(', ')));
    h += `<div class="g2">${F('props-inputs', '입력 (줄마다 하나)', ta('props-inputs', (pr.inputs || []).join('\n'), 2))}${F('props-outputs', '출력 (줄마다 하나)', ta('props-outputs', (pr.outputs || []).join('\n'), 2))}</div>`;
    h += F('props-description', ['store', 'service', 'device'].includes(n.type) ? '역할 설명' : '설명', ta('props-description', pr.description, 3));
    if (n.type === 'ai' || pr.prompt || pr.model){
      h += `<div class="fsec">AI 설정</div>` + F('props-prompt', '프롬프트', ta('props-prompt', pr.prompt, 4)) + `<div class="g2">${F('props-model', '모델 이름표', inp('props-model', pr.model))}${F('props-timeout', '제한 시간', inp('props-timeout', pr.timeout))}</div>` + F('props-fallback', '실패 시', ta1('props-fallback', pr.fallback));
    }
    if (n.type === 'trigger') h += F('props-condition', '시작 조건', ta1('props-condition', pr.condition));
    else if (n.type === 'condition' || pr.condition) h += F('props-condition', '조건', ta1('props-condition', pr.condition));
    if (n.type === 'gate' || n.type === 'review' || pr.gate){
      const rv = n.type === 'review';
      h += `<div class="fsec">${rv ? '검토 판정' : '품질 관문'}</div>` + F('gate-criteria', '기준', ta('gate-criteria', gt.criteria, 2)) + `<div class="g2">${F('gate-result', rv ? '판정 (합격=통과, 불합격=반려)' : '결과', sel('gate-result', gt.result || '', GATE_RESULTS))}${F('gate-onFail', rv ? '반려 시' : '불합격 시', ta1('gate-onFail', gt.onFail))}</div><div class="note-line">모의 실행은 합격이면 일반 선, 불합격이면 되돌림·우회 선이나 이름에 '불합격·아니오·반려'가 든 선으로 간다.</div>`;
    }
    if (n.type === 'subflow' || pr.subflow){
      h += `<div class="fsec">하위 흐름</div>` + F('props-subflow', '연결 보기', sel('props-subflow', pr.subflow || '', [['', '(없음)']].concat(S.doc.views.filter(x => x.id !== S.viewId).map(x => [x.id, x.title || x.id])))) + `<button class="btn sm" type="button" id="openSub">하위 흐름 열기</button>`;
    }
    const hasColor = /^#[0-9a-fA-F]{6}$/.test(st.color || ''), defCol = /^#[0-9a-fA-F]{6}$/.test(tagColor(ti)) ? tagColor(ti) : '#94a3b8';
    h += `<div class="fsec">모양</div><div class="g2">${F('style-color', hasColor ? '색' : '색 — 정하지 않음', `<input id="f-style-color" data-f="style-color" type="color" value="${esc(hasColor ? st.color : defCol)}"${hasColor ? '' : ' data-unset="1" style="opacity:.45"'}>` + (hasColor ? '' : `<div class="nocolor" id="noColorNote"><b>정하지 않음</b> · 종류 기본색을 쓴다</div>`))}${F('style-icon', '아이콘', sel('style-icon', st.icon || '', [['', '(종류 기본)']].concat(ICON_NAMES.map(i => [i, i]))))}</div>`;
    h += `<div class="g2">${F('style-w', '너비', numInp('style-w', st.w || n._w))}${F('style-h', '높이', numInp('style-h', st.h || n._h))}</div>`;
    h += `<div class="g2">${F('style-dashed', '점선 테두리', chk('style-dashed', st.dashed))}<div class="field"><label>&nbsp;</label><button class="btn sm" type="button" id="clearColor">색 지우기</button></div></div>`;
    h += linksPanelHTML(s.id);
    h += `<div class="fsec">주석</div>`;
    if (an){
      h += F('ann-text', '주석 글 (**굵게**, - 목록)', ta('ann-text', an.text, 5));
      h += `<div class="g2">${F('ann-side', '위치', sel('ann-side', an.side || 'right', [['left', '왼쪽'], ['right', '오른쪽'], ['bottom', '아래']]))}${F('ann-collapsed', '접기', chk('ann-collapsed', an.collapsed))}</div>`;
      h += `<div class="g2">${F('ann-minimized', '최소화 (펼치기 알약만)', chk('ann-minimized', an.minimized === true))}<div class="field"><label>끌어 옮긴 값</label><div class="note-line">${num(an.dx, 0)}, ${num(an.dy, 0)}${(num(an.dx, 0) || num(an.dy, 0)) ? ' <button class="btn sm" type="button" id="annReset">기본 자리로</button>' : ''}</div></div></div>`;
      h += `<div class="g2">${F('ann-w', '주석 너비', numInp('ann-w', num(an.w, 220)))}${F('ann-h', '주석 높이', numInp('ann-h', num(an.h, 120)))}</div>`;
      h += `<button class="btn sm danger" type="button" id="annRemove">주석 지우기</button>`;
    } else h += `<button class="btn sm" type="button" id="annAdd">주석 달기</button>`;
    h += `<div class="fsec">이 칸</div><div class="note-line">좌표 <b>${Math.round(n.x)}, ${Math.round(n.y)}</b> · 크기 <b>${n._w}×${n._h}</b></div><button class="btn sm danger" type="button" id="delSel">이 보기에서 빼기</button></div>`;
  } else if (s && s.k === 'edge'){
    const e = (v.edges || []).find(x => x.id === s.id);
    const nodeOpts = (v.nodes || []).map(p => [p.id, p.id + ' · ' + (eff(p).title || '')]);
    h += `<div class="rhead"><div class="k">선 · ${esc(e.id)}</div><h2>${esc(e.from)} → ${esc(e.to)}</h2><div class="s">${esc(e.kind || '정상')}</div></div><div class="fields">`;
    h += `<div class="g2">${F('e-from', '시작', sel('e-from', e.from, nodeOpts))}${F('e-to', '끝', sel('e-to', e.to, nodeOpts))}</div>`;
    h += F('e-label', '선 이름', ta1('e-label', e.label)) + `<div class="g2">${F('e-kind', '종류', sel('e-kind', e.kind || '정상', EDGE_KINDS))}${F('e-style', '모양', sel('e-style', e.style || 'orthogonal', EDGE_STYLES))}</div>`;
    const sideOpts = [['', '자동'], ['top', '위'], ['right', '오른쪽'], ['bottom', '아래'], ['left', '왼쪽']];
    h += `<div class="g2">${F('e-fromSide', '시작 연결점', sel('e-fromSide', e.fromSide || '', sideOpts))}${F('e-toSide', '끝 연결점', sel('e-toSide', e.toSide || '', sideOpts))}</div>`;
    h += `<div class="g2">${F('e-dashed', '점선', chk('e-dashed', e.dashed))}${F('e-condition', '조건', ta1('e-condition', e.condition))}</div><button class="btn sm danger" type="button" id="delSel">선 지우기</button></div>`;
  } else if (s && (s.k === 'note' || s.k === 'tb')){
    const o = s.k === 'note' ? (v.notes || []).find(x => x.id === s.id) : findTextBox(s.id).o;
    h += `<div class="rhead"><div class="k">${s.k === 'note' ? '메모' : '글상자'} · ${esc(o.id)}</div><h2>${esc((o.text || '').slice(0, 30) || '빈 글')}</h2><div class="s">글자 수 ${(o.text || '').length} · 길이 제한 없음</div></div><div class="fields">`;
    h += F('x-text', '글', ta('x-text', o.text, 12)) + `<div class="g2">${F('x-w', '너비', numInp('x-w', num(o.w, s.k === 'note' ? 200 : 220)))}${F('x-h', '높이', numInp('x-h', num(o.h, s.k === 'note' ? 80 : 100)))}</div><button class="btn sm danger" type="button" id="delSel">지우기</button></div>`;
  } else if (s && s.k === 'group'){
    const g = (v.groups || []).find(x => x.id === s.id);
    h += `<div class="rhead"><div class="k">묶음 · ${esc(g.id)}</div><h2>${esc(g.title || '')}</h2><div class="s">${esc(g.kind || '')} · 칸 ${(g.memberIds || []).length}</div></div><div class="fields">`;
    h += F('g-title', '이름', ta1('g-title', g.title)) + F('g-kind', '종류 (레인·구역·상자 또는 직접 입력)', inp('g-kind', g.kind, 'list="gkinds"') + `<datalist id="gkinds">${GROUP_KINDS.map(k => `<option value="${k}">`).join('')}</datalist>`);
    h += F('g-members', '들어 있는 칸 (쉼표)', ta1('g-members', (g.memberIds || []).join(', '))) + `<button class="btn sm danger" type="button" id="delSel">묶음 지우기</button></div>`;
  } else {
    const m = S.doc.meta || {}; const w = integrity();
    h += `<div class="rhead"><div class="k">보기 · ${esc(v.id)}</div><h2>${esc(v.title || v.id)}</h2><div class="s">${esc(viewKind(v))} · 칸 ${(v.nodes || []).length} · 선 ${(v.edges || []).length}</div></div><div class="fields">`;
    h += F('v-title', '보기 이름', ta1('v-title', v.title)) + F('v-type', '보기 종류', sel('v-type', v.type || '흐름도', [['흐름도', '흐름도'], ['시스템 구조도', '구조도']]));
    h += `<div class="fsec">문서</div>` + F('m-project', '프로젝트', ta1('m-project', m.project)) + `<div class="g2">${F('m-version', '판', inp('m-version', m.version))}${F('m-date', '날짜', inp('m-date', m.date))}</div>`;
    h += F('m-docKind', '문서 성격', sel('m-docKind', m.docKind || '', [['', '(없음)'], ['design', '설계 문서'], ['run', '실행 흐름']]));
    h += `<div class="fsec">규칙 경고 ${w.length}건 (저장은 막지 않는다)</div>` + (w.length ? w.slice(0, 40).map(x => `<div class="note-line">${esc(x)}</div>`).join('') : '<div class="note-line">경고 없음</div>') + `</div>`;
  }
  const ae = document.activeElement, caret = (ae && ae.dataset && ae.dataset.f === focusF && typeof ae.selectionStart === 'number') ? [ae.selectionStart, ae.selectionEnd] : null;
  pn.innerHTML = h;
  if (focusF){
    const el = pn.querySelector(`[data-f="${focusF}"]`);
    if (el){ el.focus(); if (caret){ try { el.setSelectionRange(caret[0], caret[1]); } catch (_) {} } }
  }
  fitPanelFields(pn);
}
function commitField(f, el){
  const s = S.sel, v = view();
  let val = el.type === 'checkbox' ? el.checked : el.value;
  if (typeof val === 'string' && el.dataset && el.dataset.oneline) val = val.replace(/\r?\n+/g, ' ');
  const toNum = x => { const n = parseFloat(x); return isFinite(n) && n > 0 ? Math.round(n) : undefined; };
  if (typeof val === 'string' && val){ const hitS = scanText(val); if (hitS.length) toast(`보안 패턴 감지(${hitS[0].kind}) · 내보낼 때 가린다`, true); }
  if (s && s.k === 'node'){
    const id = s.id;
    if (f === 'id') return renameNode(id, String(val).trim());
    const batch = (f === 'props-status') ? selectedNodeIds() : [id];
    if (!batch.length) batch.push(id);
    const label = (f === 'props-status' && batch.length > 1) ? `선택한 ${batch.length}칸 상태를 ${val || '(없음)'}으로` : `${id} ${f} 수정`;
    mutate(label, () => {
      for (const id of batch){
      if (f === 'title' || f === 'type'){ targetFor(id, f)[f] = val; }
      else if (f.startsWith('props-')){
        const k = f.slice(6), t = propsTarget(id, k);
        if (k === 'badges') t.badges = String(val).split(',').map(x => x.trim()).filter(Boolean);
        else if (k === 'inputs' || k === 'outputs') t[k] = String(val).split('\n').map(x => x.trim()).filter(Boolean);
        else if (val === '' && (k === 'status' || k === 'evidence' || k === 'subflow')) delete t[k];
        else t[k] = val;
        if (k === 'status' && val === '완료' && !eff(placeOf(id)).props.completedAt){ propsTarget(id, 'completedAt').completedAt = isoNow(); log(`${id} 완료 시각 ${isoNow()} 기록`); }
      } else if (f.startsWith('gate-')){
        const t = propsTarget(id, 'gate'); if (!isObj(t.gate)) t.gate = {}; const k = f.slice(5);
        if (val === '' && k === 'result') delete t.gate.result; else t.gate[k] = val;
      } else if (f.startsWith('style-')){
        const st = objTarget(id, 'style'), k = f.slice(6);
        if (k === 'w' || k === 'h'){ const n = toNum(val); if (n) st[k] = Math.max(k === 'w' ? 60 : 32, n); else delete st[k]; }
        else if (k === 'dashed'){ if (val) st.dashed = true; else delete st.dashed; }
        else if (val === '') delete st[k]; else st[k] = val;
      } else if (f.startsWith('ann-')){
        const an = objTarget(id, 'annotation'), k = f.slice(4);
        if (k === 'w' || k === 'h'){ const n = toNum(val); if (n) an[k] = Math.max(80, n); }
        else if (k === 'minimized'){ if (val) an.minimized = true; else delete an.minimized; }
        else an[k] = val;
      }
      }
    });
  } else if (s && s.k === 'edge'){
    const e = (v.edges || []).find(x => x.id === s.id), k = f.slice(2);
    mutate(`선 ${e.id} ${k} 수정`, () => { if (k === 'dashed') e.dashed = !!val; else if (val === '' && (k === 'label' || k === 'condition' || k === 'fromSide' || k === 'toSide')) delete e[k]; else e[k] = val; });
  } else if (s && (s.k === 'note' || s.k === 'tb')){
    const o = s.k === 'note' ? (v.notes || []).find(x => x.id === s.id) : findTextBox(s.id).o, k = f.slice(2);
    mutate(`${s.k === 'note' ? '메모' : '글상자'} ${o.id} 수정`, () => { if (k === 'text') o.text = val; else { const n = toNum(val); if (n) o[k] = Math.max(60, n); } });
  } else if (s && s.k === 'group'){
    const g = (v.groups || []).find(x => x.id === s.id), k = f.slice(2);
    mutate(`묶음 ${g.id} 수정`, () => { if (k === 'members') g.memberIds = String(val).split(',').map(x => x.trim()).filter(Boolean); else if (k === 'kind'){ if (String(val).trim()) g.kind = String(val).trim(); } else g[k] = val; });
  } else {
    mutate('문서 정보 수정', () => {
      if (f.startsWith('v-')) v[f.slice(2)] = val;
      else if (f.startsWith('m-')){ S.doc.meta = S.doc.meta || {}; const k = f.slice(2); if (val === '' && k === 'docKind') delete S.doc.meta.docKind; else S.doc.meta[k] = val; }
    });
  }
}
function renameNode(old, nw){
  if (nw === old) return;
  if (!ID_RE.test(nw) || nw.length > 32){ log(`ID "${nw}"는 쓸 수 없다 (영문·숫자·. _ - , 32자 이내)`, true); return renderPanel(); }
  if (allIds().has(nw)){ log(`ID "${nw}"는 이미 있다 (칸·문제점 ID와 겹치면 안 된다)`, true); return renderPanel(); }
  mutate(`ID ${old} → ${nw}`, () => {
    const c = canonOf(old); if (c) c.id = nw;
    for (const v of S.doc.views){
      (v.nodes || []).forEach(p => { if (p.id === old) p.id = nw; });
      (v.edges || []).forEach(e => { if (e.from === old) e.from = nw; if (e.to === old) e.to = nw; });
      (v.groups || []).forEach(g => { if (Array.isArray(g.memberIds)) g.memberIds = g.memberIds.map(m => m === old ? nw : m); });
    }
    (S.doc.issues || []).forEach(i => { if (Array.isArray(i.nodeIds)) i.nodeIds = i.nodeIds.map(m => m === old ? nw : m); });
    (S.doc.nodes || []).forEach(n => { if (Array.isArray(n.links)) n.links.forEach(l => { if (isObj(l) && l.nodeId === old) l.nodeId = nw; }); });
    S.sel = {k:'node', id:nw};
  });
}
function integrity(){
  const w = [], d = S.doc, ids = new Set((d.nodes || []).map(n => n.id)), seen = new Set();
  for (const n of d.nodes || []){ if (seen.has(n.id)) w.push(`칸 ID ${n.id}가 겹친다`); seen.add(n.id); if (!ID_RE.test(n.id || '')) w.push(`칸 ID ${n.id} 형식이 맞지 않다`); }
  for (const i of d.issues || []){ if (i.id && !String(i.id).startsWith('ISS-')) w.push(`문제점 ID ${i.id}에 ISS- 접두어가 없다 (권장)`); if (ids.has(i.id)) w.push(`문제점 ID ${i.id}가 칸 ID와 겹친다`); (i.nodeIds || []).forEach(m => { if (!ids.has(m)) w.push(`문제점 ${i.id}가 없는 칸 ${m}를 가리킨다`); }); }
  for (const v of d.views || []){
    const here = new Set((v.nodes || []).map(n => n.id)), le = new Set();
    (v.nodes || []).forEach(n => { if (!ids.has(n.id)) w.push(`보기 ${v.id}의 칸 ${n.id}가 최상위에 없다`); });
    (v.edges || []).forEach(e => { if (le.has(e.id)) w.push(`보기 ${v.id} 선 ID ${e.id}가 겹친다`); le.add(e.id); ['from', 'to'].forEach(k => { if (!here.has(e[k])) w.push(`보기 ${v.id} 선 ${e.id}의 ${k}=${e[k]}가 이 보기에 없다`); }); });
    (v.nodes || []).forEach(p => { const n = canonOf(p.id) ? eff(p) : p; const outs = (v.edges || []).filter(e => e.from === p.id).length;
      if (n.type === 'gate' && !outs) w.push(`보기 ${v.id}의 관문 ${p.id}에 나가는 선이 없다`);
      if (n.type === 'end' && outs) w.push(`보기 ${v.id}의 끝 칸 ${p.id}에서 선이 나간다`); });
    (v.groups || []).forEach(g => (g.memberIds || []).forEach(m => { if (!here.has(m)) w.push(`보기 ${v.id} 묶음 ${g.id}의 ${m}가 이 보기에 없다`); }));
  }
  return w;
}

/* ---------- 만들기·지우기 ---------- */
function viewCenter(){ const r = $('#canvas').getBoundingClientRect(); return toWorld(r.left + r.width / 2, r.top + r.height / 2); }
function addNode(type, at){
  const ti = typeInfo(type), ids = allIds(); const pre = PREFIX[type] || (ti.custom ? 'X' : 'N'); const id = nextId(pre, ids);
  mutate(`${ti.label} 칸 ${id} 추가`, () => {
    S.doc.nodes = S.doc.nodes || [];
    S.doc.nodes.push({id, type, title:'새 ' + ti.label, props:{status:'대기'}});
    const v = view(); v.nodes = v.nodes || [];
    const sp = freeSpot(DEF_W, DEF_H, at);
    v.nodes.push({id, x:sp.x, y:sp.y});
    S.sel = {k:'node', id};
  });
  return id;
}
function addAux(kind, at){
  const v = view(), ids = viewLocalIds(v), p = at || viewCenter();
  if (kind === 'note'){ const id = nextId('n', ids), sp = freeSpot(200, 80, p); mutate(`메모 ${id} 추가`, () => { v.notes = v.notes || []; v.notes.push({id, text:'메모를 적는다.', x:sp.x, y:sp.y, w:200, h:80}); S.sel = {k:'note', id}; }); }
  if (kind === 'tb'){ const id = nextId('tb', ids), sp = freeSpot(220, 100, p); mutate(`글상자 ${id} 추가`, () => { S.doc.textBoxes = S.doc.textBoxes || []; S.doc.textBoxes.push({id, viewId:v.id, text:'글을 적는다.', x:sp.x, y:sp.y, w:220, h:100}); S.sel = {k:'tb', id}; }); }
  if (kind === 'group' || kind === 'lane'){
    const id = nextId(kind === 'lane' ? 'lane' : 'g', ids), w = kind === 'lane' ? 900 : 320, h = 200;
    const gr = (v.groups || []).map(groupBox).filter(Boolean), sp = freeSpot(w, h, p, gr);
    mutate(`${kind === 'lane' ? '레인' : '묶음 상자'} ${id} 추가`, () => { v.groups = v.groups || []; v.groups.push(kind === 'lane' ? {id, kind:'레인', title:'새 레인', x:sp.x, y:sp.y, w, h, memberIds:[]} : {id, kind:'상자', title:'새 묶음', x:sp.x, y:sp.y, w, h, memberIds:[]}); S.sel = {k:'group', id}; });
  }
}
function deleteSel(){
  const s = S.sel, v = view(); if (!s) return;
  if (s.k === 'node'){
    const id = s.id;
    mutate(`칸 ${id}를 이 보기에서 뺐다`, () => {
      v.nodes = (v.nodes || []).filter(p => p.id !== id);
      if (v.edges) v.edges = v.edges.filter(e => e.from !== id && e.to !== id);
      (v.groups || []).forEach(g => { if (Array.isArray(g.memberIds)) g.memberIds = g.memberIds.filter(m => m !== id); });
      if (!viewsWith(id).length){ S.doc.nodes = (S.doc.nodes || []).filter(n => n.id !== id); S.doc.nodes.forEach(n => { if (Array.isArray(n.links)){ n.links = n.links.filter(l => !(isObj(l) && l.nodeId === id)); if (!n.links.length) delete n.links; } }); }
      S.sel = null;
    });
  } else if (s.k === 'edge') mutate(`선 ${s.id} 지움`, () => { v.edges = v.edges.filter(e => e.id !== s.id); S.sel = null; });
  else if (s.k === 'group') mutate(`묶음 ${s.id} 지움`, () => { v.groups = v.groups.filter(g => g.id !== s.id); S.sel = null; });
  else if (s.k === 'note') mutate(`메모 ${s.id} 지움`, () => { v.notes = v.notes.filter(n => n.id !== s.id); S.sel = null; });
  else if (s.k === 'tb'){ const t = findTextBox(s.id); mutate(`글상자 ${s.id} 지움`, () => { if (t.src === 'top') S.doc.textBoxes = S.doc.textBoxes.filter(x => x !== t.o); else v.textBoxes = v.textBoxes.filter(x => x !== t.o); S.sel = null; }); }
}
function addEdge(from, to, fromSide, toSide){
  const v = view(), A = placeOf(from) && eff(placeOf(from));
  if (A && A.type === 'end'){ toast('끝 칸에서는 선을 낼 수 없다', true); log(`끝 칸 ${from}에서 선 잇기를 막았다`, true); return; }
  const id = nextId('e', viewLocalIds(v)), fs = SIDE_CODE[fromSide] ? fromSide : null, ts = SIDE_CODE[toSide] ? toSide : null;
  const sd = (fs || ts) ? ` [${fs ? SIDE_LABEL[SIDE_CODE[fs]] : '자동'} → ${ts ? SIDE_LABEL[SIDE_CODE[ts]] : '자동'}]` : '';
  mutate(`선 ${id} (${from} → ${to}) 추가${sd}`, () => { v.edges = v.edges || []; const ne = {id, from, to, kind:'정상'}; if (fs) ne.fromSide = fs; if (ts) ne.toSide = ts; v.edges.push(ne); S.sel = {k:'edge', id}; });
}
function setAllCollapsed(c){
  const v = view(); let n = 0;
  mutate(c ? '주석 모두 접기' : '주석 모두 펼치기', () => { for (const p of v.nodes || []){ const e = eff(p); if (isObj(e.annotation)){ objTarget(p.id, 'annotation').collapsed = c; n++; } } });
}

/* ---------- 포인터 ---------- */
function isTouchPtr(ev){ return ev && (ev.pointerType === 'touch' || ev.pointerType === 'pen'); }
function clearHold(){ if (S.holdTimer){ clearTimeout(S.holdTimer); S.holdTimer = null; } }
function cancelDragForPinch(){
  const d = S.drag; if (!d) return;
  if (d.started && S.undo.length) S.undo.pop();
  if (d.mode === 'node' && placeOf(d.id)){ placeOf(d.id).x = d.ox; placeOf(d.id).y = d.oy; }
  else if (d.mode === 'annmove'){ const an = objTarget(d.id, 'annotation'); an.dx = d.odx; an.dy = d.ody; }
  else if (d.mode === 'move' && d.obj){ d.obj.x = d.ox; d.obj.y = d.oy; }
  else if (d.mode === 'group' && d.members){ d.members.forEach(m => { m.p.x = m.ox; m.p.y = m.oy; }); const g = view().groups.find(x => x.id === d.id); if (g && d.b){ g.x = d.b.x; g.y = d.b.y; } }
  else if (d.mode === 'connect'){
    const te = $('#tmpEdge'); if (te) te.setAttribute('d', '');
    $('#world').classList.remove('connecting');
    document.querySelectorAll('#world .port.on,#world .node.drop').forEach(x => x.classList.remove('on', 'drop'));
  }
  try { $('#canvas').releasePointerCapture(d.pid); } catch (e) {}
  S.drag = null; $('#canvas').classList.remove('hand');
  renderCanvas();
}
function beginPinch(){
  clearHold(); cancelDragForPinch();
  const pts = Array.from(S.ptrs.values()); if (pts.length < 2) return;
  const a = pts[0], b = pts[1], dist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
  S.pinch = {dist0:dist, mid0:{x:(a.x + b.x) / 2, y:(a.y + b.y) / 2}, z0:cam().z, x0:cam().x, y0:cam().y};
}
function movePinch(){
  const p = S.pinch; if (!p || S.ptrs.size < 2) return;
  const pts = Array.from(S.ptrs.values()), a = pts[0], b = pts[1];
  const dist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
  const mid = {x:(a.x + b.x) / 2, y:(a.y + b.y) / 2};
  const r = $('#canvas').getBoundingClientRect(), c = cam();
  const nz = Math.min(3, Math.max(S.ov ? 0.06 : 0.2, p.z0 * (dist / p.dist0)));
  const wx = (p.mid0.x - r.left - p.x0) / p.z0, wy = (p.mid0.y - r.top - p.y0) / p.z0;
  c.z = nz; c.x = mid.x - r.left - wx * nz; c.y = mid.y - r.top - wy * nz; applyCam();
}
function longPressNode(id, x, y){
  if (S.sel && S.sel.k === 'node' && S.sel.id !== id) S.multi.add(S.sel.id);
  S.multi.add(id); S.sel = {k:'node', id}; renderAll();
  const sub = eff(placeOf(id)) && eff(placeOf(id)).type === 'subflow';
  popMenu(x, y, [
    {key:'keep', label:'여러 칸 선택 (' + S.multi.size + '개)'},
    {key:'clear', label:'이 칸만 고르기'},
    {key:'rename', label: sub ? '이름 고치기' : '글자 고치기'},
    {key:'desc', label:'설명 고치기'},
    {key:'del', label:'지우기'}
  ], pick => {
    if (pick === 'clear'){ S.multi.clear(); S.sel = {k:'node', id}; renderAll(); }
    if (pick === 'rename'){ renderAll(); startTitleEdit(id); }
    if (pick === 'desc'){ renderAll(); startDescEdit(id); }
    if (pick === 'del') deleteSel();
  }, '길게 눌러 선택');
}
function longPressAt(d, x, y){
  if (d.mode === 'node') return longPressNode(d.id, x, y);
  if (d.mode === 'move' && d.sel && (d.sel.k === 'tb' || d.sel.k === 'note')){
    S.sel = d.sel; renderAll();
    const kind = d.sel.k === 'tb' ? '글상자' : '메모';
    popMenu(x, y, [
      {key:'edit', label:'글자 고치기'},
      {key:'del', label:'지우기'}
    ], pick => {
      if (pick === 'edit'){ renderAll(); startBodyEdit(d.sel.k, d.sel.id); }
      if (pick === 'del') deleteSel();
    }, kind);
    return;
  }
  if ((d.mode === 'click' || d.mode === 'annmove') && d.sel && d.sel.k === 'edge'){
    S.sel = d.sel; renderAll();
    popMenu(x, y, [
      {key:'edit', label:'글자 고치기'},
      {key:'del', label:'지우기'}
    ], pick => {
      if (pick === 'edit'){ renderAll(); startEdgeLabelEdit(d.sel.id); }
      if (pick === 'del') deleteSel();
    }, '선');
    return;
  }
  if (d.mode === 'annmove' || (d.mode === 'click' && d.sel && d.sel.k === 'node')){
    const id = d.mode === 'annmove' ? d.id : d.sel.id;
    S.sel = {k:'node', id}; renderAll();
    popMenu(x, y, [
      {key:'edit', label:'글자 고치기'}
    ], pick => {
      if (pick === 'edit'){ renderAll(); startAnnEdit(id); }
    }, '주석');
    return;
  }
  if (d.mode === 'group'){
    S.sel = {k:'group', id:d.id}; renderAll();
    popMenu(x, y, [
      {key:'edit', label:'이름 고치기'},
      {key:'del', label:'지우기'}
    ], pick => {
      if (pick === 'edit'){ renderAll(); startGroupTitleEdit(d.id); }
      if (pick === 'del') deleteSel();
    }, '묶음');
  }
}
function onDown(ev){
  if (ev.button === 2) return;
  const t = ev.target, cv = $('#canvas');
  if (t.closest('.ntitle-edit') || t.closest('.inline-edit') || t.closest('.inline-edit-done') || t.closest('.filters') || t.closest('.backbar') || t.closest('.focusbar') || t.closest('.toast') || t.closest('.hintbar') || t.closest('#drawerMask') || t.closest('.navt') || t.closest('.editbtns') || t.closest('.dock-head') || t.closest('.left-slim')) return;
  if (t.closest('.ntitle-edit')) return;
  leaveField();   // 입력칸에 커서가 남아 있으면 Ctrl+Z가 앱에 닿지 않는다
  if (isTouchPtr(ev) || ev.pointerType === 'touch'){
    S.ptrs.set(ev.pointerId, {x:ev.clientX, y:ev.clientY});
    if (S.ptrs.size >= 2){ ev.preventDefault(); try { cv.setPointerCapture(ev.pointerId); } catch (e) {} beginPinch(); return; }
  }
  const w = toWorld(ev.clientX, ev.clientY);
  const base = {sx:ev.clientX, sy:ev.clientY, wx:w.x, wy:w.y, moved:false, pid:ev.pointerId, shift:ev.shiftKey, slop:isTouchPtr(ev) ? 10 : 3};
  if (S.ov){ const pk = pickOverviewTarget(t); S.drag = Object.assign(base, {mode:'pan', cx:cam().x, cy:cam().y, bg:true, ovkind:pk.kind, ovhit:pk.kind === 'n' || pk.kind === 'head' ? {v:pk.v, n:pk.n} : null, ovkey:pk.key, ove:pk.kind === 'e' ? {id:pk.id, view:pk.view, from:pk.from, to:pk.to} : null}); cv.setPointerCapture(ev.pointerId); ev.preventDefault(); return; }
  if (ev.button === 1 || S.tool === 'hand'){ S.drag = Object.assign(base, {mode:'pan', cx:cam().x, cy:cam().y}); }
  else if (t.closest('.eplus')){ ev.preventDefault(); openInsertMenu(t.closest('.eplus')); return; }
  else if (t.closest('.lk') || t.closest('.nb.share')) return;
  else if (t.closest('.ann-toggle')){ const id = t.closest('.ann-toggle').dataset.toggle; ev.preventDefault(); mutate(`${id} 주석 접기/펼치기`, () => { const an = objTarget(id, 'annotation'); an.collapsed = !an.collapsed; S.sel = {k:'node', id}; }); return; }
  else if (t.closest('.ann-min')){ const id = t.closest('.ann-min').dataset.min; ev.preventDefault(); mutate(`${id} 주석 최소화`, () => { objTarget(id, 'annotation').minimized = true; S.sel = {k:'node', id}; }); return; }
  else if (t.closest('.annpill')){ const id = t.closest('.annpill').dataset.ann, an = eff(placeOf(id)).annotation; S.drag = Object.assign(base, {mode:'annmove', id, pill:true, odx:num(an.dx, 0), ody:num(an.dy, 0)}); }
  else if (t.closest('.ann .ah')){ const id = t.closest('.ann').dataset.ann, an = eff(placeOf(id)).annotation; S.drag = Object.assign(base, {mode:'annmove', id, odx:num(an.dx, 0), ody:num(an.dy, 0)}); }
  else if (t.closest('.rz')){ const r = t.closest('.rz'); S.drag = Object.assign(base, {mode:'resize', what:r.dataset.rz, id:r.dataset.id}); const o = resizeObj(r.dataset.rz, r.dataset.id); S.drag.ow = o.w; S.drag.oh = o.h; }
  else if (t.closest('.port')){ const pt = t.closest('.port'); S.drag = Object.assign(base, {mode:'connect', from:pt.dataset.port, fromSide:pt.dataset.side || 'right'}); $('#world').classList.add('connecting'); }
  else if (t.closest('.node')){ const id = t.closest('.node').dataset.id; const p = placeOf(id); S.drag = Object.assign(base, {mode:'node', id, ox:p.x, oy:p.y}); }
  else if (t.closest('.ann')){ S.drag = Object.assign(base, {mode:'click', sel:{k:'node', id:t.closest('.ann').dataset.ann}}); }
  else if (t.closest('.note')){ const id = t.closest('.note').dataset.note, o = view().notes.find(n => n.id === id); S.drag = Object.assign(base, {mode:'move', sel:{k:'note', id}, obj:o, ox:num(o.x,0), oy:num(o.y,0)}); }
  else if (t.closest('.tbox')){ const id = t.closest('.tbox').dataset.tb, o = findTextBox(id).o; S.drag = Object.assign(base, {mode:'move', sel:{k:'tb', id}, obj:o, ox:num(o.x,0), oy:num(o.y,0)}); }
  else if (t.closest('.gt')){ const id = t.closest('.gt').dataset.gid, g = view().groups.find(x => x.id === id), b = groupBox(g); S.drag = Object.assign(base, {mode:'group', id, b, members:(g.memberIds || []).map(m => placeOf(m)).filter(Boolean).map(p => ({p, ox:p.x, oy:p.y}))}); }
  else if (t.closest('[data-eid]')){ S.drag = Object.assign(base, {mode:'click', sel:{k:'edge', id:t.closest('[data-eid]').dataset.eid}}); }
  else { S.drag = Object.assign(base, {mode:'pan', cx:cam().x, cy:cam().y, bg:true}); }
  try { cv.setPointerCapture(ev.pointerId); } catch (e) {}
  ev.preventDefault();
  if (isTouchPtr(ev) && S.drag && (S.drag.mode === 'node' || S.drag.mode === 'move' || S.drag.mode === 'click' || S.drag.mode === 'group' || S.drag.mode === 'annmove')){
    const sx = ev.clientX, sy = ev.clientY, drag0 = S.drag;
    S.holdTimer = setTimeout(() => {
      S.holdTimer = null;
      const d = S.drag; if (!d || d.moved || d !== drag0 || S.pinch) return;
      d.held = true; longPressAt(d, sx, sy);
    }, 550);
  }
}
function resizeObj(what, id){
  if (what === 'ann'){ const e = eff(placeOf(id)); return {w:num(e.annotation.w, 220), h:num(e.annotation.h, 120)}; }
  if (what === 'note'){ const o = view().notes.find(n => n.id === id); return {w:num(o.w,200), h:num(o.h,80)}; }
  if (what === 'tb'){ const o = findTextBox(id).o; return {w:num(o.w,220), h:num(o.h,100)}; }
  const g = view().groups.find(x => x.id === id), b = groupBox(g); return {w:b.w, h:b.h};
}
function startMut(){ if (!S.drag.started){ S.drag.started = true; pushUndo(); } }
function onMove(ev){
  if (S.ptrs.has(ev.pointerId)) S.ptrs.set(ev.pointerId, {x:ev.clientX, y:ev.clientY});
  if (S.pinch){ ev.preventDefault(); movePinch(); return; }
  const d = S.drag; if (!d || ev.pointerId !== d.pid) return;
  const dx = ev.clientX - d.sx, dy = ev.clientY - d.sy; if (!d.moved && Math.hypot(dx, dy) < (d.slop || 3)) return; d.moved = true; clearHold();
  const z = cam().z, wdx = dx / z, wdy = dy / z;
  if (d.mode === 'pan'){ const c = cam(); c.x = d.cx + dx; c.y = d.cy + dy; applyCam(); $('#canvas').classList.add('hand'); return; }
  if (d.mode === 'node'){ startMut(); const p = placeOf(d.id); p.x = Math.round(d.ox + wdx); p.y = Math.round(d.oy + wdy); S.sel = {k:'node', id:d.id}; renderCanvas(); return; }
  if (d.mode === 'annmove'){ startMut(); const an = objTarget(d.id, 'annotation'); an.dx = Math.round(d.odx + wdx); an.dy = Math.round(d.ody + wdy); S.sel = {k:'node', id:d.id}; renderCanvas(); return; }
  if (d.mode === 'move'){ startMut(); d.obj.x = Math.round(d.ox + wdx); d.obj.y = Math.round(d.oy + wdy); S.sel = d.sel; renderCanvas(); return; }
  if (d.mode === 'group'){
    startMut(); const g = view().groups.find(x => x.id === d.id);
    g.x = Math.round(d.b.x + wdx); g.y = Math.round(d.b.y + wdy); if (d.b.auto){ g.w = Math.round(d.b.w); g.h = Math.round(d.b.h); }
    d.members.forEach(m => { m.p.x = Math.round(m.ox + wdx); m.p.y = Math.round(m.oy + wdy); });
    S.sel = {k:'group', id:d.id}; renderCanvas(); return;
  }
  if (d.mode === 'resize'){
    startMut(); const nw = Math.max(80, Math.round(d.ow + wdx)), nh = Math.max(40, Math.round(d.oh + wdy));
    if (d.what === 'ann'){ const an = objTarget(d.id, 'annotation'); an.w = nw; an.h = nh; }
    else if (d.what === 'note'){ const o = view().notes.find(n => n.id === d.id); o.w = nw; o.h = nh; }
    else if (d.what === 'tb'){ const o = findTextBox(d.id).o; o.w = nw; o.h = nh; }
    else { const g = view().groups.find(x => x.id === d.id); const b = groupBox(g); if (b.auto){ g.x = Math.round(b.x); g.y = Math.round(b.y); } g.w = nw; g.h = nh; }
    renderCanvas(); return;
  }
  if (d.mode === 'connect'){
    const A = eff(placeOf(d.from)), w = toWorld(ev.clientX, ev.clientY), sp = sidePoint(A, SIDE_CODE[d.fromSide] || 'R', 0);
    const te = $('#tmpEdge'); if (te) te.setAttribute('d', `M${sp.x},${sp.y} L${w.x},${w.y}`);
    const el = document.elementFromPoint(ev.clientX, ev.clientY), pt = el && el.closest('.port'), nd = el && el.closest('.node');
    document.querySelectorAll('#world .port.on,#world .node.drop').forEach(x => x.classList.remove('on', 'drop'));
    if (pt) pt.classList.add('on'); if (nd && nd.dataset.id !== d.from) nd.classList.add('drop');
  }
}
function onUp(ev){
  S.ptrs.delete(ev.pointerId);
  if (S.pinch){
    ev.preventDefault();
    if (S.ptrs.size < 2) S.pinch = null;
    try { $('#canvas').releasePointerCapture(ev.pointerId); } catch (e) {}
    return;
  }
  clearHold();
  const d = S.drag; if (!d || ev.pointerId !== d.pid) return; S.drag = null; $('#canvas').classList.remove('hand');
  try { $('#canvas').releasePointerCapture(ev.pointerId); } catch (e) {}
  if (d.held) return;
  if (d.mode === 'connect'){
    const te = $('#tmpEdge'); if (te) te.setAttribute('d', ''); $('#world').classList.remove('connecting');
    document.querySelectorAll('#world .port.on,#world .node.drop').forEach(x => x.classList.remove('on', 'drop'));
    const el = document.elementFromPoint(ev.clientX, ev.clientY), nd = el && el.closest('.node'), tp = el && el.closest('.port');
    if (nd && d.moved) addEdge(d.from, nd.dataset.id, d.fromSide, tp && tp.dataset.port === nd.dataset.id ? tp.dataset.side : null); else if (!d.moved){ S.sel = {k:'node', id:d.from}; renderAll(); }
    return;
  }
  if (S.ov){ onOverviewUp(d); return; }
  if (!d.moved){
    if (d.mode === 'node'){
      if (d.shift){ if (S.multi.has(d.id)) S.multi.delete(d.id); else S.multi.add(d.id); if (S.sel && S.sel.k === 'node') S.multi.add(S.sel.id); }
      else S.multi.clear();
      S.sel = {k:'node', id:d.id};
      const ntype = eff(placeOf(d.id)) && eff(placeOf(d.id)).type;
      const hit = eventHit(ev);
      const onDesc = !!(hit && hit.closest && hit.closest('.ndesc'));
      if (ntype === 'subflow'){
        if (isDoubleTap('node:' + d.id, ev, 450)) return openSubflow(d.id);
      } else {
        const prevDesc = S.lastClick && S.lastClick.id === 'node:' + d.id && S.lastClick.desc;
        if (isDoubleTap('node:' + d.id, ev, 300)){
          S.sel = {k:'node', id:d.id}; S.multi.clear();
          renderAll();
          if (onDesc || prevDesc) startDescEdit(d.id);
          else startTitleEdit(d.id);
          return;
        }
        if (S.lastClick && S.lastClick.id === 'node:' + d.id) S.lastClick.desc = onDesc;
      }
    }
    else if (d.mode === 'annmove'){
      S.sel = {k:'node', id:d.id};
      if (d.pill) return mutate(`${d.id} 주석 펼침`, () => { delete objTarget(d.id, 'annotation').minimized; });
      if (isDoubleTap('ann:' + d.id, ev, 300)){ renderAll(); startAnnEdit(d.id); return; }
    }
    else if (d.mode === 'move' || d.mode === 'click'){
      S.sel = d.sel;
      if (d.sel && (d.sel.k === 'tb' || d.sel.k === 'note') && isDoubleTap(d.sel.k + ':' + d.sel.id, ev, 300)){ renderAll(); startBodyEdit(d.sel.k, d.sel.id); return; }
      if (d.sel && d.sel.k === 'edge' && isDoubleTap('edge:' + d.sel.id, ev, 300)){ renderAll(); startEdgeLabelEdit(d.sel.id); return; }
      if (d.sel && d.sel.k === 'node' && isDoubleTap('ann:' + d.sel.id, ev, 300)){ renderAll(); startAnnEdit(d.sel.id); return; }
    }
    else if (d.mode === 'group'){
      S.sel = {k:'group', id:d.id};
      if (isDoubleTap('group:' + d.id, ev, 300)){ renderAll(); startGroupTitleEdit(d.id); return; }
    }
    else if (d.mode === 'pan' && d.bg){ S.sel = null; S.multi.clear(); }
    else if (d.mode === 'resize') S.sel = d.what === 'ann' ? {k:'node', id:d.id} : {k:d.what, id:d.id};
    return renderAll();
  }
  if (d.mode === 'node' && d.started && S.autoGroup){
    const n = eff(placeOf(d.id)), cx = n.x + n._w / 2, cy = n.y + n._h / 2;
    for (const g of view().groups || []){
      if (typeof g.x !== 'number') continue; const inside = cx >= g.x && cx <= g.x + num(g.w,300) && cy >= g.y && cy <= g.y + num(g.h,200);
      const has = (g.memberIds || []).includes(d.id);
      if (inside && !has){ g.memberIds = (g.memberIds || []).concat(d.id); log(`${d.id}를 묶음 ${g.id}에 넣었다`); toast(`${d.id} → 묶음 '${g.title || g.id}'에 넣었다 · 끄려면 아래 '묶음 자동 편입'`); }
      if (!inside && has){ g.memberIds = g.memberIds.filter(m => m !== d.id); log(`${d.id}를 묶음 ${g.id}에서 뺐다`); toast(`${d.id} ← 묶음 '${g.title || g.id}'에서 뺐다`); }
    }
  }
  if (d.started){
    const lbl = {node:`${d.id} 옮김`, move:`${d.sel && d.sel.id} 옮김`, group:`묶음 ${d.id}와 칸 옮김`, resize:`${d.id} 크기 바꿈`, annmove:`${d.id} 주석 옮김`}[d.mode];
    changed(lbl);
  }
}
function onWheel(ev){ ev.preventDefault(); zoomAt(Math.exp(-ev.deltaY * 0.0015), ev.clientX, ev.clientY); }

/* 칸 상자 끌어 놓기 */
function palDown(ev){
  if (S.ov) return;
  const b = ev.target.closest('.p[data-type]'); if (!b) return; ev.preventDefault();
  const type = b.dataset.type, g = $('#ghost'); let moved = false; const sx = ev.clientX, sy = ev.clientY;
  const slop = isTouchPtr(ev) ? 10 : 4;
  try { b.setPointerCapture(ev.pointerId); } catch (e) {}
  const mv = e => { if (e.pointerId !== ev.pointerId) return; if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) < slop) return; moved = true; g.hidden = false; g.textContent = typeInfo(type).label; g.style.left = (e.clientX + 8) + 'px'; g.style.top = (e.clientY + 8) + 'px'; };
  const up = e => {
    if (e.pointerId !== ev.pointerId) return;
    b.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up, true); window.removeEventListener('pointercancel', up, true); g.hidden = true;
    if (!moved){ addNode(type, viewCenter()); return; }
    const r = $('#canvas').getBoundingClientRect();
    if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) addNode(type, toWorld(e.clientX, e.clientY));
    else log('캔버스 밖에 놓아 추가하지 않았다');
  };
  b.addEventListener('pointermove', mv); window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', up, true);
}

/* ---------- 파일 ---------- */
function loadDoc(raw, source){
  const {doc, warns} = normalize(raw);
  S.doc = doc; S.rev++; S.fileLabel = null; S.handle = null; S.filePath = null; S.dirty = false; S.savedAt = ''; S.undo = []; S.redo = []; S.sel = null; S.cams = {}; S.multi.clear(); S.back = []; S.sim = null; S.ov = false; S.focus = null;
  const dv = (doc.meta || {}).defaultView; S.viewId = doc.views.some(v => v.id === dv) ? dv : (doc.views[0] || {}).id;
  if (!S.viewId){ doc.views.push({id:'flow', type:'흐름도', title:'흐름도', nodes:[], edges:[]}); S.viewId = 'flow'; }
  renderAll(); log(`${source} 불러옴 · 칸 ${(doc.nodes || []).length} · 보기 ${doc.views.length}`);
  warns.forEach(w => log(w, true));
  const iw = integrity(); if (iw.length) log(`규칙 경고 ${iw.length}건 (저장은 된다)`, true);
  updateTitle();
}
function newDoc(){
  pushUndo();
  S.doc = {format:'wftree', version:1, meta:{project:'새 워크플로우', version:'v1', date:new Date().toISOString().slice(0, 10), defaultView:'flow', docKind:'run'}, nodes:[], views:[{id:'flow', type:'흐름도', title:'흐름도', nodes:[], edges:[]}], issues:[]};
  S.viewId = 'flow'; S.ov = false; S.sel = null; S.focus = null; S.cams = {}; S.fileLabel = null; S.handle = null; S.filePath = null; S.savedAt = ''; changed('새 문서 (실행취소로 되돌릴 수 있다)');
}

/* ---------- 3단계: 보조 계산 ---------- */
const st = n => ((n && n.props) || {}).status;
const hit = (a, b, m) => a.x < b.x + b.w + m && a.x + a.w + m > b.x && a.y < b.y + b.h + m && a.y + a.h + m > b.y;
function leadLine(n, a){
  if (a.moved || a.min){   // 끌어 옮겼거나 최소화한 주석: 칸 가장자리에서 주석 가장자리로 잇는다
    const cl = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), acx = a.x + a.w / 2, acy = a.y + a.h / 2;
    let sx = cl(acx, n.x, n.x + n._w), sy = cl(acy, n.y, n.y + n._h);
    if (acx > n.x && acx < n.x + n._w && acy > n.y && acy < n.y + n._h){ sx = n.x + n._w / 2; sy = n.y + n._h / 2; }
    return [sx, sy, cl(sx, a.x, a.x + a.w), cl(sy, a.y, a.y + a.h)];
  }
  if (a.side === 'left') return [n.x, n.y + Math.min(n._h / 2, 20), a.x + a.w, a.y + 14];
  if (a.side === 'bottom') return [n.x + 24, n.y + n._h, a.x + 24, a.y];
  return [n.x + n._w, n.y + Math.min(n._h / 2, 20), a.x, a.y + 14];
}
function occupiedRects(v){
  const r = [];
  for (const p of v.nodes || []){ const n = eff(p); r.push({x:n.x, y:n.y, w:n._w, h:n._h}); const a = annBox(n); if (a) r.push(a); }
  for (const n of v.notes || []) r.push({x:num(n.x,0), y:num(n.y,0), w:num(n.w,200), h:num(n.h,80)});
  for (const t of textBoxesOf(v)) r.push({x:num(t.o.x,0), y:num(t.o.y,0), w:num(t.o.w,220), h:num(t.o.h,100)});
  return r;
}
/* 놓으려는 자리 근처에서 다른 칸·주석·메모와 겹치지 않는 빈자리를 찾는다. */
function freeSpot(w, h, at, extra){
  const occ = occupiedRects(view()).concat(extra || []), m = 16, x0 = Math.round(at.x - w / 2), y0 = Math.round(at.y - h / 2), step = 24;
  const ok = (x, y) => !occ.some(o => hit({x, y, w, h}, o, m));
  if (ok(x0, y0)) return {x:x0, y:y0};
  for (let r = 1; r < 120; r++){
    let best = null, bd = Infinity;
    for (let i = -r; i <= r; i++) for (const [a, b] of [[i, -r], [i, r], [-r, i], [r, i]]){
      const x = x0 + a * step, y = y0 + b * step; const dd = a * a + b * b;
      if (dd < bd && ok(x, y)){ best = {x, y}; bd = dd; }
    }
    if (best) return best;
  }
  return {x:x0, y:y0};
}
function toast(msg, warn){
  const t = $('#toast'); t.textContent = msg; t.className = 'toast' + (warn ? ' warn' : ''); t.hidden = false;
  clearTimeout(S.toastTimer); S.toastTimer = setTimeout(() => { t.hidden = true; }, 3200);
}
function viewProgress(v){ const ns = (v.nodes || []).map(p => canonOf(p.id) ? eff(p) : p); const denom = ns.filter(n => st(n) !== '다음').length, done = ns.filter(n => st(n) === '완료').length; return {done, denom}; }
function groupProgress(g){ const ns = (g.memberIds || []).map(id => placeOf(id)).filter(Boolean).map(eff); return {done:ns.filter(n => st(n) === '완료').length, denom:ns.filter(n => st(n) !== '다음').length}; }
const SEV_RANK = {'높음':3, '중간':2, '낮음':1, '해결':0};
function issuesByNode(){
  const out = {};
  for (const i of S.doc.issues || []){
    if (i.severity === '해결' || /해결|닫힘/.test(i.status || '')) continue;
    for (const id of i.nodeIds || []){ const o = out[id] = out[id] || {n:0, sev:'낮음', titles:[]}; o.n++; o.titles.push(i.title || i.id); if ((SEV_RANK[i.severity] || 0) > (SEV_RANK[o.sev] || 0)) o.sev = i.severity; }
  }
  return out;
}

/* ---------- 필터 ---------- */
function filterActive(){ const f = S.flt; return !!(f.status || f.type || f.owner); }
function nodeMatch(n){ const f = S.flt, p = n.props || {}; return (!f.status || (p.status || '(없음)') === f.status) && (!f.type || n.type === f.type) && (!f.owner || (p.owner || '(없음)') === f.owner); }
function nodeVisible(n){ const s = st(n); if (S.flt.done === 'hide' && s === '완료') return false; if (S.flt.done === 'left' && (s === '완료' || s === '다음')) return false; return true; }
function renderFilters(){
  const ns = (view().nodes || []).map(eff), f = S.flt;
  const uniq = a => Array.from(new Set(a)).sort();
  const opt = (label, vals, cur, lab) => `<option value="">${label}</option>` + vals.map(x => `<option value="${esc(x)}"${x === cur ? ' selected' : ''}>${esc(lab ? lab(x) : x)}</option>`).join('');
  $('#fltStatus').innerHTML = opt('상태: 모두', uniq(STATUSES.concat(ns.map(n => (n.props || {}).status || '(없음)'))), f.status);
  $('#fltType').innerHTML = opt('종류: 모두', uniq(ns.map(n => n.type || '')), f.type, x => typeInfo(x).label);
  $('#fltOwner').innerHTML = opt('담당: 모두', uniq(ns.map(n => (n.props || {}).owner || '(없음)')), f.owner);
  $('#fltDone').value = f.done;
  $('#filters').classList.toggle('on', filterActive() || f.done !== 'all');
}

/* ---------- 선 가운데 칸 끼우기 ---------- */
function insertOnEdge(eid, kind){
  kind = kind || 'human'; const ti_ = typeInfo(kind);
  const v = view(), e = (v.edges || []).find(x => x.id === eid); if (!e) return;
  const A = eff(placeOf(e.from)), B = eff(placeOf(e.to)), mid = {x:(A.x + A._w / 2 + B.x + B._w / 2) / 2, y:(A.y + A._h / 2 + B.y + B._h / 2) / 2};
  const id = nextId(PREFIX[kind] || (kind.startsWith('custom-') ? 'X' : 'N'), allIds()), sp = freeSpot(DEF_W, DEF_H, mid);
  mutate(`선 ${eid} 가운데에 ${ti_.label} 칸 ${id} 끼움`, () => {
    S.doc.nodes.push(ti_.mode === '구조' ? {id, type:kind, title:'새 ' + ti_.label} : {id, type:kind, title:'새 ' + ti_.label, props:{status:'대기'}});
    v.nodes.push({id, x:sp.x, y:sp.y});
    const old = e.to, oldSide = e.toSide; e.to = id; delete e.toSide;
    const nid = nextId('e', viewLocalIds(v)); const ne = {id:nid, from:id, to:old, kind:e.kind || '정상'}; if (e.style) ne.style = e.style; if (oldSide) ne.toSide = oldSide; v.edges.push(ne);
    S.sel = {k:'node', id};
  });
}

/* ---------- 정렬·자동 배치 ---------- */
function alignSel(axis){
  const ids = Array.from(S.multi); if (S.sel && S.sel.k === 'node' && !ids.includes(S.sel.id)) ids.unshift(S.sel.id);
  if (ids.length < 2) return toast('Shift+클릭으로 칸을 두 개 이상 고른다', true);
  const first = placeOf(ids[0]);
  mutate(`${ids.length}칸 ${axis === 'y' ? '가로' : '세로'} 맞춤`, () => ids.forEach(id => { const p = placeOf(id); if (p) p[axis] = first[axis]; }));
}
function snapGrid(){ mutate('격자 맞춤(20px)', () => (view().nodes || []).forEach(p => { p.x = Math.round(p.x / 20) * 20; p.y = Math.round(p.y / 20) * 20; })); }
function autoLayout(dir){
  const v = view(), ps = (v.nodes || []).filter(p => p.id); if (!ps.length) return;
  const E = {}; ps.forEach(p => E[p.id] = eff(p));
  const es = (v.edges || []).filter(e => E[e.from] && E[e.to] && e.from !== e.to && e.kind !== '되돌림');
  const outs = {}, ins = {}; ps.forEach(p => { outs[p.id] = []; ins[p.id] = []; });
  // 되돌아가는 선(순환)을 DFS로 찾아 뺀다
  const state = {}, back = new Set();
  const dfs = u => { state[u] = 1; for (const e of es.filter(x => x.from === u)){ if (state[e.to] === 1) back.add(e.id); else if (!state[e.to]) dfs(e.to); } state[u] = 2; };
  ps.forEach(p => { if (!state[p.id]) dfs(p.id); });
  const dag = es.filter(e => !back.has(e.id)); dag.forEach(e => { outs[e.from].push(e.to); ins[e.to].push(e.from); });
  const rank = {}; const order = [];
  const indeg = {}; ps.forEach(p => indeg[p.id] = ins[p.id].length);
  const q = ps.filter(p => !indeg[p.id]).map(p => p.id); q.forEach(id => rank[id] = 0);
  while (q.length){ const u = q.shift(); order.push(u); for (const w of outs[u]){ rank[w] = Math.max(rank[w] || 0, rank[u] + 1); if (--indeg[w] === 0) q.push(w); } }
  ps.forEach(p => { if (rank[p.id] == null) rank[p.id] = 0; });
  const layers = []; ps.forEach(p => (layers[rank[p.id]] = layers[rank[p.id]] || []).push(p.id));
  const pos = {};
  for (let r = 0; r < layers.length; r++){
    const L = layers[r] || []; layers[r] = L;
    if (r > 0) L.sort((a, b) => bary(a) - bary(b));
    L.forEach((id, i) => pos[id] = i);
  }
  function bary(id){ const pr = ins[id]; return pr.length ? pr.reduce((s, x) => s + (pos[x] || 0), 0) / pr.length : 999; }
  const foot = id => { const n = E[id], a = annBox(n, true); let l = 0, rr = 0, b = 0; if (a){ if (a.side === 'left') l = a.w + ANN_GAP; else if (a.side === 'right') rr = a.w + ANN_GAP; else b = a.h + ANN_GAP; } return {l, r:rr, b, w:n._w, h:n._h}; };
  const b0 = contentBox() || {x:0, y:0}; const ox = Math.round(b0.x), oy = Math.round(b0.y + 20);
  mutate(`자동 배치 (${dir === 'right' ? '왼→오' : '위→아래'})`, () => {
    let main = dir === 'right' ? ox : oy;
    layers.forEach(L => {
      if (!L.length) return;
      const fs = L.map(foot); let cross = dir === 'right' ? oy : ox;
      const thick = dir === 'right' ? Math.max(...fs.map(f => f.l + f.w + f.r)) : Math.max(...fs.map(f => f.h + f.b));
      L.forEach((id, i) => {
        const f = fs[i], p = placeOf(id);
        if (dir === 'right'){ p.x = main + f.l; p.y = cross; cross += f.h + f.b + 48; }
        else { p.x = cross + f.l; p.y = main; cross += f.l + f.w + f.r + 48; }
      });
      main += thick + (dir === 'right' ? 90 : 70);
    });
    if (dir !== 'right') { /* 위→아래: main은 y축 */ }
    for (const g of v.groups || []){
      if (typeof g.x !== 'number') continue;
      const ms = (g.memberIds || []).map(id => placeOf(id)).filter(Boolean).map(eff); if (!ms.length) continue;
      const x0 = Math.min(...ms.map(n => n.x)) - 24, y0 = Math.min(...ms.map(n => n.y)) - 34, x1 = Math.max(...ms.map(n => n.x + n._w)) + 24, y1 = Math.max(...ms.map(n => n.y + n._h)) + 24;
      g.x = x0; g.y = y0; g.w = x1 - x0; g.h = y1 - y0;
    }
    const nb = (() => { let x1 = -Infinity, y0 = Infinity; ps.forEach(p => { const n = eff(p), a = annBox(n); x1 = Math.max(x1, n.x + n._w, a ? a.x + a.w : -Infinity); y0 = Math.min(y0, n.y); }); return {x1, y0}; })();
    let ny = nb.y0;
    for (const n of v.notes || []){ n.x = Math.round(nb.x1 + 60); n.y = Math.round(ny); ny += num(n.h, 80) + 24; }
    for (const t of textBoxesOf(v)){ t.o.x = Math.round(nb.x1 + 60); t.o.y = Math.round(ny); ny += num(t.o.h, 100) + 24; }
  });
  // 위→아래일 때 main 축 보정
  if (dir !== 'right'){ /* 위 코드에서 p.y = main 으로 이미 처리 */ }
  fit();
}

/* ---------- 미니맵 ---------- */
function renderMini(){
  const svg = $('#miniSvg'); if (!svg || !S.doc){ renderMiniLeg(); return; }
  if (S.ov){ svg.innerHTML = ''; renderMiniLeg(); return; }
  const v = view(), b = contentBox(), r = $('#canvas').getBoundingClientRect(), c = cam();
  const vp = {x:-c.x / c.z, y:-c.y / c.z, w:r.width / c.z, h:r.height / c.z};
  const W = svg.clientWidth || 228, H = svg.clientHeight || 130;
  let bx = b ? Math.min(b.x, vp.x) : vp.x, by = b ? Math.min(b.y, vp.y) : vp.y, bx1 = b ? Math.max(b.x + b.w, vp.x + vp.w) : vp.x + vp.w, by1 = b ? Math.max(b.y + b.h, vp.y + vp.h) : vp.y + vp.h;
  const pad = 20; bx -= pad; by -= pad; bx1 += pad; by1 += pad;
  const sc = Math.min(W / (bx1 - bx), H / (by1 - by)); S.miniT = {bx, by, sc};
  const T = (x, y) => [(x - bx) * sc, (y - by) * sc];
  const parts = [];
  for (const g of v.groups || []){ const gb = groupBox(g); if (!gb) continue; const [x, y] = T(gb.x, gb.y); parts.push(`<rect x="${x}" y="${y}" width="${gb.w * sc}" height="${gb.h * sc}" fill="none" stroke="var(--line2)" stroke-dasharray="2 2"/>`); }
  for (const p of v.nodes || []){
    const n = eff(p), [x, y] = T(n.x, n.y), paint = nodePaint(n);
    const sw = paint.key === 'blocked' && paint.mode === 'status' ? ' stroke="'+esc(paint.solid)+'" stroke-width="1.4"' : '';
    parts.push(`<rect class="mn" data-id="${esc(p.id)}" data-st="${esc(paint.key)}" data-cm="${esc(paint.mode)}" x="${x}" y="${y}" width="${Math.max(2, n._w * sc)}" height="${Math.max(2, n._h * sc)}" rx="1.5" fill="${esc(paint.solid)}"${sw}/>`);
  }
  const [vx, vy] = T(vp.x, vp.y); parts.push(`<rect id="miniView" x="${vx}" y="${vy}" width="${vp.w * sc}" height="${vp.h * sc}" fill="color-mix(in srgb,var(--accent) 12%,transparent)" stroke="var(--accent)" stroke-width="1.5"/>`);
  svg.innerHTML = parts.join('');
  renderMiniLeg();
}
function renderMiniLeg(){
  const el = $('#miniLeg'); if (!el) return;
  if (!S.doc || S.ov){ el.innerHTML = ''; return; }
  const c = viewStatusCounts(), mode = colorMode();
  const chips = STATUS_VIS.map(x => `<span class="ml" data-st="${esc(x.key)}"><i style="background:var(--st-${esc(x.key)})"></i>${esc(x.label)} <b>${c[x.key]}</b></span>`).join('');
  el.innerHTML = (mode === 'kind' ? '<div class="mlnote">색 기준: 칸 종류</div>' : '') + `<div class="mlrow">${chips}</div>`;
}
function miniJump(ev){
  const t = S.miniT; if (!t) return; const rr = $('#miniSvg').getBoundingClientRect();
  const wx = (ev.clientX - rr.left) / t.sc + t.bx, wy = (ev.clientY - rr.top) / t.sc + t.by;
  const r = $('#canvas').getBoundingClientRect(), c = cam(); c.x = r.width / 2 - wx * c.z; c.y = r.height / 2 - wy * c.z; applyCam();
}

/* ---------- 모의 실행 ---------- */
function parseMinutes(t){ if (!t) return null; let m = /(\d+(?:\.\d+)?)\s*분/.exec(t); if (m) return +m[1]; m = /(\d+(?:\.\d+)?)\s*시간/.exec(t); if (m) return +m[1] * 60; return null; }
const FAIL_RE = /불합격|아니오|아니요|반려|실패|보완|미달|\bno\b|fail/i;
function isFailEdge(e){ return e.kind === '되돌림' || e.kind === '우회/백업' || FAIL_RE.test((e.label || '') + ' ' + (e.condition || '')); }
function simulate(){
  const v = view(), mode = $('#simGate').value, E = {}; (v.nodes || []).forEach(p => E[p.id] = eff(p));
  const edges = (v.edges || []).filter(e => E[e.from] && E[e.to]);
  let starts = Object.values(E).filter(n => n.type === 'trigger').map(n => n.id);
  if (!starts.length) starts = Object.keys(E).filter(id => !edges.some(e => e.to === id && e.from !== id));
  if (!starts.length) return toast('시작 칸(트리거)이 없다', true);
  const hits = new Set(), fails = new Set(), used = new Set(), runs = [];
  for (const s0 of starts){
    S.runSeq = (S.runSeq || 0) + 1;
    const run = {id:'RUN-' + String(S.runSeq).padStart(3, '0'), trigger:s0, triggerTitle:E[s0].title, steps:[], end:false, blocked:false, wait:false, failPath:false, mins:0, minsKnown:0};
    const queue = [s0], visits = {}; let guard = 0;
    while (queue.length && guard++ < 300){
      const id = queue.shift(), n = E[id]; visits[id] = (visits[id] || 0) + 1;
      if (visits[id] > 2){ run.steps.push({id, type:n.type, res:'반복 제한(2회)', cls:'wait'}); continue; }
      hits.add(id); const mm = parseMinutes((n.props || {}).time); if (mm != null){ run.mins += mm; run.minsKnown++; }
      const outs = edges.filter(e => e.from === id && e.to !== id), s = st(n), step = {id, type:n.type, time:(n.props || {}).time || ''};
      let next = [];
      if (s === '다음'){ step.res = '다음(예정) — 건너뜀'; step.cls = 'wait'; run.steps.push(step); continue; }
      if (s === '막힘'){ step.res = '막힘 — 여기서 멈춤'; step.cls = 'fail'; run.blocked = true; fails.add(id); run.steps.push(step); continue; }
      if (n.type === 'end'){ step.res = '끝'; step.cls = 'ok'; run.end = true; run.steps.push(step); continue; }
      if (n.type === 'gate' || n.type === 'review'){
        const g = (n.props || {}).gate || {};
        let r = mode === 'pass' ? '합격' : mode === 'fail' ? '불합격' : (g.result || (n.type === 'review' && s === '완료' ? '합격' : ''));
        if (!r || r === '검수 대기'){ step.res = '검수 대기 — 결과 없음'; step.cls = 'wait'; run.wait = true; run.steps.push(step); continue; }
        const pass = outs.filter(e => !isFailEdge(e) && e.kind !== '보고'), fail = outs.filter(isFailEdge);
        next = r === '합격' ? pass : fail;
        if (r !== '합격'){ run.failPath = true; fails.add(id); step.res = `불합격 → 실패 경로 ${next.map(e => e.to).join(', ') || '(없음)'}`; step.cls = 'fail'; if (g.onFail) step.res += ` · ${g.onFail}`; }
        else { step.res = `합격 → ${next.map(e => e.to).join(', ') || '(없음)'}`; step.cls = 'ok'; }
      } else if (n.type === 'condition'){
        const par = outs.filter(e => e.kind === '선택적 병렬'), main = outs.filter(e => e.kind !== '선택적 병렬' && e.kind !== '보고');
        const cond = (n.props || {}).condition || ''; let pick = main.find(e => e.label && cond && cond.includes(e.label)) || main[0];
        next = (pick ? [pick] : []).concat(par);
        step.res = `갈래 ${outs.length}개 중 ${pick ? `'${pick.label || pick.to}'` : '없음'}${par.length ? ` + 병렬 ${par.length}` : ''}`; step.cls = 'ok';
      } else {
        next = outs.filter(e => e.kind !== '되돌림');
        step.res = next.length ? `완료 → ${next.map(e => e.to).join(', ')}` : '다음 칸 없음'; step.cls = next.length ? 'ok' : 'wait';
      }
      run.steps.push(step);
      for (const e of next){ used.add(e.id); queue.push(e.to); }
    }
    run.result = run.end ? (run.failPath ? '끝 도달(실패 경로 거침)' : '끝 도달') : run.blocked ? '막힘에서 멈춤' : run.wait ? '검수 대기에서 멈춤' : '끝 칸 없이 멈춤';
    run.status = run.end && !run.blocked ? '완료' : '중단';
    run.dur = run.minsKnown ? `약 ${Math.round(run.mins)}분 (${run.steps.length}단계)` : `${run.steps.length}단계`;
    runs.push(run);
  }
  S.sim = {hits, fails, edges:used}; S.runs = runs.concat(S.runs || []).slice(0, 50);
  log(`모의 실행 ${runs.length}건: ${runs.map(r => r.id + ' ' + r.result).join(' / ')}`);
  renderCanvas(); showTab('run');
}

/* ---------- 아래 탭: 실행 로그·문제점·개정이력·규칙 경고 ---------- */
function showTab(t){ S.tab = t; $$('#btabs [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === t)); ['log', 'run', 'issues', 'rel', 'warn'].forEach(k => { $('#tab' + {log:'Log', run:'Run', issues:'Issues', rel:'Rel', warn:'Warn'}[k]).hidden = k !== t; }); $('.app').classList.remove('folded'); $('#btnFold').textContent = '접기'; renderTabs(); }
function renderTabs(){
  const iw = integrity(), iss = S.doc.issues || [], rel = S.doc.releaseNotes || [];
  const cnt = {run:(S.runs || []).length, issues:iss.length, rel:rel.length, warn:iw.length};
  $$('#btabs [data-tab]').forEach(b => { const k = b.dataset.tab; const base = {log:'작업 기록', run:'실행 로그', issues:'문제점', rel:'개정이력', warn:'규칙 경고'}[k]; b.innerHTML = esc(base) + (cnt[k] != null ? `<span class="cnt">${cnt[k]}</span>` : ''); });
  const t = S.tab || 'log';
  if (t === 'run'){
    const rows = (S.runs || []).map(r => `<tr class="run" data-run="${r.id}"><td><b>${r.id}</b></td><td>${esc(r.trigger)} · ${esc(r.triggerTitle || '')}</td><td>${esc(r.dur)}</td><td class="${r.status === '완료' ? 'res-ok' : 'res-fail'}">${esc(r.result)}</td><td>${esc(r.status)}</td></tr>`
      + r.steps.map((s, i) => `<tr class="sub"><td>${i + 1}. ${esc(s.id)}</td><td>${esc(typeInfo(s.type).label)}</td><td>${esc(s.time || '')}</td><td class="res-${s.cls}" colspan="2">${esc(s.res)}</td></tr>`).join('')).join('');
    $('#tabRun').innerHTML = rows ? `<table><thead><tr><th>실행ID</th><th>트리거</th><th>소요</th><th>결과</th><th>상태</th></tr></thead><tbody>${rows}</tbody></table>` : '<div class="note-line">아래 도구막대의 모의 실행을 누르면 여기에 기록된다. 네트워크 없이 문서 값만으로 돈다.</div>';
  } else if (t === 'issues'){
    const v = view(), nodeOpts = (v.nodes || []).map(p => `<option value="${esc(p.id)}"${S.sel && S.sel.k === 'node' && S.sel.id === p.id ? ' selected' : ''}>${esc(p.id)}</option>`).join('');
    const rows = iss.map((i, k) => `<tr><td><b>${esc(i.id)}</b></td><td><span class="sev sev-${esc(i.severity)}">${esc(i.severity || '')}</span></td><td>${esc(i.title || '')}${i.fix ? `<div class="note-line">고칠 것: ${esc(i.fix)}</div>` : ''}</td><td>${(i.nodeIds || []).map(n => `<button class="linkbtn" type="button" data-go="${esc(n)}">${esc(n)}</button>`).join(' ')}</td><td><select data-iss-status="${k}"><option${!i.status ? ' selected' : ''} value="">(없음)</option>${['열림', '진행', '해결'].map(s => `<option${i.status === s ? ' selected' : ''}>${s}</option>`).join('')}</select></td><td><button class="linkbtn" type="button" data-iss-del="${k}">지우기</button></td></tr>`).join('');
    $('#tabIssues').innerHTML = `<div class="row-form"><input id="issTitle" class="grow" placeholder="문제점 제목"><select id="issSev">${['높음', '중간', '낮음'].map(s => `<option${s === '중간' ? ' selected' : ''}>${s}</option>`).join('')}</select><select id="issNode"><option value="">(칸 없음)</option>${nodeOpts}</select><button class="tbtn" id="issAdd" type="button">문제점 추가</button></div>`
      + `<table><thead><tr><th>ID</th><th>심각도</th><th>제목</th><th>칸</th><th>상태</th><th></th></tr></thead><tbody>${rows || '<tr><td colspan="6">문제점이 없다</td></tr>'}</tbody></table>`;
  } else if (t === 'rel'){
    const rows = rel.map((r, k) => `<tr><td>${esc(r.date || '')}</td><td><b>${esc(r.version || '')}</b></td><td>${esc(r.requester || '')}</td><td>${esc(r.note || '')}</td><td><button class="linkbtn" type="button" data-rel-del="${k}">지우기</button></td></tr>`).join('');
    $('#tabRel').innerHTML = `<div class="row-form"><input id="relVer" placeholder="판 (예: v1.2)" style="width:90px"><input id="relDate" value="${new Date().toISOString().slice(0, 10)}" style="width:96px"><input id="relNote" class="grow" placeholder="이번 판에서 바뀐 것 한 줄"><button class="tbtn" id="relAdd" type="button">이력 추가</button></div>`
      + `<table><thead><tr><th>날짜</th><th>판</th><th>요청</th><th>내용</th><th></th></tr></thead><tbody>${rows || '<tr><td colspan="5">이력이 없다</td></tr>'}</tbody></table>`;
  } else if (t === 'warn'){
    $('#tabWarn').innerHTML = iw.length ? `<div class="note-line">경고 ${iw.length}건 · 저장과 내보내기를 막지 않는다 (보안 검사만 따로 막는다)</div><ul>${iw.map(w => `<li>${esc(w)}</li>`).join('')}</ul>` : '<div class="note-line">규칙 경고 없음</div>';
  }
}
function focusNode(id){
  S.ov = false;
  if (!placeOf(id)){ const v = viewsWith(id)[0]; if (!v) return toast(`칸 ${id}가 어느 보기에도 없다`, true); S.viewId = v.id; }
  S.sel = {k:'node', id}; renderAll();
  const n = eff(placeOf(id)), r = $('#canvas').getBoundingClientRect(), c = cam(); c.fresh = false; c.x = r.width / 2 - (n.x + n._w / 2) * c.z; c.y = r.height / 2 - (n.y + n._h / 2) * c.z; applyCam();
}
function openSubflow(id){
  const n = eff(placeOf(id)), to = (n.props || {}).subflow;
  if (!to || !S.doc.views.some(v => v.id === to)) return toast('연결된 보기가 없다. 패널에서 고른다', true);
  S.back.push({viewId:S.viewId, sel:id}); S.ov = false; S.viewId = to; S.sel = null; renderAll(); toast(`하위 흐름 '${view().title || to}'을 열었다 · 왼쪽 위 '돌아가기'`);
}
function goBack(){ const b = S.back.pop(); if (!b) return; S.focus = null; if (b.ov){ S.ov = true; S.sel = null; renderAll(); return; } S.ov = false; S.viewId = b.viewId; S.sel = {k:'node', id:b.sel}; renderAll(); }

/* ---------- 4단계: 보안 사전검사 ---------- */
const SEC = [
  ['개인 키', /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g],
  ['API 키', /\b(?:sk-(?:ant-|proj-)?[A-Za-z0-9_-]{16,}|xai-[A-Za-z0-9]{16,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{20,}|glpat-[A-Za-z0-9_-]{16,}|xox[abprs]-[A-Za-z0-9-]{10,})/g],
  ['토큰', /(?:\bBearer\s+[A-Za-z0-9._~+\/-]{16,}|\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,})/g],
  ['비밀값', /\b(?:api[_-]?key|secret|token|password|passwd|pwd|access[_-]?key|client[_-]?secret|webhook)\s*[:=]\s*["']?[^\s"',;]{6,}/gi],
  ['비밀값', /(?:비밀번호|비밀값|암호|토큰|키값|인증키|API ?키)\s*[:=：]\s*\S{4,}/g],
  ['알림 토픽명', /(?:\bntfy\.sh\/[A-Za-z0-9_-]+|\b(?:ntfy[_-]?)?topic\s*[:=]\s*["']?[A-Za-z0-9_.-]{3,}|(?:알림\s*)?토픽(?:\s*이름|명)?\s*[:=：]\s*\S{3,})/gi],
  ['저장소 ID', /(?:\bstore-[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\b|\/cursor\/stores\/[^\s"']+|\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b|\b(?:s3|gs|az):\/\/[^\s"']+|저장소\s*ID\s*[:=：]\s*\S{3,})/gi],
  ['청크명', /(?:\bchunk[-_][A-Za-z0-9_.-]{3,}|\b[A-Za-z0-9_-]+\.chunk(?:\.[a-z]+)?\b|청크(?:\s*이름|명)?\s*[:=：]\s*\S{2,})/gi]
];
function scanText(s){ const out = []; for (const [kind, re] of SEC){ re.lastIndex = 0; let m; while ((m = re.exec(s))){ out.push({kind, match:m[0]}); if (!m[0].length) re.lastIndex++; } } return out; }
function whereOf(path, doc){
  const m = /^nodes\[(\d+)\](.*)$/.exec(path); if (m) return `칸 ${(doc.nodes[+m[1]] || {}).id}${m[2]}`;
  const v = /^views\[(\d+)\]\.(nodes|edges|groups|notes|textBoxes)\[(\d+)\](.*)$/.exec(path); if (v){ const vw = doc.views[+v[1]]; return `보기 ${vw.id} · ${{nodes:'칸', edges:'선', groups:'묶음', notes:'메모', textBoxes:'글상자'}[v[2]]} ${((vw[v[2]] || [])[+v[3]] || {}).id}${v[4]}`; }
  const i = /^issues\[(\d+)\](.*)$/.exec(path); if (i) return `문제점 ${(doc.issues[+i[1]] || {}).id}${i[2]}`;
  const t = /^textBoxes\[(\d+)\](.*)$/.exec(path); if (t) return `글상자 ${(doc.textBoxes[+t[1]] || {}).id}${t[2]}`;
  return path;
}
function scanDoc(doc){
  const found = [];
  const walk = (o, p) => {
    if (typeof o === 'string'){ for (const h of scanText(o)) found.push({path:p, where:whereOf(p, doc), kind:h.kind, match:h.match}); }
    else if (Array.isArray(o)) o.forEach((x, i) => walk(x, `${p}[${i}]`));
    else if (isObj(o)) for (const k in o) walk(o[k], p ? `${p}.${k}` : k);
  };
  walk(doc, ''); return found;
}
function maskDoc(doc){
  const m = s => { let r = s; for (const [, re] of SEC){ re.lastIndex = 0; r = r.replace(re, '[가림]'); } return r; };
  const walk = o => { if (Array.isArray(o)) return o.map(walk); if (isObj(o)){ const r = {}; for (const k in o) r[k] = walk(o[k]); return r; } return typeof o === 'string' ? m(o) : o; };
  return walk(doc);
}
const peek = s => s.length <= 6 ? s[0] + '…' : s.slice(0, 4) + '…(' + s.length + '자)';
function modal(title, body, buttons){
  $('#mTitle').textContent = title; $('#mBody').innerHTML = body;
  $('#mBtns').innerHTML = buttons.map((b, i) => `<button type="button" class="btn${b.primary ? ' primary' : ''}" data-mb="${i}" id="${b.id || ''}">${esc(b.label)}</button>`).join('');
  $('#modal').hidden = false;
  $('#mBtns').onclick = e => { const b = e.target.closest('[data-mb]'); if (!b) return; $('#modal').hidden = true; const fn = buttons[+b.dataset.mb].fn; if (fn) fn(); };
}
/* 내보내기 전에 문서 전체를 검사한다. 걸리면 위치를 보여 주고, 가린 사본으로만 내보낸다. */
function secureThen(what, fn){
  const f = scanDoc(S.doc); S.lastScan = f;
  if (!f.length){ log(`${what}: 보안 사전검사 통과(0건)`); return fn(null); }
  log(`${what}: 보안 사전검사 ${f.length}건 발견, 내보내기 멈춤`, true);
  const rows = f.slice(0, 60).map(x => `<tr><td>${esc(x.where)}</td><td>${esc(x.kind)}</td><td><code>${esc(peek(x.match))}</code></td></tr>`).join('');
  modal(`보안 사전검사: ${f.length}건`, `<p>내보낼 파일에 들어가면 안 되는 값으로 보이는 글이 있다. 그대로는 내보내지 않는다.</p><p>'가리고 내보내기'는 내보낼 사본에서만 그 부분을 <code>[가림]</code>으로 바꾼다. 편집 중인 문서는 그대로 둔다.</p><table><thead><tr><th>위치</th><th>종류</th><th>찾은 값(앞부분)</th></tr></thead><tbody>${rows}</tbody></table>`,
    [{label:'취소', id:'secCancel', fn:() => log(`${what} 취소`)}, {label:'가리고 내보내기', id:'secMask', primary:true, fn:() => { const md_ = maskDoc(S.doc); log(`${what}: ${f.length}건 가리고 내보냄`); fn(md_); }}]);
}
function download(name, blob){
  const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000); log(`내보냄: ${name}`);
}
function baseName(){ return String((S.doc.meta || {}).project || 'workflow').replace(/[\\/:*?"<>|]+/g, '_').trim(); }
function withDoc(doc, fn){ const keep = S.doc; if (doc) S.doc = doc; try { return fn(); } finally { S.doc = keep; } }

/* ---------- 내보내기: 장면 만들기 (PNG·SVG·HTML 공통) ---------- */
const FONT = "'Noto Sans KR','Malgun Gothic','Apple SD Gothic Neo',sans-serif";
let MCTX = null;
function measure(s, size, weight){ if (!MCTX) MCTX = $('#measure').getContext('2d'); MCTX.font = `${weight || 400} ${size}px "Noto Sans KR"`; return MCTX.measureText(s).width; }
function wrap(text, maxW, size, weight){
  const out = [];
  for (const para of String(text || '').split('\n')){
    if (!para.trim()){ out.push(''); continue; }
    const words = para.split(/(\s+)/); let line = '';
    for (const w of words){
      const cand = line + w;
      if (measure(cand, size, weight) <= maxW){ line = cand; continue; }
      if (line.trim()) { out.push(line.trimEnd()); line = w.trimStart(); } else line = '';
      while (measure(line, size, weight) > maxW){ let k = line.length; while (k > 1 && measure(line.slice(0, k), size, weight) > maxW) k--; out.push(line.slice(0, k)); line = line.slice(k); }
      if (!line && w.trim()) line = w;
    }
    out.push(line.trimEnd());
  }
  return out;
}
function mdLines(text){ return String(text || '').split('\n').map(l => { const m = /^\s*[-*]\s+(.*)$/.exec(l); const t = m ? '• ' + m[1] : l; const bold = /\*\*/.test(t); return {t:t.replace(/\*\*/g, ''), bold}; }); }
function cardLayout(n){
    const pr = n.props || {};
    const compact = n._h < 62, innerW = n._w - 22;
    const tl = wrap(n.title || '', innerW, 13, 700); const titleTop = compact ? 0 : 28;
    const chips = []; if (pr.owner) chips.push(pr.owner); if (pr.evidence) chips.push(pr.evidence); if (pr.time) chips.push(pr.time); if (Array.isArray(pr.inputs) && pr.inputs.length) chips.push('입력 ' + pr.inputs[0] + (pr.inputs.length > 1 ? ' +' + (pr.inputs.length - 1) : ''));
    // 칩은 넘치면 다음 줄로, 한 줄보다 길면 말줄임
    const chipRows = []; if (chips.length && !compact){ const maxW = n._w - 22; let row = [], used = 0;
      for (let c of chips){ let w = measure(c, 10, 500) + 10; if (w > maxW){ while (c.length > 1 && measure(c + '…', 10, 500) + 10 > maxW) c = c.slice(0, -1); c += '…'; w = measure(c, 10, 500) + 10; }
        if (row.length && used + w > maxW){ chipRows.push(row); row = []; used = 0; } row.push({c, w}); used += w + 4; }
      if (row.length) chipRows.push(row); }
    const need = (compact ? 12 : titleTop + 6) + tl.length * 17 + chipRows.length * 20 + (chipRows.length ? 2 : 0) + 6, h = Math.max(n._h, need);
    return {compact, tl, titleTop, chipRows, h};
}
function buildScene(v, opt){
  const idp = (opt && opt.idp) || '';
  const cs = getComputedStyle(document.documentElement), C = n => cs.getPropertyValue(n).trim();
  const items = [], E = {}; (v.nodes || []).forEach(p => E[p.id] = withView(v, () => eff(p)));
  let mk = ''; const add = o => { if (mk && o.mk == null) o.mk = mk; items.push(o); };
  const bb = {x0:Infinity, y0:Infinity, x1:-Infinity, y1:-Infinity}; const grow = (x, y, w, h) => { bb.x0 = Math.min(bb.x0, x); bb.y0 = Math.min(bb.y0, y); bb.x1 = Math.max(bb.x1, x + w); bb.y1 = Math.max(bb.y1, y + h); };
  for (const g of v.groups || []){
    mk = 'g:' + v.id + ':' + g.id;
    const b = withView(v, () => groupBox(g)); if (!b) continue; grow(b.x, b.y - 12, b.w, b.h + 12);
    const lane = g.kind === '레인', zone = g.kind === '구역';
    add({t:'rect', x:b.x, y:b.y, w:b.w, h:b.h, r:12, fill:lane ? C('--accentSoft') : 'none', op:lane ? 0.35 : 1, stroke:zone ? C('--accent') : C('--line2'), sw:1.5, dash:lane ? null : [6, 4]});
    const title = (GROUP_KINDS.includes(g.kind) ? '' : g.kind + ' · ') + (g.title || ''); const tw = measure(title, 11, 700) + 16;
    add({t:'rect', x:b.x + 12, y:b.y - 10, w:Math.min(tw, b.w - 24), h:20, r:6, fill:C('--canvas'), stroke:C('--line2'), sw:1});
    add({t:'text', x:b.x + 20, y:b.y + 4, s:11, wt:700, fill:C('--muted'), text:title});
  }
  // 글이 잘리지 않게 칸 높이를 먼저 늘리고, 늘린 높이로 선을 다시 잡는다
  for (const id in E){ const cl = cardLayout(E[id]); E[id] = Object.assign({}, E[id], {_h:cl.h, _cl:cl}); }
  const G = withView(v, () => layoutEdges(v, E)), L = withView(v, () => placeLabels(v, E, G));
  for (const p of v.nodes || []){ mk = 'n:' + v.id + ':' + p.id; const n = E[p.id], a = annBox(n); if (!a) continue; const l = leadLine(n, a); add({t:'path', d:`M${l[0]},${l[1]} L${l[2]},${l[3]}`, stroke:C('--line2'), sw:1.3, dash:[3, 3]}); }
  for (const e of v.edges || []){
    mk = 'e:' + v.id + ':' + e.id;
    const g = G[e.id]; if (!g) continue; const A = E[e.from], B = E[e.to];
    const done = st(A) === '완료' && st(B) === '완료' && (e.kind || '정상') === '정상', col = done ? C('--done-edge') : edgeCol(e.kind || '정상');
    add({t:'path', d:g.d, stroke:col, sw:done ? 2.4 : 1.7, dash:e.dashed ? [6, 4] : e.kind === '선택적 병렬' ? [2, 4] : null, eid:e.id, efrom:e.from, eto:e.to, eview:v.id});
    const len = Math.hypot(g.dx, g.dy) || 1, ux = g.dx / len, uy = g.dy / len, s = 8;
    add({t:'poly', pts:[[g.ex, g.ey], [g.ex - ux * s - uy * s * 0.55, g.ey - uy * s + ux * s * 0.55], [g.ex - ux * s + uy * s * 0.55, g.ey - uy * s - ux * s * 0.55]], fill:col, eid:e.id, efrom:e.from, eto:e.to, eview:v.id});
  }
  for (const p of v.nodes || []){ mk = 'n:' + v.id + ':' + p.id;
    const n = E[p.id], ti = typeInfo(n.type), pr = n.props || {}, stl = n.style || {}, s = statusOf(n);
    const paint = nodePaint(n);
    const fill = paint.fill, stroke = paint.stroke;
    const tc = stl.color || tagColor(ti), ink = stl.color ? '#ffffff' : tagInk(ti);
    const {compact, tl, titleTop, chipRows} = n._cl, h = n._h;
    grow(n.x, n.y, n._w, h);
    const sw = (paint.mode === 'status' && paint.key === 'blocked') ? 2.2 : 1.5;
    add({t:'rect', aid:`n-${v.id}-${p.id}`, x:n.x, y:n.y, w:n._w, h, r:10, fill, stroke, sw, dash:stl.dashed ? [5, 4] : null, op:1, st:paint.key, cm:paint.mode});
    add({t:'rect', x:n.x + 1.5, y:n.y + 1.5, w:6, h:h - 3, r:0, fill:paint.stripe});
    let ty;
    if (!compact){
      const lw = measure(ti.label, 10, 700) + 12; add({t:'rect', x:n.x + 12, y:n.y + 8, w:lw, h:18, r:4, fill:tc});
      add({t:'text', x:n.x + 18, y:n.y + 21, s:10, wt:700, fill:ink, text:ti.label});
      add({t:'text', x:n.x + n._w - 10, y:n.y + 21, s:10, wt:700, fill:C('--muted'), text:p.id, anchor:'end'});
      ty = n.y + titleTop + 16;
    } else ty = n.y + (h - tl.length * 17) / 2 + 13;
    tl.forEach((l, i) => add({t:'text', x:n.x + 12, y:ty + i * 17, s:13, wt:700, fill:C('--ink'), text:l}));
    chipRows.forEach((row, ri) => { let cx = n.x + 12; const cy = ty + tl.length * 17 - 4 + ri * 20;
      for (const {c, w} of row){ add({t:'rect', x:cx, y:cy, w, h:16, r:5, fill:C('--btn'), stroke:C('--line'), sw:1}); add({t:'text', x:cx + 5, y:cy + 12, s:10, wt:500, fill:C('--ink2'), text:c}); cx += w + 4; } });
    if (s){ const lab = {'완료':'완료','진행 중':'진행','막힘':'막힘','다음':'다음','잠정 채택':'잠정','대기':''}[s]; if (lab){ const w = measure(lab, 9, 700) + 10; add({t:'rect', x:n.x + n._w - w + 6, y:n.y - 9, w, h:17, r:8, fill:stroke}); add({t:'text', x:n.x + n._w - w + 11, y:n.y + 3, s:9, wt:700, fill:C('--accentInk'), text:lab}); } }
    { const pills = linkPills(p.id); let cx = n.x + 6; const cy = n.y + h + 3, maxR = n.x + Math.max(n._w, 330) - 6;
      pills.slice(0, 2).forEach(pl => {
        let t = pl.text; const room = maxR - cx; if (room < 40) return; let w = measure(t, 10, 500) + 12;
        if (w > room){ while (t.length > 3 && measure(t + '…', 10, 500) + 12 > room) t = t.slice(0, -1); t += '…'; w = measure(t, 10, 500) + 12; }
        const href = pl.kind === 'out' ? (pl.ok ? `#${idp}n-${pl.view}-${pl.nodeId}` : null) : (viewsWith(pl.ids[0])[0] ? `#${idp}n-${viewsWith(pl.ids[0])[0].id}-${pl.ids[0]}` : null);
        grow(cx, cy, w, 16);
        add({t:'rect', x:cx, y:cy, w, h:16, r:8, fill:C('--accentSoft'), stroke:C('--accent'), sw:1, href}); add({t:'text', x:cx + 6, y:cy + 12, s:10, wt:500, fill:C('--accent'), text:t, href}); cx += w + 4;
      }); }
    const a = annBox(n);
    if (a){
      const an = n.annotation;
      if (a.min){
        grow(a.x, a.y, a.w, a.h);
        add({t:'rect', x:a.x, y:a.y, w:a.w, h:a.h, r:12, fill:C('--accentSoft'), stroke:C('--accent'), sw:1});
        add({t:'text', x:a.x + 11, y:a.y + 16, s:11, wt:700, fill:C('--accent'), text:`펼치기 · ${p.id}`});
      } else {
      const lines = an.collapsed ? [] : mdLines(an.text).flatMap(l => wrap(l.t, a.w - 20, 11.5, l.bold ? 700 : 400).map(t => ({t, bold:l.bold})));
      const ah = an.collapsed ? 28 : Math.max(a.h, 26 + 10 + lines.length * 17); grow(a.x, a.y, a.w, ah);
      add({t:'rect', x:a.x, y:a.y, w:a.w, h:ah, r:10, fill:C('--card'), stroke:C('--line2'), sw:1});
      add({t:'text', x:a.x + 9, y:a.y + 17, s:11, wt:700, fill:C('--muted'), text:`주석 · ${p.id}${an.collapsed ? ' (접힘)' : ''}`});
      lines.forEach((l, i) => add({t:'text', x:a.x + 10, y:a.y + 26 + 16 + i * 17, s:11.5, wt:l.bold ? 700 : 400, fill:l.bold ? C('--ink') : C('--ink2'), text:l.t}));
      }
    }
  }
  const box = (o, kind) => {
    const w = num(o.w, kind === 'note' ? 200 : 220), lines = mdLines(o.text).flatMap(l => wrap(l.t, w - 20, 11.5, l.bold ? 700 : 400).map(t => ({t, bold:l.bold})));
    const h = Math.max(num(o.h, 80), 22 + 10 + lines.length * 17), x = num(o.x, 0), y = num(o.y, 0); grow(x, y, w, h);
    add({t:'rect', x, y, w, h, r:10, fill:kind === 'note' ? C('--memo-bg') : C('--card'), stroke:kind === 'note' ? C('--memo-line') : C('--accent'), sw:1});
    add({t:'text', x:x + 9, y:y + 15, s:10, wt:700, fill:kind === 'note' ? C('--memo-ink') : C('--muted'), text:kind === 'note' ? '메모' : '글상자'});
    lines.forEach((l, i) => add({t:'text', x:x + 10, y:y + 22 + 15 + i * 17, s:11.5, wt:l.bold ? 700 : 400, fill:kind === 'note' ? C('--memo-ink') : C('--ink2'), text:l.t}));
  };
  (v.notes || []).forEach(o => { mk = 'nt:' + v.id + ':' + o.id; box(o, 'note'); }); withView(v, () => textBoxesOf(v)).forEach(t => { mk = 'tb:' + v.id + ':' + t.o.id; box(t.o, 'tb'); });
  for (const e of v.edges || []){
    if (!e.label || !G[e.id]) continue; mk = 'e:' + v.id + ':' + e.id; const lp = L[e.id], A = E[e.from], B = E[e.to];
    const done = st(A) === '완료' && st(B) === '완료' && (e.kind || '정상') === '정상', col = done ? C('--done-edge') : edgeCol(e.kind || '정상');
    const w = measure(e.label, 11, 700) + 10; add({t:'rect', x:lp.x - w / 2, y:lp.y - 8.5, w, h:17, r:4, fill:C('--canvas')}); add({t:'text', x:lp.x, y:lp.y + 4, s:11, wt:700, fill:col, text:e.label, anchor:'middle'});
  }
  if (bb.x0 === Infinity){ bb.x0 = 0; bb.y0 = 0; bb.x1 = 400; bb.y1 = 300; }
  const pad = 40; return {x:Math.floor(bb.x0 - pad), y:Math.floor(bb.y0 - pad), w:Math.ceil(bb.x1 - bb.x0 + pad * 2), h:Math.ceil(bb.y1 - bb.y0 + pad * 2), bg:C('--canvas'), items, theme:S.theme, idp, interactive:!!(opt && opt.interactive)};
}
function withView(v, fn){ const keep = S.viewId; S.viewId = v.id; try { return fn(); } finally { S.viewId = keep; } }
const xesc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
function sceneSVG(sc, scale){
  const k = scale || 1, out = [`<svg xmlns="http://www.w3.org/2000/svg" width="${sc.w * k}" height="${sc.h * k}" viewBox="${sc.x} ${sc.y} ${sc.w} ${sc.h}" data-theme="${sc.theme}" font-family="${xesc(FONT)}">`, `<rect class="keep" x="${sc.x}" y="${sc.y}" width="${sc.w}" height="${sc.h}" fill="${sc.bg}"/>`];
  const marks = it => {
    let a = '';
    if (it.keep) a += ' class="keep"';
    else {
      const c = [];
      if (it.eid) c.push('ehit'); if (it.brid) c.push('brhit');
      if (c.length) a += ` class="${c.join(' ')}"`;
    }
    if (it.mk) a += ` data-mk="${xesc(it.mk)}"`;
    if (it.eid) a += ` data-eid="${xesc(it.eid)}" data-from="${xesc(it.efrom || '')}" data-to="${xesc(it.eto || '')}" data-view="${xesc(it.eview || '')}"`;
    if (it.brid) a += ` data-br="${xesc(it.brid)}"`;
    return a;
  };
  for (const it of sc.items){
    const dash = it.dash ? ` stroke-dasharray="${it.dash.join(' ')}"` : '', op = it.op != null && it.op !== 1 ? ` opacity="${it.op}"` : '';
    const aid = it.aid ? ` id="${sc.idp || ''}${xesc(it.aid)}"` : '';
    if (it.href) out.push(`<a href="${xesc(it.href)}">`);
    if (it.t === 'rect') out.push(`<rect${aid}${marks(it)} x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="${it.r || 0}" fill="${it.fill || 'none'}"${it.stroke ? ` stroke="${it.stroke}" stroke-width="${it.sw || 1}"` : ''}${dash}${op}/>`);
    else if (it.t === 'path') out.push(`<path${marks(it)} d="${it.d}" fill="none" stroke="${it.stroke}" stroke-width="${it.sw}"${dash}/>`);
    else if (it.t === 'poly') out.push(`<polygon${marks(it)} points="${it.pts.map(p => p.join(',')).join(' ')}" fill="${it.fill}"/>`);
    else if (it.t === 'text') out.push(`<text${marks(it)} x="${it.x}" y="${it.y}" font-size="${it.s}" font-weight="${it.wt || 400}" fill="${it.fill}"${it.anchor ? ` text-anchor="${it.anchor}"` : ''}${it.maxW ? ` textLength="${Math.min(it.maxW, measure(it.text, it.s, it.wt))}" lengthAdjust="spacingAndGlyphs"` : ''}>${xesc(it.text)}</text>`);
    if (it.href) out.push('</a>');
  }
  if (sc.interactive){
    for (const it of sc.items){
      if (it.t === 'path' && (it.eid || it.brid)){
        const cls = it.brid ? 'hit brhit' : 'hit ehit';
        out.push(`<path class="${cls}"${it.mk ? ` data-mk="${xesc(it.mk)}"` : ''}${it.eid ? ` data-eid="${xesc(it.eid)}" data-from="${xesc(it.efrom || '')}" data-to="${xesc(it.eto || '')}" data-view="${xesc(it.eview || '')}"` : ''}${it.brid ? ` data-br="${xesc(it.brid)}"` : ''} d="${it.d}" fill="none" stroke="transparent" stroke-width="12" pointer-events="stroke"/>`);
      }
    }
  }
  for (const h of sc.hits || []){
    const r = `<rect class="ovhit" data-v="${xesc(h.v)}"${h.n ? ` data-n="${xesc(h.n)}"` : ''} x="${h.x}" y="${h.y}" width="${h.w}" height="${h.h}" rx="10" fill="#888" fill-opacity="0"><title>${xesc(h.tip || '')}</title></rect>`;
    out.push(h.href ? `<a href="${xesc(h.href)}">${r}</a>` : r);
  }
  if (sc.interactive){
    for (const it of sc.items){
      if (it.t === 'rect' && (it.brid || it.eid)){
        out.push(`<rect class="${it.brid ? 'brhit' : 'ehit'}"${it.mk ? ` data-mk="${xesc(it.mk)}"` : ''}${it.eid ? ` data-eid="${xesc(it.eid)}" data-from="${xesc(it.efrom || '')}" data-to="${xesc(it.eto || '')}" data-view="${xesc(it.eview || '')}"` : ''}${it.brid ? ` data-br="${xesc(it.brid)}"` : ''} x="${it.x - 4}" y="${it.y - 4}" width="${it.w + 8}" height="${it.h + 8}" rx="10" fill="transparent" stroke="none"/>`);
      }
    }
  }
  out.push('</svg>'); return out.join('');
}
function sceneCanvas(sc, scale){
  const k = scale || 1, cv = document.createElement('canvas'); cv.width = Math.ceil(sc.w * k); cv.height = Math.ceil(sc.h * k);
  const g = cv.getContext('2d'); g.scale(k, k); g.translate(-sc.x, -sc.y); g.fillStyle = sc.bg; g.fillRect(sc.x, sc.y, sc.w, sc.h);
  for (const it of sc.items){
    g.save(); g.globalAlpha = it.op != null ? it.op : 1; g.setLineDash(it.dash || []);
    if (it.t === 'rect'){ g.beginPath(); g.roundRect(it.x, it.y, it.w, it.h, it.r || 0); if (it.fill && it.fill !== 'none'){ g.fillStyle = it.fill; g.fill(); } if (it.stroke){ g.globalAlpha = 1; g.strokeStyle = it.stroke; g.lineWidth = it.sw || 1; g.stroke(); } }
    else if (it.t === 'path'){ g.strokeStyle = it.stroke; g.lineWidth = it.sw; g.stroke(new Path2D(it.d)); }
    else if (it.t === 'poly'){ g.beginPath(); it.pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = it.fill; g.fill(); }
    else if (it.t === 'text'){ g.font = `${it.wt || 400} ${it.s}px "Noto Sans KR"`; g.fillStyle = it.fill; g.textAlign = it.anchor === 'end' ? 'right' : it.anchor === 'middle' ? 'center' : 'left'; g.textBaseline = 'alphabetic'; if (it.maxW) g.fillText(it.text, it.x, it.y, it.maxW); else g.fillText(it.text, it.x, it.y); }
    g.restore();
  }
  return cv;
}
function dataURLBlob(u){ const [h, b] = u.split(','), bin = atob(b), arr = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i); return new Blob([arr], {type:/:(.*?);/.exec(h)[1]}); }
function mmId(id, used){ let m = String(id).replace(/[^A-Za-z0-9_]/g, '_'); if (/^\d/.test(m)) m = 'n' + m; let k = m, i = 2; while (used.has(k) && used.get(k) !== id) k = m + '_' + i++; used.set(k, id); return k; }
function toMermaid(v){
  const used = new Map(), ids = {}; const E = {}; (v.nodes || []).forEach(p => { E[p.id] = eff(p); ids[p.id] = mmId(p.id, used); });
  const q = s => String(s || '').replace(/"/g, '#quot;').replace(/\n/g, ' ');
  const shape = n => { const t = q(n.title || n.id); switch (n.type){ case 'gate': case 'condition': return `{"${t}"}`; case 'trigger': return `(["${t}"])`; case 'end': return `(("${t}"))`; case 'store': return `[("${t}")]`; case 'subflow': return `[["${t}"]]`; default: return `["${t}"]`; } };
  const lines = ['%% wftree → Mermaid 손실 내보내기', '%% 빠진 것: 주석, props(담당·상태·근거 등), 문제점, 개정이력, 좌표, 스타일, 메모, 글상자, 선 모양', `%% 원본: ${q((S.doc.meta || {}).project)} · 보기 ${v.id}`, `flowchart ${v.type === '시스템 구조도' ? 'LR' : 'TD'}`];
  const placed = new Set();
  for (const g of v.groups || []){
    const ms = (g.memberIds || []).filter(m => E[m] && !placed.has(m)); if (!ms.length) continue;
    lines.push(`  subgraph ${mmId('grp_' + g.id, used)}["${q(g.title || g.id)}"]`); ms.forEach(m => { placed.add(m); lines.push(`    ${ids[m]}${shape(E[m])}`); }); lines.push('  end');
  }
  for (const id in E) if (!placed.has(id)) lines.push(`  ${ids[id]}${shape(E[id])}`);
  for (const e of v.edges || []){ if (!E[e.from] || !E[e.to]) continue; const arrow = e.dashed || e.kind === '되돌림' || e.kind === '우회/백업' ? '-.->' : '-->'; lines.push(`  ${ids[e.from]} ${arrow}${e.label ? `|"${q(e.label).replace(/\|/g, '/')}"|` : ''} ${ids[e.to]}`); }
  return lines.join('\n') + '\n';
}
/* ---------- Mermaid 불러오기 (보조) ---------- */
function fromMermaid(text){
  const hm = /^\s*(?:flowchart|graph)\s+(TD|TB|LR|RL|BT)?/m.exec(text); if (!hm) throw new Error('flowchart/graph 머리줄이 없다');
  const dir = (hm[1] || 'TD').toUpperCase();
  const nodes = new Map(), edges = [], groups = [], idmap = new Map(); let grp = null;
  const sid = raw => { if (idmap.has(raw)) return idmap.get(raw); let s = raw.replace(/[^A-Za-z0-9._-]/g, '_').slice(0, 32); if (!/^[A-Za-z0-9]/.test(s)) s = 'M' + s.slice(0, 31); let k = s, i = 2; const used = new Set(idmap.values()); while (used.has(k)) k = s.slice(0, 29) + '_' + i++; idmap.set(raw, k); return k; };
  const NODE = /^([A-Za-z0-9_][A-Za-z0-9_.-]*)\s*(\(\[(.*?)\]\)|\[\((.*?)\)\]|\(\((.*?)\)\)|\[\[(.*?)\]\]|\{\{(.*?)\}\}|\{(.*?)\}|\[(.*?)\]|\((.*?)\))?/;
  const EDGE = /^\s*(-\.->|-\.-|==>|-->|---|--\s+(.+?)\s+-->)\s*(?:\|(.*?)\|)?\s*/;
  const unq = s => s == null ? s : s.replace(/^"(.*)"$/, '$1').replace(/#quot;/g, '"');
  const node = (m) => {
    const id = sid(m[1]); const label = unq(m[3] || m[4] || m[5] || m[6] || m[7] || m[8] || m[9] || m[10]);
    const type = m[3] != null ? 'trigger' : m[4] != null ? 'store' : m[5] != null ? 'end' : m[6] != null ? 'subflow' : (m[7] != null || m[8] != null) ? 'condition' : 'human';
    const ex = nodes.get(id); if (!ex) nodes.set(id, {id, type, title:label || m[1], props:{status:'대기'}}); else if (label){ ex.title = label; if (m[2]) ex.type = type; }
    if (grp && !grp.memberIds.includes(id)) grp.memberIds.push(id); return id;
  };
  for (let line of text.split('\n')){
    line = line.replace(/%%.*$/, '').trim(); if (!line || /^(flowchart|graph)\b/.test(line) || /^(classDef|class|style|linkStyle|click)\b/.test(line)) continue;
    const sg = /^subgraph\s+([^\s\[]+)?\s*(?:\[(.*)\])?\s*(.*)$/.exec(line);
    if (sg){ grp = {id:sid('g_' + (sg[1] || groups.length + 1)), kind:'상자', title:unq(sg[2] || sg[3] || sg[1] || '묶음'), memberIds:[]}; groups.push(grp); continue; }
    if (line === 'end'){ grp = null; continue; }
    let rest = line, m = NODE.exec(rest); if (!m) continue; let prev = node(m); rest = rest.slice(m[0].length);
    while (rest.trim()){
      const em = EDGE.exec(rest); if (!em) break; rest = rest.slice(em[0].length);
      const nm = NODE.exec(rest); if (!nm) break; rest = rest.slice(nm[0].length); const to = node(nm);
      const e = {id:'e' + (edges.length + 1), from:prev, to, kind:'정상'}; const lab = unq(em[3] || em[2]); if (lab) e.label = lab; if (em[1].startsWith('-.')) e.dashed = true;
      edges.push(e); prev = to;
    }
  }
  if (!nodes.size) throw new Error('칸을 하나도 읽지 못했다');
  const vtype = (dir === 'LR' || dir === 'RL') ? '시스템 구조도' : '흐름도';
  const doc = {format:'wftree', version:1, meta:{project:'Mermaid 가져옴', version:'v1', date:new Date().toISOString().slice(0, 10), defaultView:'flow', docKind:'run', importedFrom:'mermaid'}, nodes:Array.from(nodes.values()), views:[{id:'flow', type:'흐름도', title:'Mermaid 가져옴', nodes:Array.from(nodes.keys()).map((id, i) => ({id, x:(i % 4) * 260, y:Math.floor(i / 4) * 140})), edges, groups:groups.map(g => Object.assign(g))}], issues:[]};
  return {doc, dir, vtype};
}

/* 시험·점검용: 한 보기 안에서 칸·주석·메모·글상자끼리 겹치는 쌍을 센다. */
function overlaps(vid){
  return withView(S.doc.views.find(v => v.id === (vid || S.viewId)) || view(), () => {
    const v = view(), R = [];
    for (const p of v.nodes || []){ const n = eff(p); R.push({k:'칸 ' + p.id, x:n.x, y:n.y, w:n._w, h:n._h}); const a = annBox(n); if (a) R.push({k:'주석 ' + p.id, x:a.x, y:a.y, w:a.w, h:a.h}); }
    for (const n of v.notes || []) R.push({k:'메모 ' + n.id, x:num(n.x,0), y:num(n.y,0), w:num(n.w,200), h:num(n.h,80)});
    for (const t of textBoxesOf(v)) R.push({k:'글상자 ' + t.o.id, x:num(t.o.x,0), y:num(t.o.y,0), w:num(t.o.w,220), h:num(t.o.h,100)});
    const out = []; for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) if (hit(R[i], R[j], -1)) out.push(R[i].k + ' ↔ ' + R[j].k);
    return out;
  });
}
/* ---------- 시작 ---------- */
function isTouchUi(){
  try {
    if (window.__WFTREE_TOUCH) return true;
    if (window.matchMedia && matchMedia('(pointer:coarse)').matches) return true;
    if (window.matchMedia && matchMedia('(hover:none)').matches && (navigator.maxTouchPoints || 0) > 0) return true;
  } catch (e) {}
  return false;
}
function isCompactLayout(){
  if (window.__WFTREE_COMPACT) return true;
  const w = window.innerWidth, h = window.innerHeight;
  if (w <= 900) return true;
  if (h > w && w <= 1180) return true;
  return false;
}
function defaultChrome(){
  return {filters:{x:null,y:null,min:false,pin:false}, left:{x:null,y:null,min:false,pin:false,open:false}};
}
function loadChrome(){
  S.chrome = defaultChrome();
  try {
    const o = JSON.parse(localStorage.getItem(LS_CHROME) || 'null');
    if (o && typeof o === 'object'){
      if (o.filters) Object.assign(S.chrome.filters, o.filters);
      if (o.left) Object.assign(S.chrome.left, o.left);
    }
  } catch (e) {}
}
function saveChrome(){
  try { localStorage.setItem(LS_CHROME, JSON.stringify(S.chrome)); } catch (e) {}
}
function eventHit(ev){
  const t = ev.target;
  if (t && t.closest && t.closest('.ndesc, .ntitle, .tbox, .note, .ann, .gt, .elab, .node, button[data-view]')) return t;
  return document.elementFromPoint(ev.clientX, ev.clientY) || t;
}
function isDoubleTap(key, ev, win){
  const now = Date.now(), lc = S.lastClick, within = win || 300;
  const near = lc && lc.id === key && Math.hypot(ev.clientX - (lc.x || ev.clientX), ev.clientY - (lc.y || ev.clientY)) <= 24;
  const hit = near && (now - lc.t) <= within;
  S.lastClick = hit ? null : {id:key, t:now, x:ev.clientX, y:ev.clientY};
  return !!hit;
}
function startInlineEdit(spec){
  if (!spec || !spec.hold) return;
  const key = spec.key, hold = spec.hold, multiline = !!spec.multiline;
  if (S.textEdit && S.textEdit.key === key){
    const cur = $('#inlineEdit') || $('#titleEdit');
    if (cur){ cur.focus(); return; }
  }
  const inp = document.createElement(multiline ? 'textarea' : 'input');
  inp.id = spec.inputId || (multiline ? 'inlineEdit' : 'inlineEdit');
  inp.className = (spec.cls || 'inline-edit') + (multiline ? ' inline-edit-multi' : '');
  if (!multiline) inp.type = 'text';
  inp.value = spec.value || '';
  inp.setAttribute('aria-label', spec.aria || '글 고치기');
  inp.autocomplete = 'off';
  inp.dataset.v0 = inp.value;
  if (!multiline) inp.setAttribute('enterkeyhint', 'done');
  hold.innerHTML = '';
  hold.appendChild(inp);
  let doneBtn = null;
  if (multiline){
    const host = hold.closest('.tbox, .note, .ann, .node') || hold;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    doneBtn = document.createElement('button');
    doneBtn.type = 'button';
    doneBtn.className = 'inline-edit-done';
    doneBtn.textContent = '완료';
    hold.appendChild(doneBtn);
  }
  S.textEdit = {key, orig:spec.value || '', multiline};
  inp.focus();
  try {
    const n = inp.value.length;
    inp.setSelectionRange(multiline ? n : 0, n);
  } catch (e) {}
  const finish = ok => {
    if (!S.textEdit || S.textEdit.key !== key) return;
    const raw = multiline ? inp.value.replace(/\r\n/g, '\n') : inp.value.replace(/\r?\n+/g, ' ').trim();
    const prev = S.textEdit.orig;
    S.textEdit = null;
    if (ok && raw !== prev && spec.commit) spec.commit(raw);
    else { renderCanvas(); renderPanel(); }
  };
  inp.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Escape'){ e.preventDefault(); finish(false); }
    if (e.key === 'Enter' && !multiline){ e.preventDefault(); inp.blur(); }
  });
  inp.addEventListener('blur', ev => {
    if (doneBtn && ev.relatedTarget === doneBtn) return;
    if (S.textEdit && S.textEdit.key === key) finish(true);
  });
  if (doneBtn){
    doneBtn.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); });
    doneBtn.addEventListener('mousedown', ev => { ev.preventDefault(); ev.stopPropagation(); });
    doneBtn.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); finish(true); });
  }
}
function startTitleEdit(id){
  const p = placeOf(id); if (!p) return;
  const n = eff(p);
  const hold = document.querySelector('.node[data-id="' + id + '"] .ntitle');
  if (!hold) return;
  startInlineEdit({
    key:'title:' + id, hold, value:n.title || '', aria:'칸 제목', inputId:'titleEdit', cls:'ntitle-edit inline-edit',
    commit: raw => mutate(id + ' 제목', () => { targetFor(id, 'title').title = raw; })
  });
}
function startDescEdit(id){
  const p = placeOf(id); if (!p) return;
  const n = eff(p);
  let hold = document.querySelector('.node[data-id="' + id + '"] .ndesc');
  if (!hold){
    const node = document.querySelector('.node[data-id="' + id + '"]');
    if (!node) return;
    hold = document.createElement('div');
    hold.className = 'ndesc';
    const title = node.querySelector('.ntitle');
    if (title) title.insertAdjacentElement('afterend', hold);
    else node.appendChild(hold);
  }
  const cur = ((n.props || {}).description) || '';
  startInlineEdit({
    key:'desc:' + id, hold, multiline:true, value:cur, aria:'칸 설명',
    commit: raw => mutate(id + ' 설명', () => {
      if (raw) propsTarget(id, 'description').description = raw;
      else { const pr = targetFor(id, 'props').props; if (pr) delete pr.description; }
    })
  });
}
function startBodyEdit(kind, id){
  const sel = kind === 'tb' ? '.tbox[data-tb="' + id + '"] .xt' : '.note[data-note="' + id + '"] .xt';
  const hold = document.querySelector(sel);
  if (!hold) return;
  const o = kind === 'tb' ? (findTextBox(id) && findTextBox(id).o) : (view().notes || []).find(n => n.id === id);
  if (!o) return;
  const label = kind === 'tb' ? '글상자' : '메모';
  startInlineEdit({
    key:kind + ':' + id, hold, multiline:true, value:o.text || '', aria:label + ' 글',
    commit: raw => mutate(label + ' ' + id + ' 글', () => { o.text = raw; })
  });
}
function startAnnEdit(id){
  const n = placeOf(id) && eff(placeOf(id)); if (!n || !isObj(n.annotation)) return;
  const an = objTarget(id, 'annotation');
  if (an.minimized) delete an.minimized;
  if (an.collapsed) an.collapsed = false;
  if (!document.querySelector('.ann[data-ann="' + id + '"] .ab')) renderCanvas();
  const hold = document.querySelector('.ann[data-ann="' + id + '"] .ab');
  if (!hold) return;
  startInlineEdit({
    key:'ann:' + id, hold, multiline:true, value:an.text || '', aria:'주석 글',
    commit: raw => mutate(id + ' 주석', () => { objTarget(id, 'annotation').text = raw; })
  });
}
function startGroupTitleEdit(id){
  const g = (view().groups || []).find(x => x.id === id); if (!g) return;
  const hold = document.querySelector('.gt[data-gid="' + id + '"]');
  if (!hold) return;
  startInlineEdit({
    key:'group:' + id, hold, value:g.title || '', aria:'묶음 이름',
    commit: raw => mutate('묶음 ' + id + ' 이름', () => { const gg = (view().groups || []).find(x => x.id === id); if (gg) gg.title = raw; })
  });
}
function startEdgeLabelEdit(id){
  const e = (view().edges || []).find(x => x.id === id); if (!e) return;
  let hold = document.querySelector('.elab[data-eid="' + id + '"]');
  if (!hold){
    hold = document.createElement('div');
    hold.className = 'elab';
    hold.dataset.eid = id;
    const path = document.querySelector('#world path.hit[data-eid="' + id + '"]') || document.querySelector('#world path.ln[data-eid="' + id + '"]');
    if (path && path.getTotalLength){
      try {
        const pt = path.getPointAtLength(path.getTotalLength() / 2);
        hold.style.left = pt.x + 'px';
        hold.style.top = pt.y + 'px';
      } catch (err) {}
    }
    $('#world').appendChild(hold);
  }
  startInlineEdit({
    key:'edge:' + id, hold, value:e.label || '', aria:'선 이름',
    commit: raw => mutate('선 ' + id + ' 이름', () => {
      const ee = (view().edges || []).find(x => x.id === id);
      if (!ee) return;
      if (raw) ee.label = raw; else delete ee.label;
    })
  });
}
function startViewTitleEdit(vid){
  const v = (S.doc.views || []).find(x => x.id === vid); if (!v) return;
  if (S.ov || S.viewId !== vid){ S.ov = false; S.viewId = vid; S.sel = null; renderAll(); }
  const tabs = document.querySelector('#viewTabs button[data-view="' + vid + '"]');
  const list = document.querySelector('#viewList button[data-view="' + vid + '"]');
  const shown = el => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    let p = el;
    while (p && p !== document.body){ if (getComputedStyle(p).display === 'none') return false; p = p.parentElement; }
    return true;
  };
  const hold = shown(tabs) ? tabs : (shown(list) ? list : (list || tabs));
  if (!hold) return;
  startInlineEdit({
    key:'view:' + vid, hold, value:v.title || '', aria:'보기 이름',
    commit: raw => mutate('보기 ' + vid + ' 이름', () => { const vv = (S.doc.views || []).find(x => x.id === vid); if (vv) vv.title = raw; })
  });
}
function renderLeftSlim(){
  const box = $('#leftSlim'); if (!box) return;
  const types = Object.keys(BUILTIN).filter(k => BUILTIN[k].mode === '흐름');
  box.innerHTML = types.map(k => {
    const ti = typeInfo(k);
    return '<button type="button" class="slim-p" data-type="' + k + '" title="' + esc(ti.label) + '">' + icon(ti.icon, 16) + '</button>';
  }).join('');
  box.onclick = ev => {
    const b = ev.target.closest('.slim-p[data-type]'); if (!b) return;
    addNode(b.dataset.type, viewCenter());
  };
}
function bindChromeDrag(handle, kind){
  if (!handle) return;
  handle.addEventListener('pointerdown', ev => {
    ev.preventDefault(); ev.stopPropagation();
    const el = kind === 'filters' ? $('#filters') : $('#left');
    if (!el) return;
    const r = el.getBoundingClientRect();
    const ox = ev.clientX - r.left, oy = ev.clientY - r.top;
    const origin = kind === 'filters' ? $('#canvas').getBoundingClientRect() : {left:0, top:0};
    try { handle.setPointerCapture(ev.pointerId); } catch (e) {}
    const move = e => {
      if (e.pointerId !== ev.pointerId) return;
      const w = el.offsetWidth, h = el.offsetHeight;
      let x = e.clientX - ox - origin.left, y = e.clientY - oy - origin.top;
      const maxX = (kind === 'filters' ? origin.width : window.innerWidth) - Math.min(w, 48);
      const maxY = (kind === 'filters' ? origin.height : window.innerHeight) - 48;
      x = Math.max(0, Math.min(maxX, x)); y = Math.max(0, Math.min(maxY, y));
      el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.right = 'auto'; el.style.bottom = 'auto';
      if (kind === 'left') el.style.position = 'fixed';
    };
    const up = e => {
      if (e.pointerId !== ev.pointerId) return;
      window.removeEventListener('pointermove', move, true);
      window.removeEventListener('pointerup', up, true);
      window.removeEventListener('pointercancel', up, true);
      const r2 = el.getBoundingClientRect();
      if (kind === 'filters'){
        const c = $('#canvas').getBoundingClientRect();
        S.chrome.filters.x = Math.round(r2.left - c.left); S.chrome.filters.y = Math.round(r2.top - c.top);
      } else {
        S.chrome.left.x = Math.round(r2.left); S.chrome.left.y = Math.round(r2.top);
      }
      saveChrome();
    };
    window.addEventListener('pointermove', move, true);
    window.addEventListener('pointerup', up, true);
    window.addEventListener('pointercancel', up, true);
  });
}
function applyChrome(){
  if (!S.chrome) S.chrome = defaultChrome();
  const root = document.documentElement, compact = isCompactLayout();
  const F = S.chrome.filters, L = S.chrome.left;
  const flt = $('#filters');
  if (flt){
    flt.classList.toggle('min', !!F.min);
    flt.classList.toggle('pinned', !!F.pin);
    if ($('#fltFab')) $('#fltFab').hidden = !F.min;
    if ($('#fltPin')) $('#fltPin').setAttribute('aria-pressed', F.pin ? 'true' : 'false');
    if (F.x != null && F.y != null){ flt.style.left = F.x + 'px'; flt.style.top = F.y + 'px'; }
  }
  const left = $('#left');
  if (left){
    left.classList.toggle('slim', !!(compact && L.min));
    left.classList.toggle('pinned', !!(compact && L.pin));
    if ($('#leftSlim')) $('#leftSlim').hidden = !(compact && L.min);
    if ($('#leftPin')) $('#leftPin').setAttribute('aria-pressed', L.pin ? 'true' : 'false');
    if (compact && root.classList.contains('show-left')){
      left.style.position = 'fixed'; left.style.right = 'auto'; left.style.bottom = 'auto';
      if (L.x != null && L.y != null){ left.style.left = L.x + 'px'; left.style.top = L.y + 'px'; }
      else {
        const hb = $('.top') ? $('.top').getBoundingClientRect().bottom : 0;
        left.style.left = '8px';
        left.style.top = Math.max(8, Math.round(hb + 8)) + 'px';
      }
    } else if (!compact){
      left.style.left = ''; left.style.top = ''; left.style.right = ''; left.style.bottom = ''; left.style.position = '';
      left.classList.remove('slim', 'pinned');
    }
  }
  const mask = $('#drawerMask');
  if (mask){
    const showRight = root.classList.contains('show-right');
    const showLeft = root.classList.contains('show-left') && compact && !L.pin && !L.min;
    mask.hidden = !(showRight || showLeft);
  }
}
function syncChrome(){
  const root = document.documentElement;
  const touch = isTouchUi(), compact = isCompactLayout();
  root.classList.toggle('touch', touch);
  root.classList.toggle('compact', compact);
  if (!compact){ root.classList.remove('show-left', 'show-right'); }
  else if (S.chrome && S.chrome.left.pin && S.chrome.left.open !== false) root.classList.add('show-left');
  $$('#btnToggleLeft,#btnToggleRight,#btnUndoTop,#btnRedoTop').forEach(b => { if (b) b.hidden = !compact && !touch; });
  if (compact || touch){ $$('#btnUndoTop,#btnRedoTop').forEach(b => { if (b) b.hidden = false; }); }
  if (!compact){ $$('#btnToggleLeft,#btnToggleRight').forEach(b => { if (b) b.hidden = true; }); }
  applyChrome();
}
function togglePanel(side){
  const root = document.documentElement;
  if (isCompactLayout()){
    const cls = side === 'left' ? 'show-left' : 'show-right';
    const other = side === 'left' ? 'show-right' : 'show-left';
    if (side === 'left' && S.chrome && S.chrome.left.pin && root.classList.contains('show-left')){
      S.chrome.left.min = !S.chrome.left.min; saveChrome(); syncChrome(); applyCam(); return;
    }
    const on = !root.classList.contains(cls);
    root.classList.toggle(cls, on); if (on) root.classList.remove(other);
    if (side === 'left' && S.chrome){ S.chrome.left.open = on; if (on) S.chrome.left.min = false; saveChrome(); }
  } else {
    root.classList.toggle('fold-' + side);
  }
  syncChrome(); applyCam();
}
function closeDrawers(){
  if (!(S.chrome && S.chrome.left.pin)){
    document.documentElement.classList.remove('show-left');
    if (S.chrome){ S.chrome.left.open = false; saveChrome(); }
  }
  document.documentElement.classList.remove('show-right');
  syncChrome();
}
function bindChromeUi(){
  renderLeftSlim();
  bindChromeDrag($('#fltHandle'), 'filters');
  bindChromeDrag($('#leftHandle'), 'left');
  if ($('#fltMin')) $('#fltMin').onclick = () => { S.chrome.filters.min = true; saveChrome(); applyChrome(); };
  if ($('#fltFab')) $('#fltFab').onclick = () => { S.chrome.filters.min = false; saveChrome(); applyChrome(); };
  if ($('#fltPin')) $('#fltPin').onclick = () => { S.chrome.filters.pin = !S.chrome.filters.pin; saveChrome(); applyChrome(); };
  if ($('#leftMin')) $('#leftMin').onclick = ev => { ev.stopPropagation(); S.chrome.left.min = true; S.chrome.left.open = true; document.documentElement.classList.add('show-left'); saveChrome(); applyChrome(); };
  if ($('#leftPin')) $('#leftPin').onclick = ev => { ev.stopPropagation(); S.chrome.left.pin = !S.chrome.left.pin; if (S.chrome.left.pin){ S.chrome.left.open = true; document.documentElement.classList.add('show-left'); } saveChrome(); applyChrome(); };
  if ($('#leftClose')) $('#leftClose').onclick = ev => {
    ev.stopPropagation();
    if (S.chrome.left.pin){ S.chrome.left.min = true; }
    else { document.documentElement.classList.remove('show-left'); S.chrome.left.open = false; }
    saveChrome(); applyChrome();
  };
}
function bind(){
  const cv = $('#canvas');
  cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);
  cv.addEventListener('wheel', e => { if (e.target.closest('.filters')) return; onWheel(e); }, {passive:false});
  cv.addEventListener('contextmenu', e => {
    e.preventDefault();
    if (S.ov) return;
    const el = e.target;
    if (!el || !el.closest) return;
    const nd = el.closest('.node');
    if (nd){ longPressNode(nd.dataset.id, e.clientX, e.clientY); return; }
    if (el.closest('.tbox')){ const id = el.closest('.tbox').dataset.tb; longPressAt({mode:'move', sel:{k:'tb', id}}, e.clientX, e.clientY); return; }
    if (el.closest('.note')){ const id = el.closest('.note').dataset.note; longPressAt({mode:'move', sel:{k:'note', id}}, e.clientX, e.clientY); return; }
    if (el.closest('.ann')){ longPressAt({mode:'annmove', id:el.closest('.ann').dataset.ann}, e.clientX, e.clientY); return; }
    if (el.closest('.gt') || el.closest('.group')){
      const id = (el.closest('[data-gid]') || {}).dataset.gid; if (id) longPressAt({mode:'group', id}, e.clientX, e.clientY);
      return;
    }
    const evEl = el.closest('[data-eid]');
    if (evEl) longPressAt({mode:'click', sel:{k:'edge', id:evEl.dataset.eid}}, e.clientX, e.clientY);
  });
  ['gesturestart','gesturechange','gestureend'].forEach(t => document.addEventListener(t, e => e.preventDefault()));
  cv.addEventListener('dblclick', e => {
    if (e.target.closest && e.target.closest('.ntitle-edit, .inline-edit, .inline-edit-done')) return;
    if (S.ov) return;
    const el = eventHit(e) || e.target;
    if (!el || !el.closest) return;
    if (el.closest('.ndesc')){ const nd = el.closest('.node'); if (nd) startDescEdit(nd.dataset.id); return; }
    const nd = el.closest('.node');
    if (nd){
      const id = nd.dataset.id, n = eff(placeOf(id));
      if (!n) return;
      if (n.type === 'subflow'){ openSubflow(id); return; }
      if (S.textEdit) return;
      startTitleEdit(id); return;
    }
    if (el.closest('.tbox')){ startBodyEdit('tb', el.closest('.tbox').dataset.tb); return; }
    if (el.closest('.note')){ startBodyEdit('note', el.closest('.note').dataset.note); return; }
    if (el.closest('.ann') && !el.closest('.ann-toggle') && !el.closest('.ann-min') && !el.closest('.ann-restore')){
      startAnnEdit(el.closest('.ann').dataset.ann); return;
    }
    if (el.closest('.gt')){ startGroupTitleEdit(el.closest('.gt').dataset.gid); return; }
    const evEl = el.closest('[data-eid]');
    if (evEl && (el.closest('.elab') || el.closest('path.hit') || el.closest('path.ln'))) startEdgeLabelEdit(evEl.dataset.eid);
  });

  $('#left').addEventListener('pointerdown', palDown);
  $('#themeDark').onclick = () => setTheme('dark', true); $('#themeLight').onclick = () => setTheme('light', true);
  $('#colorBy').addEventListener('change', e => setColorBy(e.target.value, true));
  $('#btnExpandAll').onclick = () => setAllCollapsed(false); $('#btnCollapseAll').onclick = () => setAllCollapsed(true);
  $('#btnNew').onclick = newDoc; $('#btnSave').onclick = () => saveDoc(false); $('#btnSaveAs').onclick = () => saveDoc(true); $('#btnOpen').onclick = openDoc;
  $('#fileInput').setAttribute('accept', '.json,.wftree.json,.mmd,.md,.txt,application/json,text/plain');
  $('#fileInput').onchange = async e => { const f = e.target.files[0]; if (!f) return; const txt = await f.text(); openText(txt, f.name); e.target.value = ''; };
  $('#btnUndo').onclick = undo; $('#btnRedo').onclick = redo; $('#btnDelete').onclick = deleteSel;
  if ($('#btnUndoTop')) $('#btnUndoTop').onclick = undo; if ($('#btnRedoTop')) $('#btnRedoTop').onclick = redo;
  if ($('#btnToggleLeft')) $('#btnToggleLeft').onclick = () => togglePanel('left');
  if ($('#btnToggleRight')) $('#btnToggleRight').onclick = () => togglePanel('right');
  if ($('#drawerMask')) $('#drawerMask').onclick = closeDrawers;
  bindChromeUi();
  if ($('#updReload')) $('#updReload').onclick = () => {
    const go = () => location.reload();
    if (!navigator.serviceWorker) return go();
    navigator.serviceWorker.getRegistration().then(reg => {
      if (reg && reg.waiting){ reg.waiting.postMessage('SKIP_WAITING'); setTimeout(go, 400); }
      else go();
    }).catch(go);
  };

  $('#btnZoomIn').onclick = () => zoomAt(1.2); $('#btnZoomOut').onclick = () => zoomAt(1 / 1.2); $('#btnFit').onclick = fit;
  $('#zoomPct').addEventListener('change', e => { const z = parseFloat(e.target.value); if (isFinite(z)) zoomAt(Math.min(300, Math.max(20, z)) / 100 / cam().z); e.target.blur(); });
  $('#zoomPct').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.dispatchEvent(new Event('change')); });
  $('#toolSelect').onclick = () => setTool('select'); $('#toolHand').onclick = () => setTool('hand');
  $('#addNote').onclick = () => addAux('note'); $('#addTextBox').onclick = () => addAux('tb'); $('#addGroup').onclick = () => addAux('group'); $('#addLane').onclick = () => addAux('lane');
  $('#shareAdd').onclick = () => { const id = $('#shareSel').value; if (!id) return; const sp = freeSpot(DEF_W, DEF_H, viewCenter()); mutate(`공유 칸 ${id}를 이 보기에 넣음`, () => { const v = view(); v.nodes = v.nodes || []; v.nodes.push({id, x:sp.x, y:sp.y}); S.sel = {k:'node', id}; }); };
  $('#ctIcon').innerHTML = ICON_NAMES.map(i => `<option value="${i}"${i === 'tag' ? ' selected' : ''}>${i}</option>`).join('');
  $('#ctAdd').onclick = () => {
    const name = $('#ctName').value.trim(); if (!name) return log('종류 이름을 적는다', true);
    const used = new Set(customTypes().map(c => c.id).concat(Object.keys(BUILTIN))); const id = nextId('custom-', used);
    mutate(`사용자 종류 ${name} (${id}) 추가`, () => { S.doc.customTypes = S.doc.customTypes || []; S.doc.customTypes.push({id, title:name, mode:$('#ctMode').value, defaultStyle:{color:$('#ctColor').value, icon:$('#ctIcon').value}}); });
    $('#ctName').value = '';
  };
  const viewClick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.closest && b.closest('.inline-edit, .ntitle-edit')) return;
    if (S.blockViewClick && (b.dataset.view === S.blockViewClick || b.id === S.blockViewClick)){ S.blockViewClick = null; return; }
    if (b.id === 'addView' || b.id === 'addView2'){ const ids = new Set(S.doc.views.map(v => v.id)); const id = nextId('view', ids); mutate(`보기 ${id} 추가`, () => { S.doc.views.push({id, type:'흐름도', title:'새 보기', nodes:[], edges:[]}); S.ov = false; S.viewId = id; S.sel = null; }); return; }
    if (!b.dataset.view) return;
    if (b.dataset.view === '__all__') return enterOverview();
    S.ov = false; S.focus = null; S.viewId = b.dataset.view; S.sel = null; S.multi.clear(); S.sim = null; renderAll(); scheduleAutosave();
  };
  $('#viewTabs').onclick = viewClick; $('#viewList').onclick = viewClick;
  const viewPtrUp = ev => {
    const b = ev.target.closest && ev.target.closest('button[data-view]');
    if (!b || b.dataset.view === '__all__') return;
    if (isDoubleTap('viewtab:' + b.dataset.view, ev, 300)){
      S.blockViewClick = b.dataset.view;
      startViewTitleEdit(b.dataset.view);
    }
  };
  $('#viewTabs').addEventListener('pointerup', viewPtrUp);
  $('#viewList').addEventListener('pointerup', viewPtrUp);
  $('#viewTabs').addEventListener('dblclick', ev => {
    const b = ev.target.closest && ev.target.closest('button[data-view]');
    if (!b || b.dataset.view === '__all__') return;
    ev.preventDefault(); ev.stopPropagation();
    S.blockViewClick = b.dataset.view;
    startViewTitleEdit(b.dataset.view);
  });
  $('#btnStage').onclick = () => { const cur = (S.doc.meta || {}).stage === '확정' ? '확정' : '초안'; mutate(`문서 단계: ${cur} → ${cur === '확정' ? '초안' : '확정'}`, () => { S.doc.meta = S.doc.meta || {}; S.doc.meta.stage = cur === '확정' ? '초안' : '확정'; }); };
  $('#docName').onclick = () => {
    if ($('#docName input')) return; const m = S.doc.meta || {};
    $('#docName').innerHTML = `<input id="docNameInput" value="${esc(m.project || '')}" aria-label="문서 이름">`; const i = $('#docNameInput'); i.focus(); i.select();
    const done = ok => { const val = i.value.trim(); $('#docName').textContent = ''; if (ok && val && val !== m.project) mutate(`문서 이름: ${val}`, () => { S.doc.meta = S.doc.meta || {}; S.doc.meta.project = val; }); else renderTop(); };
    i.addEventListener('keydown', e => { if (e.key === 'Enter') i.blur(); if (e.key === 'Escape'){ i.value = m.project || ''; i.blur(); } });
    i.addEventListener('blur', () => done(true), {once:true});
  };
  $('#btnExport').onclick = e => { const m = $('#exportMenu'), r = e.target.getBoundingClientRect(); m.hidden = !m.hidden; m.style.top = (r.bottom + 6) + 'px'; m.style.left = Math.max(6, Math.min(r.right - m.offsetWidth, innerWidth - m.offsetWidth - 6)) + 'px'; };
  $('#exportMenu').onclick = e => { const b = e.target.closest('[data-exp]'); if (b) exportAs(b.dataset.exp); };
  document.addEventListener('pointerdown', e => { if (!e.target.closest('#exportMenu') && !e.target.closest('#btnExport')) $('#exportMenu').hidden = true; });
  ['fltStatus', 'fltType', 'fltOwner', 'fltDone'].forEach(id => $('#' + id).addEventListener('change', e => { const k = {fltStatus:'status', fltType:'type', fltOwner:'owner', fltDone:'done'}[id]; S.flt[k] = e.target.value; renderCanvas(); renderFilters(); log(`필터: ${k} = ${e.target.value || '모두'}`); }));
  $('#fltClear').onclick = () => { S.flt = {status:'', type:'', owner:'', done:'all'}; renderCanvas(); renderFilters(); };
  $('#btnBack').onclick = goBack;
  $('#btnAlignRow').onclick = () => alignSel('y'); $('#btnAlignCol').onclick = () => alignSel('x'); $('#btnSnap').onclick = snapGrid; $('#btnLayout').onclick = () => autoLayout($('#layoutDir').value);
  $('#btnSim').onclick = simulate; $('#btnSimClear').onclick = () => { S.sim = null; renderCanvas(); };
  $('#autoGroup').checked = S.autoGroup; $('#autoGroup').onchange = e => { S.autoGroup = e.target.checked; try { localStorage.setItem('wftree.autoGroup', S.autoGroup ? '1' : '0'); } catch (_) {} toast(S.autoGroup ? '묶음 자동 편입 켬' : '묶음 자동 편입 끔 · 칸을 끌어도 묶음 소속이 바뀌지 않는다'); };
  const mm = $('#minimap'); let mdrag = false;
  mm.addEventListener('pointerdown', e => { mdrag = true; mm.setPointerCapture(e.pointerId); miniJump(e); });
  mm.addEventListener('pointermove', e => { if (mdrag) miniJump(e); }); mm.addEventListener('pointerup', () => { mdrag = false; });
  $('#btabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'btnFold'){ const f = $('.app').classList.toggle('folded'); b.textContent = f ? '펼치기' : '접기'; applyCam(); return; } showTab(b.dataset.tab); };
  const bottom = $('.bottom');
  bottom.addEventListener('click', e => {
    const t = e.target;
    if (t.dataset.go) focusNode(t.dataset.go);
    if (t.id === 'issAdd'){ const title = $('#issTitle').value.trim(); if (!title) return toast('문제점 제목을 적는다', true); const id = nextId('ISS-', allIds()), nid = $('#issNode').value; mutate(`문제점 ${id} 추가`, () => { S.doc.issues = S.doc.issues || []; const o = {id, severity:$('#issSev').value, title, status:'열림'}; if (nid) o.nodeIds = [nid]; S.doc.issues.push(o); }); }
    if (t.dataset.issDel != null){ const k = +t.dataset.issDel; mutate(`문제점 ${(S.doc.issues[k] || {}).id} 지움`, () => S.doc.issues.splice(k, 1)); }
    if (t.id === 'relAdd'){ const ver = $('#relVer').value.trim(), note = $('#relNote').value.trim(); if (!ver || !note) return toast('판과 내용을 적는다', true); mutate(`개정이력 ${ver} 추가`, () => { S.doc.releaseNotes = S.doc.releaseNotes || []; S.doc.releaseNotes.unshift({date:$('#relDate').value.trim(), version:ver, requester:(S.doc.meta || {}).requester || '', note}); }); }
    if (t.dataset.relDel != null){ const k = +t.dataset.relDel; mutate('개정이력 한 줄 지움', () => S.doc.releaseNotes.splice(k, 1)); }
  });
  bottom.addEventListener('change', e => { const t = e.target; if (t.dataset.issStatus != null){ const k = +t.dataset.issStatus; mutate(`문제점 ${S.doc.issues[k].id} 상태 ${t.value || '(없음)'}`, () => { if (t.value) S.doc.issues[k].status = t.value; else delete S.doc.issues[k].status; }); } });
  const pn = $('#panel');
  pn.addEventListener('change', e => { const f = e.target.dataset.f; if (f) commitField(f, e.target); });
  pn.addEventListener('input', e => { if ((e.target.tagName || '').toLowerCase() === 'textarea') fitPanelField(e.target); });
  pn.addEventListener('keydown', e => {
    const el = e.target;
    if (e.key === 'Enter' && !e.shiftKey && (el.tagName || '').toLowerCase() === 'textarea' && el.dataset.oneline){
      e.preventDefault(); el.blur();
    }
  });
  if (typeof ResizeObserver !== 'undefined'){
    const ro = new ResizeObserver(() => fitPanelFields(pn));
    ro.observe(pn);
  }
  pn.addEventListener('click', e => {
    const id = e.target.id, s = S.sel;
    if (id === 'delSel') deleteSel();
    if (id === 'annAdd') mutate(`${s.id} 주석 달기`, () => { targetFor(s.id, 'annotation').annotation = {text:'주석을 적는다.', side:'right', collapsed:false, w:220, h:120}; });
    if (id === 'annReset') mutate(`${s.id} 주석을 기본 자리로`, () => { const an_ = objTarget(s.id, 'annotation'); delete an_.dx; delete an_.dy; });
    if (id === 'annRemove') mutate(`${s.id} 주석 지움`, () => { delete targetFor(s.id, 'annotation').annotation; });
    if (id === 'clearColor') mutate(`${s.id} 색 지움`, () => { const st_ = objTarget(s.id, 'style'); delete st_.color; });
    if (id === 'openSub') openSubflow(s.id);
  });
  document.addEventListener('focusin', e => { const el = e.target; if (el && el.dataset && /^(INPUT|TEXTAREA)$/.test(el.tagName)) el.dataset.v0 = el.value; });
  document.addEventListener('change', e => { const el = e.target; if (el && el.dataset && /^(INPUT|TEXTAREA)$/.test(el.tagName)) el.dataset.v0 = el.value; }, true);
  document.addEventListener('keydown', e => {
    if (!$('#modal').hidden){ if (e.key === 'Escape'){ $('#modal').hidden = true; } return; }
    const tag = (e.target.tagName || '').toLowerCase(); let typing = tag === 'input' || tag === 'textarea' || tag === 'select';
    const k = e.key.toLowerCase();
    const undoKey = (e.ctrlKey || e.metaKey) && !e.altKey && (k === 'z' || k === 'y');
    /* 글을 치다 만 입력칸만 그 칸의 글 되돌리기에 맡긴다. 고르기·체크·버튼, 또는 아직 고친 게 없는 입력칸이면 앱 실행취소·다시 실행으로 간다. */
    if (undoKey && typing){ const el = e.target, textual = tag === 'textarea' || (tag === 'input' && !/^(checkbox|radio|button|range|color|file)$/.test(el.type)); if (!textual || el.value === el.dataset.v0) typing = false; }
    if (undoKey && !typing){
      e.preventDefault(); if (k === 'y' || e.shiftKey) redo(); else undo(); return;
    }
    if ((e.ctrlKey || e.metaKey) && k === 'z' && !e.shiftKey){ if (typing) return; }
    else if ((e.ctrlKey || e.metaKey) && (k === 'y' || (k === 'z' && e.shiftKey))){ if (typing) return; }
    else if ((e.ctrlKey || e.metaKey) && k === 's'){ e.preventDefault(); saveDoc(e.shiftKey); }
    else if ((e.ctrlKey || e.metaKey) && k === 'o'){ e.preventDefault(); openDoc(); }
    else if (S.ov && !typing && (e.key === 'Delete' || e.key === 'Backspace')){ e.preventDefault(); }
    else if (!typing && (e.key === 'Delete' || e.key === 'Backspace')){ e.preventDefault(); deleteSel(); }
    else if (!typing && e.key === 'Escape'){ S.sel = null; S.multi.clear(); S.focus = null; renderAll(); }
  });
  window.addEventListener('resize', () => { syncChrome(); applyCam(); fitPanelFields(); });
  $('#world').addEventListener('click', e => { const l = e.target.closest('.lk'); if (l) return linkClick(l, e); const sh = e.target.closest('.nb.share'); if (sh) linkClick(sh, e); });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('#popMenu')) closePop(); }, true);
  window.addEventListener('beforeunload', e => { if (S.dirty && !HOST){ e.preventDefault(); e.returnValue = ''; } });
  bindLinks(); bindOverview(); bindFocusBar(); initHint(); initHost();
}
function setTool(t){ S.tool = t; $('#toolSelect').classList.toggle('on', t === 'select'); $('#toolHand').classList.toggle('on', t === 'hand'); $('#canvas').classList.toggle('hand', t === 'hand'); }
function init(){
  try { S.autoGroup = localStorage.getItem('wftree.autoGroup') !== '0'; } catch (e) {}
  loadChrome(); bind(); setTool('select'); syncChrome();
  if ($('#appBuild')) $('#appBuild').textContent = 'v' + APP_BUILD;

  let theme = null; try { theme = localStorage.getItem(LS_THEME); } catch (e) {}
  try { const cb = localStorage.getItem(LS_COLOR); if (cb === 'kind' || cb === 'status') S.colorBy = cb; } catch (e) {}
  if ($('#colorBy')) $('#colorBy').value = S.colorBy;
  let restored = false;
  const a = readAutosaveLS();
  if (a && a.doc){ applyAutosave(a, '자동 저장본'); restored = true; }
  if (!restored){
    loadDoc(JSON.parse($('#sampleDoc').textContent), '예시 문서');
    idbOp('readonly', st => st.get('auto')).then(b => {
      if (b && b.doc && !S.dirty && (S.doc.nodes || []).length === (JSON.parse($('#sampleDoc').textContent).nodes || []).length){
        /* 로컬스토리지가 비었을 때만 기기 저장소 본으로 연다. 이미 사용자가 손을 댄 뒤에는 덮지 않는다. */
      }
      if (b && b.doc && !window.__WFTREE_SKIP_IDB){
        const sampleTitle = (JSON.parse($('#sampleDoc').textContent).meta || {}).project;
        const stillSample = !S.dirty && (S.doc.meta || {}).project === sampleTitle && !S.fileLabel;
        if (stillSample){ applyAutosave(b, '자동 저장본(기기 저장소)'); S.dirty = true; updateTitle(); renderAll(); $('#autosaveState').textContent = '자동 저장본에서 열었다'; }
      }
    }).catch(() => {});
  }
  setTheme(theme || (S.doc.meta || {}).theme || 'dark', false);
  if (restored) S.dirty = true; updateTitle();
  renderAll(); $('#autosaveState').textContent = restored ? '자동 저장본에서 열었다' : '자동 저장 켜짐';
}
/*EXT*/
window.__wf = { buildOverviewScene, sceneCanvas, sceneSVG, enterOverview, get ov(){ return S.ov; }, get focus(){ return S.focus; }, get dirty(){ return S.dirty; }, get fileLabel(){ return S.fileLabel; }, get lastPdf(){ return S.lastPdf; }, jumpTo, linkPills, viewOnlyHTML, buildScene, get doc(){ return S.doc; }, get viewId(){ return S.viewId; }, get sel(){ return S.sel; }, get cam(){ return cam(); }, get undoLen(){ return S.undo.length; }, integrity, view:() => view(), eff:id => eff(placeOf(id)), scanDoc:d => scanDoc(d || S.doc), get runs(){ return S.runs; }, get flt(){ return S.flt; }, get lastScene(){ return S.lastScene; }, get multi(){ return Array.from(S.multi); }, overlaps:vid => overlaps(vid), toMermaid:() => toMermaid(view()), buildSVG:() => sceneSVG(buildScene(view()), 1), get colorBy(){ return S.colorBy; }, setColorBy:(m, p)=>setColorBy(m, p !== false), statusKey, nodePaint, viewStatusCounts, cssVar, statusOf, get build(){ return APP_BUILD; }, showUpdateBar:() => { const b = $('#updBar'); if (b) b.hidden = false; }, get chrome(){ return S.chrome; }, startTitleEdit, startDescEdit, startBodyEdit, startAnnEdit, startGroupTitleEdit, startEdgeLabelEdit, startViewTitleEdit, startInlineEdit, applyChrome, saveChrome, loadChrome, get pinch(){ return !!S.pinch; }, get ptrCount(){ return S.ptrs.size; }, syncChrome, togglePanel, closeDrawers, isTouchUi, isCompactLayout, idbGet:() => idbOp('readonly', st => st.get('auto')) };
init();
})();
