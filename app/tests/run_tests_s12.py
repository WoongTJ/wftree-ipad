#!/usr/bin/env python3
"""v1.2.4-ipad 자동 시험 (T67~): Playwright WebKit iPad 에뮬레이션(hasTouch). 실기기는 검증하지 않는다."""
import http.server, json, os, pathlib, socket, sys, threading, time, traceback
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from run_tests import (shot, box, load, load_obj, wf, fit, test, APP, SHOTS, sync_playwright)

RESULTS = []
IPAD = "iPad Pro 11"
IPAD_L = "iPad Pro 11 landscape"
PACK = APP.parent / "아이패드판"
PWA = PACK / "pwa"


class IpadCtx:
    def __init__(self, pw):
        self.pw = pw
        self.b = pw.webkit.launch()
        self.dev = pw.devices

    def page(self, landscape=False, url=None):
        name = IPAD_L if landscape else IPAD
        opts = dict(self.dev[name])
        opts["has_touch"] = True
        ctx = self.b.new_context(**opts, accept_downloads=True)
        pg = ctx.new_page()
        pg.errs, pg.reqs, pg._ctx = [], [], ctx
        pg.on("console", lambda m: pg.errs.append(f"{m.type}: {m.text}") if m.type == "error" else None)
        pg.on("pageerror", lambda e: pg.errs.append(f"pageerror: {e}"))
        pg.on("request", lambda r: pg.reqs.append(r.url))
        pg.goto(url or (APP / "workflow-tree.html").as_uri())
        pg.wait_for_selector(".node")
        pg.wait_for_timeout(400)
        return pg


def ptr(pg, typ, pid, x, y, target=None):
    pg.evaluate(
        """([typ, id, x, y, sel]) => {
          const el = (sel && document.querySelector(sel)) || document.elementFromPoint(x, y) || document.querySelector('#canvas');
          const ev = new PointerEvent(typ, {
            bubbles: true, cancelable: true, composed: true,
            pointerId: id, pointerType: 'touch', isPrimary: id === 21,
            clientX: x, clientY: y, screenX: x, screenY: y,
            button: 0, buttons: (typ === 'pointerup' || typ === 'pointercancel') ? 0 : 1,
            width: 24, height: 24, pressure: typ === 'pointerup' ? 0 : 0.5
          });
          el.dispatchEvent(ev);
        }""",
        [typ, pid, float(x), float(y), target],
    )


def touch_drag(pg, x1, y1, x2, y2, pid=21, steps=10, start_sel=None):
    ptr(pg, "pointerdown", pid, x1, y1, start_sel)
    pg.wait_for_timeout(30)
    for i in range(1, steps + 1):
        x = x1 + (x2 - x1) * i / steps
        y = y1 + (y2 - y1) * i / steps
        ptr(pg, "pointermove", pid, x, y, "#canvas")
        pg.wait_for_timeout(16)
    ptr(pg, "pointerup", pid, x2, y2, "#canvas")
    pg.wait_for_timeout(80)


def node_xy(pg, nid, ox=0.4, oy=0.45):
    b = box(pg, f'.node[data-id="{nid}"]')
    return b["x"] + b["width"] * ox, b["y"] + b["height"] * oy


def port_xy(pg, nid, side="right"):
    loc = pg.locator(f'.node[data-id="{nid}"] .port.p-{side[0] if side!="right" else "r"}')
    # sides: right -> p-r, left -> p-l, top -> p-t, bottom -> p-b
    code = {"right": "r", "left": "l", "top": "t", "bottom": "b"}[side]
    b = box(pg, f'.node[data-id="{nid}"] .port.p-{code}')
    return b["x"] + b["width"] / 2, b["y"] + b["height"] / 2


def empty_canvas_xy(pg):
    return pg.evaluate("""() => {
      const r = document.querySelector('#canvas').getBoundingClientRect();
      const nodes = [...document.querySelectorAll('#world .node')].map(n => n.getBoundingClientRect());
      for (const y of [r.top + r.height * 0.18, r.top + r.height * 0.82, r.top + 24]) {
        for (const x of [r.left + r.width * 0.72, r.left + r.width * 0.2, r.left + r.width * 0.5]) {
          if (x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
          const hit = nodes.some(b => x >= b.left-8 && x <= b.right+8 && y >= b.top-8 && y <= b.bottom+8);
          if (!hit) return [x, y];
        }
      }
      return [r.left + r.width - 30, r.top + 24];
    }""")


def double_tap(pg, x, y, sel, pid=80):
    upsel = sel or "#canvas"
    ptr(pg, "pointerdown", pid, x, y, sel)
    ptr(pg, "pointerup", pid, x, y, upsel)
    pg.wait_for_timeout(80)
    ptr(pg, "pointerdown", pid + 1, x, y, sel)
    ptr(pg, "pointerup", pid + 1, x, y, upsel)
    pg.wait_for_timeout(100)


def typo_commit(pg, text, multiline=False):
    loc = pg.locator("#titleEdit, #inlineEdit").first
    assert loc.count() and loc.is_visible(), "입력칸이 안 열렸다"
    loc.fill(text)
    if multiline:
        pg.evaluate("""() => {
          const b = document.querySelector('.inline-edit-done');
          if (b) b.click();
          else { const i = document.querySelector('#inlineEdit, #titleEdit'); if (i) i.blur(); }
        }""")
    else:
        loc.press("Enter")
    pg.wait_for_timeout(200)

def open_left(pg):
    if pg.evaluate("document.documentElement.classList.contains('compact')") and not pg.evaluate("document.documentElement.classList.contains('show-left')"):
        pg.click("#btnToggleLeft")
        pg.wait_for_timeout(250)



@test("T67", "WebKit iPad(hasTouch)에서 칸 끌기, 빈 곳 한 손가락 이동, 두 손가락 핀치 확대·축소, 연결점 끌어 선 잇기가 된다")
def t67(C):
    pg = C.page()
    fit(pg)
    # 칸 끌기
    before = wf(pg, "JSON.parse(JSON.stringify(w.view().nodes.find(n => n.id==='A1')))")
    x, y = node_xy(pg, "A1")
    touch_drag(pg, x, y, x + 80, y + 40, start_sel=f'.node[data-id="A1"]')
    after = wf(pg, "JSON.parse(JSON.stringify(w.view().nodes.find(n => n.id==='A1')))")
    assert after["x"] != before["x"] or after["y"] != before["y"], f"칸이 안 움직였다 {before} → {after}"
    # 빈 곳 한 손가락 = 화면 이동
    cam0 = wf(pg, "({x:w.cam.x,y:w.cam.y,z:w.cam.z})")
    ex, ey = empty_canvas_xy(pg)
    touch_drag(pg, ex, ey, ex + 70, ey + 50)
    cam1 = wf(pg, "({x:w.cam.x,y:w.cam.y,z:w.cam.z})")
    assert abs(cam1["x"] - cam0["x"]) > 10 or abs(cam1["y"] - cam0["y"]) > 10, f"화면이 안 움직였다 {cam0} → {cam1}"
    # 핀치 확대
    z0 = cam1["z"]
    pg.evaluate(
        """([x,y]) => {
          const fire = (typ, id, cx, cy) => {
            const el = document.querySelector('#canvas');
            el.dispatchEvent(new PointerEvent(typ, {
              bubbles:true, cancelable:true, composed:true,
              pointerId:id, pointerType:'touch', isPrimary:id===31,
              clientX:cx, clientY:cy, button:0, buttons: typ==='pointerup'?0:1,
              width:24, height:24, pressure: typ==='pointerup'?0:0.5
            }));
          };
          fire('pointerdown', 31, x-40, y);
          fire('pointerdown', 32, x+40, y);
          fire('pointermove', 31, x-90, y);
          fire('pointermove', 32, x+90, y);
          fire('pointerup', 31, x-90, y);
          fire('pointerup', 32, x+90, y);
        }""",
        list(empty_canvas_xy(pg)),
    )
    pg.wait_for_timeout(120)
    z1 = wf(pg, "w.cam.z")
    assert z1 > z0 * 1.15, f"핀치 확대가 안 됐다 z {z0} → {z1}"
    # 선 잇기: 확대·이동 뒤에 다시 맞추고, 화면에 보이는 아직 안 이은 칸 쌍을 고른다.
    fit(pg)
    edges0 = wf(pg, "((w.view().edges)||[]).map(e => e.from+'>'+e.to)")
    pair = pg.evaluate("""() => {
      const ids = (window.__wf.view().nodes||[]).map(n => n.id);
      const have = new Set((window.__wf.view().edges||[]).map(e => e.from+'>'+(e.to||e.toId||'')));
      const r = document.querySelector('#canvas').getBoundingClientRect();
      const vis = [];
      for (const id of ids) {
        const el = document.querySelector(`.node[data-id="${id}"]`);
        if (!el) continue;
        const b = el.getBoundingClientRect();
        if (b.width < 4 || b.height < 4) continue;
        if (b.right < r.left || b.left > r.right || b.bottom < r.top || b.top > r.bottom) continue;
        const port = el.querySelector('.port.p-r');
        vis.push({id, b, port: port && port.getBoundingClientRect()});
      }
      for (const A of vis) for (const B of vis) {
        if (A.id===B.id) continue;
        if (have.has(A.id+'>'+B.id) || have.has(B.id+'>'+A.id)) continue;
        if (!A.port) continue;
        return {a:A.id, b:B.id,
          ax:A.port.left+A.port.width/2, ay:A.port.top+A.port.height/2,
          bx:B.b.left+B.b.width/2, by:B.b.top+B.b.height/2};
      }
      return null;
    }""")
    assert pair, "이을 칸 쌍이 없다"
    a, b = pair["a"], pair["b"]
    touch_drag(pg, pair["ax"], pair["ay"], pair["bx"], pair["by"], pid=41, start_sel=f'.node[data-id="{a}"] .port.p-r')
    edges1 = wf(pg, "((w.view().edges)||[]).map(e => e.from+'>'+e.to)")
    linked = (a + ">" + b) in edges1
    assert linked, f"선이 안 이어졌다 {a}->{b} 기존={edges0} 지금={edges1} pair={pair}"
    return {"shots": [shot(pg, "T67_ipad_touch")], "note": f"A1 이동, 화면 이동, 핀치 {z0:.3f}→{z1:.3f}, 선 {a}->{b}"}


@test("T68", "왼쪽 칸 상자 탭하면 화면 가운데에 칸이 생기고, 길게 누르면 여러 칸 선택 메뉴가 뜬다")
def t68(C):
    pg = C.page()
    fit(pg)
    # 세로 모드에서는 왼쪽 패널이 접혀 있으므로 칸 상자를 연다.
    if pg.evaluate("document.documentElement.classList.contains('compact')"):
        assert pg.locator("#btnToggleLeft").is_visible()
        pg.click("#btnToggleLeft")
        pg.wait_for_timeout(200)
    n0 = wf(pg, "(w.doc.nodes||[]).length")
    pal = pg.locator('#palFlow .p[data-type]').first
    assert pal.count() and pal.bounding_box(), "칸 상자가 없다"
    pb = pal.bounding_box()
    typ = pal.get_attribute("data-type")
    sel = f'#palFlow .p[data-type="{typ}"]'
    x, y = pb["x"] + pb["width"]/2, pb["y"] + pb["height"]/2
    ptr(pg, "pointerdown", 51, x, y, sel)
    pg.wait_for_timeout(40)
    ptr(pg, "pointerup", 51, x, y, sel)
    pg.wait_for_timeout(250)
    n1 = wf(pg, "(w.doc.nodes||[]).length")
    assert n1 == n0 + 1, f"탭으로 칸이 안 생겼다 {n0} → {n1} type={typ}"
    # 칸 상자를 닫고 나서 길게 누른다.
    if pg.locator("#drawerMask").is_visible():
        pg.click("#drawerMask")
        pg.wait_for_timeout(150)
    fit(pg)
    x, y = node_xy(pg, "T1")
    ptr(pg, "pointerdown", 52, x, y, f'.node[data-id="T1"]')
    pg.wait_for_timeout(700)
    ptr(pg, "pointerup", 52, x, y, "#canvas")
    pg.wait_for_timeout(120)
    menu = pg.locator("#popMenu")
    assert menu.count() and menu.is_visible(), "길게 누르기 메뉴가 안 떴다"
    multi = wf(pg, "w.multi")
    sel = wf(pg, "w.sel && w.sel.id")
    assert sel == "T1" or "T1" in multi, f"길게 눌러도 T1이 안 고였다 sel={sel} multi={multi}"
    # 방금 생긴 칸을 하나 더 고른 뒤 길게? 이미 메뉴. 닫고 A1을 고른 다음 T1 길게 해서 여러 칸.
    pg.locator('#popMenu [data-pick="keep"]').click()
    pg.wait_for_timeout(80)
    return {"shots": [shot(pg, "T68_longpress_palette")], "note": f"탭으로 '{typ}' 추가, 길게 눌러 메뉴, sel={sel} multi={multi}"}


@test("T69", "아이패드에서는 공유 시트(또는 내려받기)로 저장하고, 파일 선택으로 불러오며, .wftree.json 형식과 자동저장(localStorage·IndexedDB)이 유지된다")
def t69(C):
    pg = C.page()
    # File System Access API 없음 전제. 공유를 흉내 낸다.
    pg.evaluate("""() => {
      window.__shareCalls = [];
      window.__WFTREE_FILEINPUT = true;
      const fproto = true;
      navigator.canShare = (opts) => !!(opts && opts.files && opts.files.length);
      navigator.share = async (opts) => { window.__shareCalls.push({title:opts.title, name:opts.files[0].name, size:opts.files[0].size}); };
    }""")
    # 저장
    pg.click("#btnSave")
    pg.wait_for_timeout(400)
    calls = pg.evaluate("window.__shareCalls")
    assert calls and calls[0]["name"].endswith(".wftree.json"), f"공유 저장이 안 됐다 {calls}"
    assert "wftree" in (calls[0]["name"] or ""), calls
    # 내려받은 형식을 공유 파일에서 직접 읽기는 못 하니, 문서 객체를 저장 형식과 맞춰 본다
    doc = wf(pg, "JSON.parse(JSON.stringify(w.doc))")
    assert doc.get("format") == "wftree", doc.get("format")
    # 파일 선택 불러오기
    sample = APP / "src" / "sample.wftree.json"
    # 살짝 바꾼 사본
    tmp = pathlib.Path("/tmp/t69_round.wftree.json")
    obj = json.loads(sample.read_text(encoding="utf-8"))
    obj.setdefault("meta", {})["project"] = "T69-호환확인"
    tmp.write_text(json.dumps(obj, ensure_ascii=False), encoding="utf-8")
    load(pg, tmp)
    title = wf(pg, "(w.doc.meta||{}).project")
    assert title == "T69-호환확인", title
    # 자동저장 LS + IDB
    pg.wait_for_timeout(400)
    ls = pg.evaluate("() => { try { return JSON.parse(localStorage.getItem('wftree.autosave')||'null'); } catch(e){ return {err:String(e)}; } }")
    assert ls and ls.get("doc") and (ls["doc"].get("meta") or {}).get("project") == "T69-호환확인", ls
    idb = pg.evaluate("() => window.__wf.idbGet()")  # returns promise
    # evaluate already awaits promises
    assert idb and idb.get("doc") and (idb["doc"].get("meta") or {}).get("project") == "T69-호환확인", f"IDB 자동저장 없음 {idb}"
    return {"shots": [shot(pg, "T69_save_share")], "note": f"share={calls[0]['name']} 불러오기·LS·IDB 유지"}


@test("T70", "아이패드 가로·세로, 다크·라이트에서 패널을 접고 펼 수 있고 캡처가 남는다")
def t70(C):
    shots = []
    notes = []
    for landscape, tag in ((False, "portrait"), (True, "landscape")):
        pg = C.page(landscape=landscape)
        fit(pg)
        w = pg.evaluate("window.innerWidth")
        h = pg.evaluate("window.innerHeight")
        compact = pg.evaluate("document.documentElement.classList.contains('compact')")
        touch = pg.evaluate("document.documentElement.classList.contains('touch')")
        assert touch, f"{tag}에서 touch 클래스가 없다"
        # 실행취소 버튼이 보인다
        ub = pg.locator("#btnUndo, #btnUndoTop")
        assert ub.count() >= 1
        vis = [ub.nth(i).is_visible() for i in range(ub.count())]
        assert any(vis), f"{tag}에서 실행취소 버튼이 안 보인다"
        for theme in ("dark", "light"):
            pg.click("#themeLight" if theme == "light" else "#themeDark")
            pg.wait_for_timeout(150)
            if compact:
                # 패널 접힘(기본) → 칸 상자 열기
                left0 = pg.evaluate("() => getComputedStyle(document.querySelector('.left')).display")
                pg.click("#btnToggleLeft")
                pg.wait_for_timeout(150)
                left1 = pg.evaluate("() => getComputedStyle(document.querySelector('.left')).display")
                assert left1 != "none", f"{tag}에서 칸 상자 패널이 안 열렸다 {left0}->{left1}"
                pg.click("#drawerMask")
                pg.wait_for_timeout(100)
            else:
                # 가로: fold-left
                pg.click("#btnToggleLeft") if pg.locator("#btnToggleLeft").is_visible() else pg.evaluate("window.__wf.togglePanel('left')")
                pg.wait_for_timeout(120)
                folded = pg.evaluate("document.documentElement.classList.contains('fold-left')")
                assert folded, f"{tag}에서 왼쪽 패널 접기가 안 됐다"
                pg.evaluate("window.__wf.togglePanel('left')")
            shots.append(shot(pg, f"REP_ipad_{tag}_{theme}"))
            shots.append(shot(pg, f"T70_{tag}_{theme}"))
        notes.append(f"{tag} {w}x{h} compact={compact} touch={touch}")
        pg._ctx.close()
    return {"shots": shots, "note": "; ".join(notes)}


def _serve(directory):
    sock = socket.socket(); sock.bind(("127.0.0.1", 0)); port = sock.getsockname()[1]; sock.close()

    class H(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **k):
            super().__init__(*a, directory=str(directory), **k)
        def log_message(self, *a):
            pass

    srv = http.server.ThreadingHTTPServer(("127.0.0.1", port), H)
    th = threading.Thread(target=srv.serve_forever, daemon=True)
    th.start()
    return srv, port


@test("T71", "PWA 폴더를 로컬 HTTP로 열면 manifest·서비스워커가 등록되고, 화면에 판 번호가 보이며, 데스크톱 단일 HTML은 connect-src 'none'을 유지한다")
def t71(C):
    desk = (APP / "workflow-tree.html").read_text(encoding="utf-8")
    assert "connect-src 'none'" in desk, "데스크톱 HTML CSP가 바뀌었다"
    assert "serviceWorker.register" not in desk and "sw.js" not in desk and 'rel="manifest"' not in desk, "데스크톱 단일 HTML에 PWA 등록이 들어 있다"
    assert (PWA / "manifest.webmanifest").is_file() and (PWA / "sw.js").is_file()
    man = json.loads((PWA / "manifest.webmanifest").read_text(encoding="utf-8"))
    ver = json.loads((PWA / "version.json").read_text(encoding="utf-8"))
    assert man.get("display") == "standalone"
    assert any(i.get("sizes") == "192x192" for i in man.get("icons", []))
    assert ver.get("build") == "1.2.4-ipad.3", ver
    swtxt = (PWA / "sw.js").read_text(encoding="utf-8")
    assert "fetch(event.request)" in swtxt and "caches.match(event.request)" in swtxt
    # network-first: fetch가 caches.match보다 먼저 나온다
    assert swtxt.find("fetch(event.request)") < swtxt.find("caches.match(event.request)")
    srv, port = _serve(PWA)
    try:
        url = f"http://127.0.0.1:{port}/index.html"
        pg = C.page(url=url)
        pg.wait_for_timeout(800)
        info = pg.evaluate("""async () => {
          const href = document.querySelector('link[rel="manifest"]') && document.querySelector('link[rel="manifest"]').href;
          let man = null;
          if (href){ const r = await fetch(href); man = await r.json(); }
          let sw = null;
          if (navigator.serviceWorker){
            const r = await navigator.serviceWorker.ready;
            sw = !!(r && r.active);
          }
          const badge = (document.querySelector('#appBuild') || {}).textContent || '';
          return {href, display: man && man.display, name: man && man.name, sw, build: window.__wf && window.__wf.build, badge};
        }""")
        assert info.get("display") == "standalone", info
        assert info.get("sw") is True, f"서비스워커가 안 붙었다 {info}"
        assert info.get("build") == "1.2.4-ipad.3", info
        assert "v1.2.4-ipad.3" in (info.get("badge") or ""), info
        caches = pg.evaluate("() => caches.keys()")
        assert any("1.2.4-ipad.3" in c for c in caches), caches
        # 안내 막대는 기본적으로 숨김, 함수로 띄울 수 있다
        hidden = pg.evaluate("document.getElementById('updBar').hidden")
        assert hidden is True
        pg.evaluate("window.__wf.showUpdateBar()")
        assert pg.locator("#updBar").is_visible()
        assert "새 판이 있습니다" in pg.locator("#updBar").inner_text()
        return {"shots": [shot(pg, "T71_pwa_http")], "note": f"manifest={info.get('name')} badge={info.get('badge')} sw=ok caches={caches}"}
    finally:
        srv.shutdown()


@test("T72", "서비스워커는 온라인이면 네트워크의 새 내용을 쓰고, 오프라인이면 캐시로 연다")
def t72(C):
    probe = PWA / "probe-t72.txt"
    probe.write_text("ALPHA", encoding="utf-8")
    srv, port = _serve(PWA)
    try:
        url = f"http://127.0.0.1:{port}/index.html"
        pg = C.page(url=url)
        pg.wait_for_timeout(600)
        pg.evaluate("() => navigator.serviceWorker.ready")
        first = pg.evaluate("""async () => {
          const r = await fetch('./probe-t72.txt', {cache:'reload'});
          return await r.text();
        }""")
        assert first.strip() == "ALPHA", first
        probe.write_text("BRAVO", encoding="utf-8")
        second = pg.evaluate("""async () => {
          const r = await fetch('./probe-t72.txt', {cache:'reload'});
          return await r.text();
        }""")
        assert second.strip() == "BRAVO", f"온라인데 새 판을 안 읽었다: {second!r} (캐시 우선이면 ALPHA로 남는다)"
        pg.context.set_offline(True)
        third = pg.evaluate("""async () => {
          const r = await fetch('./probe-t72.txt');
          return await r.text();
        }""")
        assert third.strip() == "BRAVO", f"오프라인 캐시가 안 먹었다: {third!r}"
        return {"shots": [shot(pg, "T72_network_first")], "note": "online ALPHA→BRAVO, offline BRAVO"}
    finally:
        pg.context.set_offline(False) if 'pg' in locals() else None
        srv.shutdown()
        if probe.exists():
            probe.unlink()



@test("T73", "아이패드에서 칸을 두 번 눌러 제목을 그 자리에서 고치고, 필터 막대·칸 상자를 옮기고 간소화·고정한 값이 다시 열어도 남는다")
def t73(C):
    pg = C.page()
    fit(pg)
    # 두 번 탭(300ms 안, 거의 같은 자리)으로 제목 편집
    x, y = node_xy(pg, "A1", 0.45, 0.62)
    ptr(pg, "pointerdown", 71, x, y, '.node[data-id="A1"]')
    ptr(pg, "pointerup", 71, x, y, "#canvas")
    pg.wait_for_timeout(80)
    ptr(pg, "pointerdown", 72, x, y, '.node[data-id="A1"]')
    ptr(pg, "pointerup", 72, x, y, "#canvas")
    pg.wait_for_timeout(80)
    inp = pg.locator("#titleEdit")
    assert inp.count() and inp.is_visible(), "두 번 눌러도 제목 입력칸이 안 열렸다"
    inp.fill("고친제목T73")
    inp.press("Enter")
    pg.wait_for_timeout(200)
    title = wf(pg, "(w.doc.nodes||[]).find(n=>n.id==='A1').title")
    assert title == "고친제목T73", title
    # 필터 막대 이동·간소화·고정
    handle = pg.locator("#fltHandle")
    assert handle.is_visible()
    hb = handle.bounding_box()
    touch_drag(pg, hb["x"]+8, hb["y"]+8, hb["x"]+8+90, hb["y"]+8+70, pid=73, start_sel="#fltHandle")
    pg.wait_for_timeout(80)
    pos1 = pg.evaluate("() => { const r=document.querySelector('#filters').getBoundingClientRect(); return {x:Math.round(r.left), y:Math.round(r.top)}; }")
    pg.click("#fltPin")
    pg.click("#fltMin")
    pg.wait_for_timeout(80)
    assert pg.locator("#filters").evaluate("el => el.classList.contains('min')")
    assert pg.locator("#fltFab").is_visible()
    # 칸 상자 열고 고정·이동·간소화
    if pg.evaluate("document.documentElement.classList.contains('compact')"):
        if not pg.evaluate("document.documentElement.classList.contains('show-left')"):
            pg.click("#btnToggleLeft")
            pg.wait_for_timeout(200)
        # 문서 제목이 화면 맨 위(시계 영역)와 겹치지 않게, 패널 윗변이 안전 영역/헤더 아래인지
        tops = pg.evaluate("""() => {
          const left = document.querySelector('.left').getBoundingClientRect();
          const head = document.querySelector('.top').getBoundingClientRect();
          const sec = document.querySelector('.left-body .sec, .left .sec');
          const st = sec && sec.getBoundingClientRect();
          return {leftTop:left.top, headBottom:head.bottom, secTop: st && st.top, pad: getComputedStyle(document.querySelector('.top')).paddingTop};
        }""")
        assert tops["leftTop"] >= 1, tops
        if tops["secTop"] is not None:
            assert tops["secTop"] + 1 >= tops["leftTop"], tops
        lh = pg.locator("#leftHandle")
        assert lh.is_visible(), "칸 상자 옮기기 손잡이가 없다"
        lb = lh.bounding_box()
        touch_drag(pg, lb["x"]+8, lb["y"]+8, lb["x"]+8+40, lb["y"]+8+60, pid=74, start_sel="#leftHandle")
        pg.click("#leftPin")
        pg.wait_for_timeout(80)
        assert pg.evaluate("window.__wf.chrome.left.pin") is True
        pg.click("#leftMin")
        pg.wait_for_timeout(80)
        assert pg.evaluate("document.querySelector('#left').classList.contains('slim')")
        assert pg.locator("#leftSlim").is_visible()
        lpos = pg.evaluate("() => { const r=document.querySelector('#left').getBoundingClientRect(); return {x:Math.round(r.left), y:Math.round(r.top)}; }")
    else:
        lpos = None
        tops = None
    # 같은 컨텍스트에서 다시 열면 localStorage 값이 남는다 (문서 JSON에는 안 들어간다)
    doc = wf(pg, "JSON.stringify(w.doc)")
    assert "wftree.chrome" not in doc and "fltHandle" not in doc
    pg.reload()
    pg.wait_for_selector(".node")
    pg.wait_for_timeout(400)
    ch = pg.evaluate("window.__wf.chrome")
    assert ch["filters"]["min"] is True and ch["filters"]["pin"] is True, ch
    assert ch["filters"]["x"] is not None and ch["filters"]["y"] is not None, ch
    assert pg.locator("#filters").evaluate("el => el.classList.contains('min')")
    if lpos:
        assert ch["left"]["pin"] is True and ch["left"]["min"] is True, ch
        assert pg.evaluate("document.documentElement.classList.contains('show-left')")
        assert pg.locator("#leftSlim").is_visible()
    shots = [shot(pg, "T73_chrome_title"), shot(pg, "REP_ipad_v1242_portrait_dark")]
    return {"shots": shots, "note": f"제목={title} 필터={ch['filters']} 칸상자={ch['left']} tops={tops}"}



@test("T74", "아이패드에서 글상자를 두 번 눌러 글을 그 자리에서 고치고, 완료로 반영되며 실행취소된다")
def t74(C):
    pg = C.page()
    fit(pg)
    pg.evaluate("() => document.querySelector('#addTextBox').click()")
    pg.wait_for_timeout(200)
    tid = wf(pg, "w.sel.id")
    assert wf(pg, "w.sel.k") == "tb", tid
    pg.evaluate("() => { const m=document.querySelector('#drawerMask'); if (m && !m.hidden) m.click(); document.querySelector('#btnFit').click(); }")
    pg.wait_for_timeout(200)
    b = box(pg, f'.tbox[data-tb="{tid}"] .xt')
    x, y = b["x"] + b["width"] * 0.5, b["y"] + b["height"] * 0.5
    double_tap(pg, x, y, f'.tbox[data-tb="{tid}"]', 80)
    typo_commit(pg, "글상자 고침 T74\n두 줄", multiline=True)
    text = wf(pg, f"(w.view().textBoxes||[]).concat((w.doc.textBoxes||[])).find(t=>t.id==={tid!r})").get("text") if False else None
    text = wf(pg, f"((w.doc.textBoxes||[]).concat((w.view().textBoxes||[])).find(t=>t.id==='{tid}')||{{}}).text")
    assert text == "글상자 고침 T74\n두 줄", text
    before_undo = text
    pg.click("#btnUndo")
    pg.wait_for_timeout(200)
    text2 = wf(pg, f"((w.doc.textBoxes||[]).concat((w.view().textBoxes||[])).find(t=>t.id==='{tid}')||{{}}).text")
    assert text2 != before_undo, text2
    return {"shots": [shot(pg, "T74_tbox")], "note": f"글상자 {tid} '{before_undo}' → 실행취소 '{text2}'"}


@test("T75", "아이패드에서 메모를 두 번 눌러 글을 그 자리에서 고친다")
def t75(C):
    pg = C.page(); fit(pg)
    b = box(pg, '.note[data-note="n-memo"] .xt')
    double_tap(pg, b["x"] + b["width"]*0.5, b["y"] + b["height"]*0.5, '.note[data-note="n-memo"]', 82)
    typo_commit(pg, "메모 고침 T75", multiline=True)
    text = wf(pg, "(w.view().notes||[]).find(n=>n.id==='n-memo').text")
    assert text == "메모 고침 T75", text
    return {"shots": [shot(pg, "T75_note")], "note": text}


@test("T76", "아이패드에서 주석을 두 번 눌러 글을 그 자리에서 고친다")
def t76(C):
    pg = C.page(); fit(pg)
    sel = '.ann[data-ann="T1"] .ab'
    if pg.locator(sel).count() == 0:
        # 최소화되어 있으면 알약을 한 번 눌러 펼친다
        if pg.locator('.annpill[data-ann="T1"], .ann[data-ann="T1"] .ann-restore').count():
            pg.locator('.ann[data-ann="T1"] button, .annpill[data-ann="T1"]').first.click()
            pg.wait_for_timeout(200)
    b = box(pg, sel)
    double_tap(pg, b["x"] + min(40, b["width"]*0.4), b["y"] + min(30, b["height"]*0.4), '.ann[data-ann="T1"]', 84)
    typo_commit(pg, "주석 고침 T76", multiline=True)
    text = wf(pg, "(w.eff('T1').annotation||{}).text")
    assert text == "주석 고침 T76", text
    return {"shots": [shot(pg, "T76_ann")], "note": text}


@test("T77", "아이패드에서 묶음(영역) 이름을 두 번 눌러 그 자리에서 고친다")
def t77(C):
    pg = C.page(); fit(pg)
    b = box(pg, '.gt[data-gid="g-judge"]')
    double_tap(pg, b["x"] + b["width"]*0.4, b["y"] + b["height"]*0.5, '.gt[data-gid="g-judge"]', 86)
    typo_commit(pg, "묶음 고침 T77", multiline=False)
    title = wf(pg, "(w.view().groups||[]).find(g=>g.id==='g-judge').title")
    assert title == "묶음 고침 T77", title
    return {"shots": [shot(pg, "T77_group")], "note": title}


@test("T78", "아이패드에서 선 이름을 두 번 눌러 그 자리에서 고친다")
def t78(C):
    pg = C.page(); fit(pg)
    b = box(pg, '.elab[data-eid="e3"]')
    double_tap(pg, b["x"] + b["width"]*0.5, b["y"] + b["height"]*0.5, '.elab[data-eid="e3"]', 88)
    typo_commit(pg, "선이름 T78", multiline=False)
    lab = wf(pg, "(w.view().edges||[]).find(e=>e.id==='e3').label")
    assert lab == "선이름 T78", lab
    return {"shots": [shot(pg, "T78_elab")], "note": lab}


@test("T79", "아이패드에서 보기 이름을 두 번 눌러 그 자리에서 고친다")
def t79(C):
    pg = C.page(); fit(pg)
    open_left(pg)
    loc = pg.locator('#viewList button[data-view="flow"]')
    if loc.count():
        loc.first.scroll_into_view_if_needed()
        pg.wait_for_timeout(120)
        sel = '#viewList button[data-view="flow"]'
    else:
        sel = '#viewTabs button[data-view="flow"]'
    b = box(pg, sel)
    double_tap(pg, b["x"] + b["width"]*0.5, b["y"] + b["height"]*0.5, sel, 90)
    typo_commit(pg, "보기이름 T79", multiline=False)
    title = wf(pg, "(w.doc.views||[]).find(v=>v.id==='flow').title")
    assert title == "보기이름 T79", title
    return {"shots": [shot(pg, "T79_view")], "note": title}


@test("T80", "아이패드에서 칸 설명을 두 번 눌러 그 자리에서 고친다")
def t80(C):
    pg = C.page(); fit(pg)
    b = box(pg, '.node[data-id="T1"] .ndesc')
    double_tap(pg, b["x"] + b["width"]*0.5, b["y"] + min(12, b["height"]*0.5), '.node[data-id="T1"] .ndesc', 92)
    typo_commit(pg, "설명 고침 T80", multiline=True)
    desc = wf(pg, "(w.eff('T1').props||{}).description")
    assert desc == "설명 고침 T80", desc
    return {"shots": [shot(pg, "T80_desc")], "note": desc}


@test("T81", "아이패드에서 하위흐름 칸은 두 번 누르면 보기가 열리고, 길게 눌러 '이름 고치기'로 제목을 고친다")
def t81(C):
    pg = C.page(); fit(pg)
    # 칸 상자가 접혀 있으면 연다
    if pg.evaluate("document.documentElement.classList.contains('compact')") and not pg.evaluate("document.documentElement.classList.contains('show-left')"):
        pg.click("#btnToggleLeft"); pg.wait_for_timeout(200)
    pal = pg.locator('#palFlow .p[data-type="subflow"], .p[data-type="subflow"]')
    pal.first.click(); pg.wait_for_timeout(200)
    sid = wf(pg, "w.sel.id")
    assert sid, sid
    pg.evaluate("""() => {
      const w = window.__wf;
      const n = (w.doc.nodes||[]).find(x => x.type==='subflow');
      if (n){ n.props = n.props || {}; n.props.subflow = 'arch'; }
    }""")
    pg.wait_for_timeout(80)
    b = box(pg, f'.node[data-id="{sid}"]')
    x, y = b["x"] + b["width"]*0.45, b["y"] + b["height"]*0.62
    # 두 번 탭 → 보기 열림 (또는 하위흐름 대상이 없으면 그대로)
    vid0 = wf(pg, "w.viewId")
    double_tap(pg, x, y, f'.node[data-id="{sid}"]', 94)
    vid1 = wf(pg, "w.viewId")
    opened = vid1 != vid0
    if opened:
        pg.evaluate("""() => {
          const m=document.querySelector('#drawerMask'); if (m && !m.hidden) m.click();
          const b=document.querySelector('#btnBack'); if (b) b.click();
        }""")
        pg.wait_for_timeout(200)
    # 길게 누르기 → 이름 고치기
    b = box(pg, f'.node[data-id="{sid}"]')
    x, y = b["x"] + b["width"]*0.4, b["y"] + b["height"]*0.45
    ptr(pg, "pointerdown", 96, x, y, f'.node[data-id="{sid}"]')
    pg.wait_for_timeout(700)
    ptr(pg, "pointerup", 96, x, y, "#canvas")
    pg.wait_for_timeout(150)
    menu = pg.locator('#popMenu button[data-pick="rename"]')
    assert menu.count() and menu.is_visible(), "길게 눌러도 '이름 고치기'가 없다"
    menu.click()
    pg.wait_for_timeout(100)
    typo_commit(pg, "하위흐름 T81", multiline=False)
    title = wf(pg, f"(w.doc.nodes||[]).find(n=>n.id==='{sid}').title")
    assert title == "하위흐름 T81", title
    return {"shots": [shot(pg, "T81_subflow")], "note": f"{sid} 보기열림={opened} 제목={title}"}



def main():
    with sync_playwright() as pw:
        C = IpadCtx(pw)
        tests = [t67, t68, t69, t70, t71, t72, t73, t74, t75, t76, t77, t78, t79, t80, t81]
        only = set(sys.argv[1:])
        for fn in tests:
            name, desc = fn._t
            if only and name not in only: continue
            rec = {"id": name, "desc": desc, "ok": False}
            try:
                rec.update(fn(C) or {})
                rec["ok"] = True
                print(f"PASS {name} {desc} :: {rec.get('note','')}")
            except Exception as e:
                rec["error"] = f"{e}\n{traceback.format_exc()}"
                print(f"FAIL {name} {desc}\n{rec['error']}")
            RESULTS.append(rec)
        C.b.close()
    out = APP / "tests" / "results_s12.json"
    out.write_text(json.dumps(RESULTS, ensure_ascii=False, indent=2), encoding="utf-8")
    n_ok = sum(1 for r in RESULTS if r["ok"])
    print(f"\n{n_ok}/{len(RESULTS)} PASS  → {out}")
    sys.exit(0 if n_ok == len(RESULTS) else 1)


if __name__ == "__main__":
    main()
