"""note/*.pdf を作り直す。要: pip install playwright / npm i @fontsource/dela-gothic-one @fontsource/zen-kaku-gothic-new
使い方: python3 tools/make_notes.py <node_modules のパス>"""
import sys, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent; nm = pathlib.Path(sys.argv[1]).resolve()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--allow-file-access-from-files"]); pg = b.new_page()
    f = nm / "@fontsource"
    h = pathlib.Path("/tmp/note_gen.html"); h.write_text(f'''<meta charset="utf-8"><base href="file://{root}/"><link rel="stylesheet" href="file://{f}/zen-kaku-gothic-new/700.css"><link rel="stylesheet" href="file://{f}/dela-gothic-one/400.css">
<style>@page{{size:816px 1056px;margin:0}}body{{margin:0}}svg{{display:block;width:816px;height:1056px;break-after:page}}svg:last-child{{break-after:auto}}</style><body></body>
<script src="file://{root}/data.js"></script><script src="file://{root}/note.js"></script>''')
    pg.goto(f"file://{h}")
    ids = pg.evaluate("SF6_DATA.chars.map(c=>c.id)")
    for fn, tag, blank in (("noteSVG", "", False), ("noteSVG", "", True), ("noteMovesSVG", "_sp", False), ("noteMovesSVG", "_sp", True), ("noteSetSVG", "_set", False), ("noteSetSVG", "_set", True)):
        for who in ["all"] + ids:
            pg.evaluate("""([w,b,fn])=>{const D=SF6_DATA;document.body.innerHTML=D.chars.filter(c=>w==='all'||c.id===w).map(c=>({noteSVG,noteMovesSVG,noteSetSVG})[fn](c,b,D.framesUpdated.replace(/-/g,'/'))).join('')}""", [who, blank, fn])
            pg.evaluate("document.fonts.ready.then(()=>1)"); pg.evaluate("Promise.all([...document.querySelectorAll('image')].map(i=>{const m=new Image();m.src=i.href.baseVal;return m.decode()})).then(()=>1)"); pg.wait_for_timeout(2500 if who == "all" else 120)
            pg.pdf(path=str(root / "note" / f"{who}{tag}{'_blank' if blank else ''}.pdf"), prefer_css_page_size=True, print_background=True)
    b.close()
