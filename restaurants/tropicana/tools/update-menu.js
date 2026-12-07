#!/usr/bin/env node
// Refreshes data/menu.json from tropicanasnack.com: every branch's menu, Arabic + English, prices per branch, photos.
//   node tools/update-menu.js                    open their menu in a browser (Playwright), one branch at a time
//   node tools/update-menu.js raw.json imgs.json build from saved copies (raw = { branches: [{ id, name, ar: [...], en: [...] }] })
// Their "Combo" lines (add fries + salad [+ Pepsi]) are kept per section as combo options, not as dishes.
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, '..', 'data', 'menu.json');
const SITE = 'https://tropicanasnack.com';
// Branch details that their menu page does not give in English, and the WhatsApp numbers from their posters.
const BRANCHES = [
  { key: 'chiyah', ar: 'الشياح', en: 'Chiyah', addr_ar: 'شارع المصبغة، الشياح', addr_en: 'Al Masbagha Street, Chiyah', wa: '96181555783', match: 'الشياح' },
  { key: 'hayelsellom', ar: 'حي السلم', en: 'Hay el Sellom', addr_ar: 'بالقرب من موقف رقم ٤، بيروت', addr_en: 'Near Stop No. 4, Beirut', wa: '96181555783', match: 'حي السلم' },
  { key: 'dora', ar: 'الدورة', en: 'Dora', addr_ar: 'تحت جسر الدورة، بيروت', addr_en: 'Under the Dora bridge, Beirut', wa: '96181555783', match: 'دورة' },
  { key: 'saida', ar: 'صيدا', en: 'Saida', addr_ar: 'مدينة صيدا', addr_en: 'Saida city', wa: '96181555783', match: 'صيدا' },
  { key: 'tyre', ar: 'صور', en: 'Tyre', addr_ar: 'سنتر الساحلي، صور', addr_en: 'Sahili Center, Tyre', wa: '9613928823', match: 'صور' },
  { key: 'batroun', ar: 'البترون', en: 'Batroun', addr_ar: 'الشارع البحري، البترون', addr_en: 'Sea road, Batroun', wa: '96181555783', match: 'بترون' },
];
const SECTION_IDS = { Appetizers: 'apps', Salads: 'salads', Sandwiches: 'sandwiches', 'Frenji Sandwiches': 'frenji', 'In Arabic Bread': 'arabic', Arayes: 'arayes', Burgers: 'burgers', 'Broasted & Crispy': 'broasted', 'Gas-Grilled Chicken': 'grilled', Beverages: 'drinks', Desserts: 'desserts' };
const slug = (s) => String(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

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
        const m = /url=(https?%3A%2F%2F[^&\s]+)/.exec(s);
        let sec = null; for (const h of heads) if (h.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING) sec = h.innerText.trim();
        return { sec, name: rest[0], desc: rest.slice(1).join(' '), price: Number(price.replace(/[^\d]/g, '')), img: m && !/logo/.test(m[1]) ? decodeURIComponent(m[1]) : '' };
      });
    });
  };
  await p.goto(`${SITE}/ar/menu`, { waitUntil: 'networkidle' });
  const names = await p.evaluate(() => [...document.querySelectorAll('main *')].map((e) => e.childElementCount === 0 ? e.innerText.trim() : '').filter((t) => /^تروبيكانا /.test(t)));
  const raw = { branches: [] }, imgs = {};
  for (const name of [...new Set(names)]) {
    await p.goto(`${SITE}/ar/menu`, { waitUntil: 'networkidle' });
    await p.getByText(name, { exact: true }).first().click(); await p.waitForURL(/branch=/);
    const id = new URL(p.url()).searchParams.get('branch');
    const ar = await read('ar', id), en = await read('en', id);
    ar.forEach((x) => { if (x.img) imgs[x.name] = x.img; });
    raw.branches.push({ id, name, ar, en });
  }
  await b.close();
  return { raw, imgs };
}

function build(raw, imgs) {
  const out = { source: `${SITE}/ar/menu`, updated: new Date().toISOString().slice(0, 10), currency: 'LBP', branches: [], sections: [], dishes: [], combos: {} };
  const dishes = new Map(), secs = new Map();
  for (const b of raw.branches) {
    const meta = BRANCHES.find((x) => b.name.includes(x.match));
    if (!meta) { console.log('New branch, add it to BRANCHES:', b.name); continue; }
    const { match, ...info } = meta;
    out.branches.push({ ...info, siteId: b.id });
    b.ar.forEach((a, k) => {
      const e = b.en[k] || {};
      const secId = SECTION_IDS[e.sec] || slug(e.sec || a.sec);
      if (!secs.has(secId)) secs.set(secId, { id: secId, ar: a.sec, en: e.sec || a.sec });
      if (/كومبو/.test(a.name)) {
        const list = (out.combos[secId] ||= []);
        const cid = `${secId}-${/بدون|without/i.test(a.name + e.name) ? 'nopepsi' : 'pepsi'}`;
        let c = list.find((x) => x.id === cid);
        if (!c) list.push((c = { id: cid, ar: a.name, en: e.name || a.name, d_ar: a.desc, d_en: e.desc || '', prices: {} }));
        c.prices[meta.key] = a.price;
        return;
      }
      const id = `${secId}-${slug(e.name || a.name) || dishes.size}`;
      let d = dishes.get(id);
      if (!d) dishes.set(id, (d = { id, sec: secId, ar: a.name, en: e.name || '', d_ar: a.desc, d_en: e.desc || '', img: a.img || imgs[a.name] || '', prices: {} }));
      if (!d.img && (a.img || imgs[a.name])) d.img = a.img || imgs[a.name];
      d.prices[meta.key] = a.price;
    });
  }
  out.branches.sort((a, b) => BRANCHES.findIndex((x) => x.key === a.key) - BRANCHES.findIndex((x) => x.key === b.key));
  out.sections = [...secs.values()].sort((a, b) => Object.values(SECTION_IDS).indexOf(a.id) - Object.values(SECTION_IDS).indexOf(b.id));
  out.dishes = [...dishes.values()].sort((a, b) => out.sections.findIndex((s) => s.id === a.sec) - out.sections.findIndex((s) => s.id === b.sec));
  return out;
}

(async () => {
  const [rawFile, imgFile] = process.argv.slice(2);
  const { raw, imgs } = rawFile ? { raw: JSON.parse(fs.readFileSync(rawFile, 'utf8')), imgs: imgFile ? JSON.parse(fs.readFileSync(imgFile, 'utf8')) : {} } : await fromBrowser();
  const out = build(raw, imgs);
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
  console.log(`menu.json: ${out.branches.length} branches, ${out.sections.length} sections, ${out.dishes.length} dishes (${out.dishes.filter((d) => d.img).length} with photos), combos in ${Object.keys(out.combos).length} sections`);
  for (const b of out.branches) console.log(`  ${b.en}: ${out.dishes.filter((d) => d.prices[b.key]).length} dishes`);
})();
