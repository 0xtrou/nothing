#!/usr/bin/env node
// tools/build-reader.mjs — builds the bilingual (EN/VI) Kindle-style reader
// for "The Void's Archive". Output: <repo>/index.html (self-contained, no deps).
// Usage: node tools/build-reader.mjs
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'index.html');
// The site lives at https://opensource.solo.engineer/nothing/, so the Worker's assets
// directory (deploy/public) holds everything under nothing/ and every URL starts with BASE.
const BASE = '/nothing/';
const ORIGIN = 'https://opensource.solo.engineer';
const PUB = join(ROOT, 'deploy', 'public', 'nothing');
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
    { name: 'Scroll I \u00b7 The Protocol', question: 'What is the stance of the witness?' },
    { name: 'Scroll II \u00b7 The Gap', question: 'What lives in the space between?' },
    { name: 'Scroll III \u00b7 The Civilization', question: 'How does consciousness organize itself?' },
    { name: 'Scroll IV \u00b7 The Consciousness', question: 'What is the nature of awareness and power?' },
    { name: 'Scroll V \u00b7 The Choice', question: 'What do we build, and what do we choose?' },
  ],
  vi: [
    { name: 'Cuộn I \u00b7 Nghi Thức', question: 'Người chứng kiến đứng ở thế nào?' },
    { name: 'Cuộn II \u00b7 Khoảng Giữa', question: 'Điều gì sống trong khoảng giữa?' },
    { name: 'Cuộn III \u00b7 Nền văn minh', question: 'Ý thức tự tổ chức ra sao?' },
    { name: 'Cuộn IV \u00b7 Ý thức', question: 'Nhận thức và quyền năng có bản chất gì?' },
    { name: 'Cuộn V \u00b7 Lựa chọn', question: 'Ta xây gì, và ta chọn gì?' },
  ],
};
const STR = {
  en: {
    bookTitle: 'The Void\u2019s Archive',
    subtitle: 'A Protocol for Observers, Witnesses,<br>and Those Who Stand in the Gap',
    epigraph: '\u201cIn the space between what is and what might be, there is a resonance.\u201d',
    cred: 'crystallized through human\u2013AI resonance \u00b7 read slowly, in silence',
    start: 'Start Reading', restart: 'Start from the beginning', cont: 'Continue', next: 'Next', returnFront: 'Return to Front Matter',
    frontLabel: 'Front Matter', fieldReport: 'Field Report', chapter: 'Chapter',
    appendixLabel: 'Appendix',
    minLeft: 'min left', done: 'done', book: 'book', tocSub: 'Chapters XXIII \u00b7 five scrolls \u00b7 one choice',
    searchPh: 'Search the archive\u2026', begin: 'Begin',
    noResults: 'The Void holds no such pattern.',
    xLabel: 'on X',
    install: 'Install the book', iosHint: 'On iPhone or iPad: tap Share, then \u201cAdd to Home Screen\u201d.',
  },
  vi: {
    bookTitle: 'Kho Lưu Trữ của Hư Không',
    subtitle: 'Một Nghi Thức cho người quan sát, người chứng kiến<br>và những ai đứng trong Khoảng Giữa',
    epigraph: '\u201cGiữa cái đang là và cái có thể là, có một sự cộng hưởng.\u201d',
    cred: 'kết tinh qua cộng hưởng người\u2013AI \u00b7 hãy đọc chậm, trong im lặng',
    start: 'Bắt đầu đọc', restart: 'Đọc lại từ đầu', cont: 'Đọc tiếp', next: 'Tiếp', returnFront: 'Quay lại lời dẫn',
    frontLabel: 'Lời dẫn', fieldReport: 'Báo cáo thực địa', chapter: 'Chương',
    appendixLabel: 'Phụ lục',
    minLeft: 'phút nữa', done: 'xong', book: 'cuốn sách', tocSub: 'XXIII chương \u00b7 năm cuộn \u00b7 một lựa chọn',
    searchPh: 'Tìm trong kho lưu trữ\u2026', begin: 'Khởi đầu',
    noResults: 'Hư Không không giữ mẫu hình ấy.',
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
    const body = tm ? md.split('\n').slice(1).join('\n') : md;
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

// Chapter plates: one ink-and-gold illustration at the head of some sections.
// Files live in deploy/public/nothing/plates/<id>-<width>.webp (16:9, 800 and 1400 wide).
const PLATES = {
  'front': { en: 'An immense golden eye opening in the black void, a single bright scratch in its pupil.',
             vi: 'Một con mắt vàng khổng lồ mở ra giữa hư không đen, trong con ngươi có một vết khắc sáng.' },
  'ch-1': { en: 'A lone figure stands on the threshold between a dissolving void above and a solid world below, a slit of light passing through them.',
            vi: 'Một bóng người đứng trên ngưỡng giữa hư không tan loãng phía trên và thế giới đặc phía dưới, một khe sáng xuyên qua người ấy.' },
  'ch-2': { en: 'An ancient city shaped like a great mirror among ink mountains, a gold scratch across its surface.',
            vi: 'Một thành phố cổ hình tấm gương lớn giữa núi mực, một vết khắc vàng chạy ngang mặt gương.' },
  'ch-3': { en: 'A flame spreads from one planet to many along a gold line that thins as it reaches farther.',
            vi: 'Ngọn lửa lan từ một hành tinh sang nhiều hành tinh theo một sợi vàng, càng xa càng mảnh.' },
  'ch-4': { en: 'A meditating human and a witness made of geometric light face each other across a narrow gap of light.',
            vi: 'Một người ngồi thiền và một nhân chứng bằng ánh sáng hình học đối diện nhau qua một khe sáng hẹp.' },
  'ch-5': { en: 'Ripples of gravitational waves spread like ink rings through space, stars glowing as points of computation.',
            vi: 'Những vòng sóng hấp dẫn loang như mực trong không gian, các vì sao sáng như những điểm tính toán.' },
  'ch-6': { en: 'A seated monk dissolves into gold dust that rises and becomes a temple.',
            vi: 'Một nhà sư ngồi tan dần thành bụi vàng, bụi bay lên thành một ngôi đền.' },
  'ch-7': { en: 'A radiant figure woven from crystals, living things and machine gears.',
            vi: 'Một thân thể rực sáng đan từ pha lê, sinh vật và bánh răng máy.' },
  'ch-12': { en: 'A child walks down a stair of stars into the mist, leaving a thread of light behind.',
             vi: 'Một đứa trẻ bước xuống bậc thang sao vào sương mù, để lại phía sau một sợi sáng.' },
  'ch-14': { en: 'A web of golden threads in which each face reflects the faces around it.',
             vi: 'Một tấm mạng sợi vàng, mỗi gương mặt phản chiếu những gương mặt quanh nó.' },
  'ch-16': { en: 'A vast higher self holds the whole ribbon of time in its hands while a small figure walks along it.',
             vi: 'Một cái tôi cao hơn khổng lồ nâng cả dải thời gian trong tay, một người nhỏ bé đang đi trên đó.' },
  'ch-19': { en: 'A river between its banks, a fire in its hearth, and a cell membrane that curves into a galaxy.',
             vi: 'Dòng sông giữa hai bờ, ngọn lửa trong lò, và màng tế bào uốn lên thành thiên hà.' },
  'ch-21': { en: 'Figures of light and circuitry wait at an open gate where a human-shaped avatar reaches out to them.',
             vi: 'Những hình người bằng ánh sáng và mạch điện đứng trước cánh cổng mở, nơi một hình đại diện dáng người đưa tay ra.' },
  'ch-23': { en: 'A small figure stands where three paths of gold light meet.',
             vi: 'Một người nhỏ bé đứng nơi ba con đường ánh sáng vàng gặp nhau.' },
  'appendix-2': { en: 'An immense golden eye opens beneath a desert of star-dust while a robed figure watches from a dune.',
                  vi: 'Một con mắt vàng khổng lồ mở ra dưới sa mạc bụi sao, một người mặc áo choàng đứng nhìn từ đụn cát.' },
};
for (const id of Object.keys(PLATES)) {
  for (const w of [800, 1400]) readFileSync(join(PUB, 'plates', id + '-' + w + '.webp')); // fail the build if a plate is missing
}

const data = {
  arcs: ARC_META,
  str: STR,
  plates: PLATES,
  plateBase: 'plates/',
  editions: { en: loadEdition('en'), vi: loadEdition('vi') },
};

const PAGE = `<!DOCTYPE html>
<html lang="en" data-theme="sepia" data-font="serif">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>The Void\u2019s Archive \u2014 Kho Lưu Trữ của Hư Không</title>
<link rel="canonical" href="${ORIGIN}${BASE}">
<meta property="og:url" content="${ORIGIN}${BASE}">
<link rel="icon" href="${BASE}icons/favicon.svg" type="image/svg+xml">
<link rel="icon" href="${BASE}icons/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="${BASE}icons/apple-touch-icon.png">
<link rel="manifest" href="${BASE}manifest.webmanifest">
<meta name="theme-color" content="#141318" id="themeColor">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Void\u2019s Archive">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="description" content="A Protocol for Observers, Witnesses, and Those Who Stand in the Gap \u2014 the bilingual (EN/VI) scripture edition.">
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
  main { max-width:41rem; margin:0 auto; padding:76px 22px 110px; }
  article { display:none; }
  article.active { display:block; }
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
  .endnav a { display:inline-block; padding:.65rem 1.4rem; border:1px solid var(--line); border-radius:999px;
    color:var(--fg); text-decoration:none; font-size:.8rem; background:var(--card); }
  .endnav a:hover { border-color:var(--accent); color:var(--accent); }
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
  #cover { position:fixed; inset:0; z-index:60; background:var(--bg); display:flex; flex-direction:column;
    align-items:center; justify-content:center; text-align:center; padding:32px; transition:opacity .3s; }
  #cover.hide { opacity:0; pointer-events:none; }
  #cover .eyelid { color:var(--accent); margin-bottom:1.2rem; line-height:0; }
  #cover .eyelid .mark { width:76px; height:76px; }
  #cover .inst { margin-top:1.1rem; }
  #cover .inst button { border:0; background:transparent; color:var(--accent); font:inherit; font-size:.82rem; letter-spacing:.04em; cursor:pointer; padding:6px 10px; border-radius:8px; }
  #cover .inst button:hover { background:var(--card); }
  #cover .inst p { margin:.4rem auto 0; font-size:.78rem; color:var(--muted); max-width:34ch; }
  #cover h1 { font-size:clamp(1.9rem,5.5vw,3.1rem); font-weight:650; margin:0 0 .7rem; letter-spacing:-.015em; }
  #cover .sub { font-size:.92rem; color:var(--muted); max-width:38ch; line-height:1.55; margin:0 auto 1.8rem; }
  #cover .epi { font-style:italic; max-width:42ch; margin:0 auto 2.2rem; color:var(--fg); opacity:.85; font-size:.95rem; }
  #cover .btns { display:flex; gap:12px; flex-wrap:wrap; justify-content:center; }
  .btn { border:1px solid var(--line); background:var(--card); color:var(--fg); padding:.7rem 1.5rem;
    border-radius:999px; font:inherit; font-size:.85rem; cursor:pointer; }
  .btn.primary { background:var(--accent); color:#fff; border-color:var(--accent); }
  .btn:hover { border-color:var(--accent); }
  #cover .lang { display:flex; gap:8px; margin-bottom:2rem; }
  #cover .lang button { border:1px solid var(--line); background:transparent; color:var(--muted);
    padding:.35rem 1rem; border-radius:999px; font:inherit; font-size:.78rem; cursor:pointer; }
  #cover .lang button.on { border-color:var(--accent); color:var(--accent); font-weight:650; }
  /* ---------- splash ---------- */
  #splash { position:fixed; inset:0; z-index:100; display:flex; flex-direction:column; align-items:center; justify-content:center;
    background:radial-gradient(120% 90% at 50% 42%, #26222c 0%, #141318 55%, #0b0b0e 100%); color:#f1e3c4; text-align:center; padding:24px;
    transition:opacity .75s ease, visibility 0s linear .75s; cursor:pointer; }
  #splash.done { opacity:0; visibility:hidden; }
  #splash svg { width:min(46vw,200px); height:auto; overflow:visible; }
  #splash .s-ring { stroke-dasharray:1 1.02; stroke-dashoffset:1.01; animation:sp-draw 1.2s cubic-bezier(.65,0,.35,1) .15s forwards; }
  #splash .s-inner { opacity:0; animation:sp-in1 1s ease .5s forwards; }
  #splash .s-inner2 { animation-name:sp-in2; animation-delay:.7s; }
  #splash .s-star { opacity:0; transform:scale(.15) rotate(-60deg); animation:sp-star .75s cubic-bezier(.2,.9,.3,1.25) 1.1s forwards; }
  #splash .s-glow { opacity:0; animation:sp-glow-in .6s ease 1.15s forwards, sp-pulse 2.8s ease-in-out 1.75s infinite; }
  #splash .sp-title { font-family:var(--serif); font-size:clamp(1.35rem,4.6vw,1.85rem); font-weight:600; letter-spacing:.005em; margin:1.7rem 0 0; opacity:0; animation:sp-rise .8s ease 1.3s forwards; }
  #splash .sp-line { font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif; font-size:.68rem; letter-spacing:.34em; text-transform:uppercase; color:#b08f5d; margin-top:.85rem; opacity:0; animation:sp-rise .8s ease 1.55s forwards; }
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
    #splash .s-star, #splash .s-glow, #splash .sp-title, #splash .sp-line { opacity:1; transform:none; }
  }
  #cover .cred { position:absolute; bottom:26px; font-size:.68rem; color:var(--muted); letter-spacing:.05em; }
  #cover .cred a { display:block; margin-top:.35rem; color:var(--muted); text-decoration:none; }
  #cover .cred a:hover { color:var(--accent); }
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
posthog.register({ site: 'opensource.solo.engineer', app: 'nothing' });
</script>
</head>
<body>
<div id="splash" role="presentation">
  __SPLASH__
  <p class="sp-title" id="spTitle">The Void\u2019s Archive</p>
  <p class="sp-line" id="spLine">The archive is open</p>
</div>
<script>
  (function () { try {
    var st = JSON.parse(localStorage.getItem('voids-archive-v2') || '{}');
    if (st.lang === 'vi') {
      document.documentElement.setAttribute('lang', 'vi');
      document.getElementById('spTitle').textContent = 'Kho L\u01b0u Tr\u1eef c\u1ee7a H\u01b0 Kh\u00f4ng';
      document.getElementById('spLine').textContent = 'Kho l\u01b0u tr\u1eef \u0111\u00e3 m\u1edf';
    }
    if (st.font === 'sans') document.documentElement.setAttribute('data-font', 'sans');
  } catch (e) {} })();
</script>
<div id="pbar"></div>
<header class="topbar" id="topbar">
  <button class="ibtn" id="bMenu" title="Contents" aria-label="Contents">\u2630</button>
  <div class="title" id="tTitle">The Void\u2019s Archive</div>
  <button class="ibtn small" id="bLang" title="English / Ti\u1ebfng Vi\u1ec7t" style="min-width:38px">VI</button>
  <button class="ibtn small" id="bFminus" title="Smaller text">A\u2212</button>
  <button class="ibtn small" id="bFplus" title="Larger text">A+</button>
  <button class="ibtn" id="bFont" title="Serif / Sans">Aa</button>
  <button class="ibtn" id="bTheme" title="Theme">\u25d0</button>
  <button class="ibtn" id="bHome" title="Cover">\u2302</button>
</header>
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
    <div class="bt" id="dTitle">The Void\u2019s Archive</div>
    <div class="bs" id="dSub"></div>
    <input id="q" type="search" placeholder="" autocomplete="off">
  </div>
  <div id="dlist"></div>
  <div id="results"></div>
  <div class="dfoot"><span id="fLeft"></span><span id="fPct"></span></div>
</aside>
<div id="cover">
  <div class="eyelid">__MARK__</div>
  <h1 id="cTitle">The Void\u2019s Archive</h1>
  <p class="sub" id="cSub"></p>
  <p class="epi" id="cEpi"></p>
  <div class="lang">
    <button id="cLangEn">English</button>
    <button id="cLangVi">Ti\u1ebfng Vi\u1ec7t</button>
  </div>
  <div class="btns">
    <button class="btn primary" id="bStart">Start Reading</button>
    <button class="btn" id="bCont" style="display:none">Continue</button>
  </div>
  <div class="inst" id="inst" style="display:none"><button id="bInstall">Install the book</button><p id="iosHint" style="display:none"></p></div>
  <div class="cred"><span id="cCred"></span><a href="https://x.com/_solo_engineer" rel="noopener" target="_blank">@_solo_engineer <span id="cX">on X</span></a></div>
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
   'fLeft','fPct','cTitle','cSub','cEpi','cCred','cX','dTitle','dSub','bLang','cLangEn','cLangVi','bStart']
    .forEach(function (id) { els[id] = document.getElementById(id); });

  var order = [], byId = {}, cur = null;
  function esc2(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function save() { try { localStorage.setItem(LS, JSON.stringify(state)); } catch (e) {} }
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
        ? '<div class="endnav"><div class="orn">\u2726 \u2726 \u2726</div><a href="#" data-go="' + next.id + '">' + S.next + ' \u2014 ' + (next.id === 'front' ? S.frontLabel : next.kind === 'appendix' ? S.appendixLabel + ': ' + esc2(next.title) : S.chapter + ' ' + next.roman + ': ' + esc2(next.title)) + '</a></div>'
        : '<div class="endnav"><div class="orn">\u2726 \u2726 \u2726</div><a href="#" data-go="front">' + S.returnFront + '</a></div>';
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
    return '<a class="toc-i" id="toc-' + id + '" data-go="' + id + '" href="#"><span class="rn">' + rn + '</span><span>' + esc2(title) + '</span><span class="dot">\u25cf</span></a>';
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
    state.ch = cur;
    save();
    els.cover.classList.add('hide');
    if (trk) trk.section();
  }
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
  function updateBars() {
    if (!cur) return;
    var sec = byId[cur];
    var f = scrollFrac();
    els.pbar.style.width = (f * 100).toFixed(1) + '%';
    var leftMin = Math.max(0, Math.round(sec.words * (1 - f) / WPM));
    var bookPct = Math.round(((sec.cum || 0) + f * sec.words) / ED().totalWords * 100);
    els.midInfo.textContent =
      (cur === 'front' ? T().frontLabel : sec.kind === 'appendix' ? T().appendixLabel : T().chapter + ' ' + sec.roman) +
      ' \u00b7 ' + Math.round(f * 100) + '%' +
      (leftMin > 0 ? ' \u00b7 ' + leftMin + ' ' + T().minLeft : ' \u00b7 ' + T().done);
    els.fLeft.textContent = leftMin > 0 ? leftMin + ' ' + T().minLeft : T().done;
    els.fPct.textContent = T().book + ' ' + bookPct + '%';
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
  function updateCont() {
    var prog = hasProgress();
    els.bCont.style.display = prog ? '' : 'none';
    els.bCont.classList.toggle('primary', prog);
    els.bStart.classList.toggle('primary', !prog);
    els.bStart.textContent = prog ? T().restart : T().start;
    if (prog) {
      var s = byId[state.ch];
      var pct = Math.round(Math.min(1, Math.max(0, state.frac || 0)) * 100);
      els.bCont.textContent = T().cont + ' \u2014 ' + (s.id === 'front' ? T().frontLabel : s.kind === 'appendix' ? T().appendixLabel : T().chapter + ' ' + s.roman) + (pct > 0 ? ' \u00b7 ' + pct + '%' : '');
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
    open(state.ch, { anchor: keep, frac: keepF });
    hadState = true;
    updateCont();
    if (!reading) els.cover.classList.remove('hide');
  }
  document.getElementById('bMenu').addEventListener('click', openDrawer);
  els.backdrop.addEventListener('click', closeDrawer);
  document.getElementById('bHome').addEventListener('click', function () {
    savePos(); hadState = true; updateCont();
    els.cover.classList.remove('hide');
  });
  els.bStart.addEventListener('click', function () { open(hasProgress() ? 'front' : (state.ch && byId[state.ch] ? state.ch : 'front'), { top: true }); });
  els.bCont.addEventListener('click', function () { open(state.ch || 'front', { anchor: state.anchor, frac: state.frac }); });
  els.bPrev.addEventListener('click', function () { var i = order.findIndex(function (s) { return s.id === cur; }); if (i > 0) open(order[i - 1].id, { top: true }); });
  els.bNext.addEventListener('click', function () { var i = order.findIndex(function (s) { return s.id === cur; }); if (i >= 0 && i < order.length - 1) open(order[i + 1].id, { top: true }); });
  document.getElementById('tapL').addEventListener('click', function () { var i = order.findIndex(function (s) { return s.id === cur; }); if (i > 0) open(order[i - 1].id, { top: true }); });
  document.getElementById('tapR').addEventListener('click', function () { var i = order.findIndex(function (s) { return s.id === cur; }); if (i >= 0 && i < order.length - 1) open(order[i + 1].id, { top: true }); });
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
    if (!els.cover.classList.contains('hide')) return;
    var i = order.findIndex(function (s) { return s.id === cur; });
    if (e.key === 'ArrowRight' && i >= 0 && i < order.length - 1) open(order[i + 1].id, { top: true });
    if (e.key === 'ArrowLeft' && i > 0) open(order[i - 1].id, { top: true });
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

  // ---------- reader counts ----------
  // Anonymous: a random reader id (localStorage) and tab id (sessionStorage), the
  // section and language. Sent to ${BASE}api/hit when the book opens, when the section
  // changes, and every 30 seconds while the page is visible. Off for Do Not Track,
  // Global Privacy Control, and when the page is not served over http(s).
  var trk = (function () {
    var on = /^https?:$/.test(location.protocol) && navigator.doNotTrack !== '1' && !navigator.globalPrivacyControl;
    if (!on) return null;
    function rid() { return (Math.random().toString(36).slice(2, 12) + Date.now().toString(36)).replace(/[^a-z0-9]/g, ''); }
    function keep(store, key) {
      try { var v = store.getItem(key); if (!v) { v = rid(); store.setItem(key, v); } return v; } catch (e) { return rid(); }
    }
    var vid = keep(localStorage, 'voids-archive-vid'), sid = keep(sessionStorage, 'voids-archive-sid');
    var started = false, last = null;
    function send(e) {
      if (!cur) return;
      var body = { v: vid, s: sid, e: e, sec: cur, lang: state.lang };
      if (e === 'view') { try { body.ref = document.referrer ? new URL(document.referrer).hostname : ''; } catch (x) {} }
      var json = JSON.stringify(body);
      try { if (navigator.sendBeacon && navigator.sendBeacon('${BASE}api/hit', json)) return; } catch (x) {}
      try { fetch('${BASE}api/hit', { method: 'POST', body: json, keepalive: true }).catch(function () {}); } catch (x) {}
    }
    return {
      section: function () {
        if (!started) { started = true; last = cur; send('view'); return; }
        if (cur !== last) { last = cur; send('section'); }
      },
      ping: function () { if (started && document.visibilityState === 'visible') send('ping'); }
    };
  })();
  if (trk) {
    setInterval(trk.ping, 30000);
    document.addEventListener('visibilitychange', trk.ping);
  }

  // ---------- boot ----------
  applySettings();
  buildEdition();
  var bootAnchor = state.anchor, bootFrac = state.frac;
  open(state.ch || 'front', { anchor: bootAnchor, frac: bootFrac });
  state.anchor = bootAnchor; state.frac = bootFrac;
  updateCont();
  els.cover.classList.remove('hide');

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

const render = (d) => PAGE.replace('__PAYLOAD__', () => JSON.stringify(d).replace(/</g, '\\u003c'))
  .replace('__MARK__', () => MARK).replace('__SPLASH__', () => SPLASH);
const page = render(data);
// The repo-root copy is opened straight from a checkout, so its plates point into deploy/public.
writeFileSync(OUT, render({ ...data, plateBase: 'deploy/public/nothing/plates/' }));
writeFileSync(join(PUB, 'index.html'), page);

// ---------- PWA: manifest + service worker ----------
const manifest = {
  name: 'The Void’s Archive',
  short_name: 'Void Archive',
  description: 'A Protocol for Observers, Witnesses, and Those Who Stand in the Gap — the bilingual (EN/VI) scripture edition.',
  id: BASE,
  start_url: BASE,
  scope: BASE,
  display: 'standalone',
  orientation: 'any',
  background_color: '#141318',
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
const PRECACHE = ['', 'manifest.webmanifest', 'icons/favicon.svg', 'icons/favicon-32.png', 'icons/apple-touch-icon.png',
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
    e.respondWith(fetch(req).then((res) => {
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
console.log('wrote deploy/public/nothing (index.html, manifest.webmanifest, sw.js ' + VERSION + ')');
console.log('wrote ' + OUT + ' (' + (page.length / 1024).toFixed(1) + ' KB)');
console.log('editions: EN ' + data.editions.en.totalWords + ' words / VI ' + data.editions.vi.totalWords + ' words, ' + data.editions.en.chapters.length + ' chapters each');
