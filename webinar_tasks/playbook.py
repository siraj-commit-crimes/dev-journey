"""The webinar playbook as a list of tasks.

Each task is due a number of days before (negative) or after (positive) the live
session. Edit this list to change the playbook; no other code needs to change.
"""

PHASES = ["Plan", "Build", "Promote", "Run", "Follow up"]

# (phase, days from the live session, task, details, arabic_only, gate)
TASKS = [
    # Plan: six to five weeks before
    ("Plan", -42, "Pick the topic and the headline finding",
     "One finding that makes people sign up, e.g. \"Fear beat excitement in AI coverage for the first time\".", False, False),
    ("Plan", -42, "Choose language and time slots",
     "One main session, plus an Arabic session if the topic fits the Gulf.", False, False),
    ("Plan", -41, "Book the date",
     "Check for clashes with other CARMA events and big industry days.", False, False),
    ("Plan", -40, "Agree the goal and target registrations with the team lead", "", False, False),
    ("Plan", -38, "Invite speakers",
     "Ideally one CARMA expert and one outside voice: a client, a partner or a journalist.", False, False),
    ("Plan", -35, "GATE: speakers confirmed",
     "No confirmed speakers by today: move the date or change the line-up.", False, True),

    # Build: five to four weeks before
    ("Build", -35, "Write the title, 3-line description and \"what you'll learn\"",
     "Title leads with the finding. Three bullets for what people will learn.", False, False),
    ("Build", -33, "Get speaker photos, titles and one quote each", "", False, False),
    ("Build", -32, "Set up the registration page and confirmation email", "HubSpot landing page and confirmation email.", False, False),
    ("Build", -32, "Set up the session", "Zoom webinar: panelists, polls, cloud recording on.", False, False),
    ("Build", -30, "Make the visuals from the brand template",
     "Speaker cards, a date card and a stat card.", False, False),
    ("Build", -29, "Write the Arabic versions and get them reviewed",
     "Landing page, posts and emails in Arabic.", True, False),

    # Promote: four weeks before to the day
    ("Promote", -28, "Post the announcement and send the first email",
     "Lead with the finding. Registration link in the first comment. Stat card.", False, False),
    ("Promote", -21, "Post \"Meet the speakers\"", "Carousel with one quote each. Ask speakers to share on their own profiles.", False, False),
    ("Promote", -21, "Ask partners and associations to share", "PRCA, AMEC, chambers, partner agencies.", False, False),
    ("Promote", -14, "Post \"3 things you'll learn\"", "Carousel.", False, False),
    ("Promote", -14, "Send personal invites", "Email to past attendees and the client list.", False, False),
    ("Promote", -14, "GATE: registrations on track?",
     "Compare with the target. Well behind: add paid LinkedIn, partner pushes, personal invites, or move the date.", False, True),
    ("Promote", -10, "Send the share kit to speakers and colleagues", "Ready captions and images, English and Arabic.", False, False),
    ("Promote", -7, "Post a teaser chart from the research", "Single image.", False, False),
    ("Promote", -7, "Brief the speakers",
     "Running order, timings, the main point, and 2 audience questions to seed.", False, False),
    ("Promote", -3, "Tech rehearsal", "Sound, screen share, slides, polls.", False, False),
    ("Promote", -1, "Send the reminder email", "Calendar link and one question to think about.", False, False),
    ("Promote", 0, "Post \"Starting in 1 hour\" and send the last reminder", "", False, False),

    # Run: the day
    ("Run", 0, "Open the room 15 minutes early", "Check every speaker's audio and video.", False, False),
    ("Run", 0, "Record locally and on the platform", "", False, False),
    ("Run", 0, "Run 1 or 2 polls", "They keep people engaged and give a stat to post afterwards.", False, False),
    ("Run", 0, "Note the 3 best moments with timestamps", "For clips.", False, False),
    ("Run", 0, "Collect unanswered questions", "For the follow-up post.", False, False),

    # Follow up: the day after to two weeks after
    ("Follow up", 1, "Send the recording and slides",
     "Different emails for people who attended and people who missed it.", False, False),
    ("Follow up", 1, "Pass engaged attendees and their questions to sales", "", False, False),
    ("Follow up", 1, "Post the recap: \"3 takeaways\" with the poll result", "LinkedIn carousel.", False, False),
    ("Follow up", 2, "Upload the recording to YouTube",
     "Title leads with the finding; add chapter markers.", False, False),
    ("Follow up", 3, "Send each speaker their best clip and a ready caption", "", False, False),
    ("Follow up", 5, "Publish the blog post built from the transcript", "carma.com blog.", False, False),
    ("Follow up", 7, "Post \"What our audience asked\"", "The best unanswered questions, answered.", False, False),
    ("Follow up", 10, "Publish 3 to 5 short clips",
     "30 to 60 seconds each, English and Arabic subtitles. LinkedIn, YouTube Shorts, Instagram Reels.", False, False),
    ("Follow up", 14, "Post the Arabic summary or the Arabic session's highlights", "", True, False),
    ("Follow up", 14, "Fill in the metrics and note one lesson",
     "Registrations, attendance rate, leads, live engagement, views after 30 days, shares.", False, False),
]
