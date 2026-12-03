"""The promotion plan from the webinar playbook: what goes out, and when.

Days are counted from the live session (negative = before). Edit here to change
the plan; the writer and the kit pages follow.
"""

# key, days from live, channel, purpose
POSTS = [
    ("announce", -28, "LinkedIn", "Announcement that leads with the finding. Stat card."),
    ("speakers", -21, "LinkedIn", "Meet the speakers, with one line each on what they'll bring. Carousel."),
    ("learn", -14, "LinkedIn", "\"3 things you'll learn\". Carousel."),
    ("teaser", -7, "LinkedIn", "A teaser: one chart or number from the research. Single image."),
    ("live", 0, "LinkedIn", "\"Starting in 1 hour\". Short post."),
]

EMAILS = [
    ("confirmation", None, "Sent automatically when someone registers."),
    ("invite", -14, "Personal invite to past attendees and the client list."),
    ("reminder", -1, "Reminder the day before, with one question to think about."),
    ("last_call", 0, "Last reminder, 1 hour before."),
    ("attended", 1, "Thank you to people who attended: recording, slides, one next step."),
    ("missed", 1, "Sorry we missed you: recording and the main finding."),
]

# Other pieces in the kit
PARTNER_DAY = -21   # message asking partners and associations to share
SHARE_KIT_DAY = -10  # captions for colleagues and speakers

MAX_HASHTAGS = 5
