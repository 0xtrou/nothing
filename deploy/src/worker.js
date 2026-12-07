// The book is served from static assets. This Worker only answers /api/hit,
// which records anonymous reader counts in D1 (no IP addresses, no cookies).
const ID = /^[a-z0-9]{8,40}$/;
const SECTION = /^(front|ch-\d{1,2}|appendix(-\d{1,2})?)$/;
const HOST = /^[a-z0-9.-]{1,100}$/;
const BOT = /bot|crawl|spider|slurp|headless|preview|fetch|monitor/i;

function device(ua) {
  if (/iPad|Tablet/i.test(ua)) return 'tablet';
  if (/Mobi|Android|iPhone/i.test(ua)) return 'mobile';
  return 'desktop';
}

async function hit(request, env) {
  if (request.method !== 'POST') return new Response(null, { status: 405 });
  const ua = request.headers.get('user-agent') || '';
  if (BOT.test(ua)) return new Response(null, { status: 204 });
  let b;
  try {
    const text = await request.text();
    if (text.length > 1000) return new Response(null, { status: 413 });
    b = JSON.parse(text);
  } catch (e) {
    return new Response(null, { status: 400 });
  }
  if (!b || !ID.test(b.v) || !ID.test(b.s) || !['view', 'section', 'ping'].includes(b.e)
      || !SECTION.test(b.sec) || !['en', 'vi'].includes(b.lang)) {
    return new Response(null, { status: 400 });
  }
  const now = Math.floor(Date.now() / 1000);
  const country = (request.cf && request.cf.country) || null;
  const dev = device(ua);
  const ref = typeof b.ref === 'string' && HOST.test(b.ref) ? b.ref : null;
  const stmts = [
    env.DB.prepare(
      'INSERT INTO presence (sid, vid, section, lang, country, device, first_seen, last_seen) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?7) ' +
      'ON CONFLICT(sid) DO UPDATE SET section = ?3, lang = ?4, last_seen = ?7'
    ).bind(b.s, b.v, b.sec, b.lang, country, dev, now),
  ];
  if (b.e !== 'ping') {
    stmts.push(env.DB.prepare(
      'INSERT INTO events (ts, vid, sid, type, section, lang, country, device, ref) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)'
    ).bind(now, b.v, b.s, b.e, b.sec, b.lang, country, dev, b.e === 'view' ? ref : null));
  }
  await env.DB.batch(stmts);
  return new Response(null, { status: 204 });
}

// The site lives at https://opensource.solo.engineer/nothing/. Files are served from
// public/nothing/ before this Worker runs; it sees only /nothing/api/* and paths that
// match no file. A page path under /nothing/ that matches no file is sent to the book
// (the book is one page, and its relative plate URLs only resolve from /nothing/).
const BASE = '/nothing/';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === BASE + 'api/hit') return hit(request, env);
    const html = (request.headers.get('accept') || '').includes('text/html');
    if ((request.method === 'GET' || request.method === 'HEAD') && html
        && url.pathname.startsWith(BASE) && !url.pathname.startsWith(BASE + 'api/')) {
      return Response.redirect(new URL(BASE + url.search, url).toString(), 302);
    }
    return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  },
};
