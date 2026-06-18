const CONFIG = {
  destCalendarId: 'TODO_FAMILY_VIEW_CALENDAR_ID',
  lookbackDays: 7,
  lookaheadDays: 90,
  failureThreshold: 3,
  ownerEmail: 'rechele@outsidetheboxpsychotherapy.com',
};

const OTBP_SESSIONS_ID    = 'c_18a5c296d38f2b322223d7c9fbe95065872f91e7c2c27bfff55287375d5c9582@group.calendar.google.com';
const INSYNC_SESSIONS_ID  = 'c_3cee66fc1271141a24767b32077f97d975108b591f5e80bd2fc7ce7bcf2cab48@group.calendar.google.com';
const HEADWAY_ID          = 'TODO_HEADWAY_CALENDAR_ID';

const SOURCES = [
  // Session calendars — redact to a generic title. No description, location, attendees, or links pass through.
  { id: OTBP_SESSIONS_ID,
    name: 'OTBP Sessions',
    mode: 'redact',
    redactedTitle: 'Client Appointment' },

  { id: INSYNC_SESSIONS_ID,
    name: 'InSync Sessions',
    mode: 'redact',
    redactedTitle: 'Client Appointment' },

  // Headway suppressed when it overlaps an OTBP or InSync session (per Rechele's spec).
  { id: HEADWAY_ID,
    name: 'Headway Sessions',
    mode: 'redact',
    redactedTitle: 'Client Appointment',
    dedupeAgainst: [OTBP_SESSIONS_ID, INSYNC_SESSIONS_ID] },

  // Personal / professional — full title, description, location. Attendees + conference links are still stripped.
  { id: 'rmayslcsw@gmail.com',
    name: 'Off the Clock',
    mode: 'full' },

  { id: 'c_1a42b57c021c3fd2e83fe49270c6aa9ae422fb746c2d6fb263aa7bd7d342847b@group.calendar.google.com',
    name: 'Prof Dev',
    mode: 'full' },

  { id: 'rechele@outsidetheboxpsychotherapy.com',
    name: 'OTBP Operations',
    mode: 'full' },

  { id: 'c_d49db2c13c6ae1940fc4a47594ce95923db2b4325c9d575cc7b9aa6936431a6e@group.calendar.google.com',
    name: 'Compliance & Deadlines',
    mode: 'full',
    includeAllDay: true },

  { id: 'c_ed0ff273272fb509772eb2d8a8c6a9a8046f3ed01e0d42459b335f3d0842f3fc@group.calendar.google.com',
    name: 'Recovery',
    mode: 'full' },

  // Cross-account — requires rechele@insynccounseling.com to share this calendar with the OTBP account.
  { id: 'rechele@insynccounseling.com',
    name: 'InSync Practice',
    mode: 'full' },
];
