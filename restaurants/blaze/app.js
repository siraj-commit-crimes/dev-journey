/* Blaze redesign demo.
 * Menu, prices, hours and stock come live from Blaze's existing system
 * (/api/menu, proxied by Netlify), so their /staff editor keeps working.
 */
(() => {
  "use strict";

  // ---------- Config ----------
  const MENU_URL = "/api/menu";
  const VERSION_URL = "/api/menu?scope=version";
  const SNAPSHOT_URL = "menu-snapshot.json";
  const DEFAULT_DISCOUNT = 10;
  const MAX_QTY = 50; // same cap in the dish window, quick add and cart
  const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const SPICE = [
    { name: "Mild", flames: "🔥", say: "Mild: all the flavour, none of the regret." },
    { name: "Hot", flames: "🔥🔥", say: "Hot: the classic Nashville kick. You'll sweat a little." },
    { name: "Blazing", flames: "🔥🔥🔥", say: "Blazing: sign a waiver. Keep the honey close." },
  ];
  // Used when the live settings don't list delivery areas (same as Blaze's current site).
  const DEFAULT_AREAS = [
    { id: "beirut", name: "Beirut and surrounding / Hazmieh / Baabda", phone: "96171830272", available: true },
    { id: "maten", name: "Maten / Mansourieh", phone: "96181469388", available: true },
  ];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  // ---------- State ----------
  const state = {
    settings: {},
    categories: [],
    items: new Map(),
    version: null,
    activeFilters: new Set(),
    query: "",
    heat: 1,
    area: load("blaze.area", null),
    cart: load("blaze.cart", []),
  };

  // ---------- Helpers ----------
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function load(k, fallback) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch { return fallback; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }

  function money(n) {
    const cur = state.settings.currency || "USD";
    const v = Math.round((Number(n) || 0) * 100) / 100;
    if (cur === "USD") return "$" + (Number.isInteger(v) ? v : v.toFixed(2));
    return new Intl.NumberFormat("en-US", { style: "currency", currency: cur, currencyDisplay: "code" }).format(v);
  }

  function imageUrl(ref) {
    if (typeof ref !== "string" || !ref) return "img/logo.webp";
    const photo = /^photo:([0-9a-f-]{36})$/i.exec(ref);
    if (photo) return "/api/menu?scope=image&id=" + photo[1];
    if (ref.startsWith("asset:")) return ref === "asset:logo" ? "img/logo.webp" : "img/dishes/" + ref.slice(6) + ".webp";
    if (/^https?:\/\//.test(ref)) return ref;
    return "img/logo.webp";
  }

  // Pricing: an exact copy of Blaze's own site (blaze-menu.com, main bundle).
  // Their site first rebuilds each item's discount from its `discountMode`
  // ("none" | "restaurant" | "percent" | "sale") and IGNORES the stored
  // `noDiscount` / `salePrice` / `discountPercent` fields of other modes
  // (those are leftovers in their data). Then the price is:
  //   noDiscount → base;  sale → salePrice;  else base − pct%, rounded to cents.
  // Option charges are added on top, undiscounted (same as theirs).
  function normalizeItem(it, settings) {
    const m = it.discountMode;
    const base = Number(it.basePrice);
    return {
      ...it,
      name: fixText(it.name),
      description: fixText(it.description),
      basePrice: base,
      noDiscount: m === "none" || (m === "restaurant" && Number(settings.discount) === 0) || (m === "percent" && Number(it.discountPercent) === 0) || (m === "sale" && Number(it.salePrice) === base),
      salePrice: m === "sale" ? Number(it.salePrice) : null,
      discountPercent: m === "percent" ? Number(it.discountPercent) : m === "sale" ? (base ? Math.round(100 * (1 - Number(it.salePrice) / base)) : 0) : Number(settings.discount),
    };
  }
  function discountPct(item) {
    const p = Number(item.discountPercent);
    return Number.isFinite(p) && (p > 0 || (p === 0 && item.discountMode)) ? p : DEFAULT_DISCOUNT;
  }
  function unitPrice(item, optionDelta = 0) {
    const base = Number(item.basePrice || 0), r = Number(optionDelta || 0);
    if (item.noDiscount) return base + r;
    const sale = Number(item.salePrice);
    if (item.salePrice != null && Number.isFinite(sale) && (sale > 0 || (sale === 0 && item.discountMode === "sale"))) return sale + r;
    return Math.round(base * (1 - discountPct(item) / 100) * 100) / 100 + r;
  }
  // Percent off shown on badges (0 when the item isn't discounted).
  const offPct = (item) => (unitPrice(item) < Number(item.basePrice || 0) ? Math.round((1 - unitPrice(item) / Number(item.basePrice)) * 100) : 0);
  // "Best deals": items discounted more than the restaurant-wide discount (e.g. combos, drinks).
  const isBestDeal = (item) => isAvailable(item) && offPct(item) > (Number(state.settings.discount) || 0);

  // Small display fixes for typos in Blaze's menu text (their live data stays as is).
  const TEXT_FIXES = [
    [/\bMiranda\b/g, "Mirinda"],
    [/\bhuge nashville chicken\b/g, "huge Nashville chicken"],
    [/\bwith blaze sauce\b/g, "with Blaze sauce"],
    [/^3 Huge Mozzarella bricks\.$/, "3 huge mozzarella bricks."],
    [/\b4 pickles, and 4 coleslaw\b/, "4 Pickles, and 4 Coleslaw"],
  ];
  function fixText(s) {
    if (typeof s !== "string") return s;
    return TEXT_FIXES.reduce((t, [re, to]) => t.replace(re, to), s);
  }
  const status = (it) => it.status || (it.inStock === false ? "stock" : it.available === false ? "temporary" : "active");
  const isAvailable = (it) => status(it) === "active";
  const groupsOf = (it) => it.groups || (it.options ? [{ id: "legacy", name: "Options", mode: "multiple", min: 0, max: it.options.length, choices: it.options }] : []);
  // Same rule as Blaze's site: meals ask for a spice level unless the item turns it off.
  const hasSpice = (it) => (!!it.isMeal || String(it.id || "").includes("_meal") || it.id === "item_blaze_feast") && it.hasSpiceLevels !== false;

  // ---------- Data ----------
  async function fetchJson(url) {
    const r = await fetch(url, { cache: "no-store" });
    if (!r.ok) throw new Error(url + " " + r.status);
    return r.json();
  }

  async function loadMenu() {
    let data, live = true;
    try { data = await fetchJson(MENU_URL); }
    catch { live = false; data = await fetchJson(SNAPSHOT_URL); }
    const pub = data.published || data;
    state.version = data.version ?? null;
    state.settings = pub.settings || {};
    state.categories = (pub.categories || []).map((c) => ({ ...c, items: (c.items || []).filter((i) => status(i) !== "hidden").map((i) => normalizeItem(i, state.settings)) })).filter((c) => c.items.length);
    state.items = new Map(state.categories.flatMap((c) => c.items.map((i) => [i.id, { ...i, category: c.name }])));
    setSyncNote(live ? "live" : "saved");
    return live;
  }
  function setSyncNote(mode) {
    const note = $("#syncNote");
    note.classList.toggle("offline", mode !== "live");
    note.classList.toggle("failed", mode === "failed");
    note.lastChild.textContent = { live: " Live from the Blaze kitchen", saved: " Showing a saved copy of the menu", failed: " Menu unavailable right now" }[mode];
  }

  function startVersionPolling() {
    setInterval(async () => {
      if (document.hidden) return;
      try {
        const { version } = await fetchJson(VERSION_URL);
        if (version != null && version !== state.version) {
          await loadMenu();
          renderAll();
          toast("Menu just updated by the kitchen 🔥");
        }
      } catch { /* ignore: next tick will retry */ }
    }, 60000);
  }

  // ---------- Hours ----------
  function beirutNow() {
    const tz = state.settings.timeZone || "Asia/Beirut";
    let parts;
    try { parts = new Intl.DateTimeFormat("en-GB", { timeZone: tz, weekday: "long", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date()); }
    catch { parts = new Intl.DateTimeFormat("en-GB", { weekday: "long", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date()); }
    const get = (t) => parts.find((p) => p.type === t)?.value;
    return { day: DAYS.indexOf(get("weekday")), mins: (+get("hour") % 24) * 60 + +get("minute") };
  }
  const toMins = (t) => { const [h, m] = String(t || "0:0").split(":").map(Number); return h * 60 + m; };
  const allDay = (h) => h && h.enabled && h.open === h.close;

  // Blaze's system currently has the default 00:00–00:00 for every day, which
  // looks like "never filled in", so we don't show hours or open/closed until
  // they're real. Once the owner confirms, either fill them in on their /staff
  // page or set them here, e.g. Array(7).fill({ enabled: true, open: "12:00", close: "00:00" }).
  const HOURS_OVERRIDE = null;
  function knownHours() {
    if (HOURS_OVERRIDE) return HOURS_OVERRIDE;
    const h = state.settings.hours;
    if (!Array.isArray(h) || h.length !== 7) return null;
    if (h.every((d) => d && d.enabled && d.open === "00:00" && d.close === "00:00")) return null;
    return h;
  }

  function openState() {
    const hours = knownHours();
    if (!Array.isArray(hours) || hours.length !== 7) return { open: true, label: "Open now" };
    if (hours.every(allDay)) return { open: true, label: "Open now · 24/7" };
    const { day, mins } = beirutNow();
    const today = hours[day], yest = hours[(day + 6) % 7];
    const inRange = (h, m, prevDay) => {
      if (!h || !h.enabled) return false;
      if (allDay(h)) return !prevDay;
      const o = toMins(h.open), c = toMins(h.close);
      if (c > o) return !prevDay && m >= o && m < c;
      return prevDay ? m < c : m >= o; // overnight
    };
    if (inRange(today, mins, false)) return { open: true, label: allDay(today) ? "Open now · all day" : `Open now · until ${today.close}` };
    if (inRange(yest, mins, true)) return { open: true, label: `Open now · until ${yest.close}` };
    for (let i = 0; i < 7; i++) {
      const d = (day + i) % 7, h = hours[d];
      if (!h || !h.enabled) continue;
      if (i === 0 && toMins(h.open) <= mins) continue;
      return { open: false, label: `Closed · opens ${i === 0 ? "" : i === 1 ? "tomorrow " : DAYS[d] + " "}${h.open}` };
    }
    return { open: false, label: "Closed" };
  }

  function renderHours() {
    const hours = knownHours();
    const s = hours ? openState() : null;
    const badge = $("#liveBadge");
    badge.classList.toggle("closed", !!s && !s.open);
    badge.classList.toggle("info", !s);
    const where = areas().filter((a) => a.available !== false).map(shortArea).join(" & ");
    $("#liveText").textContent = state.settings.paused ? "Taking a short break" : s ? s.label : `Delivering in ${where}`;
    $("#findStatus").textContent = s ? s.label : "Order on WhatsApp and we'll confirm your delivery time.";
    $("#findStatus").classList.toggle("open", !!s && s.open);
    $("#hoursWrap").hidden = !hours;
    if (!hours) return;
    const { day } = beirutNow();
    $("#hoursList").innerHTML = DAYS.map((d, i) => {
      const h = hours[i];
      const txt = !h ? "—" : !h.enabled ? "Closed" : allDay(h) ? "Open 24 hours" : `${h.open} – ${h.close}`;
      return `<li class="${i === day ? "today" : ""}"><span>${d}</span><span>${txt}</span></li>`;
    }).join("");
  }

  // ---------- Areas ----------
  const areas = () => (Array.isArray(state.settings.locations) && state.settings.locations.length ? state.settings.locations : DEFAULT_AREAS);
  const areaById = (id) => areas().find((a) => a.id === id && a.available !== false);
  const pin = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>';

  function renderAreas() {
    const html = areas().map((a) => `
      <button type="button" class="area ${state.area === a.id ? "sel" : ""}" data-area="${esc(a.id)}" ${a.available === false ? "disabled" : ""}>
        ${pin}<span><strong>${esc(shortArea(a))}</strong><small>${esc(coverage(a))}</small><small>${a.available === false ? "Currently unavailable" : state.area === a.id ? "Your area ✓" : "Deliver here"}</small></span>
      </button>`).join("");
    $("#areaPicker").innerHTML = html;
    renderLocations();
    const sel = areaById(state.area);
    $("#areaChipName").textContent = sel ? shortArea(sel) : "Choose area";
    $("#cartArea").innerHTML = `<option value="">Choose your area</option>` + areas().filter((a) => a.available !== false).map((a) => `<option value="${esc(a.id)}" ${state.area === a.id ? "selected" : ""}>${esc(shortArea(a))} (${esc(coverage(a))})</option>`).join("");
    const phone = (sel || areas()[0] || {}).phone || state.settings.whatsapp;
    $("#waContact").href = phone ? `https://wa.me/${String(phone).replace(/\D/g, "")}?text=${encodeURIComponent("Hi Blaze!")}` : "#";
  }

  // "Beirut and surrounding / Hazmieh / Baabda" → "Beirut"; coverage → "Beirut and surrounding · Hazmieh · Baabda"
  const shortArea = (a) => (a ? a.name.split("/")[0].trim().split(/\s+/)[0] : "");
  const coverage = (a) => a.name.split("/").map((x) => x.trim()).filter(Boolean).join(" · ");
  function phoneLabel(digits) {
    const d = String(digits).replace(/\D/g, "");
    if (d.startsWith("961") && d.length === 11) return `+961 ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8)}`;
    return "+" + d;
  }
  function renderLocations() {
    const grid = $("#locGrid");
    if (!grid) return;
    grid.innerHTML = areas().map((a, i) => {
      const digits = String(a.phone || state.settings.whatsapp || "").replace(/\D/g, "");
      const off = a.available === false;
      return `<article class="loc reveal ${state.area === a.id ? "sel" : ""}" style="--d:${i * 0.12}s">
        <div class="loc-head"><h3>${esc(shortArea(a))}</h3><span class="loc-tag">${off ? "Unavailable right now" : "Delivery"}</span></div>
        <p class="loc-areas">${esc(coverage(a))}</p>
        ${digits ? `<a class="loc-phone" href="tel:+${digits}">${phoneLabel(digits)}</a>` : ""}
        <div class="loc-actions">
          <button type="button" class="btn btn-fire" data-order-area="${esc(a.id)}" ${off ? "disabled" : ""}>${state.area === a.id ? "Ordering here ✓" : `Order to ${esc(shortArea(a))}`}</button>
          ${digits ? `<a class="btn btn-line" href="https://wa.me/${digits}?text=${encodeURIComponent("Hi Blaze!")}" target="_blank" rel="noopener">WhatsApp</a>` : ""}
        </div>
      </article>`;
    }).join("");
    observeReveals(grid);
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-order-area]");
    if (!b) return;
    setArea(b.dataset.orderArea);
    toast(`Delivering to ${shortArea(areaById(b.dataset.orderArea))} 🛵 Pick your food!`);
    $("#menu").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  });

  function setArea(id) {
    state.area = id || null;
    save("blaze.area", state.area);
    renderAreas();
  }

  // ---------- Menu rendering ----------
  function priceHtml(item) {
    const now = unitPrice(item), was = Number(item.basePrice || 0);
    return `<strong data-v="${now}">${money(now)}</strong>${now < was ? `<s>${money(was)}</s>` : ""}`;
  }
  function badgeHtml(item) {
    if (!isAvailable(item)) return "";
    const pct = offPct(item);
    if (!pct) return "";
    const delay = `style="--wd:${(Math.random() * 4).toFixed(2)}s"`;
    return isBestDeal(item) ? `<span class="badge hot" ${delay}>-${pct}% DEAL</span>` : `<span class="badge" ${delay}>-${pct}%</span>`;
  }
  // Photo, or (for dishes without one, e.g. drinks) a branded red tile with the rooster.
  const hasPhoto = (item) => typeof item.image === "string" && item.image !== "" && item.image !== "asset:logo";
  const mediaImg = (item, lazy = true) => hasPhoto(item)
    ? `<img src="${imageUrl(item.image)}" alt="" ${lazy ? 'loading="lazy"' : ""} />`
    : `<span class="no-photo" aria-hidden="true"><img src="img/logo.webp" alt="" /></span>`;
  // Cards that already played their entrance (and price count-up) don't replay it on search/filter.
  const landed = new Set();
  function cardHtml(item, i) {
    const avail = isAvailable(item);
    const label = status(item) === "stock" ? "Sold out" : "Unavailable";
    const done = landed.has(item.id) || reduceMotion;
    return `
      <article class="card pop ${done ? "in landed" : ""} ${avail ? "" : "sold"}" data-id="${esc(item.id)}" tabindex="${avail ? 0 : -1}" style="--d:${(i % 4) * 0.09}s;--r:${i % 2 ? 4 : -4}deg" aria-label="${esc(item.name)}">
        <div class="card-media">${mediaImg(item)}${badgeHtml(item)}</div>
        <div class="card-body">
          <h4>${esc(item.name)}${hasSpice(item) && avail ? ` <span class="spicy" title="Pick your heat" aria-hidden="true">🔥</span>` : ""}</h4>
          ${item.description ? `<p>${esc(item.description)}</p>` : ""}
          <div class="card-foot">
            <div class="price">${priceHtml(item)}</div>
            ${avail ? `<button class="quick-add" type="button" aria-label="Add ${esc(item.name)}" data-add="${esc(item.id)}">+</button>` : `<span class="sold-tag">${label}</span>`}
          </div>
        </div>
      </article>`;
  }

  function matches(item) {
    const q = state.query.trim().toLowerCase();
    if (q && !(`${item.name} ${item.description || ""} ${item.category}`.toLowerCase().includes(q))) return false;
    const f = state.activeFilters;
    if (f.has("sale") && !isBestDeal(item)) return false;
    if (f.has("meal") && !item.isMeal) return false;
    if (f.has("under10") && unitPrice(item) >= 10) return false;
    return true;
  }

  const slug = (s) => "cat-" + String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-");

  function renderMenu() {
    const body = $("#menuBody");
    let shown = 0;
    const banner = state.settings.paused ? `<p class="banner">Blaze isn't taking orders right now. You can still browse the menu.</p>` : "";
    body.innerHTML = banner + state.categories.map((c) => {
      const items = c.items.map((i) => state.items.get(i.id)).filter(matches);
      if (!items.length) return "";
      shown += items.length;
      return `<section class="cat" id="${slug(c.name)}" data-cat="${esc(c.name)}">
        <div class="cat-title"><h3>${esc(c.name)}</h3><span>${items.length} item${items.length > 1 ? "s" : ""}</span></div>
        <div class="grid">${items.map(cardHtml).join("")}</div>
      </section>`;
    }).join("");
    $("#emptyState").hidden = shown > 0;
    renderTabs();
    observeReveals(body);
    observePops(body);
    attachTilt(body);
    observeCats();
  }

  function renderTabs() {
    const tabs = $("#tabs");
    $$(".tab", tabs).forEach((t) => t.remove());
    $$(".cat", $("#menuBody")).forEach((sec, i) => {
      const b = document.createElement("button");
      b.className = "tab" + (i === 0 ? " active" : "");
      b.type = "button";
      b.role = "tab";
      b.textContent = sec.dataset.cat;
      b.dataset.target = sec.id;
      tabs.appendChild(b);
    });
    requestAnimationFrame(moveInk);
  }

  function moveInk() {
    const active = $(".tab.active");
    const ink = $("#tabInk");
    if (!active) { ink.style.width = "0"; return; }
    ink.style.width = active.offsetWidth + "px";
    ink.style.transform = `translateX(${active.offsetLeft}px)`;
    const tabs = $("#tabs");
    const target = active.offsetLeft - tabs.clientWidth / 2 + active.offsetWidth / 2;
    tabs.scrollTo({ left: target, behavior: reduceMotion ? "auto" : "smooth" });
  }

  let catObserver;
  let tabLock = 0;
  function observeCats() {
    catObserver?.disconnect();
    catObserver = new IntersectionObserver((entries) => {
      if (Date.now() < tabLock) return;
      const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (!vis) return;
      setActiveTab(vis.target.id);
    }, { rootMargin: "-170px 0px -55% 0px" });
    $$(".cat").forEach((s) => catObserver.observe(s));
  }
  function setActiveTab(id) {
    $$(".tab").forEach((t) => t.classList.toggle("active", t.dataset.target === id));
    moveInk();
  }

  function renderCombos() {
    const cat = state.categories.find((c) => /combo|shar/i.test(c.name));
    const items = cat ? cat.items.map((i) => state.items.get(i.id)) : [];
    $("#combos").hidden = !items.length;
    $("#comboGrid").innerHTML = items.map((item, i) => {
      const now = unitPrice(item), was = Number(item.basePrice || 0), saved = Math.round((was - now) * 100) / 100;
      const contents = comboContents(item.description);
      const feeds = feedsOf(item);
      return `
      <article class="combo reveal ${isAvailable(item) ? "" : "sold"}" data-id="${esc(item.id)}" tabindex="0" style="--d:${i * 0.18}s">
        <div class="card-media box">
          ${mediaImg(item)}${badgeHtml(item)}
          <div class="box-door l" aria-hidden="true"><span>BLAZE</span></div>
          <div class="box-door r" aria-hidden="true"><span>BLAZE</span></div>
        </div>
        <div class="combo-body">
          <h4>${esc(feeds ? item.name.replace(FEEDS_RE, "").trim() : item.name)}</h4>
          ${contents.length >= 3
            ? `<ul class="contents" aria-label="What's inside">${contents.map((c, j) => `<li style="--j:${j}">${esc(c)}</li>`).join("")}</ul>`
            : item.description ? `<p>${esc(item.description)}</p>` : ""}
          ${feeds ? `<div class="feeds" aria-label="Feeds ${feeds}">
              <span class="feeds-label">Feeds <b>${feeds}</b></span>
              <span class="people" aria-hidden="true">${Array.from({ length: feeds }, (_, k) => `<i style="--k:${k}"><svg viewBox="0 0 24 24"><circle cx="12" cy="7" r="4.5"/><path d="M3.5 23c0-5.5 3.8-9 8.5-9s8.5 3.5 8.5 9Z"/></svg></i>`).join("")}</span>
            </div>` : ""}
          ${saved > 0.009 ? `<div class="save-meter" style="--pay:${((now / was) * 100).toFixed(1)}%">
              <div class="bar"><span class="pay"></span></div>
              <p><span>You pay ${money(now)}</span><span class="saved">You save <b data-save="${saved}">${money(saved)}</b></span></p>
            </div>` : ""}
          <div class="card-foot">
            <div class="price"><strong class="slam">${money(now)}</strong>${saved > 0.009 ? `<span class="was">${money(was)}<i></i></span>` : ""}</div>
            ${isAvailable(item) ? `<button class="quick-add" type="button" aria-label="Add ${esc(item.name)}" data-add="${esc(item.id)}">+</button>` : ""}
          </div>
        </div>
      </article>`;
    }).join("");
    observeReveals($("#comboGrid"));
    observeCombos();
  }

  // "8 Huge Nashville Tenders, 8 Toasts, 4 Blaze Sauce, …" → list items
  function comboContents(desc) {
    if (!desc) return [];
    return desc.split(/,\s*(?:and\s+)?|\s+and\s+|\s*\+\s*/i).map((s) => s.replace(/\.$/, "").trim()).filter(Boolean).slice(0, 10);
  }
  // How many people a combo feeds: from the name, e.g. "Blaze Duo (2 people)", else from this list.
  const FEEDS_GUESS = {
    item_blaze_takeover: 4, // PLACEHOLDER: not in Blaze's menu data. Confirm with the owner.
  };
  const FEEDS_RE = /\s*\((\d+)\s*(people|persons|pax|ppl)\)/i;
  function feedsOf(item) {
    const m = FEEDS_RE.exec(item.name || "");
    const n = m ? Number(m[1]) : FEEDS_GUESS[item.id];
    return n > 0 && n <= 12 ? n : 0;
  }

  // Counters start when a combo scrolls into view; timings match the CSS sequence.
  let comboObs;
  function observeCombos() {
    const cards = $$("#comboGrid .combo");
    cards.forEach((card) => {
      if (!finePointer || reduceMotion) return;
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--gx", e.clientX - r.left + "px");
        card.style.setProperty("--gy", e.clientY - r.top + "px");
      });
    });
    if (reduceMotion || !("IntersectionObserver" in window)) return;
    comboObs?.disconnect();
    comboObs = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      comboObs.unobserve(e.target);
      const base = (parseFloat(e.target.style.getPropertyValue("--d")) || 0) * 1000;
      const save = $("[data-save]", e.target);
      if (save) countUp(save, Number(save.dataset.save), base + 1700);
    }), { rootMargin: "0px 0px -10% 0px" });
    cards.forEach((c) => comboObs.observe(c));
  }

  // Tilted photo strip under the hero: drifts sideways, speeds up while you scroll,
  // pauses on hover. Tap a dish photo to order it.
  function renderStrip() {
    const seen = new Set();
    const dishes = [...state.items.values()].filter((i) => isAvailable(i) && i.image && (i.isMeal || /combo/i.test(i.category)) && !seen.has(i.image) && seen.add(i.image)).slice(0, 9);
    const shots = [{ src: "img/hero.webp", wide: true }, ...dishes.map((item) => ({ src: imageUrl(item.image), item }))];
    const html = shots.map((s, n) => `<button type="button" class="shot ${s.wide ? "wide" : ""}" ${s.item ? `data-shot="${esc(s.item.id)}"` : "tabindex=\"-1\""} style="--r:${n % 2 ? 2 : -2}deg">
        <img src="${s.src}" alt="${s.item ? esc(s.item.name) : "Blaze tenders, slider and fries"}" loading="lazy" />
        ${s.item ? `<span class="shot-cap">${esc(s.item.name)} <b>${money(unitPrice(s.item))}</b></span>` : ""}
      </button>`).join("");
    $("#stripTrack").innerHTML = html + html.replace(/<button /g, '<button aria-hidden="true" tabindex="-1" '); // doubled for a seamless loop
    stripX = 0;
  }
  let stripX = 0, stripBoost = 0, stripHover = false, stripVisible = false, stripRunning = false;
  function stripLoop() {
    const track = $("#stripTrack");
    if (!stripVisible || reduceMotion) { stripRunning = false; return; }
    stripBoost *= 0.92;
    if (!stripHover) stripX -= 0.6 + stripBoost;
    const half = track.scrollWidth / 2;
    if (half > 0 && -stripX >= half) stripX += half;
    track.style.transform = `translate3d(${stripX}px,0,0)`;
    requestAnimationFrame(stripLoop);
  }
  new IntersectionObserver(([e]) => {
    stripVisible = e.isIntersecting;
    if (stripVisible && !stripRunning) { stripRunning = true; requestAnimationFrame(stripLoop); }
  }).observe($(".strip"));
  $(".strip").addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") stripHover = true; });
  $(".strip").addEventListener("pointerleave", () => { stripHover = false; });
  $("#stripTrack").addEventListener("click", (e) => { const s = e.target.closest("[data-shot]"); if (s) openItem(s.dataset.shot); });

  // Hero sticker, worked out from the menu so it's always true:
  // every meal discounted → "10% OFF ALL MEALS" (+ "SOME EVEN MORE" when some, e.g. combos, get more);
  // only some meals discounted → "15% OFF SELECTED MEALS" (the biggest); none → no sticker.
  function renderSticker() {
    const meals = [...state.items.values()].filter((i) => i.isMeal && isAvailable(i));
    const pcts = meals.map(offPct);
    const min = Math.min(...pcts), max = Math.max(...pcts);
    const el = $("#discountSticker");
    el.hidden = !meals.length || max <= 0;
    if (el.hidden) return;
    const every = min > 0;
    $("#discountValue").textContent = every ? `${min}%` : `${max}%`;
    $("#discountRing").textContent = !every ? "OFF SELECTED MEALS • OFF SELECTED MEALS • "
      : max > min ? "OFF ALL MEALS • SOME EVEN MORE • " : "OFF ALL MEALS • OFF ALL MEALS • ";
  }

  function renderAll() {
    renderSticker();
    renderHours();
    renderAreas();
    renderMenu();
    renderCombos();
    renderStrip();
    renderFloats();
    pruneCart();
    renderCart();
  }

  // ---------- Item sheet ----------
  const sheet = $("#itemSheet");
  let current = null, qty = 1;

  function openItem(id) {
    const item = state.items.get(id);
    if (!item || !isAvailable(item)) return;
    // A tap during the previous sheet's closing animation: finish that close first,
    // so the new sheet doesn't get closed by the old animation.
    finishClose(sheet);
    if (sheet.open) return;
    current = item; qty = 1;
    $("#itemImg").src = hasPhoto(item) ? imageUrl(item.image) : "img/logo.webp";
    $(".sheet-media", sheet).classList.toggle("is-logo", !hasPhoto(item));
    $("#itemTitle").textContent = item.name;
    $("#itemPrice").innerHTML = priceHtml(item);
    $("#itemDesc").textContent = item.description || "";
    $("#itemNotes").value = "";
    $("#itemSpice").innerHTML = hasSpice(item) ? `
      <span class="opt-title">Spice level <small>Pick one</small></span>
      <div class="spice-row">${SPICE.map((s, i) => `<label><input type="radio" name="spice" value="${s.name}" ${i === state.heat ? "checked" : ""} /><span><em>${s.flames}</em>${s.name}</span></label>`).join("")}</div>` : "";
    $("#itemGroups").innerHTML = groupsOf(item).map((g) => {
      const single = g.mode === "single";
      const min = Number(g.min || 0), max = Number(g.max || (single ? 1 : g.choices.length));
      const hint = min > 0 ? `Choose ${min}${max > min ? `–${max}` : ""}` : max < g.choices.length ? `Up to ${max}` : "Optional";
      return `<div class="opt-block" data-group="${esc(g.id)}" data-min="${min}" data-max="${max}">
        <span class="opt-title">${esc(g.name)} <small>${hint}</small></span>
        ${g.choices.map((c) => `<label class="opt ${c.available === false ? "disabled" : ""}">
          <input type="${single ? "radio" : "checkbox"}" name="g_${esc(g.id)}" value="${esc(c.id)}" data-delta="${Number(c.priceDelta) || 0}" data-name="${esc(c.name)}" ${c.available === false ? "disabled" : ""} />
          <span>${esc(c.name)}</span>${Number(c.priceDelta) ? `<em>+ ${money(c.priceDelta)}</em>` : ""}</label>`).join("")}
        <p class="err" hidden></p>
      </div>`;
    }).join("");
    updateSheet();
    openDialog(sheet);
    sheet.querySelector(".sheet-body").scrollTop = 0;
  }

  function selections() {
    const opts = $$("#itemGroups input:checked").map((i) => ({ id: i.value, name: i.dataset.name, priceDelta: Number(i.dataset.delta) }));
    const spice = $("#itemSpice input:checked")?.value || "";
    return { opts, spice, delta: opts.reduce((s, o) => s + o.priceDelta, 0) };
  }

  function updateSheet() {
    if (!current) return;
    let ok = true;
    $$("#itemGroups [data-group]").forEach((g) => {
      const max = +g.dataset.max, min = +g.dataset.min;
      const boxes = $$("input", g), n = boxes.filter((b) => b.checked).length;
      if (boxes[0]?.type === "checkbox") boxes.forEach((b) => { if (!b.checked && !b.closest(".opt").classList.contains("disabled")) b.disabled = n >= max; });
      const err = $(".err", g);
      const bad = n < min;
      err.hidden = !bad; err.textContent = bad ? `Pick at least ${min}` : "";
      if (bad) ok = false;
    });
    const { delta } = selections();
    $("#qtyOut").textContent = qty;
    $("#addTotal").textContent = money(unitPrice(current, delta) * qty);
    const add = $("#addBtn");
    add.classList.toggle("no", !ok);
    add.dataset.ok = ok ? "1" : "";
  }

  $("#itemGroups").addEventListener("change", updateSheet);
  $("#qtyMinus").addEventListener("click", () => { qty = Math.max(1, qty - 1); updateSheet(); });
  $("#qtyPlus").addEventListener("click", () => { qty = Math.min(MAX_QTY, qty + 1); updateSheet(); });
  $("#itemForm").addEventListener("submit", (e) => {
    e.preventDefault();
    // Ignore a second tap while the sheet is already closing (double-tap = one add).
    if (!sheet.open || sheet.classList.contains("closing") || !current) return;
    if (e.submitter?.value === "cancel") return closeDialog(sheet);
    if (!$("#addBtn").dataset.ok) { $("#itemGroups .err:not([hidden])")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    const { opts, spice } = selections();
    const item = current;
    closeDialog(sheet);
    addToCart(item, qty, { opts, spice, notes: $("#itemNotes").value.trim() }, $("#itemImg"));
  });

  // Animated close for dialogs
  function closeDialog(d) {
    if (!d.open || d.classList.contains("closing")) return;
    if (reduceMotion) { d.close(); afterClose(d); return; }
    d.classList.add("closing");
    const inner = d.firstElementChild;
    const token = (d._closeToken = (d._closeToken || 0) + 1);
    const done = () => { if (d._closeToken !== token || !d.classList.contains("closing")) return; d._closeToken++; d.classList.remove("closing"); d.close(); afterClose(d); };
    const onEnd = (e) => { if (e.target === inner) { inner.removeEventListener("animationend", onEnd); done(); } };
    inner.addEventListener("animationend", onEnd);
    d._finish = done;
    setTimeout(() => { inner.removeEventListener("animationend", onEnd); done(); }, 450);
  }
  // Runs synchronously when a dialog closes, so a sheet reopened right away keeps its own history entry.
  function afterClose(d) {
    if (d._histDone) return;
    d._histDone = true;
    if (!d._byBack && history.state?.sheet === d.id) { skipPops++; history.back(); }
    d._byBack = false;
    if (d.contains($("#toast"))) document.body.appendChild($("#toast"));
  }
  // Close right now if a closing animation is still running.
  function finishClose(d) { if (d.classList.contains("closing")) d._finish?.(); }

  // Back button closes the open sheet/cart instead of leaving the site.
  // Each open dialog gets one history entry; closing it by X/Escape/backdrop/Add consumes that entry.
  let skipPops = 0, pendingPush = null;
  function openDialog(d) {
    finishClose(d);
    if (d.open) return;
    d.showModal();
    d._byBack = false;
    d._histDone = false;
    // If our own history.back() is still on its way, push after it lands.
    if (skipPops > 0) pendingPush = d;
    else if (history.state?.sheet !== d.id) history.pushState({ sheet: d.id }, "");
  }
  addEventListener("popstate", () => {
    if (skipPops > 0) {
      skipPops--;
      if (!skipPops && pendingPush) { if (pendingPush.open) history.pushState({ sheet: pendingPush.id }, ""); pendingPush = null; }
      return;
    }
    const open = $$("dialog[open]:not(.closing)");
    const top = open[open.length - 1];
    if (top) { top._byBack = true; closeDialog(top); }
  });
  $$("dialog").forEach((d) => {
    d.addEventListener("cancel", (e) => { e.preventDefault(); closeDialog(d); });
    d.addEventListener("click", (e) => { if (e.target === d) closeDialog(d); });
    // (the close event is async: only a fallback for closes that bypass closeDialog)
    d.addEventListener("close", () => { if (!d.open) afterClose(d); });
  });

  // ---------- Cart ----------
  const lineKey = (id, sel) => [id, sel.spice, sel.opts.map((o) => o.id).sort().join("+"), sel.notes].join("|");

  function addToCart(item, n, sel, fromEl) {
    const key = lineKey(item.id, sel);
    const existing = state.cart.find((l) => l.key === key);
    if (existing) existing.qty = Math.min(MAX_QTY, existing.qty + n);
    else state.cart.push({ key, id: item.id, qty: n, spice: sel.spice, opts: sel.opts, notes: sel.notes });
    save("blaze.cart", state.cart);
    flyToCart(fromEl, imageUrl(item.image));
    renderCart(true);
    celebrate(item.id);
    toast(`${item.name} added ${sel.spice ? "· " + sel.spice : ""}`);
  }

  function quickAdd(id, btn) {
    const item = state.items.get(id);
    if (!item) return;
    // Items with choices (heat, options) open the sheet; simple items go straight in.
    if (hasSpice(item) || groupsOf(item).some((g) => g.choices?.length)) return openItem(id);
    addToCart(item, 1, { opts: [], spice: "", notes: "" }, btn.closest(".card, .combo")?.querySelector("img"));
  }

  function lineCalc(l) {
    const item = state.items.get(l.id);
    if (!item) return null;
    const delta = l.opts.reduce((s, o) => s + (Number(o.priceDelta) || 0), 0);
    const unit = unitPrice(item, delta);
    return { item, unit, total: unit * l.qty, full: (Number(item.basePrice || 0) + delta) * l.qty };
  }

  function pruneCart() {
    const before = state.cart.length;
    state.cart = state.cart.filter((l) => { const it = state.items.get(l.id); return it && isAvailable(it); });
    const removed = state.cart.length !== before;
    // Saved lines with a spice level for a dish that no longer asks for one (e.g. Hot Honey Tenders): drop it, merge duplicates.
    let changed = removed;
    const merged = [];
    for (const l of state.cart) {
      if (l.spice && !hasSpice(state.items.get(l.id))) { l.spice = ""; l.key = lineKey(l.id, { spice: "", opts: l.opts || [], notes: l.notes || "" }); changed = true; }
      const same = merged.find((m) => m.key === l.key);
      if (same) same.qty = Math.min(MAX_QTY, same.qty + l.qty); else merged.push(l);
    }
    state.cart = merged;
    if (changed) save("blaze.cart", state.cart);
    if (removed) toast("Something in your cart just sold out, so we removed it.");
  }

  function renderCart(bump = false) {
    const lines = state.cart.map((l) => ({ l, c: lineCalc(l) })).filter((x) => x.c);
    const count = lines.reduce((s, x) => s + x.l.qty, 0);
    const total = lines.reduce((s, x) => s + x.c.total, 0);
    const full = lines.reduce((s, x) => s + x.c.full, 0);

    const cc = $("#cartCount");
    cc.textContent = count;
    cc.classList.toggle("has", count > 0);
    if (bump) { const b = $("#cartBtn"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); }
    $("#cartBarCount").textContent = count;
    $("#cartBarTotal").textContent = money(total);
    $("#cartBar").hidden = count === 0;

    $("#cartLines").innerHTML = lines.length ? lines.map(({ l, c }) => `
      <div class="line-item" data-key="${esc(l.key)}">
        ${hasPhoto(c.item) ? `<img src="${imageUrl(c.item.image)}" alt="" />` : `<span class="no-photo"><img src="img/logo.webp" alt="" /></span>`}
        <div><h4>${esc(c.item.name)}</h4>
          <p>${[l.spice && "🔥 " + esc(l.spice), l.opts.length && esc(l.opts.map((o) => o.name).join(", ")), l.notes && "“" + esc(l.notes) + "”"].filter(Boolean).join(" · ") || money(c.unit) + " each"}</p></div>
        <div class="line-right"><strong>${money(c.total)}</strong>
          <div class="mini-stepper"><button type="button" data-dec aria-label="One fewer ${esc(c.item.name)}">−</button><span>${l.qty}</span><button type="button" data-inc aria-label="One more ${esc(c.item.name)}" ${l.qty >= MAX_QTY ? "disabled" : ""}>+</button></div></div>
      </div>`).join("") : `<div class="cart-empty"><b>🍗</b><p>Your order is empty.<br />The chicken is getting lonely.</p></div>`;

    $("#cartFoot").hidden = !lines.length;
    $("#cartTotal").textContent = money(total);
    const saved = full - total;
    $("#saveLine").textContent = saved > 0.009 ? `You're saving ${money(saved)} 🎉` : "";
    $("#checkoutBtn").disabled = !!state.settings.paused || !lines.length;
  }

  $("#cartLines").addEventListener("click", (e) => {
    const row = e.target.closest(".line-item");
    if (!row) return;
    const line = state.cart.find((l) => l.key === row.dataset.key);
    if (!line) return;
    if (e.target.closest("[data-inc]")) line.qty = Math.min(MAX_QTY, line.qty + 1);
    else if (e.target.closest("[data-dec]")) line.qty -= 1;
    else return;
    const commit = () => { state.cart = state.cart.filter((l) => l.qty > 0); save("blaze.cart", state.cart); renderCart(); };
    if (line.qty <= 0 && !reduceMotion) { row.classList.add("leaving"); setTimeout(commit, 280); } else commit();
  });

  function buildMessage(area) {
    const lines = state.cart.map((l) => ({ l, c: lineCalc(l) })).filter((x) => x.c);
    const total = lines.reduce((s, x) => s + x.c.total, 0);
    const out = ["Hello Blaze! I'd like to order:", ""];
    lines.forEach(({ l, c }, i) => {
      out.push(`${i + 1}) ${c.item.name} × ${l.qty} — ${money(c.total)}`);
      if (l.spice) out.push(`   Spice: ${l.spice}`);
      if (l.opts.length) out.push(`   Options: ${l.opts.map((o) => o.name).join(", ")}`);
      if (l.notes) out.push(`   Note: ${l.notes}`);
    });
    out.push("", `Total: ${money(total)}${state.settings.taxIncluded ? " (tax included)" : ""}`);
    if (area) out.push(`Delivery area: ${area.name}`);
    const name = $("#cartName").value.trim(), addr = $("#cartAddress").value.trim();
    if (name) out.push(`Name: ${name}`);
    if (addr) out.push(`Address: ${addr}`);
    return out.join("\n");
  }

  let lastSend = 0;
  $("#checkoutBtn").addEventListener("click", () => {
    if (!state.cart.some((l) => lineCalc(l))) { toast("Your order is empty. Add something first 🍗"); return; }
    if (Date.now() - lastSend < 1500) return; // double tap: open WhatsApp once
    const area = areaById($("#cartArea").value);
    if (!area) { $("#cartArea").focus(); toast("Pick your delivery area first 📍"); return; }
    const phone = String(area.phone || state.settings.whatsapp || "").replace(/\D/g, "");
    if (!/^[1-9]\d{7,14}$/.test(phone)) { toast("This area can't take WhatsApp orders right now."); return; }
    save("blaze.customer", { name: $("#cartName").value, address: $("#cartAddress").value });
    lastSend = Date.now();
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(buildMessage(area))}`, "_blank", "noopener");
  });
  $("#cartArea").addEventListener("change", (e) => setArea(e.target.value));

  const drawer = $("#cartDrawer");
  function openCart() { renderCart(); openDialog(drawer); }
  $("#cartBtn").addEventListener("click", openCart);
  $("#cartBar").addEventListener("click", openCart);
  $("#cartClose").addEventListener("click", () => closeDialog(drawer));

  // ---------- Area picker ----------
  const areaSheet = $("#areaSheet");
  $("#areaChip").addEventListener("click", () => openDialog(areaSheet));
  $("#areaClose").addEventListener("click", () => closeDialog(areaSheet));
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-area]");
    if (!b || b.disabled) return;
    setArea(b.dataset.area);
    if (areaSheet.open) { closeDialog(areaSheet); toast("Delivering to " + shortArea(areaById(b.dataset.area)) + " 🛵"); }
  });

  // ---------- Menu interactions ----------
  document.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) { e.stopPropagation(); quickAdd(add.dataset.add, add); return; }
    const card = e.target.closest(".card[data-id], .combo[data-id]");
    if (card) openItem(card.dataset.id);
    const tab = e.target.closest(".tab");
    if (tab) jumpTo(tab.dataset.target);
  });
  document.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches?.(".card[data-id], .combo[data-id]")) { e.preventDefault(); openItem(e.target.dataset.id); }
  });

  // Phones: the search box shares its row with the filters, so keep the hint short.
  if (matchMedia("(max-width: 600px)").matches) $("#search").placeholder = "Search menu";
  let searchT, userFiltered = false;
  $("#search").addEventListener("input", (e) => {
    clearTimeout(searchT);
    searchT = setTimeout(() => { state.query = e.target.value; userFiltered = true; renderMenu(); }, 120);
  });
  $("#chips").addEventListener("click", (e) => {
    const c = e.target.closest(".chip");
    if (!c) return;
    const f = c.dataset.filter;
    state.activeFilters.has(f) ? state.activeFilters.delete(f) : state.activeFilters.add(f);
    c.classList.toggle("on");
    userFiltered = true;
    renderMenu();
  });

  // Tab jump: land the section heading just under the sticky tabs, whichever way we scroll.
  // The header is tucked away for the jump (it would otherwise reappear when scrolling up
  // and cover the heading); scrolling up by hand brings it back as usual.
  let jumpUntil = 0, jumpTarget = null;
  function jumpTo(id) {
    const sec = document.getElementById(id);
    if (!sec) return;
    tabLock = Date.now() + 1200;
    setActiveTab(id);
    const tools = $("#menuTools");
    topbar.classList.add("hide"); document.body.classList.add("nav-hidden");
    const y = sec.getBoundingClientRect().top + scrollY - tools.offsetHeight + 22; // .cat has 34px top padding → heading ~12px under the bar
    jumpTarget = Math.round(Math.min(Math.max(0, y), document.documentElement.scrollHeight - innerHeight));
    jumpUntil = Date.now() + 2500; // safety net if the scroll gets interrupted
    scrollTo({ top: jumpTarget, behavior: reduceMotion ? "auto" : "smooth" });
  }

  // ---------- Heat meter ----------
  const heatSec = $("#heat");
  function setHeat(l) {
    state.heat = l;
    heatSec.dataset.level = l;
    $("#heatRange").value = l;
    $$(".heat-flames span").forEach((s, i) => s.classList.toggle("on", i <= l));
    $$(".heat-labels button").forEach((b) => b.classList.toggle("on", +b.dataset.l === l));
    $("#heatSay").textContent = SPICE[l].say;
    if (l === 2) { const inner = $(".heat-inner"); inner.style.animation = "none"; void inner.offsetWidth; inner.style.animation = ""; }
  }
  $("#heatRange").addEventListener("input", (e) => setHeat(+e.target.value));
  $$(".heat-labels button").forEach((b) => b.addEventListener("click", () => setHeat(+b.dataset.l)));

  // ---------- Motion ----------
  let revealObs;
  function observeReveals(root) {
    if (reduceMotion || !("IntersectionObserver" in window)) { $$(".reveal", root).forEach((el) => el.classList.add("in")); return; }
    revealObs ||= new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); revealObs.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    $$(".reveal:not(.in)", root).forEach((el) => revealObs.observe(el));
  }

  // Cards slap in with a bounce, then their price counts up.
  let popObs;
  function landCard(card) {
    landed.add(card.dataset.id);
    card.classList.add("in");
    const done = () => card.classList.add("landed");
    if (reduceMotion) { done(); return; }
    card.addEventListener("animationend", (e) => { if (e.animationName === "slap") done(); });
    setTimeout(done, 1600);
    const price = card.querySelector(".price strong[data-v]");
    // Prices count up on the first visit only, never while someone is searching or filtering.
    if (price && !userFiltered) countUp(price, Number(price.dataset.v), (parseFloat(getComputedStyle(card).getPropertyValue("--d")) || 0) * 1000 + 250);
  }
  function observePops(root) {
    const cards = $$(".card.pop:not(.in)", root);
    if (reduceMotion || !("IntersectionObserver" in window)) { cards.forEach(landCard); return; }
    popObs ||= new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { popObs.unobserve(e.target); landCard(e.target); } }), { rootMargin: "0px 0px -6% 0px" });
    cards.forEach((c) => popObs.observe(c));
  }
  function countUp(el, value, delay = 0) {
    const dur = 700, start = performance.now() + delay;
    el.textContent = money(0);
    const step = (t) => {
      if (!el.isConnected) return;
      const k = Math.min(1, Math.max(0, (t - start) / dur));
      const eased = 1 - Math.pow(1 - k, 3);
      el.textContent = money(k < 1 ? Math.round(value * eased * 100) / 100 : value);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // Add-to-cart celebration: squish the card, + becomes a tick, sparks burst out.
  function celebrate(id) {
    $$(`.card[data-id="${CSS.escape(id)}"], .combo[data-id="${CSS.escape(id)}"]`).forEach((card) => {
      card.classList.remove("added"); void card.offsetWidth; card.classList.add("added");
      const btn = card.querySelector(".quick-add");
      if (!btn) return;
      btn.classList.add("done");
      btn.textContent = "✓";
      clearTimeout(btn._t);
      btn._t = setTimeout(() => { btn.classList.remove("done"); btn.textContent = "+"; }, 1300);
      const r = btn.getBoundingClientRect();
      if (!reduceMotion && r.width && r.top < innerHeight && r.bottom > 0) burst(r.left + r.width / 2, r.top + r.height / 2);
    });
  }
  function burst(x, y) {
    const bits = ["🔥", "✦", "🔥", "✦", "●", "🔥", "✦", "●", "🔥", "✦", "●", "✦"];
    bits.forEach((ch, i) => {
      const sp = document.createElement("span");
      sp.className = "spark";
      sp.textContent = ch;
      sp.style.left = x + "px"; sp.style.top = y + "px";
      sp.style.color = ["#ffb444", "#ff6a2b", "#dc362e"][i % 3];
      document.body.appendChild(sp);
      const a = (i / bits.length) * Math.PI * 2 + Math.random() * 0.4;
      const d = 50 + Math.random() * 45;
      sp.animate([
        { transform: "translate(-50%,-50%) scale(0.4)", opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d - 20}px)) scale(1.1) rotate(${Math.random() * 180}deg)`, opacity: 1, offset: 0.6 },
        { transform: `translate(calc(-50% + ${Math.cos(a) * d * 1.2}px), calc(-50% + ${Math.sin(a) * d + 10}px)) scale(0.6)`, opacity: 0 },
      ], { duration: 700 + Math.random() * 250, easing: "cubic-bezier(.2,.8,.3,1)" }).onfinish = () => sp.remove();
    });
  }

  function attachTilt(root) {
    if (!finePointer || reduceMotion) return;
    $$(".card", root).forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        if (!card.classList.contains("landed")) return;
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
  }

  function flyToCart(fromEl, src) {
    if (reduceMotion || !fromEl) return;
    const target = $("#cartBar").hidden || innerWidth > 600 ? $("#cartBtn") : $("#cartBar");
    const a = fromEl.getBoundingClientRect(), b = target.getBoundingClientRect();
    const img = document.createElement("img");
    img.src = src; img.className = "flyer"; img.alt = "";
    const sx = a.left + a.width / 2 - 35, sy = a.top + a.height / 2 - 35;
    const dx = b.left + b.width / 2 - 35 - sx, dy = b.top + b.height / 2 - 35 - sy;
    Object.assign(img.style, { left: sx + "px", top: sy + "px" });
    document.body.appendChild(img);
    img.animate([
      { transform: "translate(0,0) scale(1.4)", opacity: 1 },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 120}px) scale(1) rotate(180deg)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.25) rotate(360deg)`, opacity: 0.6 },
    ], { duration: 800, easing: "cubic-bezier(.5,0,.5,1)" }).onfinish = () => img.remove();
  }

  // Header: solid after hero, hides on scroll down
  const topbar = $("#topbar");
  let lastY = scrollY;
  function onScroll() {
    const y = scrollY;
    topbar.classList.toggle("scrolled", y > 40);
    if (jumpTarget !== null && (Math.abs(y - jumpTarget) < 3 || Date.now() > jumpUntil)) { jumpTarget = null; lastY = y; }
    if (jumpTarget === null) {
      const hide = y > 500 && y > lastY + 4 && !document.querySelector("dialog[open]");
      if (hide) { topbar.classList.add("hide"); document.body.classList.add("nav-hidden"); }
      else if (y < lastY - 4 || y < 500) { topbar.classList.remove("hide"); document.body.classList.remove("nav-hidden"); }
    }
    stripBoost = Math.min(14, stripBoost + Math.abs(y - lastY) * 0.06);
    lastY = y;
    if (!reduceMotion) document.documentElement.style.setProperty("--drift", (-y * 0.12).toFixed(1));
    const tools = $("#menuTools");
    tools.classList.toggle("stuck", tools.getBoundingClientRect().top <= 80);
    if (!reduceMotion && y < innerHeight * 1.2) $("#heroVisual").style.translate = `0 ${(y * 0.12).toFixed(1)}px`;
  }
  addEventListener("scroll", () => requestAnimationFrame(onScroll), { passive: true });
  addEventListener("resize", () => requestAnimationFrame(moveInk));

  // Magnetic CTA
  if (finePointer && !reduceMotion) {
    $$("[data-magnetic]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  // Embers in the hero
  function embers() {
    const c = $("#embers");
    if (reduceMotion || !c.getContext) return;
    const ctx = c.getContext("2d");
    let w, h, dpr, parts = [], visible = true, running = false;
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const spawn = (anywhere) => ({ x: Math.random() * w, y: anywhere ? Math.random() * h : h + 10, r: Math.random() * 2.6 + 0.6, vy: Math.random() * 0.8 + 0.35, vx: (Math.random() - 0.5) * 0.4, life: Math.random() * Math.PI * 2, hue: 25 + Math.random() * 25 });
    resize();
    const n = Math.round(Math.min(70, w / 18));
    for (let i = 0; i < n; i++) parts.push(spawn(true));
    const start = () => { if (!running && visible) { running = true; requestAnimationFrame(tick); } };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }).observe(c);
    addEventListener("resize", resize);
    function tick() {
      if (!visible) { running = false; return; }
      ctx.clearRect(0, 0, w, h);
      const ptr = heroPointer;
      for (const p of parts) {
        p.y -= p.vy; p.life += 0.03; p.x += p.vx + Math.sin(p.life) * 0.3;
        // Embers swirl around the cursor
        if (ptr.active) {
          const dx = ptr.x - p.x, dy = ptr.y - p.y, dist = Math.hypot(dx, dy);
          if (dist < 240 && dist > 1) {
            const f = (1 - dist / 240) * 2.2;
            p.x += (-dy / dist) * f + (dx / dist) * f * 0.35;
            p.y += (dx / dist) * f + (dy / dist) * f * 0.35;
          }
        }
        if (p.y < -10) Object.assign(p, spawn(false));
        const a = Math.max(0, Math.min(1, p.y / h)) * 0.9;
        ctx.beginPath();
        ctx.fillStyle = `hsla(${p.hue}, 100%, 65%, ${a})`;
        ctx.shadowColor = `hsla(${p.hue}, 100%, 60%, 1)`;
        ctx.shadowBlur = 10;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    start();
  }

  // ---------- Hero extras ----------
  const heroPointer = { x: 0, y: 0, active: false };
  const hero = $("#hero");

  // Split NASHVILLE and MADE. into letters that wave once, then jiggle on hover.
  function splitHeadline() {
    $$(".hero-title .word:not(.hot):not(.outline)").forEach((w) => {
      w.innerHTML = [...w.textContent].map((ch, i) => `<span class="ch" style="--i:${i}">${esc(ch)}</span>`).join("");
    });
    // Once the words have risen, let letters jump out of their line.
    setTimeout(() => $(".hero-title").classList.add("risen"), 1300);
  }

  // Cursor spotlight, embers attraction, 3D tilt and float parallax.
  function heroPointerFx() {
    if (reduceMotion) return;
    const spot = $("#spotlight");
    let tx = 0, ty = 0, sx = 0, sy = 0, px = 0, py = 0, tpx = 0, tpy = 0, raf = 0;
    const loop = () => {
      sx += (tx - sx) * 0.12; sy += (ty - sy) * 0.12;
      px += (tpx - px) * 0.08; py += (tpy - py) * 0.08;
      spot.style.transform = `translate(${sx}px, ${sy}px)`;
      hero.style.setProperty("--px", px.toFixed(3));
      hero.style.setProperty("--py", py.toFixed(3));
      raf = Math.abs(tx - sx) + Math.abs(ty - sy) + Math.abs(tpx - px) + Math.abs(tpy - py) > 0.2 ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    if (finePointer) {
      hero.classList.add("has-pointer");
      hero.addEventListener("pointermove", (e) => {
        const r = hero.getBoundingClientRect();
        tx = e.clientX - r.left; ty = e.clientY - r.top;
        tpx = (tx / r.width) * 2 - 1; tpy = (ty / r.height) * 2 - 1;
        Object.assign(heroPointer, { x: tx, y: ty, active: true });
        kick();
      });
      hero.addEventListener("pointerleave", () => { heroPointer.active = false; tpx = tpy = 0; kick(); });
    } else {
      // Phones: tilt the device to move the floating food (where the browser allows it).
      addEventListener("deviceorientation", (e) => {
        if (e.gamma == null) return;
        tpx = Math.max(-1, Math.min(1, e.gamma / 30));
        tpy = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
        kick();
      });
    }
  }

  // Floating dish bubbles around the photo; tap one to open it.
  const FLOAT_SPOTS = [
    { x: 10, y: 14, s: 112, depth: 26, dur: 6.5 },
    { x: 94, y: 8, s: 92, depth: -18, dur: 5.2 },
    { x: 4, y: 72, s: 124, depth: 34, dur: 7.1 },
    { x: 62, y: 98, s: 90, depth: -26, dur: 5.8 },
  ];
  const FLOAT_PICKS = ["asset:glazedDonut", "asset:hotHoneyTenders", "asset:loadedNashvilleMac", "asset:mozzarellaSticks", "asset:blazeTakeover", "asset:rulzCookie"];
  function renderFloats() {
    const pool = [...state.items.values()].filter((i) => isAvailable(i) && i.image);
    const picks = FLOAT_PICKS.map((img) => pool.find((i) => i.image === img)).filter(Boolean);
    for (const i of pool) if (picks.length < FLOAT_SPOTS.length && !picks.includes(i)) picks.push(i);
    $("#floats").innerHTML = picks.slice(0, FLOAT_SPOTS.length).map((item, n) => {
      const p = FLOAT_SPOTS[n];
      return `<button type="button" class="float" data-float="${esc(item.id)}" aria-label="${esc(item.name)}"
        style="--x:${p.x}%;top:${p.y}%;--s:${p.s}px;--depth:${p.depth};--dur:${p.dur}s;--delay:${0.9 + n * 0.15}s;--rot:${n % 2 ? 7 : -7}deg">
        <span class="bob"><img src="${imageUrl(item.image)}" alt="" /></span>
        <span class="float-tip">${esc(item.name)} · ${money(unitPrice(item))}</span>
      </button>`;
    }).join("");
  }

  // The rooster: sways, leans with the cursor, squawks (shake + sparks) when tapped.
  $("#mascot").addEventListener("click", (e) => {
    const m = e.currentTarget;
    m.classList.remove("squawk"); void m.offsetWidth; m.classList.add("squawk");
    const r = m.getBoundingClientRect();
    if (!reduceMotion) burst(r.left + r.width * 0.42, r.top + r.height * 0.45);
  });

  // Giant BLAZE footer letters slam up when the footer scrolls into view.
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { $("#footer").classList.add("in"); o.disconnect(); } }, { threshold: 0.25 }).observe($("#footer"));

  $("#floats").addEventListener("click", (e) => { const f = e.target.closest("[data-float]"); if (f) openItem(f.dataset.float); });

  // Toast
  let toastT;
  function toast(msg) {
    const t = $("#toast");
    // Open dialogs sit in the top layer, above everything else: show the toast inside the top one.
    const open = $$("dialog[open]:not(.closing)");
    const host = open[open.length - 1] || document.body;
    if (t.parentElement !== host) host.appendChild(t);
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove("show"), 2400);
  }

  // ---------- Boot ----------
  async function boot() {
    $("#year").textContent = new Date().getFullYear();
    const cust = load("blaze.customer", {});
    $("#cartName").value = cust.name || "";
    $("#cartAddress").value = cust.address || "";
    setHeat(1);
    splitHeadline();
    heroPointerFx();
    embers();
    observeReveals(document);
    onScroll();
    await start();
    setInterval(renderHours, 60000);
  }
  let polling = false;
  async function start() {
    try {
      const live = await loadMenu();
      renderAll();
      if (live && !polling) { polling = true; startVersionPolling(); }
    } catch (err) {
      console.error(err);
      showMenuError();
    }
  }
  // Neither the live menu nor the saved copy loaded: say so plainly, offer a retry.
  function showMenuError() {
    setSyncNote("failed");
    renderHours();
    renderAreas();
    renderCart();
    $("#combos").hidden = true;
    $("#discountSticker").hidden = true;
    $$(".tab", $("#tabs")).forEach((t) => t.remove());
    $("#emptyState").hidden = true;
    $("#menuBody").innerHTML = `<div class="menu-error" role="alert">
        <b aria-hidden="true">🐔</b>
        <h3>The menu didn't load</h3>
        <p>Check your connection and try again. You can still order by WhatsApp.</p>
        <div class="menu-error-actions">
          <button type="button" class="btn btn-fire" id="retryMenu">Try again</button>
          <a class="btn btn-line" href="#find">WhatsApp us</a>
        </div>
      </div>`;
    $("#retryMenu").addEventListener("click", async (e) => {
      e.currentTarget.disabled = true;
      e.currentTarget.textContent = "Loading…";
      await start();
    });
  }
  boot();
})();
