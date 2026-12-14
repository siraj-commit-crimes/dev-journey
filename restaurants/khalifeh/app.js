/* Khalifeh: the site follows the time of day (Beirut time). No photos: each section has a drawn icon.
 * Menu: data/menu.json (refresh: node tools/update-menu.js). English names: data/menu-en.json.
 */
(() => {
  "use strict";

  // ---------- Config (confirm with Khalifeh before going live) ----------
  // Their eMenus page lists no WhatsApp number. Until they give one, orders open WhatsApp
  // with the message ready and the customer picks the contact.
  const WHATSAPP = "";
  const TZ = "Asia/Beirut";
  // Parts of the day. Each menu section has a "time" in data/menu.json.
  const TIMES = [
    { id: "morning", from: 5, icon: "manakish" },
    { id: "lunch", from: 11, icon: "pot" },
    { id: "afternoon", from: 16, icon: "juice" },
    { id: "night", from: 19, icon: "grill" },
  ];
  const MAXQ = 50; // most of one dish per order (menu + and cart + alike)
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ICONS = window.KH_ICONS;

  // Arabic counting: صنف واحد / صنفين / 3 أصناف / 11 صنف
  const arCount = (n, one, two, few, many) => (n === 1 ? one : n === 2 ? two : n >= 3 && n <= 10 ? `${n} ${few}` : `${n} ${many}`);
  const T = {
    en: {
      morning: "Morning", lunch: "Lunch", afternoon: "Afternoon", night: "Night",
      hello: { morning: "صباح الخير", lunch: "صحتين", afternoon: "عصير بارد؟", night: "مسا الخير" },
      sub: { morning: "Good morning. The saj is hot.", lunch: "Lunch is ready. The dish of the day is out.", afternoon: "Fresh juice, squeezed when you order.", night: "Good evening. The charcoal is lit." },
      now: { morning: "Now serving · Manakish & breakfast", lunch: "Now serving · Dish of the day, mezze & mains", afternoon: "Now serving · Juices, pizza & sandwiches", night: "Now serving · Grills, shawarma & argileh" },
      preview: { morning: "In the morning · Manakish & breakfast", lunch: "At lunch · Dish of the day, mezze & mains", afternoon: "In the afternoon · Juices, pizza & sandwiches", night: "At night · Grills, shawarma & argileh" },
      ctaNow: "What's good now", fullMenu: "Full menu", rightNow: "Right now", rightThen: (t) => `Picks for the ${t.toLowerCase()}`, changes: "Changes through the day",
      menuTitle: "The menu", takeaway: "Take away", dinein: "Dine in", searchPh: "Search…", searchLabel: "Search the menu", noMatch: "Nothing found. Try “taouk” or “juice”.",
      dineNote: "Dine-in prices, for when you eat at Khalifeh. Orders on WhatsApp use take-away prices.",
      storyEn: "A Lebanese restaurant known for tasty, wholesome food, made the traditional way with the highest standards of quality and cleanliness.",
      foot: "Khalifeh Restaurant · Prices in USD", yourOrder: "Your order", emptyCart: "Nothing here yet. Tap + on anything you like.",
      delivery: "Delivery", pickup: "Pick up", name: "Your name", address: "Address", addressPh: "Area, street, building, floor", note: "Note", notePh: "No pickles, extra garlic…",
      total: "Total", sendWa: "Send order on WhatsApp", added: (n) => `${n} added`, needName: "Add your name", needAddr: "Add your address for delivery", maxQ: `${MAXQ} is the most per dish`,
      items: (n) => `${n} item${n === 1 ? "" : "s"}`, allSections: "All sections", dishes: (n) => `${n} dish${n === 1 ? "" : "es"}`, from: (p) => `from ${p}`,
      langLabel: "Switch to Arabic", bag: "Your order", close: "Close", prev: "Previous", next: "Next", less: "One less", more: "One more",
      openSec: (s) => `Open in the menu: ${s}`,
      loadFail: "The menu didn't load. Check your connection and try again.", retry: "Try again",
      wa: { hi: "Hello Khalifeh! New order:", type: "Order type", del: "Delivery", pick: "Pick up", name: "Name", addr: "Address", note: "Note", total: "Total" },
    },
    ar: {
      morning: "الصبح", lunch: "الغدا", afternoon: "العصر", night: "السهرة",
      hello: { morning: "صباح الخير", lunch: "صحتين", afternoon: "عصير بارد؟", night: "مسا الخير" },
      sub: { morning: "الصاج سخن.", lunch: "الغدا جاهز. صحن اليوم طلع.", afternoon: "عصير طازة، منعصرو وقت ما تطلب.", night: "الفحم ولعان." },
      now: { morning: "هلّق · مناقيش وترويقة", lunch: "هلّق · صحن اليوم، مقبلات وأطباق", afternoon: "هلّق · عصير، بيتزا وسندويشات", night: "هلّق · مشاوي، شاورما وأراكيل" },
      preview: { morning: "وقت الصبح · مناقيش وترويقة", lunch: "وقت الغدا · صحن اليوم، مقبلات وأطباق", afternoon: "وقت العصر · عصير، بيتزا وسندويشات", night: "وقت السهرة · مشاوي، شاورما وأراكيل" },
      ctaNow: "شو طيب هلّق", fullMenu: "كل المنيو", rightNow: "هلّق", rightThen: (t) => `اختيارات ${t}`, changes: "بتتغيّر مع الوقت",
      menuTitle: "المنيو", takeaway: "تيك أواي", dinein: "بالصالة", searchPh: "ابحث…", searchLabel: "ابحث بالمنيو", noMatch: "ما لقينا شي. جرّب «طاووق» أو «عصير».",
      dineNote: "أسعار الصالة، لمّا تاكل عند خليفة. الطلب عالواتساب بأسعار التيك أواي.",
      storyEn: "",
      foot: "مطعم خليفة · الأسعار بالدولار", yourOrder: "طلبك", emptyCart: "بعد ما في شي. اضغط + على يلّي بيعجبك.",
      delivery: "توصيل", pickup: "استلام", name: "اسمك", address: "العنوان", addressPh: "المنطقة، الشارع، البناية، الطابق", note: "ملاحظة", notePh: "بلا كبيس، ثوم زيادة…",
      total: "المجموع", sendWa: "ابعت الطلب عالواتساب", added: (n) => `انزاد ${n}`, needName: "زيد اسمك", needAddr: "زيد عنوانك للتوصيل", maxQ: `${MAXQ} أكتر شي من كل صنف`,
      items: (n) => arCount(n, "صنف واحد", "صنفين", "أصناف", "صنف"), allSections: "كل الأقسام", dishes: (n) => arCount(n, "صنف واحد", "صنفين", "أصناف", "صنف"), from: (p) => `من ${LTR(p)}`,
      langLabel: "التبديل إلى الإنجليزية", bag: "طلبك", close: "سكّر", prev: "السابق", next: "التالي", less: "واحد أقل", more: "واحد زيادة",
      openSec: (s) => `افتح بالمنيو: ${s}`,
      loadFail: "ما قدرنا نحمّل المنيو. تأكّد من الإنترنت وجرّب مرّة تانية.", retry: "جرّب مرّة تانية",
      wa: { hi: "مرحبا خليفة! طلب جديد:", type: "نوع الطلب", del: "توصيل", pick: "استلام", name: "الاسم", addr: "العنوان", note: "ملاحظة", total: "المجموع" },
    },
  };

  // ---------- State ----------
  const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };
  const autoLang = (navigator.language || "").toLowerCase().startsWith("ar") ? "ar" : "en";
  // A reload while the order sheet was open: drop the sheet from this history entry.
  if (history.state && history.state.sheet) history.replaceState(history.state.sec ? { sec: history.state.sec } : null, "");
  const S = { lang: load("kh.lang", autoLang), list: load("kh.list", "takeaway"), cart: load("kh.cart", []), choice: {}, sec: (history.state && history.state.sec) || null, mode: load("kh.mode", "delivery"), time: null, picked: null, q: "", data: null, failed: false, en: { dishes: {}, sections: {} }, byId: new Map() };
  if (S.lang !== "ar" && S.lang !== "en") S.lang = autoLang;
  if (!Array.isArray(S.cart)) S.cart = [];

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const t = (k, ...a) => { const v = T[S.lang][k]; return typeof v === "function" ? v(...a) : v ?? k; };
  const money = (n) => "$" + (Math.round(n * 100) / 100).toFixed(2);
  const ISO = (s) => `\u2068${s}\u2069`; // bidi isolate, so Arabic and English never reorder each other
  const LTR = (s) => `\u2066${s}\u2069`; // a price inside Arabic text stays "$2.01" (not "2.01$")
  const nameEn = (i) => S.en.dishes[i.ar] || "";
  const name = (i) => (S.lang === "en" && nameEn(i)) || i.ar;
  const secName = (c) => (S.lang === "en" && S.en.sections[c.ar]) || c.ar;
  const secAlt = (c) => (S.lang === "en" ? c.ar : S.en.sections[c.ar] || "");
  const altAttrs = () => (S.lang === "en" ? 'lang="ar" dir="rtl"' : 'lang="en" dir="ltr"');
  const icon = (k) => `<span class="ic">${ICONS[k] || ICONS.plate}</span>`;
  const dia = (p) => { const m = money(p); return `<span class="dia ${m.length > 6 ? "long" : ""}"><b>${m}</b></span>`; };
  function toast(m) {
    const el = $("#toast"), host = $("dialog[open]") || document.body;
    if (el.parentElement !== host) host.appendChild(el); // an open <dialog> sits on top of everything else
    el.textContent = m; el.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("show"), 2000);
  }
  const vibrate = (ms) => { try { navigator.vibrate?.(ms); } catch { /* not supported */ } };

  // Instant scroll that ignores html { scroll-behavior: smooth } (a smooth jump gets cut short).
  const root = document.documentElement;
  function jump(top) {
    root.style.scrollBehavior = "auto"; void root.offsetHeight;
    top = Math.max(0, Math.round(top));
    try { scrollTo({ top, left: 0, behavior: "instant" }); } catch { scrollTo(0, top); }
    root.style.scrollBehavior = "";
  }

  // ---------- Time of day ----------
  function beirutHour() {
    const p = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
    return (+p.find((x) => x.type === "hour").value % 24) + +p.find((x) => x.type === "minute").value / 60;
  }
  const timeAt = (h) => [...TIMES].reverse().find((x) => h >= x.from) || TIMES[TIMES.length - 1];
  // Where the sun/moon sits on the arc (its centre, on the dashed curve): early morning left, late night right.
  // Kept far enough from the edges that the sun itself is never cut off.
  function orbPos(h) {
    const arc = $(".arc"), w = arc.offsetWidth || 360, arcH = arc.offsetHeight || 210, r = ($("#orb").offsetWidth || 132) / 2 + 24; // the sun and most of its glow
    let p = Math.max(0.2, Math.min(0.8, ((h < 5 ? h + 24 : h) - 5) / 21));
    if (w > 2 * r) p = Math.max(r / w, Math.min(1 - r / w, p));
    // The SVG path runs from x=-10 to x=410 on a 400-wide box: t along the curve for this x.
    const tt = (p * 400 + 10) / 420;
    const y = ((1 - tt) ** 2 * 196 + 2 * tt * (1 - tt) * -70 + tt ** 2 * 196) * (arcH / 200);
    return { x: p * 100, y };
  }
  const MID = { morning: 8, lunch: 13, afternoon: 17.3, night: 21.5 };
  const curTime = () => S.picked || S.time;

  function renderSky() {
    const cur = curTime();
    const hero = $("#hero");
    hero.dataset.time = cur.id;
    const { x, y } = orbPos(S.picked ? MID[cur.id] : beirutHour());
    const orb = $("#orb"); orb.style.setProperty("--x", x + "%"); orb.style.setProperty("--y", y + "px");
    const ic = $("#orbIcon"); if (ic.dataset.k !== cur.icon) { ic.dataset.k = cur.icon; ic.innerHTML = ICONS[cur.icon]; ic.style.animation = "none"; void ic.offsetWidth; ic.style.animation = ""; }
    $("#times").innerHTML = TIMES.map((x) => `<button type="button" role="tab" data-time="${x.id}" aria-selected="${x.id === cur.id}">${esc(t(x.id))}</button>`).join("");
    const h1 = $("#hello"); h1.textContent = T[S.lang].hello[cur.id]; h1.lang = "ar"; h1.dir = "rtl";
    $("#helloSub").textContent = T[S.lang].sub[cur.id];
    $("#nowPill").innerHTML = `<span>${esc(S.picked && S.picked.id !== S.time.id ? T[S.lang].preview[cur.id] : T[S.lang].now[cur.id])}</span>`;
    $("#ctaNow").textContent = t("ctaNow");
    for (const el of [h1, $("#helloSub"), $("#nowPill")]) { el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; }
    renderNow();
  }
  $("#times").addEventListener("click", (e) => {
    const b = e.target.closest("[data-time]"); if (!b) return;
    const x = TIMES.find((y) => y.id === b.dataset.time);
    S.picked = x.id === S.time.id ? null : x; vibrate(8); renderSky();
    if (!S.sec && !S.q.trim()) renderMenu(); // the section tiles follow the time too
  });
  addEventListener("resize", () => { if (S.time) { const cur = curTime(), { x, y } = orbPos(S.picked ? MID[cur.id] : beirutHour()); $("#orb").style.setProperty("--x", x + "%"); $("#orb").style.setProperty("--y", y + "px"); } fitSection(); });

  // ---------- Data ----------
  // Display clean-up of their source names (typos, a broken bracket, stray dots).
  const AR_FIX = [[/^\(\s*غ\s*(\d+)\s*\)\s*(.+)$/, "$2 ($1 غ)"], [/بازنجان/g, "باذنجان"], [/سبانج/g, "سبانخ"], [/[\s.]+$/, ""]];
  const cleanAr = (s) => AR_FIX.reduce((x, [re, to]) => x.replace(re, to), String(s || "")).replace(/\s+/g, " ").trim();
  // Items that are internal to the restaurant and leaked into the take-away list (staff water, dine-in hall tea).
  const INTERNAL = /موظفين|صالة/;
  function prepare(data, en) {
    const dishes = {};
    for (const [k, v] of Object.entries(en.dishes || {})) { dishes[k] = v; const c = cleanAr(k); if (!dishes[c]) dishes[c] = v; }
    S.en = { dishes, sections: en.sections || {} };
    for (const cats of Object.values(data.menus)) for (const c of cats) {
      const seen = new Set();
      c.items = c.items.filter((i) => i && i.id && i.ar && +i.price > 0).map((i) => ({ ...i, ar: cleanAr(i.ar) }))
        .filter((i) => { const k = i.ar + "|" + i.price; if (seen.has(k)) return false; seen.add(k); return true; }); // exact duplicates
    }
    const ta = data.menus.takeaway || [], di = data.menus.dinein || [];
    // Dine-in prices by English name, to spot a take-away price that is clearly broken (e.g. $0.13 vs $17.32).
    const dinePrice = new Map();
    for (const c of di) for (const i of c.items) { const n = dishes[i.ar]; if (n) dinePrice.set(n, Math.max(dinePrice.get(n) || 0, i.price)); }
    for (const c of ta) c.items = c.items.filter((i) => !INTERNAL.test(i.ar) && !(dinePrice.get(dishes[i.ar]) > i.price * 5));
    // Dine-in manakish extras are filed under pastries: show them with the manakish.
    const mnk = di.find((c) => c.icon === "manakish");
    if (mnk) for (const c of di) if (c !== mnk) { const ex = c.items.filter((i) => /للمنقوشة/.test(i.ar)); if (ex.length) { c.items = c.items.filter((i) => !ex.includes(i)); mnk.items.push(...ex); } }
    for (const k of Object.keys(data.menus)) data.menus[k] = data.menus[k].filter((c) => c.items.length);
    return data;
  }
  async function boot() {
    S.failed = false;
    const [res, en] = await Promise.all([fetch("data/menu.json"), fetch("data/menu-en.json").then((r) => (r.ok ? r.json() : null)).catch(() => null)]);
    if (!res.ok) throw new Error("menu.json " + res.status);
    const data = prepare(await res.json(), en || {});
    S.data = data; rowCache.clear(); hayCache.clear(); S.byId.clear();
    for (const [list, cats] of Object.entries(data.menus)) for (const c of cats) for (const i of c.items) S.byId.set(i.id, { ...i, list, cat: c });
    S.cart = S.cart.filter((l) => l && S.byId.has(l.id) && S.byId.get(l.id).list === "takeaway" && l.qty > 0).map((l) => ({ id: l.id, qty: Math.min(MAXQ, Math.floor(l.qty) || 1) }));
    applyLang();
    if (S.sec) requestAnimationFrame(showSection);
  }
  function loadFailed(e) {
    console.error(e); S.failed = true;
    renderFail();
  }
  function renderFail() {
    if (!S.failed) return;
    $("#menuHome").hidden = true; $("#navRow").hidden = true; $("#empty").hidden = true;
    $("#menuBody").innerHTML = `<div class="load-err" role="alert"><p>${esc(t("loadFail"))}</p><button type="button" class="retry" data-retry>${esc(t("retry"))}</button></div>`;
    $("#nowTrack").innerHTML = `<p class="load-err small">${esc(t("loadFail"))}</p>`;
  }
  document.addEventListener("click", (e) => { if (e.target.closest("[data-retry]")) { $("#menuBody").innerHTML = ""; boot().catch(loadFailed); } });

  function applyLang() {
    const html = document.documentElement;
    html.lang = S.lang; html.dir = S.lang === "ar" ? "rtl" : "ltr";
    const lb = $("#langBtn");
    lb.textContent = S.lang === "ar" ? "EN" : "عربي"; lb.lang = S.lang === "ar" ? "en" : "ar"; lb.setAttribute("aria-label", t("langLabel"));
    $$("[data-i18n]").forEach((el) => { const v = t(el.dataset.i18n); if (typeof v === "string") el.textContent = v; });
    $$("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    $$("[data-i18n-aria]").forEach((el) => { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
    $(".story-en").hidden = S.lang === "ar";
    renderSky(); renderMenu(); renderCart(); renderFail(); rails.forEach((f) => f());
  }
  $("#langBtn").addEventListener("click", () => { S.lang = S.lang === "ar" ? "en" : "ar"; save("kh.lang", S.lang); applyLang(); if (S.sec) showSection(); });

  // ---------- Right now: a few dishes from the sections served at this time ----------
  function renderNow() {
    if (!S.data) return;
    const cur = curTime();
    $("#nowTitle").textContent = S.picked && S.picked.id !== S.time.id ? t("rightThen", t(cur.id)) : t("rightNow");
    $("#nowSub").textContent = t("changes");
    const cats = S.data.menus.takeaway.filter((c) => c.time === cur.id);
    const picks = [];
    for (let k = 0; picks.length < 10 && k < 4; k++) for (const c of cats) { const r = rowsOf(c)[k]; if (r && picks.length < 10) picks.push({ r, c }); }
    $("#nowTrack").innerHTML = picks.map(({ r, c }, k) => {
      const ch = r.choices.find((x) => x.id === r.pick), i = S.byId.get(r.pick), alt = rowAlt(r);
      const size = r.choices.length > 1 ? `<span class="nc-size">${esc(G.choiceLabel(ch.choice, S.lang))}</span>` : "";
      return `<article class="nc" style="animation-delay:${k * 50}ms">
        <div class="tile">${icon(c.icon)}</div>
        <button type="button" class="nc-go" data-open="${esc(c.id)}" data-key="${esc(r.key)}" aria-label="${esc(t("openSec", rowName(r)))}"><b dir="auto">${esc(rowName(r))}</b></button>${alt ? `<small ${altAttrs()}>${esc(alt)}</small>` : ""}${size}
        <div class="nf">${dia(i.price)}<button type="button" class="add" data-add="${esc(i.id)}" aria-label="+ ${esc(rowName(r))}${size ? " · " + esc(G.choiceLabel(ch.choice, S.lang)) : ""}">+</button></div></article>`;
    }).join("");
    $("#nowTrack").scrollLeft = 0; railNow();
  }
  // Tapping a Right-now card opens its dish in the menu.
  $("#nowTrack").addEventListener("click", (e) => {
    const b = e.target.closest("[data-open]"); if (!b || !S.data) return;
    if (S.list !== "takeaway") { S.list = "takeaway"; save("kh.list", S.list); }
    openSection(b.dataset.open, true);
    const row = $$("#menuBody [data-row]").find((x) => x.dataset.row === b.dataset.key); if (!row) return;
    const r = row.getBoundingClientRect();
    if (r.bottom > innerHeight - 100) jump(r.top + scrollY - stickyBottom(true) - 16);
    row.classList.remove("flash"); void row.offsetWidth; row.classList.add("flash");
  });

  // ---------- Menu ----------
  // Big menu made small: a home grid of sections; one section at a time, split into small groups;
  // dishes that only differ by size / bread are one row with choices.
  const G = window.KH_GROUPS;
  const rowCache = new Map();
  const rowsOf = (c) => { const k = c.id; if (!rowCache.has(k)) rowCache.set(k, G.rows(c, S.en.dishes)); return rowCache.get(k); };
  const rowName = (r) => (S.lang === "en" && r.en) || r.base;
  const rowAlt = (r) => (S.lang === "en" ? r.base : r.en);
  const pickOf = (r) => S.choice[r.key] || r.pick;
  const countIn = (id) => S.cart.filter((l) => l.id === id).reduce((s, l) => s + l.qty, 0);
  const rowCount = (r) => r.choices.reduce((s, c) => s + countIn(c.id), 0);
  // Search: forgiving about spelling (hummus / humus / hommos, manoushe / manakish, taouk / tawook…) and Arabic letter forms.
  const ALIAS = [
    [/\b(hummus|humus|hommos|hommus|hummos|homos|houmous|houmus|hoummos)\b/g, "hummus"],
    [/\b(manakish|manakeesh|manaqish|manaeesh|manaeish|manaish|mana2ish|man'?oushe?h?|man'?ouche|mankoushe|man2oushe|manousheh)\b/g, "manoushe"],
    [/\b(tawook|tawouk|taouk|tawuk|tauk|tawok|taook|tawouq)\b/g, "taouk"], [/\b(shawarma|shawerma|shwarma|chawarma|shawurma|shawirma|shaworma)\b/g, "shawarma"], [/\b(f[ae]l[ae]f[ae]l)\b/g, "falafel"],
    [/\b(k[aeo]fta|kofte)\b/g, "kafta"], [/\b(za'?a?tar|zaatar|zahtar|zatar)\b/g, "zaatar"], [/\b(fat+oush|fatush)\b/g, "fattoush"], [/\b(tab+o?u?leh?|tab+ouli|tabouli)\b/g, "tabbouleh"],
    [/\b(k[iu]b+eh?|kebbeh|kubba)\b/g, "kibbeh"], [/\b(s[ou]j[ou]u?k|sucuk|soujok)\b/g, "sujuk"], [/\b(labn[eiy]h?)\b/g, "labneh"], [/\b(ara[iy]e?s)\b/g, "arayes"],
    [/\b(ma[kq]an[ei][kq])\b/g, "makanek"], [/\b(arg[ui]leh?|nargileh?|shisha|hookah)\b/g, "argileh"], [/\b(juices?|3asir|aseer)\b/g, "juice"],
    [/شاورمه|شورما/g, "شاورما"], [/طاوق|طووق/g, "طاووق"], [/منقوشه|مناقيش|منائيش|مناءيش/g, "منقوشه"],
  ];
  const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ًͯ-ٰٟـ]/g, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/[’`´]/g, "'").replace(/\s+/g, " ").trim();
  const canon = (s) => ALIAS.reduce((x, [re, to]) => x.replace(re, to), s).replace(/'/g, "");
  const hayCache = new Map();
  function matches(r, c, words) {
    let h = hayCache.get(r.key);
    if (!h) { const raw = norm(`${r.base} ${r.en} ${r.choices.map((x) => x.item.ar + " " + nameEn(x.item)).join(" ")} ${c.ar} ${S.en.sections[c.ar] || ""}`); h = raw + " | " + raw.replace(/'/g, "") + " | " + canon(raw); hayCache.set(r.key, h); }
    return words.every((w) => h.includes(w) || h.includes(canon(w)));
  }
  // Two choices with the same label (their list has the dish twice at different prices): add the price.
  function choiceLabels(r) {
    const labels = r.choices.map((c) => G.choiceLabel(c.choice, S.lang)), dup = (l) => labels.filter((x) => x === l).length > 1;
    return labels.map((l, k) => (dup(l) ? `${l} · ${LTR(money(r.choices[k].item.price))}` : l));
  }
  function rowHtml(r) {
    const id = pickOf(r), i = S.byId.get(id), n = rowCount(r), alt = rowAlt(r), labels = choiceLabels(r);
    const chips = r.choices.length > 1 ? `<div class="ch" role="radiogroup" aria-label="${esc(rowName(r))}">${r.choices.map((c, k) => `<button type="button" role="radio" data-pick="${esc(c.id)}" aria-checked="${c.id === id}" class="${countIn(c.id) ? "has" : ""}">${esc(labels[k])}</button>`).join("")}</div>` : "";
    return `<div class="it ${n ? "in" : ""}" data-row="${esc(r.key)}" data-ids="${esc(r.choices.map((c) => c.id).join(" "))}">
      <div class="nm"><b dir="auto">${esc(rowName(r))}</b>${alt ? `<small ${altAttrs()}>${esc(alt)}</small>` : ""}${i.info ? `<em dir="auto">${esc(i.info)}</em>` : ""}${chips}</div>
      ${dia(i.price)}<button type="button" class="add" data-add="${esc(id)}" aria-label="+ ${esc(rowName(r))}">+${n ? `<span class="n">${n}</span>` : ""}</button></div>`;
  }
  function sectionHtml(c, rows, withSubs) {
    const order = withSubs && G.subOrder(c.icon);
    const head = `<div class="sect-h">${icon(c.icon)}<div><h3>${esc(secName(c))}</h3>${secAlt(c) ? `<small ${altAttrs()}>${esc(secAlt(c))}</small>` : ""}</div><span class="n">${esc(t("dishes", rows.length))}</span></div>`;
    const subs = order ? order.map((s) => [s, rows.filter((r) => r.sub === s)]).filter(([, rs]) => rs.length) : [];
    if (subs.length < 2) return `<section class="sect" data-cat="${esc(c.id)}">${head}<div class="list">${rows.map(rowHtml).join("")}</div></section>`;
    return `<section class="sect" data-cat="${esc(c.id)}">${head}
      <div class="subjump">${subs.map(([s, rs]) => `<button type="button" data-sub="${s}">${esc(G.subLabel(s, S.lang))} <i>${rs.length}</i></button>`).join("")}</div>
      ${subs.map(([s, rs]) => `<div class="sub" id="sub-${s}"><h4>${esc(G.subLabel(s, S.lang))}</h4><div class="list">${rs.map(rowHtml).join("")}</div></div>`).join("")}</section>`;
  }
  // Sections for the time of day shown first.
  const ordered = (list) => { const cur = (curTime() || {}).id; return [...list].sort((a, b) => (b.time === cur) - (a.time === cur)); };
  function renderMenu() {
    $$(".menu-bar .seg button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.list === S.list)));
    if (!S.data) return;
    const list = S.data.menus[S.list], q = norm(S.q);
    $("#menu").classList.toggle("dine", S.list === "dinein");
    $("#dineNote").hidden = S.list !== "dinein";
    if (S.sec && !list.some((c) => c.id === S.sec)) S.sec = null;
    const sec = list.find((c) => c.id === S.sec);
    $("#navRow").hidden = !sec || !!q;
    $("#menuHome").hidden = !!sec || !!q;
    $("#menuBar").classList.toggle("in-sec", !!sec && !q);
    if (!sec || q) setTuck(false);
    let found = 1;
    if (q) {
      const words = q.split(" ").filter(Boolean);
      const hits = list.map((c) => [c, rowsOf(c).filter((r) => matches(r, c, words))]).filter(([, rs]) => rs.length);
      found = hits.length;
      $("#menuBody").innerHTML = hits.map(([c, rs]) => sectionHtml(c, rs, false)).join("");
    } else if (sec) {
      $("#cats").innerHTML = ordered(list).map((c) => `<button type="button" class="cat-chip ${c.id === sec.id ? "on" : ""}" data-go="${esc(c.id)}" ${c.id === sec.id ? 'aria-current="true"' : ""}>${icon(c.icon)}${esc(secName(c))}</button>`).join("");
      $("#menuBody").innerHTML = sectionHtml(sec, rowsOf(sec), true);
      centerChip(); railCats();
    } else {
      $("#menuBody").innerHTML = "";
      $("#menuHome").innerHTML = ordered(list).map((c, k) => { const rs = rowsOf(c); return `<button type="button" class="home-tile" data-go="${esc(c.id)}" style="animation-delay:${Math.min(k, 12) * 30}ms">
        <span class="tile">${icon(c.icon)}</span><b>${esc(secName(c))}</b>${secAlt(c) ? `<small ${altAttrs()}>${esc(secAlt(c))}</small>` : ""}
        <span class="meta"><span>${esc(t("dishes", rs.length))}</span> · <span class="nw">${esc(t("from", money(Math.min(...rs.map((r) => r.from)))))}</span></span></button>`; }).join("");
    }
    fitSection();
    $("#empty").hidden = found > 0;
  }
  // The section chips row: put the open section's chip in the middle (no scrollIntoView: it would move the page).
  function centerChip() {
    const row = $("#cats"), a = $(".cat-chip.on", row); if (!a || !row.clientWidth) return;
    const r = row.getBoundingClientRect(), c = a.getBoundingClientRect();
    row.scrollLeft += c.left + c.width / 2 - (r.left + r.width / 2);
  }

  // ---------- Sticky bars and landing on a section ----------
  const topH = () => $("#topbar").offsetHeight;
  const bar = $("#menuBar");
  // Bottom edge of the sticky area (top bar + menu bar), optionally with the menu bar tucked.
  const stickyBottom = (tucked) => topH() + bar.offsetHeight - (tucked ? tuckBy() : 0);
  const tuckBy = () => { const nav = $("#navRow"); return nav.hidden ? 0 : Math.max(0, nav.offsetTop - 6); };
  // A short section still lands at the top: give the menu body at least a screen of room.
  function fitSection() {
    const body = $("#menuBody");
    body.style.minHeight = S.data && S.sec && !S.q.trim() ? Math.max(0, innerHeight - stickyBottom(false)) + "px" : "";
    root.style.setProperty("--top-h", topH() + "px");
  }
  function showSection() {
    const el = $("#menuBody .sect"); if (!el) return;
    setTuck(false); fitSection(); centerChip();
    jump(el.getBoundingClientRect().top + scrollY - stickyBottom(false));
    lastY = scrollY;
  }
  const menuTop = () => $("#menu").getBoundingClientRect().top + scrollY - topH() + 4;
  function openSection(id, push) {
    S.sec = id; S.q = ""; $("#search").value = "";
    const st = { sec: id };
    if (push) history.pushState(st, ""); else history.replaceState(st, "");
    renderMenu(); showSection(); vibrate(8);
  }
  function goHome() {
    if (history.state && history.state.sec) history.back();
    else { S.sec = null; renderMenu(); jump(menuTop()); }
  }

  // On phones, scrolling down inside a section slides the list switch and search up under the top bar
  // (more room for dishes); scrolling up brings them back.
  let lastY = scrollY, tucked = false;
  function setTuck(on) {
    on = !!on && !bar.contains(document.activeElement);
    if (on === tucked) return; tucked = on;
    bar.style.setProperty("--tuck", tuckBy() + "px"); bar.classList.toggle("tuck", on);
    $$(".seg button, .search input", bar).forEach((el) => { if (on) el.setAttribute("tabindex", "-1"); else el.removeAttribute("tabindex"); });
  }
  bar.addEventListener("focusin", () => setTuck(false));
  function onScroll() {
    const y = scrollY, stuck = bar.getBoundingClientRect().top <= topH() + 1;
    $("#topbar").classList.toggle("solid", y > 40);
    bar.classList.toggle("stuck", stuck);
    const canTuck = stuck && bar.classList.contains("in-sec") && (innerWidth < 760 || innerHeight < 620);
    if (!canTuck) { setTuck(false); lastY = y; return; }
    if (Math.abs(y - lastY) < 10) return;
    setTuck(y > lastY); lastY = y;
  }
  addEventListener("scroll", () => requestAnimationFrame(onScroll), { passive: true });

  addEventListener("popstate", (e) => {
    if (skipPop) { skipPop = false; return; }
    const open = $("dialog[open]"); if (open) { closeDlg(open, true); return; }
    const st = e.state || {};
    if (!S.data) return;
    const was = S.sec; S.sec = st.sec || null;
    if (was === S.sec) return;
    renderMenu();
    if (S.sec) showSection(); else jump(menuTop());
  });
  $("#menuHome").addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (b) openSection(b.dataset.go, true); });
  $("#cats").addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (b) openSection(b.dataset.go, false); });
  $("#backBtn").addEventListener("click", goHome);
  $("#menuBody").addEventListener("click", (e) => {
    const s = e.target.closest("[data-sub]");
    if (s) {
      const el = document.getElementById("sub-" + s.dataset.sub); if (!el) return;
      const y = el.getBoundingClientRect().top + scrollY, down = y > scrollY + stickyBottom(false);
      const top = y - stickyBottom(down && (innerWidth < 760 || innerHeight < 620)) - 6;
      if (reduce) jump(top); else scrollTo({ top, behavior: "smooth" });
      return;
    }
    const p = e.target.closest("[data-pick]"); if (!p) return;
    const row = p.closest("[data-row]"); S.choice[row.dataset.row] = p.dataset.pick; vibrate(6);
    const i = S.byId.get(p.dataset.pick);
    $$("[data-pick]", row).forEach((b) => b.setAttribute("aria-checked", String(b === p)));
    const d = $(".dia", row); d.outerHTML = dia(i.price); $(".dia", row).classList.add("pop");
    $(".add", row).dataset.add = i.id;
  });
  $$(".menu-bar .seg button").forEach((b) => b.addEventListener("click", () => {
    if (S.list === b.dataset.list || !S.data) return;
    // Stay on the same kind of section when switching price list (their ids differ between the two lists).
    const was = S.sec && S.data.menus[S.list].find((c) => c.id === S.sec);
    S.list = b.dataset.list; save("kh.list", S.list);
    const twin = was && S.data.menus[S.list].find((c) => c.icon === was.icon);
    S.sec = twin ? twin.id : null; if (S.sec) history.replaceState({ sec: S.sec }, "");
    renderMenu(); vibrate(8);
    if (S.sec) showSection(); else if (scrollY > menuTop()) jump(menuTop());
  }));
  let qT;
  $("#search").addEventListener("input", (e) => { clearTimeout(qT); qT = setTimeout(() => { S.q = e.target.value; renderMenu(); if (Math.abs(scrollY - menuTop()) > 4) jump(menuTop()); }, 150); });

  // In-page links (#now, #menu, #top) scroll without adding a history entry, so Back keeps meaning "previous section".
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented) return;
    const el = a.getAttribute("href") === "#top" ? null : document.querySelector(a.getAttribute("href"));
    e.preventDefault();
    const top = el ? el.getBoundingClientRect().top + scrollY - (el.id === "menu" ? topH() - 4 : 70) : 0;
    if (reduce) jump(top); else scrollTo({ top, behavior: "smooth" });
  });

  // ---------- Sideways rows on desktop: arrows + fades ----------
  const rails = [];
  function rail(track, wrap) {
    const prev = $(".rail-btn.prev", wrap), next = $(".rail-btn.next", wrap);
    const upd = () => {
      const max = track.scrollWidth - track.clientWidth, x = Math.abs(track.scrollLeft);
      wrap.classList.toggle("can-s", x > 4); wrap.classList.toggle("can-e", x < max - 4);
      prev.setAttribute("aria-label", t("prev")); next.setAttribute("aria-label", t("next"));
    };
    const go = (d) => { const rtl = getComputedStyle(track).direction === "rtl"; track.scrollBy({ left: d * (rtl ? -1 : 1) * Math.max(200, track.clientWidth * 0.8), behavior: reduce ? "auto" : "smooth" }); };
    prev.addEventListener("click", () => go(-1)); next.addEventListener("click", () => go(1));
    track.addEventListener("scroll", () => requestAnimationFrame(upd), { passive: true });
    addEventListener("resize", upd); rails.push(upd); return upd;
  }
  const railNow = rail($("#nowTrack"), $("#nowRail"));
  const railCats = rail($("#cats"), $("#catsRail"));

  // ---------- Cart ----------
  // Orders always use take-away prices. Tapping a dine-in dish adds its take-away twin when one exists.
  function orderable(id) {
    const i = S.byId.get(id); if (!i) return null;
    if (i.list === "takeaway") return i;
    return [...S.byId.values()].find((x) => x.list === "takeaway" && x.ar === i.ar) || null;
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-add]");
    if (a) { e.stopPropagation(); add(a.dataset.add, a); return; }
  });
  function add(id, fromEl) {
    const i = orderable(id); if (!i) return;
    const l = S.cart.find((x) => x.id === i.id);
    if (l && l.qty >= MAXQ) { toast(t("maxQ")); return; }
    if (l) l.qty += 1; else S.cart.push({ id: i.id, qty: 1 });
    save("kh.cart", S.cart); vibrate(15); fly(fromEl); toast(t("added", ISO(name(i))));
    renderCart(); refresh(i.id); bump();
  }
  function refresh(id) {
    $$(`[data-ids~="${CSS.escape(id)}"]`).forEach((row) => {
      const r = [...rowCache.values()].flat().find((x) => x.key === row.dataset.row); if (!r) return;
      const n = rowCount(r); row.classList.toggle("in", n > 0);
      $(".add", row).innerHTML = "+" + (n ? `<span class="n">${n}</span>` : "");
      $$("[data-pick]", row).forEach((b) => b.classList.toggle("has", countIn(b.dataset.pick) > 0));
    });
  }
  function fly(el) {
    if (reduce || !el?.getBoundingClientRect) return;
    const r = el.getBoundingClientRect(), target = ($("#orderBar").hidden ? $("#bagBtn") : $("#obN")).getBoundingClientRect();
    const d = document.createElement("span"); d.className = "fly"; d.style.left = r.left + r.width / 2 - 9 + "px"; d.style.top = r.top + r.height / 2 - 9 + "px"; document.body.appendChild(d);
    d.animate([{ transform: "rotate(45deg) scale(1)" }, { transform: `translate(${target.left + target.width / 2 - r.left - r.width / 2}px, ${target.top + target.height / 2 - r.top - r.height / 2}px) rotate(225deg) scale(.6)`, opacity: 0.6 }], { duration: 650, easing: "cubic-bezier(.5,0,.2,1)" }).onfinish = () => d.remove();
  }
  function bump() { const b = $("#orderBar"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); }
  const total = () => S.cart.reduce((s, l) => s + S.byId.get(l.id).price * l.qty, 0);
  function renderCart() {
    if (!S.data) return;
    const n = S.cart.reduce((s, l) => s + l.qty, 0);
    $("#orderBar").hidden = !n; $("#obN").textContent = n; $("#obP").textContent = money(total());
    $("#bagN").hidden = !n; $("#bagN").textContent = n; $("#bagBtn").setAttribute("aria-label", t("bag") + (n ? ` · ${t("items", n)}` : ""));
    $("#cartLines").innerHTML = S.cart.map((l) => { const i = S.byId.get(l.id); return `<div class="cl">${icon(i.cat.icon)}
      <div class="nm"><b dir="auto">${esc(name(i))}</b><small>${money(i.price)}</small></div>
      <div class="qty"><button type="button" data-q="-1" data-id="${esc(l.id)}" aria-label="${esc(t("less"))}">−</button><output>${l.qty}</output><button type="button" data-q="1" data-id="${esc(l.id)}" aria-label="${esc(t("more"))}" ${l.qty >= MAXQ ? "disabled" : ""}>+</button></div></div>`; }).join("");
    $("#emptyCart").hidden = n > 0; $("#checkout").hidden = !n; $("#sendBtn").disabled = !n;
    $("#cartTotal").textContent = money(total());
    $$("#checkout .seg button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.mode === S.mode)));
    $("#addrField").hidden = S.mode !== "delivery";
  }
  $("#cartLines").addEventListener("click", (e) => {
    const b = e.target.closest("[data-q]"); if (!b) return;
    const l = S.cart.find((x) => x.id === b.dataset.id); if (!l) return;
    l.qty = Math.min(MAXQ, l.qty + +b.dataset.q); S.cart = S.cart.filter((x) => x.qty > 0); save("kh.cart", S.cart); renderCart(); refresh(b.dataset.id);
  });
  $$("#checkout .seg button").forEach((b) => b.addEventListener("click", () => { S.mode = b.dataset.mode; save("kh.mode", S.mode); renderCart(); }));
  function openCart() {
    if (!S.data || $("#cart").open) return;
    renderCart(); $("#cart").showModal();
    history.pushState({ ...(history.state || {}), sheet: "cart" }, "");
  }
  $("#orderBar").addEventListener("click", openCart);
  $("#bagBtn").addEventListener("click", openCart);

  let sentAt = 0;
  $("#sendBtn").addEventListener("click", () => {
    if (Date.now() - sentAt < 1500) return; // double tap: open WhatsApp once
    const nm = $("#cName").value.trim(), addr = $("#cAddr").value.trim(), note = $("#cNote").value.trim();
    if (!nm) { toast(t("needName")); $("#cName").focus(); return; }
    if (S.mode === "delivery" && !addr) { toast(t("needAddr")); $("#cAddr").focus(); return; }
    sentAt = Date.now();
    const w = T[S.lang].wa;
    // Each dish: the Arabic name (as on their menu) with quantity and price, then the English name on its own line.
    // Names are bidi-isolated so the price and brackets stay in place in Arabic and English chats alike.
    const lines = S.cart.flatMap((l) => { const i = S.byId.get(l.id), en = nameEn(i); return [`• ${l.qty}× ${ISO(i.ar)} — ${LTR(money(i.price * l.qty))}`, ...(en ? [`   ${ISO(en)}`] : [])]; });
    const info = [`${w.type}: ${S.mode === "delivery" ? w.del : w.pick}`, `${w.name}: ${ISO(nm)}`];
    if (S.mode === "delivery") info.push(`${w.addr}: ${ISO(addr)}`);
    if (note) info.push(`${w.note}: ${ISO(note)}`);
    const msg = [w.hi, "", ...lines, "", ...info, `${w.total}: ${LTR(money(total()))}`].join("\n");
    save("kh.customer", { nm, addr });
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  });
  const cust = load("kh.customer", {}) || {}; $("#cName").value = cust.nm || ""; $("#cAddr").value = cust.addr || "";

  // ---------- Dialogs (the phone's Back button closes them) ----------
  let skipPop = false;
  function closeDlg(d, fromPop) {
    if (!d.open || d.classList.contains("closing")) return;
    if (!fromPop && history.state && history.state.sheet === d.id) { skipPop = true; history.back(); }
    if (reduce) { d.close(); return; }
    d.classList.add("closing"); setTimeout(() => { d.classList.remove("closing"); d.close(); }, 240);
  }
  $$("dialog").forEach((d) => {
    d.addEventListener("cancel", (e) => { e.preventDefault(); closeDlg(d); });
    d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) closeDlg(d); });
    d.addEventListener("close", () => { const el = $("#toast"); if (el.parentElement !== document.body) document.body.appendChild(el); });
  });

  // Sky decorations (kept to the top of the sky, away from the text)
  $("#stars").innerHTML = Array.from({ length: 26 }, (_, k) => `<i style="left:${(k * 37 + 7) % 100}%;top:${(k * 23 + 5) % 60}%;animation-delay:${(k % 7) * 0.4}s"></i>`).join("");
  $("#diamonds").innerHTML = [[8, 22], [88, 16], [5, 38], [95, 34], [50, 7]].map(([x, y], k) => `<i style="left:${x}%;top:${y}%;animation-delay:${k * 1.3}s"></i>`).join("");

  // Labels and the sky render straight away, whether or not the menu loads.
  S.time = timeAt(beirutHour());
  applyLang();
  setInterval(() => { const n = timeAt(beirutHour()); if (n.id !== S.time.id) { S.time = n; if (!S.picked) { renderSky(); if (!S.sec && !S.q.trim()) renderMenu(); } } }, 60000);
  boot().catch(loadFailed);
})();
