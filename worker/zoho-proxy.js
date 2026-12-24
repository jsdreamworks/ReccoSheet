/*
 * Cloudflare Worker: lets rs.jsdreamworks.com talk to the Zoho Mail API.
 * Zoho's API doesn't accept calls straight from web pages (CORS), so this
 * passes them through. It stores no passwords or keys: the Zoho sign-in
 * token comes from the page on each request, and only rs.jsdreamworks.com
 * may use it.
 */
const ALLOWED_ORIGINS = ['https://rs.jsdreamworks.com'];
const ZOHO_HOST = /^mail\.zoho(cloud)?\.(com|ca|eu|in|com\.au|jp|sa|com\.cn)$/;

function cors(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
}

export default {
  async fetch(request) {
    const origin = request.headers.get('Origin') || '';
    if (!ALLOWED_ORIGINS.includes(origin)) return new Response('Not allowed', { status: 403 });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });

    // Expected path: /<zoho mail host>/api/...
    const url = new URL(request.url);
    const parts = url.pathname.split('/');
    const host = parts[1] || '';
    const rest = '/' + parts.slice(2).join('/');
    if (!ZOHO_HOST.test(host) || !rest.startsWith('/api/')) return new Response('Bad path', { status: 400, headers: cors(origin) });

    const headers = new Headers();
    const auth = request.headers.get('Authorization');
    if (auth) headers.set('Authorization', auth);
    const type = request.headers.get('Content-Type');
    if (type) headers.set('Content-Type', type);

    const upstream = await fetch('https://' + host + rest + url.search, {
      method: request.method,
      headers,
      body: request.method === 'GET' ? undefined : await request.arrayBuffer()
    });
    const out = new Headers(cors(origin));
    out.set('Content-Type', upstream.headers.get('Content-Type') || 'application/json');
    return new Response(upstream.body, { status: upstream.status, headers: out });
  }
};
