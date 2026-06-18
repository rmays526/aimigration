function syncOnce(dryRun) {
  const props = PropertiesService.getScriptProperties();
  const tokens = JSON.parse(props.getProperty('syncTokens') || '{}');
  const stats = { dryRun: !!dryRun, sources: {} };
  const start = new Date();

  for (const src of SOURCES) {
    if (src.id.indexOf('TODO_') === 0) {
      stats.sources[src.name] = { skipped: 'placeholder calendar ID — fill in Config.gs' };
      continue;
    }
    try {
      const useToken = src.dedupeAgainst ? null : tokens[src.id];
      const result = syncSource(src, useToken, dryRun);
      if (result.newToken && !src.dedupeAgainst) tokens[src.id] = result.newToken;
      stats.sources[src.name] = result.stats;
      clearFailure(src.name);
    } catch (e) {
      console.error('Sync failed for ' + src.name + ': ' + e.message);
      stats.sources[src.name] = { error: e.message };
      incrementFailure(src.name, e.message);
    }
  }

  if (!dryRun) props.setProperty('syncTokens', JSON.stringify(tokens));
  props.setProperty('lastRun', JSON.stringify({
    at: start.toISOString(),
    durationMs: new Date() - start,
    stats,
  }));
  return stats;
}

function syncSource(src, syncToken, dryRun) {
  const stats = { processed: 0, created: 0, updated: 0, deleted: 0, deduped: 0, skipped: 0 };
  let pageToken = null;
  let newSyncToken = null;
  let attemptedFullResync = false;

  do {
    const params = { singleEvents: true, maxResults: 250, showDeleted: !!syncToken };
    if (syncToken) {
      params.syncToken = syncToken;
    } else {
      const now = new Date();
      params.timeMin = new Date(now.getTime() - CONFIG.lookbackDays * 86400000).toISOString();
      params.timeMax = new Date(now.getTime() + CONFIG.lookaheadDays * 86400000).toISOString();
    }
    if (pageToken) params.pageToken = pageToken;

    let response;
    try {
      response = Calendar.Events.list(src.id, params);
    } catch (e) {
      if (!attemptedFullResync && /410|invalid sync token|Sync token is no longer valid/i.test(e.message)) {
        attemptedFullResync = true;
        syncToken = null;
        pageToken = null;
        continue;
      }
      throw e;
    }

    for (const ev of (response.items || [])) {
      stats.processed++;
      if (ev.status === 'cancelled') {
        if (deleteMirror(src.id, ev.id, dryRun)) stats.deleted++;
        continue;
      }
      if (shouldDedupe(ev, src)) {
        if (deleteMirror(src.id, ev.id, dryRun)) stats.deleted++;
        else stats.deduped++;
        continue;
      }
      const target = buildMirrorEvent(ev, src);
      if (!target) { stats.skipped++; continue; }
      const result = upsertMirror(src.id, ev.id, target, dryRun);
      if (result === 'created') stats.created++;
      else if (result === 'updated') stats.updated++;
    }

    pageToken = response.nextPageToken;
    newSyncToken = response.nextSyncToken || newSyncToken;
  } while (pageToken);

  return { newToken: newSyncToken, stats };
}

function findMirror(sourceCalendarId, sourceEventId) {
  const r = Calendar.Events.list(CONFIG.destCalendarId, {
    privateExtendedProperty: 'sourceEventId=' + sourceEventId,
    showDeleted: false,
    maxResults: 5,
  });
  const items = r.items || [];
  for (const it of items) {
    const p = it.extendedProperties && it.extendedProperties.private;
    if (p && p.sourceCalendarId === sourceCalendarId) return it;
  }
  return null;
}

function upsertMirror(sourceCalendarId, sourceEventId, target, dryRun) {
  const existing = findMirror(sourceCalendarId, sourceEventId);
  if (existing) {
    if (dryRun) { console.log('[dry-run] would update mirror ' + existing.id + ' (src=' + sourceEventId + ')'); return 'updated'; }
    Calendar.Events.update(target, CONFIG.destCalendarId, existing.id);
    return 'updated';
  }
  if (dryRun) { console.log('[dry-run] would create mirror of ' + sourceEventId + ' at ' + (target.start.dateTime || target.start.date)); return 'created'; }
  Calendar.Events.insert(target, CONFIG.destCalendarId);
  return 'created';
}

function deleteMirror(sourceCalendarId, sourceEventId, dryRun) {
  const existing = findMirror(sourceCalendarId, sourceEventId);
  if (!existing) return false;
  if (dryRun) { console.log('[dry-run] would delete mirror ' + existing.id + ' (src=' + sourceEventId + ')'); return true; }
  Calendar.Events.remove(CONFIG.destCalendarId, existing.id);
  return true;
}

function shouldDedupe(ev, src) {
  if (!src.dedupeAgainst || !src.dedupeAgainst.length) return false;
  if (!ev.start) return false;
  const startStr = ev.start.dateTime || ev.start.date;
  const endStr = ev.end ? (ev.end.dateTime || ev.end.date) : null;
  if (!startStr) return false;
  const start = new Date(startStr);
  const end = endStr ? new Date(endStr) : new Date(start.getTime() + 3600000);
  for (const otherSrcId of src.dedupeAgainst) {
    const r = Calendar.Events.list(CONFIG.destCalendarId, {
      privateExtendedProperty: 'sourceCalendarId=' + otherSrcId,
      timeMin: start.toISOString(),
      timeMax: end.toISOString(),
      singleEvents: true,
      maxResults: 1,
    });
    if (r.items && r.items.length > 0) return true;
  }
  return false;
}
