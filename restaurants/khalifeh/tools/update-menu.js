#!/usr/bin/env node
// Refreshes data/menu.json from Khalifeh's eMenus page (no browser needed).
//   node tools/update-menu.js            fetch from emenus.net
//   node tools/update-menu.js bundle.json   use a saved copy of the API answer
// English names live in data/menu-en.json (keyed by the Arabic name), so a refresh never loses them.
// Prints the Arabic names that still need an English name.
const fs = require('fs');
const path = require('path');
const URL = 'https://emenus.net/api/KHALIFEH.LB/menu-bundle?menu_data=1';
const OUT = path.join(__dirname, '..', 'data', 'menu.json');
const EN = path.join(__dirname, '..', 'data', 'menu-en.json');

// Which drawing each section gets, and which part of the day it belongs to (see TIMES in app.js).
const SECTIONS = [
  [/مناقيش/, 'manakish', 'morning'], [/معجنات/, 'fatayer', 'morning'], [/فطور|ترويقة/, 'breakfast', 'morning'], [/فلافل/, 'falafel', 'morning'],
  [/المشروبات الساخنة/, 'coffee', 'morning'], [/صحن يومي/, 'pot', 'lunch'], [/مقبلات باردة/, 'mezze', 'lunch'], [/سلطات/, 'salad', 'lunch'],
  [/مقبلات ساخنة/, 'hot', 'lunch'], [/اطباق رئيسية|الاطباق الرئيسية/, 'plate', 'lunch'], [/باستا/, 'pasta', 'lunch'], [/اسماك/, 'fish', 'lunch'],
  [/عصير/, 'juice', 'afternoon'], [/بيتزا/, 'pizza', 'afternoon'], [/مقرمش/, 'crispy', 'afternoon'], [/سندويشات/, 'sandwich', 'afternoon'],
  [/المرطبات/, 'soda', 'afternoon'], [/مشاوي/, 'grill', 'night'], [/شاورما/, 'shawarma', 'night'], [/لحوم/, 'raw', 'night'], [/اراكيل/, 'argileh', 'night'],
];
const INTERNAL = /موظفين|صالة/;
const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();

(async () => {
  const src = process.argv[2];
  const bundle = src ? JSON.parse(fs.readFileSync(src, 'utf8')) : await (await fetch(URL, { headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0' } })).json();
  const m = bundle.menu.data;
  const menus = { '1-1': 'takeaway', '2-0': 'dinein' };
  const out = { source: 'https://emenus.net/KHALIFEH.LB/main', updated: new Date().toISOString().slice(0, 10), currency: m.cur || 'USD', menus: { takeaway: [], dinein: [] } };
  for (const c of m.categories.sort((a, b) => a.SEQ - b.SEQ)) {
    const key = menus[c.MENUID]; if (!key) continue;
    const name = clean(c.DESCRIPT);
    const sec = SECTIONS.find(([re]) => re.test(name)) || [null, 'plate', 'lunch'];
    // Staff / dine-in-hall items that appear in their take-away list are left out (app.js also filters them).
    const items = m.products.filter((p) => p.CATUID === c.CATID && p.ENABLED && !/^test$/i.test(clean(p.DESCRIPT)) && +p.PRICE > 0 && !(key === 'takeaway' && INTERNAL.test(clean(p.DESCRIPT))))
      .sort((a, b) => a.SEQ - b.SEQ)
      .map((p) => ({ id: String(p.UID), ar: clean(p.DESCRIPT), price: Math.round(+p.PRICE * 100) / 100, ...(clean(p.PRODINFO) ? { info: clean(p.PRODINFO) } : {}) }));
    if (items.length) out.menus[key].push({ id: c.CATID, ar: name, icon: sec[1], time: sec[2], items });
  }
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
  const en = fs.existsSync(EN) ? JSON.parse(fs.readFileSync(EN, 'utf8')) : { dishes: {}, sections: {} };
  const all = Object.values(out.menus).flat();
  const missing = [...new Set(all.flatMap((c) => c.items.map((i) => i.ar)).filter((n) => !en.dishes[n]))];
  const missingSec = [...new Set(all.map((c) => c.ar).filter((n) => !en.sections[n]))];
  console.log(`menu.json: ${out.menus.takeaway.length} take-away sections, ${out.menus.dinein.length} dine-in sections, ${all.reduce((s, c) => s + c.items.length, 0)} items`);
  if (missing.length || missingSec.length) console.log(`Need English names in data/menu-en.json:\n${[...missingSec, ...missing].join('\n')}`);
})();
