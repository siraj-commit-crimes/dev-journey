"""Webinar promo kit writer.

Fill in a short brief (see example_brief.json) and get every piece of the
promotion plan, each with its posting date: landing page text, 5 LinkedIn posts,
6 emails, a partner message and the share kit, in English and optionally Arabic.

Examples:
    python kit.py example_brief.json --subscription --arabic   # Claude on your Pro/Max plan
    python kit.py example_brief.json                           # Claude API key
    python kit.py example_brief.json --offline                 # templates only, to test
"""

import argparse
import datetime as dt
import json
import re
import sys
from pathlib import Path

import plan
import render
import writer

HERE = Path(__file__).parent
REQUIRED = ["title", "finding", "date", "time", "timezone", "speakers", "registration_url"]
WEEKDAYS = {name: i for i, name in enumerate(["mon", "tue", "wed", "thu", "fri", "sat", "sun"])}


def load_brief(path):
    brief = json.loads(Path(path).read_text(encoding="utf-8"))
    missing = [k for k in REQUIRED if not brief.get(k)]
    if missing:
        raise SystemExit(f"The brief is missing: {', '.join(missing)}")
    try:
        live = dt.date.fromisoformat(brief["date"])
    except ValueError:
        raise SystemExit("The brief's date must look like 2027-02-17")
    for s in brief["speakers"]:
        if not s.get("name"):
            raise SystemExit("Every speaker needs a name")
        s.setdefault("role", "")
        s.setdefault("organisation", "")
    brief["date_label"] = live.strftime("%A %d %B %Y").replace(" 0", " ")
    return brief, live


def schedule_for(live, weekend=(5, 6)):
    """Posting date for every piece. Weekend dates move to the working day before."""
    def due(offset):
        day = live + dt.timedelta(days=offset)
        while offset != 0 and day.weekday() in weekend:
            day -= dt.timedelta(days=1)
        return day

    dates = {f"post:{key}": due(days) for key, days, *_ in plan.POSTS}
    dates.update({f"email:{key}": due(days) for key, days, _ in plan.EMAILS if days is not None})
    dates["partner"] = due(plan.PARTNER_DAY)
    dates["share_kit"] = due(plan.SHARE_KIT_DAY)
    return dates


def slug(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:40] or "webinar"


def parse_args(argv=None):
    parser = argparse.ArgumentParser(description="Write the promotion kit for one webinar")
    parser.add_argument("brief", help="the webinar brief, a JSON file like example_brief.json")
    parser.add_argument("--arabic", action="store_true", help="also adapt the kit into Arabic")
    parser.add_argument("--subscription", action="store_true", help="Claude through Claude Code and your Pro/Max plan")
    parser.add_argument("--offline", action="store_true", help="templates only, no AI (for testing)")
    parser.add_argument("--model", default=writer.DEFAULT_MODEL)
    parser.add_argument("--effort", default="medium", choices=["low", "medium", "high", "xhigh", "max"])
    parser.add_argument("--weekend", default="sat,sun", help="days nothing is scheduled on, e.g. fri,sat")
    parser.add_argument("--out", default=str(HERE / "output"))
    args = parser.parse_args(argv)
    try:
        args.weekend = tuple(WEEKDAYS[d.strip().lower()[:3]] for d in args.weekend.split(",") if d.strip())
    except KeyError:
        parser.error("--weekend takes day names like sat,sun")
    return args


def run(args, log=print, client=None):
    brief, live = load_brief(args.brief)
    if args.offline:
        english, arabic = writer.write_offline(brief), None
        if args.arabic:
            log("Offline mode writes English only; Arabic needs Claude.")
    else:
        client = client or (writer.make_subscription_client() if args.subscription else writer.make_client())
        english, arabic = writer.write_with_claude(client, brief, args.arabic, args.model, args.effort, log)

    warnings = writer.tidy(english, brief)
    if arabic is not None:
        warnings += [f"Arabic {w}" for w in writer.tidy(arabic, brief)]
    schedule = schedule_for(live, args.weekend)

    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    base = f"{live.isoformat()}-{slug(brief['title'])}"
    files = {"html": out / f"{base}-promo-kit.html", "markdown": out / f"{base}-promo-kit.md",
             "json": out / f"{base}-promo-kit.json"}
    files["html"].write_text(render.to_html(brief, english, arabic, schedule, warnings), encoding="utf-8")
    files["markdown"].write_text(render.to_markdown(brief, english, arabic, schedule, warnings), encoding="utf-8")
    files["json"].write_text(json.dumps({"brief": brief, "english": english, "arabic": arabic,
                                         "warnings": warnings}, ensure_ascii=False, indent=2), encoding="utf-8")
    log(f"Done: {len(plan.POSTS)} posts, {len(plan.EMAILS)} emails, partner message and share kit"
        + (" in English and Arabic" if arabic else ""))
    if warnings:
        log(f"{len(warnings)} things to check before posting (listed at the top of the page)")
    for name, path in files.items():
        log(f"  {name}: {path}")
    return english, arabic, warnings, files


if __name__ == "__main__":
    try:
        run(parse_args())
    except KeyboardInterrupt:
        sys.exit(1)
