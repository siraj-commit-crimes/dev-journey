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
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ICONS = window.KH_ICONS;

  const T = {
    en: {
      morning: "Morning", lunch: "Lunch", afternoon: "Afternoon", night: "Night",
      hello: { morning: "صباح الخير", lunch: "صحتين", afternoon: "عصير بارد؟", night: "مسا الخير" },
      sub: { morning: "Good morning. The saj is hot.", lunch: "Lunch is ready. The dish of the day is out.", afternoon: "Fresh juice, squeezed when you order.", night: "Good evening. The charcoal is lit." },
      now: { morning: "Now serving · Manakish & breakfast", lunch: "Now serving · Dish of the day, mezze & mains", afternoon: "Now serving · Juices, pizza & sandwiches", night: "Now serving · Grills, shawarma & argileh" },
      preview: { morning: "In the morning · Manakish & breakfast", lunch: "At lunch · Dish of the day, mezze & mains", afternoon: "In the afternoon · Juices, pizza & sandwiches", night: "At night · Grills, shawarma & argileh" },
      ctaNow: "What's good now", fullMenu: "Full menu", rightNow: "Right now", rightThen: (t) => `Picks for the ${t.toLowerCase()}`, changes: "Changes through the day",
      menuTitle: "The menu", takeaway: "Take away", dinein: "Dine in", searchPh: "Search…", noMatch: "Nothing found. Try “taouk” or “juice”.",
      dineNote: "Dine-in prices, for when you eat at Khalifeh. Orders on WhatsApp use take-away prices.",
      storyEn: "A Lebanese restaurant known for tasty, wholesome food, made the traditional way with the highest standards of quality and cleanliness.",
      foot: "Khalifeh Restaurant · Prices in USD", yourOrder: "Your order", emptyCart: "Nothing here yet. Tap + on anything you like.",
      delivery: "Delivery", pickup: "Pick up", name: "Your name", address: "Address", addressPh: "Area, street, building, floor", note: "Note", notePh: "No pickles, extra garlic…",
      total: "Total", sendWa: "Send order on WhatsApp", added: (n) => `${n} added`, needName: "Add your name", needAddr: "Add your address for delivery",
      items: (n) => `${n} item${n === 1 ? "" : "s"}`, allSections: "All sections", dishes: (n) => `${n} dish${n === 1 ? "" : "es"}`, from: (p) => `from ${p}`,
      wa: { hi: "Hello Khalifeh! New order:", type: "Order type", del: "Delivery", pick: "Pick up", name: "Name", addr: "Address", note: "Note", total: "Total" },
    },
    ar: {
      morning: "الصبح", lunch: "الغدا", afternoon: "العصر", night: "السهرة",
      hello: { morning: "صباح الخير", lunch: "صحتين", afternoon: "عصير بارد؟", night: "مسا الخير" },
      sub: { morning: "الصاج سخن.", lunch: "الغدا جاهز. صحن اليوم طلع.", afternoon: "عصير طازة، منعصرو وقت ما تطلب.", night: "الفحم ولعان." },
      now: { morning: "هلّق · مناقيش وترويقة", lunch: "هلّق · صحن اليوم، مقبلات وأطباق", afternoon: "هلّق · عصير، بيتزا وسندويشات", night: "هلّق · مشاوي، شاورما وأراكيل" },
      preview: { morning: "الصبح · مناقيش وترويقة", lunch: "عالغدا · صحن اليوم، مقبلات وأطباق", afternoon: "العصر · عصير، بيتزا وسندويشات", night: "بالسهرة · مشاوي، شاورما وأراكيل" },
      ctaNow: "شو طيب هلّق", fullMenu: "كل المنيو", rightNow: "هلّق", rightThen: (t) => `اختيارات ${t}`, changes: "بتتغيّر مع الوقت",
      menuTitle: "المنيو", takeaway: "تيك أواي", dinein: "بالصالة", searchPh: "ابحث…", noMatch: "ما لقينا شي. جرّب «طاووق» أو «عصير».",
      dineNote: "أسعار الصالة، لمّا تاكل عند خليفة. الطلب عالواتساب بأسعار التيك أواي.",
      storyEn: "",
      foot: "مطعم خليفة · الأسعار بالدولار", yourOrder: "طلبك", emptyCart: "بعد ما في شي. اضغط + على يلّي بيعجبك.",
      delivery: "توصيل", pickup: "استلام", name: "اسمك", address: "العنوان", addressPh: "المنطقة، الشارع، البناية، الطابق", note: "ملاحظة", notePh: "بلا كبيس، ثوم زيادة…",
      total: "المجموع", sendWa: "ابعت الطلب عالواتساب", added: (n) => `انزاد ${n}`, needName: "زيد اسمك", needAddr: "زيد عنوانك للتوصيل",
      items: (n) => `${n} صنف`, allSections: "كل الأقسام", dishes: (n) => `${n} صنف`, from: (p) => `من ${p}`,
      wa: { hi: "مرحبا خليفة! طلب جديد:", type: "نوع الطلب", del: "توصيل", pick: "استلام", name: "الاسم", addr: "العنوان", note: "ملاحظة", total: "المجموع" },
    },
  };

  // ---------- State ----------
  const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };
  const autoLang = (navigator.language || "").toLowerCase().startsWith("ar") ? "ar" : "en";
  const S = { lang: load("kh.lang", autoLang), list: load("kh.list", "takeaway"), cart: load("kh.cart", []), choice: {}, sec: (history.state && history.state.sec) || null, mode: load("kh.mode", "delivery"), time: null, picked: null, q: "", data: null, en: { dishes: {}, sections: {} }, byId: new Map() };

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const t = (k, ...a) => { const v = T[S.lang][k]; return typeof v === "function" ? v(...a) : v ?? k; };
  const money = (n) => "$" + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, "");
  const nameEn = (i) => S.en.dishes[i.ar] || "";
  const name = (i) => (S.lang === "en" && nameEn(i)) || i.ar;
  const nameAlt = (i) => (S.lang === "en" ? i.ar : nameEn(i));
  const secName = (c) => (S.lang === "en" && S.en.sections[c.ar]) || c.ar;
  const secAlt = (c) => (S.lang === "en" ? c.ar : S.en.sections[c.ar] || "");
  const icon = (k) => `<span class="ic">${ICONS[k] || ICONS.plate}</span>`;
  const dia = (p) => { const m = money(p); return `<span class="dia ${m.length > 5 ? "long" : ""}"><b>${m}</b></span>`; };
  function toast(m) { const el = $("#toast"); el.textContent = m; el.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("show"), 2000); }
  const vibrate = (ms) => { try { navigator.vibrate?.(ms); } catch { /* not supported */ } };

  // ---------- Time of day ----------
  function beirutHour() {
    const p = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
    return (+p.find((x) => x.type === "hour").value % 24) + +p.find((x) => x.type === "minute").value / 60;
  }
  const timeAt = (h) => [...TIMES].reverse().find((x) => h >= x.from) || TIMES[TIMES.length - 1];
  // Where the sun/moon sits on the arc (its centre, on the dashed curve): early morning left, late night right.
  function orbPos(h) {
    const p = Math.max(0.2, Math.min(0.8, ((h < 5 ? h + 24 : h) - 5) / 21));
    const arcH = $(".arc").offsetHeight || 210;
    const y = ((1 - p) ** 2 * 196 + 2 * p * (1 - p) * -70 + p ** 2 * 196) * (arcH / 200); // same curve as the SVG path
    return { x: p * 100, y };
  }
  const MID = { morning: 8, lunch: 13, afternoon: 17.3, night: 21.5 };

  function renderSky() {
    const cur = S.picked || S.time;
    const hero = $("#hero");
    hero.dataset.time = cur.id;
    const { x, y } = orbPos(S.picked ? MID[cur.id] : beirutHour());
    const orb = $("#orb"); orb.style.setProperty("--x", x + "%"); orb.style.setProperty("--y", y + "px");
    const ic = $("#orbIcon"); if (ic.dataset.k !== cur.icon) { ic.dataset.k = cur.icon; ic.innerHTML = ICONS[cur.icon]; ic.style.animation = "none"; void ic.offsetWidth; ic.style.animation = ""; }
    $("#times").innerHTML = TIMES.map((x) => `<button type="button" role="tab" data-time="${x.id}" aria-selected="${x.id === cur.id}">${esc(t(x.id))}</button>`).join("");
    const h1 = $("#hello"); h1.textContent = T[S.lang].hello[cur.id]; h1.lang = "ar"; h1.dir = "rtl";
    $("#helloSub").textContent = T[S.lang].sub[cur.id];
    $("#nowPill").textContent = S.picked && S.picked.id !== S.time.id ? T[S.lang].preview[cur.id] : T[S.lang].now[cur.id];
    $("#ctaNow").textContent = t("ctaNow");
    for (const el of [h1, $("#helloSub"), $("#nowPill")]) { el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; }
    renderNow();
  }
  $("#times").addEventListener("click", (e) => {
    const b = e.target.closest("[data-time]"); if (!b) return;
    const x = TIMES.find((y) => y.id === b.dataset.time);
    S.picked = x.id === S.time.id ? null : x; vibrate(8); renderSky();
  });

  // ---------- Data ----------
  async function boot() {
    const [data, en] = await Promise.all([fetch("data/menu.json").then((r) => r.json()), fetch("data/menu-en.json").then((r) => r.json()).catch(() => null)]);
    S.data = data; if (en) S.en = en;
    for (const [list, cats] of Object.entries(data.menus)) for (const c of cats) for (const i of c.items) S.byId.set(i.id, { ...i, list, cat: c });
    S.cart = S.cart.filter((l) => S.byId.has(l.id));
    S.time = timeAt(beirutHour());
    applyLang();
    setInterval(() => { const n = timeAt(beirutHour()); if (n.id !== S.time.id) { S.time = n; if (!S.picked) renderSky(); } }, 60000);
  }

  function applyLang() {
    const html = document.documentElement;
    html.lang = S.lang; html.dir = S.lang === "ar" ? "rtl" : "ltr";
    $("#langBtn").textContent = S.lang === "ar" ? "EN" : "ع";
    $$("[data-i18n]").forEach((el) => { const v = t(el.dataset.i18n); if (typeof v === "string") el.textContent = v; });
    $$("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    $(".story-en").hidden = S.lang === "ar";
    renderSky(); renderMenu(); renderCart();
  }
  $("#langBtn").addEventListener("click", () => { S.lang = S.lang === "ar" ? "en" : "ar"; save("kh.lang", S.lang); applyLang(); });

  // ---------- Right now: a few dishes from the sections served at this time ----------
  function renderNow() {
    if (!S.data) return;
    const cur = S.picked || S.time;
    $("#nowTitle").textContent = S.picked && S.picked.id !== S.time.id ? t("rightThen", t(cur.id)) : t("rightNow");
    $("#nowSub").textContent = t("changes");
    const cats = S.data.menus.takeaway.filter((c) => c.time === cur.id);
    const picks = [];
    for (let k = 0; picks.length < 10 && k < 4; k++) for (const c of cats) { const r = rowsOf(c)[k]; if (r && picks.length < 10) picks.push({ r, c }); }
    $("#nowTrack").innerHTML = picks.map(({ r, c }, k) => { const i = S.byId.get(r.pick); return `<article class="nc" style="animation-delay:${k * 50}ms">
        <div class="tile">${icon(c.icon)}</div>
        <b>${esc(rowName(r))}</b>${rowAlt(r) ? `<small lang="${S.lang === "en" ? "ar" : "en"}">${esc(rowAlt(r))}</small>` : ""}
        <div class="nf">${dia(i.price)}<button type="button" class="add" data-add="${esc(i.id)}" aria-label="+ ${esc(rowName(r))}">+</button></div></article>`; }).join("");
    $("#nowTrack").scrollLeft = 0;
  }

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
  const matches = (r, c, q) => `${r.base} ${r.en} ${r.choices.map((x) => x.item.ar + " " + nameEn(x.item)).join(" ")} ${c.ar} ${S.en.sections[c.ar] || ""}`.toLowerCase().includes(q);
  function rowHtml(r) {
    const id = pickOf(r), i = S.byId.get(id), n = rowCount(r), alt = rowAlt(r);
    const chips = r.choices.length > 1 ? `<div class="ch" role="radiogroup">${r.choices.map((c) => `<button type="button" role="radio" data-pick="${esc(c.id)}" aria-checked="${c.id === id}" class="${countIn(c.id) ? "has" : ""}">${esc(G.choiceLabel(c.choice, S.lang))}</button>`).join("")}</div>` : "";
    return `<div class="it ${n ? "in" : ""}" data-row="${esc(r.key)}" data-ids="${esc(r.choices.map((c) => c.id).join(" "))}">
      <div class="nm"><b>${esc(rowName(r))}</b>${alt ? `<small lang="${S.lang === "en" ? "ar" : "en"}">${esc(alt)}</small>` : ""}${i.info ? `<em>${esc(i.info)}</em>` : ""}${chips}</div>
      ${dia(i.price)}<button type="button" class="add" data-add="${esc(id)}" aria-label="+ ${esc(rowName(r))}">+${n ? `<span class="n">${n}</span>` : ""}</button></div>`;
  }
  function sectionHtml(c, rows, withSubs) {
    const order = withSubs && G.subOrder(c.icon);
    const head = `<div class="sect-h">${icon(c.icon)}<div><h3>${esc(secName(c))}</h3>${secAlt(c) ? `<small>${esc(secAlt(c))}</small>` : ""}</div><span class="n">${esc(t("dishes", rows.length))}</span></div>`;
    if (!order) return `<section class="sect" data-cat="${esc(c.id)}">${head}<div class="list">${rows.map(rowHtml).join("")}</div></section>`;
    const subs = order.map((s) => [s, rows.filter((r) => r.sub === s)]).filter(([, rs]) => rs.length);
    return `<section class="sect" data-cat="${esc(c.id)}">${head}
      <div class="subjump">${subs.map(([s, rs]) => `<button type="button" data-sub="${s}">${esc(G.subLabel(s, S.lang))} <i>${rs.length}</i></button>`).join("")}</div>
      ${subs.map(([s, rs]) => `<div class="sub" id="sub-${s}"><h4>${esc(G.subLabel(s, S.lang))}</h4><div class="list">${rs.map(rowHtml).join("")}</div></div>`).join("")}</section>`;
  }
  function renderMenu() {
    if (!S.data) return;
    const list = S.data.menus[S.list], q = S.q.trim().toLowerCase();
    $$(".menu-bar .seg button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.list === S.list)));
    $("#menu").classList.toggle("dine", S.list === "dinein");
    $("#dineNote").hidden = S.list !== "dinein";
    if (S.sec && !list.some((c) => c.id === S.sec)) S.sec = null;
    const sec = list.find((c) => c.id === S.sec);
    $("#navRow").hidden = !sec || !!q;
    $("#menuHome").hidden = !!sec || !!q;
    let found = 1;
    if (q) {
      const hits = list.map((c) => [c, rowsOf(c).filter((r) => matches(r, c, q))]).filter(([, rs]) => rs.length);
      found = hits.length;
      $("#menuBody").innerHTML = hits.map(([c, rs]) => sectionHtml(c, rs, false)).join("");
    } else if (sec) {
      $("#cats").innerHTML = list.map((c) => `<button type="button" class="cat-chip ${c.id === sec.id ? "on" : ""}" data-go="${esc(c.id)}">${icon(c.icon)}${esc(secName(c))}</button>`).join("");
      $("#menuBody").innerHTML = sectionHtml(sec, rowsOf(sec), true);
      requestAnimationFrame(() => { const a = $(".cat-chip.on"); if (a) a.scrollIntoView({ block: "nearest", inline: "center" }); });
    } else {
      $("#menuBody").innerHTML = "";
      $("#menuHome").innerHTML = list.map((c, k) => { const rs = rowsOf(c); return `<button type="button" class="home-tile" data-go="${esc(c.id)}" style="animation-delay:${Math.min(k, 12) * 30}ms">
        <span class="tile">${icon(c.icon)}</span><b>${esc(secName(c))}</b>${secAlt(c) ? `<small>${esc(secAlt(c))}</small>` : ""}
        <span class="meta">${esc(t("dishes", rs.length))} · ${esc(t("from", money(Math.min(...rs.map((r) => r.from)))))}</span></button>`; }).join("");
    }
    $("#empty").hidden = found > 0;
  }
  const menuTop = () => $("#menu").getBoundingClientRect().top + scrollY - 60;
  function openSection(id, push) {
    S.sec = id; S.q = ""; $("#search").value = "";
    if (push) history.pushState({ sec: id }, ""); else history.replaceState({ sec: id }, "");
    renderMenu(); scrollTo({ top: menuTop(), behavior: "auto" }); vibrate(8);
  }
  function goHome() {
    if (history.state && history.state.sec) history.back();
    else { S.sec = null; renderMenu(); scrollTo({ top: menuTop(), behavior: "auto" }); }
  }
  addEventListener("popstate", (e) => { S.sec = (e.state && e.state.sec) || null; renderMenu(); scrollTo({ top: menuTop(), behavior: "auto" }); });
  $("#menuHome").addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (b) openSection(b.dataset.go, true); });
  $("#cats").addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (b) openSection(b.dataset.go, false); });
  $("#backBtn").addEventListener("click", goHome);
  $("#menuBody").addEventListener("click", (e) => {
    const s = e.target.closest("[data-sub]");
    if (s) { const el = document.getElementById("sub-" + s.dataset.sub); if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY - ($("#menuBar").offsetHeight + 74), behavior: reduce ? "auto" : "smooth" }); return; }
    const p = e.target.closest("[data-pick]"); if (!p) return;
    const row = p.closest("[data-row]"); S.choice[row.dataset.row] = p.dataset.pick; vibrate(6);
    const i = S.byId.get(p.dataset.pick);
    $$("[data-pick]", row).forEach((b) => b.setAttribute("aria-checked", String(b === p)));
    const d = $(".dia", row); d.outerHTML = dia(i.price); $(".dia", row).classList.add("pop");
    $(".add", row).dataset.add = i.id;
  });
  $$(".menu-bar .seg button").forEach((b) => b.addEventListener("click", () => {
    if (S.list === b.dataset.list) return;
    // Stay on the same kind of section when switching price list (their ids differ between the two lists).
    const was = S.sec && S.data.menus[S.list].find((c) => c.id === S.sec);
    S.list = b.dataset.list; save("kh.list", S.list);
    const twin = was && S.data.menus[S.list].find((c) => c.icon === was.icon);
    S.sec = twin ? twin.id : null; if (S.sec) history.replaceState({ sec: S.sec }, "");
    renderMenu(); vibrate(8);
    if (scrollY > menuTop()) scrollTo({ top: menuTop(), behavior: reduce ? "auto" : "smooth" });
  }));
  let qT;
  $("#search").addEventListener("input", (e) => { clearTimeout(qT); qT = setTimeout(() => { S.q = e.target.value; renderMenu(); if (Math.abs(scrollY - menuTop()) > 4) scrollTo({ top: menuTop(), behavior: "auto" }); }, 150); });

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
    if (l) l.qty = Math.min(50, l.qty + 1); else S.cart.push({ id: i.id, qty: 1 });
    save("kh.cart", S.cart); vibrate(15); fly(fromEl); toast(t("added", name(i)));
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
    $("#bagN").hidden = !n; $("#bagN").textContent = n;
    $("#cartLines").innerHTML = S.cart.map((l) => { const i = S.byId.get(l.id); return `<div class="cl">${icon(i.cat.icon)}
      <div class="nm"><b>${esc(name(i))}</b><small>${money(i.price)}</small></div>
      <div class="qty"><button type="button" data-q="-1" data-id="${esc(l.id)}" aria-label="−">−</button><output>${l.qty}</output><button type="button" data-q="1" data-id="${esc(l.id)}" aria-label="+">+</button></div></div>`; }).join("");
    $("#emptyCart").hidden = n > 0; $("#checkout").hidden = !n; $("#sendBtn").disabled = !n;
    $("#cartTotal").textContent = money(total());
    $$("#checkout .seg button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.mode === S.mode)));
    $("#addrField").hidden = S.mode !== "delivery";
  }
  $("#cartLines").addEventListener("click", (e) => {
    const b = e.target.closest("[data-q]"); if (!b) return;
    const l = S.cart.find((x) => x.id === b.dataset.id); if (!l) return;
    l.qty += +b.dataset.q; S.cart = S.cart.filter((x) => x.qty > 0); save("kh.cart", S.cart); renderCart(); refresh(b.dataset.id);
  });
  $$("#checkout .seg button").forEach((b) => b.addEventListener("click", () => { S.mode = b.dataset.mode; save("kh.mode", S.mode); renderCart(); }));
  const openCart = () => { renderCart(); $("#cart").showModal(); };
  $("#orderBar").addEventListener("click", openCart);
  $("#bagBtn").addEventListener("click", openCart);

  $("#sendBtn").addEventListener("click", () => {
    const nm = $("#cName").value.trim(), addr = $("#cAddr").value.trim(), note = $("#cNote").value.trim();
    if (!nm) { toast(t("needName")); $("#cName").focus(); return; }
    if (S.mode === "delivery" && !addr) { toast(t("needAddr")); $("#cAddr").focus(); return; }
    const w = T[S.lang].wa;
    // Arabic names always go first so the kitchen reads them as on their menu.
    const lines = S.cart.map((l) => { const i = S.byId.get(l.id); const en = nameEn(i); return `• ${l.qty}× ${i.ar}${en ? ` (${en})` : ""} · ${money(i.price * l.qty)}`; });
    const msg = [w.hi, "", ...lines, "", `${w.type}: ${S.mode === "delivery" ? w.del : w.pick}`, `${w.name}: ${nm}`, S.mode === "delivery" ? `${w.addr}: ${addr}` : "", note ? `${w.note}: ${note}` : "", `${w.total}: ${money(total())}`].filter((x, k, a) => x || a[k - 1]).join("\n");
    save("kh.customer", { nm, addr });
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  });
  const cust = load("kh.customer", {}); $("#cName").value = cust.nm || ""; $("#cAddr").value = cust.addr || "";

  // ---------- Dialogs, scroll ----------
  function closeDlg(d) {
    if (!d.open || d.classList.contains("closing")) return;
    if (reduce) { d.close(); return; }
    d.classList.add("closing"); setTimeout(() => { d.classList.remove("closing"); d.close(); }, 240);
  }
  $$("dialog").forEach((d) => {
    d.addEventListener("cancel", (e) => { e.preventDefault(); closeDlg(d); });
    d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) closeDlg(d); });
  });
  addEventListener("scroll", () => requestAnimationFrame(() => {
    $("#topbar").classList.toggle("solid", scrollY > 40);
    $("#menuBar").classList.toggle("stuck", $("#menuBar").getBoundingClientRect().top <= 66);
  }), { passive: true });

  // Sky decorations
  $("#stars").innerHTML = Array.from({ length: 26 }, (_, k) => `<i style="left:${(k * 37 + 7) % 100}%;top:${(k * 23 + 5) % 60}%;animation-delay:${(k % 7) * 0.4}s"></i>`).join("");
  $("#diamonds").innerHTML = [[8, 24], [88, 18], [14, 70], [92, 62], [50, 8]].map(([x, y], k) => `<i style="left:${x}%;top:${y}%;animation-delay:${k * 1.3}s"></i>`).join("");

  boot().catch((e) => { console.error(e); $("#menuBody").innerHTML = '<p class="empty">Menu failed to load. Please refresh.</p>'; });
})();
