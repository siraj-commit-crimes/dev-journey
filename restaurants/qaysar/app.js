/* Al Qaysar: big Arabic words + food cut out on soft colours, featured dishes as tap-through stories.
 * Menu: data/menu.json (refresh: node tools/update-menu.js). Names: data/menu-i18n.json.
 */
(() => {
  "use strict";

  // ---------- Config (confirm with Al Qaysar before going live) ----------
  const WHATSAPP = "96170999321"; // main phone on their menu page; confirm it is on WhatsApp
  // Stories at the top: dish ID + the big Arabic word (their Instagram style) + its English meaning.
  const STORIES = [
    ["290", "بيحكي", "Speaks for itself"],
    ["466", "طعمة", "Real flavour"],
    ["307", "مقرمش", "Crunchy"],
    ["745", "عالفحم", "Charcoal-grilled"],
    ["464", "شاورما", "Shawarma"],
    ["411", "طازة", "Fresh"],
  ];
  // Photos on dark backgrounds can't be cut out, so they are shown round instead.
  const DARK_PHOTOS = ["115", "148", "444", "245", "416", "19"];
  const WHO = ["all", "me", "two", "family", "party"];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MAX = 50; // same cap for a line everywhere: card +, dish sheet, order sheet
  const OFFERS_SHOWN = 7; // offers shown before "See all"
  // Arabic counts: 1 عرض واحد, 2 عرضين, 3–10 عروض, 11+ عرض
  const arCount = (n, one, two, few, many) => (n === 1 ? one : n === 2 ? two : n >= 3 && n <= 10 ? `${n} ${few}` : `${n} ${many}`);
  const LRI = "\u2066", FSI = "\u2068", PDI = "\u2069";

  const T = {
    en: {
      hint: "Tap or swipe for the next dish", seeOffers: "🔥 Offers", seeMenu: "Full menu",
      offersTitle: "Offers", offersSub: (n, lo) => `${n} offer${n === 1 ? "" : "s"}, from ${lo}`, offer: "Offer", bigOffer: "Featured", seeAll: (n) => `See all offers (${n})`, seeFewer: "Show fewer offers",
      who: { all: "All", me: "Just you", two: "With friends", family: "For home", party: "The get-together" },
      menuTitle: "The menu", protAll: "All", protChicken: "Chicken", protMeat: "Meat", searchPh: "Search shawarma, broasted, grills…", noMatch: "Nothing found. Try “taouk” or “crispy”.", prevDish: "Previous dish", nextDish: "Next dish", close: "Close", less: "One less", more: "One more", protLabel: "Chicken or meat", sections: "Menu sections", orderType: "Order type", loadErr: "We couldn’t load the menu. Check your connection and try again.", retry: "Try again", addLabel: (n, p) => `Add ${n}, ${p}`, perUnit: (q, p) => `${q} × ${p}`, offerTag: "offer",
      chefPick: "Chef's pick", add: "Add", added: (n) => `${n} added`, completeMeal: "Complete it:", yourOrder: "Your order", emptyCart: "Nothing yet. Tap + on anything you like.",
      delivery: "Delivery", pickup: "Pick up", name: "Your name", addressLbl: "Address", addressPh: "Area, street, building, floor", note: "Note", notePh: "Extra garlic, no pickles…",
      payNote: "Pay cash, or with Whish Money on +961 70 678 929.", total: "Total", sendWa: "Send order on WhatsApp", needName: "Add your name", needAddr: "Add your address for delivery",
      findTitle: "Come, we saved you a seat", address: "Old Saida Road, next to Mar Mkhayel Church, Chiyah", directions: "Directions", call: "Call",
      whish: "Delivery all over Beirut · Pay with Whish Money", phWa: "WhatsApp", phWhish: "Whish", phLand: "Landline", foot: "Al Qaysar · Best Lebanese Bite · Prices in USD",
      wa: { hi: "Hello Al Qaysar! New order:", type: "Order type", del: "Delivery", pick: "Pick up", name: "Name", addr: "Address", note: "Note", total: "Total" },
    },
    ar: {
      hint: "اضغط أو اسحب للطبق اللي بعدو", seeOffers: "🔥 العروض", seeMenu: "كل المنيو",
      offersTitle: "عروض", offersSub: (n, lo) => `${arCount(n, "عرض واحد", "عرضين", "عروض", "عرض")}، من ${LRI}${lo}${PDI}`, offer: "عرض", bigOffer: "عرض مميّز", seeAll: (n) => `شوف كل العروض (${n})`, seeFewer: "عروض أقل",
      who: { all: "الكل", me: "لحالك", two: "للصحاب", family: "للبيت", party: "للجَمعة" },
      menuTitle: "المنيو", protAll: "الكل", protChicken: "دجاج", protMeat: "لحمة", searchPh: "ابحث: شاورما، بروستد، مشاوي…", noMatch: "ما لقينا شي. جرّب «طاووق» أو «كرسبي».", prevDish: "الطبق اللي قبل", nextDish: "الطبق اللي بعد", close: "سكّر", less: "واحد أقل", more: "واحد زيادة", protLabel: "دجاج أو لحمة", sections: "أقسام المنيو", orderType: "نوع الطلب", loadErr: "ما قدرنا نحمّل المنيو. تأكد من الإنترنت وجرّب مرة تانية.", retry: "جرّب مرة تانية", addLabel: (n, p) => `زيد ${n}، ${p}`, perUnit: (q, p) => `${q} × ${p}`, offerTag: "عرض",
      chefPick: "اختيار الشيف", add: "زيد", added: (n) => `انزاد ${n}`, completeMeal: "كمّلها:", yourOrder: "طلبك", emptyCart: "بعد ما في شي. اضغط + على يلّي بيعجبك.",
      delivery: "توصيل", pickup: "استلام", name: "اسمك", addressLbl: "العنوان", addressPh: "المنطقة، الشارع، البناية، الطابق", note: "ملاحظة", notePh: "ثوم زيادة، بلا كبيس…",
      payNote: "الدفع كاش، أو عبر Whish Money على \u2066+961 70 678 929\u2069.", total: "المجموع", sendWa: "ابعت الطلب عالواتساب", needName: "زيد اسمك", needAddr: "زيد عنوانك للتوصيل",
      findTitle: "تعا، حاجزينلك كرسي", address: "طريق صيدا القديمة، حد كنيسة مار مخايل، الشياح", directions: "الطريق", call: "اتصل",
      whish: "توصيل لكل بيروت · ادفع عبر Whish Money", phWa: "واتساب", phWhish: "ويش", phLand: "أرضي", foot: "مطعم القيصر · أطيب لقمة لبنانية · الأسعار بالدولار",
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
  // Dishes without a photo get a fitting food icon (same icon on cards, offers, the dish sheet and the order).
  const ICONS = [
    [/coffee|espresso|latte|mocha|nescaf|cappuc/, "☕"], [/\btea\b/, "🍵"], [/lemonade/, "🍋"], [/orange/, "🍊"], [/ayran/, "🥛"], [/water/, "💧"],
    [/pepsi|7up|mirinda|boom|dark blue|soft/, "🥤"], [/crepe/, "🥞"], [/patty|burger/, "🍔"], [/cheddar|mozzarella/, "🧀"], [/pickle/, "🥒"], [/jalape/, "🌶️"],
    [/shawarma|doner|markouk/, "🌯"], [/fries|potato|batata/, "🍟"], [/crab/, "🦀"], [/shrimp/, "🦐"], [/mansaf|kabsa|rice plate/, "🍛"], [/fettuccine/, "🍝"], [/salad|fattoush|tabbouleh/, "🥗"],
    [/hommos|vine|rakakat|kibbeh/, "🧆"], [/sandwich|\bsub\b|box/, "🥙"],
    [/kafta|kebab|taouk|grill|meat|lamb|steak|skewer/, "🍢"], [/chicken|broasted|crispy|wing|zaghloul/, "🍗"], [/offer|snack/, "🔥"],
  ];
  const icon = (i) => { const s = `${N(i).en || ""} ${i.raw}`.toLowerCase(); return (ICONS.find(([re]) => re.test(s)) || [0, "🍽️"])[1]; };
  const plateHtml = (i) => { const pid = photoId(i); return pid ? `<span class="plate"><img src="${esc(S.byId.get(pid).img)}" alt="" loading="lazy" /></span>` : `<span class="plate none" aria-hidden="true">${icon(i)}</span>`; };
  // Toasts sit above whatever is open: inside an open dialog (top layer) and above the "Complete it" bar.
  function toast(m) {
    const el = $("#toast"), dlg = $$("dialog[open]").pop() || document.body;
    if (el.parentNode !== dlg) dlg.appendChild(el);
    el.textContent = m;
    el.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("show"), 2000);
  }
  const vibrate = (ms) => { try { navigator.vibrate?.(ms); } catch { /* not supported */ } };

  // ---------- Data ----------
  async function boot() {
    document.documentElement.classList.remove("nodata");
    $("#menuBody").innerHTML = "";
    const [data, names] = await Promise.all([fetch("data/menu.json").then((r) => { if (!r.ok) throw new Error("menu.json " + r.status); return r.json(); }), fetch("data/menu-i18n.json").then((r) => (r.ok ? r.json() : null)).catch(() => null)]);
    S.data = data; if (names) S.names = names;
    for (const s of data.sections) for (const i of s.items) S.byId.set(i.id, { ...i, sec: s });
    S.cart = S.cart.filter((l) => S.byId.has(l.id)).map((l) => ({ ...l, qty: Math.min(MAX, l.qty) }));
    applyLang();
  }
  // The menu didn't load: no empty story box or offers, a translated message and a retry button.
  function loadFailed(e) {
    if (e) console.warn(e);
    document.documentElement.classList.add("nodata");
    $("#menuBody").innerHTML = `<div class="load-err"><p>${esc(t("loadErr"))}</p><button type="button" class="btn btn-wine" id="retryBtn">${esc(t("retry"))}</button></div>`;
    $("#retryBtn").addEventListener("click", () => { $("#retryBtn").disabled = true; boot().catch(loadFailed); });
  }
  function applyLang() {
    const html = document.documentElement;
    html.lang = S.lang; html.dir = S.lang === "ar" ? "rtl" : "ltr";
    $("#langBtn").textContent = S.lang === "ar" ? "EN" : "ع";
    $$("[data-i18n]").forEach((el) => { const v = t(el.dataset.i18n); if (typeof v === "string") el.textContent = v; });
    $$("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    $("#search").setAttribute("aria-label", t("searchPh"));
    $$("[data-i18n-al]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.i18nAl)));
    if (!S.data) { if (document.documentElement.classList.contains("nodata")) loadFailed(); return; }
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
        <button type="button" class="buy" data-add="${esc(i.id)}" aria-label="${esc(t("addLabel", name(i), money(i.price)))}"><span class="price">${money(i.price)}</span><i>+</i></button></div></div>`).join("");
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
    const cut = !S.allOffers && ordered.length > OFFERS_SHOWN + 1;
    $("#board").innerHTML = (cut ? ordered.slice(0, OFFERS_SHOWN) : ordered).map((i, k) => {
      const n = countIn(i.id), who = N(i).who;
      return `<article class="tile ${tint(k)} ${i === lead ? "big" : ""} ${n ? "in-cart" : ""}" data-open="${esc(i.id)}" role="button" tabindex="0" aria-label="${esc(name(i))}, ${money(i.price)}" style="animation-delay:${Math.min(k, 10) * 40}ms">
        <div class="th"><span class="k">${esc(i === lead ? t("bigOffer") : t("offer"))}</span><span class="pill">${money(i.price)}</span></div>
        <div class="img">${plateHtml(i)}</div><b>${esc(name(i))}</b>
        <div class="f"><span class="feeds">${who ? esc(t("who")[who]) : ""}</span>${addBtn(i, n)}</div></article>`;
    }).join("");
    const more = $("#moreOffers");
    more.hidden = ordered.length <= OFFERS_SHOWN + 1;
    more.textContent = S.allOffers ? t("seeFewer") : t("seeAll", ordered.length);
    more.setAttribute("aria-expanded", String(!!S.allOffers));
  }
  $("#who").addEventListener("click", (e) => { const b = e.target.closest("[data-who]"); if (!b) return; S.who = b.dataset.who; vibrate(8); renderOffers(); });
  $("#moreOffers").addEventListener("click", () => {
    const was = S.allOffers; S.allOffers = !was; renderOffers();
    if (was) $("#offers").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  });

  // ---------- Menu: 6 groups, headings inside, sizes as one row, chicken / meat switch ----------
  const L = window.QY_LAYOUT;
  const countIn = (id) => S.cart.filter((l) => l.id === id).reduce((s, l) => s + l.qty, 0);
  // One tap adds; after that the button turns into − n + so amounts change right on the card.
  const addBtn = (i, n) => `<span class="ctl ${n ? "on" : ""}" data-ctl="${esc(i.id)}">${n ? `<button type="button" class="dec" data-dec="${esc(i.id)}" aria-label="− ${esc(name(i))}">−</button><b>${n}</b>` : ""}<button type="button" class="add" data-add="${esc(i.id)}" aria-label="${esc(t("add"))} ${esc(name(i))}"${n >= MAX ? " disabled" : ""}>+</button></span>`;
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
  // Under the name: the description, or on the English page the Arabic name (never English on the Arabic page).
  const rowSub = (r, i) => desc(i) || (r.fam || S.lang !== "en" ? "" : alt(i));
  const pickOf = (r) => S.pick[r.key] || r.items[0].id;
  function rowHtml(r, k) {
    const id = pickOf(r), i = S.byId.get(id), n = r.items.reduce((s, x) => s + countIn(x.id), 0), sub = rowSub(r, i);
    const im = imgHtml(i) || imgHtml(r.items.find((x) => photoId(x)) || i), ic = icon(i);
    const chips = r.fam ? `<div class="sizes" role="radiogroup">${r.items.map((x, j) => `<button type="button" role="radio" data-pick="${esc(x.id)}" aria-checked="${x.id === id}" class="${countIn(x.id) ? "has" : ""}">${esc(r.fam.labels[r.fam.ids.indexOf(x.id)][S.lang === "en" ? 0 : 1])}</button>`).join("")}</div>` : "";
    return `<div class="dish ${n ? "in-cart" : ""}" data-row="${esc(r.key)}" data-open="${esc(id)}" data-ids="${esc(r.items.map((x) => x.id).join(" "))}" role="button" tabindex="0" aria-label="${esc(rowName(r))}" style="animation-delay:${Math.min(k, 8) * 30}ms">
      <div class="ph ${im ? "" : "none"}" aria-hidden="true">${im || ic}</div>
      <div class="nm"><b>${esc(rowName(r))}</b>${sub ? `<small>${esc(sub)}</small>` : ""}${chips}</div>
      <div class="pr"><span class="price">${money(i.price)}</span>${addBtn(i, countIn(id))}</div></div>`;
  }
  const rowText = (r) => r.text || (r.text = norm(r.items.map((i) => `${i.raw} ${N(i).en || ""} ${N(i).ar || ""} ${N(i).d_en || ""} ${N(i).d_ar || ""}`).join(" ") + (r.fam ? ` ${r.fam.en} ${r.fam.ar}` : "")));
  // Search: one spelling for Arabic letter variants and the usual English spellings of the same dish.
  const ALIASES = [
    [/\b(hummus|hommos|hommus|humus|houmous|homos|hummos)\b/g, "hommos"], [/\b(tawook|taouk|tawouk|tawuk|tauk|taook)\b/g, "taouk"],
    [/\b(shawarma|shawerma|shawarmah|chawarma|shwarma|shawurma)\b/g, "shawarma"], [/\b(kafta|kofta|kefta)\b/g, "kafta"],
    [/\b(fattoush|fattouch|fatoush|fatouch)\b/g, "fattoush"], [/\b(tabbouleh|tabouleh|tabbouli|tabouli|taboule)\b/g, "tabbouleh"],
    [/\b(broasted|brosted|broast)\b/g, "broasted"], [/\b(fries|chips)\b/g, "fries"], [/\b(kebbeh|kibbeh|kibbe|kebbe)\b/g, "kibbeh"],
    [/طاوق|طاووك|طاوك/g, "طاووق"], [/شاورمه|شاورمة|شورما/g, "شاورما"], [/كفته/g, "كفتا"], [/كفتة/g, "كفتا"], [/حمّص/g, "حمص"], [/تبوله/g, "تبوله"],
  ];
  function norm(x) {
    let s = String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[\u064b-\u065f\u0670\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي");
    for (const [re, to] of ALIASES) s = s.replace(re, to);
    return s.replace(/\s+/g, " ");
  }
  function renderMenu() {
    if (!S.data) return;
    ROWS = ROWS || buildRows();
    const q = norm(S.q.trim());
    // Chicken / Meat hide only the dishes tagged with the other one; untagged dishes (seafood, fries, rice…) stay.
    const ok = (r) => (!q || q.split(" ").every((w) => rowText(r).includes(w))) && (S.prot === "all" || !PROT_GROUPS.includes(r.group) || !r.prot.length || r.prot.includes(S.prot));
    $$("#prot button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.prot === S.prot)));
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
    $("#dishTop").classList.toggle("short", !photoId(i));
    $("#dishSec").textContent = secName(i.sec);
    $("#dishName").textContent = name(i); $("#dishAlt").textContent = alt(i); $("#dishDesc").textContent = desc(i);
    updDish(); openDlg($("#dish")); $(".sheet-body", $("#dish")).scrollTop = 0; $(".sheet-in", $("#dish")).scrollTop = 0;
  }
  const room = () => Math.max(1, MAX - countIn(cur.id));
  function updDish() { qty = Math.min(qty, room()); $("#qOut").textContent = qty; $("#addTotal").textContent = money(cur.price * qty); $("#qPlus").disabled = qty >= room(); $("#qMinus").disabled = qty <= 1; }
  $("#qMinus").addEventListener("click", () => { qty = Math.max(1, qty - 1); updDish(); });
  $("#qPlus").addEventListener("click", () => { qty = Math.min(room(), qty + 1); updDish(); });
  // Only one add per opening, even on a double tap while the sheet slides away.
  $("#addBtn").addEventListener("click", () => { const d = $("#dish"); if (!d.open || d.classList.contains("closing")) return; add(cur.id, qty, $("#addBtn")); closeDlg(d); });

  // ---------- Cart ----------
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-add]");
    if (a) { e.stopPropagation(); add(a.dataset.add, 1, a); return; }
    const d = e.target.closest("[data-dec]");
    if (d) { e.stopPropagation(); dec(d.dataset.dec); return; }
    const o = e.target.closest("[data-open]");
    if (o) openDish(o.dataset.open);
  });
  // Cards and offer tiles open with Enter / Space too.
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const o = e.target.closest?.("[data-open][role=button]");
    if (o && e.target === o) { e.preventDefault(); openDish(o.dataset.open); }
  });
  function add(id, n, fromEl) {
    const i = S.byId.get(id); if (!i) return;
    const l = S.cart.find((x) => x.id === id);
    if (l) l.qty = Math.min(MAX, l.qty + n); else S.cart.push({ id, qty: Math.min(MAX, n) });
    save("qy.cart", S.cart); vibrate(15); fly(fromEl);
    renderCart(); refresh(id); bump(); suggest(i); toast(t("added", name(i)));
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
    $("#cartLines").innerHTML = S.cart.map((l, k) => { const i = S.byId.get(l.id), im = imgHtml(i); return `<div class="cl"><div class="th ${tint(k)} ${im ? "" : "none"}" aria-hidden="true">${im || icon(i)}</div>
      <div class="nm"><b>${esc(name(i))}</b><small><span class="price">${money(i.price * l.qty)}</span>${l.qty > 1 ? ` <span class="each">${t("perUnit", l.qty, money(i.price))}</span>` : ""}</small></div>
      <div class="qty"><button type="button" data-q="-1" data-id="${esc(l.id)}" aria-label="− ${esc(name(i))}">−</button><output>${l.qty}</output><button type="button" data-q="1" data-id="${esc(l.id)}" aria-label="+ ${esc(name(i))}"${l.qty >= MAX ? " disabled" : ""}>+</button></div></div>`; }).join("");
    $("#emptyCart").hidden = n > 0; $("#checkout").hidden = !n; $("#sendBtn").disabled = !n;
    $("#cartTotal").textContent = money(total());
    $$("#checkout .seg button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === S.mode)));
    $("#addrField").hidden = S.mode !== "delivery";
  }
  $("#cartLines").addEventListener("click", (e) => {
    const b = e.target.closest("[data-q]"); if (!b) return;
    const l = S.cart.find((x) => x.id === b.dataset.id); if (!l) return;
    l.qty = Math.min(MAX, l.qty + +b.dataset.q); S.cart = S.cart.filter((x) => x.qty > 0); save("qy.cart", S.cart); renderCart(); refresh(b.dataset.id);
  });
  $$("#checkout .seg button").forEach((b) => b.addEventListener("click", () => { S.mode = b.dataset.mode; save("qy.mode", S.mode); renderCart(); }));
  const openCart = () => { renderCart(); openDlg($("#cart")); };
  $("#orderBar").addEventListener("click", openCart);
  $("#bagBtn").addEventListener("click", openCart);
  // Missing name / address: a message right under the field (inside the sheet) and the field marked.
  function fieldErr(input, msg) {
    const f = input.closest(".field"); let p = $(".err", f);
    if (!msg) { input.removeAttribute("aria-invalid"); if (p) p.hidden = true; return; }
    if (!p) { p = document.createElement("p"); p.className = "err"; p.id = input.id + "Err"; p.setAttribute("role", "alert"); f.appendChild(p); }
    p.hidden = false; p.textContent = msg; input.setAttribute("aria-invalid", "true"); input.setAttribute("aria-describedby", p.id);
    input.focus(); input.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
  }
  ["#cName", "#cAddr"].forEach((s) => $(s).addEventListener("input", (e) => { if (e.target.value.trim()) fieldErr(e.target, ""); }));
  let sentAt = 0;
  $("#sendBtn").addEventListener("click", () => {
    if (Date.now() - sentAt < 1500) return; // a double tap must not open WhatsApp twice
    const nm = $("#cName").value.trim(), addr = $("#cAddr").value.trim(), note = $("#cNote").value.trim();
    if (!nm) { fieldErr($("#cName"), t("needName")); return; }
    if (S.mode === "delivery" && !addr) { fieldErr($("#cAddr"), t("needAddr")); return; }
    sentAt = Date.now();
    const w = T[S.lang].wa;
    // Both names, so the kitchen can read the order whichever language the customer used; if two lines
    // would still read the same, the section tells them apart.
    const label = (i) => { const n = N(i); return `${n.ar || i.raw}${n.en ? ` (${FSI}${n.en}${PDI})` : ""}`; };
    const seen = S.cart.map((l) => label(S.byId.get(l.id)));
    const lines = S.cart.map((l, k) => { const i = S.byId.get(l.id), same = seen.filter((x) => x === seen[k]).length > 1; return `• ${l.qty}× ${seen[k]}${same ? ` · ${secName(i.sec)}` : ""} · ${money(i.price * l.qty)}`; });
    const msg = [w.hi, "", ...lines, "", `${w.type}: ${S.mode === "delivery" ? w.del : w.pick}`, `${w.name}: ${FSI}${nm}${PDI}`,
      ...(S.mode === "delivery" ? [`${w.addr}: ${FSI}${addr}${PDI}`] : []), ...(note ? [`${w.note}: ${FSI}${note}${PDI}`] : []), "", `${w.total}: ${money(total())}`].join("\n");
    save("qy.customer", { nm, addr });
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  });
  const cust = load("qy.customer", {}); $("#cName").value = cust.nm || ""; $("#cAddr").value = cust.addr || "";

  // ---------- Dialogs, scroll ----------
  // Sheets: the back button closes them (one history entry per open sheet), and the page behind doesn't scroll.
  let popping = 0;
  const lockScroll = () => document.documentElement.classList.toggle("locked", $$("dialog[open]").length > 0);
  function openDlg(d) {
    if (d.open) return;
    d.showModal(); lockScroll();
    history.pushState({ sheet: d.id }, "");
  }
  function closeDlg(d, fromHistory) {
    if (!d.open || d.classList.contains("closing")) return;
    if (!fromHistory && history.state?.sheet === d.id) { popping++; history.back(); }
    const done = () => { d.classList.remove("closing"); d.close(); lockScroll(); const tst = $("#toast"); if (tst.parentNode === d) document.body.appendChild(tst); };
    if (reduce) { done(); return; }
    d.classList.add("closing"); setTimeout(done, 240);
  }
  addEventListener("popstate", () => {
    if (popping) { popping--; return; } // our own history.back() after closing with ×, Esc or Add
    const d = $$("dialog[open]:not(.closing)").pop();
    if (d) closeDlg(d, true);
  });
  $$("dialog").forEach((d) => {
    d.addEventListener("cancel", (e) => { e.preventDefault(); closeDlg(d); });
    d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) closeDlg(d); });
  });
  addEventListener("scroll", () => requestAnimationFrame(() => {
    $("#topbar").classList.toggle("solid", scrollY > 30);
    $("#menuBar").classList.toggle("stuck", $("#menuBar").getBoundingClientRect().top <= 66);
  }), { passive: true });

  applyLang(); // static labels in the chosen language right away, even if the menu never loads
  boot().catch(loadFailed);
})();
