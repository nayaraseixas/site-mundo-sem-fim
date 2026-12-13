// Busca os vídeos mais recentes do canal pelo feed público do YouTube
// e grava em data/videos.json. Não precisa de chave nem de ser dono do canal.
// Roda sozinho pelo GitHub Actions (veja .github/workflows/atualizar-videos.yml).

import { readFile, writeFile, mkdir } from 'node:fs/promises';

const HANDLE = (process.env.CHANNEL_HANDLE || '@MundoSemFim').trim();
const ID_RESERVA = (process.env.CHANNEL_ID || '').trim(); // opcional: usado só se o @ não funcionar
const OUT = new URL('../data/videos.json', import.meta.url);
const ehId = (s) => /^UC[\w-]{22}$/.test(s);

// Descobre o código do canal (UC...) a partir do @ da página do canal.
async function idDoHandle(handle) {
  const h = handle.startsWith('@') ? handle : '@' + handle;
  if (!/^@[\w.-]{3,30}$/.test(h)) return null;
  try {
    const r = await fetch(`https://www.youtube.com/${h}`, {
      headers: { 'user-agent': 'Mozilla/5.0 (fa-site feed reader)', 'accept-language': 'pt-BR,pt;q=0.9', cookie: 'CONSENT=YES+1' },
    });
    if (!r.ok) return null;
    const html = await r.text();
    const m = html.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/channel\/(UC[\w-]{22})"/)
      || html.match(/"externalId":"(UC[\w-]{22})"/)
      || html.match(/"channelId":"(UC[\w-]{22})"/);
    return m ? m[1] : null;
  } catch { return null; }
}

let CHANNEL_ID = HANDLE ? await idDoHandle(HANDLE) : null;
if (CHANNEL_ID) console.log(`Canal ${HANDLE} → ${CHANNEL_ID}`);
else if (ehId(ID_RESERVA)) { CHANNEL_ID = ID_RESERVA; console.warn(`Não consegui ler ${HANDLE}; usando o CHANNEL_ID ${CHANNEL_ID}`); }
else { console.error(`Não consegui descobrir o canal ${HANDLE}. Mantendo os dados anteriores.`); process.exit(1); }

const rest = CHANNEL_ID.slice(2);
const FEEDS = {
  todos: `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`,
  longos: `https://www.youtube.com/feeds/videos.xml?playlist_id=UULF${rest}`, // só vídeos (sem Shorts)
  shorts: `https://www.youtube.com/feeds/videos.xml?playlist_id=UUSH${rest}`, // só Shorts
};

async function baixar(url) {
  for (let tentativa = 1; tentativa <= 3; tentativa++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (fa-site feed reader)' } });
      if (r.ok) return await r.text();
      console.warn(`Feed respondeu ${r.status}: ${url}`);
      if (r.status === 404) return null;
    } catch (e) {
      console.warn(`Falha ao baixar (${tentativa}/3): ${url}`, e.message);
    }
    await new Promise((ok) => setTimeout(ok, 2000 * tentativa));
  }
  return null;
}

function decodificar(s = '') {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, '&')
    .trim();
}

function ler(xml) {
  if (!xml) return [];
  return xml.split('<entry>').slice(1).map((e) => {
    const tag = (nome) => (e.match(new RegExp(`<${nome}(?:\\s[^>]*)?>([\\s\\S]*?)</${nome}>`)) || [])[1];
    const id = (tag('yt:videoId') || '').trim();
    const link = (e.match(/<link[^>]*rel="alternate"[^>]*href="([^"]+)"/) || [])[1] || '';
    const views = (e.match(/<media:statistics[^>]*views="(\d+)"/) || [])[1];
    return {
      id,
      titulo: decodificar(tag('title')),
      publicado: (tag('published') || '').trim(),
      visualizacoes: views ? Number(views) : null,
      descricao: decodificar(tag('media:description')).slice(0, 300),
      short: link.includes('/shorts/'),
    };
  }).filter((v) => /^[\w-]{11}$/.test(v.id) && v.titulo);
}

const [todosXml, longosXml, shortsXml] = await Promise.all([
  baixar(FEEDS.todos), baixar(FEEDS.longos), baixar(FEEDS.shorts),
]);

const todos = ler(todosXml);
let videos = ler(longosXml);
let shorts = ler(shortsXml);
if (!videos.length) videos = todos.filter((v) => !v.short);
if (!shorts.length) shorts = todos.filter((v) => v.short);

if (!videos.length && !shorts.length) {
  console.error('Nenhum vídeo encontrado. Mantendo os dados anteriores.');
  process.exit(1);
}

const limpar = (lista) => lista.map(({ short, ...v }) => v);
const novo = { canal: CHANNEL_ID, videos: limpar(videos), shorts: limpar(shorts) };

let antigo = null;
try { antigo = JSON.parse(await readFile(OUT, 'utf8')); } catch {}

const semData = (d) => JSON.stringify({ canal: d?.canal, videos: d?.videos, shorts: d?.shorts });
if (antigo && semData(antigo) === semData(novo)) {
  console.log('Nada de novo no canal.');
  process.exit(0);
}

await mkdir(new URL('../data/', import.meta.url), { recursive: true });
await writeFile(OUT, JSON.stringify({ atualizado: new Date().toISOString(), ...novo }, null, 2) + '\n');
console.log(`Salvo: ${novo.videos.length} vídeos e ${novo.shorts.length} Shorts.`);
