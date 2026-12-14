/* Tropicana · "أطيب خبصة": six branches with their own menus and prices, deals up top,
 * a traffic light for ordering (🔴 branch → 🟠 order → 🟢 send on WhatsApp), combos in one tap.
 * Menu: data/menu.json (refresh: node tools/update-menu.js). Deals: data/deals.json.
 */
(() => {
  "use strict";

  const SEC_ICON = { apps: "🍟", salads: "🥗", sandwiches: "🥪", frenji: "🥖", arabic: "🌯", arayes: "🫓", burgers: "🍔", broasted: "🍗", grilled: "🐔", boxes: "📦", seafood: "🦐", drinks: "🥤", juices: "🍹", shakes: "🥛", coffee: "☕", desserts: "🍮" };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MAX = 30; // same cap on cards, the dish window, the nudge and the cart

  // Arabic counts: صنف / صنفين / 3 أصناف / 11 صنف
  const arN = (n) => (n === 1 ? "صنف واحد" : n === 2 ? "صنفين" : n <= 10 ? `${n} أصناف` : `${n} صنف`);
  const T = {
    en: {
      h1a: "The tastiest", h1b: "khabsa", gloss: "khabsa (n.): a glorious, saucy mess", sub: "Burgers, crispy, taouk and arayes, extra messy. Six branches, one tap to order.",
      today: "Today's khabsa", seeMenu: "See the menu", seeDeals: "Deals 🔥", stats: ["branches", "dishes", "deals"], roadA: "Order by", roadB: "the lights",
      step1: "Pick your branch", chip: "Branch", step2: "Fill your order", step3: "Go", step1Need: "Prices and menu change by branch", step2Need: "Tap + on anything", step3Need: "Send it on WhatsApp", step3Ready: (n, p) => `${n} item${n === 1 ? "" : "s"} · ${p}, tap to send`,
      items: (n) => `${n} item${n === 1 ? "" : "s"}`, dealsTitle: "Friday khabsa & deals", menuTitle: "The menu", menuFor: (b) => `Prices for ${b}`, menuPick: "Pick a branch to see its prices",
      searchPh: "Search burger, crispy, taouk…", searchLbl: "Search the menu", noMatch: "Nothing found. Try “zinger” or “taouk”.", from: "from",
      comboHint: "Make it a combo: + fries & salad (+ Pepsi)", makeCombo: "Make it a combo?", noCombo: "Just the sandwich", combo: "Combo",
      findTitle: "Our branches", foot: "Tropicana · Flavorful moments · Prices in LBP, per branch",
      pickBranch: "Which Tropicana?", branchNote: "Each branch has its own menu and prices.", choose: "Choose", dishes: (n) => `${n} dishes`,
      add: "Add", added: (n) => `${n} added`, yourOrder: "Your order", goOrder: "Send my order", emptyCart: "Your tray is empty. Go make a khabsa.", emptyGo: "See the menu",
      delivery: "Delivery", pickup: "Pickup", name: "Your name", addressLbl: "Address", addressPh: "Area, street, building, floor", note: "Note", notePh: "No pickles, extra garlic…",
      total: "Total", sendWa: "Send order on WhatsApp", needName: "Add your name", needAddr: "Add your address for delivery",
      notHere: (b) => `Not on the ${b} menu`, removed: (n) => `${n} item${n === 1 ? "" : "s"} not available at this branch, removed`, branchSet: (b) => `📍 ${b}`, orderFrom: (b) => `Ordering from Tropicana ${b}`,
      friOnly: "Fridays only", friToday: "Today! Fridays only", friHeads: "Heads up: this one is a Friday deal", friLine: "Friday deal",
      errTitle: "The menu didn't load", errBody: "Check your connection and try again.", retry: "Try again", loading: "Loading the menu…",
      close: "Close", prev: "Previous", next: "Next", lang: "عربي", bag: "Your order",
      wa: { hi: "Hello Tropicana! New order:", branch: "Branch", type: "Order type", del: "Delivery", pick: "Pickup", name: "Name", addr: "Address", note: "Note", total: "Total", combo: "Combo" },
    },
    ar: {
      h1a: "أطيب", h1b: "خبصة", gloss: "", sub: "برغر، كرسبي، طاووق وعرايس، بخبصة زيادة. ست فروع، وكبسة وحدة للطلب.",
      today: "خبصة اليوم", seeMenu: "شوف المنيو", seeDeals: "العروض 🔥", stats: ["فروع", "صنف", "عروض"], roadA: "أطيب خبصة", roadB: "عالإشارة",
      step1: "اختار الفرع", chip: "اختار الفرع", step2: "عبّي طلبك", step3: "انطلق", step1Need: "المنيو والأسعار بتختلف حسب الفرع", step2Need: "كبسة + على يلّي بيعجبك", step3Need: "ابعتو عالواتساب", step3Ready: (n, p) => `${arN(n)} · ${p}، كبسة وبتبعت`,
      items: arN, dealsTitle: "خبصة الجمعة والعروض", menuTitle: "المنيو", menuFor: (b) => `أسعار فرع ${b}`, menuPick: "اختار الفرع لتشوف أسعارو",
      searchPh: "ابحث: برغر، كرسبي، طاووق…", searchLbl: "ابحث بالمنيو", noMatch: "ما لقينا شي. جرّب «زنجر» أو «طاووق».", from: "من",
      comboHint: "اعملها كومبو: + بطاطا وسلطة (+ بيبسي)", makeCombo: "بتعملها كومبو؟", noCombo: "بس السندويش", combo: "كومبو",
      findTitle: "فروعنا", foot: "تروبيكانا · أطيب خبصة · الأسعار بالليرة وحسب الفرع",
      pickBranch: "أي تروبيكانا؟", branchNote: "كل فرع إلو منيو وأسعار.", choose: "اختار", dishes: arN,
      add: "زيد", added: (n) => `انزاد ${n}`, yourOrder: "طلبك", goOrder: "ابعت طلبي", emptyCart: "الصينية فاضية. روح اعمل خبصة.", emptyGo: "شوف المنيو",
      delivery: "توصيل", pickup: "استلام", name: "اسمك", addressLbl: "العنوان", addressPh: "المنطقة، الشارع، البناية، الطابق", note: "ملاحظة", notePh: "بلا كبيس، توم زيادة…",
      total: "المجموع", sendWa: "ابعت الطلب عالواتساب", needName: "زيد اسمك", needAddr: "زيد عنوانك للتوصيل",
      notHere: (b) => `مش موجود بمنيو ${b}`, removed: (n) => `انشال ${arN(n)} مش موجود${n > 1 ? "ين" : ""} بهالفرع`, branchSet: (b) => `📍 ${b}`, orderFrom: (b) => `الطلب من تروبيكانا ${b}`,
      friOnly: "الجمعة بس", friToday: "اليوم! الجمعة بس", friHeads: "انتبه: هيدا عرض الجمعة", friLine: "عرض الجمعة",
      errTitle: "ما تحمّل المنيو", errBody: "شيك عالإنترنت وجرّب مرة تانية.", retry: "جرّب مرة تانية", loading: "عم يتحمّل المنيو…",
      close: "سكّر", prev: "السابق", next: "التالي", lang: "English", bag: "طلبك",
      wa: { hi: "مرحبا تروبيكانا! طلب جديد:", branch: "الفرع", type: "نوع الطلب", del: "توصيل", pick: "استلام", name: "الاسم", addr: "العنوان", note: "ملاحظة", total: "المجموع", combo: "كومبو" },
    },
  };

  // ---------- State ----------
  const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };
  // Opens in Arabic, like their own menu; English only when the visitor chose it.
  const S = { lang: load("tp.lang", "ar") === "en" ? "en" : "ar", branch: load("tp.branch", null), cart: load("tp.cart", []), mode: load("tp.mode", "delivery"), q: "", data: null, deals: [], byId: new Map(), pending: null, failed: false };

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
  // Not every branch lists combos (Chiyah and Tyre don't), so a section only offers them where they have a price.
  const secHasCombo = (sid) => (S.data.combos[sid] || []).some((c) => !S.branch || c.prices[S.branch]);
  const combosFor = (x) => (x.sec && S.data.combos[x.sec] ? S.data.combos[x.sec].filter((c) => !S.branch || c.prices[S.branch]) : []);
  const isFriday = () => { try { return new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Beirut", weekday: "short" }).format(new Date()) === "Fri"; } catch { return new Date().getDay() === 5; } };
  const topDialog = () => $$("dialog[open]").filter((d) => !d.classList.contains("closing")).pop();
  // Toasts sit above whatever is showing: inside an open sheet (top layer), else above the combo bar / order bar.
  function toast(m) {
    const el = $("#toast"), dlg = topDialog(), host = dlg || document.body;
    if (el.parentNode !== host) host.appendChild(el);
    el.classList.toggle("in-dlg", !!dlg);
    if (!dlg) {
      // from the layout (not the bounding box), so a bar that is still sliding in counts at its final place
      const n = $("#nudge"), ob = $("#orderBar"), over = (x) => parseFloat(getComputedStyle(x).bottom) + x.offsetHeight;
      el.style.bottom = `${Math.max(16, (!n.hidden ? over(n) : !ob.hidden ? over(ob) : 6) + 10)}px`;
    } else el.style.bottom = "";
    el.textContent = m; el.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("show"), 2200);
  }
  const vibrate = (ms) => { try { navigator.vibrate?.(ms); } catch { /* not supported */ } };

  // ---------- Data ----------
  async function boot() {
    S.failed = false; renderLoading();
    const get = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(`${u}: ${r.status}`); return r.json(); });
    const [data, deals] = await Promise.all([get("data/menu.json"), get("data/deals.json").catch(() => ({ deals: [] }))]);
    S.data = data;
    for (const d of data.dishes) S.byId.set(d.id, d);
    // Same name twice on the menu (فتايل in Frenji and Arayes…): the order message adds the section.
    const seen = new Map();
    for (const d of data.dishes) for (const k of [d.ar, d.en]) if (k) seen.set(k, (seen.get(k) || 0) + 1);
    for (const d of data.dishes) d.twin = seen.get(d.ar) > 1 || seen.get(d.en) > 1;
    // Deals become orderable items too ("deal:" ids), with their photo from a menu dish.
    S.deals = deals.deals.map((d) => { const pic = S.byId.get(d.img); const prices = {}; for (const b of data.branches) if (!d.branches.length || d.branches.includes(b.key)) prices[b.key] = d.price; return { ...d, id: "deal:" + d.id, deal: true, img: pic ? pic.img : "", img_l: pic ? pic.img_l || pic.img : "", prices, sec: null }; });
    for (const d of S.deals) S.byId.set(d.id, d);
    // A deal that "replaces" a menu dish (same thing) hides that dish where the deal is offered, so there is one way to order it.
    for (const d of S.deals) { const x = d.replaces && S.byId.get(d.replaces); if (x) for (const k of Object.keys(d.prices)) delete x.prices[k]; }
    data.dishes = data.dishes.filter((x) => { const keep = Object.keys(x.prices).length > 0; if (!keep) S.byId.delete(x.id); return keep; });
    if (S.branch && !branch()) S.branch = null;
    S.cart = S.cart.filter((l) => S.byId.has(l.id));
    applyLang();
    startPlate();
  }
  // While the menu loads: the hero text is already there, the pile shows empty plates.
  function renderLoading() {
    if (S.data) return;
    $("#menuBody").innerHTML = `<p class="empty">${esc(t("loading"))}</p>`;
    $("#pile").hidden = false;
    if (!$("#pile").children.length) $("#pile").innerHTML = PILE.map(() => `<span class="it sk" aria-hidden="true"><i></i></span>`).join("");
  }
  function renderError() {
    const box = (cls) => `<div class="load-err ${cls}" role="alert"><b>${esc(t("errTitle"))}</b><span>${esc(t("errBody"))}</span><button type="button" class="btn btn-red" data-retry>${esc(t("retry"))}</button></div>`;
    $("#menuBody").innerHTML = box(""); $("#heroPick").innerHTML = box("small"); $("#pile").hidden = true;
  }
  document.addEventListener("click", (e) => { if (e.target.closest("[data-retry]")) boot().catch(failed); });
  function failed(e) { console.warn(e); S.failed = true; renderError(); }
  // Static labels: filled straight away, before (and independent of) the menu data.
  function applyStatic() {
    const html = document.documentElement;
    html.lang = S.lang; html.dir = S.lang === "ar" ? "rtl" : "ltr";
    $("#langBtn").textContent = S.lang === "ar" ? "EN" : "ع"; $("#langBtn").setAttribute("aria-label", t("lang")); $("#langBtn").lang = S.lang === "ar" ? "en" : "ar"; $("#bagBtn").setAttribute("aria-label", t("bag"));
    $$("[data-i18n]").forEach((el) => { const v = t(el.dataset.i18n); if (typeof v === "string") el.textContent = v; });
    $$("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    $$("[data-i18n-label]").forEach((el) => { el.setAttribute("aria-label", t(el.dataset.i18nLabel)); });
    renderBranchChip(); renderLight(); updArrows();
  }
  function applyLang() { applyStatic(); if (S.data) renderAll(); else if (S.failed) renderError(); else renderLoading(); }
  function renderAll() { renderBranchChip(); renderPlate(true); renderLight(); renderDeals(); renderMenu(); renderBranches(); renderCart(); updArrows(); }
  $("#langBtn").addEventListener("click", () => { S.lang = S.lang === "ar" ? "en" : "ar"; save("tp.lang", S.lang); applyLang(); });

  // ---------- Branch ----------
  function renderBranchChip() {
    const b = branch();
    $("#branchName").textContent = b ? name(b) : S.branch && !S.data ? "…" : t("chip");
    $("#branchBtn").classList.toggle("need", !b && !(S.branch && !S.data));
  }
  function openBranches() {
    if (!S.data) return;
    $("#branchPick").innerHTML = S.data.branches.map((b) => `<button type="button" class="bp ${b.key === S.branch ? "on" : ""}" data-branch="${b.key}">
      <i aria-hidden="true">📍</i><div><b>${esc(name(b))}</b><small>${esc(S.lang === "ar" ? b.addr_ar : b.addr_en)}</small></div><span class="n">${esc(t("dishes", S.data.dishes.filter((d) => d.prices[b.key]).length))}</span></button>`).join("");
    openDlg($("#branchSheet"));
  }
  function setBranch(key) {
    S.branch = key; save("tp.branch", key); vibrate(10);
    const before = S.cart.length;
    S.cart = S.cart.filter((l) => S.byId.get(l.id).prices[key] && (!l.combo || comboById(l.combo)?.prices[key]));
    save("tp.cart", S.cart);
    if (S.cart.length < before) toast(t("removed", before - S.cart.length)); else toast(t("branchSet", name(branch())));
    renderAll();
    if (S.pending) { const p = S.pending; S.pending = null; setTimeout(() => add(p.id, p.n, p.combo, null, p.fromSheet), 250); }
  }
  $("#branchBtn").addEventListener("click", openBranches);
  $("#branchPick").addEventListener("click", (e) => { const b = e.target.closest("[data-branch]"); if (!b || $("#branchSheet").classList.contains("closing")) return; closeDlg($("#branchSheet")); setBranch(b.dataset.branch); });

  // ---------- Hero plate: deals and favourites take turns ----------
  let plateIdx = 0, plateTimer = null;
  const plateItems = () => [...S.deals, ...["burgers-honey-mustard-burger", "broasted-broasted-chicken", "frenji-red-taouk", "apps-buffalo-chicken-wings"].map((id) => S.byId.get(id))].filter((x) => x && (!S.branch || x.prices[S.branch]));
  // the pile: small plates of favourites, each opens its dish; size/position slots are in styles.css (.pile .it:nth-child)
  const PILE = ["sandwiches-zinger", "apps-buffalo-chicken-wings", "burgers-nashville-chicken-burger", "frenji-red-taouk", "apps-fries-box", "arayes-kafta", "sandwiches-fajita"];
  function renderPlate(rebuild) {
    if (!S.data) return;
    if (rebuild) {
      const list = PILE.map((id) => S.byId.get(id)).filter((x) => x && x.img && (!S.branch || x.prices[S.branch])); $("#pile").hidden = false;
      $("#pile").innerHTML = list.map((x, n) => `<button type="button" class="it" data-open="${esc(x.id)}" style="animation-delay:${(n * 0.5).toFixed(1)}s"><i><img src="${esc(x.img)}" alt="" loading="eager" decoding="async" /></i><span class="nm">${esc(name(x))}</span><em>${priceOf(x) ? "" : `<small>${esc(t("from"))}</small> `}${(priceOf(x) || fromPrice(x)).toLocaleString("en")}</em></button>`).join("");
      const st = t("stats"), nums = [S.data.branches.length, S.branch ? S.data.dishes.filter((d) => d.prices[S.branch]).length : S.data.dishes.length, S.deals.length];
      $("#stats").innerHTML = nums.map((n, i) => `<div><b>${n}</b>${esc(st[i])}</div>`).join("");
    }
    const list = plateItems(); if (!list.length) return;
    const x = list[plateIdx % list.length];
    const pick = $("#heroPick");
    pick.innerHTML = `<b>${esc(name(x))}</b>${priceHtml(x)}${addBtn(x, countIn(x.id))}`;
    pick.classList.remove("pop"); void pick.offsetWidth; pick.classList.add("pop");
  }
  function startPlate() { if (reduce) return; clearInterval(plateTimer); plateTimer = setInterval(() => { if (document.hidden || topDialog()) return; plateIdx++; renderPlate(false); }, 4500); }

  // ---------- Traffic light ----------
  function renderLight() {
    const b = branch(), n = S.data ? S.cart.reduce((s, l) => s + l.qty, 0) : 0;
    const at = !b ? (S.branch && !S.data ? "or" : "red") : !n ? "or" : "gr";
    $(".road").dataset.at = at;
    $("#stepBranch").classList.toggle("done", !!b);
    $("#stepOrder").classList.toggle("done", n > 0);
    $("#step1Sub").textContent = b ? `${name(b)} · ${S.lang === "ar" ? b.addr_ar : b.addr_en}` : t("step1Need");
    $("#step2Sub").textContent = n ? `${t("items", n)} · ${lbp(total())}` : t("step2Need");
    $("#step3Sub").textContent = n ? t("step3Ready", n, lbp(total())) : t("step3Need");
  }
  const toMenu = () => $("#menu").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  $("#stepBranch").addEventListener("click", openBranches);
  $("#stepOrder").addEventListener("click", () => { if (!S.branch) return openBranches(); toMenu(); });
  $("#stepGo").addEventListener("click", () => { if (!S.branch) return openBranches(); if (!S.cart.length) return toMenu(); openCart(); });

  // ---------- Deals ----------
  function renderDeals() {
    const list = S.deals.filter((d) => !S.branch || d.prices[S.branch]), fri = isFriday();
    $("#deals").hidden = !list.length;
    $("#dealTrack").innerHTML = list.map((d, k) => `<article class="deal ${d.friday && !fri ? "later" : ""}" data-open="${esc(d.id)}" style="animation-delay:${k * 60}ms">
      <span class="k">${esc(S.lang === "ar" ? d.kicker_ar : d.kicker_en)}</span><h3><button type="button" class="lnk" data-open="${esc(d.id)}">${esc(name(d))}</button></h3>
      <div class="ph"><i>${d.img ? `<img src="${esc(d.img)}" alt="" loading="lazy" decoding="async" />` : `<span class="ico" aria-hidden="true">${esc(d.icon || "🍽")}</span>`}</i><span class="tag">${esc(S.lang === "ar" ? d.tag_ar : d.tag_en)}</span>${d.friday ? `<span class="fri">📅 ${esc(t(fri ? "friToday" : "friOnly"))}</span>` : ""}</div>
      <p class="d">${esc(desc(d))}</p>
      <div class="f"><span class="tag-p">${lbp(d.price)}</span>${addBtn(d, countIn(d.id))}</div></article>`).join("");
    updArrows();
  }

  // ---------- Menu ----------
  const countIn = (id) => S.cart.filter((l) => l.id === id).reduce((s, l) => s + l.qty, 0);
  // One tap adds; after that it turns into − n + right on the card.
  const addBtn = (x, n) => `<span class="ctl ${n ? "on" : ""}" data-ctl="${esc(x.id)}">${n ? `<button type="button" class="dec" data-dec="${esc(x.id)}" aria-label="− ${esc(name(x))}">−</button><b>${n}</b>` : ""}<button type="button" class="add" data-add="${esc(x.id)}" aria-label="${esc(t("add"))} ${esc(name(x))}">+</button></span>`;
  function dishHtml(x, k) {
    const n = countIn(x.id);
    return `<article class="dish ${n ? "in-cart" : ""}" data-open="${esc(x.id)}" style="animation-delay:${Math.min(k, 8) * 30}ms">
      <div class="ph ${x.img ? "" : `none c${k % 3}`}">${x.img ? `<img src="${esc(x.img)}" alt="" loading="lazy" decoding="async" />` : x.icon || SEC_ICON[x.sec] || "🍽"}</div>
      <div class="nm"><b><button type="button" class="lnk" data-open="${esc(x.id)}">${esc(name(x))}</button></b>${alt(x) ? `<span class="alt">${esc(alt(x))}</span>` : ""}${desc(x) ? `<p>${esc(desc(x))}</p>` : ""}
        <div class="f">${priceHtml(x)}${addBtn(x, n)}</div></div></article>`;
  }
  // Drinks lists are long (Tyre: 57) and mostly without photos: shown as a compact menu board, one row per drink.
  const ROWS = new Set(["drinks", "juices", "shakes", "coffee"]);
  function renderMenu() {
    if (!S.data) return;
    const q = S.q.trim().toLowerCase(), b = branch();
    $("#menuSub").textContent = b ? t("menuFor", name(b)) : t("menuPick");
    const avail = S.data.dishes.filter((d) => !S.branch || d.prices[S.branch]);
    // "كومبو" / "combo" finds every dish that can be made a combo
    const hay = (d, s) => `${d.ar} ${d.en} ${d.d_ar} ${d.d_en} ${s.ar} ${s.en} ${secHasCombo(s.id) ? "كومبو combo" : ""}`.toLowerCase();
    const secs = S.data.sections.map((s) => ({ s, items: avail.filter((d) => d.sec === s.id && (!q || hay(d, s).includes(q))) })).filter((x) => x.items.length);
    $("#cats").innerHTML = S.data.sections.filter((s) => avail.some((d) => d.sec === s.id)).map((s, k) => `<button type="button" class="cat-chip ${k === 0 ? "on" : ""}" data-go="${s.id}">${SEC_ICON[s.id] || ""} ${esc(name(s))}</button>`).join("");
    let k = 0;
    $("#menuBody").innerHTML = secs.map(({ s, items }) => `<section class="sect" data-sec="${s.id}">
      <div class="sect-h"><span class="ic" aria-hidden="true">${SEC_ICON[s.id] || "🍽"}</span><h3>${esc(name(s))}</h3><small>${items.length}</small></div>
      ${secHasCombo(s.id) ? `<span class="combo-hint">${esc(t("comboHint"))}</span>` : ""}
      <div class="list ${ROWS.has(s.id) ? "rows" : ""}">${items.map((d) => dishHtml(d, k++)).join("")}</div></section>`).join("");
    $("#empty").hidden = secs.length > 0;
    observeSections(); updArrows();
  }
  let qT;
  const menuTop = () => $("#menu").getBoundingClientRect().top + scrollY - 60;
  $("#search").addEventListener("input", (e) => { clearTimeout(qT); qT = setTimeout(() => { S.q = e.target.value; renderMenu(); if (scrollY > menuTop() + 200) scrollTo({ top: menuTop(), behavior: "auto" }); }, 150); });
  // While a chip jump scrolls, the chips stay put (unlocked once the scroll has been still for a moment).
  let secObs, locked = false, lockT, lockMax;
  const unlockSoon = () => { clearTimeout(lockT); lockT = setTimeout(() => { locked = false; }, 180); };
  addEventListener("scroll", () => { if (locked) unlockSoon(); }, { passive: true });
  function observeSections() {
    secObs?.disconnect();
    secObs = new IntersectionObserver((es) => {
      if (locked) return;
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
    setChip(b.dataset.go);
    const el = $(`.sect[data-sec="${CSS.escape(b.dataset.go)}"]`); if (!el) return;
    locked = true; unlockSoon(); clearTimeout(lockMax); lockMax = setTimeout(() => { locked = false; }, 4000);
    scrollTo({ top: el.getBoundingClientRect().top + scrollY - ($("#menuBar").offsetHeight + 76), behavior: reduce ? "auto" : "smooth" });
  });

  // ---------- Sideways rows on desktop: ‹ › arrows + fade at the cut edge ----------
  function updArrows() {
    for (const w of $$("[data-row]")) {
      const r = $(w.dataset.row), max = r.scrollWidth - r.clientWidth, x = Math.abs(r.scrollLeft);
      w.classList.toggle("can-s", x > 4); w.classList.toggle("can-e", x < max - 4);
    }
  }
  for (const w of $$("[data-row]")) {
    const r = $(w.dataset.row);
    r.addEventListener("scroll", () => requestAnimationFrame(updArrows), { passive: true });
    w.addEventListener("click", (e) => {
      const b = e.target.closest("[data-step]"); if (!b) return;
      const sgn = (document.documentElement.dir === "rtl" ? -1 : 1) * +b.dataset.step;
      r.scrollBy({ left: sgn * r.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
    });
  }
  addEventListener("resize", updArrows);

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
    const pic = x.img_l || x.img;
    $("#dishTop").classList.toggle("noimg", !pic); $("#dishTop").innerHTML = pic ? `<i><img src="${esc(pic)}" alt="" /></i>` : `<span class="none">${x.icon || SEC_ICON[x.sec] || "🍽"}</span>`;
    $("#dishSec").textContent = x.deal ? (S.lang === "ar" ? x.kicker_ar : x.kicker_en) + (x.friday ? ` · ${t("friOnly")}` : "") : name(secOf(x));
    $("#dishName").textContent = name(x); $("#dishAlt").textContent = alt(x); $("#dishDesc").textContent = desc(x);
    const cs = combosFor(x);
    $("#comboPick").innerHTML = cs.length ? `<h4>${esc(t("makeCombo"))}</h4><button type="button" class="cp" data-combo="" role="radio" aria-checked="true"><i></i><div><b>${esc(t("noCombo"))}</b></div></button>` +
      cs.map((c) => `<button type="button" class="cp" data-combo="${c.id}" role="radio" aria-checked="false"><i></i><div><b>${esc(name(c))}</b><small>${esc(desc(c))}</small></div><span class="pr">+ ${priceOf(c) ? lbp(priceOf(c)) : lbp(fromPrice(c))}</span></button>`).join("") : "";
    updDish(); openDlg($("#dish")); $(".sheet-body", $("#dish")).scrollTop = 0; $("#dish .sheet-in").scrollTop = 0;
  }
  function updDish() {
    const base = priceOf(cur) ?? fromPrice(cur), c = combo && comboById(combo), extra = c ? priceOf(c) ?? fromPrice(c) : 0;
    $("#qOut").textContent = qty; $("#addTotal").textContent = lbp((base + extra) * qty);
  }
  $("#comboPick").addEventListener("click", (e) => { const b = e.target.closest("[data-combo]"); if (!b) return; combo = b.dataset.combo || null; $$(".cp").forEach((x) => x.setAttribute("aria-checked", String(x === b))); updDish(); });
  $("#qMinus").addEventListener("click", () => { qty = Math.max(1, qty - 1); updDish(); });
  $("#qPlus").addEventListener("click", () => { qty = Math.min(MAX, qty + 1); updDish(); });
  // Only once per opening: taps while the sheet slides away are ignored.
  $("#addBtn").addEventListener("click", () => { const d = $("#dish"); if (!d.open || d.classList.contains("closing")) return; closeDlg(d); add(cur.id, qty, combo, $("#addBtn"), true); });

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
    if (!S.branch) { S.pending = { id, n, combo: comboId, fromSheet }; openBranches(); return; }
    if (!x.prices[S.branch]) { toast(t("notHere", name(branch()))); return; }
    const key = id + "|" + (comboId || "");
    const l = S.cart.find((y) => y.key === key);
    if (l) l.qty = Math.min(MAX, l.qty + n); else S.cart.push({ key, id, combo: comboId || null, qty: Math.min(MAX, n) });
    save("tp.cart", S.cart); vibrate(15); fly(fromEl);
    renderCart(); refresh(id); bump();
    if (!comboId && !fromSheet && combosFor(x).length) offerCombo(x);
    toast(x.friday && !isFriday() ? t("friHeads") : t("added", name(x)));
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
    el.innerHTML = `<span class="nq">${esc(t("makeCombo"))}</span><button type="button" class="nx" aria-label="${esc(t("close"))}">×</button>${cs.map((c) => `<button type="button" class="cb" data-mk="${c.id}" data-for="${esc(x.id)}">${esc(name(c))}<span class="pr">+ ${lbp(priceOf(c))}</span></button>`).join("")}`;
    el.hidden = false; clearTimeout(nudgeT); nudgeT = setTimeout(() => { el.hidden = true; }, 7000);
  }
  $("#nudge").addEventListener("click", (e) => {
    const b = e.target.closest("[data-mk]");
    if (b) {
      const id = b.dataset.for, plain = S.cart.find((l) => l.id === id && !l.combo);
      if (plain) { plain.qty -= 1; S.cart = S.cart.filter((l) => l.qty > 0); }
      const key = id + "|" + b.dataset.mk, l = S.cart.find((y) => y.key === key);
      if (l) l.qty = Math.min(MAX, l.qty + 1); else S.cart.push({ key, id, combo: b.dataset.mk, qty: 1 });
      save("tp.cart", S.cart); vibrate(12); renderCart(); refresh(id);
    }
    if (b || e.target.closest(".nx")) $("#nudge").hidden = true;
    if (b) toast("✓ " + name(comboById(b.dataset.mk)));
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
    $("#cartLines").innerHTML = S.cart.map((l) => { const x = S.byId.get(l.id), c = l.combo && comboById(l.combo); return `<div class="cl"><div class="th">${x.img ? `<img src="${esc(x.img)}" alt="" />` : x.icon || SEC_ICON[x.sec] || "🍽"}</div>
      <div class="nm"><b>${esc(name(x))}</b>${c ? `<small class="combo">+ ${esc(name(c))}</small>` : ""}${x.friday ? `<small class="combo">📅 ${esc(t("friOnly"))}</small>` : ""}<small>${lbp(lineUnit(l))}</small></div>
      <div class="qty"><button type="button" data-q="-1" data-key="${esc(l.key)}" aria-label="−">−</button><output>${l.qty}</output><button type="button" data-q="1" data-key="${esc(l.key)}" aria-label="+" ${l.qty >= MAX ? "disabled" : ""}>+</button></div></div>`; }).join("");
    // Empty tray: a friendly empty state instead of a live-looking green button and "Total 0".
    $("#emptyCart").hidden = n > 0; $("#checkout").hidden = !n; $("#sendBtn").disabled = !n; $("#cart .sheet-foot").hidden = !n;
    $("#cartTotal").textContent = lbp(total());
    $$("#checkout .seg button").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.mode === S.mode)));
    $("#addrField").hidden = S.mode !== "delivery";
    renderLight();
  }
  $("#cartLines").addEventListener("click", (e) => {
    const b = e.target.closest("[data-q]"); if (!b) return;
    const l = S.cart.find((x) => x.key === b.dataset.key); if (!l) return;
    l.qty = Math.min(MAX, l.qty + +b.dataset.q); S.cart = S.cart.filter((x) => x.qty > 0); save("tp.cart", S.cart); renderCart(); refresh(l.id);
  });
  $("#emptyGo").addEventListener("click", () => { closeDlg($("#cart")); setTimeout(toMenu, 260); });
  $$("#checkout .seg button").forEach((b) => b.addEventListener("click", () => { S.mode = b.dataset.mode; save("tp.mode", S.mode); renderCart(); }));
  const openCart = () => { if (!S.data) return; renderCart(); openDlg($("#cart")); };
  $("#orderBar").addEventListener("click", openCart);
  $("#bagBtn").addEventListener("click", openCart);
  // The order message: every line must be clear to the kitchen. Arabic name + English (or the other way round in English),
  // the section when two dishes share a name, combo in the message language, no nested brackets, bidi-isolated mixes.
  const iso = (s) => `⁨${s}⁩`;
  const flat = (s) => String(s || "").replace(/\s*\(([^)]*)\)/g, " - $1").trim();
  function waLine(l) {
    const x = S.byId.get(l.id), c = l.combo && comboById(l.combo), sec = !x.deal && x.twin ? secOf(x) : null;
    const ar = x.ar + (sec ? ` - ${sec.ar}` : ""), en = flat(x.en) + (sec && x.en ? ` - ${sec.en}` : "");
    const main = S.lang === "ar" ? `${iso(ar)}${en ? ` (${iso(en)})` : ""}` : `${iso(en || ar)}${en ? ` (${iso(ar)})` : ""}`;
    const extra = (c ? ` + ${iso(S.lang === "ar" ? c.ar : c.en)}` : "") + (x.friday ? ` [${t("friLine")}]` : "");
    return `• ${l.qty}× ${main}${extra} · ${lbp(lineUnit(l) * l.qty)}`;
  }
  let sentAt = 0;
  $("#sendBtn").addEventListener("click", () => {
    if (!S.cart.length) return;
    const b = branch(); if (!b) { closeDlg($("#cart")); return openBranches(); }
    const nm = $("#cName").value.trim(), addr = $("#cAddr").value.trim(), note = $("#cNote").value.trim();
    if (!nm) { toast(t("needName")); $("#cName").focus(); return; }
    if (S.mode === "delivery" && !addr) { toast(t("needAddr")); $("#cAddr").focus(); return; }
    if (Date.now() - sentAt < 1500) return; // a double tap opens WhatsApp once
    sentAt = Date.now();
    const w = T[S.lang].wa;
    const br = S.lang === "ar" ? `${b.ar} (${iso(b.en)})` : `${b.en} (${iso(b.ar)})`;
    const msg = [w.hi, `${w.branch}: ${br}`, "", ...S.cart.map(waLine), "", `${w.type}: ${S.mode === "delivery" ? w.del : w.pick}`, `${w.name}: ${iso(nm)}`, S.mode === "delivery" ? `${w.addr}: ${iso(addr)}` : "", note ? `${w.note}: ${iso(note)}` : "", `${w.total}: ${lbp(total())}`].filter((x, k, a) => x || a[k - 1]).join("\n");
    save("tp.customer", { nm, addr });
    window.open(`https://wa.me/${b.wa}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  });
  const cust = load("tp.customer", {}); $("#cName").value = cust.nm || ""; $("#cAddr").value = cust.addr || "";

  // ---------- Dialogs + the Back button ----------
  // Each open sheet gets a history entry, so Back closes it instead of leaving the site. Closing it any other way
  // (×, Escape, backdrop, Add) consumes that entry again; a sheet opened while that Back is on its way waits for it.
  const stack = []; let backPending = 0, queued = null;
  if (history.state?.sheet) history.replaceState(null, "");
  function openDlg(d) {
    if (!d.open) d.showModal();
    if (stack.includes(d.id)) return;
    stack.push(d.id);
    if (backPending) queued = d.id; else history.pushState({ sheet: d.id }, "");
  }
  function closeDlg(d, fromPop) {
    if (!d.open || d.classList.contains("closing")) return;
    const i = stack.lastIndexOf(d.id); if (i >= 0) stack.splice(i, 1);
    if (!fromPop) { if (queued === d.id) queued = null; else if (history.state?.sheet === d.id) { backPending++; history.back(); } }
    if (reduce) { d.close(); return; }
    d.classList.add("closing"); setTimeout(() => { d.classList.remove("closing"); d.close(); }, 240);
  }
  addEventListener("popstate", () => {
    if (backPending) { backPending--; if (!backPending && queued) { history.pushState({ sheet: queued }, ""); queued = null; } return; }
    const id = stack[stack.length - 1]; if (!id) return;
    if (id === "branchSheet") S.pending = null;
    closeDlg(document.getElementById(id), true);
  });
  $$("dialog").forEach((d) => {
    d.addEventListener("cancel", (e) => { e.preventDefault(); if (d.id === "branchSheet") S.pending = null; closeDlg(d); });
    d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) { if (d.id === "branchSheet") S.pending = null; closeDlg(d); } });
  });
  addEventListener("scroll", () => requestAnimationFrame(() => {
    $("#topbar").classList.toggle("solid", scrollY > 30);
    $("#menuBar").classList.toggle("stuck", $("#menuBar").getBoundingClientRect().top <= 68);
  }), { passive: true });

  applyStatic();
  boot().catch(failed);
})();
