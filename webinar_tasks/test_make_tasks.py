"""Tests for the webinar task generator. Run with:  python -m pytest webinar_tasks"""

import csv
import datetime as dt

from openpyxl import load_workbook

import make_tasks
from playbook import TASKS

LIVE = dt.date(2027, 2, 17)  # a Wednesday
TODAY = dt.date(2026, 12, 3)


def test_when_labels():
    assert make_tasks.when_label(-42) == "W-6"
    assert make_tasks.when_label(-3) == "D-3"
    assert make_tasks.when_label(0) == "Live"
    assert make_tasks.when_label(14) == "D+14"


def test_arabic_tasks_only_when_asked():
    plain = make_tasks.build_tasks(LIVE, arabic=False, today=TODAY)
    arabic = make_tasks.build_tasks(LIVE, arabic=True, today=TODAY)
    arabic_only = sum(1 for t in TASKS if t[4])
    assert len(arabic) == len(plain) + arabic_only
    assert any("Arabic" in r["task"] for r in arabic)


def test_no_task_due_on_the_weekend_except_live_day():
    for weekend in [(5, 6), (4, 5)]:
        rows = make_tasks.build_tasks(LIVE, weekend=weekend, today=TODAY)
        for r in rows:
            if r["when"] != "Live":
                assert r["due"].weekday() not in weekend, r


def test_weekend_tasks_move_to_the_working_day_before():
    saturday = dt.date(2027, 2, 13)
    assert make_tasks.move_off_weekend(saturday, {5, 6}) == dt.date(2027, 2, 12)  # Friday
    assert make_tasks.move_off_weekend(saturday, {4, 5}) == dt.date(2027, 2, 11)  # Thursday


def test_live_day_tasks_stay_on_a_weekend_live_date():
    saturday_live = dt.date(2027, 2, 20)
    rows = make_tasks.build_tasks(saturday_live, today=TODAY)
    assert all(r["due"] == saturday_live for r in rows if r["when"] == "Live")


def test_tasks_are_sorted_and_late_ones_flagged():
    rows = make_tasks.build_tasks(dt.date(2026, 12, 20), today=TODAY)
    assert [r["due"] for r in rows] == sorted(r["due"] for r in rows)
    assert any(r["late"] for r in rows)
    assert not any(r["late"] for r in make_tasks.build_tasks(LIVE, today=TODAY))


def test_run_writes_excel_csv_and_calendar(tmp_path):
    args = make_tasks.parse_args([
        "--date", "2027-02-17", "--title", "Perceptions of AI 4", "--arabic",
        "--time", "15:00", "--out", str(tmp_path),
    ])
    rows, files = make_tasks.run(args, log=lambda *a: None, today=TODAY)

    sheet = load_workbook(files["excel"])["Tasks"]
    assert sheet["A1"].value == "Webinar: Perceptions of AI 4"
    assert sheet["E6"].value == rows[0]["task"]
    assert sheet.max_row == 5 + len(rows)

    with open(files["csv"], encoding="utf-8-sig") as f:
        lines = list(csv.DictReader(f))
    assert len(lines) == len(rows)
    assert lines[0]["Due Date"] == rows[0]["due"].isoformat()

    with open(files["calendar"], encoding="utf-8", newline="") as f:
        ics = f.read()
    assert ics.count("BEGIN:VEVENT") == len(rows) + 1  # tasks + the live session
    assert "DTSTART:20270217T150000" in ics
    assert all(len(line.encode("utf-8")) <= 75 for line in ics.split("\r\n"))


def test_bad_inputs_are_refused():
    for argv in (["--date", "17/02/2027", "--title", "x"],
                 ["--date", "2027-02-17", "--title", "x", "--time", "3pm"],
                 ["--date", "2027-02-17", "--title", "x", "--weekend", "funday"]):
        try:
            make_tasks.parse_args(argv)
        except SystemExit:
            continue
        raise AssertionError(f"accepted {argv}")
