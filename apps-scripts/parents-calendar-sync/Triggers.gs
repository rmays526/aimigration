function installTrigger() {
  removeTriggers();
  ScriptApp.newTrigger('runSync').timeBased().everyMinutes(15).create();
  console.log('Installed runSync trigger (every 15 min).');
}

function removeTriggers() {
  for (const t of ScriptApp.getProjectTriggers()) {
    if (t.getHandlerFunction() === 'runSync') ScriptApp.deleteTrigger(t);
  }
}
