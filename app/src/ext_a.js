/* ===== 확장 A: 보기 나무, 보기 사이 연결, 종류 메뉴, 저장·열기 입출력 ===== */
const HOST = window.wftreeHost || null;
const viewById = id => (S.doc.views || []).find(v => v.id === id);
function viewLabel(v){
  let t = String((v && v.title) || '').trim(); const p = String((S.doc.meta || {}).project || '').trim();
  if (p && t === p) t = '';
  else if (p && t.startsWith(p) && t.length > p.length) t = t.slice(p.length).replace(/^[\s·—–\-:|/]+/, '').trim();
  else { const parts = t.split(/\s+[—–-]\s+/); if (p && parts.length > 1 && (p.includes(parts[0]) || parts[0].includes(p))) t = parts.slice(1).join(' — ').trim(); }
  return t || (v && (v.type || v.id)) || '';
}
const kindOnly = (label, kind) => label === kind ? '' : kind;
const viewKind = v => (v && v.type === '시스템 구조도') ? '구조도' : ((v && v.type) || '보기');

/* ---------- 보기 사이 연결 (node.links[{view,nodeId,label}]) ---------- */
function linkMap(){
  if (S._lmDoc === S.doc && S._lmRev === S.rev && S._lm) return S._lm;
  const out = {}, back = {}, by = {};
  for (const n of S.doc.nodes || []){
    if (!Array.isArray(n.links)) continue;
    n.links.forEach((l, i) => {
      if (!isObj(l) || !l.view || !l.nodeId) return;
      const o = {i, from:n.id, view:l.view, nodeId:l.nodeId, label:l.label || ''};
      (out[n.id] = out[n.id] || []).push(o); (back[l.nodeId] = back[l.nodeId] || []).push(o);
    });
  }
  for (const id in out) (by[id] = by[id] || {out:[], back:[]}).out = out[id];
  for (const id in back) (by[id] = by[id] || {out:[], back:[]}).back = back[id];
  S._lm = {out, back, by}; S._lmDoc = S.doc; S._lmRev = S.rev; return S._lm;
}
function linkTargetLabel(l){ const tn = canonOf(l.nodeId); return l.label || (tn && tn.title) || l.nodeId; }
/* 카드 아래 띠에 넣을 알약 목록 (화면·내보내기 공통) */
function linkPills(id){
  const lk = linkMap().by[id]; if (!lk) return [];
  const pills = [];
  for (const l of lk.out){ const tv = viewById(l.view); pills.push({kind:'out', text:`↗ ${tv ? viewLabel(tv) : l.view}: ${linkTargetLabel(l)}`, from:id, i:l.i, view:l.view, nodeId:l.nodeId, ok:!!(tv && (tv.nodes || []).some(p => p.id === l.nodeId))}); }
  const groups = {};
  for (const l of lk.back){ const sv = viewsWith(l.from)[0]; const key = sv ? sv.id : '?'; (groups[key] = groups[key] || {view:sv, ids:[]}).ids.push(l.from); }
  for (const key in groups){ const g = groups[key]; pills.push({kind:'back', text:`← 쓰이는 곳: ${g.view ? viewLabel(g.view) : '?'} ${g.ids.join('·')}`, to:id, view:key, ids:g.ids}); }
  return pills;
}
function linkStripHTML(id){
  const pills = linkPills(id); if (!pills.length) return '';
  const shown = pills.slice(0, 2).map(p => p.kind === 'out'
    ? `<span class="lk out${p.ok ? '' : ' bad'}" data-lk="out" data-from="${esc(p.from)}" data-i="${p.i}" title="${esc(p.ok ? '누르면 연결된 보기로 이동' : '연결 대상이 없다')}">${esc(p.text)}</span>`
    : `<span class="lk back" data-lk="back" data-to="${esc(p.to)}" data-v="${esc(p.view)}" title="누르면 이 칸을 쓰는 칸으로 이동">${esc(p.text)}</span>`).join('');
  return `<div class="nlinks">${shown}${pills.length > 2 ? `<span class="lk more" title="${esc(pills.slice(2).map(p => p.text).join(' / '))}">+${pills.length - 2}</span>` : ''}</div>`;
}
function centerOn(id){
  const p = placeOf(id); if (!p) return; const n = eff(p), r = $('#canvas').getBoundingClientRect(), c = cam();
  c.fresh = false; c.x = r.width / 2 - (n.x + n._w / 2) * c.z; c.y = r.height / 2 - (n.y + n._h / 2) * c.z; applyCam();
}
function jumpTo(vid, nid, why){
  const v = viewById(vid); if (!v) return toast('연결된 보기가 없다', true);
  if (!(v.nodes || []).some(p => p.id === nid)) return toast(`그 보기에 칸 ${nid}가 없다`, true);
  S.back.push({viewId:S.viewId, sel:(S.sel && S.sel.k === 'node') ? S.sel.id : null, ov:!!S.ov});
  S.ov = false; S.viewId = vid; S.sel = {k:'node', id:nid}; S.multi.clear(); S.sim = null; renderAll(); centerOn(nid);
  const el = document.querySelector(`.node[data-id="${CSS.escape(nid)}"]`); if (el){ el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 2800); }
  toast(why || `'${viewLabel(v)}'의 ${nid}로 왔다 · 왼쪽 위 '돌아가기'`);
}
function linkClick(el, ev){
  if (el.dataset.lk === 'out'){
    const n = canonOf(el.dataset.from), l = n && (n.links || [])[+el.dataset.i]; if (!l) return;
    return jumpTo(l.view, l.nodeId, `${el.dataset.from} → '${viewLabel(viewById(l.view))}'의 ${linkTargetLabel(l)}`);
  }
  if (el.dataset.lk === 'back'){
    const ids = (linkMap().by[el.dataset.to] || {back:[]}).back.filter(b => { const sv = viewsWith(b.from)[0]; return (sv ? sv.id : '?') === el.dataset.v; }).map(b => b.from);
    const go = id => { const sv = viewsWith(id)[0]; if (sv) jumpTo(sv.id, id, `${el.dataset.to}를 쓰는 칸 ${id}로 왔다 · 왼쪽 위 '돌아가기'`); };
    if (ids.length === 1) return go(ids[0]);
    const r = el.getBoundingClientRect(); return popMenu(r.left, r.bottom + 4, ids.map(id => ({key:id, label:`${id} · ${(canonOf(id) || {}).title || ''}`})), go, '이 칸을 쓰는 칸');
  }
  if (el.classList.contains('share')){
    const node = el.closest('.node'), id = node && node.dataset.id; if (!id) return;
    const vs = viewsWith(id).filter(v => v.id !== S.viewId); if (!vs.length) return;
    const go = vid => jumpTo(vid, id, `공유 칸 ${id}: '${viewLabel(viewById(vid))}'에서 같은 칸을 열었다`);
    if (vs.length === 1) return go(vs[0].id);
    const r = el.getBoundingClientRect(); popMenu(r.left, r.bottom + 4, vs.map(v => ({key:v.id, label:`${viewLabel(v)} · ${viewKind(v)}`})), go, '같은 칸이 있는 보기');
  }
}

/* ---------- 팝업 메뉴 ---------- */
function popMenu(x, y, items, onPick, title){
  let m = $('#popMenu'); if (!m){ m = document.createElement('div'); m.id = 'popMenu'; m.className = 'menu pop'; m.setAttribute('role', 'menu'); document.body.appendChild(m); }
  m.innerHTML = (title ? `<div class="mtitle">${esc(title)}</div>` : '') + items.map(it => it.sep ? `<div class="msep">${esc(it.sep)}</div>` : `<button type="button" data-pick="${esc(it.key)}">${it.icon || ''}<span>${esc(it.label)}</span>${it.hint ? `<em>${esc(it.hint)}</em>` : ''}</button>`).join('');
  m.hidden = false; const w = m.offsetWidth, h = m.offsetHeight;
  m.style.left = Math.max(6, Math.min(x, window.innerWidth - w - 6)) + 'px'; m.style.top = Math.max(6, Math.min(y, window.innerHeight - h - 6)) + 'px';
  m.onclick = e => { const b = e.target.closest('[data-pick]'); if (!b) return; m.hidden = true; onPick(b.dataset.pick); };
}
function closePop(){ const m = $('#popMenu'); if (m) m.hidden = true; }
function openInsertMenu(btn){
  const eid = btn.dataset.plus, r = btn.getBoundingClientRect(), arch = (view().type || '').includes('구조');
  const flow = ['ai', 'human', 'review', 'condition', 'gate', 'wait', 'output', 'subflow'], st = ['store', 'service', 'device'];
  const mk = k => { const ti = typeInfo(k); return {key:k, label:ti.label, icon:`<i style="color:${tagColor(ti)}">${icon(ti.icon, 14)}</i>`}; };
  const items = [{sep:'이 선 가운데에 끼울 칸'}].concat((arch ? st.concat(flow) : flow.concat(st)).map(mk));
  const cts = customTypes(); if (cts.length) items.push({sep:'사용자 정의'}, ...cts.map(c => mk(c.id)));
  popMenu(r.left - 20, r.bottom + 6, items, k => insertOnEdge(eid, k));
}

/* ---------- 왼쪽 나무: 문서(뿌리) → 보기(가지) ---------- */
function docProgress(){
  const nodes = S.doc.nodes || [], m = S.doc.meta || {}, st = n => (n.props || {}).status;
  const denom = nodes.filter(n => st(n) !== '다음').length, done = nodes.filter(n => st(n) === '완료').length;
  return {done, denom, pct:denom ? Math.round(done / denom * 100) : 0, design:m.docKind === 'design',
    tent:nodes.filter(n => st(n) === '잠정 채택').length, unv:nodes.filter(n => (n.props || {}).evidence === '근거 미확인').length,
    und:nodes.filter(n => Array.isArray((n.props || {}).badges) && n.props.badges.includes('미정')).length};
}
function viewStats(x){
  const ids = (x.nodes || []).map(p => p.id), others = (S.doc.views || []).filter(o => o !== x);
  const shared = ids.filter(id => others.some(o => (o.nodes || []).some(q => q.id === id))).length;
  const lm = linkMap(); let links = 0;
  for (const from in lm.out) for (const l of lm.out[from]){ if (ids.includes(from) || l.view === x.id) links++; }
  return {shared, links, nodes:ids.length, prog:viewProgress(x)};
}
function renderTree(){
  const m = S.doc.meta || {}, views = S.doc.views || [], dp = docProgress(), lm = linkMap();
  const linkTotal = Object.values(lm.out).reduce((a, x) => a + x.length, 0);
  const prog = dp.design ? `잠정 ${dp.tent} · 근거 미확인 ${dp.unv} · 미정 ${dp.und}` : `완료 ${dp.done}/${dp.denom}`;
  $('#docCard').innerHTML = `<div class="t">${icon('layers', 14)}<span>${esc(m.project || '제목 없음')}</span></div><div class="s">${esc(m.version || '')}${m.version ? ' · ' : ''}${m.stage === '확정' ? '확정' : '초안'} · 문서(파일) 1개</div><div class="s2">보기 ${views.length} · 칸 ${(S.doc.nodes || []).length} · 보기 간 연결 ${linkTotal}</div><div class="s2">${esc(prog)}</div>`;
  $('#docCard').title = `이 문서 파일 하나가 아래 보기들을 모두 담는다. 보기는 같은 칸을 다른 시점으로 보여 준다.`;
  const allRow = views.length > 1 ? `<button type="button" data-view="__all__" class="vrow vall${S.ov ? ' on' : ''}" title="흐름도와 구조도를 한 화면에 놓고, 보기 사이 연결을 점선 다리로 본다"><span class="vbr"></span><span class="vtop">${icon('layers', 13)}<span class="vn">전체 보기</span><span class="vk">한 화면</span></span><span class="vm">보기 ${views.length}개를 나란히 · 연결 ${linkTotal}건을 점선으로</span></button>` : '';
  $('#viewList').innerHTML = allRow + views.map((x, i) => {
    const s = viewStats(x), last = i === views.length - 1;
    return `<button type="button" data-view="${esc(x.id)}" class="vrow${!S.ov && x.id === S.viewId ? ' on' : ''}${last ? ' last' : ''}" title="문서 '${esc(m.project || '')}'의 보기 · 공유 ${s.shared}칸은 다른 보기와 함께 쓰는 칸 · 연결 ${s.links}건은 이 보기와 다른 보기를 잇는 링크"><span class="vbr"></span><span class="vtop">${icon(x.type === '시스템 구조도' ? 'server' : 'branch', 13)}<span class="vn">${esc(viewLabel(x))}</span>${kindOnly(viewLabel(x), viewKind(x)) ? `<span class="vk">${esc(viewKind(x))}</span>` : ''}<span class="vs">${dp.design ? '' : `${s.prog.done}/${s.prog.denom}`}</span></span><span class="vm">칸 ${s.nodes} · 공유 ${s.shared}칸 · 다른 보기와 연결 ${s.links}건</span></button>`;
  }).join('') + '<button type="button" id="addView2" class="vadd"><span class="vbr"></span>+ 보기 추가</button>';
}

/* ---------- 패널: 연결 편집 ---------- */
function linksPanelHTML(id){
  const n = canonOf(id); if (!n) return '';
  const lm = linkMap().by[id] || {out:[], back:[]};
  const rows = lm.out.map(l => { const tv = viewById(l.view); return `<div class="lkrow"><span class="lt">↗ ${esc(tv ? viewLabel(tv) : l.view)} · ${esc(l.nodeId)}${l.label ? ' · ' + esc(l.label) : ''}</span><button class="btn sm" type="button" data-lkgo="${l.i}">가기</button><button class="btn sm danger" type="button" data-lkdel="${l.i}">삭제</button></div>`; }).join('');
  const back = lm.back.map(b => { const sv = viewsWith(b.from)[0]; return `<div class="lkrow"><span class="lt">← ${esc(sv ? viewLabel(sv) : '?')} · ${esc(b.from)} · ${esc((canonOf(b.from) || {}).title || '')}</span><button class="btn sm" type="button" data-lkback="${esc(b.from)}">가기</button></div>`; }).join('');
  const vopts = (S.doc.views || []).map(v => `<option value="${esc(v.id)}">${esc(viewLabel(v))} (${esc(viewKind(v))})</option>`).join('');
  const first = (S.doc.views || []).find(v => v.id !== S.viewId) || (S.doc.views || [])[0];
  const nopts = first ? (first.nodes || []).filter(p => p.id !== id).map(p => `<option value="${esc(p.id)}">${esc(p.id)} · ${esc((canonOf(p.id) || {}).title || '')}</option>`).join('') : '';
  return `<div class="fsec">다른 보기와 연결</div><div class="note-line">이 칸을 누르면 다른 보기의 어떤 칸으로 갈지 정한다. 카드에 '↗' 띠가 붙고, 가는 쪽 칸에는 '←' 띠가 붙는다.</div>${rows || '<div class="note-line">나가는 연결 없음</div>'}${back}`
    + `<div class="lkadd"><select id="lkView" aria-label="연결할 보기">${vopts}</select><select id="lkNode" aria-label="연결할 칸">${nopts}</select><input id="lkLabel" placeholder="표시 이름 (비우면 칸 이름)"><button class="btn sm" type="button" id="lkAdd">연결 추가</button></div>`;
}
function fillLkNodes(){
  const vs = $('#lkView'), ns = $('#lkNode'); if (!vs || !ns || !S.sel) return; const v = viewById(vs.value);
  ns.innerHTML = ((v && v.nodes) || []).filter(p => p.id !== S.sel.id).map(p => `<option value="${esc(p.id)}">${esc(p.id)} · ${esc((canonOf(p.id) || {}).title || '')}</option>`).join('');
}
function bindLinks(){
  const pn = $('#panel');
  pn.addEventListener('change', e => { if (e.target.id === 'lkView') fillLkNodes(); });
  pn.addEventListener('click', e => {
    const t = e.target, s = S.sel; if (!s || s.k !== 'node') return;
    if (t.id === 'lkAdd'){
      const view_ = $('#lkView').value, nodeId = $('#lkNode').value, label = $('#lkLabel').value.trim(); if (!view_ || !nodeId) return toast('연결할 보기와 칸을 고른다', true);
      mutate(`${s.id} → ${nodeId} 연결 추가`, () => { const n = canonOf(s.id); n.links = Array.isArray(n.links) ? n.links : []; const o = {view:view_, nodeId}; if (label) o.label = label; n.links.push(o); });
    }
    if (t.dataset.lkdel != null){ const i = +t.dataset.lkdel; mutate(`${s.id} 연결 삭제`, () => { const n = canonOf(s.id); n.links.splice(i, 1); if (!n.links.length) delete n.links; }); }
    if (t.dataset.lkgo != null){ const l = (canonOf(s.id).links || [])[+t.dataset.lkgo]; if (l) jumpTo(l.view, l.nodeId); }
    if (t.dataset.lkback){ const sv = viewsWith(t.dataset.lkback)[0]; if (sv) jumpTo(sv.id, t.dataset.lkback); }
  });
}

/* ---------- 저장·열기 입출력 (브라우저 · Electron 공통) ---------- */
const SAVE_TYPES = {
  json:{ext:'.json', mime:'application/json', desc:'워크플로우 트리 파일 (.wftree.json)'},
  png:{ext:'.png', mime:'image/png', desc:'PNG 그림'}, svg:{ext:'.svg', mime:'image/svg+xml', desc:'SVG 그림'},
  pdf:{ext:'.pdf', mime:'application/pdf', desc:'PDF 문서'}, html:{ext:'.html', mime:'text/html', desc:'보기 전용 HTML'}, mmd:{ext:'.mmd', mime:'text/plain', desc:'Mermaid 글 (손실 있음)'}
};
const pickerOn = () => !HOST && typeof window.showSaveFilePicker === 'function' && (!navigator.webdriver || window.__WFTREE_FORCEPICKER);
function fmtClock(){ const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
function fileName(){ return S.fileLabel || (baseName() + '.wftree.json'); }
function updateTitle(){
  document.title = (S.dirty ? '● ' : '') + (S.fileLabel || '저장 안 한 문서') + ' — 워크플로우 트리 제작기';
  const el = $('#fileState'); if (el){ el.textContent = S.dirty ? '● 저장 안 됨' : (S.savedAt ? `저장됨 ${S.savedAt}` : '파일로 저장 전'); el.className = 'fstate' + (S.dirty ? ' dirty' : ''); el.title = S.fileLabel ? `파일: ${S.filePath || S.fileLabel}` : '아직 파일로 저장하지 않았다. 편집 내용은 자동 저장(브라우저 안)만 된다.'; }
  if (HOST && HOST.setDirty) HOST.setDirty(!!S.dirty, S.fileLabel || '');
}
function noteSaved(kind, where, handle, path){
  if (kind === 'json'){ S.dirty = false; S.savedAt = fmtClock(); S.handle = handle || null; S.filePath = path || null; S.fileLabel = String(where).replace(/ \(받은 파일 폴더\)$/, '').split(/[\\/]/).pop(); updateTitle(); }
  log(`${kind === 'json' ? '저장함' : '내보냄'}: ${where}`); toast(`${kind === 'json' ? '저장했다' : '내보냈다'}: ${where}`);
}
function anchorDownload(name, blob){
  const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = name; a.style.display = 'none'; document.body.appendChild(a); a.click();
  setTimeout(() => a.remove(), 1500); setTimeout(() => URL.revokeObjectURL(url), 180000);
  const t = $('#toast'); t.className = 'toast'; t.hidden = false; t.textContent = '';
  const sp = document.createElement('span'); sp.textContent = `'${name}'을 받는다. 브라우저의 받은 파일 폴더를 본다. `; t.appendChild(sp);
  const l = document.createElement('a'); l.href = url; l.download = name; l.textContent = '안 받아졌으면 여기를 눌러 다시 받기'; l.className = 'dllink'; t.appendChild(l);
  clearTimeout(S.toastTimer); S.toastTimer = setTimeout(() => { t.hidden = true; }, 15000);
}
/* 이름·종류·만드는 함수를 받아 저장한다. 파일 대화상자는 사용자가 누른 직후에 먼저 연다. */
async function saveVia(name, kind, build, opt){
  opt = opt || {}; const T = SAVE_TYPES[kind];
  try {
    if (HOST){
      const blob = await build(), buf = await blob.arrayBuffer();
      const r = await HOST.saveFile({name, kind, data:buf, path:(kind === 'json' && !opt.as) ? (S.filePath || null) : null});
      if (!r || r.canceled){ toast('저장을 취소했다'); return null; }
      noteSaved(kind, r.path, null, r.path); return r.path;
    }
    if (pickerOn()){
      let handle = (kind === 'json' && !opt.as) ? S.handle : null;
      if (!handle){
        try { handle = await window.showSaveFilePicker({suggestedName:name, types:[{description:T.desc, accept:{[T.mime]:[T.ext]}}]}); }
        catch (e){ if (e && e.name === 'AbortError'){ toast('저장을 취소했다'); return null; } handle = null; log('파일 대화상자를 열지 못해 내려받기로 바꾼다: ' + e.message, true); }
      }
      if (handle){
        try { const blob = await build(); const w = await handle.createWritable(); await w.write(blob); await w.close(); noteSaved(kind, handle.name, handle); return handle.name; }
        catch (e){ if (kind === 'json') S.handle = null; throw e; }
      }
    }
    const blob = await build();
    const file = new File([blob], name, {type:T.mime || blob.type || 'application/octet-stream'});
    if (!HOST && navigator.share && navigator.canShare){
      try {
        if (navigator.canShare({files:[file]})){
          await navigator.share({files:[file], title:name});
          noteSaved(kind, name + ' (공유/파일 앱)', null);
          return name;
        }
      } catch (e){
        if (e && e.name === 'AbortError'){ toast('저장을 취소했다'); return null; }
        log('공유 시트를 열지 못해 내려받기로 바꾼다: ' + (e && e.message ? e.message : e), true);
      }
    }
    noteSaved(kind, name + ' (받은 파일 폴더)', null); anchorDownload(name, blob); return name;
  } catch (e){ log(`저장 실패: ${name} · ${e.message}`, true); toast('저장 실패: ' + e.message, true); return null; }
}
function openText(txt, name, extra){
  extra = extra || {};
  try {
    let obj = null; try { obj = JSON.parse(txt); } catch (_) {}
    if (obj) loadDoc(obj, name);
    else { const r = fromMermaid(txt); loadDoc(r.doc, name + ' (Mermaid → wftree)'); autoLayout(r.dir === 'LR' || r.dir === 'RL' ? 'right' : 'down'); S.undo = []; }
    S.fileLabel = obj ? name : null; S.handle = extra.handle || null; S.filePath = extra.path || null; S.dirty = !obj; S.savedAt = obj ? fmtClock() : ''; updateTitle(); scheduleAutosave();
  } catch (err){ log(`불러오기 실패: ${name} · ${err.message}`, true); toast('불러오기 실패: ' + err.message, true); }
}
function preferFileInput(){
  try {
    if (window.__WFTREE_FILEINPUT) return true;
    if (window.matchMedia && matchMedia('(pointer:coarse)').matches) return true;
  } catch (e) {}
  return false;
}
async function openDoc(){
  if (HOST){ const r = await HOST.openFile(); if (r && !r.canceled) openText(r.text, r.name, {path:r.path}); return; }
  if (!preferFileInput() && typeof window.showOpenFilePicker === 'function' && (!navigator.webdriver || window.__WFTREE_FORCEPICKER)){
    try { const [h] = await window.showOpenFilePicker({types:[{description:'워크플로우 트리 · Mermaid', accept:{'application/json':['.json'], 'text/plain':['.mmd', '.md', '.txt']}}]}); const f = await h.getFile(); openText(await f.text(), f.name, {handle:h}); return; }
    catch (e){ if (e && e.name === 'AbortError') return; log('파일 대화상자를 열지 못해 파일 선택 창으로 바꾼다: ' + e.message, true); }
  }
  $('#fileInput').click();
}
