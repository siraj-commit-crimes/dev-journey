/* Khalifeh: makes the long menu easier to read.
 * 1. Dishes that only differ by size or bread become one row with choices
 *    (e.g. orange juice small / medium / large / ½ L / gallon).
 * 2. Big sections are split into small groups (e.g. sandwiches: chicken, meat, raw, seafood…).
 * Works on the Arabic names from data/menu.json, so a menu refresh keeps working.
 */
window.KH_GROUPS = (() => {
  // Arabic-aware "whole word" (JavaScript's \b does not work with Arabic letters).
  const W = (x) => new RegExp("(?<![\\u0600-\\u06FF])(?:" + x + ")(?![\\u0600-\\u06FF])");
  // [pattern in the Arabic name, choice id]. Longer phrases first.
  const CHOICES = [
    [/\+\s*زنجبيل/, "ginger"], [/قنينة\s*1\/2\s*ليتر/, "half"], [/غالون/, "gallon"], [W("كبيرة?"), "large"], [W("وسط"), "medium"], [W("صغيرة?"), "small"],
    [/مرقوق\/فرنجي/, "bread"], [/فرنجي/, "french"], [/مرقوق/, "markouk"], [/تورتي+ل?[اي]ا?/, "tortilla"], [W("تركي"), "turkish"],
    [/\/قمحة كاملة/, "grain"], [/جريش/, "wheat"], [/مشروحة/, "veggies"], [W("عالصاج|صاج"), "saj"], [W("عادية?"), "regular"],
  ];
  // Order the choices are shown in, and their labels.
  const ORDER = ["regular", "wheat", "grain", "saj", "veggies", "french", "markouk", "bread", "tortilla", "turkish", "small", "medium", "large", "half", "gallon"];
  const LABEL = {
    en: { regular: "Regular", wheat: "Whole wheat", grain: "Whole grain", saj: "On saj", veggies: "With veggies", french: "French bread", markouk: "Markouk", bread: "Markouk / French", tortilla: "Tortilla", turkish: "Turkish", small: "Small", medium: "Medium", large: "Large", half: "½ L", gallon: "Gallon", ginger: "+ ginger" },
    ar: { regular: "عادي", wheat: "جريش", grain: "قمحة كاملة", saj: "صاج", veggies: "مشروحة", french: "فرنجي", markouk: "مرقوق", bread: "مرقوق/فرنجي", tortilla: "تورتيا", turkish: "تركي", small: "صغير", medium: "وسط", large: "كبير", half: "نص ليتر", gallon: "غالون", ginger: "+ زنجبيل" },
  };
  const tidyAr = (s) => s.replace(/^س\.?\s/, "سندويش ").replace(/^ص\.\s/, "صحن ").replace(/\((منقوشة)\)/, "").replace(/^(كشك|بندورة وبصل)/, "منقوشة $1")
    .replace(/مانغا\s+عصير|عصير\s+مانغا/, "مانغا").replace(W("عصير"), "").replace(/\s*\(\s*250\s*مل\s*\)/, "").replace(/ليترافوكا/, "ليتر افوكا")
    .replace(/بندورة بصل/, "بندورة وبصل").replace(/جبنة\s*و\s*حبش/, "حبش وجبنة").replace(/جبنة\s*و\s*م[ا]?رتديلا/, "جبنة ومرتديلا").replace(/باشين فروت 1\/2 مانغا ليتر/, "قنينة 1/2 ليتر باشين فروت مانغا").replace(/\s+/g, " ").trim();
  function split(ar) {
    let s = tidyAr(ar); const ch = [];
    for (const [re, id] of CHOICES) if (re.test(s)) { ch.push(id); s = s.replace(re, " "); }
    return { base: s.replace(/\s+/g, " ").trim(), choice: ch.length ? ch : ["regular"] };
  }
  // English base name: the English name without the size / bread part.
  const stripEn = (s) => s.replace(/,\s*(small|medium|large|gallon|½ litre bottle|½ litre|whole wheat|whole grain)$/i, "").replace(/ (with veggies|on saj)$/i, "")
    .replace(/ in (French|markouk|markouk \/ French) bread$/i, "").replace(/ tortilla$/i, "").replace(/^Turkish /, "").replace(/ & ginger/, "").replace(/\bsandwich, medium$/, "sandwich").trim();
  const sortKey = (c) => Math.min(...c.filter((x) => x !== "ginger").map((x) => ORDER.indexOf(x)).concat(99)) + (c.includes("ginger") ? 50 : 0);

  // Small groups inside big sections: [section icon, [[group id, test on the Arabic name]...], last-resort group].
  const SUB = {
    sandwich: [[["raw", W("نية|نيه|ني")], ["sea", /سمك|قريدس|تونا/], ["chicken", /دجاج|طاووق|تشكن|تشيكن|زينغر|زنجر|كرسبي|كريسبي|فاهيتا|فرنسيسكو|ماكسيك|تويستر|اسكالوب|بون لس/], ["meat", /لحم|شقف|كفتة|برغر|همبرغر|ستيك|روستو|سجق|مقانق|منسف|موزات|فيلادلفيا|عرايس|قلب|سودة غنم|لسانات|نخاعات|خاروف/]], "light"],
    juice: [[["shakes", /بوظة|غلاسي|شيك|بنانا|كيت كات|بووت|لوروا|نابوليو|ميلك|مانغا مو|بالشوكولا|كباية|كوب/]], "fresh"],
    grill: [[["platters", /جاط|1\s*ك|كلغ/], ["sandwiches", /سندويش/]], "plates"],
    shawarma: [[["platters", /جاط|كيلو|كلغ/], ["sandwiches", /سندويش|^س\.?\s/]], "plates"],
    manakish: [[["extras", /زيادة/], ["mnkmeat", /لحم|كفتة|سجق|مرتديلا|مارتديلا|طرابلسية/], ["cheese", /جبنة|حبش/]], "zaatar"],
  };
  const SUBLABEL = {
    en: { raw: "Raw", sea: "Seafood", chicken: "Chicken", meat: "Meat & burgers", light: "Cheese, eggs & veggie", shakes: "Shakes & ice cream", fresh: "Fresh juices", platters: "Platters & by the kilo", sandwiches: "Sandwiches", plates: "Plates", extras: "Extras", cheese: "Cheese", zaatar: "Za'atar, labneh & veggie", mnkmeat: "Meat, sujuk & mortadella" },
    ar: { raw: "نيّ", sea: "بحريّات", chicken: "دجاج", meat: "لحمة وبرغر", light: "أجبان، بيض وخضرة", shakes: "شيك وبوظة", fresh: "عصير طازة", platters: "جاطات وبالكيلو", sandwiches: "سندويشات", plates: "صحون", extras: "إضافات", cheese: "جبنة", zaatar: "زعتر، لبنة وخضرة", mnkmeat: "لحمة، سجق ومرتديلا" },
  };
  const SUBORDER = { sandwich: ["chicken", "meat", "raw", "sea", "light"], juice: ["fresh", "shakes"], grill: ["sandwiches", "plates", "platters"], shawarma: ["sandwiches", "plates", "platters"], manakish: ["zaatar", "cheese", "mnkmeat", "extras"] };
  function subOf(icon, ar) {
    const r = SUB[icon]; if (!r) return null;
    return (r[0].find(([, re]) => re.test(ar)) || [r[1]])[0];
  }

  // Turn a section's items into rows: { key, base, en, sub, choices: [{ id, choice, item }] }.
  function rows(section, enNames) {
    const map = new Map();
    for (const i of section.items) {
      const { base, choice } = split(i.ar);
      const key = section.id + "|" + base;
      if (!map.has(key)) map.set(key, { key, base, sub: subOf(section.icon, i.ar), choices: [] });
      map.get(key).choices.push({ id: i.id, choice, item: i });
    }
    const out = [...map.values()];
    for (const r of out) {
      r.choices.sort((a, b) => sortKey(a.choice) - sortKey(b.choice));
      const first = r.choices.find((c) => !c.choice.includes("ginger")) || r.choices[0];
      r.base = r.choices.length > 1 ? r.base : first.item.ar;
      const en = enNames[first.item.ar] || "";
      r.en = r.choices.length > 1 ? stripEn(en) : en;
      // Start on the regular / medium choice when there is one.
      r.pick = (r.choices.find((c) => c.choice[0] === "regular") || r.choices.find((c) => c.choice[0] === "medium") || r.choices[0]).id;
      r.from = Math.min(...r.choices.map((c) => c.item.price));
    }
    return out;
  }
  const choiceLabel = (choice, lang) => [...choice].sort((a, b) => (a === "ginger") - (b === "ginger")).map((x) => LABEL[lang][x]).join(" ");
  const subLabel = (id, lang) => SUBLABEL[lang][id] || id;
  const subOrder = (icon) => SUBORDER[icon] || null;
  return { rows, choiceLabel, subLabel, subOrder };
})();
