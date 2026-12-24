/* 書き込みノート：iPadのノートアプリや印刷用の、通常技の枠だけのシート（絵は自分で描く）。
   画面の見本と note/*.pdf は同じ noteSVG() から作る（PDFの作り直しは tools/make_notes.py）。 */
const NOTE_COLS = [["弱", "#2f86e8", "L"], ["中", "#e0a100", "M"], ["強", "#e0392f", "H"]];
const NOTE_ROWS = [["立ち", "P", "s"], ["屈み", "P", "c"], ["立ち", "K", "s"], ["屈み", "K", "c"]];
/* 有利フレームの書き方：4→+4、D→ダウン、公式に値がない→— */
function noteVal(x) {
  const t = String(x ?? "").replace(/^※/, "").trim();
  if (!t) return "—"; if (/^D/.test(t)) return "ダウン";
  return /^\d/.test(t) && t !== "0" ? "+" + t : t.replace(/^-/, "−");
}
function noteSVG(c, blank, date) {
  const FF = `font-family="'M PLUS Rounded 1c','Hiragino Maru Gothic ProN','Noto Sans CJK JP',sans-serif"`, INK = "#1d1f26", SUB = "#7b8090";
  const e = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const T = (x, y, s, size, o = "") => `<text x="${x}" y="${y}" font-size="${size}" ${/fill=/.test(o) ? "" : `fill="${INK}"`} ${/font-weight/.test(o) ? "" : `font-weight="800"`} ${o}>${e(s)}</text>`;
  const box = (x, y, w, h, r = 12, sw = 2.4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="#fff" stroke="${INK}" stroke-width="${sw}"/>`;
  const X0 = 112, CW = 216, GX = 13, Y0 = 270, CH = 176, GY = 13, ST = 44;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 816 1056" ${FF} role="img" aria-label="${e(c.name)} 通常技の書き込みシート"><rect width="816" height="1056" fill="#fff"/>`;
  // 見出し（左の点線は顔を描く枠）
  s += box(28, 24, 760, 92) + `<rect x="38" y="33" width="92" height="74" rx="8" fill="none" stroke="#b9bdc9" stroke-width="1.4" stroke-dasharray="5 5"/>`;
  s += T(150, 85, c.name, 40) + T(708, 82, "通常技", 27, `text-anchor="end"`) + `<circle cx="748" cy="70" r="24" fill="${INK}"/>` + T(748, 81, "C", 30, `text-anchor="middle" fill="#fff"`);
  // まとめ
  s += box(28, 126, 760, 104) + T(44, 149, "かんたんまとめ", 15, `fill="${SUB}"`);
  NOTE_COLS.forEach(([t, col], i) => (s += T(X0 + i * (CW + GX) + CW / 2, 261, t, 25, `text-anchor="middle" fill="${col}"`)));
  NOTE_ROWS.forEach(([pose, btn, pk], r) => {
    const y = Y0 + r * (CH + GY);
    [pose[0], pose[1], btn].forEach((ch, k) => (s += T(66, y + 54 + k * 46, ch, k === 2 ? 42 : 36, `text-anchor="middle"`)));
    NOTE_COLS.forEach(([, , str], i) => {
      const x = X0 + i * (CW + GX), n = c.normals.find(n => n.key === pk + str + btn), f = n?.frames?.[0] || [];
      s += box(x, y, CW, CH, 8) + `<path d="M${x} ${y + CH - ST}H${x + CW}M${x + CW / 2} ${y + CH - ST}V${y + CH}" stroke="${INK}" stroke-width="1.6"/>`;
      [["ヒット", f[4]], ["ガード", f[5]]].forEach(([lb, v], k) => {
        const cx = x + CW / 4 + k * CW / 2; s += T(cx, y + CH - ST + 14, lb, 11.5, `text-anchor="middle" font-weight="500" fill="${SUB}"`);
        if (!blank) { const t = noteVal(v); s += T(cx, y + CH - 8, t, t === "ダウン" ? 19 : 24, `text-anchor="middle"`); }
      });
    });
  });
  s += T(28, 1040, blank ? "ヒット・ガードの有利フレームを自分で書きこもう" : "数字は有利フレーム（＋が自分の有利）。ダウン＝相手が倒れる。ボタンをためる技は、ためない場合の数字", 11, `font-weight="500" fill="${SUB}"`);
  if (!blank) s += T(788, 1040, `${date} 時点`, 11, `text-anchor="end" font-weight="500" fill="${SUB}"`);
  return s + "</svg>";
}

/* ---------- 画面 ---------- */
let noteBlob = null;
const noteFile = (id, blank) => `note/${id}${blank ? "_blank" : ""}.pdf?v=${DATA.framesUpdated}`;
function renderNote() {
  const c = CHARS.find(x => x.id === PREF.nChar) || CHARS[0], blank = !!PREF.nBlank, raw = DATA.chars.find(x => x.id === c.id);
  const kind = blank ? "数字なし" : "数字入り", fname = `${c.name}_通常技C_${kind}.pdf`;
  $("#main").innerHTML = `${charBar(c.id, "data-nchar")}
    <div class="notewrap">
      <div class="panel noteside">
        <h2 style="margin:0">書き込みノート</h2>
        <div class="note">通常技の枠だけのシートです。iPadのノートアプリに読み込んで、技の絵を自分で描いて覚えます。</div>
        <div class="seg" role="group" aria-label="シートの種類"><button data-nblank="0" aria-pressed="${!blank}">数字入り</button><button data-nblank="1" aria-pressed="${blank}">数字なし</button></div>
        <a class="btn primary" href="${noteFile(c.id, blank)}" target="_blank" rel="noopener">${esc(c.name)}のPDFを開く</a>
        <button class="btn" id="noteShare" hidden>ノートアプリに送る</button>
        <a class="btn" href="${noteFile(c.id, blank)}" download="${esc(fname)}">PDFを保存</a>
        <a class="btn" href="${noteFile("all", blank)}" download="全キャラ_通常技C_${kind}.pdf">全${CHARS.length}キャラまとめて保存</a>
        <div class="note">「C」はクラシック操作の意味です。数字は公式フレームデータ（${esc(DATA.framesUpdated)}取得）。</div>
      </div>
      <div class="notesheet">${noteSVG(raw, blank, DATA.framesUpdated.replace(/-/g, "/"))}</div>
    </div>`;
  $(".charbar [aria-current=true]")?.scrollIntoView({ block: "nearest", inline: "center" });
  // 共有は押した直後でないと開けないので、PDFを先に読んでおく
  const key = noteFile(c.id, blank); noteBlob = null;
  if (navigator.canShare) fetch(key).then(r => r.ok ? r.blob() : null).then(b => {
    if (!b || key !== noteFile((CHARS.find(x => x.id === PREF.nChar) || CHARS[0]).id, !!PREF.nBlank)) return;
    const f = new File([b], fname, { type: "application/pdf" }); const bt = $("#noteShare");
    if (bt && navigator.canShare({ files: [f] })) { noteBlob = f; bt.hidden = false; }
  }).catch(() => {});
}
if (typeof document !== "undefined") document.addEventListener("click", e => {
  const c = e.target.closest("[data-nchar]"); if (c) { PREF.nChar = c.dataset.nchar; savePref(); renderNote(); return; }
  const b = e.target.closest("[data-nblank]"); if (b) { PREF.nBlank = b.dataset.nblank === "1"; savePref(); renderNote(); return; }
  if (e.target.closest("#noteShare") && noteBlob) navigator.share({ files: [noteBlob] }).catch(() => {});
});
