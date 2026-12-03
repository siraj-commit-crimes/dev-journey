"""Tests for the promo kit writer. Run with:  python -m pytest promo_kit"""

import copy
import datetime as dt
import json
from pathlib import Path
from types import SimpleNamespace

import kit
import plan
import render
import writer

HERE = Path(__file__).parent
EXAMPLE = HERE / "example_brief.json"


def brief():
    b, _ = kit.load_brief(EXAMPLE)
    return b


class FakeClient:
    """Returns the offline kit as if Claude wrote it, and records each request."""

    def __init__(self, answers):
        self.answers, self.requests = list(answers), []
        self.beta = SimpleNamespace(messages=SimpleNamespace(create=self.create))

    def create(self, **request):
        self.requests.append(request)
        text = json.dumps(self.answers.pop(0), ensure_ascii=False)
        return SimpleNamespace(stop_reason="end_turn", content=[SimpleNamespace(type="text", text=text)])


def test_load_brief_checks_required_fields(tmp_path):
    bad = tmp_path / "bad.json"
    bad.write_text(json.dumps({"title": "x"}), encoding="utf-8")
    try:
        kit.load_brief(bad)
    except SystemExit as error:
        assert "finding" in str(error)
    else:
        raise AssertionError("missing fields were accepted")
    assert brief()["date_label"] == "Wednesday 17 February 2027"


def test_schedule_follows_the_plan_and_skips_weekends():
    live = dt.date(2027, 2, 17)
    dates = kit.schedule_for(live)
    assert dates["post:announce"] == dt.date(2027, 1, 20)
    assert dates["post:live"] == live
    assert dates["email:attended"] == dt.date(2027, 2, 18)
    assert "email:confirmation" not in dates
    saturday_live = dt.date(2027, 2, 20)
    for key, day in kit.schedule_for(saturday_live).items():
        if day != saturday_live:
            assert day.weekday() < 5, key


def test_offline_kit_matches_the_schema_shape():
    k = writer.write_offline(brief())
    assert set(k["posts"]) == {key for key, *_ in plan.POSTS}
    assert set(k["emails"]) == {key for key, *_ in plan.EMAILS}
    assert [s["name"] for s in k["share_kit"]["speakers"]] == ["Speaker One", "Speaker Two"]
    assert set(writer.SCHEMA["required"]) == set(k)


def test_tidy_moves_links_trims_hashtags_and_flags_new_numbers():
    b = brief()
    k = writer.write_offline(b)
    k["posts"]["announce"]["text"] += " Register: " + b["registration_url"]
    k["posts"]["teaser"]["hashtags"] = ["#a", "b", "#c", "#d", "#e", "#f", "#a"]
    k["posts"]["learn"]["text"] += " 72% of leaders agree."  # not in the brief
    k["posts"]["speakers"]["text"] += " Fear hit 38% in September."  # in the brief
    warnings = writer.tidy(k, b)
    assert b["registration_url"] not in k["posts"]["announce"]["text"]
    assert b["registration_url"] in k["posts"]["announce"]["first_comment"]
    assert k["posts"]["teaser"]["hashtags"] == ["#a", "#b", "#c", "#d", "#e"]
    assert any("72%" in w for w in warnings)
    assert not any("38%" in w for w in warnings)


def test_tidy_reads_arabic_digits():
    b = brief()
    k = writer.write_offline(b)
    k["share_kit"]["colleagues"] = "بلغ القلق ٣٨٪ مقابل ٩٩٪"
    warnings = writer.tidy(k, b)
    assert any("٩٩٪" in w for w in warnings)
    assert not any("٣٨٪" in w for w in warnings)


def test_claude_writes_english_then_adapts_arabic():
    b = brief()
    english = writer.write_offline(b)
    arabic = copy.deepcopy(english)
    arabic["share_kit"]["colleagues"] = "نص عربي"
    client = FakeClient([english, arabic])
    en, ar = writer.write_with_claude(client, b, arabic=True, log=lambda *a: None)
    assert len(client.requests) == 2
    first, second = client.requests
    assert first["system"] == writer.SYSTEM_EN and second["system"] == writer.SYSTEM_AR
    assert first["output_config"]["format"]["schema"] == writer.SCHEMA
    assert first["fallbacks"] == "default"
    assert "english_kit" in json.loads(second["messages"][0]["content"])
    assert ar["share_kit"]["colleagues"] == "نص عربي"


def test_english_only_makes_one_request():
    client = FakeClient([writer.write_offline(brief())])
    _, ar = writer.write_with_claude(client, brief(), arabic=False, log=lambda *a: None)
    assert ar is None and len(client.requests) == 1


def test_html_escapes_and_shows_arabic_right_to_left():
    b = brief()
    english = writer.write_offline(b)
    english["posts"]["announce"]["text"] = "<script>alert(1)</script>"
    arabic = copy.deepcopy(english)
    page = render.to_html(b, english, arabic, kit.schedule_for(dt.date(2027, 2, 17)), ["check this"])
    assert "<script>alert" not in page and "&lt;script&gt;" in page
    assert 'dir="rtl"' in page and "check this" in page


def test_run_offline_writes_all_files(tmp_path):
    args = kit.parse_args([str(EXAMPLE), "--offline", "--out", str(tmp_path)])
    english, arabic, warnings, files = kit.run(args, log=lambda *a: None)
    assert arabic is None
    for path in files.values():
        assert path.exists() and path.stat().st_size > 0
