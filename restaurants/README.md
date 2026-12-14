# Restaurant sites

Interactive restaurant websites. Each restaurant lives in its own folder.

## Live demos (Cloudflare, free plan)

| Site | Link |
|---|---|
| Blaze | https://blaze-demo.mahmoudhaidar.workers.dev/ |
| Station | https://station-demo.mahmoudhaidar.workers.dev/ |
| Food Bae | https://foodbae-demo.mahmoudhaidar.workers.dev/ |
| Khalifeh | https://khalifeh-demo.mahmoudhaidar.workers.dev/ |
| Al Qaysar | https://qaysar-demo.mahmoudhaidar.workers.dev/ |
| Tropicana | https://tropicana-demo.mahmoudhaidar.workers.dev/ |

Publish or update a site with one command (needs a Cloudflare API token, "Edit Cloudflare Workers" template):

```
./restaurants/deploy/deploy.sh blaze      # or station / foodbae / khalifeh / qaysar
```

For a **pitch link**, add `--demo`: the link asks for a password, stops working after 7 days, shows a "Demo by Siraj · not for public use" strip, turns ordering/WhatsApp/call buttons into a demo notice, and ships scrambled (minified) code. The password is printed once at the end. Options: `DEMO_DAYS=14`, `DEMO_PASSWORD=...`, `DEMO_NAME=...`.

```
./restaurants/deploy/deploy.sh foodbae --demo
```

`deploy/build-worker.js` packs a site's files into a single Cloudflare Worker (no build step), keeps the
noindex header, and for Blaze adds the `/api/menu` live-menu proxy. All demos are hidden from search engines. A pasted demo link shows a preview (name + the site's `og:image`, served at `/__og` without the password); everything else stays locked.

| Restaurant | Folder | Status |
|---|---|---|
| Blaze (Nashville hot chicken, Beirut) | `blaze/` | Redesign pitch demo |
| Station / المحطة (Lebanese resto-café, 10 branches) | `station/` | Redesign pitch demo |
| Food Bae (burgers, zingers, Fit Bae, Beirut) | `foodbae/` | Redesign pitch demo (draft) |
| Khalifeh (Lebanese restaurant, manakish to grills) | `khalifeh/` | Redesign pitch demo (draft) |
| Al Qaysar (grills, shawarma, broasted, Chiyah) | `qaysar/` | Redesign pitch demo (draft) |
| Tropicana (burgers, crispy, taouk, arayes; 6 branches) | `tropicana/` | Redesign pitch demo (draft) |

## Blaze

Plain HTML/CSS/JS, no build step.

- **Live menu:** `app.js` reads `/api/menu`, which is proxied to Blaze's existing system at blaze-menu.com (by the Cloudflare Worker; `_redirects` does the same if the folder is ever hosted on Netlify). Prices, stock, hours and discounts stay in sync with their `/staff` editor. It checks for menu changes every minute.
- **Fallback:** if the live menu can't be reached, it shows `menu-snapshot.json` (saved copy).
- **Ordering:** cart → WhatsApp message to the number for the chosen delivery area.
- **Private demo:** `noindex` meta tag and `X-Robots-Tag` header keep it out of search engines.

Preview locally with any static server that proxies `/api/*` to `https://blaze-menu.com` (without the proxy it falls back to the snapshot).

### Things to confirm with Blaze before going live
- **Prices** now follow Blaze's own discount rules (`discountMode`), checked against their live site.
- **Soft Drinks:** the description lists 7 flavours but their data has no choice for it.
- **Spice level** on the Duo and the Takeover (their own site asks for it).
- How many people the Takeover feeds (we say 4), and the "two delivery zones" line.
- Our display-only typo fixes (`TEXT_FIXES` in `app.js`), the Instagram handle, discount codes and delivery hours (not in the demo).
- **Opening hours:** their system has the default 00:00–00:00 for every day, so the site shows no hours or open/closed status. Fill them in on their `/staff` page, or set `HOURS_OVERRIDE` in `blaze/app.js`.
- **How many people The Blaze Takeover feeds:** currently a placeholder of 4 (`FEEDS_GUESS` in `blaze/app.js`).
- **Instagram handle** in the footer: `@blaze.hotchicken`.
- **Higher-resolution photos:** the dish photos are 300px wide and look soft in the large photo strip.

## Station

Plain HTML/CSS/JS, no build step. Train-station theme: a food train that pulls into the hero's platform carrying plates of real dishes (tap one to order), the 10 branches as stops on three metro lines, a timetable menu, and the cart as a train ticket. English / Arabic switch (Arabic is right-to-left).

- **Menus per branch:** `data/menus/<branch>.json`, saved from each branch's ordering page. Refresh with `node tools/update-menus.js` (run from `station/`, needs Playwright). Five branches have readable online menus: Hadath, Mazraa, Moawad, Khaldeh, Saida. Nabatieh, Bar Elias, Mekseh, Ferzol and Baalbek show "menu coming soon" with a call button: their menu links don't load (Nabatieh has none).
- **Photos:** loaded from the ordering platform's image server (fbgcdn.com). Hadath's own photos are tiny placeholders, so the script reuses the same dish's photo from another branch (177 of 214 matched).
- **Placeholder photos:** about 4 in 10 dishes have Station's logo uploaded as their "photo". The refresh script detects it by fingerprint and drops it, so those dishes show a plain logo tile and never ride the train. Real photos for them would help a lot.
- **Ordering:** ticket → WhatsApp to the chosen branch, message includes English + Arabic dish names.

### Testing
`node tests/run-tests.js` (from `station/`) opens the site in a headless browser and checks 66 things: menu data, every branch, search and filters, the ticket and the WhatsApp message, Arabic, phone layout, reduced motion, and that scrolling never jumps. Add `--images` to also check that dish photos load. Failures save a screenshot to `tests/output/`. Run it after every change, and after refreshing menus.

### Things to confirm with Station before going live
- Arabic names we added (سطل بحريات مشكّل، موز وحليب نوتيلا، كيك، برغر) and the Khaldeh landmark in Arabic.
- Same-name dishes are told apart by a tag (Markouk / Pita, Full / Half, sizes) worked out from the description.
- **WhatsApp numbers:** taken from each branch's ordering page (`wa` in `BRANCHES` in `station/app.js`). The Contact page lists different (landline) numbers, used for the Call button.
- **Hadath's opening hours:** not in its menu data, so the site says "Call for opening hours".
- **The about-section numbers** (20+ years, 10 branches, 85k orders) come from their current About page.

## Food Bae

Phone-first ordering (95% of their orders are on phones), styled like their Instagram posters, with a dating-app wink that matches their slogan "Too Good To Ghost".

- **Menu:** `data/menu.json`, saved from their Restbits page. Refresh with `node tools/update-menu.js` (no browser needed). 74 dishes with photos; protein/calorie numbers are only shown where Food Bae lists them.
- **Features:** swipe deck ("Can't decide? Swipe": right = match, left = ghost), compact poster deals row from their combos with the match-day card first, Fit Bae mode (high-protein first), "Same as last time?" reorder, "Complete the date" suggestions in the cart (side, drink, dessert), numbered 3-step checkout ending in "Send order on WhatsApp", English/Arabic interface, installable to the home screen (works offline once visited).
- **Owner settings in `data/promo.json`:** the match-day card (`enabled: false` hides it) and `soldOut` (dish ids shown as "Ghosted us today" with an alternative).
- **Arabic dish names:** `data/menu-ar.json` (dishes, sections and add-ons). Kept separate so a menu refresh never removes them; the English name shows small underneath, and WhatsApp orders include both names. Have Food Bae check the wording.
- **Phones first:** the first dish is about 1.1 screens down on an iPhone 13 (was 2.25 in the first draft).
- **Crushes, sharing, badges:** a heart on each dish saves it to a "Your crushes" row (kept on the phone). "Send to your bae" in the dish window shares a link that opens that dish. Owner badges (Best seller / New) are set in `data/promo.json` under `badges`.
- **Dips and Extras** are separate items on their current menu; here they are offered as optional add-ons inside dishes (dips on savoury dishes, extras on burgers/zingers/sandwiches).

### Things to confirm with Food Bae before going live
- Orders sent while closed: the site warns and asks "send anyway?". Is that OK?
- Rice, Baked Potato and Grilled Veggies offered as burger extras.
- Bae 4 Two: can the two picks be one burger and one sandwich?
- "High protein since 2019", the Arabic wording and the 27 translated descriptions.
- **WhatsApp per branch:** both branches use the WhatsApp number on their current ordering page (`BRANCHES` in `foodbae/app.js`).
- **Opening hours:** their page data says 09:00–17:00 every day.
- **Bir El Abed dine-in:** Instagram said it was temporarily closed, then reopening; check its current status.
- **Add-ons on dishes:** confirm they are happy for dips/extras to be offered inside each dish.
- **Deal card copy:** the flirty bios on combo cards and the Arabic words for what's inside each combo are our drafts (`BIOS` and `INSIDE` in `foodbae/app.js`); have Food Bae check them.
- **Badges:** the Best seller / New dishes in `data/promo.json` are examples picked for the demo; ask which dishes really sell best and which are new.

## Khalifeh

Lebanese restaurant (manakish, mezze, grills, shawarma, juices, argileh). Pitch: **the site follows the time of day** (Beirut time). Morning has a peach sky with a manakish sun, lunch a blue sky with a steaming pot, afternoon an orange sky with a juice sun, night a burgundy sky with stars and a skewer moon. The greeting, "Now serving" and the **Right now** row change with it; visitors can tap the times to preview. Their menu has no photos, so every section has a drawn icon (`icons.js`), and prices sit on blue diamonds taken from their logo.

- **Menu:** `data/menu.json`, from their eMenus page (both Take Away and Dine In price lists, 624 items). Refresh with `node tools/update-menu.js`; it lists any new dish that still needs an English name.
- **English names:** `data/menu-en.json`, keyed by the Arabic name so a refresh never loses them. Translated by us, so have Khalifeh check them.
- **Time of day:** each section's part of the day is set in `SECTIONS` in `tools/update-menu.js`; the hours are `TIMES` in `app.js` (morning from 5:00, lunch 11:00, afternoon 16:00, night 19:00).
- **Easier big menu** (`menu-groups.js`): the menu opens on section tiles and shows one section at a time; dishes that only differ by size or bread are one row with choices (juices 122 rows → 41); big sections are split into small groups (sandwiches: chicken, meat, raw, seafood, cheese & veggie). All worked out from the Arabic names, so a menu refresh keeps working.
- **Ordering:** take-away prices only; the Dine In tab shows dine-in prices without + buttons. WhatsApp messages list the Arabic name first, then the English one.
- **Language:** phones set to Arabic open in Arabic, others in English; switch at the top.

### Things to confirm with Khalifeh before going live
- **Hidden from take-away:** shrimp provençal ($0.13 vs $17.32 dine-in), the staff water and the "صالة" herbal tea.
- Small costs more than medium (mango juice 3.91 vs 3.35, mango and fruit-cocktail chunks); shawarma has both Regular and Medium; dine-in chicken burger listed twice; kafta 1 kg = 12-skewer platter.
- Names we couldn't decode: Mango mo, Loroa cup, Mango napolio plate, Chocolate boot cup.
- **WhatsApp number:** none on their page. `WHATSAPP` in `khalifeh/app.js` is empty, so orders open WhatsApp with the message ready and the customer picks the contact.
- **Opening hours and the time-of-day grouping** (which sections show in the morning, lunch, afternoon, night).
- **English dish names** in `data/menu-en.json`.
- **Address / branches / phone:** not on their page; the footer only links Facebook and Instagram.

## Al Qaysar

Lebanese grill, shawarma and broasted in Chiyah (their menu link is menu.omegasoftware.ca/smokerbae; Instagram SmokerBae.lb). Pitch: **"Night grill"**: charcoal black with an ember glow (no burgundy, so it doesn't look like Khalifeh). Featured dishes are **tap-through stories**: each dish on a plate under a warm spotlight with embers rising, and a huge outlined Arabic word (بيحكي، طعمة، مقرمش، عالفحم…; tap or swipe, hold to pause). Offers are dark tiles with a "who's eating" filter; the menu is dark cards with round plate photos. **+ turns into − n +** on every card, and after a main dish a small **"Complete it"** bar offers fries or a Pepsi in one tap (`SIDES` in `app.js`). Opens in Arabic.

- **Menu grouping** (`menu-layout.js`): their 15 sections become 6 groups (Sandwiches, Meals & plates, For sharing, Mezze & sides, Drinks, Sweets) with small headings inside; sizes of the same dish are one row with choices (wings 12/24/36, broasted 4/8, plate/½ kg/1 kg…), 116 rows → 63; a Chicken / Meat switch filters sandwiches, meals and sharing. New dishes fall into their section's default group.
- **Menu:** `data/menu.json`, the take-away menu from their Omega page (145 items; argileh left out). Refresh with `node tools/update-menu.js` (opens their page in a browser, since their menu API needs a browser session). It lists any new item that still needs names.
- **Names:** `data/menu-i18n.json`, English + Arabic per item ID, with descriptions. Offer `who` (me / two / family / party) is our guess. Their offer photos are posters with old LBP prices, so `photo` points each offer at a clean photo of the matching dish.
- **Ordering:** WhatsApp to 70 999 321 with both names; checkout mentions cash or Whish Money.

### Things to confirm with Al Qaysar before going live
- Prices: meat shawarma meal $11.11 vs markouk meal $8.33, grilled meat 1 kg $44.40, Tea $1.27 ("Tea Box").
- "Zaghloul" in the charcoal chicken dish, salt in the crab sandwich, and the "Featured" offer label.
- **WhatsApp:** is 70 999 321 on WhatsApp? (`WHATSAPP` in `qaysar/app.js`)
- **Whish number:** 70 678 929 is from their Whish post.
- **English and Arabic names**, the story dishes and words (`STORIES` in `app.js`) and the offer groups (`who`).
- **Photos:** their Instagram photos (dark, moody) would look better than the white studio shots from the menu page.

## Tropicana

Snack chain with 6 branches (Chiyah, Hay el Sellom, Dora, Saida, Tyre, Batroun); their menu is tropicanasnack.com/ar/menu, Instagram tropicana.restaurant, slogan "أطيب خبصة". Pitch: **"Khabsa"**: loud orange, red and green, a big أطيب خبصة hero next to a loose pile of small bobbing plates (name and price tags, tap to open; `PILE` in `app.js`), and a **traffic light 🚦** that walks the order: 🔴 pick a branch → 🟠 fill your order → 🟢 send it on WhatsApp. Opens in Arabic (English button at the top).

- **Branches and prices:** every branch has its own prices and its own menu (Batroun is smaller). Before a branch is chosen, prices show "from"; pressing + first asks for the branch. Changing branch drops items that branch doesn't have.
- **Deals** (`data/deals.json`): the offers from their Instagram posters plus the Trio Box (Chiyah, Tyre), front and centre. A deal with `replaces` hides the same dish in the menu where the deal is offered (Double Crunch).
- **Combos:** their "كومبو" items become a choice on the dish (with or without Pepsi); after a quick add in a combo section a small bar offers to turn it into a combo.
- **Menu:** `data/menu.json` (144 dishes, 16 sections, prices per branch in LBP; read from their site on 14 Dec). Refresh with `node tools/update-menu.js` (reads every branch in Arabic and English as a visitor, checks every price, saves small local photos). New sections: Family boxes, Seafood (Tyre); every branch's drinks are sorted into Drinks / Fresh juices / Shakes & smoothies / Coffee & hot drinks, shown as compact rows. Dishes listed under different names per branch are merged (`ALIASES` in the tool).
- **Ordering:** WhatsApp to the chosen branch, Arabic names with English in brackets, delivery or pickup, address and total.

### Things to confirm with Tropicana before going live
- Trio Box (1.7M) has no description or photo on their site; our deal card says "the new family box".
- Chiyah and Tyre no longer list combos on their site: do they still offer them?
- Fries Box 400k / Fries Plate 200k at Saida and Batroun (the reverse of the other branches, but that's on their site).
- Broasted chicken at Dora 1,500,000 (1.15M–1.2M elsewhere); the Sujuk dishes have no description; can Friday deals be ordered on other days?
- **WhatsApp numbers:** 81 555 783 for Chiyah, Hay el Sellom, Dora, Saida and Batroun; 03 928 823 for Tyre (from their posters; `BRANCHES` in `tools/update-menu.js`).
- **Deals:** prices and which branches have them are taken from the Instagram posters (`data/deals.json`).
- **Currency:** prices are LBP only, as on their site.
- **English branch addresses** were written by us.
