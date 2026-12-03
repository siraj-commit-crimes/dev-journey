#!/usr/bin/env node
// Refreshes data/menu.json from Qaysar's Omega menu page (menu.omegasoftware.ca/smokerbae).
//   node tools/update-menu.js                      open their page in a browser (Playwright) and read the menu it loads
//   node tools/update-menu.js getRestaurantMenu.json   use a saved copy of that answer
// Names: data/menu-i18n.json (English + Arabic per item ID), so a refresh never loses them.
// Prints the item IDs that still need names there.
const fs = require('fs');
const path = require('path');
const PAGE = 'https://menu.omegasoftware.ca/smokerbae';
const OUT = path.join(__dirname, '..', 'data', 'menu.json');
const I18N = path.join(__dirname, '..', 'data', 'menu-i18n.json');
const TAKEAWAY = 15; // their "TAKEAWAY" menu; 14 is the table menu
const SKIP_SECTIONS = /narguileh|arguil/i;
const ORDER = ['OFFERS', 'SHAWARMA', 'BROASTED', 'Grilled Platers', 'Grilled Sandwiches', 'Burgers', 'Sandwiches', 'Cold Appetizer', 'Hot Appetizer', 'Salad', 'MAIN COURSE', 'M-DESSERT', 'Cold Drinks', 'Hot Drinks', 'SOFT DRINKS', 'EXTRAS'];

async function fromBrowser() {
  const { chromium } = require('playwright');
  const b = await chromium.launch(); const p = await b.newPage();
  let data = null;
  p.on('response', async (r) => { if (/getRestaurantMenu/.test(r.url())) { try { data = JSON.parse(await r.text()); } catch { /* ignore */ } } });
  await p.goto(PAGE, { waitUntil: 'networkidle', timeout: 60000 });
  for (let k = 0; k < 20 && !data; k++) await p.waitForTimeout(500);
  await b.close();
  if (!data) throw new Error('The menu did not load from ' + PAGE);
  return data;
}

(async () => {
  const src = process.argv[2];
  const m = src ? JSON.parse(fs.readFileSync(src, 'utf8')) : await fromBrowser();
  const names = JSON.parse(fs.readFileSync(I18N, 'utf8'));
  const seen = new Set(), missing = [];
  const sections = [];
  for (const s of m.menu) {
    if (SKIP_SECTIONS.test(s.DESCRIPTION)) continue;
    const items = [];
    for (const g of s.groups) for (const i of g.items) {
      if (i.MENUID !== TAKEAWAY || seen.has(i.ID) || i.PRICE == null || /^test$/i.test(String(i.ITEMNAME).trim())) continue;
      seen.add(i.ID);
      const id = String(i.ID), n = names.items[id];
      if (!n) missing.push(`${id}  ${String(i.ITEMNAME).trim()}`);
      items.push({ id, price: Math.round(i.PRICE * 100) / 100, img: i.PIC || null, raw: String(i.ITEMNAME).replace(/\s+/g, ' ').trim(), desc: String(i.ITEMDESCRIPTION || '').replace(/\s+/g, ' ').trim() || undefined });
    }
    if (items.length) sections.push({ key: s.DESCRIPTION, items });
  }
  sections.sort((a, b) => (ORDER.indexOf(a.key) + 1 || 99) - (ORDER.indexOf(b.key) + 1 || 99));
  const out = { source: PAGE, updated: new Date().toISOString().slice(0, 10), currency: 'USD', sections };
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
  console.log(`menu.json: ${sections.length} sections, ${seen.size} items`);
  if (missing.length) console.log('Add English/Arabic names to data/menu-i18n.json for:\n' + missing.join('\n'));
})();
