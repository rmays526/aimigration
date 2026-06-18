function buildMirrorEvent(srcEvent, srcConfig) {
  const isAllDay = srcEvent.start && srcEvent.start.date && !srcEvent.start.dateTime;
  if (isAllDay && srcConfig.mode === 'full' && !srcConfig.includeAllDay) return null;

  const base = {
    start: srcEvent.start,
    end: srcEvent.end,
    transparency: 'opaque',
    reminders: { useDefault: false },
    extendedProperties: {
      private: {
        sourceEventId: srcEvent.id,
        sourceCalendarId: srcConfig.id,
        sourceCalendarName: srcConfig.name,
        mirrorVersion: '1',
        sessionMirror: srcConfig.mode === 'redact' ? '1' : '0',
      },
    },
  };

  if (srcConfig.mode === 'redact') {
    base.summary = srcConfig.redactedTitle || 'Busy';
    return base;
  }

  if (srcConfig.mode === 'full') {
    base.summary = srcEvent.summary || '(no title)';
    if (srcEvent.description) base.description = srcEvent.description;
    if (srcEvent.location) base.location = srcEvent.location;
    return base;
  }

  throw new Error('Unknown source mode: ' + srcConfig.mode);
}
