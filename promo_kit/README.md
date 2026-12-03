# Webinar promo kit writer

Fill in a short brief about a webinar, and Claude writes the whole promotion plan
from the CARMA webinar playbook, each piece with its posting date:

- **Landing page:** title, subtitle, description and "what you'll learn" (3 bullets)
- **5 LinkedIn posts:** announcement (W-4), meet the speakers (W-3), 3 things you'll
  learn (W-2), teaser (W-1), starting in 1 hour (the day). Each post has its own
  angle, 3 to 5 hashtags, the registration link in the first comment, and an idea for
  the visual.
- **6 emails:** confirmation, personal invite, reminder the day before, last reminder,
  thank you (attended) and sorry we missed you
- **Partner message** asking associations and partners to share
- **Share kit:** a post for any colleague, and one for each speaker to share themselves

With `--arabic`, a second request adapts the whole kit into Arabic, so both versions say
the same thing.

The result is a page with each piece side by side in English and Arabic, with a Copy
button on each, plus Markdown and JSON copies.

## Safety checks

- Claude is told to use only numbers in the brief and to write `[X]` where a number is
  missing. The tool then flags any number in the kit that isn't in the brief, at the top
  of the page.
- Registration links found in a post's text move to the first comment.
- Hashtags are trimmed to 5.

Every piece is a draft: check it and get the usual approval before posting.

## Run it

```bash
cd promo_kit
pip install -r requirements.txt
```

1. Copy `example_brief.json`, then fill in the title, the headline finding, date, time,
   time zone, speakers and registration link. `about` and `learn` are optional.
2. Run one of these:

```bash
python kit.py my_brief.json --subscription --arabic   # Claude via your Pro/Max plan, no API key
python kit.py my_brief.json --arabic                  # Claude API (set ANTHROPIC_API_KEY)
python kit.py my_brief.json --offline                 # templates only, to test the layout
```

3. Open `output/<date>-<title>-promo-kit.html`.

`--weekend fri,sat` schedules around a Friday–Saturday weekend (Saudi Arabia). The
default is Saturday–Sunday (UAE).

## Change the plan

The posts, emails and their timing are in `plan.py`.

## Tests

```bash
python -m pytest promo_kit
```
