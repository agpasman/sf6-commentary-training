"""note/*.pdf を作り直す。要: pip install playwright / npm i @fontsource/m-plus-rounded-1c
使い方: python3 tools/make_notes.py <node_modules のパス>"""
import sys, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent; nm = pathlib.Path(sys.argv[1]).resolve()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--allow-file-access-from-files"]); pg = b.new_page()
    f = nm / "@fontsource/m-plus-rounded-1c"
    h = pathlib.Path("/tmp/note_gen.html"); h.write_text(f'''<meta charset="utf-8"><link rel="stylesheet" href="file://{f}/500.css"><link rel="stylesheet" href="file://{f}/800.css">
<style>@page{{size:816px 1056px;margin:0}}body{{margin:0}}svg{{display:block;width:816px;height:1056px;break-after:page}}svg:last-child{{break-after:auto}}</style><body></body>
<script src="file://{root}/data.js"></script><script src="file://{root}/note.js"></script>''')
    pg.goto(f"file://{h}")
    ids = pg.evaluate("SF6_DATA.chars.map(c=>c.id)")
    for blank in (False, True):
        for who in ["all"] + ids:
            pg.evaluate("""([w,b])=>{const D=SF6_DATA;document.body.innerHTML=D.chars.filter(c=>w==='all'||c.id===w).map(c=>noteSVG(c,b,D.framesUpdated.replace(/-/g,'/'))).join('')}""", [who, blank])
            pg.evaluate("document.fonts.ready.then(()=>1)"); pg.wait_for_timeout(1500 if who == "all" else 60)
            pg.pdf(path=str(root / "note" / f"{who}{'_blank' if blank else ''}.pdf"), prefer_css_page_size=True, print_background=True)
    b.close()
