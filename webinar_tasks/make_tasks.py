"""Webinar task list generator.

Give it the webinar date and title; it creates every playbook task with its due
date and saves an Excel tracker, a CSV to import into Asana, Trello or Monday,
and a calendar file (.ics) for Outlook or Teams.

Examples:
    python make_tasks.py --date 2027-02-17 --title "Perceptions of AI 4"
    python make_tasks.py --date 2027-02-17 --title "Perceptions of AI 4" --arabic --time 15:00
"""

import argparse
import csv
import datetime as dt
import re
import uuid
from pathlib import Path

from openpyxl import Workbook
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.worksheet.datavalidation import DataValidation

from playbook import PHASES, TASKS

HERE = Path(__file__).parent
DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
WEEKDAYS = {name.lower(): i for i, name in enumerate(DAY_NAMES)}
PHASE_COLOURS = {
    "Plan": "FFF3EA", "Build": "FFE6D3", "Promote": "FCD3B4", "Run": "F39549", "Follow up": "EAF4F4",
}
STATUSES = ["Not started", "In progress", "Done", "Skipped"]


def when_label(offset):
    """-28 -> 'W-4', -3 -> 'D-3', 0 -> 'Live', 2 -> 'D+2'."""
    if offset == 0:
        return "Live"
    if offset < 0 and offset % 7 == 0:
        return f"W-{-offset // 7}"
    return f"D{offset:+d}"


def move_off_weekend(day, weekend):
    """Weekend due dates move to the working day before."""
    while day.weekday() in weekend:
        day -= dt.timedelta(days=1)
    return day


def build_tasks(live_date, arabic=False, weekend=(5, 6), today=None):
    """All tasks for one webinar, sorted by due date.

    Tasks on the live day stay on it even if it falls on a weekend.
    """
    today = today or dt.date.today()
    rows = []
    for phase, offset, task, details, arabic_only, gate in TASKS:
        if arabic_only and not arabic:
            continue
        due = live_date + dt.timedelta(days=offset)
        if offset != 0:
            due = move_off_weekend(due, set(weekend))
        rows.append({
            "due": due,
            "when": when_label(offset),
            "phase": phase,
            "task": task,
            "details": details,
            "gate": gate,
            "late": due < today,
        })
    order = {p: i for i, p in enumerate(PHASES)}
    return sorted(rows, key=lambda r: (r["due"], order[r["phase"]]))


def slug(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:40] or "webinar"


# ---------- Excel ----------

def write_excel(path, rows, title, live_date, live_time=None):
    wb = Workbook()
    ws = wb.active
    ws.title = "Tasks"
    ws["A1"] = f"Webinar: {title}"
    ws["A1"].font = Font(bold=True, size=14)
    when = live_date.strftime("%A %d %B %Y") + (f", {live_time}" if live_time else "")
    ws["A2"] = f"Live session: {when}"
    ws["A2"].font = Font(color="666666")
    late = sum(r["late"] for r in rows)
    if late:
        ws["A3"] = f"{late} tasks are already past their due date: do them first or adjust the plan."
        ws["A3"].font = Font(color="B45309", bold=True)

    headers = ["Due date", "Day", "When", "Phase", "Task", "Details", "Owner", "Status"]
    header_row = 5
    for col, name in enumerate(headers, 1):
        cell = ws.cell(row=header_row, column=col, value=name)
        cell.font = Font(bold=True, color="FFFFFF")
        cell.fill = PatternFill("solid", fgColor="D96F1F")
    for i, r in enumerate(rows, header_row + 1):
        values = [r["due"], DAY_NAMES[r["due"].weekday()], r["when"], r["phase"],
                  r["task"], r["details"], "", "Not started"]
        for col, value in enumerate(values, 1):
            cell = ws.cell(row=i, column=col, value=value)
            cell.alignment = Alignment(vertical="top", wrap_text=col in (5, 6))
        ws.cell(row=i, column=1).number_format = "DD MMM YYYY"
        ws.cell(row=i, column=4).fill = PatternFill("solid", fgColor=PHASE_COLOURS[r["phase"]])
        if r["gate"]:
            ws.cell(row=i, column=5).font = Font(bold=True, color="B45309")

    last = header_row + len(rows)
    status = DataValidation(type="list", formula1='"' + ",".join(STATUSES) + '"', allow_blank=True)
    ws.add_data_validation(status)
    status.add(f"H{header_row + 1}:H{last}")
    # Done tasks go grey; open tasks past their due date go red.
    done_range = f"A{header_row + 1}:H{last}"
    ws.conditional_formatting.add(done_range, FormulaRule(
        formula=[f'$H{header_row + 1}="Done"'], font=Font(color="999999")))
    ws.conditional_formatting.add(f"A{header_row + 1}:A{last}", FormulaRule(
        formula=[f'AND($H{header_row + 1}<>"Done",$H{header_row + 1}<>"Skipped",$A{header_row + 1}<TODAY())'],
        font=Font(color="C0392B", bold=True)))

    for col, width in zip("ABCDEFGH", [13, 6, 7, 11, 48, 60, 14, 13]):
        ws.column_dimensions[col].width = width
    ws.freeze_panes = ws.cell(row=header_row + 1, column=1)
    ws.auto_filter.ref = f"A{header_row}:H{last}"
    wb.save(path)


# ---------- CSV (Asana, Trello, Monday) ----------

def write_csv(path, rows, title):
    with open(path, "w", newline="", encoding="utf-8-sig") as f:
        writer = csv.writer(f)
        writer.writerow(["Name", "Description", "Due Date", "Section/Column", "Tags"])
        for r in rows:
            writer.writerow([
                r["task"], r["details"], r["due"].isoformat(), r["phase"],
                ", ".join(filter(None, [slug(title), "gate" if r["gate"] else ""])),
            ])


# ---------- Calendar (.ics) ----------

def ics_escape(text):
    return (text.replace("\\", "\\\\").replace(";", "\\;").replace(",", "\\,").replace("\n", "\\n"))


def fold(line):
    """iCalendar lines longer than 75 bytes continue on the next line after a space."""
    out, data = [], line.encode("utf-8")
    while len(data) > 75:
        cut = 75
        while (data[cut] & 0xC0) == 0x80:  # don't split a multi-byte character
            cut -= 1
        out.append(data[:cut].decode("utf-8"))
        data = b" " + data[cut:]
    out.append(data.decode("utf-8"))
    return "\r\n".join(out)


def write_ics(path, rows, title, live_date, live_time=None, minutes=60):
    stamp = dt.datetime.now(dt.timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//CARMA webinar tasks//EN", "CALSCALE:GREGORIAN"]
    for r in rows:
        day = r["due"]
        summary = ics_escape("[" + title + "] " + r["task"])
        description = ics_escape((r["phase"] + " · " + r["when"] + ". " + r["details"]).strip())
        lines += [
            "BEGIN:VEVENT",
            f"UID:{uuid.uuid4()}@webinar-tasks",
            f"DTSTAMP:{stamp}",
            f"DTSTART;VALUE=DATE:{day:%Y%m%d}",
            f"DTEND;VALUE=DATE:{day + dt.timedelta(days=1):%Y%m%d}",
            f"SUMMARY:{summary}",
            f"DESCRIPTION:{description}",
            "TRANSP:TRANSPARENT",  # tasks don't block the calendar
            "END:VEVENT",
        ]
    if live_time:
        hour, minute = (int(x) for x in live_time.split(":"))
        start = dt.datetime.combine(live_date, dt.time(hour, minute))
        end = start + dt.timedelta(minutes=minutes)
        lines += [
            "BEGIN:VEVENT",
            f"UID:{uuid.uuid4()}@webinar-tasks",
            f"DTSTAMP:{stamp}",
            f"DTSTART:{start:%Y%m%dT%H%M%S}",
            f"DTEND:{end:%Y%m%dT%H%M%S}",
            "SUMMARY:" + ics_escape("LIVE: " + title),
            "END:VEVENT",
        ]
    lines.append("END:VCALENDAR")
    with open(path, "w", encoding="utf-8", newline="") as f:
        f.write("\r\n".join(fold(line) for line in lines) + "\r\n")


# ---------- command line ----------

def parse_args(argv=None):
    parser = argparse.ArgumentParser(description="Create the task list for one webinar")
    parser.add_argument("--date", required=True, help="live session date, YYYY-MM-DD")
    parser.add_argument("--title", required=True, help="webinar title")
    parser.add_argument("--time", help="live session start, HH:MM (local time), adds it to the calendar")
    parser.add_argument("--minutes", type=int, default=60, help="session length for the calendar")
    parser.add_argument("--arabic", action="store_true", help="add the Arabic tasks")
    parser.add_argument("--weekend", default="sat,sun",
                        help="days no task is due on, e.g. sat,sun (UAE) or fri,sat (Saudi Arabia)")
    parser.add_argument("--out", default=str(HERE / "output"))
    args = parser.parse_args(argv)
    try:
        args.date = dt.date.fromisoformat(args.date)
    except ValueError:
        parser.error("--date must look like 2027-02-17")
    if args.time and not re.fullmatch(r"([01]\d|2[0-3]):[0-5]\d", args.time):
        parser.error("--time must look like 15:00")
    try:
        args.weekend = tuple(WEEKDAYS[d.strip().lower()[:3]] for d in args.weekend.split(",") if d.strip())
    except KeyError:
        parser.error("--weekend takes day names like sat,sun")
    return args


def run(args, log=print, today=None):
    rows = build_tasks(args.date, arabic=args.arabic, weekend=args.weekend, today=today)
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    base = f"{args.date.isoformat()}-{slug(args.title)}"
    files = {
        "excel": out / f"{base}-tasks.xlsx",
        "csv": out / f"{base}-tasks.csv",
        "calendar": out / f"{base}-tasks.ics",
    }
    write_excel(files["excel"], rows, args.title, args.date, args.time)
    write_csv(files["csv"], rows, args.title)
    write_ics(files["calendar"], rows, args.title, args.date, args.time, args.minutes)

    late = [r for r in rows if r["late"]]
    log(f"{len(rows)} tasks from {rows[0]['due']:%d %b} to {rows[-1]['due']:%d %b %Y}")
    if late:
        log(f"Warning: {len(late)} tasks are already past due. The playbook needs 6 weeks of lead time.")
    for name, path in files.items():
        log(f"  {name}: {path}")
    return rows, files


if __name__ == "__main__":
    run(parse_args())
