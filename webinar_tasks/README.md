# Webinar task list generator

Enter a webinar's date and title, and it creates every task from the CARMA webinar
playbook with its due date: 37 tasks, or 39 with the Arabic version, from six weeks
before the live session to two weeks after.

It saves three files to `output/`:

- **Excel tracker** with due date, phase, task, details, owner and a status dropdown.
  Open tasks past their due date turn red, and finished ones turn grey.
- **CSV** to import into Asana, Trello or Monday.
- **Calendar file (.ics)** to open in Outlook or Teams. Each task is an all-day
  reminder that doesn't block your calendar, and `--time` adds the live session itself.

## Run it

```bash
cd webinar_tasks
pip install -r requirements.txt
python make_tasks.py --date 2027-02-17 --title "Perceptions of AI 4"
```

Options:

- `--arabic` adds the Arabic tasks (Arabic versions, Arabic summary post)
- `--time 15:00` adds the live session to the calendar file
- `--weekend sat,sun` sets the days no task falls on. The default is Saturday and
  Sunday (UAE); use `fri,sat` for Saudi Arabia. A task that lands on a weekend moves
  to the working day before. Tasks on the live day always stay on the live day.

If the date is less than six weeks away, the tool warns you how many tasks are
already past due, and the Excel file says so at the top.

## Change the playbook

All the tasks are in `playbook.py`: phase, days before or after the live session,
task, details, and whether it is Arabic-only or a go/no-go gate. Edit the list and
run the tool again.

## Tests

```bash
python -m pytest webinar_tasks
```
