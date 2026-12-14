/* Station: train-station themed restaurant site.
 * Menus per branch come from data/menus/<branch>.json (saved copies of each branch's
 * ordering-page menu; refresh with `node tools/update-menus.js`).
 */
(() => {
  "use strict";

  // ---------- Branches (the "network") ----------
  // wa: the mobile number shown on that branch's own ordering page (used for WhatsApp orders).
  // tel: the number on station-restaurant.com/contact. Confirm both with Station before going live.
  const LINES = {
    beirut: { en: "Beirut Line", ar: "خط بيروت", code: "B", c: "var(--line-beirut)" },
    south: { en: "South Line", ar: "خط الجنوب", code: "S", c: "var(--line-south)" },
    bekaa: { en: "Bekaa Line", ar: "خط البقاع", code: "K", c: "var(--line-bekaa)" },
  };
  const BRANCHES = [
    { id: "hadath", en: "Hadath", ar: "الحدث", line: "beirut", menu: true, wa: "96181650620", tel: "9615472247" },
    { id: "mazraa", en: "Mazraa", ar: "المزرعة", line: "beirut", menu: true, wa: "96176024046", tel: "9611819661" },
    { id: "moawad", en: "Moawad", ar: "معوض", line: "beirut", menu: true, wa: "96171500411", tel: "9611270558" },
    { id: "khaldeh", en: "Khaldeh", ar: "خلدة", line: "beirut", menu: true, wa: "96181886698", tel: "9615801109" },
    { id: "saida", en: "Saida", ar: "صيدا", line: "south", menu: true, wa: "96178819669", tel: "9617752877" },
    { id: "nabatieh", en: "Nabatieh", ar: "النبطية", line: "south", menu: false, tel: "9617763263" },
    { id: "barelias", en: "Bar Elias", ar: "برالياس", line: "bekaa", menu: false, tel: "9618511223" },
    { id: "mekseh", en: "Mekseh", ar: "المكسة", line: "bekaa", menu: false, tel: "9618545511" },
    { id: "ferzol", en: "Ferzol", ar: "الفرزل", line: "bekaa", menu: false, tel: "9618951415" },
    { id: "baalbek", en: "Baalbek", ar: "بعلبك", line: "bekaa", menu: false, tel: "9618372852" },
  ];
  const PREVIEW_BRANCH = "saida"; // the departure board shows this branch until you pick one

  // ---------- Words ----------
  const I18N = {
    en: {
      skip: "Skip to menu", navStations: "Stations", navMenu: "Menu", navAbout: "Since 1993", yourStation: "Your station", choose: "Choose",
      tenStations: "10 stations across Lebanon", heroL1: "All aboard", heroL2: "the flavour line",
      heroSub: "Shawarma spins, mashawi grills, saj flips. You pick the station, we’ll handle the delivery.",
      ctaStation: "Choose your station", ctaMenu: "See the menu",
      stationsEyebrow: "The network", stationsTitle: "Choose your station", stationsLede: "Every station has its own kitchen, menu and prices. Tap yours.",
      nowArriving: "Now arriving", openNow: (t) => `Open now · until ${t}`, closedNow: (t) => `Closed · opens at ${t}`, hoursUnknown: "Call for opening hours",
      seeMenu: "See the menu", whatsapp: "WhatsApp", call: "Call", noMenuYet: "This station's online menu is coming soon. Call to order.",
      menuSoon: "Menu coming soon",
      noMenuAt: (b) => `${b} station's menu isn't online yet. Call the station to order.`, callStation: (b) => `Call ${b}`, orBrowse: "Or browse another station's menu:",
      loadErr: "We couldn't load this station's menu. Check your connection and try again.", retry: "Try again",
      trainOffline: "The menu didn't load · try again below", freshDaily: "Fresh daily",
      pickPrompt: "Tap a station on the map to see where we'll roll out from.", menuEyebrow: "Timetable", menuTitle: "The menu",
      menuAt: (b) => `· ${b}`, gate: "Choose your station to see its menu and prices", menuUpdated: (d, n) => `${n} dishes · prices as of <span class="nowrap">${d}</span>`,
      searchPh: "Search shawarma, tawook, hummus…", searchLabel: "Search the menu", express: "Express line",
      q_shawarma: "Shawarma", q_grill: "Grills", q_saj: "Saj & breakfast", q_mezze: "Mezze & salads", q_sweets: "Sweets", q_drinks: "Drinks",
      noMatch: "No dish on this line. Try “shawarma” or “tawook”.", add: "+ Ticket", added: "✓ Punched", out: "Sold out",
      aboutEyebrow: "Since 1993", aboutTitle: "Thirty years on the same line",
      aboutText: "Fresh ingredients from local farmers, traditional recipes with a modern touch, and a menu that runs from breakfast saj to midnight shawarma.",
      statYears: "years of experience", statBranches: "stations in Lebanon", statOrders: "orders delivered",
      viewTicket: "View ticket", pickTitle: "Where are you ordering from?", notes: "Notes for the kitchen", notesPh: "Extra garlic, no pickles…",
      addTicket: "Add to ticket", ticket: "Ticket", ticketAlt: "تذكرة", from: "From", to: "To", yourDoor: "Your door", pickupTo: "Pickup", total: "Total fare", name: "Your name",
      address: "Delivery address", addressPh: "Building, street, floor", sendTo: (b) => `Send to ${b} on WhatsApp`,
      orderType: "Delivery or pickup", delivery: "Delivery", pickup: "Pickup",
      needName: "Please add your name.", needAddress: "Please add the delivery address.",
      sendFine: "You'll check the message in WhatsApp before it's sent.", emptyTicket: "Your ticket is blank. Punch something delicious.",
      size: "Size", options: "Extras", optional: "Optional", required: "Required", fewer: "Fewer", more: "More", close: "Close", openTicket: "Open your ticket",
      switchConfirm: (a, b) => `Your ticket is for ${a}. Switch to ${b}? Prices differ per station, so your ticket will be cleared.`,
      addedToast: (n) => `${n} punched on your ticket`, arrivingToast: (b) => `Now arriving at ${b} station 🚉`, chooseFirst: "Choose your station first",
      waHello: (b) => `Hello Station ${b}! I'd like to order:`, waTotal: "Total", waName: "Name", waAddress: "Address", waNote: "Note", waSize: "Size",
      waExtras: "Extras", waType: "Order", waDelivery: "Delivery", waPickup: "Pickup (I'll collect it)",
      footFine: (y) => `© ${y} Station Resto-Café · المحطة`, lineName: (l) => l.en, langLabel: "العربية", todaysSpecial: "Today's special", platform: "Platform 1", tapPlate: "Tap a plate to order it", trainPreview: (b) => `Today's train from ${b} · choose your station to order`,
      dishes: (n) => `${n} ${n === 1 ? "dish" : "dishes"}`,
    },
    ar: {
      skip: "انتقل إلى القائمة", navStations: "المحطات", navMenu: "القائمة", navAbout: "منذ 1993", yourStation: "محطتك", choose: "اختر",
      tenStations: "10 محطات في لبنان", heroL1: "أهلاً بكم", heroL2: "في خط النكهة",
      heroSub: "الشاورما عم تلفّ، المشاوي عالفحم، والصاج عم ينقلب. إنت اختار المحطة، والتوصيل علينا.",
      ctaStation: "اختر محطتك", ctaMenu: "شوف القائمة",
      stationsEyebrow: "الشبكة", stationsTitle: "اختر محطتك", stationsLede: "كل محطة إلها مطبخها وقائمتها وأسعارها. اضغط على محطتك.",
      nowArriving: "وصلنا إلى", openNow: (t) => `مفتوح الآن · حتى ${t}`, closedNow: (t) => `مغلق · يفتح الساعة ${t}`, hoursUnknown: "اتصل لمعرفة الدوام",
      seeMenu: "شوف القائمة", whatsapp: "واتساب", call: "اتصل", noMenuYet: "قائمة هالمحطة أونلاين قريباً. اتصل لتطلب.",
      menuSoon: "القائمة قريباً",
      noMenuAt: (b) => `قائمة محطة ${b} مش أونلاين بعد. اتصل بالمحطة لتطلب.`, callStation: (b) => `اتصل بـ${b}`, orBrowse: "أو تصفّح قائمة محطة تانية:",
      loadErr: "ما قدرنا نحمّل قائمة هالمحطة. تأكد من الإنترنت وجرّب مرة تانية.", retry: "جرّب مرة تانية",
      trainOffline: "ما تحمّلت القائمة · جرّب مرة تانية تحت", freshDaily: "طازج كل يوم",
      pickPrompt: "اضغط على محطة عالخريطة لتشوف من وين رح ننطلق.", menuEyebrow: "جدول المواعيد", menuTitle: "القائمة",
      menuAt: (b) => `· ${b}`, gate: "اختر محطتك لتشوف قائمتها وأسعارها", menuUpdated: (d, n) => `${arCount(n, "صنف", "صنفين", "أصناف")} · الأسعار بتاريخ <span class="nowrap">${d}</span>`,
      searchPh: "ابحث: شاورما، طاووق، حمص…", searchLabel: "ابحث بالقائمة", express: "الخط السريع",
      q_shawarma: "شاورما", q_grill: "مشاوي", q_saj: "صاج وفطور", q_mezze: "مقبلات وسلطات", q_sweets: "حلويات", q_drinks: "مشروبات",
      noMatch: "ما في صنف عهالخط. جرّب «شاورما» أو «طاووق».", add: "+ للتذكرة", added: "✓ انخرمت", out: "نفد",
      aboutEyebrow: "منذ 1993", aboutTitle: "ثلاثين سنة على نفس الخط",
      aboutText: "مكونات طازجة من مزارعين محليين، وصفات تقليدية بلمسة عصرية، وقائمة من صاج الصبح لشاورما نص الليل.",
      statYears: "سنة خبرة", statBranches: "محطات في لبنان", statOrders: "طلب انوصل",
      viewTicket: "شوف التذكرة", pickTitle: "من أي محطة بدك تطلب؟", notes: "ملاحظات للمطبخ", notesPh: "ثوم زيادة، بلا كبيس…",
      addTicket: "زيد عالتذكرة", ticket: "تذكرة", ticketAlt: "Ticket", from: "من", to: "إلى", yourDoor: "باب بيتك", pickupTo: "استلام", total: "المجموع", name: "اسمك",
      address: "عنوان التوصيل", addressPh: "البناية، الشارع، الطابق", sendTo: (b) => `ابعت لمحطة ${b} عالواتساب`,
      orderType: "توصيل أو استلام", delivery: "توصيل", pickup: "استلام",
      needName: "اكتب اسمك لو سمحت.", needAddress: "اكتب عنوان التوصيل لو سمحت.",
      sendFine: "رح تشوف الرسالة بالواتساب قبل ما تنبعت.", emptyTicket: "تذكرتك فاضية. اخرم شي طيب.",
      size: "الحجم", options: "إضافات", optional: "اختياري", required: "إجباري", fewer: "أقل", more: "أكتر", close: "إغلاق", openTicket: "افتح تذكرتك",
      switchConfirm: (a, b) => `تذكرتك لمحطة ${a}. بدك تنتقل لمحطة ${b}؟ الأسعار بتختلف بين المحطات، فرح تنمسح التذكرة.`,
      addedToast: (n) => `انخرمت ${n} عتذكرتك`, arrivingToast: (b) => `وصلنا إلى محطة ${b} 🚉`, chooseFirst: "اختر محطتك أولاً",
      waHello: (b) => `مرحبا محطة ${b}! بدي اطلب:`, waTotal: "المجموع", waName: "الاسم", waAddress: "العنوان", waNote: "ملاحظة", waSize: "الحجم",
      waExtras: "إضافات", waType: "الطلب", waDelivery: "توصيل", waPickup: "استلام من المحطة",
      footFine: (y) => `© ${y} المحطة · Station Resto-Café`, lineName: (l) => l.ar, langLabel: "English", todaysSpecial: "طبق اليوم", platform: "رصيف 1", tapPlate: "اضغط على صحن لتطلبه", trainPreview: (b) => `قطار اليوم من ${b} · اختر محطتك لتطلب`,
      dishes: (n) => arCount(n, "صنف", "صنفين", "أصناف"),
    },
  };
  // Arabic counted nouns: 1 صنف واحد, 2 صنفين, 3–10 أصناف, 11+ صنف
  function arCount(n, one, two, few) { return n === 1 ? `${one} واحد` : n === 2 ? two : n >= 3 && n <= 10 ? `${n} ${few}` : `${n} ${one}`; }
  const QUICK = [
    ["shawarma", /shawarma|taste box/i], ["grill", /mashawi|grill|steak/i], ["saj", /saj|breakfast|man.?oushe/i],
    ["mezze", /appetizer|salad|nayyee|mezze/i], ["sweets", /crepe|waffle|pancake|cake|ice cream|fruit|sweet|dessert/i],
    ["drinks", /juice|shake|cocktail|drink|smoothie|coffee|narjila/i],
  ];
  const BEIRUT = "Asia/Beirut";
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- State ----------
  const state = {
    lang: load("station.lang", "en"),
    branch: load("station.branch", null),
    cart: load("station.cart", { branch: null, lines: [] }),
    menus: {},
    quick: null,
    query: "",
  };

  // ---------- Helpers ----------
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function load(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }
  const L = () => I18N[state.lang];
  const t = (k, ...a) => { const v = L()[k]; return typeof v === "function" ? v(...a) : v ?? k; };
  const nm = (o) => (state.lang === "ar" ? o.ar || o.en : o.en || o.ar) || "";
  const altNm = (o) => (state.lang === "ar" ? o.en : o.ar) || "";
  const money = (n) => { const v = Math.round((Number(n) || 0) * 100) / 100; return "$" + (Number.isInteger(v) ? v : v.toFixed(2)); };
  const branchById = (id) => BRANCHES.find((b) => b.id === id);
  const lineOf = (b) => LINES[b.line];
  const pad = (n) => String(n).padStart(2, "0");
  const fmtMin = (m) => `${pad(Math.floor((((m % 1440) + 1440) % 1440) / 60))}:${pad(((m % 1440) + 1440) % 1440 % 60)}`;
  function nowBeirut() {
    const p = new Intl.DateTimeFormat("en-GB", { timeZone: BEIRUT, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).formatToParts(new Date());
    const g = (k) => +p.find((x) => x.type === k).value;
    return { h: g("hour") % 24, m: g("minute"), s: g("second"), mins: (g("hour") % 24) * 60 + g("minute") };
  }
  function toast(msg) {
    const el = $("#toast"); el.textContent = msg;
    // open dialogs sit in the browser's top layer: show the toast inside the open one so it stays visible
    const host = [...document.querySelectorAll("dialog[open]")].pop() || document.body;
    if (el.parentNode !== host) host.appendChild(el);
    el.classList.remove("show"); void el.offsetWidth; el.classList.add("show");
    clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("show"), 2600);
  }

  // ---------- Data ----------
  // Menus are saved copies of each branch's online ordering menu (tools/update-menus.js).
  // Their text comes straight from the branches, so small display fixes are applied here
  // when a menu loads (the saved files stay exactly as the source has them).
  const AR_RE = /[؀-ۿ]/;
  const TEXT_FIX = [
    [/\bRocca Salald\b/g, "Rocca Salad"], [/\bColslaw\b/g, "Coleslaw"], [/\bbelguin\b/gi, "Belgian"],
    [/\bgrounded beef\b/gi, "minced beef"], [/\bof you choice\b/gi, "of your choice"],
    [/\b1 pieces of crispy served\b/g, "1 piece of crispy chicken served"], [/\bpieces of crispy served\b/g, "pieces of crispy chicken served"],
    [/السيزرu/g, "السيزر"], [/^مقلات /, "مقبلات "],
  ];
  const fixText = (v) => (v ? TEXT_FIX.reduce((x, [re, to]) => x.replace(re, to), v) : v);
  // Arabic names missing from a branch's menu (taken from the same dish at the other branches)
  const AR_NAMES = {
    "chicken shawarma": "شاورما دجاج", "hummus with shawarma": "حمص بالشاورما", "mixed seafood bucket": "سطل بحريات مشكّل",
    "banana & milk nutella": "موز وحليب نوتيلا", cakes: "كيك", burgers: "برغر",
  };
  // Short English descriptions we can say in Arabic with confidence (sizes, counts, bread).
  function shortAr(d) {
    if (!d) return "";
    const x = d.trim(), lo = x.toLowerCase();
    let m;
    if ((m = lo.match(/^(\d+)\s*pieces?$/))) return arCount(+m[1], "قطعة", "قطعتين", "قطع").replace("قطعة واحد", "قطعة واحدة");
    if ((m = lo.match(/^(\d+)\s*g$/))) return `${m[1]} غ`;
    if ((m = lo.match(/^(\d+(?:\.\d+)?)\s*kg$/))) return `${m[1]} كغ`;
    if ((m = lo.match(/^(\d+)\s*scoops?$/))) return arCount(+m[1], "كرة", "كرتين", "كرات").replace("كرة واحد", "كرة واحدة");
    return { "markouk bread": "خبز مرقوق", "pita bread": "خبز عربي", "half portion": "نص حصة", "full portion": "حصة كاملة",
      "served with veggie": "مع خضار", "all flavors": "كل النكهات", "espresso, milk": "إسبريسو، حليب" }[lo] || "";
  }
  // What tells two same-name dishes apart (Markouk vs Pita shawarma, full vs half chicken, medium vs large fries).
  const VARIANTS = [
    { re: /markouk|مرقوق/i, en: "Markouk", ar: "مرقوق" }, { re: /\bpita\b|خبز عربي/i, en: "Pita", ar: "عربي" },
    { re: /\bfull\b|كامل/i, en: "Full", ar: "كامل" }, { re: /\bhalf\b|نصف|(^|\s)نص(\s|$)/i, en: "Half", ar: "نص" },
    { re: /\bsmall\b|صغير/i, en: "Small", ar: "صغير" }, { re: /\bmedium\b|وسط/i, en: "Medium", ar: "وسط" },
    { re: /\blarge\b|كبير/i, en: "Large", ar: "كبير" },
  ];
  function tagTwins(items) {
    const groups = new Map();
    items.forEach((i) => { const k = (i.en || i.ar).toLowerCase().trim(); groups.set(k, [...(groups.get(k) || []), i]); });
    for (const g of groups.values()) {
      if (g.length < 2) continue;
      const found = g.map((i) => VARIANTS.filter((v) => v.re.test(`${i.en} ${i.ar} ${i.desc_en} ${i.desc_ar}`)));
      g.forEach((i, k) => {
        const own = found[k].filter((v) => !found.every((f) => f.includes(v)));
        if (own.length) i.tag = { en: own.map((v) => v.en).join(" "), ar: own.map((v) => v.ar).join(" ") };
        else if (i.desc_en && i.desc_en.split(/\s+/).length <= 3 && g.some((o) => o.desc_en !== i.desc_en)) i.tag = { en: i.desc_en, ar: shortAr(i.desc_en) || i.desc_en };
      });
    }
  }
  function normalizeMenu(m) {
    for (const c of m.categories) {
      // "TASTE BOX (takeaway & delivery)" / "تايست بوكس - للطلبات الخارجية والتوصيل فقط -" → name + small note
      const ta = /\s*\(takeaway & delivery\)\s*/i;
      if (ta.test(c.en)) { c.en = c.en.replace(ta, ""); c.note = { en: "Takeaway & delivery only", ar: "للطلبات الخارجية والتوصيل فقط" }; }
      if (c.en === c.en.toUpperCase()) c.en = c.en.toLowerCase().replace(/\b[a-z]/g, (x) => x.toUpperCase());
      const arNote = (c.ar || "").match(/^(.*?)\s+-\s+(.*?)[\s-]*$/);
      if (arNote) c.ar = arNote[1];
      c.ar = fixText(c.ar) || AR_NAMES[c.en.toLowerCase()] || "";
      for (const i of c.items) {
        i.en = fixText(i.en); i.ar = fixText(i.ar) || AR_NAMES[(i.en || "").toLowerCase()] || "";
        // some branches put the English description in the Arabic field
        if (i.desc_ar && !AR_RE.test(i.desc_ar)) { i.desc_en = i.desc_en || i.desc_ar; i.desc_ar = ""; }
        i.desc_en = fixText(i.desc_en); i.desc_ar = fixText(i.desc_ar);
      }
      tagTwins(c.items);
    }
    return m;
  }
  const loading = {};
  async function getMenu(id) {
    if (state.menus[id]) return state.menus[id];
    if (!loading[id]) {
      loading[id] = (async () => {
        const r = await fetch(`data/menus/${id}.json`);
        if (!r.ok) throw new Error("menu " + id);
        const m = normalizeMenu(await r.json());
        m.items = new Map(m.categories.flatMap((c) => c.items.map((i) => [i.id, { ...i, cat: c }])));
        state.menus[id] = m;
        return m;
      })().finally(() => { delete loading[id]; });
    }
    return loading[id];
  }
  // Opening hours: every entry counts (days is a weekday bitmask, Monday = 1 … Sunday = 64;
  // 127 = every day). Minutes past midnight; a close above 1440 runs past midnight.
  function openStatus(menu) {
    const hours = (menu?.hours || []).filter((h) => h && h.open != null && h.close != null);
    if (!hours.length) return null;
    const p = new Intl.DateTimeFormat("en-US", { timeZone: BEIRUT, weekday: "short" }).format(new Date());
    const today = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(p);
    const on = (h, d) => h.days == null || (h.days & (1 << ((d + 7) % 7))) !== 0;
    const now = nowBeirut().mins;
    for (const h of hours) {
      if (on(h, today) && now >= h.open && now < h.close) return { open: true, label: t("openNow", fmtMin(h.close)) };
      if (on(h, today - 1) && h.close > 1440 && now < h.close - 1440) return { open: true, label: t("openNow", fmtMin(h.close)) };
    }
    const next = hours.filter((h) => on(h, today) && h.open > now).sort((a, b) => a.open - b.open)[0]
      || hours.filter((h) => on(h, today + 1)).sort((a, b) => a.open - b.open)[0] || hours[0];
    return { open: false, label: t("closedNow", fmtMin(next.open)) };
  }
  const MONTHS = { en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    ar: ["كانون الثاني", "شباط", "آذار", "نيسان", "أيار", "حزيران", "تموز", "آب", "أيلول", "تشرين الأول", "تشرين الثاني", "كانون الأول"] };
  const fmtDate = (iso) => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(iso || ""); return m ? `${+m[3]} ${MONTHS[state.lang][+m[2] - 1]} ${m[1]}` : esc(iso || ""); };
  // Branch addresses as shown on the site (the ordering pages' versions have postcodes and repeats).
  const ADDRESS = {
    hadath: { en: "Old Saida Road, Hadath, near the Lebanese University", ar: "طريق صيدا القديمة، الحدث، قرب الجامعة اللبنانية" },
    mazraa: { en: "Mazraa, Beirut", ar: "المزرعة، بيروت" },
    moawad: { en: "Moawad, Haret Hreik, Beirut", ar: "معوض، حارة حريك، بيروت" },
    khaldeh: { en: "Khaldeh, before Ahmad Al Abdallah Chicken", ar: "خلدة، قبل دجاج أحمد العبدالله" },
    saida: { en: "Takieddine El Solh Street, Saida", ar: "شارع تقي الدين الصلح، صيدا" },
  };
  // A dish's name plus what sets it apart from a same-name dish (e.g. "Markouk").
  // (skipped when the name already says it, e.g. "بطاطا مقلية وسط")
  const tagIn = (i, lang) => { const tg = i?.tag?.[lang], n = i?.[lang] || ""; return tg && !n.includes(tg) ? tg : ""; };
  const tagOf = (i) => (i?.tag ? (state.lang === "ar" && i.ar ? tagIn(i, "ar") : tagIn(i, i.en ? "en" : "ar")) : "");
  const nameHtml = (i) => `${esc(nm(i))}${tagOf(i) ? ` <span class="vtag">${esc(tagOf(i))}</span>` : ""}`;
  // Description in the visitor's language; English-only text in Arabic mode is shown as an isolated
  // left-to-right aside (no machine translation).
  function descOf(i) {
    const ar = i.desc_ar || shortAr(i.desc_en), en = i.desc_en;
    if (state.lang === "ar") return ar ? { text: ar, lang: "ar" } : en ? { text: en, lang: "en" } : null;
    return en ? { text: en, lang: "en" } : ar ? { text: ar, lang: "ar" } : null;
  }
  function descHtml(i, cls = "") {
    const d = descOf(i); if (!d) return "";
    const foreign = d.lang !== state.lang;
    return `<p class="${cls}${foreign ? " foreign" : ""}" lang="${d.lang}" dir="${d.lang === "ar" ? "rtl" : "ltr"}">${esc(d.text)}</p>`;
  }

  // ---------- Language ----------
  function applyLang() {
    const ar = state.lang === "ar";
    document.documentElement.lang = ar ? "ar" : "en";
    document.documentElement.dir = ar ? "rtl" : "ltr";
    $$("[data-i18n]").forEach((el) => { const v = t(el.dataset.i18n); if (typeof v === "string") el.textContent = v; });
    $$("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    $$("[data-i18n-aria]").forEach((el) => { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
    $$("[data-dir-auto]").forEach(autoDir);
    const lb = $("#langBtn");
    lb.textContent = ar ? "EN" : "ع";
    lb.setAttribute("aria-label", t("langLabel"));
    $("#footFine").textContent = t("footFine", new Date().getFullYear());
    splitHeroTitle();
    renderAll();
  }
  // Typed text picks its own direction (an English address in Arabic mode), but an empty field
  // follows the page so its placeholder reads the right way.
  function autoDir(el) { el.dir = el.value.trim() ? "auto" : state.lang === "ar" ? "rtl" : "ltr"; }
  document.addEventListener("input", (e) => { if (e.target.matches?.("[data-dir-auto]")) autoDir(e.target); });
  $("#langBtn").addEventListener("click", () => {
    state.lang = state.lang === "ar" ? "en" : "ar";
    save("station.lang", state.lang);
    document.body.animate([{ opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }], { duration: 450, easing: "ease-in-out" });
    setTimeout(applyLang, reduceMotion ? 0 : 200);
  });

  // Hero title: letters rise in one by one (whole words for Arabic so letters stay joined).
  function splitHeroTitle() {
    $$(".ht-line").forEach((line, li) => {
      const text = line.textContent;
      let i = 0;
      // Arabic: animate whole words (letters must stay joined). Latin: letters, wrapped per word so lines never break mid-word.
      line.innerHTML = text.split(/(\s+)/).map((w) => {
        if (/^\s+$/.test(w)) return w;
        if (state.lang === "ar") return `<span class="ch" style="--i:${i++ + li * 8}">${esc(w)}</span>`;
        return `<span class="wd">${[...w].map((c) => `<span class="ch" style="--i:${i++ + li * 8}">${esc(c)}</span>`).join("")}</span>`;
      }).join("");
      if (reduceMotion) return;
      $$(".ch", line).forEach((s) => s.animate(
        [{ transform: "translateY(110%) rotate(6deg)", opacity: 0 }, { transform: "none", opacity: 1 }],
        { duration: 800, delay: 120 + Number(s.style.getPropertyValue("--i")) * 35, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }));
    });
  }

  // ---------- Hero train ----------
  // A cargo train carries plates of real dishes. It pulls in, brakes (sparks, bounce),
  // waits at the platform so you can tap a plate, then leaves and comes back with new dishes.
  let trainDishes = [], trainTrip = 0, trainBranch = null, trainLoop = false, trainHold = false;
  // Size the train to the room left under the hero text (never overlaps the buttons).
  // Size the train to the room under the hero text (never overlaps the buttons), and fit as
  // many plates as possible (up to 6) beside the engine without shrinking them below ~1x.
  let trainN = 4;
  function fitTrain() {
    const hero = $("#hero"), copy = $(".hero-inner");
    if (!hero || !copy) return;
    const vw = innerWidth, phone = vw <= 600;
    const maxZ = phone ? (vw <= 360 ? 0.68 : 0.82) : vw >= 1100 ? 1.3 : 1.12;
    let z = maxZ;
    if (phone) {
      // Phones: 2 plates + the whole engine (engine is drawn at 0.75 on phones)
      trainN = 2;
      z = Math.min(maxZ, (vw - 16) / (300 * 0.75 + 14 + trainN * 224));
    }
    else {
      const sp = $("#special"), heroTop = hero.getBoundingClientRect().top;
      const textBottom = Math.max($(".hero-copy").getBoundingClientRect().bottom, sp && !sp.hidden && sp.offsetParent ? sp.getBoundingClientRect().bottom : 0) - heroTop;
      const room = innerHeight - textBottom - 24 - 80 - 16; // gap, track, platform edge
      const zRoom = Math.max(0.75, Math.min(maxZ, room / 254));
      const zFor = (n) => (vw - 80) / (300 + 14 + n * 224); // engine + wagons must fit the width
      trainN = 1;
      for (let n = 6; n >= 1; n--) {
        if (Math.min(zRoom, zFor(n)) >= Math.min(1, zRoom) || n === 1) { trainN = n; break; }
      }
      z = Math.min(zRoom, zFor(trainN));
    }
    hero.style.setProperty("--z", z.toFixed(3));
  }
  const wagonsPerTrip = () => trainN;
  async function renderTrain() {
    fitTrain();
    const id = state.branch && branchById(state.branch)?.menu ? state.branch : PREVIEW_BRANCH;
    let menu;
    const b = branchById(id);
    $("#platformSign").innerHTML = `<b>${esc(t("platform"))}</b><span>${esc(nm(b))}</span>`;
    try { menu = await getMenu(id); } catch {
      // Menu didn't load: the train still pulls in, carrying covered plates (nothing to tap but the menu link)
      trainDishes = []; trainBranch = null;
      $("#platformHint").textContent = t("trainOffline");
      $("#special").hidden = true; clearInterval(spTimer);
      loadWagons();
      if (!trainLoop) runTrain();
      return;
    }
    const pri = (c) => (/shawarma|taste box/i.test(c.en) ? 0 : /mashawi|grill/i.test(c.en) ? 1 : /saj|burger|appetizer|plate/i.test(c.en) ? 2 : 3);
    const seen = new Set();
    trainDishes = [...menu.categories].sort((a, b) => pri(a) - pri(b)).flatMap((c) => c.items)
      .filter((i) => !i.out && i.price > 0 && i.img && !seen.has(i.en || i.ar) && !seen.has(i.ih || i.img) && seen.add(i.en || i.ar) && seen.add(i.ih || i.img));
    const changed = trainBranch !== id;
    trainBranch = id;
    if (changed) trainTrip = 0;
    $("#platformHint").textContent = state.branch === id ? t("tapPlate") : t("trainPreview", nm(b));
    loadWagons();
    renderSpecial();
    if (!trainLoop) runTrain();
  }

  // ---------- Today's special (right side of the hero) ----------
  let specials = [], spIdx = 0, spTimer;
  function renderSpecial() {
    const firstTrip = new Set(trainDishes.slice(0, wagonsPerTrip()));
    const pool = trainDishes.filter((i) => !firstTrip.has(i) && /mashawi|grill|plate|shawarma|steak|chicken/i.test(i.en || ""));
    const list = pool.length >= 4 ? pool : trainDishes;
    specials = list.filter((_, k) => k % 3 === 1).slice(0, 4);
    if (specials.length < 2) specials = list.slice(0, 4);
    $("#special").hidden = !specials.length;
    $("#ttDots").innerHTML = specials.map((_, k) => `<button type="button" data-sp="${k}" aria-label="${esc(t("todaysSpecial"))} ${k + 1}"></button>`).join("");
    showSpecial(0, true);
    clearInterval(spTimer);
    if (!reduceMotion && specials.length > 1) spTimer = setInterval(() => { if (!document.hidden && heroInView) showSpecial(spIdx + 1); }, 6000);
  }
  function showSpecial(k, instant = false) {
    if (!specials.length) return;
    spIdx = (k + specials.length) % specials.length;
    const i = specials[spIdx], el = $("#special");
    const apply = () => {
      $("#ttImg").src = i.img;
      $("#ttName").innerHTML = nameHtml(i);
      $("#ttPrice").textContent = money(i.price);
      $("#ttRing").setAttribute("aria-label", `${t("todaysSpecial")}: ${nm(i)}`);
      $$("#ttDots button").forEach((b, n) => b.classList.toggle("on", n === spIdx));
    };
    if (instant || reduceMotion) { apply(); return; }
    el.classList.add("swap");
    setTimeout(() => { apply(); el.classList.remove("swap"); }, 350);
  }
  $("#ttDots").addEventListener("click", (e) => { const b = e.target.closest("[data-sp]"); if (b) showSpecial(+b.dataset.sp); });
  const openSpecial = () => {
    const i = specials[spIdx]; if (!i) return;
    if (state.branch !== trainBranch) { openDialog($("#pickSheet")); toast(t("chooseFirst")); return; }
    openItem(i.id);
  };
  $("#ttRing").addEventListener("click", openSpecial);
  $("#ttCard").addEventListener("click", openSpecial);
  function loadWagons() {
    const n = wagonsPerTrip(), len = trainDishes.length;
    if (!len) {
      $("#wagons").innerHTML = Array.from({ length: Math.min(n, 2) }, () => `<a class="wagon idle" href="#menu" tabindex="-1" aria-hidden="true">
        <span class="plate"><span class="cloche"><img src="img/logo.webp" alt="" /></span></span>
        <span class="chassis"><span class="wtag"><b>${esc(t("freshDaily"))}</b></span></span>
        <span class="wheel"></span><span class="wheel"></span></a>`).join("");
      return;
    }
    const set = Array.from({ length: Math.min(n, len) }, (_, k) => trainDishes[(trainTrip * n + k) % len]);
    $("#wagons").innerHTML = set.map((i) => `<button type="button" class="wagon" data-dish="${esc(i.id)}" aria-label="${esc(nm(i))}${tagOf(i) ? " " + esc(tagOf(i)) : ""} ${money(i.price)}">
        <span class="plate"><img src="${esc(i.img)}" alt="" /></span>
        <span class="chassis"><span class="wtag"><b class="${nm(i).length > 15 ? "long" : ""}">${esc(nm(i))}</b><i dir="ltr">${money(i.price)}</i></span></span>
        <span class="wheel"></span><span class="wheel"></span>
      </button>`).join("");
  }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function untilVisible() { while (document.hidden || !heroInView) await sleep(400); }
  let heroInView = true;
  new IntersectionObserver(([e]) => { heroInView = e.isIntersecting; }).observe($("#hero"));
  function stopX(train, scene) {
    const w = train.getBoundingClientRect().width, vw = scene.clientWidth;
    if (w + 32 >= vw) return Math.max(4, Math.round(vw - w - 6)); // narrow screens: keep the engine and plate in view
    return w + 32 < vw ? Math.round((vw - w) / 2 + Math.min(120, (vw - w) / 4)) : Math.round(vw - w - 12); // keep the engine in view on phones
  }
  async function runTrain() {
    trainLoop = true;
    const scene = $("#scene"), train = $("#cargoTrain"), body = $("#trainBody");
    if (reduceMotion) { train.style.transform = `translateX(${stopX(train, scene)}px)`; trainLoop = false; return; }
    for (;;) {
      await untilVisible();
      const vw = scene.clientWidth, w = train.getBoundingClientRect().width, x = stopX(train, scene);
      // pull in
      scene.classList.add("moving");
      const arrive = train.animate([{ transform: `translateX(${-w - 60}px)` }, { transform: `translateX(${x}px)` }], { duration: 3000, easing: "cubic-bezier(.12,.75,.25,1)", fill: "forwards" });
      setTimeout(() => sparks(), 2000);
      await arrive.finished;
      scene.classList.remove("moving");
      body.animate([{ transform: "translateY(0)" }, { transform: "translate(5px, 3px)" }, { transform: "translate(-2px,-1px)" }, { transform: "none" }], { duration: 500, easing: "ease-out" });
      puffBurst(6);
      // wait at the platform (longer while someone is pointing at it)
      for (let t0 = Date.now(); Date.now() - t0 < 7500 || trainHold;) await sleep(250);
      await untilVisible();
      // leave
      scene.classList.add("moving");
      const leave = train.animate([{ transform: `translateX(${x}px)` }, { transform: `translateX(${vw + 60}px)` }], { duration: 2600, easing: "cubic-bezier(.6,0,.9,.4)", fill: "forwards" });
      await leave.finished;
      trainTrip++;
      loadWagons();
      await sleep(700);
    }
  }
  // steam: a gentle puff while waiting, a busy chuff while moving
  setInterval(() => {
    if (reduceMotion || document.hidden || !heroInView) return;
    const moving = $("#scene").classList.contains("moving");
    if (moving || Math.random() < 0.35) puffBurst(1);
  }, 260);
  function puffBurst(n) {
    const stack = $("#chimney");
    if (!stack || reduceMotion) return;
    for (let k = 0; k < n; k++) {
      const p = document.createElement("span");
      p.className = "puff";
      stack.appendChild(p);
      const drift = $("#scene").classList.contains("moving") ? -90 : -20;
      p.animate([
        { transform: "translate(0,0) scale(.35)", opacity: 0.85 },
        { transform: `translate(${drift + Math.random() * 30}px, ${-70 - Math.random() * 40}px) scale(${2.2 + Math.random()})`, opacity: 0 },
      ], { duration: 1500 + Math.random() * 600, delay: k * 90, easing: "ease-out" }).onfinish = () => p.remove();
    }
  }
  function sparks() {
    const scene = $("#scene"), sr = scene.getBoundingClientRect();
    $$("#cargoTrain .wheel, #cargoTrain .dwheel").slice(0, 8).forEach((wheel) => {
      const r = wheel.getBoundingClientRect();
      for (let k = 0; k < 3; k++) {
        const s = document.createElement("span");
        s.className = "spark";
        s.style.left = r.left - sr.left + r.width / 2 + "px";
        s.style.top = r.bottom - sr.top - 4 + "px";
        scene.appendChild(s);
        s.animate([{ transform: "translate(0,0)", opacity: 1 }, { transform: `translate(${-30 - Math.random() * 50}px, ${-10 - Math.random() * 25}px)`, opacity: 0 }],
          { duration: 450 + Math.random() * 300, delay: Math.random() * 600, easing: "ease-out" }).onfinish = () => s.remove();
      }
    });
  }
  $("#cargoTrain").addEventListener("pointerenter", () => { trainHold = true; });
  $("#cargoTrain").addEventListener("pointerleave", () => { trainHold = false; });
  $("#cargoTrain").addEventListener("click", (e) => {
    const w = e.target.closest("[data-dish]");
    if (!w) return;
    if (state.branch !== trainBranch) { openDialog($("#pickSheet")); toast(t("chooseFirst")); return; }
    openItem(w.dataset.dish);
  });

  // ---------- Route map ----------
  function renderRoute() {
    const map = $("#routeMap");
    let i = 0;
    map.innerHTML = Object.entries(LINES).map(([lid, line]) => {
      const stops = BRANCHES.filter((b) => b.line === lid);
      return `<div class="line" data-line="${lid}" style="--c:${line.c}">
        <div class="line-name"><i>${line.code}</i>${esc(t("lineName", line))}</div>
        <div class="line-track">
          ${stops.map((b) => `<button type="button" class="stop ${b.menu ? "" : "nomenu"} ${state.branch === b.id ? "sel" : ""}" data-branch="${b.id}" style="--i:${i++}" aria-pressed="${state.branch === b.id}">
              <span class="stop-dot"></span><span class="stop-name">${esc(nm(b))}</span>${b.menu ? "" : `<small>${esc(t("menuSoon"))}</small>`}
            </button>`).join("")}
          <span class="mini-train" aria-hidden="true"></span>
        </div>
      </div>`;
    }).join("");
    requestAnimationFrame(placeTrain);
  }
  function placeTrain() {
    $$(".line", $("#routeMap")).forEach((line) => {
      const sel = $(".stop.sel", line);
      line.classList.toggle("has-train", !!sel);
      if (!sel) return;
      const train = $(".mini-train", line);
      train.style.left = sel.offsetLeft + sel.offsetWidth / 2 + "px";
    });
  }
  addEventListener("resize", () => requestAnimationFrame(placeTrain));
  let lastWagons = wagonsPerTrip();
  addEventListener("resize", () => { fitTrain(); if (wagonsPerTrip() !== lastWagons) { lastWagons = wagonsPerTrip(); loadWagons(); } });

  async function renderArrival() {
    const box = $("#arrival");
    const b = branchById(state.branch);
    if (!b) { box.innerHTML = `<p class="arrival-empty">${esc(t("pickPrompt"))}</p>`; return; }
    const line = lineOf(b);
    let menu = null;
    if (b.menu) { try { menu = await getMenu(b.id); } catch { /* offline */ } }
    const st = menu ? openStatus(menu) : null;
    const addr = ADDRESS[b.id] ? nm(ADDRESS[b.id]) : menu?.address || "";
    const wa = b.wa ? `https://wa.me/${b.wa}?text=${encodeURIComponent(t("waHello", nm(b)))}` : "";
    box.innerHTML = `<div class="arrival-card" style="--c:${line.c}">
      <div class="arrival-sign"><small>${esc(t("nowArriving"))}</small><b>${esc(nm(b))}</b></div>
      <div class="arrival-info">
        <p><b>${esc(t("lineName", line))}</b>${addr ? ` · ${esc(addr)}` : ""}</p>
        <p class="${st ? (st.open ? "open" : "closed") : ""}">${esc(st ? st.label : b.menu ? t("hoursUnknown") : t("noMenuYet"))}</p>
        <p class="phones">${[b.wa, b.tel].filter(Boolean).map((n) => `<a href="tel:+${n}" dir="ltr">+${fmtPhone(n)}</a>`).join("")}</p>
      </div>
      <div class="arrival-actions">
        ${b.menu ? `<a class="btn btn-brass" href="#menu">${esc(t("seeMenu"))}</a>` : ""}
        ${wa ? `<a class="btn btn-ghost" href="${wa}" target="_blank" rel="noopener">${esc(t("whatsapp"))}</a>` : ""}
        <a class="btn btn-ghost" href="tel:+${b.tel}">${esc(t("call"))}</a>
      </div>
    </div>`;
  }
  const fmtPhone = (d) => (d.startsWith("961") ? `961 ${d.slice(3, d.length - 6)} ${d.slice(-6, -3)} ${d.slice(-3)}` : d);

  async function selectBranch(id, { scroll = false } = {}) {
    const b = branchById(id);
    if (!b || id === state.branch) { if (scroll) $(b?.menu ? "#menu" : "#stations").scrollIntoView({ behavior: "smooth" }); return; }
    if (state.cart.lines.length && state.cart.branch && state.cart.branch !== id) {
      if (!confirm(t("switchConfirm", nm(branchById(state.cart.branch)), nm(b)))) return;
      state.cart = { branch: id, lines: [] }; save("station.cart", state.cart);
    }
    state.branch = id; save("station.branch", id);
    state.quick = null; state.query = ""; $("#search").value = ""; autoDir($("#search"));
    toast(t("arrivingToast", nm(b)));
    await renderAll();
    if (scroll) $(b.menu ? "#menu" : "#arrival").scrollIntoView({ behavior: "smooth" });
  }
  document.addEventListener("click", (e) => {
    const s = e.target.closest("[data-branch]");
    if (!s) return;
    const fromSheet = !!s.closest("#pickSheet");
    if (fromSheet) closeDialog($("#pickSheet"));
    selectBranch(s.dataset.branch, { scroll: fromSheet || !!s.closest(".menu-gate") });
  });
  function renderChip() {
    const b = branchById(state.branch);
    $("#chipName").textContent = b ? nm(b) : t("choose");
    $("#chipDot").style.setProperty("--chip", b ? lineOf(b).c : "var(--brass)");
    $("#pickList").innerHTML = BRANCHES.map((x) => `<button type="button" class="pick ${state.branch === x.id ? "sel" : ""}" data-branch="${x.id}" style="--c:${lineOf(x).c}">
      <i></i><span><b>${esc(nm(x))}</b><small>${esc(t("lineName", lineOf(x)))}${x.menu ? "" : " · " + esc(t("menuSoon"))}</small></span></button>`).join("");
  }
  $("#stationChip").addEventListener("click", () => openDialog($("#pickSheet")));

  // ---------- Menu ----------
  async function renderMenu() {
    const body = $("#menuBody");
    const b = branchById(state.branch);
    $("#menuAt").textContent = b ? t("menuAt", nm(b)) : "";
    $("#menuTools").hidden = true; $("#quickRow").hidden = true; $("#express").hidden = true; $("#emptyState").hidden = true;
    const gateList = BRANCHES.filter((x) => x.menu).map((x) =>
      `<button type="button" class="btn btn-ghost" data-branch="${x.id}" style="--c:${lineOf(x).c}">${esc(nm(x))}</button>`).join("");
    if (!b) {
      $("#menuNote").textContent = "";
      body.innerHTML = `<div class="menu-gate"><p>${esc(t("gate"))}</p><div class="gate-list">${gateList}</div></div>`;
      return;
    }
    if (!b.menu) {
      // A station without an online menu: say so, offer the call, and the other menus
      $("#menuNote").textContent = "";
      body.innerHTML = `<div class="menu-gate nomenu"><p class="gate-lead">${esc(t("noMenuAt", nm(b)))}</p>
        <a class="btn btn-brass" href="tel:+${b.tel}">${esc(t("callStation", nm(b)))} <span dir="ltr">+${fmtPhone(b.tel)}</span></a>
        <p>${esc(t("orBrowse"))}</p><div class="gate-list">${gateList}</div></div>`;
      return;
    }
    if (!state.menus[b.id]) body.innerHTML = `<div class="skeleton-grid">${'<div class="skeleton"></div>'.repeat(4)}</div>`;
    let menu;
    try { menu = await getMenu(b.id); } catch {
      if (state.branch !== b.id) return;
      $("#menuNote").textContent = "";
      body.innerHTML = `<div class="menu-error" role="alert"><p>${esc(t("loadErr"))}</p><button type="button" class="btn btn-brass" data-retry>${esc(t("retry"))}</button></div>`;
      return;
    }
    if (state.branch !== b.id) return; // switched while loading
    $("#menuNote").innerHTML = t("menuUpdated", fmtDate(menu.updated), menu.items.size);
    $("#menuTools").hidden = false; $("#quickRow").hidden = false;

    // Quick lines (only the ones this branch has)
    const quick = QUICK.filter(([, re]) => menu.categories.some((c) => re.test(c.en)));
    $("#quick").innerHTML = quick.map(([k]) => `<button type="button" class="qchip ${state.quick === k ? "on" : ""}" data-quick="${k}">${esc(t("q_" + k))}</button>`).join("");

    const q = state.query.trim().toLowerCase();
    const re = state.quick ? QUICK.find(([k]) => k === state.quick)[1] : null;
    let pf = 0, shown = 0;
    const sections = menu.categories.map((c) => {
      pf++;
      if (re && !re.test(c.en)) return "";
      const items = c.items.filter((i) => !q || `${i.en} ${i.ar} ${i.tag ? i.tag.en + " " + i.tag.ar : ""} ${i.desc_en} ${i.desc_ar} ${c.en} ${c.ar}`.toLowerCase().includes(q));
      if (!items.length) return "";
      shown += items.length;
      return `<section class="cat" id="cat-${esc(c.id)}" data-pf="${pf}" data-name="${esc(nm(c))}">
        <div class="cat-head"><span class="pf">P${pf}</span><div><h3>${esc(nm(c))}</h3>${altNm(c) ? `<span class="alt" lang="${state.lang === "ar" ? "en" : "ar"}">${esc(altNm(c))}</span>` : ""}${c.note ? `<span class="cat-note">${esc(nm(c.note))}</span>` : ""}</div></div>
        <div class="grid">${items.map(cardHtml).join("")}</div>
      </section>`;
    }).join("");
    body.innerHTML = sections;
    $("#emptyState").hidden = shown > 0;
    renderPlatforms();
    renderExpress(menu);
    observeCards(body);
    observeCats();
  }
  function cardHtml(i, n) {
    const img = i.img
      ? `<img src="${esc(i.img)}" alt="" loading="lazy" onload="this.classList.add('ok')" onerror="this.parentNode.classList.add('broken');this.remove()" />`
      : `<div class="noimg"><img class="ok" src="img/logo.webp" alt="" /></div>`;
    return `<article class="card pop ${i.out ? "out" : ""}" data-id="${esc(i.id)}" tabindex="${i.out ? -1 : 0}" style="--d:${(n % 4) * 0.06}s">
      <div class="card-media">${img}</div>
      <div class="card-body">
        <h4>${nameHtml(i)}</h4>${altNm(i) ? `<span class="alt" lang="${state.lang === "ar" ? "en" : "ar"}">${esc(altNm(i))}</span>` : ""}
        ${descHtml(i)}
        <div class="card-foot">
          <span class="fare" data-fare="${money(i.price)}" dir="ltr" aria-label="${money(i.price)}">${fareHtml(money(i.price))}</span>
          ${i.out ? `<span class="out-tag">${esc(t("out"))}</span>` : `<button type="button" class="add" data-add="${esc(i.id)}" aria-label="${esc(t("addTicket"))}: ${esc(nm(i))}${tagOf(i) ? " " + esc(tagOf(i)) : ""}">${esc(t("add"))}</button>`}
        </div>
      </div>
    </article>`;
  }
  const fareHtml = (s) => [...s].map((c) => `<span class="flap${/\d/.test(c) ? "" : " sym"}" aria-hidden="true">${esc(c)}</span>`).join("");
  function renderPlatforms() {
    $("#platforms").innerHTML = $$(".cat").map((s, k) => `<button type="button" class="platform ${k === 0 ? "active" : ""}" data-target="${s.id}"><b>P${s.dataset.pf}</b>${esc(s.dataset.name)}</button>`).join("");
  }
  function renderExpress(menu) {
    const cat = menu.categories.find((c) => /shawarma/i.test(c.en));
    if (!cat || state.quick || state.query) { $("#express").hidden = true; return; }
    const items = cat.items.filter((i) => !i.out && i.img);
    if (!items.length) { $("#express").hidden = true; return; }
    $("#express").hidden = false;
    $("#expressTitle").textContent = nm(cat);
    $("#expressTrack").innerHTML = items.map((i) => `<button type="button" class="xcar" data-open="${esc(i.id)}"><img src="${esc(i.img)}" alt="" loading="lazy" /><span>${nameHtml(i)}<small>${money(i.price)}</small></span></button>`).join("");
  }

  let cardObs, catObs, tabLock = 0;
  function observeCards(root) {
    const cards = $$(".card.pop", root);
    if (reduceMotion || !("IntersectionObserver" in window)) { cards.forEach((c) => c.classList.add("in")); return; }
    cardObs?.disconnect();
    cardObs = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      cardObs.unobserve(e.target);
      e.target.classList.add("in");
      const fare = $(".fare", e.target);
      if (fare) spinFare(fare);
    }), { rootMargin: "0px 0px -5% 0px" });
    cards.forEach((c) => cardObs.observe(c));
  }
  // Fare digits clatter like a split-flap board when a card appears.
  function spinFare(el) {
    $$(".flap", el).forEach((s, i) => {
      const final = s.textContent;
      if (!/\d/.test(final)) return;
      let n = 4 + i;
      const tick = () => {
        if (!s.isConnected) return;
        s.classList.remove("spin"); void s.offsetWidth; s.classList.add("spin");
        s.textContent = --n <= 0 ? final : String((Math.random() * 10) | 0);
        if (n > 0) setTimeout(tick, 60);
      };
      setTimeout(tick, 150);
    });
  }
  function observeCats() {
    catObs?.disconnect();
    catObs = new IntersectionObserver((es) => {
      if (Date.now() < tabLock) return;
      const v = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (v) setPlatform(v.target.id);
    }, { rootMargin: "-170px 0px -55% 0px" });
    $$(".cat").forEach((s) => catObs.observe(s));
  }
  function setPlatform(id) {
    $$(".platform").forEach((p) => p.classList.toggle("active", p.dataset.target === id));
    // Scroll only the tab strip sideways. (scrollIntoView would also scroll the page
    // and yank it back up while the visitor is scrolling down.)
    const a = $(".platform.active"), bar = $("#platforms");
    if (a && bar) {
      const ar = a.getBoundingClientRect(), br = bar.getBoundingClientRect();
      const delta = ar.left + ar.width / 2 - (br.left + br.width / 2); // works for left-to-right and Arabic
      if (Math.abs(delta) > 4) bar.scrollBy({ left: delta, behavior: reduceMotion ? "auto" : "smooth" });
    }
  }
  $("#platforms").addEventListener("click", (e) => {
    const p = e.target.closest(".platform"); if (!p) return;
    tabLock = Date.now() + 1000; setPlatform(p.dataset.target);
    const sec = document.getElementById(p.dataset.target);
    if (!sec) return;
    // Long trips: jump most of the way instantly, then glide the last stretch,
    // so far-away categories arrive in well under a second.
    const dist = sec.getBoundingClientRect().top - 150;
    if (!reduceMotion && Math.abs(dist) > 1600) {
      document.documentElement.style.scrollBehavior = "auto";
      window.scrollTo(0, scrollY + dist - Math.sign(dist) * 700);
      document.documentElement.style.scrollBehavior = "";
    }
    sec.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  });
  // Phones: quick filters get their own row under the sticky bar (next to the search they were cut off)
  const phoneMq = matchMedia("(max-width: 600px)");
  function placeQuick() { const host = phoneMq.matches ? $("#quickRow") : $(".tools-row"); if ($("#quick").parentNode !== host) host.appendChild($("#quick")); }
  phoneMq.addEventListener?.("change", placeQuick); placeQuick();
  $("#quick").addEventListener("click", (e) => {
    const c = e.target.closest("[data-quick]"); if (!c) return;
    state.quick = state.quick === c.dataset.quick ? null : c.dataset.quick;
    renderMenu();
  });
  let searchT;
  $("#search").addEventListener("input", (e) => { clearTimeout(searchT); searchT = setTimeout(() => { state.query = e.target.value; renderMenu(); }, 160); });

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-retry]")) { renderAll(); return; }
    const add = e.target.closest("[data-add]");
    if (add) { e.stopPropagation(); quickAdd(add.dataset.add, add); return; }
    const open = e.target.closest("[data-open]");
    if (open) { openItem(open.dataset.open); return; }
    const card = e.target.closest(".card[data-id]:not(.out)");
    if (card) openItem(card.dataset.id);
  });
  document.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches?.(".card[data-id]:not(.out)")) { e.preventDefault(); openItem(e.target.dataset.id); }
  });

  // ---------- Dish sheet ----------
  const MAX_QTY = 50; // same cap in the dish sheet, quick add and the ticket's +
  const sheet = $("#itemSheet");
  let current = null, qty = 1;
  function curMenu() { return state.branch ? state.menus[state.branch] : null; }
  function openItem(id) {
    const item = curMenu()?.items.get(id);
    if (!item || item.out) return;
    current = item; qty = 1;
    $("#itemMedia").innerHTML = item.img ? `<img src="${esc(item.img)}" alt="" />` : `<div class="noimg"><img src="img/logo.webp" alt="" /></div>`;
    $("#itemTitle").innerHTML = nameHtml(item);
    $("#itemAlt").textContent = altNm(item);
    $("#itemAlt").lang = state.lang === "ar" ? "en" : "ar";
    $("#itemDesc").outerHTML = descHtml(item, "sheet-desc").replace("<p ", '<p id="itemDesc" ') || '<p class="sheet-desc" id="itemDesc"></p>';
    $("#itemNotes").value = ""; autoDir($("#itemNotes"));
    let html = "";
    if (item.sizes.length) html += `<div class="opt-block"><span class="opt-title">${esc(t("size"))} <small>${esc(t("required"))}</small></span>${item.sizes.map((s, k) =>
      `<label class="opt"><input type="radio" name="size" value="${k}" ${k === 0 ? "checked" : ""} /><span>${esc(nm(s))}</span><em>${money(s.price)}</em></label>`).join("")}</div>`;
    item.groups.forEach((g, gi) => {
      html += `<div class="opt-block" data-g="${gi}"><span class="opt-title">${esc(nm(g) || t("options"))} <small>${esc(g.min ? t("required") : t("optional"))}</small></span>${g.options.map((o, k) =>
        `<label class="opt"><input type="${g.max === 1 ? "radio" : "checkbox"}" name="g${gi}" value="${k}" /><span>${esc(nm(o))}</span>${o.price ? `<em>+ ${money(o.price)}</em>` : ""}</label>`).join("")}</div>`;
    });
    $("#itemOptions").innerHTML = html;
    updateSheet();
    openDialog(sheet);
    $(".sheet-body", sheet).scrollTop = 0;
  }
  function selection() {
    const sizeIdx = $("#itemOptions input[name=size]:checked")?.value;
    const size = sizeIdx != null ? current.sizes[+sizeIdx] : null;
    const picked = $$("#itemOptions [data-g] input:checked").map((inp) => [+inp.closest("[data-g]").dataset.g, +inp.value]);
    const opts = picked.map(([g, k]) => current.groups[g].options[k]);
    const unit = (size ? size.price : current.price) + opts.reduce((s, o) => s + o.price, 0);
    return { size, sizeIdx: sizeIdx != null ? +sizeIdx : null, opts, optKeys: picked.map(([g, k]) => `${g}.${k}`), unit };
  }
  function updateSheet() {
    if (!current) return;
    const { unit } = selection();
    $("#itemPrice").innerHTML = `<span class="fare" dir="ltr" aria-label="${money(unit)}">${fareHtml(money(unit))}</span>`;
    $("#qtyOut").textContent = qty;
    $("#addTotal").textContent = money(unit * qty);
  }
  $("#itemOptions").addEventListener("change", updateSheet);
  $("#qtyMinus").addEventListener("click", () => { qty = Math.max(1, qty - 1); updateSheet(); });
  $("#qtyPlus").addEventListener("click", () => { qty = Math.min(MAX_QTY, qty + 1); updateSheet(); });
  $("#itemForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!sheet.open || sheet.classList.contains("closing") || !current) return; // double tap on Add
    const { size, sizeIdx, opts, optKeys } = selection();
    addToCart(current, qty, { size, sizeIdx, opts, optKeys, notes: $("#itemNotes").value.trim() }, $("#itemMedia"));
    closeDialog(sheet);
  });
  function quickAdd(id, btn) {
    const item = curMenu()?.items.get(id);
    if (!item) return;
    if (item.sizes.length || item.groups.length) return openItem(id);
    if (btn.dataset.busy) return; // double tap adds once
    btn.dataset.busy = "1";
    addToCart(item, 1, { size: null, sizeIdx: null, opts: [], optKeys: [], notes: "" }, btn);
    btn.classList.add("done"); btn.textContent = t("added");
    setTimeout(() => { delete btn.dataset.busy; if (btn.isConnected) { btn.classList.remove("done"); btn.textContent = t("add"); } }, 1300);
  }

  // ---------- Ticket (cart) ----------
  // Line key: dish id | size index | extras (group.option) | note, so lines never depend on the display language.
  function addToCart(item, n, sel, fromEl) {
    if (state.cart.branch !== state.branch) state.cart = { branch: state.branch, lines: [] };
    const key = [item.id, sel.sizeIdx ?? "", (sel.optKeys || []).join("+"), sel.notes].join("|");
    const ex = state.cart.lines.find((l) => l.key === key);
    if (ex) ex.qty = Math.min(MAX_QTY, ex.qty + n);
    else state.cart.lines.push({ key, id: item.id, qty: Math.min(MAX_QTY, n), size: sel.size, opts: sel.opts, notes: sel.notes });
    save("station.cart", state.cart);
    flyStub(fromEl, n);
    renderCart(true);
    toast(t("addedToast", nm(item) + (tagOf(item) ? ` (${tagOf(item)})` : "")));
  }
  function lineCalc(l) {
    const item = state.menus[state.cart.branch]?.items.get(l.id);
    if (!item) return null;
    const unit = (l.size ? l.size.price : item.price) + l.opts.reduce((s, o) => s + o.price, 0);
    return { item, unit, total: unit * l.qty };
  }
  // Typed text in the other script (an Arabic note in an English message, a Latin address in an Arabic one)
  // is wrapped in Unicode isolates so WhatsApp keeps it the right way round.
  const isolate = (s) => ((state.lang === "ar" ? /[A-Za-z]/ : AR_RE).test(s) ? `\u2068${s}\u2069` : s);
  // quotes stay outside the isolated note, so they never flip around Arabic text in English (or vice versa)
  const quoteHtml = (s) => (state.lang === "ar" ? `«<bdi>${esc(s)}</bdi>»` : `“<bdi>${esc(s)}</bdi>”`);
  async function renderCart(bump = false) {
    if (state.cart.branch && !state.menus[state.cart.branch]) { try { await getMenu(state.cart.branch); } catch { /* ignore */ } }
    const lines = state.cart.lines.map((l) => ({ l, c: lineCalc(l) })).filter((x) => x.c);
    const count = lines.reduce((s, x) => s + x.l.qty, 0);
    const total = lines.reduce((s, x) => s + x.c.total, 0);
    const tc = $("#ticketCount"); tc.textContent = count; tc.classList.toggle("has", count > 0);
    if (bump) { const b = $("#ticketBtn"); b.classList.remove("punch"); void b.offsetWidth; b.classList.add("punch"); }
    $("#tbCount").textContent = count; $("#tbTotal").textContent = money(total); $("#ticketBar").hidden = count === 0;
    const b = branchById(state.cart.branch || state.branch);
    $("#ticketFrom").textContent = b ? nm(b) : "—";
    $("#punches").innerHTML = "<i></i>".repeat(Math.min(count, 24));
    $("#ticketLines").innerHTML = lines.length ? lines.map(({ l, c }) => {
      const extra = [l.size && esc(nm(l.size)), l.opts.length && esc(l.opts.map(nm).join(", ")), l.notes && quoteHtml(l.notes)].filter(Boolean).join(" · ");
      return `<div class="tline" data-key="${esc(l.key)}">
        <h4>${nameHtml(c.item)}</h4><span class="tprice" dir="ltr">${money(c.total)}</span>
        <p class="tunit"><bdi dir="ltr">${l.qty} × ${money(c.unit)}</bdi></p>
        <div class="tqty"><button type="button" data-dec aria-label="${esc(t("fewer"))}: ${esc(nm(c.item))}">−</button><span>${l.qty}</span><button type="button" data-inc aria-label="${esc(t("more"))}: ${esc(nm(c.item))}">+</button></div>
        ${extra ? `<p class="textra">${extra}</p>` : ""}
      </div>`;
    }).join("") : `<div class="ticket-empty"><b>🎫</b>${esc(t("emptyTicket"))}</div>`;
    $("#ticketFoot").hidden = !lines.length;
    $("#ticketTotal").textContent = money(total);
    $("#sendLabel").textContent = t("sendTo", b ? nm(b) : "");
    $("#sendBtn").disabled = !b?.wa;
    applyMode();
  }
  $("#ticketLines").addEventListener("click", (e) => {
    const row = e.target.closest(".tline"); if (!row || row.classList.contains("leaving")) return;
    const l = state.cart.lines.find((x) => x.key === row.dataset.key); if (!l) return;
    if (e.target.closest("[data-inc]")) l.qty = Math.min(MAX_QTY, l.qty + 1);
    else if (e.target.closest("[data-dec]")) l.qty -= 1; else return;
    const commit = () => { state.cart.lines = state.cart.lines.filter((x) => x.qty > 0); save("station.cart", state.cart); renderCart(); };
    if (l.qty <= 0 && !reduceMotion) { row.classList.add("leaving"); setTimeout(commit, 280); } else commit();
  });

  // Delivery or pickup: name always, address only for delivery
  const orderMode = () => ($("input[name=mode]:checked")?.value === "pickup" ? "pickup" : "delivery");
  function applyMode() {
    const pickup = orderMode() === "pickup";
    $("#addrField").hidden = pickup;
    $("#ticketTo").textContent = t(pickup ? "pickupTo" : "yourDoor");
    if (pickup) showErr("#custAddress", "");
  }
  function showErr(sel, msg) {
    const inp = $(sel), err = $(`#${inp.id}Err`);
    inp.toggleAttribute("aria-invalid", !!msg);
    err.textContent = msg; err.hidden = !msg;
  }
  $$("input[name=mode]").forEach((r) => r.addEventListener("change", () => { applyMode(); saveCustomer(); }));
  $("#custName").addEventListener("input", () => showErr("#custName", ""));
  $("#custAddress").addEventListener("input", () => showErr("#custAddress", ""));
  const saveCustomer = () => save("station.customer", { name: $("#custName").value, address: $("#custAddress").value, mode: orderMode() });
  function validOrder() {
    const name = $("#custName").value.trim(), addr = $("#custAddress").value.trim();
    showErr("#custName", name ? "" : t("needName"));
    showErr("#custAddress", orderMode() === "pickup" || addr ? "" : t("needAddress"));
    const bad = $("#ticketFoot [aria-invalid]");
    if (bad) { bad.focus({ preventScroll: true }); bad.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" }); return false; }
    return true;
  }

  // The kitchen must be able to tell every line apart: same-name dishes carry their tag
  // (Markouk / Pita…), and if two lines would still read the same, the section is added.
  function waMessage() {
    const b = branchById(state.cart.branch);
    const out = [t("waHello", nm(b)), ""];
    let total = 0;
    const rows = state.cart.lines.map((l) => ({ l, c: lineCalc(l) })).filter((x) => x.c);
    const label = ({ c }) => {
      const en = tagIn(c.item, "en"), ar = tagIn(c.item, "ar");
      return [c.item.en && c.item.en + (en ? ` (${en})` : ""), c.item.ar && c.item.ar + (ar ? ` (${ar})` : "")].filter(Boolean).join(" / ");
    };
    const sig = (x) => `${label(x)}|${x.l.size ? x.l.size.en : ""}|${x.l.opts.map((o) => o.en).join("+")}|${x.l.notes}`;
    rows.forEach((x, i) => {
      const { l, c } = x;
      total += c.total;
      let both = label(x);
      if (rows.some((y) => y !== x && y.l.id !== l.id && sig(y) === sig(x))) both += ` [${nm(c.item.cat)}]`;
      out.push(`${i + 1}) ${both} × ${l.qty} — ${money(c.total)}`);
      if (l.size) out.push(`   ${t("waSize")}: ${nm(l.size)}`);
      if (l.opts.length) out.push(`   ${t("waExtras")}: ${l.opts.map(nm).join(", ")}`);
      if (l.notes) out.push(`   ${t("waNote")}: ${isolate(l.notes)}`);
    });
    out.push("", `${t("waTotal")}: ${money(total)}`);
    const name = $("#custName").value.trim(), addr = $("#custAddress").value.trim(), pickup = orderMode() === "pickup";
    out.push(`${t("waType")}: ${t(pickup ? "waPickup" : "waDelivery")}`);
    if (name) out.push(`${t("waName")}: ${isolate(name)}`);
    if (addr && !pickup) out.push(`${t("waAddress")}: ${isolate(addr)}`);
    return out.join("\n");
  }
  let sendLock = 0;
  $("#sendBtn").addEventListener("click", () => {
    const b = branchById(state.cart.branch);
    if (!b?.wa || !state.cart.lines.length) return;
    if (!validOrder()) return;
    if (Date.now() < sendLock) return; // double tap opens WhatsApp once
    sendLock = Date.now() + 1500;
    saveCustomer();
    const stamp = $("#stamp"); stamp.classList.remove("go"); void stamp.offsetWidth; stamp.classList.add("go");
    const url = `https://wa.me/${b.wa}?text=${encodeURIComponent(waMessage())}`;
    setTimeout(() => window.open(url, "_blank", "noopener"), reduceMotion ? 0 : 700);
  });
  const drawer = $("#ticketDrawer");
  function openTicket() { renderCart(); openDialog(drawer); }
  $("#ticketBtn").addEventListener("click", openTicket);
  $("#ticketBar").addEventListener("click", openTicket);

  function flyStub(fromEl, n) {
    if (reduceMotion || !fromEl) return;
    const target = innerWidth <= 600 && !$("#ticketBar").hidden ? $("#ticketBar") : $("#ticketBtn");
    const a = fromEl.getBoundingClientRect(), b = target.getBoundingClientRect();
    const s = document.createElement("div");
    s.className = "stub"; s.textContent = `×${n}`;
    const sx = a.left + a.width / 2 - 35, sy = a.top + a.height / 2 - 19;
    Object.assign(s.style, { left: sx + "px", top: sy + "px" });
    document.body.appendChild(s);
    const dx = b.left + b.width / 2 - 35 - sx, dy = b.top + b.height / 2 - 19 - sy;
    s.animate([
      { transform: "translate(0,0) rotate(0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 110}px) rotate(-200deg) scale(1.1)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) rotate(-360deg) scale(0.35)`, opacity: 0.7 },
    ], { duration: 820, easing: "cubic-bezier(.5,0,.5,1)" }).onfinish = () => s.remove();
  }

  // ---------- Dialogs ----------
  // Each open sheet adds a history entry, so the phone's Back button closes it instead of
  // leaving the site. Closing by ×, Escape, backdrop or Add consumes that entry again.
  const openStack = []; // ids of dialogs we opened, oldest first
  let backPending = false, pushAfterBack = null;
  const syncLock = () => document.documentElement.classList.toggle("locked", !!document.querySelector("dialog[open]:not(.closing)"));
  function openDialog(d) {
    if (d.open) return;
    d.classList.remove("closing");
    d.showModal();
    syncLock();
    if (openStack.includes(d.id)) return;
    openStack.push(d.id);
    if (backPending) pushAfterBack = d.id; else pushSheet(d.id);
  }
  // The scroll position isn't restored when we come back to the page's entry (the sheet kept
  // the page still; after picking a station we may have scrolled to the menu on purpose).
  // scrollRestoration belongs to each history entry, so set it on the page's entry before pushing.
  function pushSheet(id) {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    history.pushState({ sheet: id }, "");
  }
  function finishClose(d) { d.classList.remove("closing"); if (d.open) d.close(); syncLock(); }
  function closeDialog(d, fromHistory = false) {
    if (!d.open || d.classList.contains("closing")) return;
    const k = openStack.indexOf(d.id);
    if (k >= 0) openStack.splice(k, 1);
    if (!fromHistory && history.state?.sheet === d.id) { backPending = true; history.back(); }
    if (reduceMotion) { finishClose(d); return; }
    d.classList.add("closing");
    syncLock(); // the page can scroll again right away (e.g. to the menu after picking a station)
    setTimeout(() => finishClose(d), 280);
  }
  addEventListener("popstate", (e) => {
    if ("scrollRestoration" in history && !e.state?.sheet) history.scrollRestoration = "auto";
    if (backPending) { // our own history.back() after a close
      backPending = false;
      if (pushAfterBack && openStack.includes(pushAfterBack)) pushSheet(pushAfterBack);
      pushAfterBack = null;
      return;
    }
    // Back pressed: close every sheet opened after the entry we're now on
    const keep = e.state?.sheet ? openStack.indexOf(e.state.sheet) : -1;
    openStack.slice(keep + 1).reverse().forEach((id) => closeDialog(document.getElementById(id), true));
  });
  $$("dialog").forEach((d) => {
    d.addEventListener("cancel", (e) => { e.preventDefault(); closeDialog(d); });
    d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) closeDialog(d); });
    d.addEventListener("close", () => { const k = openStack.indexOf(d.id); if (k >= 0) openStack.splice(k, 1); syncLock(); });
  });

  // ---------- Scroll effects ----------
  const topbar = $("#topbar");
  let lastY = scrollY;
  function onScroll() {
    const y = scrollY;
    topbar.classList.toggle("scrolled", y > 40);
    const anyOpen = !!document.querySelector("dialog[open]");
    if (y > 500 && y > lastY + 4 && !anyOpen) { topbar.classList.add("hide"); document.body.classList.add("nav-hidden"); }
    else if (y < lastY - 4 || y < 500) { topbar.classList.remove("hide"); document.body.classList.remove("nav-hidden"); }
    lastY = y;
    const tools = $("#menuTools");
    if (!tools.hidden) tools.classList.toggle("stuck", tools.getBoundingClientRect().top <= 70);
  }
  addEventListener("scroll", () => requestAnimationFrame(onScroll), { passive: true });

  function observeReveals() {
    const els = $$(".reveal:not(.in), .route-map:not(.in)");
    if (reduceMotion || !("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    const o = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); o.unobserve(e.target); if (e.target.id === "routeMap") setTimeout(placeTrain, 50); } }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach((e) => o.observe(e));
  }
  // Stat counters roll up like an odometer.
  function observeStats() {
    const o = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      o.unobserve(e.target);
      const to = +e.target.dataset.to, suf = e.target.dataset.suffix || "";
      if (reduceMotion) { e.target.textContent = to + suf; return; }
      const t0 = performance.now();
      const step = (now) => { const k = Math.min(1, (now - t0) / 1400); e.target.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + suf; if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }), { threshold: 0.6 });
    $$(".flapnum").forEach((el) => o.observe(el));
  }

  // ---------- Boot ----------
  async function renderAll() {
    renderChip();
    renderRoute();
    $("#routeMap").classList.add(...($("#routeMap").dataset.seen ? ["in"] : []));
    await Promise.all([renderArrival(), renderMenu(), renderTrain()]);
    renderCart();
  }
  const cust = load("station.customer", {});
  $("#custName").value = cust.name || "";
  $("#custAddress").value = cust.address || "";
  if (cust.mode === "pickup") $("#modePickup").checked = true;
  $$("[data-dir-auto]").forEach(autoDir);
  applyLang();
  observeReveals();
  observeStats();
  onScroll();
  // keep the route map's "drawn" state across re-renders (language switch etc.)
  new MutationObserver(() => { const m = $("#routeMap"); if (m.classList.contains("in")) m.dataset.seen = "1"; }).observe($("#routeMap"), { attributes: true, attributeFilter: ["class"] });
  setInterval(() => { if (!document.hidden) renderArrival(); }, 60000);
})();
