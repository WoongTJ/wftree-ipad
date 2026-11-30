#!/usr/bin/env python3
"""v1.2.4-ipad.3 데스크톱(Chromium) 더블클릭으로 그 자리 글 고치기 (T82)."""
import json, sys, pathlib, traceback
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from run_tests import (Ctx, shot, box, wf, fit, test, APP, SHOTS, sync_playwright)

RESULTS = []


def dbl_and_fill(pg, sel, text, multiline=False, ox=0.5, oy=0.5):
    loc = pg.locator(sel).first
    loc.scroll_into_view_if_needed()
    pg.wait_for_timeout(80)
    loc.dblclick(force=True, position={"x": max(4, loc.bounding_box()["width"] * ox), "y": max(4, loc.bounding_box()["height"] * oy)})
    pg.wait_for_timeout(150)
    if not pg.locator("#titleEdit, #inlineEdit").count():
        # 좌표가 가려진 경우를 대비해 대상 요소에 더블클릭 이벤트를 직접 보낸다
        pg.evaluate("""(sel) => {
          const el = document.querySelector(sel);
          if (!el) return;
          const ev = (typ) => el.dispatchEvent(new MouseEvent(typ, {bubbles:true, cancelable:true, view:window, detail: typ==='dblclick'?2:1}));
          ev('mousedown'); ev('mouseup'); ev('click');
          ev('mousedown'); ev('mouseup'); ev('click'); ev('dblclick');
        }""", sel)
        pg.wait_for_timeout(150)
    loc = pg.locator("#titleEdit, #inlineEdit").first
    assert loc.count() and loc.is_visible(), f"더블클릭해도 입력칸이 안 열렸다 ({sel})"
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


@test("T82", "데스크톱에서 글상자·메모·주석·묶음 이름·선 이름·보기 이름·칸 설명을 더블클릭해 그 자리에서 고치고, 하위흐름은 오른쪽 클릭 메뉴로 이름을 고친다")
def t82(C):
    pg = C.page(); fit(pg)
    notes = {}
    # 새 메모를 만들어(기존 n-memo는 주석과 겹칠 수 있다) 더블클릭으로 고친다
    pg.evaluate("() => document.querySelector('#addNote').click()")
    pg.wait_for_timeout(150)
    nid = wf(pg, "w.sel.id")
    assert wf(pg, "w.sel.k") == "note", nid
    fit(pg)
    sel = f'.note[data-note="{nid}"] .xt'
    b = box(pg, sel)
    x = b["x"] + b["width"] * 0.5
    y = b["y"] + b["height"] * 0.5
    pg.evaluate("""([sel, x, y]) => {
      const el = document.querySelector(sel);
      const fire = typ => {
        const ev = new PointerEvent(typ, {bubbles:true, cancelable:true, composed:true, pointerId:11, pointerType:'mouse', isPrimary:true, clientX:x, clientY:y, button:0, buttons: typ==='pointerup'?0:1});
        (typ === 'pointerup' ? document.querySelector('#canvas') : el).dispatchEvent(ev);
      };
      fire('pointerdown'); fire('pointerup');
    }""", [sel, x, y])
    pg.wait_for_timeout(80)
    pg.evaluate("""([sel, x, y]) => {
      const el = document.querySelector(sel);
      const fire = typ => {
        const ev = new PointerEvent(typ, {bubbles:true, cancelable:true, composed:true, pointerId:12, pointerType:'mouse', isPrimary:true, clientX:x, clientY:y, button:0, buttons: typ==='pointerup'?0:1});
        (typ === 'pointerup' ? document.querySelector('#canvas') : el).dispatchEvent(ev);
      };
      fire('pointerdown'); fire('pointerup');
      el.dispatchEvent(new MouseEvent('dblclick', {bubbles:true, cancelable:true, view:window, clientX:x, clientY:y}));
    }""", [sel, x, y])
    pg.wait_for_timeout(150)
    loc = pg.locator("#titleEdit, #inlineEdit").first
    assert loc.count() and loc.is_visible(), "메모 더블클릭에 입력칸이 안 열렸다"
    loc.fill("메모 고침 T82")
    pg.evaluate("""() => {
      const b = document.querySelector('.inline-edit-done');
      if (b) b.click();
      else { const i = document.querySelector('#inlineEdit, #titleEdit'); if (i) i.blur(); }
    }""")
    pg.wait_for_timeout(200)
    notes["note"] = wf(pg, f"(w.view().notes||[]).find(n=>n.id==='{nid}').text")
    assert notes["note"] == "메모 고침 T82", notes
    # 글상자
    pg.click("#addTextBox"); pg.wait_for_timeout(150)
    tid = wf(pg, "w.sel.id"); fit(pg)
    dbl_and_fill(pg, f'.tbox[data-tb="{tid}"] .xt', "글상자 고침 T82\n두 줄", True)
    text = wf(pg, f"((w.doc.textBoxes||[]).concat((w.view().textBoxes||[])).find(t=>t.id==='{tid}')||{{}}).text")
    assert text == "글상자 고침 T82\n두 줄", text
    notes["tbox"] = text
    # 주석
    sel = '.ann[data-ann="T1"] .ab'
    if pg.locator(sel).count() == 0:
        pg.locator('.ann[data-ann="T1"] button, .annpill[data-ann="T1"]').first.click()
        pg.wait_for_timeout(150)
    dbl_and_fill(pg, sel, "주석 고침 T82", True, oy=0.35)
    notes["ann"] = wf(pg, "(w.eff('T1').annotation||{}).text")
    assert notes["ann"] == "주석 고침 T82", notes
    # 묶음
    dbl_and_fill(pg, '.gt[data-gid="g-judge"]', "묶음 고침 T82", False, ox=0.4)
    notes["group"] = wf(pg, "(w.view().groups||[]).find(g=>g.id==='g-judge').title")
    assert notes["group"] == "묶음 고침 T82", notes
    # 선
    dbl_and_fill(pg, '.elab[data-eid="e3"]', "선이름 T82", False)
    notes["edge"] = wf(pg, "(w.view().edges||[]).find(e=>e.id==='e3').label")
    assert notes["edge"] == "선이름 T82", notes
    # 보기
    dbl_and_fill(pg, '#viewTabs button[data-view="flow"]', "보기이름 T82", False)
    notes["view"] = wf(pg, "(w.doc.views||[]).find(v=>v.id==='flow').title")
    assert notes["view"] == "보기이름 T82", notes
    # 설명
    dbl_and_fill(pg, '.node[data-id="T1"] .ndesc', "설명 고침 T82", True)
    notes["desc"] = wf(pg, "(w.eff('T1').props||{}).description")
    assert notes["desc"] == "설명 고침 T82", notes
    # 하위흐름: 더블클릭은 보기 열기, 오른쪽 클릭 메뉴로 이름
    pg.click('#palFlow .p[data-type="subflow"]'); pg.wait_for_timeout(150)
    sid = wf(pg, "w.sel.id")
    try:
        pg.select_option("#f-props-subflow", "arch")
    except Exception:
        pass
    b = box(pg, f'.node[data-id="{sid}"]')
    vid0 = wf(pg, "w.viewId")
    pg.mouse.dblclick(b["x"] + 40, b["y"] + 30); pg.wait_for_timeout(200)
    notes["sub_open"] = wf(pg, "w.viewId") != vid0
    if notes["sub_open"] and pg.locator("#btnBack").is_visible():
        pg.click("#btnBack"); pg.wait_for_timeout(200)
    b = box(pg, f'.node[data-id="{sid}"]')
    pg.mouse.click(b["x"] + 20, b["y"] + 12, button="right"); pg.wait_for_timeout(150)
    menu = pg.locator('#popMenu button[data-pick="rename"]')
    assert menu.count() and menu.is_visible(), "오른쪽 클릭에 '이름 고치기'가 없다"
    menu.click(); pg.wait_for_timeout(100)
    loc = pg.locator("#titleEdit, #inlineEdit").first
    assert loc.is_visible()
    loc.fill("하위흐름 T82"); loc.press("Enter"); pg.wait_for_timeout(200)
    notes["sub_title"] = wf(pg, f"(w.doc.nodes||[]).find(n=>n.id==='{sid}').title")
    assert notes["sub_title"] == "하위흐름 T82", notes
    return {"shots": [shot(pg, "T82_desktop_inline")], "note": json.dumps(notes, ensure_ascii=False)}


def main():
    tests = [t82]
    ok = 0
    with sync_playwright() as pw:
        C = Ctx(pw)
        for fn in tests:
            name, desc = fn._t
            try:
                rec = fn(C) or {}
                rec.update(name=name, desc=desc, ok=True); ok += 1
                print(f"PASS {name} {desc} :: {rec.get('note','')}")
                RESULTS.append(rec)
            except Exception as e:
                rec = {"name": name, "desc": desc, "ok": False, "error": f"{type(e).__name__}: {e}", "trace": traceback.format_exc()[-2000:]}
                print(f"FAIL {name} {desc}\n     {rec['error'][:900]}\n{rec.get('trace','')}")
                RESULTS.append(rec)
        C.b.close()
    (APP / "tests" / "results_s13.json").write_text(json.dumps(RESULTS, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"{ok}/{len(RESULTS)} 통과")
    return 0 if ok == len(RESULTS) else 1


if __name__ == "__main__":
    raise SystemExit(main())
