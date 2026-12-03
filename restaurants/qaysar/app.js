/* Al Qaysar · "Caesar's Table": royal menu, offers as royal decrees, WhatsApp ordering.
 * Menu: data/menu.json (refresh: node tools/update-menu.js). Names: data/menu-i18n.json.
 */
(() => {
  "use strict";

  // ---------- Config (confirm with Al Qaysar before going live) ----------
  const WHATSAPP = "96170999321"; // main phone on their menu page; confirm it is on WhatsApp
  // Dishes the chef "recommends" on the hero plate (IDs from data/menu.json). Pick ones with clean photos.
  const CHEF_PICKS = ["290", "444", "466", "115", "745", "307"];
  const WHO = ["all", "me", "two", "family", "party"];
  const CROWNS = { all: 0, me: 1, two: 2, family: 3, party: 4 };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const T = {
    en: {
      tag: "Chiyah · Beirut", h1a: "Food fit", h1b: "for a Caesar.",
      sub: "Charcoal grills, shawarma, broasted and clay-pot specials, served like royalty in Chiyah.",
      chefPick: "The Caesar's pick", seeOffers: "Royal decrees", seeMenu: "The menu", where: "Old Saida Road, Chiyah",
      decreeKicker: "By order of Al Qaysar", decreesTitle: "Royal Decrees", offersSub: (n, lo, hi) => `${n} offers, from ${lo} to ${hi}.`,
      who: { all: "All", me: "The king alone", two: "King & queen", family: "Royal family", party: "Gathering of kings" },
      decree: "Royal decree", bigDecree: "The great decree", addOrder: "+ Add to order",
      menuKicker: "The Caesar's menu", menuTitle: "From the royal kitchen", searchPh: "Search shawarma, broasted, grills…", noMatch: "Nothing found. Try “taouk” or “crispy”.",
      add: "Add", added: (n) => `${n} added to your order`, yourOrder: "Your order", emptyCart: "Your table is empty. The kitchen awaits your orders.",
      delivery: "Delivery", pickup: "Pick up", name: "Your name", addressLbl: "Address", addressPh: "Area, street, building, floor", note: "Note", notePh: "Extra garlic, no pickles…",
      payNote: "Pay cash on delivery, or with Whish Money on +961 70 678 929.", total: "Total", sendWa: "Send order on WhatsApp", needName: "Add your name", needAddr: "Add your address for delivery",
      findTitle: "Dine like a Caesar", address: "Old Saida Road, next to Mar Mkhayel Church, Chiyah", directions: "Directions", call: "Call",
      whish: "Delivery all over Beirut · Pay with Whish Money", foot: "Al Qaysar · Best Lebanese Bite · Prices in USD",
      wa: { hi: "Hello Al Qaysar! New order:", type: "Order type", del: "Delivery", pick: "Pick up", name: "Name", addr: "Address", note: "Note", total: "Total" },
    },
    ar: {
      tag: "الشياح · بيروت", h1a: "الأكل هون", h1b: "بيحكي.",
      sub: "مشاوي عالفحم، شاورما، بروستد وفخارات، منقدّمها متل الملوك بالشياح.",
      chefPick: "اختيار القيصر", seeOffers: "المراسيم الملكية", seeMenu: "المنيو", where: "طريق صيدا القديمة، الشياح",
      decreeKicker: "بأمر من القيصر", decreesTitle: "مراسيم ملكية", offersSub: (n, lo, hi) => `${n} عرض، من ${lo} لـ ${hi}.`,
      who: { all: "الكل", me: "الملك وحدو", two: "الملك والملكة", family: "العيلة المالكة", party: "لمّة الملوك" },
      decree: "مرسوم ملكي", bigDecree: "المرسوم الكبير", addOrder: "+ زيد عالطلب",
      menuKicker: "منيو القيصر", menuTitle: "من المطبخ الملكي", searchPh: "ابحث: شاورما، بروستد، مشاوي…", noMatch: "ما لقينا شي. جرّب «طاووق» أو «كرسبي».",
      add: "زيد", added: (n) => `انزاد ${n} عطلبك`, yourOrder: "طلبك", emptyCart: "طاولتك فاضية. المطبخ ناطر أوامرك.",
      delivery: "توصيل", pickup: "استلام", name: "اسمك", addressLbl: "العنوان", addressPh: "المنطقة، الشارع، البناية، الطابق", note: "ملاحظة", notePh: "ثوم زيادة، بلا كبيس…",
      payNote: "الدفع كاش عند التوصيل، أو عبر Whish Money على ‎+961 70 678 929.", total: "المجموع", sendWa: "ابعت الطلب عالواتساب", needName: "زيد اسمك", needAddr: "زيد عنوانك للتوصيل",
      findTitle: "تعشّى متل القيصر", address: "طريق صيدا القديمة، حد كنيسة مار مخايل، الشياح", directions: "الطريق", call: "اتصل",
      whish: "توصيل لكل بيروت · ادفع عبر Whish Money", foot: "مطعم القيصر · أطيب لقمة لبنانية · الأسعار بالدولار",
      wa: { hi: "مرحبا مطعم القيصر! طلب جديد:", type: "نوع الطلب", del: "توصيل", pick: "استلام", name: "الاسم", addr: "العنوان", note: "ملاحظة", total: "المجموع" },
    },
  };

  // ---------- State ----------
  const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };
  const autoLang = (navigator.language || "").toLowerCase().startsWith("ar") ? "ar" : "en";
  const S = { lang: load("qy.lang", autoLang), cart: load("qy.cart", []), mode: load("qy.mode", "delivery"), who: "all", q: "", data: null, names: { sections: {}, items: {} }, byId: new Map() };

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
  // Their offer photos are price posters (old LBP prices printed on them): offers show the clean photo
  // of the matching dish instead ("photo" in menu-i18n.json); dishes with only a poster show the crown.
  const imgOf = (i) => { const p = N(i).photo && S.byId.get(N(i).photo); if (p && p.img) return p.img; return N(i).photo || N(i).poster ? null : i.img; };
  const CROWN = '<svg viewBox="0 0 64 44" aria-hidden="true"><use href="#crown"/></svg>';
  const ph = (i) => (imgOf(i) ? `<div class="ph"><img src="${esc(imgOf(i))}" alt="" loading="lazy" /></div>` : `<div class="ph noimg">${CROWN}</div>`);
  function toast(m) { const el = $("#toast"); el.textContent = m; el.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("show"), 2000); }
  const vibrate = (ms) => { try { navigator.vibrate?.(ms); } catch { /* not supported */ } };

  // ---------- Data ----------
  async function boot() {
    const [data, names] = await Promise.all([fetch("data/menu.json").then((r) => r.json()), fetch("data/menu-i18n.json").then((r) => r.json()).catch(() => null)]);
    S.data = data; if (names) S.names = names;
    for (const s of data.sections) for (const i of s.items) S.byId.set(i.id, { ...i, sec: s });
    S.cart = S.cart.filter((l) => S.byId.has(l.id));
    applyLang();
    startPicks();
  }
  function applyLang() {
    const html = document.documentElement;
    html.lang = S.lang; html.dir = S.lang === "ar" ? "rtl" : "ltr";
    $("#langBtn").textContent = S.lang === "ar" ? "EN" : "ع";
    $$("[data-i18n]").forEach((el) => { const v = t(el.dataset.i18n); if (typeof v === "string") el.textContent = v; });
    $$("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    renderPick(); renderOffers(); renderMenu(); renderCart();
  }
  $("#langBtn").addEventListener("click", () => { S.lang = S.lang === "ar" ? "en" : "ar"; save("qy.lang", S.lang); applyLang(); });

  // ---------- Hero: the Caesar's pick turns on the gold plate ----------
  let pickIdx = 0, pickTimer = null;
  const picks = () => CHEF_PICKS.map((id) => S.byId.get(id)).filter((i) => i && imgOf(i));
  function renderPick() {
    if (!S.data) return;
    const ps = picks(); if (!ps.length) return;
    const plate = $("#plate");
    if (!plate.children.length) plate.innerHTML = ps.map((i, k) => `<img src="${esc(imgOf(i))}" alt="" class="${k === 0 ? "on" : ""}" />`).join("");
    const k = pickIdx % ps.length, i = ps[k];
    $$("img", plate).forEach((im, n) => im.classList.toggle("on", n === k));
    const b = $("#pickBubble"); b.dataset.id = i.id;
    b.innerHTML = `<small>${esc(t("chefPick"))}</small>${esc(name(i))} · <span class="price">${money(i.price)}</span>`;
    b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
  }
  function startPicks() {
    if (reduce) return;
    clearInterval(pickTimer);
    pickTimer = setInterval(() => { if (document.hidden) return; pickIdx++; renderPick(); }, 4200);
  }
  $("#pickBubble").addEventListener("click", (e) => openDish(e.currentTarget.dataset.id));
  $("#plate").addEventListener("click", () => { const id = $("#pickBubble").dataset.id; if (id) openDish(id); });

  // ---------- Royal decrees (offers) ----------
  const offers = () => (S.data.sections.find((s) => s.key === "OFFERS") || { items: [] }).items;
  const crowns = (n) => Array.from({ length: n }, () => CROWN).join("");
  function renderOffers() {
    if (!S.data) return;
    const all = offers(), prices = all.map((i) => i.price);
    $("#offersSub").textContent = t("offersSub", all.length, money(Math.min(...prices)), money(Math.max(...prices)));
    $("#who").innerHTML = WHO.map((k) => { const n = k === "all" ? all.length : all.filter((i) => N(i).who === k).length; return `<button type="button" role="tab" data-who="${k}" aria-selected="${S.who === k}">${crowns(CROWNS[k])} ${esc(t("who")[k])} <i>${n}</i></button>`; }).join("");
    const list = S.who === "all" ? all : all.filter((i) => N(i).who === S.who);
    // The biggest offer with a photo comes first, as "the great decree".
    const lead = [...list].filter((i) => imgOf(i)).sort((a, b) => b.price - a.price)[0];
    const ordered = lead ? [lead, ...list.filter((i) => i !== lead)] : list;
    $("#board").innerHTML = ordered.map((i, k) => scrollHtml(i, i === lead, k)).join("");
  }
  function scrollHtml(i, big, k) {
    const n = countIn(i.id), m = money(i.price), who = N(i).who;
    return `<article class="scroll ${n ? "in-cart" : ""}" data-open="${esc(i.id)}" style="animation-delay:${Math.min(k, 8) * 60}ms">
      ${ph(i)}<div><small>${esc(big ? t("bigDecree") : t("decree"))}</small><b>${esc(name(i))}</b>${desc(i) ? `<p>${esc(desc(i))}</p>` : ""}
      <div class="f"><button type="button" class="add-txt" data-add="${esc(i.id)}">${esc(t("addOrder"))}${n ? `<span class="n">${n}</span>` : ""}</button>${who ? `<span class="feeds">${esc(t("who")[who])}</span>` : ""}</div></div>
      <span class="seal ${m.length > 5 ? "long" : ""}"><b>${m}</b></span></article>`;
  }
  $("#who").addEventListener("click", (e) => { const b = e.target.closest("[data-who]"); if (!b) return; S.who = b.dataset.who; vibrate(8); renderOffers(); });

  // ---------- Menu ----------
  const countIn = (id) => S.cart.filter((l) => l.id === id).reduce((s, l) => s + l.qty, 0);
  const menuSections = () => S.data.sections.filter((s) => s.key !== "OFFERS");
  function dishHtml(i, k) {
    const n = countIn(i.id), sub = desc(i) || alt(i);
    return `<div class="dish ${n ? "in-cart" : ""}" data-open="${esc(i.id)}" style="animation-delay:${Math.min(k, 8) * 30}ms">${ph(i)}
      <div><b>${esc(name(i))}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</div>
      <div class="dish-pr"><span>${money(i.price)}</span><button type="button" class="add" data-add="${esc(i.id)}" aria-label="${esc(t("add"))} ${esc(name(i))}">+${n ? `<span class="n">${n}</span>` : ""}</button></div></div>`;
  }
  function renderMenu() {
    if (!S.data) return;
    const q = S.q.trim().toLowerCase();
    const secs = (q ? S.data.sections : menuSections()).map((s) => ({ s, items: q ? s.items.filter((i) => `${i.raw} ${N(i).en || ""} ${N(i).ar || ""} ${N(i).d_en || ""} ${N(i).d_ar || ""} ${secName(s)}`.toLowerCase().includes(q)) : s.items })).filter((x) => x.items.length);
    $("#cats").innerHTML = menuSections().map((s, k) => `<button type="button" class="cat-chip ${k === 0 ? "on" : ""}" data-go="${esc(s.key)}">${esc(secName(s))}</button>`).join("");
    $("#menuBody").innerHTML = secs.map(({ s, items }) => `<section class="sect" data-sec="${esc(s.key)}">
      <div class="rule"><span>${esc(secName(s))}</span><small>${items.length}</small></div>
      <div class="list">${items.map(dishHtml).join("")}</div></section>`).join("");
    $("#empty").hidden = secs.length > 0;
    observeSections();
  }
  let qT;
  const menuTop = () => $("#menu").getBoundingClientRect().top + scrollY - 40;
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
    scrollTo({ top: el.getBoundingClientRect().top + scrollY - ($("#menuBar").offsetHeight + 70), behavior: reduce ? "auto" : "smooth" });
  });

  // ---------- Dish sheet ----------
  let cur = null, qty = 1;
  function openDish(id) {
    const i = S.byId.get(id); if (!i) return;
    cur = i; qty = 1;
    $("#dishImgWrap").innerHTML = imgOf(i) ? `<img src="${esc(imgOf(i))}" alt="" />` : `<div class="noimg">${CROWN}</div>`;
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
    const o = e.target.closest("[data-open]");
    if (o) openDish(o.dataset.open);
  });
  function add(id, n, fromEl) {
    const i = S.byId.get(id); if (!i) return;
    const l = S.cart.find((x) => x.id === id);
    if (l) l.qty = Math.min(50, l.qty + n); else S.cart.push({ id, qty: n });
    save("qy.cart", S.cart); vibrate(15); fly(fromEl); toast(t("added", name(i)));
    renderCart(); refresh(id); bump();
  }
  function refresh(id) {
    $$(`[data-open="${CSS.escape(id)}"]`).forEach((r) => {
      const n = countIn(id); r.classList.toggle("in-cart", n > 0);
      const b = $("[data-add]", r); if (!b) return;
      b.innerHTML = (b.classList.contains("add-txt") ? esc(t("addOrder")) : "+") + (n ? `<span class="n">${n}</span>` : "");
    });
  }
  // A little gold crown flies to your order.
  function fly(el) {
    if (reduce || !el?.getBoundingClientRect) return;
    const r = el.getBoundingClientRect(), target = ($("#orderBar").hidden ? $("#bagBtn") : $("#obN")).getBoundingClientRect();
    const d = document.createElement("span"); d.className = "fly"; d.innerHTML = CROWN;
    d.style.left = r.left + r.width / 2 - 15 + "px"; d.style.top = r.top + r.height / 2 - 10 + "px"; document.body.appendChild(d);
    const dx = target.left + target.width / 2 - r.left - r.width / 2, dy = target.top + target.height / 2 - r.top - r.height / 2;
    d.animate([{ transform: "scale(1)" }, { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 70}px) scale(1.5) rotate(-12deg)`, offset: 0.5 }, { transform: `translate(${dx}px, ${dy}px) scale(.5)`, opacity: 0.5 }], { duration: 750, easing: "cubic-bezier(.5,0,.3,1)" }).onfinish = () => d.remove();
  }
  function bump() { for (const b of [$("#orderBar"), $("#bagBtn")]) { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); } }
  const total = () => S.cart.reduce((s, l) => s + S.byId.get(l.id).price * l.qty, 0);
  function renderCart() {
    if (!S.data) return;
    const n = S.cart.reduce((s, l) => s + l.qty, 0);
    $("#orderBar").hidden = !n; $("#obN").textContent = n; $("#obP").textContent = money(total());
    $("#bagN").hidden = !n; $("#bagN").textContent = n;
    $("#cartLines").innerHTML = S.cart.map((l) => { const i = S.byId.get(l.id); return `<div class="cl"><div class="th ${imgOf(i) ? "" : "noimg"}">${imgOf(i) ? `<img src="${esc(imgOf(i))}" alt="" />` : CROWN}</div>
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
    $("#topbar").classList.toggle("solid", scrollY > 60);
    $("#menuBar").classList.toggle("stuck", $("#menuBar").getBoundingClientRect().top <= 66);
  }), { passive: true });

  boot().catch((e) => { console.error(e); $("#menuBody").innerHTML = '<p class="empty">Menu failed to load. Please refresh.</p>'; });
})();
