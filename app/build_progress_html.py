#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""3D 설비 프로그램 제작 진행현황 HTML을 만든다.

사용법: python3 /workspace/workflow_tree/projects/build_progress_html.py

원본은 같은 폴더의 3D설비프로그램제작.wftree.json이다. 앱 파일
(/workspace/workflow_tree/app/workflow-tree.html)은 읽기만 하고 덮어쓰지 않는다.
글꼴은 app/fonts/의 Noto Sans KR(OFL) Regular·Bold를 넣어, 인터넷 없이
더블클릭만으로 열리게 한다. 출력은 같은 폴더의 3D설비프로그램제작_진행현황.html.
"""
from __future__ import annotations

import base64
import datetime
import json
import pathlib
import re
import sys
import zoneinfo

HERE = pathlib.Path(__file__).resolve().parent
APP_HTML = pathlib.Path("/workspace/workflow_tree/app/workflow-tree.html")
FONTS = pathlib.Path("/workspace/workflow_tree/app/fonts")
SRC_JSON = HERE / "3D설비프로그램제작.wftree.json"
OUT_HTML = HERE / "3D설비프로그램제작_진행현황.html"

KST = zoneinfo.ZoneInfo("Asia/Seoul")


def status_of(n: dict) -> str:
    return ((n.get("props") or {}).get("status") or "")


def progress_counts(doc: dict) -> dict:
    nodes = doc.get("nodes") or []
    total = len(nodes)
    done = sum(1 for n in nodes if status_of(n) == "완료")
    running = sum(1 for n in nodes if status_of(n) == "진행 중")
    nxt = sum(1 for n in nodes if status_of(n) == "다음")
    blocked = sum(1 for n in nodes if status_of(n) == "막힘")
    wait = sum(1 for n in nodes if status_of(n) == "대기")
    tent = sum(1 for n in nodes if status_of(n) == "잠정 채택")
    started = total - nxt  # 착수분: '다음'만 제외
    return {
        "total": total,
        "done": done,
        "running": running,
        "next": nxt,
        "blocked": blocked,
        "wait": wait,
        "tent": tent,
        "started": started,
        "all_pct": (round(done * 100 / total) if total else 0),
        "started_pct": (round(done * 100 / started) if started else 0),
    }


def font_face(woff: pathlib.Path, weight: int) -> str:
    b64 = base64.b64encode(woff.read_bytes()).decode("ascii")
    return (
        f'@font-face{{font-family:"Noto Sans KR";'
        f'src:url(data:font/woff;base64,{b64}) format("woff");'
        f"font-weight:{weight};font-display:block}}"
    )


def replace_once(text: str, old: str, new: str, label: str) -> str:
    n = text.count(old)
    if n != 1:
        raise SystemExit(f"치환 실패 '{label}': {n}건 (1건이어야 함)")
    return text.replace(old, new, 1)


PROGRESS_CSS = r"""
/* ===== 진행현황 보기 전용 ===== */
html[data-progress="1"] .app{
  grid-template-rows:56px minmax(48px,auto) minmax(0,1fr) 40px;
  grid-template-areas:"top top top" "pbar pbar pbar" "left canvas right" "left bottom right";
}
html[data-progress="1"] .btabs,
html[data-progress="1"] .tabbody{display:none !important}
html[data-progress="1"] #btnNew,
html[data-progress="1"] #btnOpen,
html[data-progress="1"] #btnSave,
html[data-progress="1"] #btnSaveAs,
html[data-progress="1"] #btnStage,
html[data-progress="1"] #viewTabs button.add,
html[data-progress="1"] #addView2,
html[data-progress="1"] .vadd,
html[data-progress="1"] #hintBar,
html[data-progress="1"] #progress,
html[data-progress="1"] #btnUndo,
html[data-progress="1"] #btnRedo,
html[data-progress="1"] #btnDelete,
html[data-progress="1"] #btnAlignRow,
html[data-progress="1"] #btnAlignCol,
html[data-progress="1"] #btnSnap,
html[data-progress="1"] #layoutDir,
html[data-progress="1"] #btnLayout,
html[data-progress="1"] #simGate,
html[data-progress="1"] #btnSim,
html[data-progress="1"] #btnSimClear,
html[data-progress="1"] label.tgl,
html[data-progress="1"] #fileState,
html[data-progress="1"] #autosaveState{display:none !important}
html[data-progress="1"] .doc-name{max-width:280px}
html[data-progress="1"] .minidock{position:static;margin-top:12px}
html[data-progress="1"] #right input,
html[data-progress="1"] #right textarea,
html[data-progress="1"] #right select,
html[data-progress="1"] #right button{pointer-events:none;opacity:.95}
html[data-progress="1"] .badge-ro{
  height:22px;padding:0 8px;border-radius:8px;border:1px solid var(--accent);
  background:var(--accentSoft);color:var(--accent);font-size:11px;font-weight:700;
  display:inline-flex;align-items:center;white-space:nowrap
}
#statusBar{
  grid-area:pbar;display:flex;align-items:center;gap:14px;padding:6px 14px;
  background:var(--top);border-bottom:1px solid var(--line);min-width:0;overflow:hidden
}
#statusBar .legend{display:flex;align-items:center;gap:8px;flex:0 0 auto}
#statusBar .lg{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:600;color:var(--ink2);white-space:nowrap}
#statusBar .lg i{width:10px;height:10px;border-radius:3px;display:inline-block;border:1px solid transparent;flex:0 0 auto}
#statusBar .lg-done i{background:var(--done);border-color:var(--done)}
#statusBar .lg-run i{background:var(--run);border-color:var(--run)}
#statusBar .lg-next i{background:color-mix(in srgb,var(--muted) 55%,var(--card));border-color:var(--line2)}
#statusBar .lg-block i{background:var(--block);border-color:var(--block)}
#statusBar .lg-wait i{background:var(--card);border-color:var(--line2)}
#statusBar .lg-tent i{background:var(--accentSoft);border-color:var(--accent)}
#statusBar .bars{display:flex;align-items:center;gap:16px;flex:1 1 auto;min-width:0;overflow:hidden}
#statusBar .bar-block{display:flex;align-items:center;gap:7px;font-size:11px;color:var(--muted);white-space:nowrap;min-width:0}
#statusBar .bar-block b{color:var(--ink)}
#statusBar .bar-block .bar{width:90px;height:8px;border-radius:99px;background:var(--btn);border:1px solid var(--line);overflow:hidden;flex:0 0 auto}
#statusBar .bar-block .bar>i{display:block;height:100%;background:var(--done);border-radius:99px}
#statusBar .bar-block.all b{color:var(--ink)}
#statusBar .bar-block.started b{color:var(--done)}
#statusBar .hint{font-size:10px;color:var(--muted);white-space:nowrap}
#statusBar .updated{margin-left:auto;font-size:11px;color:var(--muted);white-space:nowrap;flex:0 0 auto}
@media (max-width: 1500px){
  #statusBar{flex-wrap:wrap;height:auto;row-gap:4px;padding-top:5px;padding-bottom:5px}
  #statusBar .updated{margin-left:0}
  #statusBar .hint{display:none}
}

"""

PROGRESS_BOOT = r"""
(function(){
  const P = window.__PROGRESS__;
  if (!P) return;
  document.documentElement.setAttribute('data-progress', '1');
  document.title = (P.project || '진행현황') + ' · 진행현황';

  function hideLeftExtras(){
    const left = document.getElementById('left');
    if (!left) return;
    const secs = [...left.querySelectorAll('.sec')];
    secs.forEach(sec => {
      const t = (sec.textContent || '').trim();
      if (/^칸 상자|^사용자 정의|^보조$|^공유 칸/.test(t)) {
        let n = sec.nextElementSibling;
        sec.hidden = true;
        while (n && !n.classList.contains('sec') && !n.classList.contains('minidock')) {
          const nx = n.nextElementSibling;
          n.hidden = true;
          n = nx;
        }
      }
    });
    const share = left.querySelector('.share'); if (share) share.hidden = true;
    const ct = left.querySelector('.ctform'); if (ct) ct.hidden = true;
  }

  function buildBar(){
    if (document.getElementById('statusBar')) return;
    const app = document.querySelector('.app');
    const bar = document.createElement('div');
    bar.id = 'statusBar';
    const c = P.counts;
    bar.innerHTML =
      '<div class="legend" aria-label="상태 범례">' +
        '<span class="lg lg-done"><i></i>완료</span>' +
        '<span class="lg lg-run"><i></i>진행 중</span>' +
        '<span class="lg lg-next"><i></i>다음</span>' +
        '<span class="lg lg-block"><i></i>막힘</span>' +
        '<span class="lg lg-wait"><i></i>대기</span>' +
        '<span class="lg lg-tent"><i></i>잠정 채택</span>' +
      '</div>' +
      '<div class="bars">' +
        '<div class="bar-block all" title="다음 항목까지 분모에 넣은 전체 진행률">' +
          '<span>전체 기준 <b>' + c.done + ' / ' + c.total + '</b></span>' +
          '<span class="bar"><i style="width:' + c.all_pct + '%"></i></span>' +
          '<span>' + c.all_pct + '%</span>' +
        '</div>' +
        '<div class="bar-block started" title="상태 다음을 빼고 센, 이미 착수한 항목 기준">' +
          '<span>현재 착수분 기준 <b>' + c.done + ' / ' + c.started + '</b></span>' +
          '<span class="bar"><i style="width:' + c.started_pct + '%"></i></span>' +
          '<span>' + c.started_pct + '%</span>' +
        '</div>' +
        '<span class="hint">착수분은 ‘다음’을 빼고 센 값이다.</span>' +
      '</div>' +
      '<div class="updated">마지막 갱신: ' + P.updated + '</div>';
    const top = app && app.querySelector('.top');
    if (top && top.parentNode) top.insertAdjacentElement('afterend', bar);
    else if (app) app.insertBefore(bar, app.firstChild);
  }

  function markReadonly(){
    const actions = document.querySelector('.actions');
    if (actions && !document.querySelector('.badge-ro')) {
      const b = document.createElement('span');
      b.className = 'badge-ro';
      b.textContent = '보기 전용';
      b.title = '이 파일은 진행상황을 공유하는 보기 전용입니다. 고치려면 .wftree.json을 고친 뒤 build_progress_html.py로 HTML을 다시 만듭니다.';
      actions.insertBefore(b, actions.firstChild);
    }
    hideLeftExtras();
  }

  buildBar();
  markReadonly();
  const hint = document.getElementById('hintBar'); if (hint) hint.hidden = true;
})();
"""


def build() -> None:
    if not APP_HTML.is_file():
        raise SystemExit(f"앱 파일이 없다: {APP_HTML}")
    if not SRC_JSON.is_file():
        raise SystemExit(f"원본 JSON이 없다: {SRC_JSON}")
    doc = json.loads(SRC_JSON.read_text(encoding="utf-8"))
    if doc.get("format") != "wftree":
        raise SystemExit("원본이 wftree 형식이 아니다")
    counts = progress_counts(doc)
    now = datetime.datetime.now(KST)
    updated = now.strftime("%Y-%m-%d %H:%M") + " (KST)"

    html = APP_HTML.read_text(encoding="utf-8")
    if "/* ===== 진행현황 보기 전용 ===== */" in html:
        raise SystemExit("원본 앱 HTML에 진행현황 표시가 들어 있다. 앱 파일을 덮어쓰면 안 된다.")

    # 글꼴: 파일 URL을 data URI로 바꿔 단일 파일로 연다. Medium은 Regular에 맡긴다.
    reg = FONTS / "NotoSansKR-Regular.woff"
    bold = FONTS / "NotoSansKR-Bold.woff"
    if not reg.is_file() or not bold.is_file():
        raise SystemExit(f"글꼴이 없다: {FONTS}")
    faces = font_face(reg, 400) + font_face(bold, 700)
    html = replace_once(
        html,
        '@font-face{font-family:"Noto Sans KR";src:url("fonts/NotoSansKR-Regular.woff") format("woff");font-weight:400;font-display:block}\n'
        '@font-face{font-family:"Noto Sans KR";src:url("fonts/NotoSansKR-Medium.woff") format("woff");font-weight:500;font-display:block}\n'
        '@font-face{font-family:"Noto Sans KR";src:url("fonts/NotoSansKR-Bold.woff") format("woff");font-weight:700;font-display:block}',
        faces,
        "font-face 3개",
    )

    # 프로젝트 JSON으로 교체
    m = re.search(r'<script type="application/json" id="sampleDoc">.*?</script>', html, re.S)
    if not m:
        raise SystemExit("sampleDoc 자리를 찾지 못했다")
    sample_txt = json.dumps(doc, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    html = html[: m.start()] + f'<script type="application/json" id="sampleDoc">{sample_txt}</script>' + html[m.end() :]

    # 제목
    project = (doc.get("meta") or {}).get("project") or "3D 설비 프로그램 제작"
    html = replace_once(html, "<title>워크플로우 트리 제작기</title>", f"<title>{project} · 진행현황</title>", "title")
    html = html.replace('<html lang="ko"', '<html lang="ko" data-progress="1"', 1)

    # CSS 추가: 헤드의 실제 스타일시트(첫 </style>)에만 넣는다.
    # 맨 끝 </style>은 보기 전용 내보내기 템플릿 문자열이므로 건드리면 안 된다.
    style_end = html.find("</style>")
    if style_end < 0:
        raise SystemExit("</style>가 없다")
    head_after = html[style_end:style_end+30]
    if "</head>" not in head_after and "</style>" not in html[style_end:style_end+40]:
        raise SystemExit(f"첫 </style> 뒤에 head가 아니다: {head_after!r}")
    html = html[:style_end] + "\n" + PROGRESS_CSS + html[style_end:]

    # localStorage가 앱 자동저장과 섞이지 않게, 이 파일은 복원·저장하지 않는다.
    # 저장 키 줄은 판마다 키가 늘 수 있어(ipad 판에서 LS_CHROME 추가) 정규식으로 한 줄을 찾아 바꾼다.
    _ls_hits = re.findall(r"const LS_THEME = 'wftree\.theme',[^\n]*?;", html)
    if len(_ls_hits) != 1:
        raise SystemExit(f"치환 실패 'localStorage 키': {len(_ls_hits)}건 (1건이어야 함)")
    _ls_new = (_ls_hits[0]
        .replace("'wftree.theme'", "'wftree.progress.theme'")
        .replace("'wftree.autosave'", "'wftree.progress.autosave.disabled'")
        .replace("'wftree.colorBy'", "'wftree.progress.colorBy'")
        .replace("'wftree.chrome'", "'wftree.progress.chrome'"))
    html = html.replace(_ls_hits[0], _ls_new, 1)
    html = replace_once(
        html,
        "  const a = readAutosaveLS();\n"
        "  if (a && a.doc){ applyAutosave(a, '자동 저장본'); restored = true; }",
        "  /* 진행현황 HTML은 자동 저장본을 읽지 않는다 */",
        "autosave 복원",
    )
    html = replace_once(
        html,
        "    loadDoc(JSON.parse($('#sampleDoc').textContent), '예시 문서');",
        "    loadDoc(JSON.parse($('#sampleDoc').textContent), '3D설비프로그램제작.wftree.json');",
        "loadDoc 이름",
    )
    # 화면 선호 키(autoGroup·hint·ovDir)도 앱과 섞이지 않게 진행현황 전용 이름으로 바꾼다.
    for _k in ("autoGroup", "hint", "ovDir"):
        _old = f"'wftree.{_k}'"
        if _old not in html:
            raise SystemExit(f"치환 실패 '선호 키 {_k}': 0건")
        html = html.replace(_old, f"'wftree.progress.{_k}'")
    # 기기 저장소(IndexedDB) 자동 저장본도 읽지 않는다(ipad 판부터 생김).
    html = replace_once(
        html,
        "if (b && b.doc && !window.__WFTREE_SKIP_IDB){",
        "if (b && b.doc && !window.__WFTREE_SKIP_IDB && document.documentElement.getAttribute('data-progress') !== '1'){",
        "IDB 복원 끄기",
    )
    html = replace_once(
        html,
        "function mutate(label, fn){ pushUndo(); fn(); changed(label); }",
        "function mutate(label, fn){ if (document.documentElement.getAttribute('data-progress') === '1'){ toast('이 파일은 보기 전용이다. 상태를 바꾸려면 .wftree.json을 고친 뒤 진행현황 HTML을 다시 만든다.', true); return; } pushUndo(); fn(); changed(label); }",
        "mutate 보기전용",
    )
    html = replace_once(
        html,
        "function startMut(){ if (!S.drag.started){ S.drag.started = true; pushUndo(); } }",
        "function startMut(){ if (document.documentElement.getAttribute('data-progress') === '1') return; if (!S.drag.started){ S.drag.started = true; pushUndo(); } }",
        "startMut 보기전용",
    )
    html = replace_once(
        html,
        "function scheduleAutosave(){",
        "function scheduleAutosave(){ if (document.documentElement.getAttribute('data-progress') === '1') return;",
        "scheduleAutosave 끄기",
    )
    html = replace_once(
        html,
        "  window.addEventListener('beforeunload', e => { if (S.dirty && !HOST){ e.preventDefault(); e.returnValue = ''; } });",
        "  window.addEventListener('beforeunload', e => { if (document.documentElement.getAttribute('data-progress') === '1') return; if (S.dirty && !HOST){ e.preventDefault(); e.returnValue = ''; } });",
        "beforeunload",
    )

    # 부트 데이터 + 막대
    payload = {
        "project": project,
        "updated": updated,
        "counts": counts,
        "source": str(SRC_JSON.name),
    }
    payload_js = json.dumps(payload, ensure_ascii=False)
    boot = (
        f"<script>window.__PROGRESS__ = {payload_js};</script>\n"
        f"<script>{PROGRESS_BOOT}</script>\n"
    )
    # init()이 끝난 뒤에 막대를 붙인다. 마지막 script 닫힌 뒤에 삽입.
    last = html.rfind("</script>")
    if last < 0:
        raise SystemExit("script 끝을 찾지 못했다")
    insert_at = last + len("</script>")
    html = html[:insert_at] + "\n" + boot + html[insert_at:]

    # 파일 머리에 짧은 안내
    banner = (
        "<!-- 3D 설비 프로그램 제작 · 진행현황 (보기 전용, 오프라인 단일 파일).\n"
        "     원본: 3D설비프로그램제작.wftree.json\n"
        f"     다시 만들기: python3 {HERE / 'build_progress_html.py'}\n"
        f"     마지막 갱신: {updated}\n"
        "     글꼴: Noto Sans KR (SIL OFL 1.1). 앱 workflow-tree.html은 덮어쓰지 않음. -->\n"
    )
    if html.startswith("<!DOCTYPE"):
        html = banner + html
    else:
        html = banner + html

    OUT_HTML.write_text(html, encoding="utf-8")
    print(
        f"wrote {OUT_HTML}  {OUT_HTML.stat().st_size} bytes  "
        f"전체 {counts['done']}/{counts['total']} ({counts['all_pct']}%)  "
        f"착수 {counts['done']}/{counts['started']} ({counts['started_pct']}%)  "
        f"갱신 {updated}"
    )


if __name__ == "__main__":
    try:
        build()
    except SystemExit as e:
        print(e, file=sys.stderr)
        sys.exit(1)
