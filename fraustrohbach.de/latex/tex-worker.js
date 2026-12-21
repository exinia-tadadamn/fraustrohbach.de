// Exinia LaTeX worker: runs pdfLaTeX (BusyTeX / TeX Live 2026, WebAssembly).
// The engine and the preloaded TeX Live files come from zip assets; any other
// TeX Live file is fetched on demand from a zip bundle (tl/bNNNN.zip) through
// a stand-in for the engine's synchronous "remote endpoint" request.
// assets.json maps each zip's name to the url it is served at.
importScripts('lib/fflate.js');

const BASE = self.location.href.slice(0, self.location.href.lastIndexOf('/') + 1);
const post = (type, data) => postMessage(Object.assign({ type }, data));
let ASSETS = {};
const assetUrl = name => ASSETS[name] || BASE + name;

// ---- on-demand files -------------------------------------------------------
let INDEX = null;
const bundles = new Map();
const fetched = [];
const SUFFIX = { 26: '.tex', 3: '.tfm', 32: '.pfb', 33: '.vf', 44: '.enc', 11: '.map', 6: '.bib', 7: '.bst', 35: '.ist' };
const PREFER = { 26: 'tex/', 3: 'fonts/tfm/', 32: 'fonts/type1/', 33: 'fonts/vf/', 44: 'fonts/enc/', 11: 'fonts/map/', 6: 'bibtex/bib/', 7: 'bibtex/bst/', 35: 'makeindex/' };

function syncGet(url) {
  const x = new XMLHttpRequest();
  x.open('GET', url, false);
  x.responseType = 'arraybuffer';
  x.send();
  if (x.status !== 200) throw new Error(url + ': ' + x.status);
  return new Uint8Array(x.response);
}
function lookup(format, name) {
  let list = INDEX[name];
  if (!list && SUFFIX[format] && !name.endsWith(SUFFIX[format])) list = INDEX[name + SUFFIX[format]];
  if (!list) return null;
  const pre = PREFER[format];
  return (pre && list.find(e => e[1].startsWith(pre))) || list[0];
}
function resolveRemote(url) {
  const m = /^tlx:\/?(\d+)\/(.+)$/.exec(url);
  if (!m || !INDEX) return null;
  const format = +m[1], name = decodeURIComponent(m[2]);
  const hit = lookup(format, name);
  if (!hit) return null;
  const [b, path] = hit;
  if (!bundles.has(b)) {
    post('fetching', { what: path });
    bundles.set(b, fflate.unzipSync(syncGet(assetUrl('tl/b' + String(b).padStart(4, '0') + '.zip'))));
  }
  fetched.push(path);
  const d = bundles.get(b)[path];
  return d ? d.slice() : null;
}

const RealXHR = self.XMLHttpRequest;
class TlxXHR {
  constructor() { this.status = 0; this.response = null; this.responseType = ''; this.timeout = 0; this._real = null; }
  open(method, url, async) {
    this._url = url;
    if (!String(url).startsWith('tlx:')) { this._real = new RealXHR(); this._real.open(method, url, async); }
  }
  send(body) {
    if (this._real) {
      this._real.responseType = this.responseType;
      this._real.send(body);
      this.status = this._real.status; this.response = this._real.response;
      return;
    }
    let data = null;
    try { data = resolveRemote(this._url); } catch (e) { post('print', { text: 'on-demand fetch failed: ' + e.message }); }
    if (data) { this.status = 200; this.response = data.buffer; }
    else this.status = 404;
  }
}
self.XMLHttpRequest = TlxXHR;

// ---- downloads with progress -------------------------------------------------
async function fetchAll(urls, label, total) {
  let loaded = 0;
  const parts = await Promise.all(urls.map(async u => {
    const r = await fetch(assetUrl(u));
    if (!r.ok) throw new Error(u + ': HTTP ' + r.status);
    const rd = r.body.getReader(), chunks = [];
    for (;;) {
      const { done, value } = await rd.read();
      if (done) break;
      chunks.push(value); loaded += value.length;
      post('progress', { label, loaded, total });
    }
    return concat(chunks);
  }));
  return parts;
}
function concat(chunks) {
  const out = new Uint8Array(chunks.reduce((a, c) => a + c.length, 0));
  let o = 0; for (const c of chunks) { out.set(c, o); o += c.length; }
  return out;
}

// ---- engine ------------------------------------------------------------------
let pipeline = null;
async function init() {
  importScripts('busytex/busytex_pipeline.js');
  try { ASSETS = await (await fetch(BASE + 'assets.json')).json(); } catch (e) { ASSETS = {}; }
  const pkg = await (await fetch(BASE + 'core.json')).json();
  const idxP = fetch(BASE + 'tl/index.json').then(r => r.json());
  const [[engineZip], [coreZip]] = await Promise.all([
    fetchAll(['engine.zip'], 'engine', pkg.engine_zip),
    fetchAll(['core.zip'], 'texlive', pkg.gz),
  ]);
  post('progress', { label: 'unpacking', loaded: 1, total: 1 });
  const wasm = fflate.unzipSync(engineZip)['busytex.wasm'];
  self.__EXPKG = pkg;
  self.__EXCORE = fflate.unzipSync(coreZip)['core.dat'];
  INDEX = await idxP;
  const wasmUrl = URL.createObjectURL(new Blob([wasm], { type: 'application/wasm' }));
  await new Promise((resolve, reject) => {
    pipeline = new BusytexPipeline(
      BASE + 'busytex/busytex.js', wasmUrl, [], [BASE + 'core.js'], [],
      text => post('print', { text }),
      versions => resolve(versions),
      true, BusytexPipeline.ScriptLoaderWorker);
    pipeline.Module.catch(reject);
  });
  post('ready', {});
}

onmessage = async ({ data }) => {
  try {
    if (data.type === 'init') await init();
    else if (data.type === 'compile') {
      fetched.length = 0;
      self.__exHalt = !!data.halt;
      const t0 = performance.now();
      const files = data.files.map(f => ({ path: f.path, contents: f.contents }));
      const res = await pipeline.compile(files, data.main, null, false, null, true, 'silent', 'pdftex_bibtex8', [], 'tlx:', false);
      const texLogs = res.logs.filter(l => l.cmd.startsWith('pdflatex'));
      const last = texLogs[texLogs.length - 1] || {};
      const pdf = res.pdf && res.pdf.length ? res.pdf : null;
      post('result', {
        id: data.id, ok: !!pdf, pdf, ms: Math.round(performance.now() - t0),
        log: last.log || last.stdout || '', full: res.log, exit: res.exit_code, fetched: fetched.slice(),
      });
    }
  } catch (e) {
    post('error', { id: data.id, message: String(e && e.message || e), stack: e && e.stack });
  }
};
