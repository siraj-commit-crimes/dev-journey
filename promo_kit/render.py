"""Turn a promotion kit into a page to work from (HTML) and a Markdown copy."""

import html

import plan

POST_TITLES = {
    "announce": "Announcement", "speakers": "Meet the speakers", "learn": "3 things you'll learn",
    "teaser": "Teaser", "live": "Starting in 1 hour",
}
EMAIL_TITLES = {
    "confirmation": "Confirmation", "invite": "Personal invite", "reminder": "Reminder (day before)",
    "last_call": "Last reminder (1 hour before)", "attended": "Thank you (attended)", "missed": "Sorry we missed you",
}


def _date(schedule, key):
    day = schedule.get(key)
    return day.strftime("%a %d %b") if day else "On registration"


def _speaker_text(kit, name):
    return next((s["text"] for s in kit["share_kit"]["speakers"] if s["name"] == name), "")


# ---------- HTML ----------

def to_html(brief, english, arabic, schedule, warnings):
    e = html.escape

    def copy_block(text, lang="en"):
        rtl = ' dir="rtl" lang="ar"' if lang == "ar" else ""
        label = "النص · عربي" if lang == "ar" else "English"
        return (f'<div class="txt"{rtl}><div class="bar"><span>{label}</span>'
                f'<button onclick="cp(this)">Copy</button></div><pre>{e(text)}</pre></div>')

    def pair(en_text, ar_text):
        blocks = copy_block(en_text)
        if arabic is not None:
            blocks += copy_block(ar_text, "ar")
        return f'<div class="pair{" two" if arabic is not None else ""}">{blocks}</div>'

    def post_text(kit, key):
        post = kit["posts"][key]
        return f"{post['text']}\n\n{' '.join(post['hashtags'])}"

    cards = []
    for key, day, channel, purpose in plan.POSTS:
        post = english["posts"][key]
        ar = arabic["posts"][key] if arabic else None
        comment = post["first_comment"] + (f"\n\n{ar['first_comment']}" if ar else "")
        cards.append(f"""
  <article><header><span class="when">{e(_date(schedule, 'post:' + key))}</span>
    <h3>{e(POST_TITLES[key])}</h3><span class="ch">{e(channel)}</span></header>
    <p class="purpose">{e(purpose)} <b>Visual:</b> {e(post['visual'])}</p>
    {pair(post_text(english, key), post_text(arabic, key) if arabic else "")}
    <p class="first"><b>First comment:</b> {e(comment)}</p></article>""")

    emails = []
    for key, day, purpose in plan.EMAILS:
        en = english["emails"][key]
        ar = arabic["emails"][key] if arabic else {"subject": "", "body": ""}
        emails.append(f"""
  <article><header><span class="when">{e(_date(schedule, 'email:' + key))}</span>
    <h3>{e(EMAIL_TITLES[key])}</h3><span class="ch">Email</span></header>
    <p class="purpose">{e(purpose)}</p>
    {pair(f"Subject: {en['subject']}" + chr(10) * 2 + en['body'], f"الموضوع: {ar['subject']}" + chr(10) * 2 + ar['body'])}</article>""")

    partner_en, partner_ar = english["partner_message"], (arabic or english)["partner_message"]
    speakers = "".join(
        f"<h4>{e(s['name'])}</h4>" + pair(s["text"], _speaker_text(arabic, s["name"]) if arabic else "")
        for s in english["share_kit"]["speakers"]
    )
    landing = english["landing"]
    learn = "".join(f"<li>{e(x)}</li>" for x in landing["learn"])
    warn = "".join(f"<li>{e(w)}</li>" for w in warnings)
    warn_box = f'<div class="warn"><b>Check before posting</b><ul>{warn}</ul></div>' if warnings else ""
    names = ", ".join(s["name"] for s in brief.get("speakers", []))

    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Promo kit · {e(brief['title'])}</title>
<style>
  :root {{ --o:#F39549; --od:#D96F1F; --ink:#1c1c1e; --grey:#6b6b70; --line:#eee3da; --peach:#fff3ea; --bg:#f7f4f1; --card:#fff; }}
  @media (prefers-color-scheme: dark) {{ :root {{ --ink:#f2f2f2; --grey:#a9a9ad; --line:#3a3533; --peach:#2a2420; --bg:#141414; --card:#1e1e1f; }} }}
  * {{ box-sizing:border-box; }}
  body {{ margin:0; background:var(--bg); color:var(--ink); font:15px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; }}
  main {{ max-width:980px; margin:0 auto; padding:28px 16px 60px; }}
  .kicker {{ color:var(--od); font-size:12px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; }}
  h1 {{ margin:4px 0 6px; font-size:28px; letter-spacing:-.02em; }} h1 em {{ color:var(--o); font-style:normal; }}
  .meta {{ color:var(--grey); margin:0 0 18px; }}
  h2 {{ margin:34px 0 12px; font-size:20px; }}
  article, .box {{ background:var(--card); border:1px solid var(--line); border-radius:14px; padding:16px 18px; margin:0 0 14px; }}
  article header {{ display:flex; gap:10px; align-items:center; flex-wrap:wrap; }}
  h3 {{ margin:0; font-size:16px; }} h4 {{ margin:14px 0 6px; font-size:14px; }}
  .when {{ background:var(--o); color:#fff; border-radius:999px; padding:2px 10px; font-size:12px; font-weight:700; }}
  .ch {{ margin-left:auto; font-size:12px; color:var(--grey); border:1px solid var(--line); border-radius:999px; padding:2px 10px; }}
  .purpose {{ color:var(--grey); font-size:13px; margin:8px 0 10px; }}
  .pair {{ display:grid; gap:10px; }} .pair.two {{ grid-template-columns:1fr 1fr; }}
  .txt {{ border:1px solid var(--line); border-radius:10px; overflow:hidden; }}
  .txt .bar {{ display:flex; justify-content:space-between; align-items:center; background:var(--peach); padding:5px 10px; font-size:11px; font-weight:700; color:var(--od); letter-spacing:.06em; text-transform:uppercase; }}
  .txt button {{ border:1px solid var(--o); background:transparent; color:var(--od); border-radius:999px; padding:2px 10px; font-size:11px; cursor:pointer; }}
  pre {{ white-space:pre-wrap; margin:0; padding:10px 12px; font:14px/1.55 system-ui, -apple-system, "Segoe UI", sans-serif; }}
  [dir=rtl] pre {{ font-family:"Segoe UI", Tahoma, sans-serif; }}
  .first {{ font-size:13px; margin:10px 0 0; color:var(--grey); white-space:pre-wrap; }}
  .warn {{ border:1px solid #d97706; background:#fff7ed; color:#92400e; border-radius:12px; padding:12px 16px; }}
  @media (prefers-color-scheme: dark) {{ .warn {{ background:#2a1f12; color:#fbbf77; }} }}
  .warn ul {{ margin:6px 0 0; padding-left:18px; }}
  table {{ width:100%; border-collapse:collapse; font-size:14px; }} td, th {{ text-align:left; padding:6px 8px; border-bottom:1px solid var(--line); }}
  footer {{ color:var(--grey); font-size:13px; margin-top:30px; }}
  @media (max-width:700px) {{ .pair.two {{ grid-template-columns:1fr; }} }}
</style></head>
<body><main>
  <div class="kicker">CARMA · Webinar promo kit</div>
  <h1>{e(brief['title'])}</h1>
  <p class="meta">{e(brief['date_label'])}, {e(brief['time'])} {e(brief['timezone'])} · {e(names)}</p>
  {warn_box}

  <h2>Landing page</h2>
  <div class="box"><h3>{e(landing['title'])}</h3><p><b>{e(landing['subtitle'])}</b></p>
    <p>{e(landing['description'])}</p><p><b>What you'll learn</b></p><ul>{learn}</ul></div>

  <h2>LinkedIn posts</h2>{''.join(cards)}

  <h2>Emails</h2>{''.join(emails)}

  <h2>Partners and associations</h2>
  <article><header><span class="when">{e(_date(schedule, 'partner'))}</span><h3>Ask partners to share</h3><span class="ch">Email or message</span></header>
    {pair(f"Subject: {partner_en['subject']}" + chr(10) * 2 + partner_en['body'], f"الموضوع: {partner_ar['subject']}" + chr(10) * 2 + partner_ar['body'] if arabic else "")}</article>

  <h2>Share kit</h2>
  <article><header><span class="when">{e(_date(schedule, 'share_kit'))}</span><h3>For colleagues</h3><span class="ch">LinkedIn</span></header>
    {pair(english['share_kit']['colleagues'], arabic['share_kit']['colleagues'] if arabic else "")}
    {speakers}</article>

  <footer>Draft written with Claude. Check every number, name and date before posting, and get the usual approval.</footer>
</main>
<script>
function cp(btn) {{
  const text = btn.closest('.txt').querySelector('pre').innerText;
  navigator.clipboard.writeText(text).then(() => {{ btn.textContent = 'Copied'; setTimeout(() => btn.textContent = 'Copy', 1500); }});
}}
</script>
</body></html>"""


# ---------- Markdown ----------

def to_markdown(brief, english, arabic, schedule, warnings):
    out = [f"# Promo kit: {brief['title']}", "",
           f"{brief['date_label']}, {brief['time']} {brief['timezone']}", ""]
    if warnings:
        out += ["**Check before posting:**", ""] + [f"- {w}" for w in warnings] + [""]
    landing = english["landing"]
    out += ["## Landing page", "", f"**{landing['title']}**", "", landing["subtitle"], "",
            landing["description"], ""] + [f"- {x}" for x in landing["learn"]] + [""]
    for kit, lang in ((english, "English"), (arabic, "Arabic")):
        if kit is None:
            continue
        out += [f"## LinkedIn posts ({lang})", ""]
        for key, *_ in plan.POSTS:
            post = kit["posts"][key]
            out += [f"### {POST_TITLES[key]} · {_date(schedule, 'post:' + key)}", "", post["text"], "",
                    " ".join(post["hashtags"]), "", f"_First comment:_ {post['first_comment']}", ""]
        out += [f"## Emails ({lang})", ""]
        for key, *_ in plan.EMAILS:
            mail = kit["emails"][key]
            out += [f"### {EMAIL_TITLES[key]} · {_date(schedule, 'email:' + key)}", "",
                    f"**Subject:** {mail['subject']}", "", mail["body"], ""]
        out += [f"## Partner message ({lang})", "", f"**Subject:** {kit['partner_message']['subject']}", "",
                kit["partner_message"]["body"], "", f"## Share kit ({lang})", "", kit["share_kit"]["colleagues"], ""]
        for s in kit["share_kit"]["speakers"]:
            out += [f"**{s['name']}:** {s['text']}", ""]
    return "\n".join(out)
