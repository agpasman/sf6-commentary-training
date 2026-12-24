/* 書き込みノート：iPadのノートアプリや印刷用の、通常技の枠だけのシート（絵は自分で描く）。
   画面の見本と note/*.pdf は同じ noteSVG() から作る（PDFの作り直しは tools/make_notes.py）。 */
const NOTE_VER = 4; // シートの見た目を変えたら上げる（古いPDFのキャッシュを避けるため）
const NOTE_COLS = [["弱", "#3b8f9f", "#e3f3f6", "L"], ["中", "#8f8a1f", "#f8f6cf", "M"], ["強", "#b83c3c", "#fbe6e6", "H"]];
const NOTE_ROWS = [["立ち", "P", "s"], ["屈み", "P", "c"], ["立ち", "K", "s"], ["屈み", "K", "c"]];
/* 顔の枠：[x, y, 幅, 高さ, 角の丸み]。使う人が選んだ画像（その端末の中だけに保存）を入れる */
const NOTE_FACE_BOX = { n: [26, 14, 96, 90, 10], sp: [22, 6, 51.2, 48, 6] };
const noteFace = id => (typeof NOTE_FACES === "object" && NOTE_FACES[id]) || "";
function noteFaceSVG(id, k, x, y, w, h, r) {
  const u = noteFace(id); if (!u) return ""; const q = `nface-${k}-${id}`;
  return `<clipPath id="${q}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/></clipPath><image href="${u}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${q})"/>`;
}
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
  s += R(0, 0, 816, 118, 0, INK) + R(0, 118, 816, 5, 0, YEL) + R(26, 14, 96, 90, 10, "#fff") + noteFaceSVG(c.id, "n", 26, 14, 96, 90, 10);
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

/* ---------- 特殊技・必殺技・SAのカードシート（1キャラ1ページ） ---------- */
const NOTE_CAT = { "特殊技": ["#dfe6f7", "#2d4a94"], "必殺技": ["#fff0b8", "#7a5a00"], "SA": ["#eadcfb", "#6a2fb5"] };
const NOTE_SC = { "弱": "#3b8f9f", "中": "#8f8a1f", "強": "#b83c3c", "OD": "#6a2fb5" };
const noteW = (t, size) => [...String(t)].reduce((a, c) => a + (/[ -~]/.test(c) ? 0.58 : 1), 0) * size;
/* 出すための条件だけ残す（「〜で性質変化」などの補足は省く） */
const NOTE_SKIP = /変化|アップ|派生可能|動作継続|フェイント|キャンセル可能|ホールド可能|入力なし/;
const noteParen = t => (String(t || "").match(/（(?:[^（）]|（[^（）]*）)*）|\([^)]*\)/g) || []).map(x => x.slice(1, -1)).filter(x => !NOTE_SKIP.test(x));
/* 値が幅をもつもの（-3～7 など）も色分けできる形にする */
function noteVal2(x) {
  const t = String(x ?? "").replace(/^※/, "").replace(/※.*$/, "").trim();
  if (!/\d|^D/.test(t)) return ["—", "#eef0f5", "#7b8090"];
  if (!t.includes("～")) return noteVal(t);
  const [a, b] = t.split("～").map(Number), g = v => (v > 0 ? "+" + v : String(v)), k = noteVal(a >= 0 && b > 0 ? 1 : a < 0 && b <= 0 ? -1 : 0);
  return [g(a) + "～" + g(b), k[1], k[2]];
}
/* 強さ・段ごとの行を、カードに載せる列にまとめる */
function noteStats(m) {
  let rows = (m.frames || []).map(f => ({ l: String(f[0] || "").replace(/【\s*】/g, "").replace(/\s+/g, ""), h: f[4], g: f[5] }));
  const only = (fn) => { const r = rows.filter(fn); if (r.length) rows = r; };
  rows = rows.filter(r => !/^SA1シャウト/.test(r.l)); // ブランカ：SA2中に出すSA1の行
  only(r => !/[\[【]/.test(r.l)); only(r => !/Lv[2-9]/.test(r.l.replace(/酔いLv\d/g, ""))); only(r => !/ホールド/.test(r.l)); only(r => !/^CA/.test(r.l));
  rows.forEach(r => { const s = r.l.replace(/^\(Lv1\)/, "").match(/^(OD(?:弱|中|強)?|弱|中|強)/); r.s = s ? s[1] : ""; const st = r.l.match(/([1-9１-９])段目/); r.st = st ? +st[1].normalize("NFKC") : 0;
    const d = r.l.match(/^[（(](前方|後方|上方|上|横)[）)]/) || r.l.match(/段目\/(即|ディレイ|大幅ディレイ)派生/); r.d = d ? d[1] : ""; });
  const has = v => /\d|^※?D/.test(String(v || "")), hv = r => has(r.h) || has(r.g);
  if (rows.length === 2 && rows[0].st === 1 && !rows[1].st && !rows[1].s) rows[1].st = 2;
  let note = ""; const strs = new Set(rows.map(r => r.s));
  if (strs.size > 1 && rows.some(r => r.st > 1)) { // 強さ×段：最後の段だけ
    const mx = Math.max(...rows.map(r => r.st));
    rows = rows.some(r => !r.s && r.st === mx) ? rows.filter(r => r.st === mx) : rows.filter(r => r.st === Math.max(...rows.filter(q => q.s === r.s).map(q => q.st)));
    if (rows.every(r => r.st === mx)) note = mx + "段目";
  }
  if (rows.some(hv)) rows = rows.filter(r => hv(r) || (r.s && !rows.some(q => q !== r && hv(q) && q.s.slice(0, 2) === r.s.slice(0, 2) && /^OD/.test(r.s)))); // 数字のない段・飛び道具などの行は省く
  const multi = new Set(rows.map(r => r.s)).size > 1, stg = rows.some(r => r.st > 1), many = rows.length > 4; const cols = [];
  rows.forEach(r => {
    const lb = multi ? r.s || "通常" : stg || r.st ? (r.st || 1) + (many ? "段" : "段目") + (r.d ? "・" + r.d : "") : r.d; const k = r.h + "/" + r.g;
    const same = cols.find(c => c.lb.includes(lb)); if (same) { if (same.k !== k && !same.alt) same.alt = 1; return; }
    const p = cols[cols.length - 1];
    if (p && p.k === k && multi && r.s && p.lb[0] !== "通常" && /^OD/.test(r.s) === /^OD/.test(p.lb[0])) p.lb.push(lb); else cols.push({ lb: [lb], k, h: r.h, g: r.g });
  });
  cols.forEach(c => { if (/^OD/.test(c.lb[0])) { const t = c.lb.map(x => x.slice(2)).join(""); c.lb = ["OD" + (t === "弱中強" ? "" : t)]; } });
  if (!cols.some(c => has(c.h) || has(c.g))) return { cols: [], note };
  return { cols: cols.slice(0, 7), note };
}
/* コマンドをアイコンの並びにする */
function noteCmd(cmd) {
  const out = []; let t = String(cmd || "").replace(/（(?:[^（）]|（[^（）]*）)*）|\([^)]*\)/g, " ");
  const re = /^(?:(1回転)|([1-9])|(弱|中|強)?([PK])|(\+|＋)|\s*(→)\s*|\s*(or)\s*|(長押し|連打|溜め|入力後すぐに))/; let m;
  while (t.length) {
    if ((m = t.match(re))) {
      if (m[1]) out.push({ k: "rot", w: 1 }); else if (m[2]) out.push({ k: "dir", d: +m[2], w: 1 });
      else if (m[4]) out.push({ k: "btn", f: (m[4] === "P" ? "punch_" : "kick_") + ({ "弱": "l", "中": "m", "強": "h" }[m[3]] || "any"), w: 1.08 });
      else if (m[5]) out.push({ k: "txt", t: "+", w: 0.6 }); else if (m[6]) out.push({ k: "seq", w: 0.62 });
      else out.push({ k: "txt", t: m[7] || (m[8] === "入力後すぐに" ? "すぐ" : m[8]), w: (m[7] ? 1.2 : [...(m[8] === "入力後すぐに" ? "すぐ" : m[8])].length * 0.62 + 0.12) });
      t = t.slice(m[0].length);
    } else t = t.slice(1);
  }
  return out;
}
function noteCmdSVG(toks, x, y, w, size) {
  const ANG = { 6: 0, 3: 45, 2: 90, 1: 135, 4: 180, 7: 225, 8: 270, 9: 315 }, sum = a => a.reduce((n, t) => n + t.w, 0);
  // 長いコマンドは「→」の所で2行に分ける
  let lines = [toks], z = Math.min(size, w / Math.max(sum(toks), 0.1));
  if (z < size * 0.72) { const half = sum(toks) / 2; let acc = 0, best = -1, bd = 1e9; toks.forEach((t, i) => { if (t.k === "seq" && Math.abs(acc - half) < bd) { bd = Math.abs(acc - half); best = i; } acc += t.w; }); if (best > 0) { lines = [toks.slice(0, best), toks.slice(best)]; z = Math.min(size * 0.86, w / Math.max(...lines.map(sum))); } }
  let s = ""; lines.forEach((ln, li) => { let cx = x; const cy = y + li * (z + 2) + z / 2; ln.forEach(t => {
    const c = cx + z / 2, r = z / 2 - 0.4;
    if (t.k === "dir" || t.k === "rot") { s += `<circle cx="${c}" cy="${cy}" r="${r}" fill="#2b3252"/>`;
      if (t.k === "rot") s += `<path transform="translate(${c} ${cy}) scale(${z / 20})" d="M5.2-2.6A5.8 5.8 0 1 0 5.6 1.6M5.9-6.2V-2.2H1.9" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
      else if (t.d === 5) s += `<circle cx="${c}" cy="${cy}" r="${z * 0.16}" fill="#fff"/>`;
      else s += `<path transform="translate(${c} ${cy}) rotate(${ANG[t.d]}) scale(${z / 20})" d="M-6-1.7H.6V-5.6L6.6 0 .6 5.6V1.7H-6z" fill="#fff"/>`; }
    else if (t.k === "btn") s += `<image href="img/${t.f}.png" x="${cx + z * 0.04}" y="${cy - z / 2}" width="${z}" height="${z}"/>`;
    else if (t.k === "seq") s += `<path d="M${cx + z * 0.16} ${cy - z * 0.24}l${z * 0.32} ${z * 0.24}l-${z * 0.32} ${z * 0.24}z" fill="#8a91a8"/>`;
    else s += `<text x="${cx + t.w * z / 2}" y="${cy + z * 0.22}" font-size="${z * 0.62}" font-weight="700" fill="#5d647c" text-anchor="middle">${t.t}</text>`;
    cx += t.w * z; }); });
  return { s, h: lines.length * z + (lines.length - 1) * 2 };
}
function noteMovesSVG(c, blank, date) {
  const DISP = `font-family="'Dela Gothic One','Hiragino Sans',sans-serif"`, INK = "#141829", SUB = "#5d647c", LINE = "#aab0c2", YEL = "#ffd21f";
  const e = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const T = (x, y, s, size, fill = INK, o = "") => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${o.includes("Dela") ? 400 : 700}" ${o}>${e(s)}</text>`;
  const R = (x, y, w, h, r, fill, o = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${o}/>`;
  const MID = `text-anchor="middle"`, END = `text-anchor="end"`;
  const list = ["特殊技", "必殺技", "SA"].flatMap(k => c.moves.filter(m => m.cat === k)), n = list.length;
  const COL = n > 24 ? 5 : 4, ROW = Math.ceil(n / COL), G = 7, X0 = 22, Y0 = 74, W = (816 - X0 * 2 - G * (COL - 1)) / COL, H = (1056 - Y0 - 24 - G * (ROW - 1)) / ROW;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 816 1056" font-family="'Zen Kaku Gothic New','Hiragino Sans',sans-serif" role="img" aria-label="${e(c.name)} 特殊技・必殺技・SAの書き込みシート">` + R(0, 0, 816, 1056, 0, "#fff");
  s += R(0, 0, 816, 60, 0, INK) + R(0, 60, 816, 4, 0, YEL) + R(22, 6, 51.2, 48, 6, "#fff") + noteFaceSVG(c.id, "sp", 22, 6, 51.2, 48, 6) + T(86, 42, c.name, 30, "#fff", DISP) + T(794, 28, "特殊技・必殺技・SA", 17, YEL, END) + T(794, 48, "クラシック操作", 12, "#c5cae0", END);
  list.forEach((m, i) => {
    const x = X0 + (i % COL) * (W + G), y = Y0 + Math.floor(i / COL) * (H + G), [bg, fg] = NOTE_CAT[m.cat], id = `nc${blank ? "b" : ""}-${m.id}`;
    s += `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${W}" height="${H}" rx="8"/></clipPath><g clip-path="url(#${id})">` + R(x, y, W, H, 0, "#fff");
    // 名前
    const kana = m.kana || "", hh = kana ? 32 : 23, ns = Math.min(13.5, 13.5 * (W - 14) / noteW(m.name, 13.5));
    s += R(x, y, W, hh, 0, bg) + (kana ? T(x + 7, y + 11, kana, Math.min(7.5, 7.5 * (W - 14) / noteW(kana, 7.5)), fg) : "") + T(x + 7, y + hh - 7, m.name, ns, INK);
    // コマンドと条件
    const cm = noteCmdSVG(noteCmd(m.cmd), x + 6, y + hh + 4, W - 12, 19); s += cm.s;
    let cy = y + hh + 4 + (noteCmd(m.cmd).length ? cm.h + 2 : 0); const cond = [...noteParen(m.cond), ...noteParen(m.cmd)].join("・") || (/入力なし/.test(m.cond) ? "入力なし" : "");
    if (cond) { const full = (/入力なし/.test(m.cond) && !cond.includes("入力なし") ? "入力なし・" : "") + cond, per = Math.floor((W - 12) / 8.6), ch = [...full], ls = [];
      while (ch.length) ls.push(ch.splice(0, per).join("")); ls.forEach(l => { cy += 10; s += T(x + 6, cy - 1, l, 8.6, SUB); }); }
    // 数字
    const { cols, note } = noteStats(m);
    if (cols.length) {
      const wide = W > 170, lab = wide ? 31 : 17, multi = cols.length > 1 || cols[0].lb[0], th = multi ? 11 : 0, rh = 15, sy = y + H - th - rh * 2, cw = (W - lab) / cols.length;
      s += R(x, sy, lab, th + rh * 2, 0, "#eef0f6") + T(x + lab / 2, sy + th + 11, wide ? "ヒット" : "ヒ", 9, SUB, MID) + T(x + lab / 2, sy + th + rh + 11, wide ? "ガード" : "ガ", 9, SUB, MID);
      if (note) s += T(x + W - 5, sy - 4, note + "の数字", 7.5, SUB, END);
      cols.forEach((cl, j) => {
        const cx = x + lab + j * cw; if (th) { const t = cl.lb.join(""); s += R(cx, sy, cw, th, 0, "#eef0f6") + T(cx + cw / 2, sy + 9, t, Math.min(8.6, 8.6 * (cw - 2) / noteW(t, 8.6)), cl.lb.length === 1 ? NOTE_SC[t] || SUB : SUB, MID); }
        [cl.h, cl.g].forEach((v, k) => { const [t, vb, vc] = blank ? ["", "#fff", SUB] : noteVal2(v), yy = sy + th + k * rh, fs = Math.min(t === "ダウン" ? 10.5 : 13, 13 * (cw - 4) / noteW(t || "0", 13));
          s += R(cx, yy, cw, rh, 0, vb) + (t ? T(cx + cw / 2, yy + 7.5 + fs * 0.36, t, fs, vc, MID) : ""); });
        s += `<path d="M${cx} ${sy}V${y + H}" stroke="${LINE}" stroke-width=".7"/>`;
      });
      s += `<path d="M${x} ${sy}h${W}M${x} ${sy + th + rh}h${W}${th ? `M${x} ${sy + th}h${W}` : ""}" stroke="${LINE}" stroke-width=".7"/>`;
    }
    s += `</g>` + R(x, y, W, H, 8, "none", `stroke="${LINE}" stroke-width="1.4"`);
  });
  // 余ったマスはメモ欄
  const rest = ROW * COL - n; if (rest) { const x = X0 + (COL - rest) * (W + G), y = Y0 + (ROW - 1) * (H + G); s += R(x, y, rest * W + (rest - 1) * G, H, 8, "#fff", `stroke="${LINE}" stroke-width="1.4" stroke-dasharray="5 5"`) + T(x + 9, y + 18, "メモ", 11, SUB); }
  let lx = 22; Object.entries(NOTE_CAT).forEach(([k, [bg]]) => { s += R(lx, 1037, 11, 11, 2, bg) + T(lx + 15, 1046, k, 9.5, SUB); lx += noteW(k, 9.5) + 26; });
  s += T(lx, 1046, (COL > 4 ? "ヒ＝ヒット　ガ＝ガード　" : "") + (blank ? "有利フレームを自分で書きこもう" : "緑＝自分が有利　赤＝不利　ためる技は、ためない場合の数字　欄がない技は公式に数字なし"), 9.5, SUB);
  if (!blank) s += T(794, 1046, `${date} 時点`, 9.5, SUB, END);
  return s + "</svg>";
}

/* 1キャラ分をまとめたもの：通常技 → 特殊技・必殺技・SA の2ページ */
const noteSetSVG = (c, blank, date) => noteSVG(c, blank, date) + noteMovesSVG(c, blank, date);
const NOTE_KINDS = {
  n: ["通常技", "", "通常技", noteSVG, "通常技の枠だけのシートです。iPadのノートアプリに読み込んで、技の絵を自分で描いて覚えます。"],
  sp: ["特殊技・必殺技・SA", "_sp", "特殊技必殺技", noteMovesSVG, "特殊技・必殺技・SAを、技カードにして1ページに詰めたシートです。カードの空いた所に自分で絵を描きます。"],
  set: ["全部まとめ", "_set", "全技まとめ", noteSetSVG, "1キャラ2ページで、通常技 → 特殊技 → 必殺技 → SA の順に並びます。全キャラまとめて保存すると、キャラごとにこの順で続きます。"],
};
const noteKind = () => NOTE_KINDS[PREF.nKind] || NOTE_KINDS.n;

/* ---------- 画面 ---------- */
let noteBlob = null, noteUrl = "", noteJob = 0;
/* 顔画像はこのブラウザの中だけに置く（shared.json や書き出しには入れない） */
let NOTE_FACES = {}; try { NOTE_FACES = JSON.parse(localStorage.getItem("sf6_note_faces") || "{}") || {}; } catch (e) {}
function saveFaces() { try { localStorage.setItem("sf6_note_faces", JSON.stringify(NOTE_FACES)); return true; } catch (e) { return false; } }
const noteFile = (id, blank) => `note/${id}${noteKind()[1]}${blank ? "_blank" : ""}.pdf?v=${DATA.framesUpdated}-${NOTE_VER}`;
const noteCur = () => CHARS.find(x => x.id === PREF.nChar) || CHARS[0];
const loadImg = src => new Promise((ok, ng) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ng(new Error("画像を読み込めませんでした")); im.src = src; });
let pdfLibJob = null;
const needPdfLib = () => pdfLibJob || (pdfLibJob = new Promise((ok, ng) => { const s = document.createElement("script"); s.src = "lib/pdf-lib.min.js"; s.onload = () => ok(PDFLib); s.onerror = () => { pdfLibJob = null; ng(new Error("PDFの部品を読み込めませんでした")); }; document.head.appendChild(s); }));
/* 顔画像を枠の角に合わせて丸く切り抜いたPNGにする */
async function facePng(id) {
  const im = await loadImg(noteFace(id)), c = document.createElement("canvas"); c.width = 384; c.height = 360; const g = c.getContext("2d");
  g.beginPath(); g.roundRect(0, 0, 384, 360, 42); g.clip(); g.drawImage(im, 0, 0, 384, 360);
  return new Uint8Array(await (await new Promise(r => c.toBlob(r, "image/png"))).arrayBuffer());
}
/* できあいのPDFの顔枠に画像を貼る。who＝キャラID か "all" */
async function notePdf(who, blank) {
  const r = await fetch(noteFile(who, blank)); if (!r.ok) throw new Error("PDFを読み込めませんでした");
  const ids = who === "all" ? DATA.chars.map(c => c.id) : [who]; if (!ids.some(noteFace)) return r.blob();
  const L = await needPdfLib(), doc = await L.PDFDocument.load(await r.arrayBuffer()), pages = doc.getPages();
  const kinds = PREF.nKind === "set" ? ["n", "sp"] : [PREF.nKind === "sp" ? "sp" : "n"];
  for (const [i, id] of ids.entries()) {
    if (!noteFace(id)) continue; const png = await doc.embedPng(await facePng(id));
    kinds.forEach((k, j) => { const p = pages[i * kinds.length + j], z = p.getWidth() / 816, [x, y, w, h] = NOTE_FACE_BOX[k]; p.drawImage(png, { x: x * z, y: p.getHeight() - (y + h) * z, width: w * z, height: h * z }); });
  }
  return new Blob([await doc.save()], { type: "application/pdf" });
}
function renderNote() {
  const c = noteCur(), blank = !!PREF.nBlank, raw = DATA.chars.find(x => x.id === c.id), nf = CHARS.filter(x => noteFace(x.id)).length;
  const K = noteKind(), what = K[2], kind = blank ? "数字なし" : "数字入り", fname = `${c.name}_${what}_${kind}.pdf`, face = noteFace(c.id);
  $("#main").innerHTML = `${charBar(c.id, "data-nchar")}
    <div class="notewrap">
      <div class="panel noteside">
        <h2 style="margin:0">書き込みノート</h2>
        <div class="note">${K[4]}</div>
        <div class="seg nkinds" role="group" aria-label="技の種類">${Object.entries(NOTE_KINDS).map(([k, v]) => `<button data-nkind="${k}" aria-pressed="${v === K}">${v[0]}</button>`).join("")}</div>
        <div class="seg" role="group" aria-label="シートの種類"><button data-nblank="0" aria-pressed="${!blank}">数字入り</button><button data-nblank="1" aria-pressed="${blank}">数字なし</button></div>
        <div class="nfacebox"><button class="nfacepic" data-nface="pick" aria-label="${esc(c.name)}の顔画像を選ぶ">${face ? `<img src="${face}" alt="">` : "＋"}</button>
          <div><b>${esc(c.name)}の顔画像</b><div class="row"><button class="btn small" data-nface="pick">${face ? "選び直す" : "画像を選ぶ"}</button>${face ? `<button class="btn small" data-nface="del">外す</button>` : ""}</div>
          <div class="note">登録 ${nf} / ${CHARS.length}キャラ</div></div></div>
        <input type="file" id="nFaceFile" accept="image/*" hidden>
        <a class="btn primary" data-npdf href="${noteFile(c.id, blank)}" target="_blank" rel="noopener">${esc(c.name)}のPDFを開く</a>
        <button class="btn" id="noteShare" hidden>ノートアプリに送る</button>
        <a class="btn" data-npdf href="${noteFile(c.id, blank)}" download="${esc(fname)}">PDFを保存</a>
        <a class="btn" id="noteAll" href="${noteFile("all", blank)}" download="全キャラ_${what}_${kind}.pdf">全${CHARS.length}キャラまとめて保存</a>
        <div class="note">顔画像はこの端末のブラウザの中だけに保存され、公開されません。数字は公式フレームデータ（${esc(DATA.framesUpdated)}取得）。</div>
      </div>
      <div class="notesheet">${K[3](raw, blank, DATA.framesUpdated.replace(/-/g, "/"))}</div>
    </div>`;
  $(".charbar [aria-current=true]")?.scrollIntoView({ block: "nearest", inline: "center" });
  // 共有は押した直後でないと開けないので先に用意しておく。顔画像があれば、貼ったPDFにリンクを差し替える
  const job = ++noteJob; noteBlob = null; if (noteUrl) { URL.revokeObjectURL(noteUrl); noteUrl = ""; }
  if (!face && !navigator.canShare) return;
  if (face) $$("[data-npdf]").forEach(a => a.classList.add("busy"));
  notePdf(c.id, blank).then(b => {
    if (job !== noteJob || !$("#noteShare")) return;
    if (face) { noteUrl = URL.createObjectURL(b); $$("[data-npdf]").forEach(a => (a.href = noteUrl)); }
    const f = new File([b], fname, { type: "application/pdf" });
    if (navigator.canShare?.({ files: [f] })) { noteBlob = f; $("#noteShare").hidden = false; }
  }).catch(e => { if (face && job === noteJob) toast("顔画像入りのPDFを作れませんでした：" + e.message); })
    .finally(() => { if (job === noteJob) $$("[data-npdf]").forEach(a => a.classList.remove("busy")); });
}
/* 顔の切り抜き画面：ドラッグで位置、スライダーで大きさ */
async function openFace(file) {
  if (!file) return; const c = noteCur(), src = URL.createObjectURL(file); let im;
  try { im = await loadImg(src); } catch (e) { URL.revokeObjectURL(src); toast(e.message); return; }
  const W = 384, H = 360, base = Math.max(W / im.width, H / im.height); let z = 1, cx = im.width / 2, cy = im.height > im.width ? H / base / 2 : im.height / 2;
  const next = CHARS[CHARS.findIndex(x => x.id === c.id) + 1];
  openModal(`<h2>${esc(c.name)}の顔の位置を合わせる</h2><p class="note">画像をドラッグして動かし、スライダーで大きさを変えます。</p>
    <canvas id="nfc" width="${W}" height="${H}" class="nfcanvas"></canvas>
    <label class="nfzoom"><span>大きさ</span><input type="range" id="nfz" min="1" max="8" step="0.02" value="1"></label>
    <div class="row" style="justify-content:flex-end"><button class="btn" data-close>やめる</button>${next ? `<button class="btn" id="nfNext">決定して次へ（${esc(next.name)}）</button>` : ""}<button class="btn primary" id="nfOk">決定</button></div>`, () => URL.revokeObjectURL(src));
  const cv = $("#nfc"), g = cv.getContext("2d");
  const draw = () => { const k = base * z, hw = W / k / 2, hh = H / k / 2; cx = Math.min(im.width - hw, Math.max(hw, cx)); cy = Math.min(im.height - hh, Math.max(hh, cy)); g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); g.imageSmoothingQuality = "high"; g.drawImage(im, W / 2 - cx * k, H / 2 - cy * k, im.width * k, im.height * k); };
  draw(); $("#nfz").oninput = e => { z = +e.target.value; draw(); };
  let d = null; cv.onpointerdown = e => { d = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (!d) return; const k = base * z * cv.getBoundingClientRect().width / W; cx -= (e.clientX - d[0]) / k; cy -= (e.clientY - d[1]) / k; d = [e.clientX, e.clientY]; draw(); };
  cv.onpointerup = cv.onpointercancel = () => (d = null);
  const ok = () => { const old = NOTE_FACES[c.id]; NOTE_FACES[c.id] = cv.toDataURL("image/jpeg", 0.86); if (!saveFaces()) { if (old) NOTE_FACES[c.id] = old; else delete NOTE_FACES[c.id]; toast("ブラウザの保存場所がいっぱいで保存できませんでした"); return false; } return true; };
  $("#nfOk").onclick = () => { if (ok()) { closeModal(); renderNote(); toast(c.name + "の顔画像を入れました"); } };
  if (next) $("#nfNext").onclick = () => { if (ok()) { closeModal(); PREF.nChar = next.id; savePref(); renderNote(); $("#nFaceFile").click(); } };
}
if (typeof document !== "undefined") {
  document.addEventListener("click", async e => {
    const c = e.target.closest("[data-nchar]"); if (c) { PREF.nChar = c.dataset.nchar; savePref(); renderNote(); return; }
    const k = e.target.closest("[data-nkind]"); if (k) { PREF.nKind = k.dataset.nkind; savePref(); renderNote(); return; }
    const b = e.target.closest("[data-nblank]"); if (b) { PREF.nBlank = b.dataset.nblank === "1"; savePref(); renderNote(); return; }
    if (e.target.closest("[data-npdf].busy")) { e.preventDefault(); toast("顔画像を入れています。少し待ってからもう一度押してください"); return; }
    const f = e.target.closest("[data-nface]");
    if (f) { if (f.dataset.nface === "del") { delete NOTE_FACES[noteCur().id]; saveFaces(); renderNote(); } else $("#nFaceFile").click(); return; }
    const all = e.target.closest("#noteAll");
    if (all && CHARS.some(x => noteFace(x.id))) {
      e.preventDefault(); if (all.classList.contains("busy")) return; all.classList.add("busy"); toast("顔画像を入れたPDFを作っています…", 6000);
      try { const u = URL.createObjectURL(await notePdf("all", !!PREF.nBlank)), a = document.createElement("a"); a.href = u; a.download = all.download; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000); toast("できました"); } catch (x) { toast("作れませんでした：" + x.message); }
      all.classList.remove("busy"); return;
    }
    if (e.target.closest("#noteShare") && noteBlob) navigator.share({ files: [noteBlob] }).catch(() => {});
  });
  document.addEventListener("change", e => { if (e.target.id === "nFaceFile") { const f = e.target.files[0]; e.target.value = ""; openFace(f); } });
  // パソコンではコピーした画像を貼り付けでも入れられる
  document.addEventListener("paste", e => { if (!$("#nFaceFile")) return; const f = [...(e.clipboardData?.files || [])].find(x => /^image\//.test(x.type)); if (f) { e.preventDefault(); openFace(f); } });
}
