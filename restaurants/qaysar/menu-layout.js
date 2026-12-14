/* Al Qaysar: how the menu is grouped on the site (their own menu has 15 sections).
 * 6 groups by how people order, small headings inside, sizes of the same dish as one row,
 * and a chicken / meat tag for the "Chicken or meat?" switch.
 * Item IDs come from data/menu.json. A new dish lands in its section's default group automatically.
 */
window.QY_LAYOUT = (() => {
  const GROUPS = [
    { id: "sand", icon: "🌯", en: "Sandwiches", ar: "سندويشات", subs: [["shawarma", "Shawarma", "شاورما"], ["grill", "From the grill", "عالفحم"], ["burgers", "Burgers", "برغر"], ["snack", "Snack sandwiches", "سناك"]] },
    { id: "meals", icon: "🍗", en: "Meals & plates", ar: "وجبات وصحون", subs: [["broasted", "Broasted & crispy", "بروستد وكرسبي"], ["grill", "Charcoal grill", "مشاوي عالفحم"], ["shawarma", "Shawarma meals", "وجبات شاورما"], ["main", "Main dishes", "أطباق رئيسية"]] },
    { id: "share", icon: "🔥", en: "For sharing", ar: "للمشاركة", subs: [["kilo", "By the kilo", "بالكيلو"], ["feast", "Feasts", "ولائم"]] },
    { id: "mezze", icon: "🥗", en: "Mezze & sides", ar: "مقبلات وجوانب", subs: [["cold", "Cold mezze", "مقبلات باردة"], ["hot", "Hot mezze & fries", "مقبلات ساخنة وبطاطا"], ["salads", "Salads", "سلطات"], ["extras", "Extras", "إضافات"]] },
    { id: "drinks", icon: "🥤", en: "Drinks", ar: "مشروبات", subs: [["soft", "Soft drinks", "مشروبات غازية"], ["fresh", "Fresh", "طازة"], ["hot", "Hot drinks", "مشروبات ساخنة"]] },
    { id: "sweets", icon: "🍫", en: "Sweets", ar: "حلو", subs: [["crepes", "Crepes", "كريب"]] },
  ];
  // Their section → [group, heading] by default.
  const SECTION = {
    Sandwiches: ["sand", "snack"], "Grilled Sandwiches": ["sand", "grill"], Burgers: ["sand", "burgers"], SHAWARMA: ["sand", "shawarma"],
    BROASTED: ["meals", "broasted"], "Grilled Platers": ["meals", "grill"], "MAIN COURSE": ["meals", "main"],
    "Cold Appetizer": ["mezze", "cold"], "Hot Appetizer": ["mezze", "hot"], Salad: ["mezze", "salads"], EXTRAS: ["mezze", "extras"],
    "SOFT DRINKS": ["drinks", "soft"], "Cold Drinks": ["drinks", "fresh"], "Hot Drinks": ["drinks", "hot"], "M-DESSERT": ["sweets", "crepes"],
  };
  // Single dishes that belong somewhere else.
  const MOVE = {
    130: ["mezze", "hot"], 431: ["mezze", "hot"], 802: ["share", "feast"],
    466: ["meals", "shawarma"], 467: ["meals", "shawarma"], 638: ["meals", "shawarma"], 640: ["meals", "shawarma"],
    651: ["share", "kilo"], 741: ["share", "kilo"], 754: ["share", "kilo"],
    709: ["share", "feast"], 708: ["share", "feast"], 839: ["share", "feast"], 841: ["share", "feast"],
  };
  // The same dish in different sizes / breads: one row with choices. First ID is the default choice.
  const FAMILIES = [
    { ids: ["684", "182", "569"], en: "Grilled wings", ar: "جوانح مشوية", labels: [["12 pcs", "12 حبة"], ["24 pcs", "24 حبة"], ["36 pcs", "36 حبة"]] },
    { ids: ["445", "444"], en: "Charcoal chicken", ar: "فروج عالفحم", labels: [["Half", "نص"], ["Whole", "كامل"]] },
    { ids: ["434", "446"], en: "Grilled kafta", ar: "كفتة مشوية", labels: [["Plate", "صحن"], ["1 kg", "كيلو"]] },
    { ids: ["395", "402"], en: "Grilled kebab", ar: "كباب مشوي", labels: [["Plate", "صحن"], ["1 kg", "كيلو"]] },
    { ids: ["436", "442"], en: "Red taouk", ar: "طاووق أحمر مشوي", labels: [["Plate", "صحن"], ["1 kg", "كيلو"]] },
    { ids: ["437", "845", "440"], en: "Grilled meat", ar: "لحمة مشوية", labels: [["Plate", "صحن"], ["½ kg", "نص كيلو"], ["1 kg", "كيلو"]] },
    { ids: ["745", "438", "443"], en: "Mixed grill", ar: "مشاوي مشكل", labels: [["Plate", "صحن"], ["½ kg", "نص كيلو"], ["1 kg", "كيلو"]] },
    { ids: ["289", "290"], en: "Broasted", ar: "بروستد", labels: [["4 pcs", "4 قطع"], ["8 pcs", "8 قطع"]] },
    { ids: ["774", "291", "513"], en: "Crispy", ar: "كرسبي", labels: [["3 pcs", "3 قطع"], ["5 pcs meal", "وجبة 5 قطع"], ["10 pcs", "10 قطع"]] },
    { ids: ["754", "741"], en: "Chicken shawarma by weight", ar: "شاورما دجاج بالوزن", labels: [["½ kg + fries", "نص كيلو + بطاطا"], ["1 kg", "كيلو"]] },
    { ids: ["464", "639"], en: "Meat shawarma sandwich", ar: "سندويش شاورما لحمة", labels: [["Regular", "عادي"], ["Markouk", "مرقوق"]] },
    { ids: ["465", "637"], en: "Chicken shawarma sandwich", ar: "سندويش شاورما دجاج", labels: [["Regular", "عادي"], ["Markouk", "مرقوق"]] },
    { ids: ["466", "640"], en: "Meat shawarma meal", ar: "وجبة شاورما لحمة", labels: [["Regular", "عادية"], ["Al Qaysar markouk", "مرقوق القيصر"]] },
    { ids: ["467", "638"], en: "Chicken shawarma meal", ar: "وجبة شاورما دجاج", labels: [["Regular", "عادية"], ["Al Qaysar markouk", "مرقوق القيصر"]] },
  ];
  // Chicken / meat for the switch (by the English name). A dish can be both (mixed grill).
  // Dishes that are neither (seafood, fries, rice, pasta, the Al Qaysar box) get no tag and show under
  // both switches, so nothing ever disappears from the menu.
  function protein(en) {
    const s = String(en || "").toLowerCase(), out = [];
    if (/mixed grill/.test(s)) return ["chicken", "meat"];
    const chicken = /chicken|taouk|tawook|wing|broasted|crispy|zinger|francisco|fajita|\bsub\b|boneless|rizo|master|rotisserie|doner chicken/.test(s);
    if (chicken) out.push("chicken");
    if (/meat|beef|kafta|kebab|lamb|rosto|philadelphia|steak/.test(s) || (/burger/.test(s) && !chicken)) out.push("meat");
    return out;
  }
  return { GROUPS, SECTION, MOVE, FAMILIES, protein };
})();
