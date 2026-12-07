/* Tropicana · "أطيب خبصة": six branches with their own menus and prices, deals up top,
 * a traffic light for ordering (🔴 branch → 🟠 order → 🟢 send on WhatsApp), combos in one tap.
 * Menu: data/menu.json (refresh: node tools/update-menu.js). Deals: data/deals.json.
 */
(() => {
  "use strict";

  const SEC_ICON = { apps: "🍟", salads: "🥗", sandwiches: "🥪", frenji: "🥖", arabic: "🌯", arayes: "🫓", burgers: "🍔", broasted: "🍗", grilled: "🐔", drinks: "🥤", desserts: "🍮" };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const T = {
    en: {
      h1a: "The tastiest", h1b: "khabsa", sub: "Burgers, crispy, taouk and arayes, extra messy. Six branches, one tap to order.",
      today: "Today's khabsa", seeMenu: "See the menu", seeDeals: "Deals 🔥", stats: ["branches", "dishes", "deals"], roadA: "Tastiest khabsa", roadB: "at the light",
      step1: "Pick your branch", chip: "Branch", step2: "Fill your order", step3: "Go", step1Need: "Prices and menu change by branch", step2Need: "Tap + on anything", step3Need: "Send it on WhatsApp", step3Ready: (n, p) => `${n} item${n === 1 ? "" : "s"} · ${p}, tap to send`,
      items: (n) => `${n} item${n === 1 ? "" : "s"}`, dealsTitle: "Friday khabsa & deals", menuTitle: "The menu", menuFor: (b) => `Prices for ${b}`, menuPick: "Pick a branch to see its prices",
      searchPh: "Search burger, crispy, taouk…", noMatch: "Nothing found. Try “zinger” or “taouk”.", from: "from",
      comboHint: "Make it a combo: + fries & coleslaw (+ Pepsi)", makeCombo: "Make it a combo?", noCombo: "Just the sandwich", combo: "Combo",
      findTitle: "Our branches", foot: "Tropicana · Flavorful moments · Prices in LBP, per branch",
      pickBranch: "Which Tropicana?", branchNote: "Each branch has its own menu and prices.", choose: "Choose", dishes: (n) => `${n} dishes`,
      add: "Add", added: (n) => `${n} added`, yourOrder: "Your order", goOrder: "Send my order", emptyCart: "Your tray is empty. Go make a khabsa.",
      delivery: "Delivery", pickup: "Pick up", name: "Your name", addressLbl: "Address", addressPh: "Area, street, building, floor", note: "Note", notePh: "No pickles, extra garlic…",
      total: "Total", sendWa: "Send order on WhatsApp", needName: "Add your name", needAddr: "Add your address for delivery",
      notHere: (b) => `Not on the ${b} menu`, removed: (n) => `${n} item${n === 1 ? "" : "s"} not available at this branch, removed`, branchSet: (b) => `📍 ${b}`, orderFrom: (b) => `Ordering from Tropicana ${b}`,
      wa: { hi: "Hello Tropicana! New order:", branch: "Branch", type: "Order type", del: "Delivery", pick: "Pick up", name: "Name", addr: "Address", note: "Note", total: "Total", combo: "Combo" },
    },
    ar: {
      h1a: "أطيب", h1b: "خبصة", sub: "برغر، كرسبي، طاووق وعرايس، بخبصة زيادة. ست فروع، وكبسة وحدة للطلب.",
      today: "خبصة اليوم", seeMenu: "شوف المنيو", seeDeals: "العروض 🔥", stats: ["فروع", "صنف", "عروض"], roadA: "أطيب خبصة", roadB: "عالإشارة",
      step1: "اختار الفرع", chip: "اختار الفرع", step2: "عبّي طلبك", step3: "انطلق", step1Need: "المنيو والأسعار بتختلف حسب الفرع", step2Need: "كبسة + على يلّي بيعجبك", step3Need: "ابعتو عالواتساب", step3Ready: (n, p) => `${n} صنف · ${p}، كبسة وبتبعت`,
      items: (n) => `${n} صنف`, dealsTitle: "خبصة الجمعة والعروض", menuTitle: "المنيو", menuFor: (b) => `أسعار فرع ${b}`, menuPick: "اختار الفرع لتشوف أسعارو",
      searchPh: "ابحث: برغر، كرسبي، طاووق…", noMatch: "ما لقينا شي. جرّب «زنجر» أو «طاووق».", from: "من",
      comboHint: "اعملها كومبو: + بطاطا وسلطة (+ بيبسي)", makeCombo: "بتعملها كومبو؟", noCombo: "بس السندويش", combo: "كومبو",
      findTitle: "فروعنا", foot: "تروبيكانا · أطيب خبصة · الأسعار بالليرة وحسب الفرع",
      pickBranch: "أي تروبيكانا؟", branchNote: "كل فرع إلو منيو وأسعار.", choose: "اختار", dishes: (n) => `${n} صنف`,
      add: "زيد", added: (n) => `انزاد ${n}`, yourOrder: "طلبك", goOrder: "ابعت طلبي", emptyCart: "الصينية فاضية. روح اعمل خبصة.",
      delivery: "توصيل", pickup: "استلام", name: "اسمك", addressLbl: "العنوان", addressPh: "المنطقة، الشارع، البناية، الطابق", note: "ملاحظة", notePh: "بلا كبيس، توم زيادة…",
      total: "المجموع", sendWa: "ابعت الطلب عالواتساب", needName: "زيد اسمك", needAddr: "زيد عنوانك للتوصيل",
      notHere: (b) => `مش موجود بمنيو ${b}`, removed: (n) => `انشال ${n} صنف مش موجود بهالفرع`, branchSet: (b) => `📍 ${b}`, orderFrom: (b) => `الطلب من تروبيكانا ${b}`,
      wa: { hi: "مرحبا تروبيكانا! طلب جديد:", branch: "الفرع", type: "نوع الطلب", del: "توصيل", pick: "استلام", name: "الاسم", addr: "العنوان", note: "ملاحظة", total: "المجموع", combo: "كومبو" },
    },
  };

  // ---------- State ----------
  const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };
  const autoLang = (navigator.language || "").toLowerCase().startsWith("en") ? "en" : "ar";
  const S = { lang: load("tp.lang", autoLang), branch: load("tp.branch", null), cart: load("tp.cart", []), mode: load("tp.mode", "delivery"), q: "", data: null, deals: [], byId: new Map(), pending: null };

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const t = (k, ...a) => { const v = T[S.lang][k]; return typeof v === "function" ? v(...a) : v ?? k; };
  const lbp = (n) => (S.lang === "ar" ? `${n.toLocaleString("en-US")} ل.ل` : `LBP ${n.toLocaleString("en-US")}`);
  const name = (x) => x[S.lang] || x.ar;
  const alt = (x) => x[S.lang === "en" ? "ar" : "en"] || "";
  const desc = (x) => x["d_" + S.lang] || "";
  const branch = () => S.data && S.data.branches.find((b) => b.key === S.branch);
  const priceOf = (x) => (S.branch ? x.prices[S.branch] : null);
  const fromPrice = (x) => Math.min(...Object.values(x.prices));
  const priceHtml = (x) => { const p = priceOf(x); return p ? `<span class="price">${lbp(p)}</span>` : `<span class="price"><small>${esc(t("from"))}</small> ${lbp(fromPrice(x))}</span>`; };
  const secOf = (x) => S.data.sections.find((s) => s.id === x.sec);
  const combosFor = (x) => (x.sec && S.data.combos[x.sec] ? S.data.combos[x.sec].filter((c) => !S.branch || c.prices[S.branch]) : []);
  function toast(m) { const el = $("#toast"); el.textContent = m; el.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("show"), 2200); }
  const vibrate = (ms) => { try { navigator.vibrate?.(ms); } catch { /* not supported */ } };

  // ---------- Data ----------
  async function boot() {
    const [data, deals] = await Promise.all([fetch("data/menu.json").then((r) => r.json()), fetch("data/deals.json").then((r) => r.json()).catch(() => ({ deals: [] }))]);
    S.data = data;
    for (const d of data.dishes) S.byId.set(d.id, d);
    // Deals become orderable items too ("deal:" ids), with their photo from a menu dish.
    S.deals = deals.deals.map((d) => { const pic = S.byId.get(d.img); const prices = {}; for (const b of data.branches) if (!d.branches.length || d.branches.includes(b.key)) prices[b.key] = d.price; return { ...d, id: "deal:" + d.id, deal: true, img: pic ? pic.img : "", prices, sec: null }; });
    for (const d of S.deals) S.byId.set(d.id, d);
    if (S.branch && !branch()) S.branch = null;
    S.cart = S.cart.filter((l) => S.byId.has(l.id));
    applyLang();
    startPlate();
  }
  function applyLang() {
    const html = document.documentElement;
    html.lang = S.lang; html.dir = S.lang === "ar" ? "rtl" : "ltr";
    $("#langBtn").textContent = S.lang === "ar" ? "EN" : "ع";
    $$("[data-i18n]").forEach((el) => { const v = t(el.dataset.i18n); if (typeof v === "string") el.textContent = v; });
    $$("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    renderAll();
  }
  function renderAll() { renderBranchChip(); renderPlate(true); renderLight(); renderDeals(); renderMenu(); renderBranches(); renderCart(); }
  $("#langBtn").addEventListener("click", () => { S.lang = S.lang === "ar" ? "en" : "ar"; save("tp.lang", S.lang); applyLang(); });

  // ---------- Branch ----------
  function renderBranchChip() {
    const b = branch();
    $("#branchName").textContent = b ? name(b) : t("chip");
    $("#branchBtn").classList.toggle("need", !b);
  }
  function openBranches() {
    $("#branchPick").innerHTML = S.data.branches.map((b) => `<button type="button" class="bp ${b.key === S.branch ? "on" : ""}" data-branch="${b.key}">
      <i aria-hidden="true">📍</i><div><b>${esc(name(b))}</b><small>${esc(S.lang === "ar" ? b.addr_ar : b.addr_en)}</small></div><span class="n">${esc(t("dishes", S.data.dishes.filter((d) => d.prices[b.key]).length))}</span></button>`).join("");
    $("#branchSheet").showModal();
  }
  function setBranch(key) {
    S.branch = key; save("tp.branch", key); vibrate(10);
    const before = S.cart.length;
    S.cart = S.cart.filter((l) => S.byId.get(l.id).prices[key] && (!l.combo || comboById(l.combo)?.prices[key]));
    save("tp.cart", S.cart);
    if (S.cart.length < before) toast(t("removed", before - S.cart.length)); else toast(t("branchSet", name(branch())));
    renderAll();
    if (S.pending) { const p = S.pending; S.pending = null; setTimeout(() => add(p.id, p.n, p.combo, null), 250); }
  }
  $("#branchBtn").addEventListener("click", openBranches);
  $("#branchPick").addEventListener("click", (e) => { const b = e.target.closest("[data-branch]"); if (!b) return; closeDlg($("#branchSheet")); setBranch(b.dataset.branch); });

  // ---------- Hero plate: deals and favourites take turns ----------
  let plateIdx = 0, plateTimer = null;
  const plateItems = () => [...S.deals, ...["burgers-honey-mustard-burger", "broasted-broasted-chicken", "frenji-red-taouk", "apps-buffalo-chicken-wings"].map((id) => S.byId.get(id))].filter((x) => x && (!S.branch || x.prices[S.branch]));
  // the pile: small plates of favourites, each opens its dish; size/position slots are in styles.css (.pile .it:nth-child)
  const PILE = ["sandwiches-zinger", "apps-buffalo-chicken-wings", "burgers-nashville-chicken-burger", "frenji-red-taouk", "apps-fries-box", "arayes-kafta", "sandwiches-fajita"];
  function renderPlate(rebuild) {
    if (!S.data) return;
    if (rebuild) {
      const list = PILE.map((id) => S.byId.get(id)).filter((x) => x && x.img && (!S.branch || x.prices[S.branch]));
      $("#pile").innerHTML = list.map((x, n) => `<button type="button" class="it" data-open="${esc(x.id)}" style="animation-delay:${(n * 0.5).toFixed(1)}s"><i><img src="${esc(x.img)}" alt="" loading="eager" /></i><span class="nm">${esc(name(x))}</span><em>${(priceOf(x) || fromPrice(x)).toLocaleString("en")}</em></button>`).join("");
      const st = t("stats"), nums = [S.data.branches.length, S.branch ? S.data.dishes.filter((d) => d.prices[S.branch]).length : S.data.dishes.length, S.deals.length];
      $("#stats").innerHTML = nums.map((n, i) => `<div><b>${n}</b>${esc(st[i])}</div>`).join("");
    }
    const list = plateItems(); if (!list.length) return;
    const x = list[plateIdx % list.length];
    const pick = $("#heroPick");
    pick.innerHTML = `<b>${esc(name(x))}</b>${priceHtml(x)}${addBtn(x, countIn(x.id))}`;
    pick.classList.remove("pop"); void pick.offsetWidth; pick.classList.add("pop");
  }
  function startPlate() { if (reduce) return; clearInterval(plateTimer); plateTimer = setInterval(() => { if (document.hidden) return; plateIdx++; renderPlate(false); }, 4500); }

  // ---------- Traffic light ----------
  function renderLight() {
    const b = branch(), n = S.cart.reduce((s, l) => s + l.qty, 0);
    const at = !b ? "red" : !n ? "or" : "gr";
    $(".road").dataset.at = at;
    $("#stepBranch").classList.toggle("done", !!b);
    $("#stepOrder").classList.toggle("done", n > 0);
    $("#step1Sub").textContent = b ? `${name(b)} · ${S.lang === "ar" ? b.addr_ar : b.addr_en}` : t("step1Need");
    $("#step2Sub").textContent = n ? `${t("items", n)} · ${lbp(total())}` : t("step2Need");
    $("#step3Sub").textContent = n ? t("step3Ready", n, lbp(total())) : t("step3Need");
  }
  $("#stepBranch").addEventListener("click", openBranches);
  $("#stepOrder").addEventListener("click", () => { if (!S.branch) return openBranches(); $("#menu").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); });
  $("#stepGo").addEventListener("click", () => { if (!S.branch) return openBranches(); if (!S.cart.length) return $("#menu").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); openCart(); });

  // ---------- Deals ----------
  function renderDeals() {
    const list = S.deals.filter((d) => !S.branch || d.prices[S.branch]);
    $("#deals").hidden = !list.length;
    $("#dealTrack").innerHTML = list.map((d, k) => `<article class="deal" data-open="${esc(d.id)}" style="animation-delay:${k * 60}ms">
      <span class="k">${esc(S.lang === "ar" ? d.kicker_ar : d.kicker_en)}</span><h3>${esc(name(d))}</h3>
      <div class="ph"><img src="${esc(d.img)}" alt="" loading="lazy" /><span class="tag">${esc(S.lang === "ar" ? d.tag_ar : d.tag_en)}</span></div>
      <p class="d">${esc(desc(d))}</p>
      <div class="f"><span class="tag-p">${lbp(d.price)}</span>${addBtn(d, countIn(d.id))}</div></article>`).join("");
  }

  // ---------- Menu ----------
  const countIn = (id) => S.cart.filter((l) => l.id === id).reduce((s, l) => s + l.qty, 0);
  // One tap adds; after that it turns into − n + right on the card.
  const addBtn = (x, n) => `<span class="ctl ${n ? "on" : ""}" data-ctl="${esc(x.id)}">${n ? `<button type="button" class="dec" data-dec="${esc(x.id)}" aria-label="−">−</button><b>${n}</b>` : ""}<button type="button" class="add" data-add="${esc(x.id)}" aria-label="${esc(t("add"))} ${esc(name(x))}">+</button></span>`;
  function dishHtml(x, k) {
    const n = countIn(x.id);
    return `<article class="dish ${n ? "in-cart" : ""}" data-open="${esc(x.id)}" style="animation-delay:${Math.min(k, 8) * 30}ms">
      <div class="ph ${x.img ? "" : `none c${k % 3}`}">${x.img ? `<img src="${esc(x.img)}" alt="" loading="lazy" />` : SEC_ICON[x.sec] || "🍽"}</div>
      <div class="nm"><b>${esc(name(x))}</b>${alt(x) ? `<span class="alt">${esc(alt(x))}</span>` : ""}${desc(x) ? `<p>${esc(desc(x))}</p>` : ""}
        <div class="f">${priceHtml(x)}${addBtn(x, n)}</div></div></article>`;
  }
  function renderMenu() {
    if (!S.data) return;
    const q = S.q.trim().toLowerCase(), b = branch();
    $("#menuSub").textContent = b ? t("menuFor", name(b)) : t("menuPick");
    const avail = S.data.dishes.filter((d) => !S.branch || d.prices[S.branch]);
    const secs = S.data.sections.map((s) => ({ s, items: avail.filter((d) => d.sec === s.id && (!q || `${d.ar} ${d.en} ${d.d_ar} ${d.d_en} ${s.ar} ${s.en}`.toLowerCase().includes(q))) })).filter((x) => x.items.length);
    $("#cats").innerHTML = S.data.sections.filter((s) => avail.some((d) => d.sec === s.id)).map((s, k) => `<button type="button" class="cat-chip ${k === 0 ? "on" : ""}" data-go="${s.id}">${SEC_ICON[s.id] || ""} ${esc(name(s))}</button>`).join("");
    let k = 0;
    $("#menuBody").innerHTML = secs.map(({ s, items }) => `<section class="sect" data-sec="${s.id}">
      <div class="sect-h"><span class="ic" aria-hidden="true">${SEC_ICON[s.id] || "🍽"}</span><h3>${esc(name(s))}</h3><small>${items.length}</small></div>
      ${S.data.combos[s.id] ? `<span class="combo-hint">${esc(t("comboHint"))}</span>` : ""}
      <div class="list">${items.map((d) => dishHtml(d, k++)).join("")}</div></section>`).join("");
    $("#empty").hidden = secs.length > 0;
    observeSections();
  }
  let qT;
  const menuTop = () => $("#menu").getBoundingClientRect().top + scrollY - 60;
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
  function setChip(id) {
    $$(".cat-chip").forEach((b) => b.classList.toggle("on", b.dataset.go === id));
    const a = $(".cat-chip.on"), bar = $("#cats");
    if (a) { const ar = a.getBoundingClientRect(), br = bar.getBoundingClientRect(); const d = ar.left + ar.width / 2 - (br.left + br.width / 2); if (Math.abs(d) > 4) bar.scrollBy({ left: d, behavior: reduce ? "auto" : "smooth" }); }
  }
  $("#cats").addEventListener("click", (e) => {
    const b = e.target.closest("[data-go]"); if (!b) return;
    if (S.q) { S.q = ""; $("#search").value = ""; renderMenu(); }
    lockUntil = Date.now() + 900; setChip(b.dataset.go);
    const el = $(`.sect[data-sec="${CSS.escape(b.dataset.go)}"]`); if (!el) return;
    scrollTo({ top: el.getBoundingClientRect().top + scrollY - ($("#menuBar").offsetHeight + 76), behavior: reduce ? "auto" : "smooth" });
  });

  // ---------- Branch list (find us) ----------
  function renderBranches() {
    $("#branchList").innerHTML = S.data.branches.map((b) => {
      const addr = S.lang === "ar" ? b.addr_ar : b.addr_en;
      return `<div class="br ${b.key === S.branch ? "on" : ""}"><div><b>${esc(name(b))}</b><small>${esc(addr)}</small></div>
        <div class="acts"><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Tropicana " + b.en + " Lebanon")}" target="_blank" rel="noopener" aria-label="Map">🗺️</a>
        <a href="tel:+${b.wa}" aria-label="Call">📞</a>${b.key === S.branch ? "" : `<button type="button" class="pick" data-branch-pick="${b.key}">${esc(t("choose"))}</button>`}</div></div>`;
    }).join("");
  }
  $("#branchList").addEventListener("click", (e) => { const b = e.target.closest("[data-branch-pick]"); if (b) { setBranch(b.dataset.branchPick); scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); } });

  // ---------- Dish sheet ----------
  let cur = null, qty = 1, combo = null;
  const comboById = (id) => Object.values(S.data.combos).flat().find((c) => c.id === id);
  function openDish(id) {
    const x = S.byId.get(id); if (!x) return;
    cur = x; qty = 1; combo = null;
    $("#dishTop").classList.toggle("noimg", !x.img); $("#dishTop").innerHTML = x.img ? `<img src="${esc(x.img)}" alt="" />` : `<span class="none">${SEC_ICON[x.sec] || "🍽"}</span>`;
    $("#dishSec").textContent = x.deal ? (S.lang === "ar" ? x.kicker_ar : x.kicker_en) : name(secOf(x));
    $("#dishName").textContent = name(x); $("#dishAlt").textContent = alt(x); $("#dishDesc").textContent = desc(x);
    const cs = combosFor(x);
    $("#comboPick").innerHTML = cs.length ? `<h4>${esc(t("makeCombo"))}</h4><button type="button" class="cp" data-combo="" aria-checked="true"><i></i><div><b>${esc(t("noCombo"))}</b></div></button>` +
      cs.map((c) => `<button type="button" class="cp" data-combo="${c.id}" aria-checked="false"><i></i><div><b>${esc(name(c))}</b><small>${esc(desc(c))}</small></div><span class="pr">+ ${priceOf(c) ? lbp(priceOf(c)) : lbp(fromPrice(c))}</span></button>`).join("") : "";
    updDish(); $("#dish").showModal(); $(".sheet-body", $("#dish")).scrollTop = 0;
  }
  function updDish() {
    const base = priceOf(cur) ?? fromPrice(cur), c = combo && comboById(combo), extra = c ? priceOf(c) ?? fromPrice(c) : 0;
    $("#qOut").textContent = qty; $("#addTotal").textContent = lbp((base + extra) * qty);
  }
  $("#comboPick").addEventListener("click", (e) => { const b = e.target.closest("[data-combo]"); if (!b) return; combo = b.dataset.combo || null; $$(".cp").forEach((x) => x.setAttribute("aria-checked", String(x === b))); updDish(); });
  $("#qMinus").addEventListener("click", () => { qty = Math.max(1, qty - 1); updDish(); });
  $("#qPlus").addEventListener("click", () => { qty = Math.min(30, qty + 1); updDish(); });
  $("#addBtn").addEventListener("click", () => { closeDlg($("#dish")); add(cur.id, qty, combo, $("#addBtn"), true); });

  // ---------- Cart ----------
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-add]");
    if (a) { e.stopPropagation(); add(a.dataset.add, 1, null, a); return; }
    const d = e.target.closest("[data-dec]");
    if (d) { e.stopPropagation(); dec(d.dataset.dec); return; }
    const o = e.target.closest("[data-open]");
    if (o) openDish(o.dataset.open);
  });
  function add(id, n, comboId, fromEl, fromSheet) {
    const x = S.byId.get(id); if (!x) return;
    // Red light first: no branch, no prices.
    if (!S.branch) { S.pending = { id, n, combo: comboId }; openBranches(); return; }
    if (!x.prices[S.branch]) { toast(t("notHere", name(branch()))); return; }
    const key = id + "|" + (comboId || "");
    const l = S.cart.find((y) => y.key === key);
    if (l) l.qty = Math.min(50, l.qty + n); else S.cart.push({ key, id, combo: comboId || null, qty: n });
    save("tp.cart", S.cart); vibrate(15); fly(fromEl); toast(t("added", name(x)));
    renderCart(); refresh(id); bump();
    if (!comboId && !fromSheet && combosFor(x).length) offerCombo(x);
  }
  function dec(id) {
    const ls = S.cart.filter((l) => l.id === id); if (!ls.length) return;
    const l = ls[ls.length - 1]; l.qty -= 1;
    S.cart = S.cart.filter((y) => y.qty > 0); save("tp.cart", S.cart); vibrate(8);
    renderCart(); refresh(id);
  }
  function refresh(id) {
    const x = S.byId.get(id), n = countIn(id);
    $$(`[data-open="${CSS.escape(id)}"]`).forEach((r) => r.classList.toggle("in-cart", n > 0));
    $$(`[data-ctl="${CSS.escape(id)}"]`).forEach((c) => { c.outerHTML = addBtn(x, n); });
  }
  // After a quick + on a sandwich / burger / meal: one tap turns it into a combo.
  let nudgeT;
  function offerCombo(x) {
    const cs = combosFor(x), el = $("#nudge");
    el.innerHTML = `<span>${esc(t("makeCombo"))}</span>${cs.map((c) => `<button type="button" class="cb" data-mk="${c.id}" data-for="${esc(x.id)}">${esc(name(c))}<span class="pr">+ ${lbp(priceOf(c))}</span></button>`).join("")}<button type="button" class="nx" aria-label="×">×</button>`;
    el.hidden = false; clearTimeout(nudgeT); nudgeT = setTimeout(() => { el.hidden = true; }, 7000);
  }
  $("#nudge").addEventListener("click", (e) => {
    const b = e.target.closest("[data-mk]");
    if (b) {
      const id = b.dataset.for, plain = S.cart.find((l) => l.id === id && !l.combo);
      if (plain) { plain.qty -= 1; S.cart = S.cart.filter((l) => l.qty > 0); }
      const key = id + "|" + b.dataset.mk, l = S.cart.find((y) => y.key === key);
      if (l) l.qty += 1; else S.cart.push({ key, id, combo: b.dataset.mk, qty: 1 });
      save("tp.cart", S.cart); vibrate(12); toast("✓ " + name(comboById(b.dataset.mk))); renderCart(); refresh(id);
    }
    if (b || e.target.closest(".nx")) $("#nudge").hidden = true;
  });
  function fly(el) {
    if (reduce || !el?.getBoundingClientRect) return;
    const r = el.getBoundingClientRect(), target = ($("#orderBar").hidden ? $("#bagBtn") : $("#obN")).getBoundingClientRect();
    const d = document.createElement("span"); d.className = "fly";
    d.style.left = r.left + r.width / 2 - 11 + "px"; d.style.top = r.top + r.height / 2 - 11 + "px"; document.body.appendChild(d);
    const dx = target.left + target.width / 2 - r.left - r.width / 2, dy = target.top + target.height / 2 - r.top - r.height / 2;
    d.animate([{ transform: "scale(1)" }, { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 70}px) scale(1.3)`, offset: 0.5 }, { transform: `translate(${dx}px, ${dy}px) scale(.4)`, opacity: 0.6 }], { duration: 700, easing: "cubic-bezier(.5,0,.3,1)" }).onfinish = () => d.remove();
  }
  function bump() { for (const b of [$("#orderBar"), $("#bagBtn")]) { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); } }
  const lineUnit = (l) => (S.byId.get(l.id).prices[S.branch] || 0) + (l.combo ? comboById(l.combo)?.prices[S.branch] || 0 : 0);
  const total = () => S.cart.reduce((s, l) => s + lineUnit(l) * l.qty, 0);
  function renderCart() {
    if (!S.data) return;
    const n = S.cart.reduce((s, l) => s + l.qty, 0);
    $("#orderBar").hidden = !n; $("#obN").textContent = n; $("#obP").textContent = lbp(total());
    $("#bagN").hidden = !n; $("#bagN").textContent = n;
    const b = branch();
    $("#cartBranch").hidden = !b; if (b) $("#cartBranch").textContent = "📍 " + t("orderFrom", name(b));
    $("#cartLines").innerHTML = S.cart.map((l) => { const x = S.byId.get(l.id), c = l.combo && comboById(l.combo); return `<div class="cl"><div class="th">${x.img ? `<img src="${esc(x.img)}" alt="" />` : SEC_ICON[x.sec] || "🍽"}</div>
      <div class="nm"><b>${esc(name(x))}</b>${c ? `<small class="combo">+ ${esc(name(c))}</small>` : ""}<small>${lbp(lineUnit(l))}</small></div>
      <div class="qty"><button type="button" data-q="-1" data-key="${esc(l.key)}" aria-label="−">−</button><output>${l.qty}</output><button type="button" data-q="1" data-key="${esc(l.key)}" aria-label="+">+</button></div></div>`; }).join("");
    $("#emptyCart").hidden = n > 0; $("#checkout").hidden = !n; $("#sendBtn").disabled = !n;
    $("#cartTotal").textContent = lbp(total());
    $$("#checkout .seg button").forEach((x) => x.setAttribute("aria-selected", String(x.dataset.mode === S.mode)));
    $("#addrField").hidden = S.mode !== "delivery";
    renderLight();
  }
  $("#cartLines").addEventListener("click", (e) => {
    const b = e.target.closest("[data-q]"); if (!b) return;
    const l = S.cart.find((x) => x.key === b.dataset.key); if (!l) return;
    l.qty += +b.dataset.q; S.cart = S.cart.filter((x) => x.qty > 0); save("tp.cart", S.cart); renderCart(); refresh(l.id);
  });
  $$("#checkout .seg button").forEach((b) => b.addEventListener("click", () => { S.mode = b.dataset.mode; save("tp.mode", S.mode); renderCart(); }));
  const openCart = () => { renderCart(); $("#cart").showModal(); };
  $("#orderBar").addEventListener("click", openCart);
  $("#bagBtn").addEventListener("click", openCart);
  $("#sendBtn").addEventListener("click", () => {
    const b = branch(); if (!b) { closeDlg($("#cart")); return openBranches(); }
    const nm = $("#cName").value.trim(), addr = $("#cAddr").value.trim(), note = $("#cNote").value.trim();
    if (!nm) { toast(t("needName")); $("#cName").focus(); return; }
    if (S.mode === "delivery" && !addr) { toast(t("needAddr")); $("#cAddr").focus(); return; }
    const w = T[S.lang].wa;
    // Arabic names first (as on their menu), English in brackets.
    const lines = S.cart.map((l) => { const x = S.byId.get(l.id), c = l.combo && comboById(l.combo); return `• ${l.qty}× ${x.ar}${x.en ? ` (${x.en})` : ""}${c ? ` + ${c.ar}` : ""} · ${lbp(lineUnit(l) * l.qty)}`; });
    const msg = [w.hi, `${w.branch}: ${b.ar} (${b.en})`, "", ...lines, "", `${w.type}: ${S.mode === "delivery" ? w.del : w.pick}`, `${w.name}: ${nm}`, S.mode === "delivery" ? `${w.addr}: ${addr}` : "", note ? `${w.note}: ${note}` : "", `${w.total}: ${lbp(total())}`].filter((x, k, a) => x || a[k - 1]).join("\n");
    save("tp.customer", { nm, addr });
    window.open(`https://wa.me/${b.wa}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  });
  const cust = load("tp.customer", {}); $("#cName").value = cust.nm || ""; $("#cAddr").value = cust.addr || "";

  // ---------- Dialogs, scroll ----------
  function closeDlg(d) {
    if (!d.open || d.classList.contains("closing")) return;
    if (reduce) { d.close(); return; }
    d.classList.add("closing"); setTimeout(() => { d.classList.remove("closing"); d.close(); }, 240);
  }
  $$("dialog").forEach((d) => {
    d.addEventListener("cancel", (e) => { e.preventDefault(); if (d.id === "branchSheet") S.pending = null; closeDlg(d); });
    d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) { if (d.id === "branchSheet") S.pending = null; closeDlg(d); } });
  });
  addEventListener("scroll", () => requestAnimationFrame(() => {
    $("#topbar").classList.toggle("solid", scrollY > 30);
    $("#menuBar").classList.toggle("stuck", $("#menuBar").getBoundingClientRect().top <= 68);
  }), { passive: true });

  boot().catch((e) => { console.error(e); $("#menuBody").innerHTML = '<p class="empty">Menu failed to load. Please refresh.</p>'; });
})();
