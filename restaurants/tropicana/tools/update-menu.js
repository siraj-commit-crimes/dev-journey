#!/usr/bin/env node
// Refreshes data/menu.json from tropicanasnack.com: every branch's menu, Arabic + English, prices per branch, photos.
//   node tools/update-menu.js                    open their menu in a browser (Playwright), one branch at a time
//   node tools/update-menu.js raw.json imgs.json build from saved copies (raw = { branches: [{ id, name, ar: [...], en: [...] }] },
//                                                imgs = { "<Arabic dish name>": "<photo URL>" })
// Their "Combo" lines (add fries + salad [+ Pepsi]) are kept per section as combo options, not as dishes.
// Photos: each one is downloaded once (as a visitor would) and saved as small local WebP copies in img/dishes/
// (<name>-480.webp for cards and the hero pile, <name>-960.webp for the dish window), made with Python + PIL.
// Spelling clean-ups (hamza, gender, "و " spacing, Pané…) are in CLEAN / RENAME below, so a refresh keeps them.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'data', 'menu.json');
const IMG_DIR = path.join(ROOT, 'img', 'dishes');
const CACHE = path.join(os.tmpdir(), 'tropicana-photos'); // originals, so a rebuild does not download them again
const SIZES = [480, 960];
const SITE = 'https://tropicanasnack.com';
// Branch details that their menu page does not give in English, and the WhatsApp numbers from their posters.
const BRANCHES = [
  { key: 'chiyah', ar: 'الشياح', en: 'Chiyah', addr_ar: 'شارع المصبغة، الشياح', addr_en: 'Al Masbagha Street, Chiyah', wa: '96181555783', match: 'الشياح' },
  { key: 'hayelsellom', ar: 'حي السلم', en: 'Hay el Sellom', addr_ar: 'بالقرب من موقف رقم 4، بيروت', addr_en: 'Near Stop No. 4, Beirut', wa: '96181555783', match: 'حي السلم' },
  { key: 'dora', ar: 'الدورة', en: 'Dora', addr_ar: 'تحت جسر الدورة، بيروت', addr_en: 'Under the Dora bridge, Beirut', wa: '96181555783', match: 'دورة' },
  { key: 'saida', ar: 'صيدا', en: 'Saida', addr_ar: 'مدينة صيدا', addr_en: 'Saida city', wa: '96181555783', match: 'صيدا' },
  { key: 'tyre', ar: 'صور', en: 'Tyre', addr_ar: 'سنتر الساحلي، صور', addr_en: 'Sahili Center, Tyre', wa: '9613928823', match: 'صور' },
  { key: 'batroun', ar: 'البترون', en: 'Batroun', addr_ar: 'الشارع البحري، البترون', addr_en: 'Sea road, Batroun', wa: '96181555783', match: 'بترون' },
];
const SECTION_IDS = { Appetizers: 'apps', Salads: 'salads', Sandwiches: 'sandwiches', 'Frenji Sandwiches': 'frenji', 'In Arabic Bread': 'arabic', Arayes: 'arayes', Burgers: 'burgers', 'Broasted & Crispy': 'broasted', 'Family Box': 'boxes', 'Gas-Grilled Chicken': 'grilled', 'Sea Food': 'seafood', Beverages: 'drinks', 'Cold Drinks': 'drinks', 'Hot Drinks': 'coffee', Desserts: 'desserts' };
// Their drinks lists differ per branch (Tyre alone has 44 cold drinks), so every branch's drinks are sorted into the same four groups.
const SECTION_NAMES = { boxes: { ar: 'بوكسات العيلة', en: 'Family boxes' }, seafood: { ar: 'بحريات', en: 'Seafood' }, drinks: { ar: 'مشروبات', en: 'Drinks' }, juices: { ar: 'عصاير', en: 'Fresh juices' }, shakes: { ar: 'سموثي وميلك شيك', en: 'Shakes & smoothies' }, coffee: { ar: 'قهوة ومشروبات سخنة', en: 'Coffee & hot drinks' } };
const SECTION_ORDER = ['apps', 'salads', 'sandwiches', 'frenji', 'arabic', 'arayes', 'burgers', 'broasted', 'boxes', 'grilled', 'seafood', 'drinks', 'juices', 'shakes', 'coffee', 'desserts'];
const drinkGroup = (en) => /smoothie|milk ?shake|frappe|float/i.test(en) ? 'shakes' : /^(kids juice)$/i.test(en) ? 'drinks' : /juice|kashta|bottle/i.test(en) ? 'juices' : /espresso|coffee|coffer|latte|cappuccino|nescafe|flavou?red tea|hot chocolate|^iced (mocha|spanish|matcha)/i.test(en) ? 'coffee' : 'drinks';
// The same dish under different English names in different branches → one dish (keeps the older id where there was one).
const ALIASES = {
  'apps|Loaded Chicken Crispy with Fries': 'Crispy Chicken with Fries', 'apps|Chicken Crispy with Fries': 'Crispy Chicken with Fries',
  'grilled|Frouj with French Fries': 'Grilled Chicken with Fries', 'grilled|Farouj with French Fries': 'Grilled Chicken with Fries',
  'arabic|Sawda Arabic': 'Chicken Liver (Souda)', 'arabic|Maanik Arabic': 'Makanek', 'sandwiches|Maanik': 'Makanek',
  'burgers|Cheese Burger': 'Classic Cheese Burger', 'desserts|Bite Jar Barazi': 'Barazek', 'desserts|Maakaron': 'Maakaroun',
};
// Text clean-ups applied to every name / description (ids are made from the original English name, so saved carts keep working).
const CLEAN = [
  [/\bFish Pane\b/g, 'Fish Pané'], [/\bIced Coffer Americano\b/g, 'Iced Americano'], [/\bCheese Cake\b/g, 'Cheesecake'], [/\bSea Food\b/g, 'Seafood'],
  [/(^|\s)قهوة امريكية/g, '$1قهوة أمريكية'], [/(^|\s)اسبرسو/g, '$1إسبرسو'],
  [/(^|\s)اضافة/g, '$1إضافة'], [/(^|\s)اوريو/g, '$1أوريو'], [/(^|\s)امريكية/g, '$1أمريكية'],
  [/(^|\s)اضف /g, '$1زيد '], // combo lines: Lebanese "زيد بطاطا وسلطة" instead of the formal (and hamza-less) "اضف"
  [/سلطة مايونيز صغير$/, 'سلطة مايونيز صغيرة'], [/سلطة مايونيز كبير$/, 'سلطة مايونيز كبيرة'],
  [/(^|\s)و\s+(?=\S)/g, '$1و'], // "البصل و الفطر" → "البصل والفطر" (no lone و at a line end)
  [/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))], // Western digits, like the prices
];
// Per dish (by id): clearer names where theirs read wrong out of context.
const RENAME = {
  'arabic-fries': { ar: 'سندويش بطاطا', en: 'Fries Sandwich' }, // "بطاطا" under "In Arabic Bread" read like a side of fries
  'arabic-sujuk-arabi': { ar: 'سجق بالعربي' }, // two branches call it "سجق بلعربي"; plain "سجق" clashed with the Sujuk sandwich
};
const slug = (s) => String(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const clean = (s) => CLEAN.reduce((v, [re, to]) => v.replace(re, to), String(s || '').trim());

async function fromBrowser() {
  const { chromium, devices } = require('playwright');
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  const read = async (lang, id) => {
    await p.goto(`${SITE}/${lang}/menu?branch=${id}`, { waitUntil: 'networkidle', timeout: 60000 });
    for (let y = 0; y < 60; y++) { await p.mouse.wheel(0, 800); await p.waitForTimeout(90); }
    await p.waitForTimeout(1200);
    return p.evaluate(() => {
      const isPrice = (s) => /^(LBP\s*)?[\d,]+(\s*LBP)?$/.test(s.trim());
      const cards = [...document.querySelectorAll('main *')].filter((el) => {
        const t = el.innerText ? el.innerText.split('\n').map((s) => s.trim()).filter(Boolean) : [];
        return t.length >= 2 && t.length <= 4 && t.filter(isPrice).length === 1 && el.children.length >= 1 && el.getBoundingClientRect().height > 40;
      });
      const inner = cards.filter((c) => !cards.some((o) => o !== c && c.contains(o)));
      const heads = [...document.querySelectorAll('main h2, main h3')].filter((h) => !inner.some((c) => c.contains(h)));
      return inner.map((c) => {
        const t = c.innerText.split('\n').map((s) => s.trim()).filter(Boolean);
        const price = t.find(isPrice), rest = t.filter((s) => s !== price);
        const img = c.querySelector('img'); const s = img ? `${img.getAttribute('src') || ''} ${img.getAttribute('srcset') || ''}` : '';
        const m = /url=(https?%3A%2F%2F[^&\s]+)/.exec(s), direct = /^https?:\/\/\S+/.exec(img ? img.getAttribute('src') || '' : ''); // via /_next/image or straight from S3
        let sec = null; for (const h of heads) if (h.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING) sec = h.innerText.trim();
        return { sec, name: rest[0], desc: rest.slice(1).join(' '), price: Number(price.replace(/[^\d]/g, '')), img: m && !/logo/.test(m[1]) ? decodeURIComponent(m[1]) : direct && !/logo/.test(direct[0]) ? direct[0] : '' };
      });
    });
  };
  await p.goto(`${SITE}/ar/menu`, { waitUntil: 'networkidle' });
  const names = await p.evaluate(() => [...document.querySelectorAll('main *')].map((e) => e.childElementCount === 0 ? (e.innerText || '').trim() : '').filter((t) => /^تروبيكانا /.test(t)));
  const raw = { branches: [] }, imgs = {};
  for (const name of [...new Set(names)]) {
    await p.goto(`${SITE}/ar/menu`, { waitUntil: 'networkidle' });
    await p.getByText(name, { exact: true }).first().click(); await p.waitForURL(/branch=/);
    const id = new URL(p.url()).searchParams.get('branch');
    const ar = await read('ar', id);
    // their photos sit beside the text box, labelled with the Arabic dish name (alt)
    const pics = await p.evaluate(() => [...document.querySelectorAll('main img')].filter((i) => i.alt && /^https?:/.test(i.getAttribute('src') || '')).map((i) => [i.alt.trim(), i.getAttribute('src')]));
    for (const [alt, src] of pics) if (!/logo/i.test(src) && !imgs[alt]) imgs[alt] = src;
    ar.forEach((x) => { if (x.img) imgs[x.name] = x.img; });
    const en = await read('en', id);
    raw.branches.push({ id, name, ar, en });
  }
  await b.close();
  return { raw, imgs };
}

// ---------- Pair each Arabic card with its English twin ----------
// Their Arabic and English pages do not always list a section in the same order, so pairing by position (en[k]) can
// give a dish the wrong English name. Pair within the same section, by the English name the Arabic name has in the
// other branches (majority vote), then by same price + position, then by position.
const groups = (list) => { const g = []; let last = {}; for (const x of list) { if (x.sec !== last) { g.push([]); last = x.sec; } g[g.length - 1].push(x); } return g; };
function nameVotes(raw) {
  const votes = new Map();
  for (const b of raw.branches) b.ar.forEach((a, k) => {
    const e = b.en[k]; if (!e || e.price !== a.price) return;
    const key = a.sec + '|' + a.name, v = votes.get(key) || new Map();
    v.set(e.name, (v.get(e.name) || 0) + 1); votes.set(key, v);
  });
  const best = new Map();
  for (const [k, v] of votes) best.set(k, [...v].sort((x, y) => y[1] - x[1])[0][0]);
  return best;
}
function pairBranch(b, best) {
  const ga = groups(b.ar), ge = groups(b.en), same = ga.length === ge.length && ga.every((g, i) => g.length === ge[i].length);
  const A = same ? ga : [b.ar], E = same ? ge : [b.en], pairs = [];
  A.forEach((ag, gi) => {
    const free = new Set(E[gi].map((_, k) => k));
    const take = (k) => { free.delete(k); return E[gi][k]; };
    const out = ag.map(() => null);
    ag.forEach((a, k) => { const want = best.get(a.sec + '|' + a.name); const j = [...free].find((j) => E[gi][j].name === want && E[gi][j].price === a.price); if (j !== undefined) out[k] = take(j); });
    ag.forEach((a, k) => { if (out[k]) return; if (free.has(k) && E[gi][k].price === a.price) out[k] = take(k); });
    ag.forEach((a, k) => { if (out[k]) return; const j = [...free].find((j) => E[gi][j].price === a.price); if (j !== undefined) out[k] = take(j); });
    ag.forEach((a, k) => { if (out[k]) return; if (free.has(k)) out[k] = take(k); else console.log(`  ! no English twin for ${b.name} / ${a.sec} / ${a.name}`); });
    ag.forEach((a, k) => pairs.push([a, out[k] || {}]));
  });
  return pairs;
}

function build(raw, imgs) {
  const out = { source: `${SITE}/ar/menu`, updated: new Date().toISOString().slice(0, 10), currency: 'LBP', branches: [], sections: [], dishes: [], combos: {} };
  const dishes = new Map(), secs = new Map(), best = nameVotes(raw);
  for (const b of raw.branches) {
    const meta = BRANCHES.find((x) => b.name.includes(x.match));
    if (!meta) { console.log('New branch, add it to BRANCHES:', b.name); continue; }
    const { match, ...info } = meta;
    out.branches.push({ ...info, siteId: b.id });
    for (const [a, e] of pairBranch(b, best)) {
      let secId = SECTION_IDS[e.sec] || slug(e.sec || a.sec);
      if (secId === 'drinks' || secId === 'coffee') secId = /كومبو/.test(a.name) ? secId : drinkGroup(e.name || '') === 'drinks' && secId === 'coffee' ? 'coffee' : drinkGroup(e.name || '');
      if (!secs.has(secId)) secs.set(secId, { id: secId, ar: SECTION_NAMES[secId]?.ar || clean(a.sec), en: SECTION_NAMES[secId]?.en || e.sec || a.sec });
      const enName = ALIASES[secId + '|' + e.name] || e.name;
      if (/كومبو/.test(a.name)) {
        const list = (out.combos[secId] ||= []);
        const cid = `${secId}-${/بدون|without/i.test(a.name + e.name) ? 'nopepsi' : 'pepsi'}`;
        let c = list.find((x) => x.id === cid);
        if (!c) list.push((c = { id: cid, ar: clean(a.name), en: clean(e.name || a.name), d_ar: clean(a.desc), d_en: clean(e.desc), prices: {} }));
        c.prices[meta.key] = a.price;
        continue;
      }
      const id = `${secId}-${slug(enName || a.name) || dishes.size}`;
      let d = dishes.get(id);
      if (!d) dishes.set(id, (d = { id, sec: secId, ar: clean(a.name), en: clean(enName), d_ar: clean(a.desc), d_en: clean(e.desc), img: a.img || imgs[a.name] || '', prices: {}, _raw: new Set(), _seen: new Set() }));
      d._raw.add(a.name); d._seen.add(`${meta.key}|${a.sec}|${a.name}|${a.price}`);
      if (!d.d_ar && a.desc) d.d_ar = clean(a.desc); if (!d.d_en && e.desc) d.d_en = clean(e.desc);
      if (!d.img && (a.img || imgs[a.name])) d.img = a.img || imgs[a.name];
      d.prices[meta.key] = a.price;
    }
  }
  for (const d of dishes.values()) Object.assign(d, RENAME[d.id] || {});
  out.branches.sort((a, b) => BRANCHES.findIndex((x) => x.key === a.key) - BRANCHES.findIndex((x) => x.key === b.key));
  out.sections = [...secs.values()].sort((a, b) => SECTION_ORDER.indexOf(a.id) - SECTION_ORDER.indexOf(b.id));
  out.dishes = [...dishes.values()].sort((a, b) => out.sections.findIndex((s) => s.id === a.sec) - out.sections.findIndex((s) => s.id === b.sec));
  return out;
}

// Every Arabic card of every branch must show up in menu.json with the same price.
function check(raw, out) {
  let n = 0, bad = 0;
  for (const b of raw.branches) {
    const key = BRANCHES.find((x) => b.name.includes(x.match))?.key; if (!key) continue;
    for (const a of b.ar) {
      if (/كومبو/.test(a.name)) continue;
      n++;
      const d = out.dishes.find((x) => x._seen.has(`${key}|${a.sec}|${a.name}|${a.price}`) && x.prices[key] === a.price);
      if (!d) { bad++; console.log(`  ! ${b.name} / ${a.sec} / ${a.name} ${a.price}: price not found in menu.json`); }
    }
  }
  console.log(`check: ${n - bad}/${n} Arabic menu prices match menu.json`);
  return !bad;
}

// ---------- Photos: download once, save small WebP copies ----------
const PY = `
import sys
from PIL import Image, ImageOps
src, out, sizes = sys.argv[1], sys.argv[2], [int(s) for s in sys.argv[3].split(',')]
im = Image.open(src)
im.draft('RGB', (max(sizes) * 2, max(sizes) * 2))
im = ImageOps.exif_transpose(im).convert('RGB')
for s in sizes:
    c = im.copy(); c.thumbnail((s, s), Image.LANCZOS)
    c.save(f'{out}-{s}.webp', 'WEBP', quality=72 if s > 500 else 76, method=6)
`;
// items/20260702_173127_2fceaaf9_friesplate.webp → friesplate-2fceaaf9; item_images/01M9SX…/large.jpg → 01m9sx…
const photoName = (url) => { const parts = decodeURIComponent(new URL(url).pathname).split('/'), f = parts.pop(); const m = /_([0-9a-f]{8})_(.+)\.\w+$/.exec(f); return m ? `${slug(m[2]).slice(0, 28)}-${m[1]}` : /^(large|medium|small|original|image)\./i.test(f) ? slug(parts.pop()) : slug(f).slice(0, 40); };
async function localPhotos(out) {
  fs.mkdirSync(IMG_DIR, { recursive: true }); fs.mkdirSync(CACHE, { recursive: true });
  const urls = [...new Set(out.dishes.map((d) => d.img).filter((u) => /^https?:/.test(u)))], done = new Map();
  for (const url of urls) {
    const name = photoName(url), base = path.join(IMG_DIR, name);
    if (!SIZES.every((s) => fs.existsSync(`${base}-${s}.webp`))) {
      const orig = path.join(CACHE, name + path.extname(new URL(url).pathname));
      if (!fs.existsSync(orig)) {
        const r = await fetch(url); if (!r.ok) { console.log(`  ! photo ${r.status}: ${url}`); continue; }
        fs.writeFileSync(orig, Buffer.from(await r.arrayBuffer()));
      }
      const py = spawnSync('python3', ['-I', '-c', PY, orig, base, SIZES.join(',')], { encoding: 'utf8' });
      if (py.status) { console.log(`  ! could not convert ${url}: ${py.stderr.trim().split('\n').pop()}`); continue; }
    }
    done.set(url, `img/dishes/${name}`);
  }
  for (const d of out.dishes) {
    if (!d.img) continue;
    const local = done.get(d.img);
    if (local) { d.img = `${local}-${SIZES[0]}.webp`; d.img_l = `${local}-${SIZES[1]}.webp`; } else d.img = ''; // no copy, no photo (emoji fallback)
  }
  const keep = new Set([...done.values()].flatMap((b) => SIZES.map((s) => `${path.basename(b)}-${s}.webp`)));
  for (const f of fs.readdirSync(IMG_DIR)) if (!keep.has(f)) fs.unlinkSync(path.join(IMG_DIR, f));
  const kb = [...keep].reduce((s, f) => s + fs.statSync(path.join(IMG_DIR, f)).size, 0) / 1024;
  console.log(`photos: ${done.size} saved in img/dishes/ (${SIZES.join(' + ')}px WebP, ${Math.round(kb)} KB in all)`);
}

(async () => {
  const [rawFile, imgFile] = process.argv.slice(2);
  const { raw, imgs } = rawFile ? { raw: JSON.parse(fs.readFileSync(rawFile, 'utf8')), imgs: imgFile ? JSON.parse(fs.readFileSync(imgFile, 'utf8')) : {} } : await fromBrowser();
  if (!rawFile) { // keep what was read, so the build can be re-run without the browser
    const saved = path.join(os.tmpdir(), 'tropicana-raw.json'), savedImgs = path.join(os.tmpdir(), 'tropicana-imgs.json');
    fs.writeFileSync(saved, JSON.stringify(raw)); fs.writeFileSync(savedImgs, JSON.stringify(imgs));
    console.log(`read from their site; saved as ${saved} + ${savedImgs}`);
  }
  const out = build(raw, imgs);
  const ok = check(raw, out);
  await localPhotos(out);
  for (const d of out.dishes) { delete d._raw; delete d._seen; }
  if (!ok) { console.log('Not saved: fix the pairing above first.'); process.exit(1); }
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
  console.log(`menu.json: ${out.branches.length} branches, ${out.sections.length} sections, ${out.dishes.length} dishes (${out.dishes.filter((d) => d.img).length} with photos), combos in ${Object.keys(out.combos).length} sections`);
  for (const b of out.branches) console.log(`  ${b.en}: ${out.dishes.filter((d) => d.prices[b.key]).length} dishes`);
})();
