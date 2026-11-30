#!/usr/bin/env python3
"""src/를 묶어 workflow-tree.html 한 파일로 만든다. 글꼴은 같은 폴더 fonts/에서 읽는다.
아이패드판 폴더(단일 HTML + PWA)도 함께 만든다."""
import json, pathlib, shutil, re
from PIL import Image

root = pathlib.Path(__file__).resolve().parent
src = root / "src"
pack = root.parent / "아이패드판"
EXT = ("pdffont.js", "ext_a.js", "ext_b.js", "ext_c.js", "ext_d.js", "ext_e.js")

DESKTOP_CSP = "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src file: data:; img-src data: blob:; connect-src 'none'"
PWA_CSP = "default-src 'none'; style-src 'unsafe-inline'; script-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; connect-src 'self'; worker-src 'self'; manifest-src 'self'"

PWA_HEAD = """<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#0B1728">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="워크플로트리">
<link rel="apple-touch-icon" href="icons/icon-180.png">
<link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png">
"""

SW_REGISTER = """
<script>
(function () {
  if (!('serviceWorker' in navigator)) return;
  function showBar(){ var b = document.getElementById('updBar'); if (b) b.hidden = false; }
  function checkVersion(){
    fetch('./version.json', {cache:'no-store'}).then(function (r) { return r.json(); }).then(function (v) {
      var cur = window.__wf && window.__wf.build;
      if (v && v.build && cur && v.build !== cur) showBar();
    }).catch(function () {});
  }
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('./sw.js').then(function (reg) {
      function offer(){ if (reg.waiting) showBar(); }
      offer();
      reg.addEventListener('updatefound', function () {
        var w = reg.installing; if (!w) return;
        w.addEventListener('statechange', function () {
          if (w.state === 'installed' && navigator.serviceWorker.controller) offer();
        });
      });
      setInterval(function () { reg.update().catch(function () {}); }, 30 * 60 * 1000);
    }).catch(function (e) { console.warn('서비스 워커를 등록하지 못했다', e); });
    setTimeout(checkVersion, 3000);
    setInterval(checkVersion, 30 * 60 * 1000);
  });
})();
</script>
"""

def read_ipad_release():
    m = re.search(r"const APP_BUILD = '([^']+)'", (src / "app.js").read_text(encoding="utf-8"))
    if not m:
        raise SystemExit("app.js에서 APP_BUILD를 찾지 못했다")
    return m.group(1)


def sw_js(release: str) -> str:
    cache = "wftree-" + release
    return f"""/* 워크플로우 트리 제작기 아이패드판. 온라인이면 네트워크 우선, 실패 시에만 캐시. 문서는 캐시하지 않는다. */
const CACHE = '{cache}';
const BUILD = '{release}';
const SHELL = [
  './',
  './index.html',
  './version.json',
  './manifest.webmanifest',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon.svg',
  './fonts/NotoSansKR-Regular.woff',
  './fonts/NotoSansKR-Medium.woff',
  './fonts/NotoSansKR-Bold.woff'
];
self.addEventListener('install', event => {{
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
}});
self.addEventListener('activate', event => {{
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
}});
self.addEventListener('message', event => {{
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
}});
self.addEventListener('fetch', event => {{
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(event.request).then(res => {{
      if (res && res.ok) {{
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(event.request, copy));
      }}
      return res;
    }}).catch(() => caches.match(event.request).then(hit => hit || caches.match('./index.html')))
  );
}});
"""


# 아래 MANIFEST description은 pack_ipad에서 판 번호를 넣어 다시 쓴다.

MANIFEST = {
    "name": "워크플로우 트리 제작기",
    "short_name": "워크플로트리",
    "description": "AI 워크플로우 트리를 그리고 저장하는 도구 (아이패드판 v1.2.4-ipad). 문서는 기기에만 저장된다.",
    "start_url": "./index.html",
    "scope": "./",
    "display": "standalone",
    "orientation": "any",
    "background_color": "#070F1C",
    "theme_color": "#0B1728",
    "lang": "ko",
    "icons": [
        {"src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
        {"src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable"}
    ]
}


def build_html():
    html = (src / "index.html").read_text(encoding="utf-8")
    css = (src / "app.css").read_text(encoding="utf-8")
    js = (src / "app.js").read_text(encoding="utf-8")
    ext = "\n".join((src / f).read_text(encoding="utf-8") for f in EXT)
    js = js.replace("/*EXT*/", ext, 1)
    sample = json.loads((src / "sample.wftree.json").read_text(encoding="utf-8"))
    sample_txt = json.dumps(sample, ensure_ascii=False).replace("</", "<\\/")
    out = html.replace("/*CSS*/", css, 1).replace("/*SAMPLE*/", sample_txt, 1).replace("/*JS*/", js.replace("</script", "<\\/script"), 1)
    return out, sample


def write_icons(dest: pathlib.Path):
    dest.mkdir(parents=True, exist_ok=True)
    src_svg = root / "electron" / "assets" / "icon.svg"
    src_512 = root / "electron" / "assets" / "icon_512.png"
    shutil.copy2(src_svg, dest / "icon.svg")
    im = Image.open(src_512).convert("RGBA")
    for size, name in ((512, "icon-512.png"), (192, "icon-192.png"), (180, "icon-180.png")):
        out = im.resize((size, size), Image.Resampling.LANCZOS)
        out.save(dest / name, "PNG")


def pack_ipad(single: str, sample: dict):
    if pack.exists():
        shutil.rmtree(pack)
    pwa = pack / "pwa"
    pwa.mkdir(parents=True)
    # 단일 HTML (데스크톱과 같은 CSP: 파일로 열 때·기존 시험용)
    (pack / "workflow-tree.html").write_text(single, encoding="utf-8")
    # 글꼴 (단일 HTML·PWA 공통)
    fonts_src = root / "fonts"
    shutil.copytree(fonts_src, pack / "fonts")
    shutil.copytree(fonts_src, pwa / "fonts")
    # PWA HTML
    pwa_html = single.replace(DESKTOP_CSP, PWA_CSP, 1)
    if DESKTOP_CSP not in single:
        raise SystemExit("데스크톱 CSP를 찾지 못해 PWA HTML을 만들지 않았다")
    # </head>·</body> 문자열이 내보내기 템플릿에도 있으므로 문서의 첫 머리·마지막 몸통만 고친다.
    head_i = pwa_html.find("</head>")
    if head_i < 0:
        raise SystemExit("PWA HTML에서 </head>를 찾지 못했다")
    pwa_html = pwa_html[:head_i] + PWA_HEAD + pwa_html[head_i:]
    body_i = pwa_html.rfind("</body>")
    if body_i < 0:
        raise SystemExit("PWA HTML에서 </body>를 찾지 못했다")
    pwa_html = pwa_html[:body_i] + SW_REGISTER + pwa_html[body_i:]
    # 공개 호스팅용: 예시 문서의 회사 세션 이름만 일반 이름으로 바꾼다. 데스크톱 단일 HTML은 그대로 둔다.
    pwa_html = pwa_html.replace("FoodRegLab 검토 세션", "검토 세션")
    (pwa / "index.html").write_text(pwa_html, encoding="utf-8")
    release = read_ipad_release()
    (pwa / "sw.js").write_text(sw_js(release), encoding="utf-8")
    (pwa / "version.json").write_text(
        json.dumps({"build": release, "name": "워크플로우 트리 제작기 아이패드판"}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    man = dict(MANIFEST)
    man["description"] = f"AI 워크플로우 트리를 그리고 저장하는 도구 (아이패드판 v{release}). 문서는 기기에만 저장된다."
    (pwa / "manifest.webmanifest").write_text(
        json.dumps(man, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    write_icons(pwa / "icons")
    # 예시 문서만 (회사·실제 트리 없음)
    (pack / "샘플.wftree.json").write_text(
        json.dumps(sample, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    # 단일 HTML만 따로 복사해 두기 쉽게
    (pwa / "README.txt").write_text(
        "이 폴더가 HTTPS 호스팅의 사이트 루트다. 문서는 올리지 않는다.\n",
        encoding="utf-8",
    )
    guide = root.parent / "사용법" / "아이패드_사용_설치_안내.md"
    if guide.is_file():
        shutil.copy2(guide, pack / "아이패드_사용_설치_안내.md")


def main():
    out, sample = build_html()
    dest = root / "workflow-tree.html"
    dest.write_text(out, encoding="utf-8")
    print("built", dest, len(out.encode("utf-8")), "bytes")
    pack_ipad(out, sample)
    print("packed", pack, "release", read_ipad_release())


if __name__ == "__main__":
    main()
