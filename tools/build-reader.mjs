#!/usr/bin/env node
// tools/build-reader.mjs — builds the bilingual (EN/VI) Kindle-style reader
// for "Đôi chân trần" (Barefoot). Output: <repo>/index.html (self-contained, no deps).
// Usage: node tools/build-reader.mjs
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'index.html');
// The site lives at https://publication.solo.engineer/book/barefoot/, so Vercel's output
// directory (deploy/public) holds everything under book/barefoot/ and every URL starts with BASE.
const BASE = '/book/barefoot/';
const ORIGIN = 'https://publication.solo.engineer';
const PUB = join(ROOT, 'deploy', 'public', 'book', 'barefoot');
const SPLASH = readFileSync(join(PUB, 'icons', 'splash.svg'), 'utf8').trim()
  .replace('<svg ', '<svg aria-hidden="true" ');
const MARK = readFileSync(join(PUB, 'icons', 'mark.svg'), 'utf8').trim()
  .replace('<svg ', '<svg class="mark" aria-hidden="true" ');
const WPM = 230;
const NOTES = ['field-note', 'field-note-galaxy'];

const ARCS = [
  { from: 1, to: 3 },
  { from: 4, to: 6 },
  { from: 7, to: 12 },
  { from: 13, to: 18 },
  { from: 19, to: 23 },
];
const ARC_META = {
  en: [
    { name: 'Scroll One \u00b7 The Night Climb', question: 'Why climb in the dark, only to see?' },
    { name: 'Scroll Two \u00b7 Wind Over the Mountains', question: 'What lives in the space between?' },
    { name: 'Scroll Three \u00b7 The Old Forest', question: 'How does a living whole hold together?' },
    { name: 'Scroll Four \u00b7 River and Sea', question: 'What is a wave, once it knows the sea?' },
    { name: 'Scroll Five \u00b7 Back to Life', question: 'What do we build, and what do we choose?' },
  ],
  vi: [
    { name: 'Cuộn thứ nhất \u00b7 Đêm lên núi', question: 'Leo trong bóng tối, chỉ để được nhìn?' },
    { name: 'Cuộn thứ hai \u00b7 Gió qua núi', question: 'Điều gì sống trong khoảng giữa?' },
    { name: 'Cuộn thứ ba \u00b7 Rừng già', question: 'Một tổng thể sống giữ nhau bằng gì?' },
    { name: 'Cuộn thứ tư \u00b7 Sông và biển', question: 'Con sóng là gì, khi đã biết mình là biển?' },
    { name: 'Cuộn thứ năm \u00b7 Về lại đời', question: 'Ta dựng gì, và ta chọn gì?' },
  ],
};
const STR = {
  en: {
    bookTitle: 'Barefoot',
    subtitle: 'Four in the morning,<br>on the mountain',
    epigraph: 'Four a.m. \u2014 a sea of clouds below, not yet named.',
    cred: 'written by a human, with an AI \u00b7 read slowly, the way you would walk',
    altTitle: 'Đôi chân trần', start: 'Begin reading', restart: 'Start from the beginning', cont: 'Continue at', next: 'Next', returnFront: 'Return to Front Matter',
    frontLabel: 'Front Matter', fieldReport: 'Field Report', chapter: 'Chapter',
    appendixLabel: 'Appendix',
    minLeft: 'min left', done: 'done', book: 'book', tocSub: 'Chapters XXIII \u00b7 five scrolls \u00b7 one journey',
    searchPh: 'Search the book\u2026', begin: 'Begin',
    noResults: 'Nothing here yet, only mist.',
    xLabel: 'on X',
    install: 'Install the book', iosHint: 'On iPhone or iPad: tap Share, then \u201cAdd to Home Screen\u201d.',
  },
  vi: {
    bookTitle: 'Đôi chân trần',
    subtitle: 'Bốn giờ sáng<br>trên đỉnh núi',
    epigraph: 'Bốn giờ sáng \u2014 biển mây dưới chân, chưa ai đặt tên.',
    cred: 'một người viết, cùng một AI \u00b7 hãy đọc chậm, như đi thiền hành',
    altTitle: 'Barefoot', start: 'Bắt đầu đọc', restart: 'Đọc lại từ đầu', cont: 'Đọc tiếp tại', next: 'Tiếp', returnFront: 'Quay lại lời dẫn',
    frontLabel: 'Lời dẫn', fieldReport: 'Báo cáo thực địa', chapter: 'Chương',
    appendixLabel: 'Phụ lục',
    minLeft: 'phút nữa', done: 'xong', book: 'cuốn sách', tocSub: 'XXIII chương \u00b7 năm cuộn \u00b7 một hành trình',
    searchPh: 'Tìm trong sách\u2026', begin: 'Khởi đầu',
    noResults: 'Ở đây chỉ có sương thôi.',
    xLabel: 'trên X',
    install: 'Cài sách vào máy', iosHint: 'Trên iPhone hoặc iPad: chạm Chia sẻ, rồi \u201cThêm vào Màn hình chính\u201d.',
  },
};

// ---------- markdown -> html (subset used by the book) ----------
function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function inline(s) {
  return esc(s)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}
function tableBlock(lines) {
  const rows = lines.map(l => l.replace(/^\|/, '').replace(/\|\s*$/, '').split('|').map(c => c.trim()));
  const head = rows[0], sep = rows[1] || [], body = rows.slice(2);
  const align = sep.map(c => (c.startsWith(':') && c.endsWith(':')) ? 'center' : c.endsWith(':') ? 'right' : 'left');
  const th = head.map((c, i) => '<th style="text-align:' + (align[i] || 'left') + '">' + inline(c) + '</th>').join('');
  const trs = body.map(r => '<tr>' + r.map((c, i) => '<td style="text-align:' + (align[i] || 'left') + '">' + inline(c) + '</td>').join('') + '</tr>').join('');
  return '<table><thead><tr>' + th + '</tr></thead><tbody>' + trs + '</tbody></table>';
}
function md2html(md) {
  const lines = md.split('\n');
  let out = [], i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (/^\s*$/.test(line)) { i++; continue; }
    let m;
    if ((m = line.match(/^(#{1,4})\s+(.*)$/))) {
      const h = Math.min(m[1].length, 4);
      out.push('<h' + h + '>' + inline(m[2]) + '</h' + h + '>'); i++; continue;
    }
    if (/^(\-\-\-+|\*\*\*+|___+)\s*$/.test(line)) { out.push('<hr>'); i++; continue; }
    if (/^\s*\|/.test(line)) {
      const tbl = [];
      while (i < lines.length && /^\s*\|/.test(lines[i])) tbl.push(lines[i].trim()), i++;
      out.push(tableBlock(tbl)); continue;
    }
    if (/^>/.test(line)) {
      const q = [];
      while (i < lines.length && /^>/.test(lines[i])) q.push(lines[i].replace(/^>\s?/, '').replace(/\s+$/, '')), i++;
      out.push('<blockquote>' + q.map(l => '<p>' + inline(l) + '</p>').join('') + '</blockquote>');
      continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) items.push(lines[i].replace(/^\s*[-*]\s+/, '')), i++;
      out.push('<ul>' + items.map(t => '<li>' + inline(t) + '</li>').join('') + '</ul>'); continue;
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) items.push(lines[i].replace(/^\s*\d+\.\s+/, '')), i++;
      out.push('<ol>' + items.map(t => '<li>' + inline(t) + '</li>').join('') + '</ol>'); continue;
    }
    const para = [];
    while (i < lines.length && !/^\s*$/.test(lines[i]) && !/^(#{1,4}\s|>|\s*[-*]\s|\s*\d+\.\s|\s*\||(\-\-\-+\s*$))/.test(lines[i])) {
      para.push(lines[i]); i++;
    }
    out.push('<p>' + inline(para.map(l => l.replace(/\s{2,}$/, '\u00a0\u21b5')).join(' ')).replace(/\u00a0\u21b5/g, '<br>') + '</p>');
  }
  return out.join('\n');
}
function plainText(md) {
  return md
    .replace(/^#{1,4}\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/^\s*[-*]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/[|`]/g, ' ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

// ---------- load one edition ----------
function loadEdition(lang) {
  const chDir = join(ROOT, 'book', lang === 'vi' ? 'chapters-vi' : 'chapters');
  const files = readdirSync(chDir).filter(f => f.endsWith('.md')).sort();
  const chapters = files.map((f, idx) => {
    const n = idx + 1;
    const md = readFileSync(join(chDir, f), 'utf8');
    const firstLine = md.split('\n')[0];
    const tm = firstLine.match(/^# (?:Chapter|Ch\u01b0\u01a1ng) ([IVXLC]+): (.+)$/);
    const roman = tm ? tm[1] : String(n);
    const title = tm ? tm[2] : firstLine.replace(/^#\s+/, '');
    // The scroll line under the heading ("*Cuộn thứ nhất · …*") is already shown as the arc label.
    const body = (tm ? md.split('\n').slice(1).join('\n') : md).replace(/^\s*\*(?:Cu\u1ed9n|Scroll) [^*\n]+\*\s*\n/, '');
    const arcIdx = ARCS.findIndex(a => n >= a.from && n <= a.to);
    const text = plainText(md);
    return { id: 'ch-' + n, n, roman, title, arc: arcIdx, words: text.split(/\s+/).length, html: md2html(body), text };
  });
  const frontPath = join(ROOT, 'book', lang === 'vi' ? 'README-vi.md' : 'README.md');
  const frontMd = readFileSync(frontPath, 'utf8');
  const fl = frontMd.split('\n');
  let start = 0;
  if (fl[0] && /^#\s/.test(fl[0])) start = 1;
  if (fl[start] && /^##\s/.test(fl[start])) start++;
  const subtitle = (fl[1] || '').replace(/^##\s+/, '');
  const frontText = plainText(frontMd);
  const front = { id: 'front', subtitle, words: frontText.split(/\s+/).length, html: md2html(fl.slice(start).join('\n')), text: frontText };
  // Field notes, in reading order. The first keeps the id 'appendix' so saved
  // reading positions from earlier versions still resolve.
  const appendices = [];
  NOTES.forEach((base, i) => {
    const notePath = join(ROOT, 'book', base + (lang === 'vi' ? '-vi.md' : '.md'));
    let noteMd;
    try { noteMd = readFileSync(notePath, 'utf8'); } catch (e) { return; /* not in this edition */ }
    const nl = noteMd.split('\n');
    const noteTitle = (nl[0] || '').replace(/^#\s+/, '');
    const noteText = plainText(noteMd);
    appendices.push({ id: i === 0 ? 'appendix' : 'appendix-' + (i + 1), kind: 'appendix', title: noteTitle,
      words: noteText.split(/\s+/).length, html: md2html(nl.slice(1).join('\n')), text: noteText });
  });
  const totalWords = front.words + chapters.reduce((s, c) => s + c.words, 0) + appendices.reduce((s, a) => s + a.words, 0);
  let acc = front.words;
  chapters.forEach(c => { c.cum = acc; acc += c.words; });
  appendices.forEach(a => { a.cum = acc; acc += a.words; });
  const totalMin = Math.round(totalWords / WPM);
  return { front, chapters, appendices, totalWords };
}

// Chapter plates: one ink-wash illustration at the head of each section.
// Prompts and alt text live in tools/plates.json (generate with tools/gen-plates.py).
// Files live in deploy/public/book/barefoot/plates/<id>-<width>.webp (16:9, 800 and 1400 wide).
const PLATES = Object.fromEntries(Object.entries(JSON.parse(readFileSync(join(ROOT, 'tools', 'plates.json'), 'utf8')).plates)
  .map(([id, p]) => [id, { en: p.en, vi: p.vi }]));
for (const id of Object.keys(PLATES)) {
  for (const w of [800, 1400]) readFileSync(join(PUB, 'plates', id + '-' + w + '.webp')); // fail the build if a plate is missing
}

// Chapter washes: the chapter's scene again, as a faint monochrome ink wash fixed behind the text
// (tools/gen-washes.py; landscape and portrait). Greyscale on white: multiplied on the light themes, inverted and screened on dark.
const WASHES = Object.keys(PLATES).filter(id => id.startsWith('ch-'));
for (const id of WASHES) {
  // Landscape for wide screens, portrait (<id>-p-) for tall ones; fail the build if either is missing.
  for (const f of ['-900', '-1600', '-p-720', '-p-1080']) readFileSync(join(PUB, 'washes', id + f + '.webp'));
}

const data = {
  arcs: ARC_META,
  str: STR,
  plates: PLATES,
  plateBase: 'plates/',
  washes: WASHES,
  washBase: 'washes/',
  coverSrc: 'cover.webp',
  editions: { en: loadEdition('en'), vi: loadEdition('vi') },
};

const PAGE = `<!DOCTYPE html>
<html lang="en" data-theme="sepia" data-font="serif">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Đôi chân trần \u2014 Barefoot</title>
<link rel="canonical" href="${ORIGIN}${BASE}">
<meta property="og:url" content="${ORIGIN}${BASE}">
<link rel="icon" href="${BASE}icons/favicon.svg" type="image/svg+xml">
<link rel="icon" href="${BASE}icons/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="${BASE}icons/apple-touch-icon.png">
<link rel="manifest" href="${BASE}manifest.webmanifest">
<meta name="theme-color" content="#efe6d4" id="themeColor">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Barefoot">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="description" content="Four in the morning, on the mountain: a journey through mountains, forests, rivers and sea. Bilingual edition (EN/VI).">
<meta name="twitter:site" content="@_solo_engineer">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,600;1,7..72,400;1,7..72,600&display=swap">
<style>
  html[data-theme=light]{ --bg:#fdfdfc; --fg:#1d1d1f; --muted:#71716d; --bar:rgba(253,253,252,.93); --line:#e4e4df; --accent:#8a5a2e; --sel:#f4e3c2; --card:#f4f4f1; }
  html[data-theme=sepia]{ --bg:#f6efdd; --fg:#4b4033; --muted:#8d7d61; --bar:rgba(246,239,221,.94); --line:#e3d8be; --accent:#8a5a2e; --sel:#eddcae; --card:#efe6cf; }
  html[data-theme=dark] { --bg:#151517; --fg:#cac8c3; --muted:#807e78; --bar:rgba(21,21,23,.93); --line:#2b2b30; --accent:#d2a468; --sel:#43371f; --card:#1c1c20; }
  * { box-sizing:border-box; -webkit-tap-highlight-color:transparent; }
  body { margin:0; background:var(--bg); color:var(--fg);
    font-family:var(--serif); font-size:var(--fs); line-height:1.65;
    transition:background .25s, color .25s; }
  html[data-font=serif] { --serif:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,'Times New Roman',serif; }
  html[data-font=sans]  { --serif:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif; }
  /* Iowan/Palatino render Vietnamese horn letters (ư, ơ) badly; Literata is designed for Vietnamese. */
  html[lang=vi][data-font=serif] { --serif:'Literata','Noto Serif',Georgia,'Times New Roman',serif; }
  ::selection { background:var(--sel); }
  #pbar { position:fixed; top:0; left:0; height:3px; width:0; background:var(--accent); z-index:40; transition:width .15s linear; }
  .topbar { position:fixed; top:0; left:0; right:0; height:52px; z-index:30;
    display:flex; align-items:center; gap:2px; padding:0 6px;
    background:var(--bar); border-bottom:1px solid var(--line);
    backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); }
  .topbar .title { flex:1; min-width:0; text-align:center; font-size:.78rem; color:var(--muted);
    white-space:nowrap; overflow:hidden; text-overflow:ellipsis; letter-spacing:.04em;
    font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif; }
  /* The wordmark: a hairline-set serif name with a tiny vermilion seal dot; it returns to the cover. */
  .brand { flex:none; display:inline-flex; align-items:center; gap:7px; height:38px; padding:0 8px 0 6px; margin-right:2px; border:0; border-radius:9px;
    background:transparent; color:var(--fg); font-family:var(--serif); font-size:.95rem; font-weight:500; letter-spacing:.01em; white-space:nowrap;
    text-decoration:none; cursor:pointer; position:relative; }
  .brand::before { content:""; width:5px; height:5px; flex:none; border-radius:1px; background:#b8321f; opacity:.85; transform:rotate(4deg); }
  html[data-theme=dark] .brand::before { background:#c4503e; }
  .brand::after { content:""; position:absolute; left:19px; right:8px; bottom:6px; height:1px; background:currentColor; opacity:.28; }
  .brand:hover { background:var(--card); }
  .brand:focus-visible { outline:0; box-shadow:0 0 0 1px var(--line), 0 0 10px 1px rgba(184,50,31,.35); }
  @media (max-width:600px) { .topbar .title, #bHome { display:none; } .topbar { gap:0; padding:0 4px; } .topbar .ibtn { width:34px; } .brand { flex:1; min-width:0; justify-content:flex-start; font-size:.88rem; padding:0 4px 0 6px; } .brand span { overflow:hidden; text-overflow:ellipsis; } }
  @media (min-width:601px) { #bHome { display:none; } }
  .ibtn { width:38px; height:38px; border:0; background:transparent; color:var(--fg); border-radius:9px;
    font:inherit; font-size:1rem; cursor:pointer; display:flex; align-items:center; justify-content:center; }
  .ibtn:hover { background:var(--card); }
  .ibtn.small { font-size:.72rem; letter-spacing:.02em; }
  .ibtn[disabled] { opacity:.3; cursor:default; }
  .botbar { position:fixed; bottom:0; left:0; right:0; height:56px; z-index:30;
    display:flex; align-items:center; justify-content:space-between; padding:0 8px;
    background:var(--bar); border-top:1px solid var(--line);
    backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px);
    font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif; }
  .botbar .mid { font-size:.72rem; color:var(--muted); text-align:center; letter-spacing:.03em; }
  .navbtn { border:0; background:transparent; color:var(--fg); font:inherit; font-size:1.05rem;
    padding:8px 14px; border-radius:9px; cursor:pointer; }
  .navbtn:hover { background:var(--card); }
  .navbtn[disabled] { opacity:.25; cursor:default; }
  main { position:relative; z-index:1; max-width:41rem; margin:0 auto; padding:76px 22px 110px; }
  /* The chapter's wash: fixed behind the text like the grain of rice paper. #wash's opacity follows the
     scroll (in as you enter the scene, out toward the end); its two layers cross-fade between chapters. */
  #wash { position:fixed; inset:0; z-index:0; pointer-events:none; opacity:0; transition:opacity .4s linear; }
  #wash i { position:absolute; inset:0; background:no-repeat center 62% / cover; opacity:0; transition:opacity 1.4s ease;
    mix-blend-mode:multiply; }
  #wash i.on { opacity:var(--wash); }
  #wash i.p { background-position:center; }
  html[data-theme=light] { --wash:.42; }
  html[data-theme=sepia] { --wash:.52; }
  html[data-theme=dark]  { --wash:.48; }
  html[data-theme=dark] #wash i { filter:invert(1); mix-blend-mode:screen; }
  @media (prefers-reduced-motion: reduce) { #wash, #wash i { transition:none; } }
  article { display:none; }
  article.active, article.pgclone { display:block; }
  .plate { margin:1.2rem 0 0; }
  .plate img { display:block; width:100%; height:auto; aspect-ratio:16/9; border-radius:6px; background:#0d0c0b; }
  .plate + .ch-head { margin-top:1.8rem; }
  .ch-head { margin:1.6rem 0 2.4rem; }
  .ch-head .arc { font-size:.72rem; text-transform:uppercase; letter-spacing:.22em; color:var(--accent);
    font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif; margin-bottom:.7rem; }
  .ch-head .no { font-size:.85rem; color:var(--muted); margin-bottom:.2rem; }
  .ch-head h1 { font-size:1.9rem; line-height:1.25; margin:.1rem 0 0; font-weight:600; letter-spacing:-.01em; }
  article h2 { font-size:1.28rem; margin:2.6rem 0 1rem; font-weight:600; line-height:1.3; }
  article h3 { font-size:1.02rem; margin:2rem 0 .7rem; font-weight:600; }
  article h4 { font-size:.92rem; margin:1.5rem 0 .5rem; font-weight:600; }
  article p { margin:0 0 1.05rem; text-align:justify; -webkit-hyphens:auto; hyphens:auto; }
  article ul, article ol { margin:0 0 1.15rem; padding-left:1.5rem; }
  article li { margin-bottom:.5rem; }
  article strong { font-weight:650; }
  article hr { border:0; text-align:center; margin:2.4rem 0; }
  article hr::after { content:"\u2726  \u2726  \u2726"; color:var(--muted); letter-spacing:.6em; font-size:.8rem; }
  article blockquote { margin:1.5rem 0; padding:.15rem 0 .15rem 1.1rem; border-left:3px solid var(--accent); }
  article blockquote p { margin:.45rem 0; }
  article table { width:100%; border-collapse:collapse; font-size:.86em; margin:1.4rem 0; display:block; overflow-x:auto; }
  article th, article td { border:1px solid var(--line); padding:7px 10px; text-align:left; vertical-align:top; }
  article th { background:var(--card); font-weight:650; }
  article code { font-family:ui-monospace,Menlo,Consolas,monospace; font-size:.86em; background:var(--card); padding:.1em .35em; border-radius:4px; }
  mark { background:var(--sel); color:inherit; padding:0 .1em; border-radius:2px; }
  .flash { animation:flash 1.6s ease-out 1; }
  @keyframes flash { 0%,40% { background:var(--accent); color:var(--bg); } 100% { background:transparent; } }
  .endnav { margin:3.2rem 0 1rem; text-align:center; }
  .endnav .orn { color:var(--muted); letter-spacing:.7em; font-size:.8rem; margin-bottom:1.2rem; }
  .endnav a { display:inline-flex; align-items:center; justify-content:center; min-height:44px; padding:.5rem .7rem; border:0; border-radius:6px;
    color:var(--muted); text-decoration:none; font-size:.98rem; font-style:italic; background-color:transparent;
    background-image:linear-gradient(currentColor,currentColor); background-repeat:no-repeat; background-position:50% calc(100% - 8px);
    background-size:34% 1px; transition:background-size .8s cubic-bezier(.2,.7,.2,1), color .3s, background-color .3s; }
  .endnav a:hover { color:var(--fg); background-size:100% 1px; background-color:color-mix(in srgb, var(--card) 55%, transparent); }
  .endnav a:focus-visible { outline:0; box-shadow:0 0 0 1px var(--seal-soft), 0 0 14px 2px var(--seal-soft); }
  #backdrop { position:fixed; inset:0; background:rgba(0,0,0,.35); opacity:0; pointer-events:none; transition:opacity .22s; z-index:48; }
  #backdrop.show { opacity:1; pointer-events:auto; }
  #drawer { position:fixed; top:0; bottom:0; left:0; width:min(82vw,340px); z-index:50;
    background:var(--bg); border-right:1px solid var(--line);
    transform:translateX(-102%); transition:transform .25s ease; display:flex; flex-direction:column; }
  #drawer.open { transform:none; }
  #drawer .dhead { padding:14px 16px 10px; border-bottom:1px solid var(--line); }
  #drawer .dhead .bt { font-size:1.05rem; font-weight:650; margin-bottom:.2rem; }
  #drawer .dhead .bs { font-size:.7rem; color:var(--muted); }
  #q { width:100%; margin-top:10px; padding:9px 12px; border:1px solid var(--line); border-radius:8px;
    background:var(--card); color:var(--fg); font:inherit; font-size:.85rem; outline:none; }
  #q:focus { border-color:var(--accent); }
  #dlist { flex:1; overflow-y:auto; padding:8px 8px 16px; }
  .arc { margin-top:14px; padding:0 10px 4px; }
  .arc .an { font-size:.68rem; text-transform:uppercase; letter-spacing:.18em; color:var(--accent);
    font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif; font-weight:600; }
  .arc .aq { font-size:.72rem; color:var(--muted); margin:.15rem 0 .3rem; font-style:italic; }
  .toc-i { display:flex; align-items:baseline; gap:8px; width:100%; text-align:left; border:0; background:transparent;
    color:var(--fg); font:inherit; font-size:.84rem; padding:7px 10px; border-radius:8px; cursor:pointer; text-decoration:none; }
  .toc-i:hover { background:var(--card); }
  .toc-i.cur { background:var(--card); box-shadow:inset 3px 0 0 var(--accent); }
  .toc-i .rn { color:var(--muted); font-size:.72rem; min-width:2.2em; font-family:ui-monospace,Menlo,monospace; }
  .toc-i .dot { margin-left:auto; color:var(--accent); font-size:.6rem; visibility:hidden; }
  .toc-i.read .dot { visibility:visible; }
  #results { padding:8px 8px 16px; overflow-y:auto; flex:1; display:none; }
  .res { display:block; width:100%; text-align:left; border:0; background:transparent; color:var(--fg);
    font:inherit; padding:9px 10px; border-radius:8px; cursor:pointer; margin-bottom:2px; }
  .res:hover { background:var(--card); }
  .res .rt { font-size:.78rem; font-weight:650; margin-bottom:.15rem; }
  .res .rs { font-size:.76rem; color:var(--muted); line-height:1.45; }
  .res mark { background:var(--sel); }
  .dfoot { border-top:1px solid var(--line); padding:10px 16px; font-size:.7rem; color:var(--muted);
    font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif; display:flex; justify-content:space-between; }
  /* ---------- front page: opening a fine art book ---------- */
  #cover { --cv-glow:rgba(255,255,255,.55); --grain:.4; --seal:#b8321f; --seal-soft:rgba(184,50,31,.4);
    position:fixed; inset:0; z-index:60; display:flex; flex-direction:column; overflow:hidden;
    background:radial-gradient(80% 70% at 28% 42%, var(--cv-glow), transparent 72%), var(--bg); }
  #cover.fade { transition:opacity .35s; }
  html[data-theme=sepia] #cover { --cv-glow:rgba(255,250,236,.7); }
  html[data-theme=dark] #cover { --cv-glow:rgba(70,66,58,.28); --grain:.12; --seal:#c4503e; --seal-soft:rgba(196,80,62,.5); }
  #cover.hide { opacity:0; pointer-events:none; }
  /* Page turns: the page peels from the bottom-right corner. Layout wrappers for the cover; the curl itself is drawn by makeCurl() (clip-path + SVG). */
  .cv-board, .cv-inner { position:absolute; inset:0; display:flex; flex-direction:column; }
  #cover.opening, #cover.closing { opacity:1; pointer-events:none; will-change:clip-path; }
  .pgturn { position:fixed; inset:0; z-index:25; pointer-events:none; overflow:hidden; background:var(--bg); will-change:clip-path; }
  .pgturn.under { z-index:24; }
  .pgturn main { position:absolute; left:0; right:0; margin:0 auto; z-index:1; }
  .pgturn .wash { position:fixed; inset:0; z-index:0; }
  svg.curl { position:fixed; inset:0; z-index:61; pointer-events:none; overflow:hidden; }
  /* While the cover (one screen, nothing to read) is showing, the page itself must not scroll. Released the moment any other view opens. */
  html.cv-lock, html.cv-lock body { overflow:hidden; overscroll-behavior:none; height:100%; height:100dvh; }
  html.cv-lock body { touch-action:none; }
  #cover { height:100vh; height:100dvh; bottom:auto; overscroll-behavior:none; touch-action:none; }
  /* A faint rice-paper grain. */
  #cover::before { content:""; position:fixed; inset:0; pointer-events:none; opacity:var(--grain); mix-blend-mode:multiply;
    background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .42 0 0 0 0 .34 0 0 0 0 .24 .9 0 0 0 -.3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); }
  html[data-theme=dark] #cover::before { mix-blend-mode:screen; }
  #cover .cv-wrap { position:relative; margin:auto; display:flex; align-items:center; justify-content:center;
    gap:clamp(2.4rem,7vw,6.5rem); padding:clamp(24px,5vh,56px) clamp(24px,5vw,64px) 24px; }
  #cover .cv-art { position:relative; margin:0; flex:none; height:clamp(120px, calc(100dvh - 5vh - 128px), 800px); aspect-ratio:2/3; max-width:46vw; }
  #cover .cv-art img { display:block; width:100%; height:100%; object-fit:cover; border-radius:2px 5px 5px 2px;
    box-shadow:0 1px 2px rgba(40,28,12,.18), 0 24px 56px -18px rgba(40,28,12,.5), 0 6px 14px -6px rgba(40,28,12,.25); }
  /* The spine: a soft crease down the left edge of the cover. */
  #cover .cv-art::after { content:""; position:absolute; inset:0; border-radius:2px 5px 5px 2px; pointer-events:none;
    background:linear-gradient(90deg, rgba(0,0,0,.22) 0, rgba(255,255,255,.14) 1.4%, rgba(0,0,0,.06) 3.2%, transparent 7%); }
  html[data-theme=dark] #cover .cv-art img { box-shadow:0 26px 60px -18px rgba(0,0,0,.9), 0 0 0 1px rgba(255,255,255,.07); }
  #cover .cv-text { display:flex; flex-direction:column; align-items:center; text-align:center; max-width:27rem; }
  #cover h1 { font-size:clamp(2.5rem,6.6vw,4.4rem); font-weight:500; line-height:1.04; margin:0; letter-spacing:.005em; }
  #cover .alt { margin:.9rem 0 0; font-size:.8rem; letter-spacing:.42em; text-transform:uppercase; color:var(--muted); padding-left:.42em;
    font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif; }
  #cover .rule { display:flex; align-items:center; gap:14px; width:min(100%,15rem); margin:1.7rem 0 1.5rem; color:var(--line); }
  #cover .rule::before, #cover .rule::after { content:""; flex:1; height:1px; background:currentColor; opacity:.9; }
  html[data-theme=dark] #cover .rule { color:#3a3a40; }
  #cover .seal { width:30px; height:30px; flex:none; display:block; transform:rotate(-4deg); color:var(--seal); filter:drop-shadow(0 1px 0 rgba(0,0,0,.08)); }
  #cover .sub { font-size:1.12rem; font-style:italic; color:var(--fg); opacity:.82; max-width:30ch; line-height:1.5; margin:0 auto 1.1rem; }
  #cover .epi { max-width:36ch; margin:0 auto 2rem; color:var(--muted); font-size:.86rem; line-height:1.6; }
  #cover .lang { display:flex; gap:0; margin-bottom:1.5rem; font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif; }
  #cover .lang button { border:0; background:transparent; color:var(--muted); padding:.35rem .9rem; font:inherit; font-size:.74rem;
    letter-spacing:.16em; text-transform:uppercase; cursor:pointer; border-bottom:1px solid transparent; }
  #cover .lang button + button { border-left:1px solid var(--line); }
  #cover .lang button:hover { color:var(--fg); }
  #cover .lang button.on { color:var(--fg); font-weight:650; }
  #cover .lang button.on span { border-bottom:1px solid var(--seal); padding-bottom:3px; }
  #cover .btns { display:flex; flex-direction:column; align-items:center; gap:.7rem; width:100%; }
  /* Calls to action are ink on mist: no fill, a hairline brush stroke that grows on hover, a faint seal dot on the primary. */
  #cover .btn { position:relative; display:inline-flex; flex-direction:column; align-items:center; justify-content:center; min-width:min(15.5rem,100%); max-width:100%;
    min-height:48px; padding:.6rem 1.4rem 1rem; border:0; border-radius:8px; background-color:transparent; color:var(--muted); font:inherit;
    font-size:1.02rem; font-weight:400; letter-spacing:.01em; cursor:pointer; text-align:center;
    background-image:linear-gradient(currentColor,currentColor); background-repeat:no-repeat; background-position:50% calc(100% - 9px); background-size:0 1px;
    transition:background-size .8s cubic-bezier(.2,.7,.2,1), color .35s, background-color .35s; }
  #cover .btn.primary { color:var(--fg); font-size:1.14rem; font-style:italic; background-size:40% 1px; }
  #cover .btn.primary::before { content:""; position:absolute; left:50%; bottom:6.5px; width:5px; height:5px; margin-left:-2.5px; border-radius:1px;
    background:var(--seal); opacity:.75; transform:rotate(4deg); }
  #cover .btn:hover { color:var(--fg); background-size:100% 1px; background-color:color-mix(in srgb, var(--card) 50%, transparent); }
  #cover .btn:active { background-color:color-mix(in srgb, var(--card) 90%, transparent); }
  #cover .btn .bsub { display:block; margin-top:.2rem; font-size:.8rem; letter-spacing:.02em; color:var(--muted); font-style:italic; font-weight:400;
    white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100%; }
  #cover .btn.quiet { font-size:.92rem; min-width:0; padding:.5rem 1rem .7rem; background-position:50% calc(100% - 7px); }
  #cover .btn:focus-visible, #cover .lang button:focus-visible, #cover .inst button:focus-visible { outline:0; box-shadow:0 0 0 1px var(--seal-soft), 0 0 16px 2px var(--seal-soft); }
  @media (prefers-reduced-motion: reduce) { #cover .btn, .endnav a { transition:none; } }
  /* The title printed on the cover art itself, in HTML. The art is paper-toned in every theme, so the ink is fixed. */
  #cover .cv-art { container-type:size; }
  #cover .cv-print { position:absolute; left:0; right:0; top:8%; text-align:center; color:#2a2622; pointer-events:none; }
  #cover .cv-print .t { display:block; font-family:var(--serif); font-weight:600; font-size:12cqw; line-height:1.1; letter-spacing:-.01em; padding:0 6%; }
  #cover .cv-print .e { display:block; font-family:var(--serif); font-style:italic; font-size:5.2cqw; color:#5d554b; margin-top:1.2cqw; letter-spacing:.03em; }
  #cover .cv-print svg { display:block; width:5.2cqw; height:5.2cqw; margin:3.6cqw auto 0; color:#b8321f; transform:rotate(-4deg); opacity:.92; }
  #cover .inst { margin-top:1rem; }
  #cover .inst button { border:0; background:transparent; color:var(--muted); font:inherit; font-size:.78rem; letter-spacing:.04em; cursor:pointer; padding:6px 10px; border-radius:2px; }
  #cover .inst button:hover { color:var(--seal); }
  #cover .inst p { margin:.4rem auto 0; font-size:.78rem; color:var(--muted); max-width:34ch; }
  #cover .cred { position:relative; flex:none; padding:0 24px 24px; text-align:center; font-size:.68rem; color:var(--muted); letter-spacing:.05em; }
  #cover .cred a { display:block; margin-top:.3rem; color:var(--muted); text-decoration:none; }
  #cover .cred a:hover { color:var(--seal); }
  @media (max-width: 760px), (max-aspect-ratio: 1/1) {
    #cover .cv-wrap { flex-direction:column; gap:1.5rem; padding:28px 24px 8px; width:100%; }
    #cover .cv-art { height:clamp(110px, calc(100dvh - 490px), 440px); max-width:none; }
    #cover .rule { margin:1.3rem 0 1.2rem; }
    #cover h1, #cover .alt { display:none; }
    #cover .rule { margin-top:.2rem; }
    #cover .cv-text { padding-bottom:0; }
  }
  @media (max-width: 760px), (max-aspect-ratio: 1/1) { #cover.has-cont .cv-art { height:clamp(90px, calc(100dvh - 575px), 440px); } }
  @media (max-height: 700px) { #cover .epi { display:none; } #cover .rule { margin:1.1rem 0 1rem; } #cover .lang { margin-bottom:.9rem; } }
  @media (max-width: 760px) and (max-height: 700px), (max-aspect-ratio: 1/1) and (max-height: 700px) { #cover .cv-art { height:clamp(110px, calc(100dvh - 412px), 440px); } #cover .epi { display:none; } }
  @media (max-width: 760px) and (max-height: 700px), (max-aspect-ratio: 1/1) and (max-height: 700px) { #cover.has-cont .cv-art { height:clamp(90px, calc(100dvh - 497px), 440px); } }
  @media (min-aspect-ratio: 1/1) and (min-width: 761px) and (max-height: 700px) { #cover.has-cont .cv-text .sub { margin-bottom:.5rem; } }
  /* Entrance: the book is set down, then the title and actions rise through the mist, one after another. */
  #cover:not(.ready) .rise, #cover:not(.ready) .cv-art { opacity:0; }
  #cover.ready .cv-art { animation:cv-art 1.3s cubic-bezier(.2,.7,.2,1) both; }
  #cover.ready .rise { animation:cv-rise .95s cubic-bezier(.2,.7,.2,1) both; animation-delay:calc(.35s + var(--i, 0) * .11s); }
  @keyframes cv-art { from { opacity:0; transform:translateY(14px) scale(.985); filter:blur(5px); } to { opacity:1; transform:none; filter:none; } }
  @keyframes cv-rise { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:none; } }
  @keyframes cv-seal { from { opacity:0; transform:scale(1.5) rotate(-12deg); } to { opacity:1; transform:rotate(-4deg); } }
  #cover.ready .seal { animation:cv-seal .6s cubic-bezier(.3,1.3,.5,1) 1.15s both; }
  @media (prefers-reduced-motion: reduce) {
    #cover:not(.ready) .rise, #cover:not(.ready) .cv-art { opacity:1; }
    #cover.ready .cv-art, #cover.ready .rise, #cover.ready .seal { animation:none; }
  }
  /* ---------- splash ---------- */
  #splash { position:fixed; inset:0; z-index:100; display:flex; flex-direction:column; align-items:center; justify-content:center;
    background:radial-gradient(120% 90% at 50% 42%, #f7f1e4 0%, #efe6d4 60%, #e4d8c1 100%); color:#2a2622; text-align:center; padding:24px;
    transition:opacity .75s ease, visibility 0s linear .75s; cursor:pointer; }
  #splash.done { opacity:0; visibility:hidden; }
  #splash svg { width:min(46vw,200px); height:auto; overflow:visible; color:#1f1c19; }
  #splash .s-logo { opacity:0; transform:scale(.94) rotate(-8deg); animation:sp-logo 1.3s cubic-bezier(.2,.7,.2,1) .15s forwards; }
  @keyframes sp-logo { to { opacity:1; transform:none; } }
  #splash .s-ring { stroke-dasharray:1 1.02; stroke-dashoffset:1.01; animation:sp-draw 1.2s cubic-bezier(.65,0,.35,1) .15s forwards; }
  #splash .s-inner { opacity:0; animation:sp-in1 1s ease .5s forwards; }
  #splash .s-inner2 { animation-name:sp-in2; animation-delay:.7s; }
  #splash .s-star { opacity:0; transform:scale(.15) rotate(-60deg); animation:sp-star .75s cubic-bezier(.2,.9,.3,1.25) 1.1s forwards; }
  #splash .s-glow { opacity:0; animation:sp-glow-in .6s ease 1.15s forwards, sp-pulse 2.8s ease-in-out 1.75s infinite; }
  #splash .sp-title { font-family:var(--serif); font-size:clamp(1.35rem,4.6vw,1.85rem); font-weight:600; letter-spacing:.005em; margin:1.7rem 0 0; opacity:0; animation:sp-rise .8s ease 1.3s forwards; }
  #splash .sp-line { font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif; font-size:.68rem; letter-spacing:.34em; text-transform:uppercase; color:#8a6a45; margin-top:.85rem; opacity:0; animation:sp-rise .8s ease 1.55s forwards; }
  @keyframes sp-draw { to { stroke-dashoffset:0; } }
  @keyframes sp-in1 { to { opacity:.34; } }
  @keyframes sp-in2 { to { opacity:.18; } }
  @keyframes sp-star { to { opacity:1; transform:none; } }
  @keyframes sp-glow-in { to { opacity:1; } }
  @keyframes sp-pulse { 0%,100% { opacity:1; } 50% { opacity:.5; } }
  @keyframes sp-rise { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:none; } }
  @media (prefers-reduced-motion: reduce) {
    #splash * { animation:none !important; }
    #splash .s-ring { stroke-dashoffset:0; } #splash .s-inner { opacity:.34; } #splash .s-inner2 { opacity:.18; }
    #splash .s-star, #splash .s-glow, #splash .s-logo, #splash .sp-title, #splash .sp-line { opacity:1; transform:none; }
  }
  .tap { display:none; position:fixed; top:60px; bottom:64px; width:16%; z-index:20; }
  .tap.l { left:0; } .tap.r { right:0; }
  @media (pointer:coarse) { .tap { display:block; } }
  @media (max-width:560px) {
    main { padding:70px 16px 100px; }
    .ch-head h1 { font-size:1.5rem; }
    article p { text-align:left; }
  }
</style>
<!-- Product analytics (PostHog, through the solo.engineer first-party proxy). -->
<script>
!function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagPayload isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlag resetPersonPropertiesForFlag setGroupPropertiesForFlag resetGroupPropertiesForFlag reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
posthog.init('phc_qarLA7mS2V1swYcrdT57IjOK7ZZEYOlQO8mfxMreUFh', { api_host: 'https://solo.engineer/ingest', ui_host: 'https://us.posthog.com', person_profiles: 'identified_only', autocapture: true, capture_pageview: 'history_change', session_recording: { maskAllInputs: true } });
posthog.register({ site: 'publication.solo.engineer', app: 'nothing' });
</script>
</head>
<body>
<div id="splash" role="presentation">
  __SPLASH__
  <p class="sp-title" id="spTitle">Barefoot</p>
  <p class="sp-line" id="spLine">Four in the morning, on the mountain</p>
</div>
<script>
  (function () { try {
    var st = JSON.parse(localStorage.getItem('voids-archive-v2') || '{}');
    if (st.lang === 'vi') {
      document.documentElement.setAttribute('lang', 'vi');
      document.getElementById('spTitle').textContent = '\u0110\u00f4i ch\u00e2n tr\u1ea7n';
      document.getElementById('spLine').textContent = 'B\u1ed1n gi\u1edd s\u00e1ng tr\u00ean \u0111\u1ec9nh n\u00fai';
    }
    if (st.font === 'sans') document.documentElement.setAttribute('data-font', 'sans');
  } catch (e) {} })();
</script>
<div id="pbar"></div>
<header class="topbar" id="topbar">
  <button class="ibtn" id="bMenu" title="Contents" aria-label="Contents">\u2630</button>
  <a class="brand" id="bBrand" href="./" title="Cover" aria-label="Barefoot \u2014 cover">\u0110\u00f4i ch\u00e2n tr\u1ea7n</a>
  <div class="title" id="tTitle">Barefoot</div>
  <button class="ibtn small" id="bLang" title="English / Ti\u1ebfng Vi\u1ec7t" style="min-width:38px">VI</button>
  <button class="ibtn small" id="bFminus" title="Smaller text">A\u2212</button>
  <button class="ibtn small" id="bFplus" title="Larger text">A+</button>
  <button class="ibtn" id="bFont" title="Serif / Sans">Aa</button>
  <button class="ibtn" id="bTheme" title="Theme">\u25d0</button>
  <button class="ibtn" id="bHome" title="Cover">\u2302</button>
</header>
<div id="wash" aria-hidden="true"><i></i><i></i></div>
<main id="main"></main>
<nav class="botbar" id="botbar">
  <button class="navbtn" id="bPrev" title="Previous chapter">\u2190</button>
  <div class="mid" id="midInfo"></div>
  <button class="navbtn" id="bNext" title="Next chapter">\u2192</button>
</nav>
<div class="tap l" id="tapL"></div>
<div class="tap r" id="tapR"></div>
<div id="backdrop"></div>
<aside id="drawer" aria-label="Contents">
  <div class="dhead">
    <div class="bt" id="dTitle">Barefoot</div>
    <div class="bs" id="dSub"></div>
    <input id="q" type="search" placeholder="" autocomplete="off">
  </div>
  <div id="dlist"></div>
  <div id="results"></div>
  <div class="dfoot"><span id="fLeft"></span><span id="fPct"></span></div>
</aside>
<div id="cover">
  <div class="cv-board"><div class="cv-inner">
  <div class="cv-wrap">
  <figure class="cv-art"><img src="__COVER__" alt="__COVER_ALT__" width="800" height="1200" decoding="async" fetchpriority="high"><div class="cv-print" aria-hidden="true"><span class="t">\u0110\u00f4i ch\u00e2n tr\u1ea7n</span><span class="e">Barefoot</span><svg viewBox="0 0 32 32" aria-hidden="true"><rect x="1" y="1" width="30" height="30" rx="3" fill="currentColor"/><rect x="3.4" y="3.4" width="25.2" height="25.2" rx="1.6" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".9"/><g fill="#fff" fill-opacity=".92"><ellipse cx="12.2" cy="17.2" rx="3.5" ry="6" transform="rotate(-9 12.2 17.2)"/><circle cx="9.4" cy="9.3" r="1.1"/><circle cx="12.2" cy="8.2" r="1.1"/><circle cx="15" cy="9" r="1"/><ellipse cx="21.4" cy="15.2" rx="3.2" ry="5.4" transform="rotate(8 21.4 15.2)"/><circle cx="18.9" cy="8.2" r="1"/><circle cx="21.5" cy="7.4" r="1"/><circle cx="24" cy="8.2" r=".9"/></g></svg></div></figure>
  <div class="cv-text">
  <h1 id="cTitle" class="rise" style="--i:0">Barefoot</h1>
  <p class="alt rise" id="cAlt" style="--i:1"></p>
  <div class="rule rise" style="--i:2"><svg class="seal" viewBox="0 0 32 32" aria-hidden="true"><rect x="1" y="1" width="30" height="30" rx="3" fill="currentColor"/><rect x="3.4" y="3.4" width="25.2" height="25.2" rx="1.6" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".9"/><g fill="#fff" fill-opacity=".92"><ellipse cx="12.2" cy="17.2" rx="3.5" ry="6" transform="rotate(-9 12.2 17.2)"/><circle cx="9.4" cy="9.3" r="1.1"/><circle cx="12.2" cy="8.2" r="1.1"/><circle cx="15" cy="9" r="1"/><ellipse cx="21.4" cy="15.2" rx="3.2" ry="5.4" transform="rotate(8 21.4 15.2)"/><circle cx="18.9" cy="8.2" r="1"/><circle cx="21.5" cy="7.4" r="1"/><circle cx="24" cy="8.2" r=".9"/></g></svg></div>
  <p class="sub rise" id="cSub" style="--i:3"></p>
  <p class="epi rise" id="cEpi" style="--i:4"></p>
  <div class="lang rise" style="--i:5">
    <button id="cLangEn"><span>English</span></button>
    <button id="cLangVi"><span>Ti\u1ebfng Vi\u1ec7t</span></button>
  </div>
  <div class="btns rise" style="--i:6">
    <button class="btn primary" id="bStart">Begin reading</button>
    <button class="btn" id="bCont" style="display:none">Continue</button>
  </div>
  <div class="inst rise" id="inst" style="display:none;--i:7"><button id="bInstall">Install the book</button><p id="iosHint" style="display:none"></p></div>
  </div>
  </div>
  <div class="cred rise" style="--i:8"><span id="cCred"></span><a href="https://x.com/_solo_engineer" rel="noopener" target="_blank">@_solo_engineer <span id="cX">on X</span></a></div>
  </div></div>
</div>
<script id="book-data" type="application/json">__PAYLOAD__</script>
<script>
(function () {
  'use strict';
  var D = JSON.parse(document.getElementById('book-data').textContent);
  var LS = 'voids-archive-v2';
  var WPM = 230;

  var state, hadState = false;
  try {
    var raw = localStorage.getItem(LS);
    if (raw) { state = JSON.parse(raw); hadState = true; }
  } catch (e) { state = null; }
  var DEFAULTS = { lang: 'en', ch: 'front', frac: 0, anchor: null, theme: 'sepia', fs: 19, font: 'serif', visited: [] };
  if (!state || typeof state !== 'object') state = {};
  Object.keys(DEFAULTS).forEach(function (k) { if (state[k] == null) state[k] = DEFAULTS[k]; });
  if (!state.visited) state.visited = [];
  if (!D.editions[state.lang]) state.lang = 'en';

  var els = {};
  ['main','tTitle','midInfo','pbar','drawer','backdrop','dlist','results','q','cover','bCont','bPrev','bNext',
   'fLeft','fPct','cTitle','cAlt','cSub','cEpi','cCred','cX','dTitle','dSub','bLang','cLangEn','cLangVi','bStart']
    .forEach(function (id) { els[id] = document.getElementById(id); });

  var order = [], byId = {}, cur = null;
  function esc2(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  // The library at publication.solo.engineer (same origin) reads this record for its progress ring and
  // "Continue" line. Keep its shape stable: { pct: 0-100, where: string, lang, at: epoch ms }.
  var PROGRESS = 'publication:progress:barefoot';
  // The book used to live at /book/nothingness/; carry its saved progress over once.
  try { if (!localStorage.getItem(PROGRESS) && localStorage.getItem('publication:progress:nothingness')) {
    localStorage.setItem(PROGRESS, localStorage.getItem('publication:progress:nothingness')); localStorage.removeItem('publication:progress:nothingness'); } } catch (e) {}
  var lastPct = null, lastWhere = null;
  function save() {
    try {
      localStorage.setItem(LS, JSON.stringify(state));
      if (lastPct != null) localStorage.setItem(PROGRESS, JSON.stringify({ pct: lastPct, where: lastWhere, lang: state.lang, at: Date.now() }));
    } catch (e) {}
  }
  function T() { return D.str[state.lang]; }
  function ED() { return D.editions[state.lang]; }

  // ---------- build the active edition ----------
  function buildEdition() {
    var ed = ED(), S = T();
    els.main.innerHTML = '';
    order = [ed.front].concat(ed.chapters);
    order = order.concat(ed.appendices);
    byId = {};
    order.forEach(function (sec) {
      byId[sec.id] = sec;
      var art = document.createElement('article');
      art.id = 'a-' + sec.id;
      var head;
      if (sec.id === 'front') {
        head = '<div class="ch-head"><div class="arc">' + S.fieldReport + '</div><h1>' + S.bookTitle + '</h1>' +
               '<div class="no" style="margin-top:.5rem;font-size:.85rem;font-style:italic">' + esc2(sec.subtitle || '') + '</div></div>';
      } else if (sec.kind === 'appendix') {
        head = '<div class="ch-head"><div class="arc">' + S.appendixLabel + '</div><h1>' + esc2(sec.title) + '</h1></div>';
      } else {
        var arc = D.arcs[state.lang][sec.arc];
        head = '<div class="ch-head"><div class="arc">' + esc2(arc.name) + '</div>' +
               '<div class="no">' + S.chapter + ' ' + sec.roman + '</div><h1>' + esc2(sec.title) + '</h1></div>';
      }
      var i = order.indexOf(sec);
      var next = i < order.length - 1 ? order[i + 1] : null;
      var endnav = next
        ? '<div class="endnav"><div class="orn">\u2726 \u2726 \u2726</div><a href="#' + next.id + '" data-go="' + next.id + '">' + S.next + ' \u2014 ' + (next.id === 'front' ? S.frontLabel : next.kind === 'appendix' ? S.appendixLabel + ': ' + esc2(next.title) : S.chapter + ' ' + next.roman + ': ' + esc2(next.title)) + '</a></div>'
        : '<div class="endnav"><div class="orn">\u2726 \u2726 \u2726</div><a href="#front" data-go="front">' + S.returnFront + '</a></div>';
      var pl = D.plates[sec.id];
      var plate = pl
        ? '<figure class="plate"><img src="' + D.plateBase + sec.id + '-800.webp" srcset="' + D.plateBase + sec.id + '-800.webp 800w, ' + D.plateBase + sec.id +
          '-1400.webp 1400w" sizes="(max-width: 700px) 100vw, 656px" width="1400" height="788" loading="lazy" decoding="async" alt="' +
          esc2(pl[state.lang] || pl.en) + '"></figure>'
        : '';
      art.innerHTML = plate + head + '<div class="ch-body">' + sec.html + '</div>' + endnav;
      els.main.appendChild(art);
    });
    var html = '<div class="arc" style="margin-top:8px"><div class="an">' + S.begin + '</div></div>';
    html += tocItem('front', '\u2014', S.frontLabel);
    D.arcs[state.lang].forEach(function (arc, ai) {
      html += '<div class="arc"><div class="an">' + esc2(arc.name) + '</div><div class="aq">' + esc2(arc.question) + '</div></div>';
      ED().chapters.filter(function (c) { return c.arc === ai; }).forEach(function (c) {
        html += tocItem(c.id, c.roman, c.title);
      });
    });
    if (ED().appendices.length) {
      html += '<div class="arc"><div class="an">' + S.appendixLabel + '</div></div>';
      ED().appendices.forEach(function (a) { html += tocItem(a.id, '\u2726', a.title); });
    }
    els.dlist.innerHTML = html;
    els.cTitle.textContent = S.bookTitle;
    els.cAlt.textContent = S.altTitle;
    els.cSub.innerHTML = S.subtitle;
    els.cEpi.textContent = S.epigraph;
    els.cCred.textContent = S.cred;
    els.cX.textContent = S.xLabel;
    els.dTitle.textContent = S.bookTitle;
    els.dSub.textContent = S.tocSub;
    els.q.placeholder = S.searchPh;
    els.bStart.textContent = S.start;
    els.bLang.textContent = state.lang === 'en' ? 'VI' : 'EN';
    els.cLangEn.classList.toggle('on', state.lang === 'en');
    els.cLangVi.classList.toggle('on', state.lang === 'vi');
    document.documentElement.setAttribute('lang', state.lang);
    if (typeof paintInstall === 'function' && document.getElementById('bInstall')) try { paintInstall(); } catch (e) {}
  }
  function tocItem(id, rn, title) {
    return '<a class="toc-i" id="toc-' + id + '" data-go="' + id + '" href="#' + id + '"><span class="rn">' + rn + '</span><span>' + esc2(title) + '</span><span class="dot">\u25cf</span></a>';
  }

  // ---------- navigation ----------
  function scrollFrac() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    return h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
  }
  function restoreFrac(f) {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo(0, f * h);
  }
  // The reading position is kept as the block (verse, paragraph, heading) at the top of the
  // screen plus how far into it you are, so it survives font loading, text-size changes and
  // switching between the English and Vietnamese editions (whose verse numbers match).
  var TOPBAR = 52;
  function blocksOf(id) {
    var art = document.getElementById('a-' + id);
    return art ? art.querySelectorAll('h1, h2, h3, h4, p, li, blockquote, table, hr') : [];
  }
  function verseOf(el) {
    var f = el.firstElementChild;
    return (el.tagName === 'P' && f && f.tagName === 'STRONG' && el.firstChild === f && /^\d+$/.test(f.textContent)) ? +f.textContent : null;
  }
  function anchorOf() {
    if (!cur) return null;
    var bl = blocksOf(cur);
    for (var i = 0; i < bl.length; i++) {
      var r = bl[i].getBoundingClientRect();
      if (r.height && r.bottom > TOPBAR + 4) {
        return { i: i, o: Math.min(1, Math.max(0, (TOPBAR + 4 - r.top) / r.height)), v: verseOf(bl[i]) };
      }
    }
    return null;
  }
  function restoreAnchor(a, fallbackFrac) {
    var bl = blocksOf(cur), el = null;
    if (a && a.v != null) for (var i = 0; i < bl.length; i++) if (verseOf(bl[i]) === a.v) { el = bl[i]; break; }
    if (!el && a && bl[a.i]) el = bl[a.i];
    if (!el) { restoreFrac(fallbackFrac || 0); return; }
    var r = el.getBoundingClientRect();
    window.scrollTo(0, Math.max(0, window.scrollY + r.top + (a.o || 0) * r.height - TOPBAR - 4));
  }
  var restoring = 0;
  function restorePos(a, f) {
    // Restore now, and again once web fonts have settled, unless the reader has scrolled since.
    var gen = ++restoring;
    restoreAnchor(a, f); updateBars();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {
      if (gen === restoring) { restoreAnchor(a, f); updateBars(); }
    });
  }
  function savePos() {
    if (!cur || !els.cover.classList.contains('hide')) return;
    state.frac = scrollFrac();
    state.anchor = anchorOf();
    save();
  }
  function open(id, opts) {
    opts = opts || {};
    if (cur && byId[cur]) {
      if (els.cover.classList.contains('hide')) { state.frac = scrollFrac(); state.anchor = anchorOf(); }
      if (state.visited.indexOf(cur) < 0) state.visited.push(cur);
    }
    cur = byId[id] ? id : 'front';
    var sec = byId[cur];
    Array.prototype.forEach.call(document.querySelectorAll('article'), function (a) {
      a.classList.toggle('active', a.id === 'a-' + cur);
    });
    Array.prototype.forEach.call(document.querySelectorAll('.toc-i'), function (a) {
      a.classList.toggle('cur', a.getAttribute('data-go') === cur);
      a.classList.toggle('read', state.visited.indexOf(a.getAttribute('data-go')) >= 0 || a.getAttribute('data-go') === cur);
    });
    els.tTitle.textContent = cur === 'front' ? T().bookTitle + ' \u00b7 ' + T().frontLabel
      : sec.kind === 'appendix' ? T().appendixLabel + ' \u00b7 ' + sec.title
      : T().chapter + ' ' + sec.roman + ' \u00b7 ' + sec.title;
    var i = order.indexOf(sec);
    els.bPrev.disabled = i <= 0;
    els.bNext.disabled = i >= order.length - 1;
    closeDrawer();
    els.q.value = ''; runSearch();
    restoring++;
    requestAnimationFrame(function () {
      if (opts.term) scrollToTerm(opts.term);
      else if (opts.anchor || opts.frac != null) restorePos(opts.anchor, opts.frac);
      else window.scrollTo(0, 0);
      updateBars();
      if (!opts.anchor && opts.frac == null) { state.frac = 0; state.anchor = null; }
      save();
    });
    setWash(cur);
    state.ch = cur;
    save();
    openBook();
    document.title = (cur === 'front' ? T().frontLabel : sec.kind === 'appendix' ? sec.title : T().chapter + ' ' + sec.roman + ' \u00b7 ' + sec.title) + ' \u2014 ' + BOOKTITLE;
    if (!opts.noUrl) setUrl(cur, opts.replaceUrl);
  }
  // ---------- deep links ----------
  // Every section has its own address: /book/barefoot/#ch-3, #front, #appendix, #appendix-2. The bare path is
  // the front page (the cover). Moving between sections pushes a history entry, so back and forward work.
  var BOOKTITLE = '\u0110\u00f4i ch\u00e2n tr\u1ea7n \u2014 Barefoot';
  function hashId() {
    var h = '';
    try { h = decodeURIComponent((location.hash || '').replace(/^#/, '')); } catch (e) {}
    return byId[h] ? h : null;
  }
  function setUrl(id, replace) {
    try {
      var want = id ? '#' + id : location.pathname + location.search;
      if (id ? location.hash === want : !location.hash) return;
      history[replace ? 'replaceState' : 'pushState'](null, '', want);
    } catch (e) {}
  }
  // ---------- page curl: a page peels from the bottom-right corner ----------
  // The fold line is the perpendicular bisector between the page corner and the dragged corner, so it runs diagonally and the page curls
  // up and to the left. The part still flat is the page clipped by the fold (clip-path); the lifted part is drawn as its mirror image.
  var NSV = 'http://www.w3.org/2000/svg', NX = 0.88, NY = 0.475;
  var nl = Math.sqrt(NX * NX + NY * NY); NX /= nl; NY /= nl;
  function clipHalf(poly, c, keepLess) {
    var out = [], n = poly.length;
    for (var i = 0; i < n; i++) {
      var a = poly[i], b = poly[(i + 1) % n];
      var da = a[0] * NX + a[1] * NY - c, db = b[0] * NX + b[1] * NY - c;
      var ina = keepLess ? da <= 0 : da >= 0, inb = keepLess ? db <= 0 : db >= 0;
      if (ina) out.push(a);
      if (ina !== inb) { var t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    }
    return out;
  }
  function pts(poly) { return poly.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); }
  function makeCurl(top, W, H) {
    var paper = getComputedStyle(document.body).backgroundColor || '#f6efdd';
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    var svg = document.createElementNS(NSV, 'svg');
    svg.setAttribute('class', 'curl'); svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.innerHTML = '<defs>' +
      '<linearGradient id="cgFlap" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#000" stop-opacity="' + (dark ? .55 : .34) + '"/><stop offset=".22" stop-color="#000" stop-opacity="' + (dark ? .18 : .1) + '"/><stop offset=".6" stop-color="#fff" stop-opacity="' + (dark ? .05 : .22) + '"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="cgUnder" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#140c04" stop-opacity="' + (dark ? .75 : .45) + '"/><stop offset=".35" stop-color="#140c04" stop-opacity="' + (dark ? .3 : .16) + '"/><stop offset="1" stop-color="#140c04" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="cgFront" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#140c04" stop-opacity="' + (dark ? .5 : .26) + '"/><stop offset="1" stop-color="#140c04" stop-opacity="0"/></linearGradient>' +
      '</defs>' +
      '<polygon id="cpUnder" fill="url(#cgUnder)"/><polygon id="cpFront" fill="url(#cgFront)"/>' +
      '<polygon id="cpFlap" fill="' + paper + '"/><polygon id="cpFlapShade" fill="url(#cgFlap)" stroke="rgba(20,12,4,.18)" stroke-width="1"/>';
    document.body.appendChild(svg);
    var g = function (id) { return svg.querySelector('#' + id); };
    var cpUnder = g('cpUnder'), cpFront = g('cpFront'), cpFlap = g('cpFlap'), cpShade = g('cpFlapShade'),
        gF = g('cgFlap'), gU = g('cgUnder'), gR = g('cgFront');
    var rect = [[0, 0], [W, 0], [W, H], [0, H]];
    var sEnd = 2 * (W * NX + H * NY) + 12;
    function grad(el, x1, y1, x2, y2) { el.setAttribute('x1', x1); el.setAttribute('y1', y1); el.setAttribute('x2', x2); el.setAttribute('y2', y2); }
    function set(s) {
      if (s <= 0.5) { top.style.clipPath = ''; svg.style.display = 'none'; return; }
      svg.style.display = '';
      var c = W * NX + H * NY - s / 2;
      var front = clipHalf(rect, c, true), cut = clipHalf(rect, c, false);
      top.style.clipPath = front.length > 2 ? 'polygon(' + front.map(function (p) { return p[0].toFixed(1) + 'px ' + p[1].toFixed(1) + 'px'; }).join(',') + ')' : 'inset(100%)';
      // the lifted flap: the cut-away corner reflected across the fold line
      var flap = cut.map(function (p) { var d = 2 * (p[0] * NX + p[1] * NY - c); return [p[0] - d * NX, p[1] - d * NY]; });
      flap = clipHalf(flap, c, true);
      var fx = c * NX, fy = c * NY, len = Math.min(s / 2, 700);
      cpFlap.setAttribute('points', pts(flap)); cpShade.setAttribute('points', pts(flap));
      grad(gF, fx, fy, fx - NX * len, fy - NY * len);
      // cast shadow on the page beneath, beyond the fold; and a soft darkening on the flat page just before the bend
      cpUnder.setAttribute('points', pts(cut)); grad(gU, fx, fy, fx + NX * 90, fy + NY * 90);
      var band = clipHalf(front, c - 46, false);
      cpFront.setAttribute('points', pts(band)); grad(gR, fx, fy, fx - NX * 46, fy - NY * 46);
    }
    return { set: set, sEnd: sEnd, destroy: function () { svg.remove(); top.style.clipPath = ''; } };
  }
  // Remove any leftover turn layers (frozen page copies, curl overlays) once no turn is running.
  function sweepTurns() {
    if (turning) return;
    Array.prototype.forEach.call(document.querySelectorAll('.pgturn, svg.curl'), function (n) { n.remove(); });
    if (!coverCurl) { els.cover.classList.remove('opening', 'closing'); els.cover.style.clipPath = ''; }
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(sweepTurns, 50); });
  window.addEventListener('pageshow', function () { setTimeout(sweepTurns, 50); });
  function easePeel(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function runCurl(curl, reverse, ms, done) {
    var t0 = null, raf = 0, ended = false;
    // Safety net: if the browser pauses animation frames (low-power mode, a hidden tab), finish on a timer so no half-turned page is left on screen.
    var guard = setTimeout(function () { fin(); }, ms + 400);
    function fin() { if (ended) return; ended = true; cancelAnimationFrame(raf); clearTimeout(guard); done(); sweepTurns(); }
    function step(now) {
      if (t0 === null) t0 = now;
      var p = Math.min(1, (now - t0) / ms), e = easePeel(p);
      curl.set(curl.sEnd * (reverse ? 1 - e : e));
      if (p < 1) raf = requestAnimationFrame(step); else fin();
    }
    curl.set(reverse ? curl.sEnd : 0);
    raf = requestAnimationFrame(step);
    return fin;
  }

  // ---------- the book opens and closes: the cover peels away from the bottom-right corner ----------
  var booted = false, coverCurl = null;
  function bookMotion() { return booted && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function bookDone() {
    if (coverCurl) { coverCurl.destroy(); coverCurl = null; }
    els.cover.classList.remove('opening', 'closing');
    els.cover.style.clipPath = '';
    turning = false;
  }
  function bookRun(cls, rev) {
    bookDone();
    els.cover.classList.remove('fade');
    turning = true;
    coverCurl = makeCurl(els.cover, window.innerWidth, window.innerHeight);
    coverCurl.set(rev ? coverCurl.sEnd : 0);
    els.cover.classList.add(cls);
    runCurl(coverCurl, rev, 1150, bookDone);
  }
  function openBook() {
    if (els.cover.classList.contains('hide')) return;
    if (bookMotion()) { els.cover.classList.add('hide'); bookRun('opening', false); }
    else { els.cover.classList.add('fade', 'hide'); }
  }
  function closeBook() {
    if (!els.cover.classList.contains('hide')) return;
    if (bookMotion()) { els.cover.classList.remove('hide'); bookRun('closing', true); }
    else { els.cover.classList.add('fade'); els.cover.classList.remove('hide'); }
  }
  function showCover(opts) {
    opts = opts || {};
    if (cur && els.cover.classList.contains('hide')) savePos();
    hadState = true; updateCont();
    els.cover.classList.add('ready');
    closeBook();
    document.title = BOOKTITLE;
    closeDrawer();
    if (!opts.noUrl) setUrl(null);
  }
  window.addEventListener('popstate', function () {
    var id = hashId();
    if (id) open(id, { top: true, noUrl: true });
    else showCover({ noUrl: true });
  });
  function scrollToTerm(term) {
    var art = document.getElementById('a-' + cur);
    var nodes = art.querySelectorAll('p, li, td, th, h2, h3, blockquote p');
    var low = term.toLowerCase();
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].textContent.toLowerCase().indexOf(low) >= 0) {
        nodes[i].scrollIntoView({ block: 'center' });
        nodes[i].classList.add('flash');
        setTimeout(function (n) { return function () { n.classList.remove('flash'); }; }(nodes[i]), 1700);
        return;
      }
    }
    window.scrollTo(0, 0);
  }

  // ---------- progress ----------
  // ---------- wash ----------
  var washEl = document.getElementById('wash'), washLayers = washEl.querySelectorAll('i'), washKey = null, washTop = 0;
  // Tall screens get the portrait painting (forms at the top and bottom edges, calm middle); wide ones the landscape.
  function washPortrait() { return window.innerHeight > window.innerWidth; }
  function setWash(id) {
    var has = D.washes.indexOf(id) >= 0, portrait = washPortrait();
    var key = id + (portrait ? '-p' : '');
    if (key === washKey) return;
    washKey = key;
    var prev = washLayers[washTop], next = washLayers[1 - washTop];
    prev.classList.remove('on');
    if (!has) return;
    var px = (window.innerWidth || 800) * (window.devicePixelRatio || 1);
    var w = portrait ? (px > 720 ? 1080 : 720) : (px > 1100 ? 1600 : 900);
    var url = D.washBase + id + (portrait ? '-p-' : '-') + w + '.webp';
    var img = new Image();
    img.onload = function () {
      if (washKey !== key) return;
      next.classList.toggle('p', portrait);
      next.style.backgroundImage = 'url("' + url + '")'; next.classList.add('on');
    };
    img.src = url;
    washTop = 1 - washTop;
  }
  // Re-pick the painting when the screen turns (or the window is resized across the portrait/landscape line).
  var washResizeT = null;
  window.addEventListener('resize', function () {
    clearTimeout(washResizeT);
    washResizeT = setTimeout(function () { if (cur && washKey && (washKey.slice(-2) === '-p') !== washPortrait()) setWash(cur); }, 150);
  });
  // Present as you enter the chapter, fullest a little before the middle, easing (never vanishing) toward its end.
  function washLevel(f) { return 0.55 + 0.45 * Math.sin(Math.PI * Math.pow(Math.min(1, Math.max(0, f)), 0.75)); }

  function updateBars() {
    if (!cur) return;
    var sec = byId[cur];
    var f = scrollFrac();
    washEl.style.opacity = washLevel(f).toFixed(3);
    els.pbar.style.width = (f * 100).toFixed(1) + '%';
    var leftMin = Math.max(0, Math.round(sec.words * (1 - f) / WPM));
    var bookPct = Math.round(((sec.cum || 0) + f * sec.words) / ED().totalWords * 100);
    els.midInfo.textContent =
      (cur === 'front' ? T().frontLabel : sec.kind === 'appendix' ? T().appendixLabel : T().chapter + ' ' + sec.roman) +
      ' \u00b7 ' + Math.round(f * 100) + '%' +
      (leftMin > 0 ? ' \u00b7 ' + leftMin + ' ' + T().minLeft : ' \u00b7 ' + T().done);
    els.fLeft.textContent = leftMin > 0 ? leftMin + ' ' + T().minLeft : T().done;
    els.fPct.textContent = T().book + ' ' + bookPct + '%';
    lastPct = bookPct;
    lastWhere = cur === 'front' ? T().frontLabel : sec.kind === 'appendix' ? T().appendixLabel + ' \u00b7 ' + sec.title : T().chapter + ' ' + sec.roman + ' \u00b7 ' + sec.title;
  }
  var ticking = false, saveT = null;
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(function () { updateBars(); ticking = false; }); }
    clearTimeout(saveT);
    saveT = setTimeout(savePos, 250);
  });
  window.addEventListener('touchstart', function () { restoring++; }, { passive: true });
  window.addEventListener('wheel', function () { restoring++; }, { passive: true });
  // Save the moment the page is hidden or closed: phones may kill an app without warning.
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') savePos(); });
  window.addEventListener('pagehide', savePos);

  // ---------- drawer / cover / settings ----------
  function openDrawer() { els.drawer.classList.add('open'); els.backdrop.classList.add('show'); els.q.focus({ preventScroll: true }); }
  function closeDrawer() { els.drawer.classList.remove('open'); els.backdrop.classList.remove('show'); }
  function setThemeColor() {
    var tc = document.getElementById('themeColor'), sp = document.getElementById('splash');
    if (!tc) return;
    tc.setAttribute('content', (sp && !sp.classList.contains('done')) ? '#141318'
      : ({ light: '#fdfdfc', sepia: '#f6efdd', dark: '#151517' }[state.theme] || '#f6efdd'));
  }
  function applySettings() {
    var keep = (cur && els.cover && els.cover.classList.contains('hide')) ? anchorOf() : null;
    document.documentElement.setAttribute('data-theme', state.theme);
    setThemeColor();
    document.documentElement.setAttribute('data-font', state.font);
    document.documentElement.style.setProperty('--fs', state.fs + 'px');
    if (keep) { restorePos(keep, state.frac); state.anchor = keep; }
    save();
  }
  function hasProgress() {
    return hadState && byId[state.ch] && (state.ch !== 'front' || state.frac > 0.02 || state.visited.length > 0);
  }
  function secLabel(s) { return s.id === 'front' ? T().frontLabel : s.kind === 'appendix' ? T().appendixLabel : T().chapter + ' ' + s.roman; }
  function updateCont() {
    var prog = hasProgress();
    els.bCont.style.display = prog ? '' : 'none';
    els.cover.classList.toggle('has-cont', prog);
    els.bCont.classList.toggle('primary', prog);
    els.bStart.classList.toggle('primary', !prog);
    els.bStart.classList.toggle('quiet', prog);
    els.bStart.textContent = prog ? T().restart : T().start;
    if (prog) {
      var s = byId[state.ch];
      var pct = Math.round(Math.min(1, Math.max(0, state.frac || 0)) * 100);
      els.bCont.innerHTML = esc2(T().cont + ' ' + secLabel(s)) + '<span class="bsub">' +
        esc2(s.id === 'front' ? '' : s.title) + (pct > 0 ? (s.id === 'front' ? '' : ' \u00b7 ') + pct + '%' : '') + '</span>';
    }
  }
  function switchLang(lang) {
    if (lang === state.lang) return;
    var reading = els.cover.classList.contains('hide');
    var keepIdx = cur ? order.findIndex(function (s) { return s.id === cur; }) : 0;
    var keep = reading ? anchorOf() : state.anchor, keepF = reading ? scrollFrac() : state.frac;
    state.lang = lang;
    state.ch = keepIdx >= 0 ? order[keepIdx].id : 'front';
    save();
    buildEdition();
    cur = null;
    open(state.ch, { anchor: keep, frac: keepF, noUrl: true });
    hadState = true;
    updateCont();
    if (!reading) els.cover.classList.remove('hide');
  }
  document.getElementById('bMenu').addEventListener('click', openDrawer);
  els.backdrop.addEventListener('click', closeDrawer);
  document.getElementById('bHome').addEventListener('click', function () { showCover(); });
  // The wordmark: back to the cover (bare path, no hash, top of page).
  document.getElementById('bBrand').addEventListener('click', function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    showCover();
  });
  // The cover is one screen with nothing to read: lock page scrolling while it shows, release it for every other view.
  (function () {
    var root = document.documentElement;
    function sync() {
      var on = !els.cover.classList.contains('hide') && !els.cover.classList.contains('closing');
      if (root.classList.contains('cv-lock') === on) return;
      root.classList.toggle('cv-lock', on);
      if (on) window.scrollTo(0, 0);
    }
    new MutationObserver(sync).observe(els.cover, { attributes: true, attributeFilter: ['class'] });
    sync();
    // iOS ignores overflow:hidden on touch drags in some cases; block the drag itself while locked.
    document.addEventListener('touchmove', function (e) {
      if (root.classList.contains('cv-lock')) e.preventDefault();
    }, { passive: false });
  })();
  els.bStart.addEventListener('click', function () { open('front', { top: true }); });
  els.bCont.addEventListener('click', function () { open(state.ch || 'front', { anchor: state.anchor, frac: state.frac }); });
  // ---------- turning pages: left/right between sections, like a book ----------
  // Order: cover, front matter, chapters, appendices. Next arrives from the right, previous from the left.
  var turning = false;
  var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  function coverShown() { return !els.cover.classList.contains('hide'); }
  function go(dir) {
    if (turning) return;
    if (coverShown()) { if (dir > 0) turn('front', 1); return; }
    var i = order.findIndex(function (s) { return s.id === cur; });
    var t = order[i + dir];
    if (t) turn(t.id, dir);
    else if (dir < 0 && cur === 'front') showCover();
  }
  // A frozen copy of the page on screen (at its scroll offset), used as the sheet that peels.
  function snapshot(withWash, scrollY, cls) {
    var art = document.querySelector('article.active'), el = document.createElement('div');
    el.className = 'pgturn' + (cls ? ' ' + cls : '');
    if (withWash) { var w = washEl.cloneNode(true); w.removeAttribute('id'); w.className = 'wash'; el.appendChild(w); }
    var m = document.createElement('main');
    m.style.top = (-scrollY) + 'px';
    var a = art.cloneNode(true); a.removeAttribute('id'); a.className = 'pgclone';
    Array.prototype.forEach.call(a.querySelectorAll('[id]'), function (n) { n.removeAttribute('id'); });
    m.appendChild(a); el.appendChild(m);
    document.body.appendChild(el);
    return el;
  }
  function turn(id, dir) {
    var m = els.main, reduce = reduceMotion && reduceMotion.matches;
    if (coverShown() || !m.animate) { open(id, { top: true }); return; }
    if (reduce) {
      turning = true;
      var out = m.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: 'ease-in', fill: 'forwards' });
      out.onfinish = function () {
        open(id, { top: true }); window.scrollTo(0, 0);
        var inn = m.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' });
        out.cancel(); inn.onfinish = inn.oncancel = function () { turning = false; };
      };
      return;
    }
    turning = true;
    var W = window.innerWidth, H = window.innerHeight, oldEl = snapshot(true, window.scrollY, dir < 0 ? 'under' : '');
    open(id, { top: true });
    window.scrollTo(0, 0);
    var topEl = oldEl, extra = null;
    if (dir < 0) { topEl = snapshot(false, 0, ''); extra = oldEl; }
    var curl = makeCurl(topEl, W, H);
    curl.set(dir < 0 ? curl.sEnd : 0);
    runCurl(curl, dir < 0, 900, function () {
      curl.destroy(); topEl.remove(); if (extra) extra.remove(); turning = false;
    });
  }
  els.bPrev.addEventListener('click', function () { go(-1); });
  els.bNext.addEventListener('click', function () { go(1); });
  document.getElementById('tapL').addEventListener('click', function () { go(-1); });
  document.getElementById('tapR').addEventListener('click', function () { go(1); });
  // Touch: a clearly horizontal drag turns the page; the page follows the finger a little, with resistance.
  (function () {
    var sx = 0, sy = 0, horiz = false, live = false, lastDx = 0;
    function blocked(t) { return !!(t && t.closest && t.closest('input,textarea,select,pre,table,#drawer')); }
    document.addEventListener('touchstart', function (e) {
      live = e.touches.length === 1 && !turning && !blocked(e.target) && !els.drawer.classList.contains('open');
      horiz = false; lastDx = 0;
      if (live) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }
    }, { passive: true });
    document.addEventListener('touchmove', function (e) {
      if (!live) return;
      var dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy;
      if (!horiz && Math.abs(dx) > 12 && Math.abs(dx) > 1.5 * Math.abs(dy)) horiz = true;
      if (!horiz) return;
      lastDx = dx;
    }, { passive: true });
    function end(e) {
      if (!live) return; live = false;
      var t = (e.changedTouches && e.changedTouches[0]) || null;
      var dx = t ? t.clientX - sx : lastDx, dy = t ? t.clientY - sy : 0;
      var fire = e.type === 'touchend' && Math.abs(dx) > 60 && Math.abs(dx) > 1.5 * Math.abs(dy);
      if (fire) go(dx < 0 ? 1 : -1);
    }
    document.addEventListener('touchend', end, { passive: true });
    document.addEventListener('touchcancel', end, { passive: true });
  })();
  // Trackpad: a horizontal scroll gesture is one page (accumulate past a threshold, then a cooldown).
  (function () {
    var acc = 0, last = 0, cool = 0;
    window.addEventListener('wheel', function (e) {
      var ax = Math.abs(e.deltaX), ay = Math.abs(e.deltaY);
      if (ax < 1 || ax < ay * 1.5 || e.ctrlKey) return;
      if (e.target && e.target.closest && e.target.closest('#drawer, pre, table')) return;
      e.preventDefault();
      var now = Date.now();
      if (now < cool || turning) { last = now; return; }
      if (now - last > 220) acc = 0;
      last = now; acc += e.deltaX;
      if (Math.abs(acc) > 80) { var d = acc > 0 ? 1 : -1; acc = 0; cool = now + 750; go(d); }
    }, { passive: false });
  })();
  els.bLang.addEventListener('click', function () { switchLang(state.lang === 'en' ? 'vi' : 'en'); });
  els.cLangEn.addEventListener('click', function () { switchLang('en'); });
  els.cLangVi.addEventListener('click', function () { switchLang('vi'); });
  var THEMES = ['light', 'sepia', 'dark'];
  document.getElementById('bTheme').addEventListener('click', function () { state.theme = THEMES[(THEMES.indexOf(state.theme) + 1) % 3]; applySettings(); });
  document.getElementById('bFont').addEventListener('click', function () { state.font = state.font === 'serif' ? 'sans' : 'serif'; applySettings(); });
  document.getElementById('bFplus').addEventListener('click', function () { state.fs = Math.min(28, state.fs + 1); applySettings(); });
  document.getElementById('bFminus').addEventListener('click', function () { state.fs = Math.max(14, state.fs - 1); applySettings(); });

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-go]') : null;
    if (t) {
      e.preventDefault();
      if (t.classList.contains('res')) open(t.getAttribute('data-go'), { term: els.q.value.trim() });
      else open(t.getAttribute('data-go'), { top: true });
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeDrawer(); return; }
    if (els.q === document.activeElement) return;
    var ae = document.activeElement;
    if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName) || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
  });

  // ---------- search ----------
  var searchT = null;
  els.q.addEventListener('input', function () { clearTimeout(searchT); searchT = setTimeout(runSearch, 160); });
  function runSearch() {
    var qv = els.q.value.trim();
    if (qv.length < 2) { els.results.style.display = 'none'; els.dlist.style.display = ''; els.results.innerHTML = ''; return; }
    var low = qv.toLowerCase();
    var out = [], count = 0;
    order.forEach(function (sec) {
      if (count >= 40) return;
      var idx = sec.text.toLowerCase().indexOf(low), hits = 0;
      while (idx >= 0 && hits < 50) { hits++; idx = sec.text.toLowerCase().indexOf(low, idx + low.length); }
      if (!hits) return;
      var at = sec.text.toLowerCase().indexOf(low);
      var s0 = Math.max(0, at - 46);
      var snip = (s0 > 0 ? '\u2026 ' : '') + sec.text.slice(s0, at + qv.length + 80).replace(/</g, '&lt;') + '\u2026';
      var re = new RegExp(qv.replace(/[.*+?^\${}()|[\\]\\\\]/g, '\\\\$&'), 'ig');
      snip = snip.replace(re, function (m) { return '<mark>' + m + '</mark>'; });
      var label = sec.id === 'front' ? T().frontLabel : sec.kind === 'appendix' ? T().appendixLabel + ' \u2014 ' + sec.title : T().chapter + ' ' + sec.roman + ' \u2014 ' + sec.title;
      out.push('<button class="res" data-go="' + sec.id + '"><div class="rt">' + label + ' <span style="color:var(--muted);font-weight:400">\u00d7' + hits + '</span></div><div class="rs">' + snip + '</div></button>');
      count++;
    });
    els.dlist.style.display = 'none';
    els.results.style.display = '';
    els.results.innerHTML = count
      ? out.join('')
      : '<div style="padding:16px 10px;color:var(--muted);font-size:.8rem">' + T().noResults + ' \u2014 \u201c' + els.q.value.replace(/</g, '&lt;') + '\u201d</div>';
  }

  // ---------- install (PWA) ----------
  var deferredPrompt = null;
  var isStandalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var inst = document.getElementById('inst'), bInstall = document.getElementById('bInstall'), iosHint = document.getElementById('iosHint');
  function paintInstall() {
    bInstall.textContent = T().install;
    iosHint.textContent = T().iosHint;
    inst.style.display = (!isStandalone && (deferredPrompt || isIOS)) ? '' : 'none';
  }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferredPrompt = e; paintInstall(); });
  window.addEventListener('appinstalled', function () { deferredPrompt = null; isStandalone = true; paintInstall(); });
  bInstall.addEventListener('click', function () {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.finally(function () { deferredPrompt = null; paintInstall(); });
    } else if (isIOS) {
      iosHint.style.display = iosHint.style.display === 'none' ? '' : 'none';
    }
  });
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('${BASE}sw.js', { scope: '${BASE}' }).catch(function () {}); });
  }

  // ---------- boot ----------
  // A section address (#ch-3) opens straight there; the bare path always opens the front page (cover), with
  // "Continue" offered if there is saved progress.
  applySettings();
  buildEdition();
  var bootAnchor = state.anchor, bootFrac = state.frac, bootId = hashId();
  if (bootId) {
    var same = bootId === state.ch;
    open(bootId, same ? { anchor: bootAnchor, frac: bootFrac, noUrl: true } : { top: true, noUrl: true });
    if (!same) { bootAnchor = null; bootFrac = 0; }
    updateCont();
  } else {
    open(state.ch || 'front', { anchor: bootAnchor, frac: bootFrac, noUrl: true });
    state.anchor = bootAnchor; state.frac = bootFrac;
    updateCont();
    els.cover.classList.remove('hide');
    document.title = BOOKTITLE;
  }

  booted = true;

  // ---------- splash: hold for the animation on first open, briefly on later loads ----------
  (function () {
    var sp = document.getElementById('splash');
    if (!sp) return;
    var seen = false, reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    try { seen = sessionStorage.getItem('va-splash') === '1'; } catch (e) {}
    var hold = reduce ? 700 : seen ? 1100 : 2500;
    var t = (window.performance && performance.now) ? performance.now() : 0;
    var gone = false;
    function hide() {
      if (gone) return; gone = true;
      sp.classList.add('done'); setThemeColor();
      els.cover.classList.add('ready');
      try { sessionStorage.setItem('va-splash', '1'); } catch (e) {}
      setTimeout(function () { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 900);
    }
    setTimeout(hide, Math.max(0, hold - t));
    sp.addEventListener('click', hide);
    document.addEventListener('keydown', hide, { once: true });
  })();
})();
</script>
</body>
</html>
`;

// The full cover (the same art as the library's shelf, packages/catalog/assets/covers/barefoot.webp in solo.engineer).
const COVER_ALT = 'Cover of \u0110\u00f4i ch\u00e2n tr\u1ea7n (Barefoot): bare footprints on an old stone stairway climbing into a sea of clouds, a small pagoda on the summit, in ink wash';
readFileSync(join(PUB, 'cover.webp')); // fail the build if the cover is missing
const render = (d) => PAGE.replace('__PAYLOAD__', () => JSON.stringify(d).replace(/</g, '\\u003c'))
  .replace('__COVER__', () => d.coverSrc).replace('__COVER_ALT__', () => COVER_ALT).replace('__SPLASH__', () => SPLASH);
const page = render(data);
// The repo-root copy is opened straight from a checkout, so its plates and washes point into deploy/public.
writeFileSync(OUT, render({ ...data, plateBase: 'deploy/public/book/barefoot/plates/', washBase: 'deploy/public/book/barefoot/washes/', coverSrc: 'deploy/public/book/barefoot/cover.webp' }));
writeFileSync(join(PUB, 'index.html'), page);

// ---------- PWA: manifest + service worker ----------
const manifest = {
  name: 'Đôi chân trần — Barefoot',
  short_name: 'Barefoot',
  description: 'Four in the morning, on the mountain: a journey through mountains, forests, rivers and sea. Bilingual edition (EN/VI).',
  id: BASE,
  start_url: BASE,
  scope: BASE,
  display: 'standalone',
  orientation: 'any',
  background_color: '#efe6d4',
  theme_color: '#f6efdd',
  categories: ['books', 'education', 'lifestyle'],
  lang: 'en',
  icons: [
    { src: BASE + 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: BASE + 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: BASE + 'icons/icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
    { src: BASE + 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    { src: BASE + 'icons/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
  ],
};
writeFileSync(join(PUB, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2) + '\n');

const VERSION = createHash('sha256').update(page).digest('hex').slice(0, 12);
const PRECACHE = ['', 'manifest.webmanifest', 'cover.webp', 'icons/favicon.svg', 'icons/favicon-32.png', 'icons/apple-touch-icon.png',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-192.png', 'icons/icon-maskable-512.png'].map((p) => BASE + p);
const sw = `// Generated by tools/build-reader.mjs; do not edit by hand.
// The book is read offline: the page is precached, refreshed from the network when online,
// and the Vietnamese font (Google Fonts) is cached after first use.
const VERSION = '${VERSION}';
const BOOK = 'book-' + VERSION;
const FONTS = 'fonts-v1';
const BASE = '${BASE}';
const PRECACHE = ${JSON.stringify(PRECACHE)};

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(BOOK).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== BOOK && k !== FONTS).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Fonts: serve from cache, refresh in the background.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONTS).then(async (c) => {
      const hit = await c.match(req);
      const net = fetch(req).then((res) => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  if (url.origin !== self.location.origin) return;

  // The book itself: network first (so new editions arrive), cache when offline.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req, { cache: 'no-store' }).then((res) => {
      if (res.ok) caches.open(BOOK).then((c) => c.put(BASE, res.clone()));
      return res;
    }).catch(() => caches.match(BASE, { ignoreSearch: true })));
    return;
  }

  // Icons and manifest: cache first.
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok) caches.open(BOOK).then((c) => c.put(req, res.clone()));
    return res;
  })));
});
`;
writeFileSync(join(PUB, 'sw.js'), sw);
console.log('wrote deploy/public/book/barefoot (index.html, manifest.webmanifest, sw.js ' + VERSION + ')');
console.log('wrote ' + OUT + ' (' + (page.length / 1024).toFixed(1) + ' KB)');
console.log('editions: EN ' + data.editions.en.totalWords + ' words / VI ' + data.editions.vi.totalWords + ' words, ' + data.editions.en.chapters.length + ' chapters each');
