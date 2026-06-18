function incrementFailure(sourceName, errMessage) {
  const props = PropertiesService.getScriptProperties();
  const key = 'fail_' + sourceName;
  const count = parseInt(props.getProperty(key) || '0', 10) + 1;
  props.setProperty(key, String(count));
  if (count >= CONFIG.failureThreshold) {
    MailApp.sendEmail({
      to: CONFIG.ownerEmail,
      subject: '[parents-calendar-sync] ' + sourceName + ' failing ' + count + 'x',
      body: 'Source "' + sourceName + '" has failed ' + count + ' consecutive runs.\n\n' +
            'Last error:\n' + (errMessage || '(unknown)') + '\n\n' +
            'Check the execution log: https://script.google.com',
    });
    props.setProperty(key, '0');
  }
}

function clearFailure(sourceName) {
  PropertiesService.getScriptProperties().deleteProperty('fail_' + sourceName);
}
