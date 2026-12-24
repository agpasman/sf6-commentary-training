/* 書き込みノート：iPadのノートアプリや印刷用の、通常技の枠だけのシート（絵は自分で描く）。
   画面の見本と note/*.pdf は同じ noteSVG() から作る（PDFの作り直しは tools/make_notes.py）。 */
const NOTE_VER = 2; // シートの見た目を変えたら上げる（古いPDFのキャッシュを避けるため）
const NOTE_COLS = [["弱", "#3b8f9f", "#e3f3f6", "L"], ["中", "#8f8a1f", "#f8f6cf", "M"], ["強", "#b83c3c", "#fbe6e6", "H"]];
const NOTE_ROWS = [["立ち", "P", "s"], ["屈み", "P", "c"], ["立ち", "K", "s"], ["屈み", "K", "c"]];
/* 有利フレーム → [表示, 背景色, 文字色]。＋は緑、−は赤、±0は灰、ダウンは濃い緑、公式に値がなければ — */
function noteVal(x) {
  const t = String(x ?? "").replace(/^※/, "").trim();
  if (!t) return ["—", "#eef0f5", "#7b8090"]; if (/^D/.test(t)) return ["ダウン", "#0f8f5b", "#fff"];
  const v = parseInt(t, 10); if (v === 0) return ["±0", "#e6e9f0", "#4a5064"];
  return v > 0 ? ["+" + v, "#d3f3e2", "#07794a"] : ["-" + -v, "#ffdce1", "#cc1f3d"];
}
function noteSVG(c, blank, date) {
  const DISP = `font-family="'Dela Gothic One','Hiragino Sans',sans-serif"`, INK = "#141829", SUB = "#5d647c", LINE = "#aab0c2", YEL = "#ffd21f";
  const e = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const T = (x, y, s, size, fill = INK, o = "") => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${o.includes("Dela") ? 400 : 700}" ${o}>${e(s)}</text>`;
  const R = (x, y, w, h, r, fill, o = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${o}/>`;
  const I = (f, x, y, w) => `<image href="img/${f}.png" x="${x}" y="${y}" width="${w}" height="${w}"/>`;
  const MID = `text-anchor="middle"`, PK = { P: "punch", K: "kick" };
  const X0 = 116, CW = 218, GX = 10, Y0 = 266, CH = 180, GY = 10, ST = 46;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 816 1056" font-family="'Zen Kaku Gothic New','Hiragino Sans',sans-serif" role="img" aria-label="${e(c.name)} 通常技の書き込みシート">` + R(0, 0, 816, 1056, 0, "#fff");
  // 見出しの帯（左の白い枠に顔を描く）
  s += R(0, 0, 816, 118, 0, INK) + R(0, 118, 816, 5, 0, YEL) + R(26, 14, 96, 90, 10, "#fff");
  s += T(144, 81, c.name, 46, "#fff", DISP) + T(790, 56, "通常技", 25, YEL, `text-anchor="end"`) + T(790, 86, "クラシック操作", 16, "#c5cae0", `text-anchor="end"`);
  // まとめ
  s += R(26, 137, 764, 80, 10, "#fff", `stroke="${LINE}" stroke-width="1.6"`) + T(40, 157, "かんたんまとめ", 13, SUB);
  NOTE_COLS.forEach(([t, col, bg], i) => { const x = X0 + i * (CW + GX); s += R(x, 229, CW, 29, 8, bg) + T(x + CW / 2, 251, t, 21, col, MID); });
  NOTE_ROWS.forEach(([pose, btn, pk], r) => {
    const y = Y0 + r * (CH + GY);
    s += R(26, y, 80, CH, 10, "#eef0f6") + T(66, y + 66, pose, 28, INK, MID) + I(PK[btn] + "_any", 38, y + 84, 56);
    NOTE_COLS.forEach(([, , , str], i) => {
      const x = X0 + i * (CW + GX), n = c.normals.find(n => n.key === pk + str + btn), f = n?.frames?.[0] || [], sy = y + CH - ST;
      s += R(x, y, CW, CH, 10, "#fff");
      [["ヒット", f[4]], ["ガード", f[5]]].forEach(([lb, v], k) => {
        const [t, bg, col] = blank ? ["", "#fff", SUB] : noteVal(v), l = x + k * CW / 2, w = CW / 2, cr = 10;
        // 下の角だけ丸い四角
        s += k ? `<path d="M${l} ${sy}h${w}v${ST - cr}a${cr} ${cr} 0 0 1 -${cr} ${cr}h-${w - cr}z" fill="${bg}"/>` : `<path d="M${l} ${sy}h${w}v${ST}h-${w - cr}a${cr} ${cr} 0 0 1 -${cr} -${cr}z" fill="${bg}"/>`;
        s += T(l + 9, sy + 28, lb, 12, blank ? SUB : col) + (t ? T(l + (t === "ダウン" ? 76 : 75), sy + (t === "ダウン" ? 30 : 33), t, t === "ダウン" ? 17 : 29, col, MID) : "");
      });
      s += `<path d="M${x} ${sy}h${CW}M${x + CW / 2} ${sy}v${ST}" stroke="${LINE}" stroke-width="1.2"/>` + R(x, y, CW, CH, 10, "none", `stroke="${LINE}" stroke-width="1.6"`);
      s += I(`${PK[btn]}_${str.toLowerCase()}`, x + 7, y + 7, 34);
    });
  });
  if (blank) s += T(26, 1042, "ヒット・ガードの有利フレームを自分で書きこもう", 11.5, SUB);
  else {
    let lx = 26; [["+", "自分が有利", "+1"], ["-", "自分が不利", "-1"], ["↓", "ダウン", "D"]].forEach(([, lb, v]) => { s += R(lx, 1031, 14, 14, 3, noteVal(v)[1], `stroke="${noteVal(v)[2] === "#fff" ? noteVal(v)[1] : noteVal(v)[2]}" stroke-width="1"`) + T(lx + 20, 1042, lb, 11.5, SUB); lx += lb.length * 11.5 + 36; });
    s += T(lx, 1042, "ボタンをためる技は、ためない場合の数字", 11.5, SUB) + T(790, 1042, `${date} 時点`, 11.5, SUB, `text-anchor="end"`);
  }
  return s + "</svg>";
}

/* ---------- 画面 ---------- */
let noteBlob = null;
const noteFile = (id, blank) => `note/${id}${blank ? "_blank" : ""}.pdf?v=${DATA.framesUpdated}-${NOTE_VER}`;
function renderNote() {
  const c = CHARS.find(x => x.id === PREF.nChar) || CHARS[0], blank = !!PREF.nBlank, raw = DATA.chars.find(x => x.id === c.id);
  const kind = blank ? "数字なし" : "数字入り", fname = `${c.name}_通常技_${kind}.pdf`;
  $("#main").innerHTML = `${charBar(c.id, "data-nchar")}
    <div class="notewrap">
      <div class="panel noteside">
        <h2 style="margin:0">書き込みノート</h2>
        <div class="note">通常技の枠だけのシートです。iPadのノートアプリに読み込んで、技の絵を自分で描いて覚えます。</div>
        <div class="seg" role="group" aria-label="シートの種類"><button data-nblank="0" aria-pressed="${!blank}">数字入り</button><button data-nblank="1" aria-pressed="${blank}">数字なし</button></div>
        <a class="btn primary" href="${noteFile(c.id, blank)}" target="_blank" rel="noopener">${esc(c.name)}のPDFを開く</a>
        <button class="btn" id="noteShare" hidden>ノートアプリに送る</button>
        <a class="btn" href="${noteFile(c.id, blank)}" download="${esc(fname)}">PDFを保存</a>
        <a class="btn" href="${noteFile("all", blank)}" download="全キャラ_通常技_${kind}.pdf">全${CHARS.length}キャラまとめて保存</a>
        <div class="note">数字は公式フレームデータ（${esc(DATA.framesUpdated)}取得）。</div>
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
