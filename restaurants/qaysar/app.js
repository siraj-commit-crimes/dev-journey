/* Al Qaysar: big Arabic words + food cut out on soft colours, featured dishes as tap-through stories.
 * Menu: data/menu.json (refresh: node tools/update-menu.js). Names: data/menu-i18n.json.
 */
(() => {
  "use strict";

  // ---------- Config (confirm with Al Qaysar before going live) ----------
  const WHATSAPP = "96170999321"; // main phone on their menu page; confirm it is on WhatsApp
  // Stories at the top: dish ID + the big Arabic word (their Instagram style) + its English meaning.
  const STORIES = [
    ["290", "بيحكي", "It talks"],
    ["466", "طعمة", "Real flavour"],
    ["307", "مقرمش", "Crunchy"],
    ["745", "عالفحم", "On charcoal"],
    ["464", "شاورما", "Shawarma"],
    ["411", "طازة", "Fresh"],
  ];
  // Photos on dark backgrounds can't be cut out, so they are shown round instead.
  const DARK_PHOTOS = ["115", "148", "444", "245", "416", "19"];
  const WHO = ["all", "me", "two", "family", "party"];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const T = {
    en: {
      hint: "Tap or swipe for the next dish", seeOffers: "🔥 Offers", seeMenu: "Full menu",
      offersTitle: "Offers", offersSub: (n, lo) => `${n} offers, from ${lo}`, offer: "Offer", bigOffer: "Biggest offer",
      who: { all: "All", me: "Just you", two: "With friends", family: "For home", party: "The get-together" },
      menuTitle: "The menu", protAll: "All", protChicken: "Chicken", protMeat: "Meat", searchPh: "Search shawarma, broasted, grills…", noMatch: "Nothing found. Try “taouk” or “crispy”.",
      chefPick: "Chef's pick", add: "Add", added: (n) => `${n} added`, completeMeal: "Complete it:", yourOrder: "Your order", emptyCart: "Nothing yet. Tap + on anything you like.",
      delivery: "Delivery", pickup: "Pick up", name: "Your name", addressLbl: "Address", addressPh: "Area, street, building, floor", note: "Note", notePh: "Extra garlic, no pickles…",
      payNote: "Pay cash, or with Whish Money on +961 70 678 929.", total: "Total", sendWa: "Send order on WhatsApp", needName: "Add your name", needAddr: "Add your address for delivery",
      findTitle: "Come, we saved you a seat", address: "Old Saida Road, next to Mar Mkhayel Church, Chiyah", directions: "Directions", call: "Call",
      whish: "Delivery all over Beirut · Pay with Whish Money", foot: "Al Qaysar · Best Lebanese Bite · Prices in USD",
      wa: { hi: "Hello Al Qaysar! New order:", type: "Order type", del: "Delivery", pick: "Pick up", name: "Name", addr: "Address", note: "Note", total: "Total" },
    },
    ar: {
      hint: "اضغط أو اسحب للطبق اللي بعدو", seeOffers: "🔥 العروض", seeMenu: "كل المنيو",
      offersTitle: "عروض", offersSub: (n, lo) => `${n} عرض، من ${lo}`, offer: "عرض", bigOffer: "أكبر عرض",
      who: { all: "الكل", me: "لحالك", two: "للصحاب", family: "للبيت", party: "للجَمعة" },
      menuTitle: "المنيو", protAll: "الكل", protChicken: "دجاج", protMeat: "لحمة", searchPh: "ابحث: شاورما، بروستد، مشاوي…", noMatch: "ما لقينا شي. جرّب «طاووق» أو «كرسبي».",
      chefPick: "اختيار الشيف", add: "زيد", added: (n) => `انزاد ${n}`, completeMeal: "كمّلها:", yourOrder: "طلبك", emptyCart: "بعد ما في شي. اضغط + على يلّي بيعجبك.",
      delivery: "توصيل", pickup: "استلام", name: "اسمك", addressLbl: "العنوان", addressPh: "المنطقة، الشارع، البناية، الطابق", note: "ملاحظة", notePh: "ثوم زيادة، بلا كبيس…",
      payNote: "الدفع كاش، أو عبر Whish Money على ‎+961 70 678 929.", total: "المجموع", sendWa: "ابعت الطلب عالواتساب", needName: "زيد اسمك", needAddr: "زيد عنوانك للتوصيل",
      findTitle: "تعا، حاجزينلك كرسي", address: "طريق صيدا القديمة، حد كنيسة مار مخايل، الشياح", directions: "الطريق", call: "اتصل",
      whish: "توصيل لكل بيروت · ادفع عبر Whish Money", foot: "مطعم القيصر · أطيب لقمة لبنانية · الأسعار بالدولار",
      wa: { hi: "مرحبا مطعم القيصر! طلب جديد:", type: "نوع الطلب", del: "توصيل", pick: "استلام", name: "الاسم", addr: "العنوان", note: "ملاحظة", total: "المجموع" },
    },
  };

  // ---------- State ----------
  const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };
  const S = { lang: load("qy.lang", "ar"), cart: load("qy.cart", []), mode: load("qy.mode", "delivery"), who: "all", prot: "all", pick: {}, q: "", data: null, names: { sections: {}, items: {} }, byId: new Map() };

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const t = (k, ...a) => { const v = T[S.lang][k]; return typeof v === "function" ? v(...a) : v ?? k; };
  const money = (n) => "$" + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, "");
  const N = (i) => S.names.items[i.id] || {};
  const name = (i) => N(i)[S.lang] || i.raw;
  const alt = (i) => N(i)[S.lang === "en" ? "ar" : "en"] || "";
  const desc = (i) => N(i)["d_" + S.lang] || "";
  const secName = (s) => (S.names.sections[s.key] || [s.key, s.key])[S.lang === "en" ? 0 : 1];
  // Offer photos are price posters (old LBP prices printed on them), so offers use the clean photo of
  // the matching dish ("photo" in menu-i18n.json); dishes that only have a poster show no photo.
  const photoId = (i) => { const p = N(i).photo; return p && S.byId.get(p) && S.byId.get(p).img ? p : N(i).poster ? null : i.img ? i.id : null; };
  const imgHtml = (i, extra = "") => { const pid = photoId(i); if (!pid) return ""; const dark = DARK_PHOTOS.includes(pid); return `<img src="${esc(S.byId.get(pid).img)}" alt="" loading="lazy" class="${dark ? "round" : "cut"} ${extra}" />`; };
  const tint = (k) => "bg" + ((k % 5) + 1);
  // On the dark colours the white studio photos sit on a round plate with a soft light behind it.
  const plateHtml = (i) => { const pid = photoId(i); return pid ? `<span class="plate"><img src="${esc(S.byId.get(pid).img)}" alt="" loading="lazy" /></span>` : `<span class="plate none">${esc(name(i).trim().charAt(0))}</span>`; };
  function toast(m) { const el = $("#toast"); el.textContent = m; el.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("show"), 2000); }
  const vibrate = (ms) => { try { navigator.vibrate?.(ms); } catch { /* not supported */ } };

  // ---------- Data ----------
  async function boot() {
    const [data, names] = await Promise.all([fetch("data/menu.json").then((r) => r.json()), fetch("data/menu-i18n.json").then((r) => r.json()).catch(() => null)]);
    S.data = data; if (names) S.names = names;
    for (const s of data.sections) for (const i of s.items) S.byId.set(i.id, { ...i, sec: s });
    S.cart = S.cart.filter((l) => S.byId.has(l.id));
    applyLang();
  }
  function applyLang() {
    const html = document.documentElement;
    html.lang = S.lang; html.dir = S.lang === "ar" ? "rtl" : "ltr";
    $("#langBtn").textContent = S.lang === "ar" ? "EN" : "ع";
    $$("[data-i18n]").forEach((el) => { const v = t(el.dataset.i18n); if (typeof v === "string") el.textContent = v; });
    $$("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    renderStories(); renderOffers(); renderMenu(); renderCart();
  }
  $("#langBtn").addEventListener("click", () => { S.lang = S.lang === "ar" ? "en" : "ar"; save("qy.lang", S.lang); applyLang(); });

  // ---------- Stories ----------
  let story = 0;
  const stories = () => STORIES.map(([id, ar, en]) => ({ i: S.byId.get(id), ar, en })).filter((s) => s.i);
  function renderStories() {
    if (!S.data) return;
    const list = stories();
    $("#bars").innerHTML = list.map(() => "<i><b></b></i>").join("");
    $("#slides").innerHTML = list.map(({ i, ar, en }, k) => `<div class="slide" data-k="${k}" aria-hidden="true">
      <div class="word" lang="ar">${esc(ar)}${S.lang === "en" ? `<small lang="en">${esc(en)}</small>` : ""}</div>
      <div class="food">${plateHtml(i)}</div>
      <div class="cap"><div class="t"><span class="k">${esc(t("chefPick"))}</span><b>${esc(name(i))}</b>${desc(i) ? `<small>${esc(desc(i))}</small>` : ""}</div>
        <button type="button" class="buy" data-add="${esc(i.id)}"><span class="price">${money(i.price)}</span><i>+</i></button></div></div>`).join("");
    show(story % list.length);
  }
  function show(k) {
    const list = stories(); if (!list.length) return;
    story = (k + list.length) % list.length;
    $("#story").className = "story " + tint(story);
    $$(".slide").forEach((s, n) => { s.classList.toggle("on", n === story); s.setAttribute("aria-hidden", String(n !== story)); });
    $$("#bars i").forEach((b, n) => { b.classList.toggle("done", n < story); b.classList.remove("on"); });
    const bar = $$("#bars i")[story]; void bar.offsetWidth; bar.classList.add("on");
  }
  const next = () => show(story + 1), prev = () => show(story - 1);
  $("#bars").addEventListener("animationend", (e) => { if (e.target.parentElement.classList.contains("on")) next(); });
  $("#nextBtn").addEventListener("click", next);
  $("#prevBtn").addEventListener("click", prev);
  // Swipe sideways; press and hold to pause.
  let x0 = null, y0 = 0, held = null;
  const st = $("#story");
  st.addEventListener("pointerdown", (e) => { x0 = e.clientX; y0 = e.clientY; held = setTimeout(() => st.classList.add("paused"), 220); });
  st.addEventListener("pointerup", (e) => {
    clearTimeout(held); st.classList.remove("paused");
    if (x0 === null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { const fwd = S.lang === "ar" ? dx > 0 : dx < 0; fwd ? next() : prev(); }
  });
  st.addEventListener("pointercancel", () => { clearTimeout(held); st.classList.remove("paused"); x0 = null; });
  document.addEventListener("visibilitychange", () => st.classList.toggle("paused", document.hidden));
  // Swipes would also count as taps on the side areas: ignore the click that ends a swipe.
  st.addEventListener("click", (e) => { if (e.target.closest(".nav") && st.dataset.swiped) { e.stopPropagation(); delete st.dataset.swiped; } }, true);
  st.addEventListener("pointermove", (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 12) st.dataset.swiped = "1"; });

  // ---------- Offers ----------
  const offers = () => (S.data.sections.find((s) => s.key === "OFFERS") || { items: [] }).items;
  function renderOffers() {
    if (!S.data) return;
    const all = offers();
    $("#offersSub").textContent = t("offersSub", all.length, money(Math.min(...all.map((i) => i.price))));
    $("#who").innerHTML = WHO.map((k) => { const n = k === "all" ? all.length : all.filter((i) => N(i).who === k).length; return `<button type="button" role="tab" data-who="${k}" aria-selected="${S.who === k}">${esc(t("who")[k])}<i>${n}</i></button>`; }).join("");
    const list = S.who === "all" ? all : all.filter((i) => N(i).who === S.who);
    const lead = [...list].filter((i) => photoId(i) && !DARK_PHOTOS.includes(photoId(i))).sort((a, b) => b.price - a.price)[0];
    const ordered = lead ? [lead, ...list.filter((i) => i !== lead)] : list;
    $("#board").innerHTML = ordered.map((i, k) => {
      const n = countIn(i.id), who = N(i).who;
      return `<article class="tile ${tint(k)} ${i === lead ? "big" : ""} ${n ? "in-cart" : ""}" data-open="${esc(i.id)}" style="animation-delay:${Math.min(k, 10) * 40}ms">
        <div class="th"><span class="k">${esc(i === lead ? t("bigOffer") : t("offer"))}</span><span class="pill">${money(i.price)}</span></div>
        <div class="img">${plateHtml(i)}</div><b>${esc(name(i))}</b>
        <div class="f"><span class="feeds">${who ? esc(t("who")[who]) : ""}</span>${addBtn(i, n)}</div></article>`;
    }).join("");
  }
  $("#who").addEventListener("click", (e) => { const b = e.target.closest("[data-who]"); if (!b) return; S.who = b.dataset.who; vibrate(8); renderOffers(); });

  // ---------- Menu: 6 groups, headings inside, sizes as one row, chicken / meat switch ----------
  const L = window.QY_LAYOUT;
  const countIn = (id) => S.cart.filter((l) => l.id === id).reduce((s, l) => s + l.qty, 0);
  // One tap adds; after that the button turns into − n + so amounts change right on the card.
  const addBtn = (i, n) => `<span class="ctl ${n ? "on" : ""}" data-ctl="${esc(i.id)}">${n ? `<button type="button" class="dec" data-dec="${esc(i.id)}" aria-label="−">−</button><b>${n}</b>` : ""}<button type="button" class="add" data-add="${esc(i.id)}" aria-label="${esc(t("add"))} ${esc(name(i))}">+</button></span>`;
  const menuSections = () => S.data.sections.filter((s) => s.key !== "OFFERS");
  const gName = (g) => g[S.lang];
  let ROWS = null;
  function buildRows() {
    const inFam = new Map();
    L.FAMILIES.forEach((f, n) => f.ids.forEach((id) => inFam.set(id, n)));
    const rows = [], seen = new Set();
    for (const s of menuSections()) for (const i of s.items) {
      if (seen.has(i.id)) continue;
      const place = L.MOVE[i.id] || L.SECTION[s.key] || ["meals", "main"];
      const fn = inFam.get(i.id);
      if (fn !== undefined) {
        const f = L.FAMILIES[fn], items = f.ids.map((id) => S.byId.get(id)).filter(Boolean);
        items.forEach((x) => seen.add(x.id));
        rows.push({ key: "f" + fn, items, fam: f, group: place[0], sub: place[1], prot: L.protein(f.en) });
      } else {
        seen.add(i.id);
        rows.push({ key: "i" + i.id, items: [i], fam: null, group: place[0], sub: place[1], prot: L.protein(N(i).en || i.raw) });
      }
    }
    return rows;
  }
  const PROT_GROUPS = ["sand", "meals", "share"];
  const rowName = (r) => (r.fam ? r.fam[S.lang] : name(r.items[0]));
  const rowSub = (r, i) => desc(i) || (r.fam ? "" : alt(i));
  const pickOf = (r) => S.pick[r.key] || r.items[0].id;
  function rowHtml(r, k) {
    const id = pickOf(r), i = S.byId.get(id), n = r.items.reduce((s, x) => s + countIn(x.id), 0), sub = rowSub(r, i);
    const im = imgHtml(i) || imgHtml(r.items.find((x) => photoId(x)) || i), icon = r.sub === "grill" ? "🍢" : (L.GROUPS.find((g) => g.id === r.group) || {}).icon || "";
    const chips = r.fam ? `<div class="sizes" role="radiogroup">${r.items.map((x, j) => `<button type="button" role="radio" data-pick="${esc(x.id)}" aria-checked="${x.id === id}" class="${countIn(x.id) ? "has" : ""}">${esc(r.fam.labels[r.fam.ids.indexOf(x.id)][S.lang === "en" ? 0 : 1])}</button>`).join("")}</div>` : "";
    return `<div class="dish ${n ? "in-cart" : ""}" data-row="${esc(r.key)}" data-open="${esc(id)}" data-ids="${esc(r.items.map((x) => x.id).join(" "))}" style="animation-delay:${Math.min(k, 8) * 30}ms">
      <div class="ph ${im ? "" : "none"}">${im || icon}</div>
      <div class="nm"><b>${esc(rowName(r))}</b>${sub ? `<small>${esc(sub)}</small>` : ""}${chips}</div>
      <div class="pr"><span class="price">${money(i.price)}</span>${addBtn(i, countIn(id))}</div></div>`;
  }
  const rowText = (r) => r.items.map((i) => `${i.raw} ${N(i).en || ""} ${N(i).ar || ""} ${N(i).d_en || ""} ${N(i).d_ar || ""}`).join(" ") + (r.fam ? ` ${r.fam.en} ${r.fam.ar}` : "");
  function renderMenu() {
    if (!S.data) return;
    ROWS = ROWS || buildRows();
    const q = S.q.trim().toLowerCase();
    const ok = (r) => (!q || rowText(r).toLowerCase().includes(q)) && (S.prot === "all" || !PROT_GROUPS.includes(r.group) || r.prot.includes(S.prot));
    $$("#prot button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.prot === S.prot)));
    $("#cats").innerHTML = L.GROUPS.map((g, k) => `<button type="button" class="cat-chip ${k === 0 ? "on" : ""}" data-go="${g.id}"><span aria-hidden="true">${g.icon}</span> ${esc(gName(g))}</button>`).join("");
    let k = 0, shown = 0;
    $("#menuBody").innerHTML = L.GROUPS.map((g) => {
      const subs = g.subs.map(([sid, en, ar]) => [S.lang === "en" ? en : ar, ROWS.filter((r) => r.group === g.id && r.sub === sid && ok(r))]).filter(([, rs]) => rs.length);
      const n = subs.reduce((s, [, rs]) => s + rs.length, 0); shown += n;
      if (!n) return "";
      return `<section class="sect" data-sec="${g.id}">
        <div class="sect-h"><span class="g-ic" aria-hidden="true">${g.icon}</span><h3>${esc(gName(g))}</h3><small>${n}</small></div>
        ${subs.map(([label, rs]) => `<div class="sub"><h4>${esc(label)}</h4><div class="list">${rs.map((r) => rowHtml(r, k++)).join("")}</div></div>`).join("")}</section>`;
    }).join("");
    $("#empty").hidden = shown > 0;
    observeSections();
  }
  $("#prot").addEventListener("click", (e) => { const b = e.target.closest("[data-prot]"); if (!b) return; S.prot = b.dataset.prot; vibrate(8); renderMenu(); if (scrollY > menuTop() + 40) scrollTo({ top: menuTop(), behavior: "auto" }); });
  // Picking a size changes the price and what + adds, right on the card.
  $("#menuBody").addEventListener("click", (e) => {
    const p = e.target.closest("[data-pick]"); if (!p) return;
    e.stopPropagation();
    const row = p.closest("[data-row]"), i = S.byId.get(p.dataset.pick);
    S.pick[row.dataset.row] = i.id; row.dataset.open = i.id; vibrate(6);
    $$("[data-pick]", row).forEach((b) => b.setAttribute("aria-checked", String(b === p)));
    const pr = $(".pr .price", row); pr.textContent = money(i.price); pr.classList.remove("pop"); void pr.offsetWidth; pr.classList.add("pop");
    $(".ctl", row).outerHTML = addBtn(i, countIn(i.id));
    const sm = $(".nm small", row), d = desc(i); if (sm) sm.textContent = d; else if (d) $(".nm b", row).insertAdjacentHTML("afterend", `<small>${esc(d)}</small>`);
  });
  let qT;
  const menuTop = () => $("#menu").getBoundingClientRect().top + scrollY - 50;
  $("#search").addEventListener("input", (e) => { clearTimeout(qT); qT = setTimeout(() => { S.q = e.target.value; renderMenu(); if (scrollY > menuTop() + 200) scrollTo({ top: menuTop(), behavior: "auto" }); }, 150); });
  let secObs, lockUntil = 0;
  function observeSections() {
    secObs?.disconnect();
    secObs = new IntersectionObserver((es) => {
      if (Date.now() < lockUntil) return;
      const v = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (v) setChip(v.target.dataset.sec);
    }, { rootMargin: "-200px 0px -55% 0px" });
    $$(".sect").forEach((s) => secObs.observe(s));
  }
  function setChip(key) {
    $$(".cat-chip").forEach((b) => b.classList.toggle("on", b.dataset.go === key));
    const a = $(".cat-chip.on"), bar = $("#cats");
    if (a) { const ar = a.getBoundingClientRect(), br = bar.getBoundingClientRect(); const d = ar.left + ar.width / 2 - (br.left + br.width / 2); if (Math.abs(d) > 4) bar.scrollBy({ left: d, behavior: reduce ? "auto" : "smooth" }); }
  }
  $("#cats").addEventListener("click", (e) => {
    const b = e.target.closest("[data-go]"); if (!b) return;
    if (S.q) { S.q = ""; $("#search").value = ""; renderMenu(); }
    lockUntil = Date.now() + 900; setChip(b.dataset.go);
    const el = $(`.sect[data-sec="${CSS.escape(b.dataset.go)}"]`); if (!el) return;
    scrollTo({ top: el.getBoundingClientRect().top + scrollY - ($("#menuBar").offsetHeight + 74), behavior: reduce ? "auto" : "smooth" });
  });

  // ---------- Dish sheet ----------
  let cur = null, qty = 1;
  const WORDS = [[/شاورما|doner|دونر|مرقوق/i, "شاورما"], [/بروستد|كرسبي|crispy|broasted|زنجر|zinger/i, "مقرمش"], [/مشوي|فحم|كفتة|كباب|طاووق|مشاوي|grill/i, "عالفحم"], [/برغر|burger/i, "برغر"], [/سلطة|فتوش|تبولة|salad|fattoush/i, "طازة"], [/crepe|كريب/i, "حلو"], [/./, "بيحكي"]];
  function openDish(id) {
    const i = S.byId.get(id); if (!i) return;
    cur = i; qty = 1;
    const k = [...S.byId.keys()].indexOf(id);
    $("#dishTop").className = "dish-top " + tint(k);
    $("#dishWord").textContent = WORDS.find(([re]) => re.test(`${i.raw} ${N(i).ar || ""}`))[1];
    $("#dishImgWrap").innerHTML = plateHtml(i);
    $("#dishSec").textContent = secName(i.sec);
    $("#dishName").textContent = name(i); $("#dishAlt").textContent = alt(i); $("#dishDesc").textContent = desc(i);
    updDish(); $("#dish").showModal(); $(".sheet-body", $("#dish")).scrollTop = 0;
  }
  function updDish() { $("#qOut").textContent = qty; $("#addTotal").textContent = money(cur.price * qty); }
  $("#qMinus").addEventListener("click", () => { qty = Math.max(1, qty - 1); updDish(); });
  $("#qPlus").addEventListener("click", () => { qty = Math.min(30, qty + 1); updDish(); });
  $("#addBtn").addEventListener("click", () => { add(cur.id, qty, $("#addBtn")); closeDlg($("#dish")); });

  // ---------- Cart ----------
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-add]");
    if (a) { e.stopPropagation(); add(a.dataset.add, 1, a); return; }
    const d = e.target.closest("[data-dec]");
    if (d) { e.stopPropagation(); dec(d.dataset.dec); return; }
    const o = e.target.closest("[data-open]");
    if (o) openDish(o.dataset.open);
  });
  function add(id, n, fromEl) {
    const i = S.byId.get(id); if (!i) return;
    const l = S.cart.find((x) => x.id === id);
    if (l) l.qty = Math.min(50, l.qty + n); else S.cart.push({ id, qty: n });
    save("qy.cart", S.cart); vibrate(15); fly(fromEl); toast(t("added", name(i)));
    renderCart(); refresh(id); bump(); suggest(i);
  }
  function dec(id) {
    const l = S.cart.find((x) => x.id === id); if (!l) return;
    l.qty -= 1; S.cart = S.cart.filter((x) => x.qty > 0); save("qy.cart", S.cart); vibrate(8);
    renderCart(); refresh(id);
  }
  function refresh(id) {
    $$(`[data-open="${CSS.escape(id)}"]`).forEach((r) => {
      const ids = r.dataset.ids ? r.dataset.ids.split(" ") : [id];
      r.classList.toggle("in-cart", ids.some((x) => countIn(x) > 0));
      $$("[data-pick]", r).forEach((b) => b.classList.toggle("has", countIn(b.dataset.pick) > 0));
    });
    const i = S.byId.get(id), n = countIn(id);
    $$(`[data-ctl="${CSS.escape(id)}"]`).forEach((c) => { c.outerHTML = addBtn(i, n); });
  }
  const MAINS = /SHAWARMA|BROASTED|Burgers|Sandwiches|Grilled Sandwiches/;
  const SIDES = ["130", "154"]; // fries box, Pepsi
  let sugT;
  function suggest(i) {
    if (!MAINS.test(i.sec.key)) return;
    const picks = SIDES.map((id) => S.byId.get(id)).filter((x) => x && !countIn(x.id));
    if (!picks.length) return;
    const el = $("#suggest");
    el.innerHTML = `<span>${esc(t("completeMeal"))}</span>${picks.map((x) => `<button type="button" class="sg" data-add="${esc(x.id)}">+ ${esc(name(x))} <i class="price">${money(x.price)}</i></button>`).join("")}<button type="button" class="sg-x" aria-label="×">×</button>`;
    el.hidden = false; el.classList.remove("in"); void el.offsetWidth; el.classList.add("in");
    clearTimeout(sugT); sugT = setTimeout(() => { el.hidden = true; }, 7000);
  }
  $("#suggest").addEventListener("click", (e) => { if (e.target.closest(".sg-x") || e.target.closest(".sg")) setTimeout(() => { $("#suggest").hidden = true; }, 150); });
  function fly(el) {
    if (reduce || !el?.getBoundingClientRect) return;
    const r = el.getBoundingClientRect(), target = ($("#orderBar").hidden ? $("#bagBtn") : $("#obN")).getBoundingClientRect();
    const d = document.createElement("span"); d.className = "fly";
    d.style.left = r.left + r.width / 2 - 15 + "px"; d.style.top = r.top + r.height / 2 - 15 + "px"; document.body.appendChild(d);
    const dx = target.left + target.width / 2 - r.left - r.width / 2, dy = target.top + target.height / 2 - r.top - r.height / 2;
    d.animate([{ transform: "scale(1)" }, { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 70}px) scale(1.3)`, offset: 0.5 }, { transform: `translate(${dx}px, ${dy}px) scale(.4)`, opacity: 0.6 }], { duration: 700, easing: "cubic-bezier(.5,0,.3,1)" }).onfinish = () => d.remove();
  }
  function bump() { for (const b of [$("#orderBar"), $("#bagBtn")]) { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); } }
  const total = () => S.cart.reduce((s, l) => s + S.byId.get(l.id).price * l.qty, 0);
  function renderCart() {
    if (!S.data) return;
    const n = S.cart.reduce((s, l) => s + l.qty, 0);
    $("#orderBar").hidden = !n; $("#obN").textContent = n; $("#obP").textContent = money(total());
    $("#bagN").hidden = !n; $("#bagN").textContent = n;
    $("#cartLines").innerHTML = S.cart.map((l, k) => { const i = S.byId.get(l.id); return `<div class="cl"><div class="th ${tint(k)}">${imgHtml(i)}</div>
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
    l.qty += +b.dataset.q; S.cart = S.cart.filter((x) => x.qty > 0); save("qy.cart", S.cart); renderCart(); refresh(b.dataset.id);
  });
  $$("#checkout .seg button").forEach((b) => b.addEventListener("click", () => { S.mode = b.dataset.mode; save("qy.mode", S.mode); renderCart(); }));
  const openCart = () => { renderCart(); $("#cart").showModal(); };
  $("#orderBar").addEventListener("click", openCart);
  $("#bagBtn").addEventListener("click", openCart);
  $("#sendBtn").addEventListener("click", () => {
    const nm = $("#cName").value.trim(), addr = $("#cAddr").value.trim(), note = $("#cNote").value.trim();
    if (!nm) { toast(t("needName")); $("#cName").focus(); return; }
    if (S.mode === "delivery" && !addr) { toast(t("needAddr")); $("#cAddr").focus(); return; }
    const w = T[S.lang].wa;
    // Both names, so the kitchen can read the order whichever language the customer used.
    const lines = S.cart.map((l) => { const i = S.byId.get(l.id), n = N(i); return `• ${l.qty}× ${n.ar || i.raw}${n.en ? ` (${n.en})` : ""} · ${money(i.price * l.qty)}`; });
    const msg = [w.hi, "", ...lines, "", `${w.type}: ${S.mode === "delivery" ? w.del : w.pick}`, `${w.name}: ${nm}`, S.mode === "delivery" ? `${w.addr}: ${addr}` : "", note ? `${w.note}: ${note}` : "", `${w.total}: ${money(total())}`].filter((x, k, a) => x || a[k - 1]).join("\n");
    save("qy.customer", { nm, addr });
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  });
  const cust = load("qy.customer", {}); $("#cName").value = cust.nm || ""; $("#cAddr").value = cust.addr || "";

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
    $("#topbar").classList.toggle("solid", scrollY > 30);
    $("#menuBar").classList.toggle("stuck", $("#menuBar").getBoundingClientRect().top <= 66);
  }), { passive: true });

  boot().catch((e) => { console.error(e); $("#menuBody").innerHTML = '<p class="empty">Menu failed to load. Please refresh.</p>'; });
})();
