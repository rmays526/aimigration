# aimigration

Apps Script projects for Rechele's calendar + workflow automation.

## Projects

| Folder | Purpose |
|---|---|
| `apps-scripts/parents-calendar-sync/` | Mirrors selected source calendars into one shared "Family View" calendar for Mom + Dad. Session calendars are redacted (no PHI). |

## Deploying an Apps Script project

Each project under `apps-scripts/` is wired to a Google Apps Script project via [`clasp`](https://github.com/google/clasp).

### One-time setup (your Mac, recommended)

```bash
# Install Node 18+ if you don't have it: https://nodejs.org
npm install -g @google/clasp

# Sign into your Google account (opens a browser)
clasp login
```

`clasp login` stores an OAuth token at `~/.clasprc.json` (never committed). Use the Google account that owns the destination Apps Script project — `rechele@outsidetheboxpsychotherapy.com` for HIPAA-covered work.

### Each time you want to deploy a change

```bash
cd apps-scripts/parents-calendar-sync
clasp push        # uploads local files to the Apps Script project
clasp open        # opens the project in the Apps Script editor
```

### One-time setup (alternative: this cloud sandbox)

`clasp login` works here too, but the OAuth token is wiped when the container is reclaimed, so you'd re-authenticate every session. Only use this path if you can't install Node locally. Steps:

```bash
npm install -g @google/clasp
clasp login --no-localhost
# Copy the printed URL into a browser, authorize, paste the code back
```

## Branches

Active development happens on `claude/google-apps-script-703Rx`.
