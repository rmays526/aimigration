function runSync() {
  return syncOnce(false);
}

function runDryRun() {
  const r = syncOnce(true);
  console.log(JSON.stringify(r, null, 2));
  return r;
}

function showStatus() {
  const props = PropertiesService.getScriptProperties();
  console.log('Last run: ' + (props.getProperty('lastRun') || 'never'));
  console.log('Sync tokens: ' + (props.getProperty('syncTokens') || '{}'));
  const triggers = ScriptApp.getProjectTriggers()
    .filter(function (t) { return t.getHandlerFunction() === 'runSync'; });
  console.log('runSync triggers: ' + triggers.length);
}

function clearAllSyncTokens() {
  PropertiesService.getScriptProperties().deleteProperty('syncTokens');
  console.log('Sync tokens cleared. Next runSync() will do a full window resync.');
}
