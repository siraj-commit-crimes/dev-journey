/* Food Bae: phone-first ordering with a dating-app wink.
 * Menu: data/menu.json (refresh: node tools/update-menu.js). Banner: data/promo.json.
 */
(() => {
  "use strict";

  // ---------- Config (confirm with Food Bae before going live) ----------
  // Both branches use the WhatsApp number from their current ordering page until they give per-branch numbers.
  const BRANCHES = [
    { id: "chebbak", en: "Furn El Chebbak", ar: "فرن الشباك", note_en: "Delivery & takeaway", note_ar: "توصيل وتيك أواي", wa: "96178848290" },
    { id: "birelabed", en: "Bir El Abed", ar: "بئر العبد", note_en: "Msharafiyi · dine-in, delivery & takeaway", note_ar: "المشرفية · صالة، توصيل وتيك أواي", wa: "96178848290", tel: "96181827087" },
  ];
  const TZ = "Asia/Beirut";
  const FIT_CATS = /fit bae|protein/i;
  const DIP_CATS = /starter|side|loaded|combo|burger|zinger|sandwich|platter|fit/i;
  const EXTRA_CATS = /burger|zinger|sandwich/i;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const T = {
    en: {
      pickBranch: "Pick branch", h1a: "Too good", h1b: "to ghost.", heroSub: "Burgers, zingers, loaded fries and high-protein plates. Tap, match, and slide into our DMs.",
      cantDecide: "Can't decide? Swipe", seeMenu: "Full menu", stickerA: "Crush<br>worthy", againTitle: "Same as last time?", againBtn: "Reorder",
      dealsTitle: "Deals worth committing to", searchPh: "Search burgers, wings, protein…", fitMode: "Fit Bae", fitNote: "High-protein first. Numbers shown where Food Bae lists them.",
      noMatch: "No match. Try “wings” or “protein”.", findTitle: "Where to find bae", footLine: "Too Good To Ghost · High protein since 2019", yourMatches: "Your matches",
      deckHint: "Swipe right to match, left to ghost.", itsAMatch: "It's a match!", you: "You", keepSwiping: "Keep swiping", seeMatches: "See my matches",
      notes: "Notes for the kitchen", notesPh: "No pickles, extra sauce…", addMatch: "Add", delivery: "Delivery", pickup: "Pick up", name: "Your name", address: "Address",
      addressPh: "Area, street, building, floor", total: "Total", slide: "Slide into our DMs", fine: "Opens WhatsApp with your order ready to send.", whichBranch: "Which Food Bae?",
      openUntil: (t) => `Open now · until ${t}`, closedOpens: (t, d) => `Closed · opens ${d ? d + " " : ""}${t}`, tomorrow: "tomorrow",
      dips: "Add a dip", extras: "Make it extra", itemExtras: "Add-ons", optional: "Optional", all: "All", combos: "Combos", burgers: "Burgers", fit: "Fit Bae", sweet: "Sweet",
      added: (n) => `${n} is in your matches 💘`, ghosted: "Ghosted 👻", emptyCart: "No matches yet. Go swipe some food.", items: (n) => `${n} item${n === 1 ? "" : "s"}`,
      deckDone: "You've seen everyone.", deckDoneSub: "Bae is waiting in your matches.", restart: "Swipe again", pickFirst: "Pick a branch first 📍", needAddress: "Add your address for delivery",
      call: "Call", whatsapp: "WhatsApp", hours: (o, c) => `Open every day ${o}–${c}`, protein: (g) => `${g}g protein`, kcal: (k) => `${k} kcal`, spicy: "Spicy", fitTag: "Fit Bae",
      wa: { hi: "Hi Food Bae! New order:", type: "Order type", del: "Delivery", pick: "Pick up", branch: "Branch", total: "Total", name: "Name", addr: "Address", note: "Note", adds: "Add-ons", dips: "Dips", extras: "Extras", closed: (t) => `(Sent while closed; for when you open at ${t})` },
      closedNote: (t) => `We're closed right now. Your order will be seen when we open at ${t}.`, closedConfirm: (t) => `We're closed now; your order will be seen when we open at ${t}. Send anyway?`, needName: "Add your name so we know whose order it is",
      choose: "Choose 1", required: "Required", pickChoice: (g) => `Pick your ${g} first`, fixLine: "Pick your options", goSwipe: "Go swipe", each: (p) => `${p} each`, fitPicks: "Fit Bae picks", menuFail: "The menu didn't load. Check your connection and try again.", tryAgain: "Try again",
      stampYes: "Match", stampNo: "Ghost", prev: "Previous", next: "Next", close: "Close", dismiss: "Dismiss", ghostIt: "Ghost it", details: "Details", fewer: "One less", more: "One more", arrow: "→",
      reorderToast: "Your usual is back in your matches", lookingFor: "Looking for", pairsTitle: "Complete the date", stepHow: "How do you want it?", stepFrom: "From which Food Bae?", stepWho: "Your details", sendWa: "Send order on WhatsApp", ghostedToday: "Ghosted us today 👻", tryInstead: (n) => `Try ${n} instead`, matchDay: "Match day", lastOrder: (s) => s,
      crushes: "Your crushes", crushesSub: "Saved on this phone", faveOn: "Saved to your crushes 💘", faveOff: "Removed from your crushes", faveLabel: "Save as a crush", share: "Send to your bae", shareText: (n, p) => `Thought of you 😏 ${n} (${p}) at Food Bae`, badgeNew: "New", badgeBest: "Best seller", andMore: (n) => `+ ${n} more inside`, combo: "Combo",
      ticker: ["Too good to ghost", "High protein since 2019", "Bae 4 Two", "Crunch Bae", "Wings feast", "Swipe right on dinner"],
    },
    ar: {
      pickBranch: "اختار الفرع", h1a: "طيب لدرجة", h1b: "ما بينترك.", heroSub: "برغر، زنغر، بطاطا محمّلة وأطباق بروتين عالي. اضغط، اعمل ماتش، وابعتلنا عالخاص.",
      cantDecide: "محتار؟ اسحب", seeMenu: "كل المنيو", stickerA: "بيستاهل<br>الكراش", againTitle: "متل آخر مرة؟", againBtn: "رجّع اطلبها",
      dealsTitle: "عروض بتستاهل الالتزام", searchPh: "دوّر: برغر، وينغز، بروتين…", fitMode: "Fit Bae", fitNote: "البروتين العالي أول شي. الأرقام بتبيّن بس وين Food Bae بيذكرها.",
      noMatch: "ما في ماتش. جرّب «wings» أو «protein».", findTitle: "وين تلاقي Bae", footLine: "Too Good To Ghost · بروتين عالي من 2019", yourMatches: "الماتشات تبعك",
      deckHint: "اسحب يمين للماتش، شمال للـ ghost.", itsAMatch: "صار ماتش!", you: "إنت", keepSwiping: "كمّل سحب", seeMatches: "شوف الماتشات",
      notes: "ملاحظات للمطبخ", notesPh: "بلا كبيس، صوص زيادة…", addMatch: "زيد", delivery: "توصيل", pickup: "استلام", name: "اسمك", address: "العنوان",
      addressPh: "المنطقة، الشارع، البناية، الطابق", total: "المجموع", slide: "فوت عالخاص 😉", fine: "بيفتح واتساب والطلب جاهز للإرسال.", whichBranch: "أي فرع؟",
      openUntil: (t) => `فاتحين هلّق · لحد ${t}`, closedOpens: (t, d) => `مسكّرين · منفتح ${d ? d + " " : ""}${t}`, tomorrow: "بكرا",
      dips: "زيد صوص", extras: "زيد إضافات", itemExtras: "إضافات", optional: "اختياري", all: "الكل", combos: "كومبو", burgers: "برغر", fit: "Fit Bae", sweet: "حلو",
      added: (n) => `${n} صار بالماتشات 💘`, ghosted: "باي باي 👻", emptyCart: "ما في ماتشات بعد. روح اسحب شوية أكل.", items: (n) => (n === 1 ? "صنف واحد" : n === 2 ? "صنفين" : n <= 10 ? `${n} أصناف` : `${n} صنف`),
      deckDone: "شفت الكل.", deckDoneSub: "الـ Bae ناطرك بالماتشات.", restart: "اسحب من جديد", pickFirst: "اختار الفرع أول شي 📍", needAddress: "زيد عنوانك للتوصيل",
      call: "اتصل", whatsapp: "واتساب", hours: (o, c) => `مفتوح كل يوم \u2066${o}–${c}\u2069`, protein: (g) => `بروتين ${g}غ`, kcal: (k) => `${k} سعرة`, spicy: "حار", fitTag: "Fit Bae",
      wa: { hi: "مرحبا Food Bae! طلب جديد:", type: "نوع الطلب", del: "توصيل", pick: "استلام", branch: "الفرع", total: "المجموع", name: "الاسم", addr: "العنوان", note: "ملاحظة", adds: "إضافات", dips: "صوصات", extras: "إضافات", closed: (t) => `(انبعت وانتو مسكّرين، لما تفتحوا الساعة ${t})` },
      closedNote: (t) => `نحنا مسكّرين هلّق. منشوف طلبك أول ما نفتح الساعة \u2066${t}\u2069.`, closedConfirm: (t) => `نحنا مسكّرين هلّق، ومنشوف طلبك أول ما نفتح الساعة \u2066${t}\u2069. بتبعتو هيك هيك؟`, needName: "زيد اسمك لنعرف الطلب لمين",
      choose: "اختار واحد", required: "ضروري", pickChoice: (g) => `اختار ${g} أول شي`, fixLine: "اختار الخيارات", goSwipe: "روح اسحب", each: (p) => `\u2066${p}\u2069 للواحد`, fitPicks: "اختيارات Fit Bae", menuFail: "المنيو ما حمّل. تأكد من الإنترنت وجرّب كمان مرة.", tryAgain: "جرّب كمان مرة",
      stampYes: "ماتش", stampNo: "Ghost", prev: "السابق", next: "التالي", close: "سكّر", dismiss: "شيل", ghostIt: "Ghost", details: "التفاصيل", fewer: "واحد أقل", more: "واحد كمان", arrow: "←",
      reorderToast: "طلبك المعتاد رجع عالماتشات", lookingFor: "بدوّر على", pairsTitle: "كمّل الموعد", stepHow: "كيف بدك ياه؟", stepFrom: "من أي فرع؟", stepWho: "معلوماتك", sendWa: "ابعت الطلب عالواتساب", ghostedToday: "مش متوفر اليوم 👻", tryInstead: (n) => `جرّب ${n} بدالو`, matchDay: "يوم الماتش", lastOrder: (s) => s,
      crushes: "الكراشات تبعك", crushesSub: "محفوظين عندك", faveOn: "انحفظ بالكراشات 💘", faveOff: "انشال من الكراشات", faveLabel: "احفظ ككراش", share: "ابعتو للـ bae تبعك", shareText: (n, p) => `تذكرتك 😏 ${n} (${p}) من Food Bae`, badgeNew: "جديد", badgeBest: "الأكثر طلباً", andMore: (n) => `+ ${n} كمان`, combo: "كومبو",
      ticker: ["Too good to ghost", "بروتين عالي من 2019", "Bae 4 Two", "Crunch Bae", "Wings feast", "اسحب يمين عالعشا"],
    },
  };

  // ---------- State ----------
  const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };
  const S = { lang: load("fb.lang", "en"), branch: load("fb.branch", null), cart: load("fb.cart", []), mode: load("fb.mode", "delivery"), last: load("fb.last", null), faves: load("fb.faves", []), badges: {}, fit: false, q: "", menu: null, items: new Map(), promo: null, ar: { dishes: {}, categories: {}, addons: {}, descs: {} } };

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Escape, and wrap Latin runs inside Arabic text in <bdi> so "في ماتش؟ Bae 4 Two هو الحل." keeps its order.
  const iso = (s) => (S.lang === "ar" ? esc(s).replace(/[A-Za-z][A-Za-z0-9'’ ]*[A-Za-z0-9]/g, (m) => `<bdi dir="ltr">${m}</bdi>`) : esc(s));
  const t = (k, ...a) => { const v = T[S.lang][k]; return typeof v === "function" ? v(...a) : v ?? k; };
  const money = (n) => "$" + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, "");
  // Display-only fixes for typos in their menu data (menu.json stays as saved from their page).
  const TYPOS = [[/Guacamoule/g, "Guacamole"], [/caeser/gi, (m) => (m[0] === "C" ? "Caesar" : "caesar")], [/garlic may\./g, "garlic mayo."], [/&(?=\S)/g, "& "], [/\s+([,.])/g, "$1"], [/,(?=\S)/g, ", "], [/^Garden salad$/, "Garden Salad"], [/^Tira-Me-UP$/, "Tira-Me-Up"]];
  const fix = (s) => TYPOS.reduce((x, [re, to]) => x.replace(re, to), String(s ?? ""));
  const tidy = (s) => fix(s === s.toUpperCase() && /[A-Z]{3}/.test(s) ? s.toLowerCase().replace(/(^|[\s(-])([a-z])/g, (m, a, b) => a + b.toUpperCase()) : s);
  const MAXQ = 30;
  // Photos: their "settings" upload is a blank placeholder, so treat it as no photo and show an illustrated tile.
  const hasPhoto = (i) => !!i.img && !/\/uploads\/settings\//.test(i.img);
  const small = (i) => i.img.replace(/_large(\.\w+)$/, "_medium$1"); // 400px square crop from their CDN, ~35% lighter
  const EMOJI = [[/water/i, "💧"], [/laban/i, "🥛"], [/ice tea/i, "🧋"], [/drink|beverage/i, "🥤"], [/chicken/i, "🍗"], [/dessert/i, "🍰"], [/salad/i, "🥗"], [/.*/, "🍔"]];
  const emoji = (i) => EMOJI.find(([re]) => re.test(i.name + " " + i.cat))[1];
  function pic(i, size) {
    if (!hasPhoto(i)) return `<span class="nophoto" role="img" aria-label="${esc(dn(i))}"><span aria-hidden="true">${emoji(i)}</span></span>`;
    const src = size === "sm" ? small(i) : i.img;
    return `<img src="${esc(src)}" alt="${esc(dn(i))}" loading="lazy"${src !== i.img ? ` onerror="this.onerror=null;this.src='${esc(i.img)}'"` : ""} />`;
  }
  // Dish / category / add-on names in the current language (Arabic from data/menu-ar.json).
  const dn = (i) => (S.lang === "ar" && S.ar.dishes[i.id]) || tidy(i.name);
  // Short descriptions we could translate with confidence live in menu-ar.json "descs"; the rest stay English (marked lang="en").
  const ddesc = (i) => (S.lang === "ar" && S.ar.descs[i.id]) || fix(comboInfo(i).desc);
  const descEn = (i) => S.lang === "ar" && !S.ar.descs[i.id];
  const descHtml = (i, tag = "p", cls = "") => (ddesc(i) ? `<${tag}${cls ? ` class="${cls}"` : ""}${descEn(i) ? ' lang="en" dir="ltr"' : ""}>${esc(ddesc(i))}</${tag}>` : "");
  const dnAlt = (i) => (S.lang === "ar" && S.ar.dishes[i.id] ? tidy(i.name) : "");
  const cn = (c) => (S.lang === "ar" && S.ar.categories[c.id]) || tidy(c.name);
  const an = (o) => (S.lang === "ar" && S.ar.addons[o.id]) || fix(o.name);
  const brName = (b) => (S.lang === "ar" ? b.ar : b.en);
  const branchById = (id) => BRANCHES.find((b) => b.id === id);
  // Toast is a manual popover so it shows above open dialogs (top layer); re-shown each time to stay on top.
  function toast(m) {
    const el = $("#toast"); el.textContent = m;
    if (el.showPopover) { try { if (el.matches(":popover-open")) el.hidePopover(); el.showPopover(); } catch { /* not supported */ } }
    el.classList.remove("show"); void el.offsetWidth; el.classList.add("show");
    clearTimeout(toast.t); clearTimeout(toast.h);
    toast.t = setTimeout(() => { el.classList.remove("show"); toast.h = setTimeout(() => { try { el.hidePopover?.(); } catch { /* closed */ } }, 400); }, 2300);
  }
  const vibrate = (ms) => { try { navigator.vibrate?.(ms); } catch { /* not supported */ } };

  // ---------- Language ----------
  function applyLang() {
    const ar = S.lang === "ar";
    document.documentElement.lang = ar ? "ar" : "en";
    document.documentElement.dir = ar ? "rtl" : "ltr";
    $$("[data-i18n]").forEach((el) => { const v = t(el.dataset.i18n); if (typeof v === "string") el.innerHTML = v; });
    $$("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    $$("[data-i18n-aria]").forEach((el) => { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
    $("#langBtn").textContent = ar ? "EN" : "ع";
    $("#langBtn").setAttribute("aria-label", ar ? "English" : "العربية");
    if (S.menu) renderAll();
  }
  $("#langBtn").addEventListener("click", () => { S.lang = S.lang === "ar" ? "en" : "ar"; save("fb.lang", S.lang); applyLang(); });

  // ---------- Status / hours ----------
  function nowBeirut() {
    const p = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "long", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
    const g = (k) => p.find((x) => x.type === k).value;
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    return { day: days.indexOf(g("weekday")), mins: (+g("hour") % 24) * 60 + +g("minute") };
  }
  const toM = (s) => { const [h, m] = String(s).split(":").map(Number); return h * 60 + m; };
  // Open now? and when we next open (Beirut time). null when the menu has no hours.
  function openState() {
    const hrs = (S.menu && S.menu.hours) || [];
    if (!hrs.length) return null;
    const { day, mins } = nowBeirut();
    const today = hrs.find((h) => h.day === day);
    if (!today) { const nx = hrs.find((h) => h.day === (day + 1) % 7); return { open: false, next: nx ? nx.open : "", label: nx ? t("closedOpens", nx.open, t("tomorrow")) : "" }; }
    const o = toM(today.open), c = toM(today.close);
    const open = c > o ? mins >= o && mins < c : mins >= o || mins < c;
    if (open) return { open, next: today.open, label: t("openUntil", today.close) };
    if (mins < o) return { open, next: today.open, label: t("closedOpens", today.open, "") };
    const nx = hrs.find((h) => h.day === (day + 1) % 7) || today;
    return { open, next: nx.open, label: t("closedOpens", nx.open, t("tomorrow")) };
  }
  function renderStatus() {
    const hrs = S.menu.hours || [];
    const el = $("#status");
    if (!hrs.length) { el.hidden = true; return; }
    const st = openState();
    el.hidden = false;
    el.classList.toggle("closed", !st.open);
    $("span", el).textContent = st.label || "";
    const same = hrs.every((h) => h.open === hrs[0].open && h.close === hrs[0].close);
    $("#hours").textContent = same && hrs.length === 7 ? t("hours", hrs[0].open, hrs[0].close) : "";
  }

  // ---------- Data ----------
  async function boot() {
    const [menu, promo, ar] = await Promise.all([fetch("data/menu.json").then((r) => r.json()), fetch("data/promo.json").then((r) => r.json()).catch(() => null), fetch("data/menu-ar.json").then((r) => r.json()).catch(() => null)]);
    S.menu = menu; S.promo = promo; if (ar) S.ar = { dishes: ar.dishes || {}, categories: ar.categories || {}, addons: ar.addons || {}, descs: ar.descs || {} };
    const out = new Set(((promo && promo.soldOut) || []).map(String));
    const bd = (promo && promo.badges) || {};
    (bd.best || []).forEach((id) => { S.badges[String(id)] = "best"; });
    (bd.new || []).forEach((id) => { S.badges[String(id)] = "new"; });
    menu.categories.forEach((c) => c.items.forEach((i) => S.items.set(i.id, { ...i, cat: c.name, catId: c.id, out: out.has(String(i.id)) })));
    S.cart = S.cart.filter((l) => S.items.has(l.id) && !S.items.get(l.id).out);
    S.cart.forEach((l) => { l.qty = Math.min(MAXQ, Math.max(1, +l.qty || 1)); l.opts = l.opts || []; });
    if (!S.branch && S.last && S.last.branch) S.branch = S.last.branch; // remember the branch from last time
    S.faves = S.faves.filter((id) => S.items.has(id));
    applyLang();
    setInterval(() => { renderStatus(); if ($("#cart").open) renderCart(); }, 60000);
    openFromLink();
  }
  function renderAll() {
    renderStatus(); renderTicker(); renderAgain(); renderCrushes(); renderDeals(); renderPromo(); renderCats(); renderMenu(); renderBranches(); renderCart();
    $("#branchName").textContent = S.branch ? brName(branchById(S.branch)) : t("pickBranch");
  }

  function renderTicker() {
    const words = t("ticker").map((w) => `<span>${esc(w)}</span><i>♥</i>`).join("");
    $("#ticker").innerHTML = words + words;
  }

  // ---------- Tags ----------
  function tagsHtml(i, inMenu) {
    const out = [];
    const b = S.badges[i.id];
    if (b === "best") out.push(`<span class="tag badge best">🔥 ${esc(t("badgeBest"))}</span>`);
    if (b === "new") out.push(`<span class="tag badge new">✨ ${esc(t("badgeNew"))}</span>`);
    if (i.protein) out.push(`<span class="tag macro">💪 ${esc(t("protein", i.protein))}</span>`);
    if (i.kcal) out.push(`<span class="tag fit">${esc(t("kcal", i.kcal))}</span>`);
    if (!inMenu && !i.protein && FIT_CATS.test(i.cat)) out.push(`<span class="tag fit">${esc(t("fitTag"))}</span>`);
    if (i.spicy) out.push(`<span class="tag hot">🌶 ${esc(t("spicy"))}</span>`);
    return out.length ? `<div class="tags">${out.join("")}</div>` : "";
  }

  // ---------- Reorder ----------
  // Only dishes that still exist and aren't sold out today come back.
  const againLines = () => (S.last && S.last.lines ? S.last.lines.filter((l) => S.items.has(l.id) && !S.items.get(l.id).out) : []);
  let againOff = false;
  function renderAgain() {
    const lines = againLines(), ok = !againOff && lines.length > 0 && !S.cart.length;
    $("#again").hidden = !ok;
    if (!ok) return;
    $("#againText").textContent = lines.map((l) => `${l.qty}× ${dn(S.items.get(l.id))}`).join(", ");
  }
  $("#againBtn").addEventListener("click", () => {
    const lines = againLines(); if (!lines.length) return;
    S.cart = lines.map((l) => ({ ...l, opts: l.opts || [], qty: Math.min(MAXQ, l.qty), key: l.key || l.id }));
    if (S.last.branch) S.branch = S.last.branch;
    save("fb.cart", S.cart); save("fb.branch", S.branch);
    renderAll(); toast(t("reorderToast")); bumpBar();
  });
  $("#againX").addEventListener("click", () => { againOff = true; $("#again").hidden = true; });

  // ---------- Deals: dating-profile card + receipt of what's inside ----------
  // Short flirty "bio" per combo (our copy, not Food Bae's). Unknown combos fall back to the "Looking for" line.
  const BIOS = {
    en: [[/bae 4 two/i, "Feeds 2 · a sharing kind of person"], [/slay/i, "Solo date, zero regrets"], [/snackzilla/i, "Commitment issues? Have it all"], [/drama/i, "20 wings. No drama. Okay, some"], [/crunch/i, "Crunchy little situationship"]],
    ar: [[/bae 4 two/i, "بيكفي 2 · حدا بيحب يشارك"], [/slay/i, "موعد لحالك، بلا ندم"], [/snackzilla/i, "خايف تلتزم؟ خود كل شي"], [/drama/i, "20 وينغز. بلا دراما. أوكي، شوية"], [/crunch/i, "علاقة مقرمشة"]],
  };
  const bio = (i) => (BIOS[S.lang].find(([re]) => re.test(i.name)) || [0, lookingFor(i)])[1];
  // What's inside, read from the description: "2 burgers or 2 sandwiches, french fries or wedges, 6 chicken wings, …"
  const INSIDE = [
    [/burgers? or (\d+ )?sandwich(es)?/, "🍔", "burger or sandwich", "برغر أو ساندويش"], [/fries or wedges/, "🍟", "fries or wedges", "بطاطا أو ودجز"], [/french fries|fries/, "🍟", "fries", "بطاطا"],
    [/wings?/, "🍗", "chicken wings", "وينغز دجاج"], [/strips?/, "🍗", "crispy strips", "ستريبس مقرمشة"], [/mozzarella/, "🧀", "mozzarella sticks", "أصابع موزاريلا"],
    [/cheddar/, "🧀", "cheddar balls", "كرات شيدر"], [/onion/, "🧅", "onion rings", "حلقات بصل"], [/dips?\b/, "🥣", "dip", "صوص"], [/ketchup/, "🥫", "ketchup", "كاتشب"],
    [/drink/, "🥤", "soft drink", "مشروب غازي"], [/coleslaw/, "🥗", "coleslaw", "كول سلو"], [/bun/, "🍞", "bun", "خبز"], [/burger/, "🍔", "burger", "برغر"], [/sandwich/, "🥪", "sandwich", "ساندويش"],
  ];
  function inside(desc) {
    return String(desc || "").split(".")[0].split(/,\s*|\s*&\s*/).map((x) => x.trim()).filter(Boolean).map((x) => {
      const low = x.toLowerCase(), m = /^(\d+)\s/.exec(low), hit = INSIDE.find(([re]) => re.test(low));
      const label = hit ? (S.lang === "ar" ? hit[3] : hit[2]) : x.replace(/^\d+\s+/, "");
      return { n: m ? m[1] : "1", ic: hit ? hit[1] : "•", t: label };
    });
  }
  function dealCard(i, md) {
    const p = S.promo, ar = S.lang === "ar", list = inside(comboInfo(i).desc), shown = list.slice(0, 4);
    const pill = md ? `⚽ ${(ar && p.kicker_ar) || p.kicker || t("matchDay")}` : (S.badges[i.id] === "best" ? `🔥 ${t("badgeBest")}` : S.badges[i.id] === "new" ? `✨ ${t("badgeNew")}` : t("combo"));
    const line = md ? (ar && p.title_ar) || p.title : bio(i);
    return `<div class="deal ${md ? "md" : ""}" data-open="${esc(i.id)}" role="button" tabindex="0" aria-label="${esc(dn(i))}, ${money(i.price)}">
      <div class="ph">${pic(i)}<div class="bars"><i></i><i></i><i></i></div>
        <span class="pill">${esc(pill)}</span>${heartBtn(i.id)}
        <div class="who"><h3><bdi>${esc(dn(i))}</bdi> <span class="v" aria-hidden="true">✓</span></h3><span class="bio">${iso(line)}</span></div></div>
      <div class="rc">${shown.map((x) => `<div class="li"><b>${esc(x.n)}×</b><span>${x.ic} ${esc(x.t)}</span></div>`).join("")}
        ${list.length > shown.length ? `<span class="more">${esc(t("andMore", list.length - shown.length))}</span>` : ""}
        <div class="foot"><span class="pstamp">${money(i.price)}</span><button type="button" class="go" data-add="${esc(i.id)}" aria-label="${esc(t("addMatch"))} ${esc(dn(i))}">${esc(t("addMatch"))} +</button></div></div>
    </div>`;
  }
  function renderDeals() {
    const cat = S.menu.categories.find((c) => /combo/i.test(c.name));
    const items = cat ? cat.items.map((i) => S.items.get(i.id)).filter((i) => !i.out) : [];
    const p = S.promo, md = p && p.enabled && S.items.get(String(p.dish));
    $("#deals").innerHTML = (md && !md.out ? dealCard(md, true) : "") + items.filter((i) => !(md && !md.out && i.id === md.id)).map((i) => dealCard(i, false)).join("");
    $("#deals").scrollLeft = 0; updArrows();
    $$(".deals [data-scroll]").forEach((b) => b.setAttribute("aria-label", t(b.dataset.scroll > 0 ? "next" : "prev")));
  }

  // Desktop: arrows for the sideways deals row (mouse users can't swipe it)
  function updArrows() {
    const tr = $("#deals"), max = tr.scrollWidth - tr.clientWidth, x = Math.abs(tr.scrollLeft);
    $(".deals").classList.toggle("at-start", x < 4); $(".deals").classList.toggle("at-end", x > max - 4);
  }
  $$(".deals [data-scroll]").forEach((b) => b.addEventListener("click", () => {
    const tr = $("#deals"), card = $(".deal", tr), step = card ? card.offsetWidth + 12 : 300, rtl = S.lang === "ar";
    tr.scrollBy({ left: +b.dataset.scroll * step * (rtl ? -1 : 1) * Math.max(1, Math.floor(tr.clientWidth / step) - 1), behavior: reduce ? "auto" : "smooth" });
  }));
  $("#deals").addEventListener("scroll", () => requestAnimationFrame(updArrows), { passive: true });
  addEventListener("resize", () => requestAnimationFrame(updArrows));

  // ---------- Match-day banner ----------
  function renderPromo() {
    $("#matchday").hidden = true; return; // match day now lives in the deals row
    const p = S.promo, on = p && p.enabled && S.items.has(String(p.dish));
    if (!on) return;
    const ar = S.lang === "ar";
    $("#mdKicker").textContent = (ar && p.kicker_ar) || p.kicker;
    $("#mdTitle").textContent = (ar && p.title_ar) || p.title;
    $("#mdText").textContent = (ar && p.text_ar) || p.text;
  }
  $("#mdCard").addEventListener("click", () => openDish(String(S.promo.dish)));

  // ---------- Menu ----------
  function visibleCats() {
    const q = S.q.trim().toLowerCase();
    let cats = S.menu.categories.map((c) => ({ ...c, items: c.items.map((i) => S.items.get(i.id)) }));
    if (S.fit) {
      // Fit Bae mode: their Fit Bae plates plus anything with listed protein, highest protein first.
      const fit = cats.flatMap((c) => c.items).filter((i) => i.protein || FIT_CATS.test(i.cat));
      fit.sort((a, b) => (b.protein || 0) - (a.protein || 0));
      cats = [{ id: "fit", name: t("fitPicks"), items: fit }];
    }
    if (q) cats = cats.map((c) => ({ ...c, items: c.items.filter((i) => `${tidy(i.name)} ${fix(i.desc)} ${i.cat} ${S.ar.dishes[i.id] || ""} ${S.ar.categories[i.catId] || ""} ${S.ar.descs[i.id] || ""}`.toLowerCase().includes(q)) }));
    return cats.filter((c) => c.items.length);
  }
  const countIn = (id) => S.cart.filter((l) => l.id === id).reduce((s, l) => s + l.qty, 0);
  function rowHtml(i, k) {
    const n = countIn(i.id);
    if (i.out) {
      const alt = [...S.items.values()].find((x) => x.cat === i.cat && !x.out && x.id !== i.id);
      return `<article class="row out">
      <div class="row-img">${pic(i, "sm")}</div>
      <div class="row-body"><span class="ghost-tag">${esc(t("ghostedToday"))}</span><h4>${esc(dn(i))}</h4>
        ${alt ? `<button type="button" class="try" data-open="${esc(alt.id)}">${iso(t("tryInstead", dn(alt)))} <span aria-hidden="true">${t("arrow")}</span></button>` : ""}</div></article>`;
    }
    return `<article class="row pop-in ${n ? "in-cart" : ""}" data-open="${esc(i.id)}" role="button" tabindex="0" aria-label="${esc(dn(i))}, ${money(i.price)}" style="animation-delay:${Math.min(k, 8) * 30}ms">
      ${heartBtn(i.id)}<div class="row-img">${pic(i, "sm")}</div>
      <div class="row-body">
        ${tagsHtml(i, true)}
        <h4>${esc(dn(i))}</h4>${dnAlt(i) ? `<span class="alt-name" lang="en">${esc(dnAlt(i))}</span>` : ""}
        ${descHtml(i)}
        <div class="row-foot"><span class="row-price">${money(i.price)}</span>
          <button type="button" class="add" data-add="${esc(i.id)}" aria-label="${esc(t("addMatch"))} ${esc(dn(i))}">+${n ? `<span class="n">${n}</span>` : ""}</button></div>
      </div>
    </article>`;
  }
  function renderMenu() {
    const cats = visibleCats();
    $("#menuBody").innerHTML = cats.map((c) => `<section class="cat" id="c-${esc(c.id)}" data-cat="${esc(c.id)}">
      <div class="cat-title"><h3>${esc(c.id === "fit" ? c.name : cn(c))}</h3><small>${c.items.length}</small></div>
      <div class="list">${c.items.map(rowHtml).join("")}</div></section>`).join("");
    $("#empty").hidden = cats.length > 0;
    // searching from far down the menu: bring the results (or the "no match" note) up under the search bar
    if (S.q && $("#menuBody").getBoundingClientRect().top < 0) { const y = $("#menu").getBoundingClientRect().top + scrollY - 56; scrollTo({ top: y, behavior: "auto" }); }
    $("#fitNote").hidden = !S.fit;
    observeCats();
  }
  function renderCats() {
    $("#cats").innerHTML = S.menu.categories.map((c, k) => `<button type="button" class="cat-chip ${k === 0 && !S.fit ? "on" : ""}" data-go="${esc(c.id)}">${esc(cn(c))}</button>`).join("");
  }
  let catObs, lockUntil = 0;
  function observeCats() {
    catObs?.disconnect();
    catObs = new IntersectionObserver((es) => {
      if (Date.now() < lockUntil) return;
      const v = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (v) setChip(v.target.dataset.cat);
    }, { rootMargin: "-190px 0px -60% 0px" });
    $$(".cat").forEach((s) => catObs.observe(s));
  }
  function setChip(id) {
    $$(".cat-chip").forEach((b) => b.classList.toggle("on", b.dataset.go === id));
    const a = $(".cat-chip.on"), bar = $("#cats");
    if (a) { const ar = a.getBoundingClientRect(), br = bar.getBoundingClientRect(); const d = ar.left + ar.width / 2 - (br.left + br.width / 2); if (Math.abs(d) > 4) bar.scrollBy({ left: d, behavior: reduce ? "auto" : "smooth" }); }
  }
  $("#cats").addEventListener("click", (e) => {
    const b = e.target.closest("[data-go]"); if (!b) return;
    if (S.fit || S.q) { S.fit = false; S.q = ""; $("#search").value = ""; $("#fitBtn").setAttribute("aria-pressed", "false"); renderMenu(); }
    lockUntil = Date.now() + 900; setChip(b.dataset.go);
    // land the section title just under the sticky menu bar (its height differs in Arabic and when the bar wraps)
    const sec = document.getElementById("c-" + b.dataset.go); if (!sec) return;
    const title = $(".cat-title", sec) || sec, bar = $("#menuBar").getBoundingClientRect();
    const barH = bar.height + parseFloat(getComputedStyle($("#menuBar")).top || 0);
    scrollTo({ top: title.getBoundingClientRect().top + scrollY - barH - 10, behavior: reduce ? "auto" : "smooth" });
  });
  let qT;
  $("#search").addEventListener("input", (e) => { clearTimeout(qT); qT = setTimeout(() => { S.q = e.target.value; renderMenu(); }, 150); });
  $("#fitBtn").addEventListener("click", (e) => {
    S.fit = !S.fit; e.currentTarget.setAttribute("aria-pressed", String(S.fit)); renderMenu();
    if (S.fit) setChip(""); else setChip(S.menu.categories[0].id);
    if (S.fit) $("#menu").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  });

  document.addEventListener("click", (e) => {
    const fv = e.target.closest("[data-fave]");
    if (fv) { e.stopPropagation(); toggleFave(fv.dataset.fave, fv); return; }
    const add = e.target.closest("[data-add]");
    if (add) { e.stopPropagation(); quickAdd(add.dataset.add, add); return; }
    const o = e.target.closest("[data-open]");
    if (o) openDish(o.dataset.open);
  });
  document.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.matches?.(".row[data-open], .crush, .deal")) { e.preventDefault(); openDish(e.target.dataset.open); } });

  // ---------- Crushes (favourites, saved on this phone) ----------
  const isFave = (id) => S.faves.includes(id);
  const heartBtn = (id) => `<button type="button" class="fave ${isFave(id) ? "on" : ""}" data-fave="${esc(id)}" aria-pressed="${isFave(id)}" aria-label="${esc(t("faveLabel"))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2Z"/></svg></button>`;
  function setHeart(b, on) { b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); }
  function toggleFave(id, btn) {
    if (!id) return;
    const on = !isFave(id);
    S.faves = on ? [id, ...S.faves] : S.faves.filter((x) => x !== id);
    save("fb.faves", S.faves);
    $$(`[data-fave="${CSS.escape(id)}"]`).forEach((b) => setHeart(b, on));
    if (on) { hearts(btn, 6); vibrate(15); btn.classList.remove("pulse"); void btn.offsetWidth; btn.classList.add("pulse"); }
    toast(t(on ? "faveOn" : "faveOff"));
    renderCrushes();
  }
  function renderCrushes() {
    const list = S.faves.map((id) => S.items.get(id)).filter(Boolean);
    $("#crushes").hidden = !list.length;
    $("#crushCount").textContent = list.length;
    $("#crushTrack").innerHTML = list.map((i) => `<div class="crush ${i.out ? "out" : ""}" data-open="${esc(i.id)}" role="button" tabindex="0" aria-label="${esc(dn(i))}, ${money(i.price)}">
        <div class="crush-img">${pic(i, "sm")}${heartBtn(i.id)}</div>
        <b>${esc(dn(i))}</b>
        <div class="crush-foot"><span>${money(i.price)}</span>${i.out ? "" : `<button type="button" class="add" data-add="${esc(i.id)}" aria-label="${esc(t("addMatch"))} ${esc(dn(i))}">+</button>`}</div></div>`).join("");
  }

  // ---------- Send to your bae (share a dish with a link that opens it) ----------
  const dishLink = (id) => location.origin + location.pathname + "#dish=" + encodeURIComponent(id);
  async function shareDish() {
    const i = cur; if (!i) return;
    const text = t("shareText", dn(i), money(i.price)), url = dishLink(i.id);
    vibrate(12);
    if (navigator.share) {
      try { await navigator.share({ title: "Food Bae", text, url }); return; } catch (e) { if (e && e.name === "AbortError") return; }
    }
    window.open("https://wa.me/?text=" + encodeURIComponent(text + "\n" + url), "_blank", "noopener");
  }
  $("#shareBtn").addEventListener("click", shareDish);
  function openFromLink() {
    const m = /^#dish=([^&]+)/.exec(location.hash); if (!m) return;
    const id = decodeURIComponent(m[1]);
    history.replaceState(null, "", location.pathname + location.search);
    if (S.items.has(id)) setTimeout(() => openDish(id), 350);
  }

  // ---------- Dish sheet ----------
  // Required choices read from the dish text: combos list "Burgers options: … Sandwiches options: …" after the
  // description, and several dishes say "fries or wedges" etc. These become radio groups instead of run-on text.
  const CHOICE_AR = {
    "Classic cheese burger": "برغر كلاسيك تشيز", "Grilled chicken burger": "برغر دجاج مشوي", "Fried chicken burger": "برغر دجاج مقلي", "Mexican burger": "برغر مكسيكي",
    "Lebanese burger": "برغر لبناني", "Guacamole burger": "برغر غواكامولي", "Chicken caesar burger": "برغر دجاج سيزر", "BBQ chicken sandwich": "ساندويش دجاج باربيكيو",
    "Boneless chicken sandwich": "ساندويش بونلس", "Francisco sandwich": "ساندويش فرانسيسكو", "Chicken sub sandwich": "ساندويش صب دجاج", "Cajun chicken sandwich": "ساندويش دجاج كاجون",
    "Chicken fajita sandwich": "ساندويش فاهيتا دجاج", "Crispy chicken sandwich": "ساندويش كريسبي", "French fries": "بطاطا مقلية", "Wedges": "ودجز", "Rice": "رز", "Fries": "بطاطا مقلية",
    "Mushroom sauce": "صلصة فطر", "Pepper sauce": "صلصة فلفل",
  };
  const CHOICE_G = {
    main: { en: "Your burger or sandwich", ar: "البرغر أو الساندويش", wa_en: "Burger/sandwich", wa_ar: "برغر/ساندويش", short_en: "burger or sandwich", short_ar: "البرغر أو الساندويش" },
    side: { en: "Fries or wedges", ar: "بطاطا أو ودجز", wa_en: "Side", wa_ar: "جنب", short_en: "fries or wedges", short_ar: "البطاطا أو الودجز" },
    rice: { en: "Fries or rice", ar: "بطاطا أو رز", wa_en: "Side", wa_ar: "جنب", short_en: "fries or rice", short_ar: "البطاطا أو الرز" },
    sauce: { en: "Sauce", ar: "الصوص", wa_en: "Sauce", wa_ar: "الصوص", short_en: "sauce", short_ar: "الصوص" },
  };
  const SIMPLE_CHOICES = [
    [/(?:french )?fries or wedges/i, "side", ["French fries", "Wedges"]],
    [/choice of crispy fries or fluffy white rice|rice \(or fries\)/i, "rice", ["Fries", "Rice"]],
    [/choice of creamy mushroom or pepper sauce/i, "sauce", ["Mushroom sauce", "Pepper sauce"]],
  ];
  const comboCache = new Map();
  function comboInfo(i) {
    if (comboCache.has(i.id)) return comboCache.get(i.id);
    const raw = String(i.desc || "");
    const m = /^(.*?)\s*\bBurgers? options:\s*(.*?)\s*\bSandwich(?:es)? options:\s*(.*)$/is.exec(raw);
    const desc = (m ? m[1] : raw).trim(), groups = [];
    if (m) {
      const cap = (x) => fix(x.trim().replace(/^./, (c) => c.toUpperCase()));
      const list = [...m[2].split(/(?<=burger)\s+/i).filter(Boolean).map((v) => ({ v: cap(v), kind: "burgers" })), ...m[3].split(/(?<=sandwich)\s+/i).filter(Boolean).map((v) => ({ v: cap(v), kind: "sandwiches" }))];
      const n = +(/^(\d+)\s+burgers?\s+or/i.exec(desc) || [])[1] || 1;
      for (let k = 1; k <= n; k++) groups.push({ key: n > 1 ? "main" + k : "main", type: "main", num: n > 1 ? k : 0, list });
    }
    for (const [re, type, opts] of SIMPLE_CHOICES) if (re.test(desc)) groups.push({ key: type, type, num: 0, list: opts.map((v) => ({ v })) });
    const info = { desc, groups };
    comboCache.set(i.id, info);
    return info;
  }
  const needsChoice = (i) => comboInfo(i).groups.length > 0;
  const chName = (v) => (S.lang === "ar" && CHOICE_AR[v]) || v;
  const gTitle = (g) => CHOICE_G[g.type][S.lang] + (g.num ? ` ${g.num}` : "");
  const gWa = (key) => { const type = key.replace(/\d+$/, ""), num = key.slice(type.length); return (CHOICE_G[type] || CHOICE_G.main)["wa_" + S.lang] + (num ? " " + num : ""); };
  // Add-ons: which group an add-on belongs to (lines saved before groups existed only have the id).
  const optGroup = (o) => o.g || ((S.menu.addons.dips || []).some((x) => String(x.id) === String(o.id)) ? "dips" : (S.menu.addons.extras || []).some((x) => String(x.id) === String(o.id)) ? "extras" : "own");
  function lineDetails(l, forMsg) {
    const out = (l.ch || []).map((c) => forMsg ? `${gWa(c.g)}: ${chName(c.v)}${S.lang === "ar" && CHOICE_AR[c.v] ? ` (${c.v})` : ""}` : chName(c.v));
    for (const [g, en, ar, wk] of [["dips", "Dip", "صوص", "dips"], ["extras", "Extra", "إضافة", "extras"], ["own", "Add-on", "إضافة", "adds"]]) {
      const list = (l.opts || []).filter((o) => optGroup(o) === g); if (!list.length) continue;
      out.push(`${forMsg ? T[S.lang].wa[wk] : S.lang === "ar" ? ar : en}: ${list.map(an).join(", ")}`);
    }
    return out;
  }
  function optionGroups(i) {
    const g = [];
    if (i.extras.length) g.push({ key: "own", title: t("itemExtras"), list: i.extras });
    if (DIP_CATS.test(i.cat) && S.menu.addons.dips) g.push({ key: "dips", title: t("dips"), list: S.menu.addons.dips });
    if (EXTRA_CATS.test(i.cat) && S.menu.addons.extras) g.push({ key: "extras", title: t("extras"), list: S.menu.addons.extras });
    return g;
  }
  let cur = null, qty = 1, adding = false, replaceKey = null;
  function openDish(id, opt = {}) {
    const i = S.items.get(id); if (!i || i.out) return;
    cur = i; qty = opt.qty || 1; adding = false; replaceKey = opt.replaceKey || null;
    const img = $("#dishImg"), wrap = $("#dishImgWrap");
    wrap.classList.toggle("no-photo", !hasPhoto(i));
    $(".nophoto", wrap)?.remove();
    if (hasPhoto(i)) { img.hidden = false; img.src = i.img; img.alt = dn(i); }
    else { img.hidden = true; img.removeAttribute("src"); wrap.insertAdjacentHTML("afterbegin", pic(i)); }
    $("#dishName").textContent = dn(i); $("#dishAlt").textContent = dnAlt(i);
    $("#dishFave").dataset.fave = i.id; $("#dishFave").setAttribute("aria-label", t("faveLabel")); setHeart($("#dishFave"), isFave(i.id));
    const dd = $("#dishDesc"); dd.textContent = ddesc(i);
    if (descEn(i)) { dd.lang = "en"; dd.dir = "ltr"; } else { dd.removeAttribute("lang"); dd.removeAttribute("dir"); }
    $("#dishTags").innerHTML = tagsHtml(i).replace(/^<div class="tags">|<\/div>$/g, "");
    $("#dishNotes").value = opt.note || "";
    const prev = opt.ch || [];
    const choices = comboInfo(i).groups.map((g) => {
      let kind = "";
      const items = g.list.map((o) => {
        const head = o.kind && o.kind !== kind ? `<span class="opt-sub">${esc(S.lang === "ar" ? (o.kind === "burgers" ? "برغر" : "ساندويش") : o.kind === "burgers" ? "Burgers" : "Sandwiches")}</span>` : "";
        kind = o.kind || kind;
        const on = prev.some((c) => c.g === g.key && c.v === o.v);
        return `${head}<label class="opt"><input type="radio" name="ch-${esc(g.key)}" value="${esc(o.v)}" data-g="${esc(g.key)}" required ${on ? "checked" : ""} /><span>${esc(chName(o.v))}</span></label>`;
      }).join("");
      return `<fieldset class="opt-block choice" data-g="${esc(g.key)}" data-type="${esc(g.type)}"><legend class="opt-title">${esc(gTitle(g))} <small class="req">${esc(t("required"))} · ${esc(t("choose"))}</small></legend><div class="opts">${items}</div></fieldset>`;
    }).join("");
    $("#dishOpts").innerHTML = choices + optionGroups(i).map((g) => `<div class="opt-block"><div class="opt-title">${esc(g.title)} <small>${esc(t("optional"))}</small></div><div class="opts">
      ${g.list.map((o) => `<label class="opt"><input type="checkbox" value="${esc(o.id)}" data-g="${g.key}" data-name="${esc(o.name)}" data-price="${o.price}" /><span>${esc(an(o))} <em><bdi dir="ltr">+${money(o.price)}</bdi></em></span></label>`).join("")}</div></div>`).join("");
    updDish();
    openDlg($("#dish"));
    $(".sheet-body", $("#dish")).scrollTop = 0;
  }
  const picked = () => $$("#dishOpts input[type=checkbox]:checked").map((x) => ({ id: x.value, name: x.dataset.name, price: +x.dataset.price, g: x.dataset.g }));
  const pickedCh = () => $$("#dishOpts input[type=radio]:checked").map((x) => ({ g: x.dataset.g, v: x.value }));
  function updDish() {
    const u = cur.price + picked().reduce((s, o) => s + o.price, 0);
    $("#qOut").textContent = qty; $("#addTotal").textContent = money(u * qty);
    $("#qMinus").disabled = qty <= 1; $("#qPlus").disabled = qty >= MAXQ;
  }
  $("#dishOpts").addEventListener("change", (e) => { e.target.closest(".choice")?.classList.remove("missing"); updDish(); });
  $("#qMinus").addEventListener("click", () => { qty = Math.max(1, qty - 1); updDish(); });
  $("#qPlus").addEventListener("click", () => { qty = Math.min(MAXQ, qty + 1); updDish(); });
  $("#dishForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (adding || $("#dish").classList.contains("closing") || !$("#dish").open) return; // double tap while closing
    const miss = $$("#dishOpts .choice").find((f) => !$("input:checked", f));
    if (miss) {
      const g = comboInfo(cur).groups.find((x) => x.key === miss.dataset.g);
      toast(t("pickChoice", CHOICE_G[g.type]["short_" + S.lang] + (g.num ? ` ${g.num}` : "")));
      miss.classList.remove("missing"); void miss.offsetWidth; miss.classList.add("missing");
      miss.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
      return;
    }
    adding = true;
    if (replaceKey) { S.cart = S.cart.filter((l) => l.key !== replaceKey); replaceKey = null; }
    addToCart(cur.id, qty, picked(), $("#dishNotes").value.trim(), $("#addBtn"), pickedCh());
    closeDlg($("#dish"));
  });
  // The required-choice radios use the browser's own validation too; keep our message instead of the bubble.
  $("#dishForm").addEventListener("invalid", (e) => e.preventDefault(), true);
  $("#dishForm").noValidate = true;
  function quickAdd(id, btn) { const i = S.items.get(id); if (!i || i.out) return; if (needsChoice(i)) { openDish(id); return; } addToCart(id, 1, [], "", btn); }

  // ---------- Cart ----------
  function addToCart(id, n, opts, note, fromEl, ch) {
    ch = ch || [];
    // key stays "id|addons|note" for plain lines (carts saved by earlier versions keep matching); choices are appended
    const key = [id, opts.map((o) => o.id).sort().join("+"), note].join("|") + (ch.length ? "|" + ch.map((c) => c.v).join("/") : "");
    const ex = S.cart.find((l) => l.key === key);
    if (ex) ex.qty = Math.min(MAXQ, ex.qty + n); else S.cart.push(ch.length ? { key, id, qty: Math.min(MAXQ, n), opts, note, ch } : { key, id, qty: Math.min(MAXQ, n), opts, note });
    save("fb.cart", S.cart);
    hearts(fromEl); vibrate(18);
    toast(t("added", dn(S.items.get(id))));
    renderCart(); bumpBar(); refreshRows(id); renderAgain();
  }
  function refreshRows(id) {
    $$(`.row[data-open="${CSS.escape(id)}"]`).forEach((r) => {
      const n = countIn(id); r.classList.toggle("in-cart", n > 0);
      const b = $(".add", r); b.innerHTML = "+" + (n ? `<span class="n">${n}</span>` : "");
    });
  }
  const lineUnit = (l) => S.items.get(l.id).price + l.opts.reduce((s, o) => s + o.price, 0);
  const cartTotal = () => S.cart.reduce((s, l) => s + lineUnit(l) * l.qty, 0);
  // A combo saved before choices existed (or with a list that changed) still needs its burger/side picked.
  const missingChoice = (l) => { const gs = comboInfo(S.items.get(l.id)).groups; return gs.length > 0 && !gs.every((g) => (l.ch || []).some((c) => c.g === g.key)); };
  function bumpBar() { const b = $("#cartBar"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); }
  function renderCart() {
    const count = S.cart.reduce((s, l) => s + l.qty, 0);
    const bar = $("#cartBar");
    bar.hidden = !count; bar.inert = !count; bar.toggleAttribute("aria-hidden", !count);
    $("#cbCount").textContent = count; $("#cbTotal").textContent = money(cartTotal());
    $("#cartSub").innerHTML = count ? `${esc(t("items", count))} · <b class="sub-total">${money(cartTotal())}</b>` : "";
    $("#cartLines").innerHTML = S.cart.length ? S.cart.map((l) => {
      const i = S.items.get(l.id), det = lineDetails(l, false), fixIt = missingChoice(l);
      const sub = [...det, l.note && "“" + l.note + "”", l.qty > 1 && t("each", money(lineUnit(l)))].filter(Boolean).join(" · ");
      return `<div class="cl" data-key="${esc(l.key)}">
        <div class="cl-img">${pic(i, "sm")}</div><div><h4>${esc(dn(i))}</h4>${sub ? `<p>${esc(sub)}</p>` : ""}${fixIt ? `<button type="button" class="fix-line" data-fix="${esc(l.key)}">⚠️ ${esc(t("fixLine"))}</button>` : ""}</div>
        <div class="r"><b>${money(lineUnit(l) * l.qty)}</b><div class="mini"><button type="button" data-d="-1" aria-label="${esc(t("fewer"))}: ${esc(dn(i))}">−</button><span>${l.qty}</span><button type="button" data-d="1" aria-label="${esc(t("more"))}: ${esc(dn(i))}" ${l.qty >= MAXQ ? "disabled" : ""}>+</button></div></div></div>`;
    }).join("")
      : `<div class="cart-empty"><b>💔</b>${esc(t("emptyCart"))}<button type="button" class="btn btn-ink sm" id="emptySwipe">💘 ${esc(t("goSwipe"))}</button></div>`;
    $("#cartFoot").hidden = !S.cart.length;
    renderPairs();
    $("#cartTotal").textContent = money(cartTotal());
    $$(".seg button").forEach((b) => { b.classList.toggle("on", b.dataset.mode === S.mode); b.setAttribute("aria-checked", String(b.dataset.mode === S.mode)); });
    $("#addrField").hidden = S.mode !== "delivery";
    $("#branchPick").innerHTML = BRANCHES.map((b) => `<button type="button" data-br="${b.id}" class="${S.branch === b.id ? "on" : ""}" aria-pressed="${S.branch === b.id}">${esc(brName(b))}</button>`).join("");
    const st = openState();
    $("#closedNote").hidden = !st || st.open;
    if (st && !st.open) $("#closedNote").textContent = t("closedNote", st.next);
  }
  // "Complete the date": suggest a side, a drink and a dessert the order doesn't have yet
  // (a combo counts as having what it includes, e.g. Crunch Bae already comes with a soft drink).
  function renderPairs() {
    const inCart = S.cart.map((l) => S.items.get(l.id));
    const txt = (i) => i.cat + " " + i.name + (/combo/i.test(i.cat) ? " " + comboInfo(i).desc : "");
    const has = (re) => inCart.some((i) => re.test(txt(i)));
    const mains = has(/burger|zinger|sandwich|platter|fit|loaded|combo/i);
    const pick = (re) => [...S.items.values()].filter((i) => !i.out && re.test(i.cat + " " + i.name) && !S.cart.some((l) => l.id === i.id));
    const sug = [];
    if (S.cart.length && mains) {
      if (!has(/fries|wedges|side|starter/i)) sug.push(pick(/^(starters|.*sides).*(french fries|wedges)/i)[0] || pick(/french fries/i)[0]);
      if (!has(/beverage|drink|ice tea|laban|water/i)) sug.push(pick(/soft drink/i)[0]);
      if (!has(/dessert/i)) sug.push(pick(/brownie point/i)[0] || pick(/dessert/i)[0]);
    }
    const list = sug.filter(Boolean).slice(0, 3);
    $("#pairs").hidden = !list.length;
    $("#pairsRow").innerHTML = list.map((i) => `<button type="button" class="pair" data-pair="${esc(i.id)}"><span class="pair-img">${pic(i, "sm")}</span><span><b>${esc(dn(i))}</b><i><bdi dir="ltr">+${money(i.price)}</bdi></i></span></button>`).join("");
  }
  $("#pairsRow").addEventListener("click", (e) => { const b = e.target.closest("[data-pair]"); if (b) addToCart(b.dataset.pair, 1, [], "", b); });

  $("#cartLines").addEventListener("click", (e) => {
    const fx = e.target.closest("[data-fix]");
    if (fx) { const l = S.cart.find((x) => x.key === fx.dataset.fix); if (l) openDish(l.id, { qty: l.qty, note: l.note, ch: l.ch, replaceKey: l.key }); return; }
    if (e.target.closest("#emptySwipe")) { closeDlg($("#cart")); setTimeout(openDeck, reduce ? 0 : 280); return; }
    const b = e.target.closest("[data-d]"); if (!b) return;
    const row = b.closest(".cl"), l = S.cart.find((x) => x.key === row.dataset.key); if (!l || row.classList.contains("leaving")) return;
    l.qty = Math.min(MAXQ, l.qty + +b.dataset.d);
    const done = () => { S.cart = S.cart.filter((x) => x.qty > 0); save("fb.cart", S.cart); renderCart(); refreshRows(l.id); renderAgain(); };
    if (l.qty <= 0 && !reduce) { row.classList.add("leaving"); toast(t("ghosted")); setTimeout(done, 380); } else done();
  });
  $$(".seg button").forEach((b) => b.addEventListener("click", () => { S.mode = b.dataset.mode; save("fb.mode", S.mode); renderCart(); }));
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-br]"); if (!b) return;
    const inSheet = !!b.closest("#branchSheet"); // read before re-rendering replaces the button
    S.branch = b.dataset.br; save("fb.branch", S.branch);
    $("#branchName").textContent = brName(branchById(S.branch));
    renderCart(); renderBranchList();
    if (inSheet) closeDlg($("#branchSheet"));
  });
  function openCart() { renderCart(); openDlg($("#cart")); }
  $("#cartBar").addEventListener("click", openCart);
  let lastSend = 0;
  const mIso = (x) => (S.lang === "ar" ? "\u2066" + money(x) + "\u2069" : money(x)); // keep "$9.50" in order inside Arabic lines
  $("#sendBtn").addEventListener("click", () => {
    if (Date.now() - lastSend < 1500) return; // double tap: open WhatsApp once
    const b = branchById(S.branch);
    if (!b) { toast(t("pickFirst")); $("#branchPick").animate([{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "none" }], { duration: 300 }); return; }
    const fixL = S.cart.find(missingChoice);
    if (fixL) { const g = comboInfo(S.items.get(fixL.id)).groups[0]; toast(t("pickChoice", CHOICE_G[g.type]["short_" + S.lang])); $(`[data-fix="${CSS.escape(fixL.key)}"]`)?.scrollIntoView({ block: "center" }); return; }
    const name = $("#cName").value.trim(), addr = $("#cAddr").value.trim();
    if (!name) { toast(t("needName")); $("#cName").focus(); return; }
    if (S.mode === "delivery" && !addr) { toast(t("needAddress")); $("#cAddr").focus(); return; }
    const st = openState();
    if (st && !st.open && !confirm(t("closedConfirm", st.next))) return;
    lastSend = Date.now();
    const w = T[S.lang].wa, out = [w.hi, ""];
    S.cart.forEach((l, k) => {
      const i = S.items.get(l.id);
      out.push(`${k + 1}) ${tidy(i.name)}${S.lang === "ar" && S.ar.dishes[i.id] ? " / " + S.ar.dishes[i.id] : ""} × ${l.qty} — ${mIso(lineUnit(l) * l.qty)}`);
      lineDetails(l, true).forEach((d) => out.push(`   ${d}`));
      if (l.note) out.push(`   ${w.note}: ${l.note}`);
    });
    out.push("", `${w.total}: ${mIso(cartTotal())}`, `${w.type}: ${S.mode === "delivery" ? w.del : w.pick}`, `${w.branch}: ${brName(b)}${S.lang === "ar" ? ` (${b.en})` : ""}`);
    out.push(`${w.name}: ${name}`);
    if (S.mode === "delivery") out.push(`${w.addr}: ${addr}`);
    if (st && !st.open) out.push("", w.closed(st.next));
    save("fb.customer", { name, addr });
    S.last = { lines: S.cart.map((l) => ({ ...l })), branch: S.branch }; save("fb.last", S.last);
    window.open(`https://wa.me/${b.wa}?text=${encodeURIComponent(out.join("\n"))}`, "_blank", "noopener");
  });

  // ---------- Branches ----------
  function renderBranches() {
    $("#branches").innerHTML = BRANCHES.map((b) => `<div class="branch"><b>${esc(brName(b))}</b><small>${esc(S.lang === "ar" ? b.note_ar : b.note_en)}</small>
      <div class="acts">${b.tel ? `<a href="tel:+${b.tel}">${esc(t("call"))}</a>` : ""}<a class="wa" href="https://wa.me/${b.wa}" target="_blank" rel="noopener">${esc(t("whatsapp"))}</a></div></div>`).join("");
    renderBranchList();
  }
  function renderBranchList() {
    $("#branchList").innerHTML = BRANCHES.map((b) => `<button type="button" data-br="${b.id}" class="${S.branch === b.id ? "on" : ""}" aria-pressed="${S.branch === b.id}"><b>${esc(brName(b))}</b><small>${esc(S.lang === "ar" ? b.note_ar : b.note_en)}</small></button>`).join("");
  }
  $("#branchChip").addEventListener("click", () => openDlg($("#branchSheet")));

  // ---------- Swipe deck ----------
  const DECK_FILTERS = [["all", () => true], ["combos", (i) => /combo/i.test(i.cat)], ["burgers", (i) => /burger|zinger/i.test(i.cat)], ["fit", (i) => i.protein || FIT_CATS.test(i.cat)], ["sweet", (i) => /dessert/i.test(i.cat)]];
  let deckF = "all", deck = [], deckIdx = 0;
  function openDeck() {
    buildDeck(); openDlg($("#deck"));
  }
  function buildDeck() {
    const f = DECK_FILTERS.find(([k]) => k === deckF)[1];
    const pool = [...S.items.values()].filter((i) => i.price > 1 && !i.out && f(i));
    // shuffle, but combos and fan favourites early
    deck = pool.map((i) => [Math.random() - (/combo/i.test(i.cat) ? 0.4 : 0), i]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    deckIdx = 0;
    $("#deckFilters").innerHTML = DECK_FILTERS.map(([k]) => `<button type="button" data-df="${k}" class="${k === deckF ? "on" : ""}">${esc(t(k))}</button>`).join("");
    drawDeck();
  }
  $("#deckFilters").addEventListener("click", (e) => { const b = e.target.closest("[data-df]"); if (b) { deckF = b.dataset.df; buildDeck(); } });
  // Playful "dating profile" line per section (no claims about the food itself).
  const LF = {
    en: [[/combo/i, "a sharing kind of person (or not)"], [/zinger|spicy/i, "someone who likes it hot"], [/beef burger/i, "someone who isn't afraid of sauce"], [/chicken burger/i, "a crunchy little situationship"], [/fit|protein/i, "a gym partner who still loves dessert"], [/dessert/i, "sweet talk"], [/salad/i, "something fresh"], [/loaded|starter|side/i, "a side-kick for the main"], [/platter/i, "a proper dinner date"], [/sandwich/i, "lunch plans"], [/.*/, "someone hungry"]],
    ar: [[/combo/i, "حدا بيحب يشارك (أو لا)"], [/zinger|spicy/i, "حدا بيحبها حارّة"], [/beef burger/i, "حدا ما بيخاف من الصوص"], [/chicken burger/i, "علاقة مقرمشة"], [/fit|protein/i, "شريك جيم بعدو بيحب الحلو"], [/dessert/i, "كلمة حلوة"], [/salad/i, "شي فريش"], [/loaded|starter|side/i, "رفيق للطبق الرئيسي"], [/platter/i, "عشا محترم"], [/sandwich/i, "خطة غدا"], [/.*/, "حدا جوعان"]],
  };
  const lookingFor = (i) => LF[S.lang].find(([re]) => re.test(i.cat + " " + i.name))[1];
  function cardHtml(i, behind) {
    // Their photos are 590x400 at most, so show them at their natural shape (no heavy upscaling)
    // over a soft blurred copy, with the dish "profile" below.
    return `<div class="dcard v2 ${behind ? "behind" : ""}" data-id="${esc(i.id)}"${hasPhoto(i) ? ` style="--bg:url('${esc(i.img)}')"` : ""} ${behind ? 'aria-hidden="true"' : ""}>
      <div class="dphoto">${hasPhoto(i) ? `<img src="${esc(i.img)}" alt="${esc(dn(i))}" draggable="false" />` : pic(i)}</div>
      <span class="stamp yes" aria-hidden="true">${esc(t("stampYes"))}</span><span class="stamp no" aria-hidden="true">${esc(t("stampNo"))}</span>
      <div class="info"><div class="dhead"><span class="dcat">${esc(cn({ id: i.catId, name: i.cat }))}</span><span class="dprice">${money(i.price)}</span></div><h3>${esc(dn(i))}</h3>${dnAlt(i) ? `<span class="alt-name" lang="en">${esc(dnAlt(i))}</span>` : ""}${tagsHtml(i)}${descHtml(i)}
        <span class="lf"><small>${esc(t("lookingFor"))}</small>${esc(lookingFor(i))}</span></div></div>`;
  }
  function drawDeck() {
    const st = $("#deckStack");
    if (deckIdx >= deck.length) {
      st.innerHTML = `<div class="deck-done"><div><b>${esc(t("deckDone"))}</b><p>${esc(t("deckDoneSub"))}</p></div><button class="btn btn-ink" type="button" id="deckAgain">${esc(t("restart"))}</button></div>`;
      $("#deckAgain").onclick = buildDeck; return;
    }
    st.innerHTML = (deck[deckIdx + 1] ? cardHtml(deck[deckIdx + 1], true) : "") + cardHtml(deck[deckIdx], false);
    bindDrag($(".dcard:not(.behind)", st));
  }
  function bindDrag(card) {
    let x0 = 0, y0 = 0, dx = 0, dy = 0, drag = false;
    const yes = $(".stamp.yes", card), no = $(".stamp.no", card);
    card.addEventListener("pointerdown", (e) => { if (flinging) return; drag = true; x0 = e.clientX; y0 = e.clientY; card.setPointerCapture(e.pointerId); card.style.transition = "none"; });
    card.addEventListener("pointermove", (e) => {
      if (!drag) return;
      dx = e.clientX - x0; dy = e.clientY - y0;
      card.style.transform = `translate(${dx}px, ${dy * 0.3}px) rotate(${dx / 14}deg)`;
      yes.style.opacity = Math.max(0, Math.min(1, dx / 90)); no.style.opacity = Math.max(0, Math.min(1, -dx / 90));
    });
    const end = () => {
      if (!drag) return; drag = false;
      const w = card.parentElement.clientWidth;
      if (Math.abs(dx) > w * 0.28) fling(dx > 0 ? 1 : -1);
      else if (Math.abs(dx) < 6 && Math.abs(dy) < 6) openDish(card.dataset.id);
      else { card.style.transition = "transform .35s cubic-bezier(.34,1.56,.64,1)"; card.style.transform = ""; yes.style.opacity = no.style.opacity = 0; }
      dx = dy = 0;
    };
    card.addEventListener("pointerup", end); card.addEventListener("pointercancel", end);
  }
  // Swipe right / ♥ = match, left / 👻 = ghost, in both languages (the buttons keep this left-right order in Arabic too).
  let flinging = false;
  function fling(dir) {
    if (flinging) return; // double tap on ♥ must not add twice or skip a card
    const card = $("#deckStack .dcard:not(.behind)"); if (!card) return;
    flinging = true;
    const i = deck[deckIdx];
    $(dir > 0 ? ".stamp.yes" : ".stamp.no", card).style.opacity = 1;
    card.style.transition = "transform .4s ease-in";
    card.style.transform = `translate(${dir * 130}vw, -30px) rotate(${dir * 30}deg)`;
    vibrate(dir > 0 ? 25 : 10);
    setTimeout(() => {
      deckIdx++; drawDeck(); flinging = false;
      if (dir > 0) {
        if (needsChoice(i)) { openDish(i.id); return; } // combos: pick the burger/side first
        addToCart(i.id, 1, [], "", null);
        const mi = $("#matchImg"), mp = $("#matchPic");
        mp.innerHTML = hasPhoto(i) ? "" : pic(i); mi.hidden = !hasPhoto(i);
        if (hasPhoto(i)) { mi.src = i.img; mi.alt = dn(i); }
        $("#matchName").textContent = dn(i);
        $("#match").hidden = false; hearts(hasPhoto(i) ? mi : mp, 18);
      }
    }, reduce ? 0 : 280);
  }
  $("#likeBtn").addEventListener("click", () => fling(1));
  $("#nopeBtn").addEventListener("click", () => fling(-1));
  $("#infoBtn").addEventListener("click", () => { const i = deck[deckIdx]; if (i) openDish(i.id); });
  $("#keepSwiping").addEventListener("click", () => { $("#match").hidden = true; });
  $("#goCart").addEventListener("click", () => { $("#match").hidden = true; closeDlg($("#deck")); setTimeout(openCart, reduce ? 30 : 280); });
  $("#swipeBtn").addEventListener("click", openDeck);
  document.addEventListener("keydown", (e) => { if (!$("#deck").open || $("#dish").open || !$("#match").hidden) return; if (e.key === "ArrowRight") fling(1); if (e.key === "ArrowLeft") fling(-1); });

  // ---------- Effects ----------
  function hearts(fromEl, n = 8) {
    if (reduce || !fromEl) return;
    const r = fromEl.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    for (let k = 0; k < n; k++) {
      const h = document.createElement("span"); h.className = "heart-burst"; h.textContent = ["♥", "💘", "♥", "🧡"][k % 4];
      h.style.left = x + "px"; h.style.top = y + "px"; h.style.color = ["#e2231a", "#ff9a1a", "#ffc61a"][k % 3];
      document.body.appendChild(h);
      const a = (k / n) * Math.PI * 2, d = 40 + Math.random() * 50;
      h.animate([{ transform: "translate(-50%,-50%) scale(.3)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d - 30}px)) scale(1.1)`, opacity: 0 }],
        { duration: 700 + Math.random() * 300, easing: "cubic-bezier(.2,.8,.3,1)" }).onfinish = () => h.remove();
    }
  }
  // Sheets and the back button: each open sheet adds a history entry, so Back closes the sheet instead of leaving.
  // Closing with ×/Escape/backdrop/Add consumes that entry again (the popstate it causes is skipped).
  const dlgStack = [], pendingPush = []; let skipPops = 0;
  const pushSheet = (id) => { history.pushState({ sheet: id }, ""); dlgStack.push(id); };
  function openDlg(d) {
    if (d.open) return;
    d.showModal();
    if (skipPops) pendingPush.push(d.id); else pushSheet(d.id);
  }
  function closeDlg(d, fromPop) {
    if (!d.open || d.classList.contains("closing")) return;
    if (!fromPop) {
      const k = dlgStack.lastIndexOf(d.id);
      if (k >= 0 && history.state && history.state.sheet === dlgStack[dlgStack.length - 1]) { const n = dlgStack.length - k; dlgStack.length = k; skipPops++; history.go(-n); }
      else { if (k >= 0) dlgStack.splice(k, 1); const p = pendingPush.indexOf(d.id); if (p >= 0) pendingPush.splice(p, 1); }
    }
    if (d.id === "deck") $("#match").hidden = true;
    if (reduce) { d.close(); return; }
    d.classList.add("closing"); setTimeout(() => { d.classList.remove("closing"); d.close(); }, 240);
  }
  addEventListener("popstate", () => {
    if (skipPops) { skipPops--; if (!skipPops) pendingPush.splice(0).forEach(pushSheet); return; }
    const id = dlgStack.pop(); if (!id) return;
    const d = document.getElementById(id);
    if (id === "deck" && d.open && !$("#match").hidden) { $("#match").hidden = true; pushSheet("deck"); return; }
    if (d && d.open) closeDlg(d, true);
  });
  $$("dialog").forEach((d) => {
    d.addEventListener("cancel", (e) => { e.preventDefault(); if (d.id === "deck" && !$("#match").hidden) { $("#match").hidden = true; return; } closeDlg(d); });
    d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) closeDlg(d); });
  });
  addEventListener("scroll", () => requestAnimationFrame(() => {
    $("#topbar").classList.toggle("solid", scrollY > 30);
    $("#menuBar").classList.toggle("stuck", $("#menuBar").getBoundingClientRect().top <= 72);
  }), { passive: true });

  if ("serviceWorker" in navigator && location.protocol !== "file:") addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  const cust = load("fb.customer", {});
  $("#cName").value = cust.name || ""; $("#cAddr").value = cust.addr || "";
  applyLang(); // static labels in the chosen language even before (or without) the menu data
  function start() {
    $("#menuBody").innerHTML = "";
    boot().catch((e) => {
      console.error(e);
      $("#menuBody").innerHTML = `<div class="load-fail" role="alert"><p>${esc(t("menuFail"))}</p><button type="button" class="btn btn-ink sm" id="retryBtn">${esc(t("tryAgain"))}</button></div>`;
      $("#retryBtn").onclick = start;
    });
  }
  start();
})();
