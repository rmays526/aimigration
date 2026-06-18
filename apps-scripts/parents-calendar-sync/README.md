# parents-calendar-sync

Mirrors selected source calendars into a single shared **Family View** calendar that Mom and Dad subscribe to. Session calendars (OTBP, InSync, Headway) are redacted to a generic `Client Appointment` title with no description, location, attendees, or conference links. Personal/professional calendars are copied with title + description + location (attendees + conference links still stripped).

Runs every 15 minutes via a time-based trigger. Idempotent — re-running never duplicates events. Uses Google Calendar sync tokens for efficient delta updates on non-deduplicating sources; full-window scan on dedupable sources (Headway).

## ⚠️ Before your first `clasp push`

`.clasp.json` points at the existing **"Dad's Calendar Merge Script"** (script ID `1KXyu...`). The first `clasp push` will overwrite that script's contents. **Make a backup first:**

1. Open https://script.google.com
2. Open **Dad's Calendar Merge Script**
3. **File → Make a copy** — rename the copy something like `Dad's Calendar Merge Script (pre-rewrite backup 2026-06-18)`
4. Verify the backup exists in your Drive
5. *Then* you can `clasp push`

## Fill in before deploying

Search `Config.gs` for `TODO_` — there are two placeholders you have to set:

- `destCalendarId` → calendar ID of the "Family View" calendar. **Create it manually first:**
  1. Google Calendar → **+ Other calendars → Create new calendar**
  2. Name it e.g. `👨‍👩‍👧 Family View — Rechele`
  3. Once created, click into its settings and scroll to **Integrate calendar** → copy the **Calendar ID**
- `HEADWAY_ID` → calendar ID for Headway sessions. Find it in Google Calendar settings for that calendar (same path as above).

Also verify: the **InSync Practice Calendar** (`rechele@insynccounseling.com`) is currently shared into your `rechele@outsidetheboxpsychotherapy.com` account with at least "See all event details" access. If not, either share it or remove that entry from `SOURCES` in `Config.gs`.

## Deploying

From the project folder (`apps-scripts/parents-calendar-sync/`):

```bash
clasp push                     # uploads code to Apps Script
clasp open                     # opens the editor
```

Inside the editor, run these functions **in order** the first time:

1. **`runDryRun`** → logs what it *would* create/update/delete for the next 90 days without writing. Skim the log; confirm the session events come through as `Client Appointment` only.
2. **`runSync`** → does the real first sync. Open Family View calendar in Google Calendar and eyeball one week. Confirm zero PHI on any session entry (no titles, no descriptions, no locations).
3. **`installTrigger`** → installs the 15-minute time trigger.
4. **`showStatus`** → confirm the trigger is installed.

## Sharing with Mom + Dad

Only after step 2 above passes verification:

1. Google Calendar → Family View → **Settings and sharing**
2. **Share with specific people** → add Mom + Dad's Google account emails
3. Permission: **See all event details**

Send them the subscribe link from that same settings page.

## Routine commands

- `runSync` — manual sync (also runs every 15 min via trigger)
- `runDryRun` — sync without writing
- `showStatus` — last run summary + sync token state
- `clearAllSyncTokens` — force a full resync on next run (use if you suspect drift)
- `removeTriggers` — uninstall the 15-min trigger (e.g. before a long period away)

## File layout

| File | Purpose |
|---|---|
| `appsscript.json` | Apps Script manifest (timezone, advanced services, OAuth scopes) |
| `Config.gs` | **Single source of truth** for source calendars + destination + windows |
| `Redaction.gs` | `buildMirrorEvent()` — the *only* place that decides what fields leave a source calendar |
| `Sync.gs` | Main sync loop: sync tokens, upsert, delete, dedupe |
| `Triggers.gs` | `installTrigger` / `removeTriggers` |
| `Notify.gs` | Failure counter + email-on-repeated-failure via `MailApp` |
| `Code.gs` | Entry points: `runSync`, `runDryRun`, `showStatus`, `clearAllSyncTokens` |

## HIPAA / privacy posture

- BAA: confirmed for `rechele@outsidetheboxpsychotherapy.com` Google Workspace account.
- Defense-in-depth: SimplePractice already redacts session titles to initials. This script enforces a second layer — it strips description, location, attendees, and conferenceData regardless of what the source contains.
- The `extendedProperties.private.*` fields (used for idempotency) are not visible to anyone subscribed to the calendar — only to scripts authorized for it.
- All-day events are excluded from `full`-mode sources by default (one exception: `Compliance & Deadlines` opts in via `includeAllDay: true`).

## Known limitations

- **Headway dedupe lag**: if an OTBP/InSync session is moved or cancelled, the Headway event at that newly-free slot will appear on Family View on the next sync (because dedupable sources do a full window scan each run).
- **Sync token drift** is recoverable via `clearAllSyncTokens` — also auto-handled on `410 Invalid sync token` responses.
- **Cross-account InSync calendar** depends on the cross-account share being maintained; if it's revoked the script will log errors for that source and email after 3 consecutive failures.
