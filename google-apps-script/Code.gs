/**
 * The Common Bench Vijayawada - Google Form + Sheet + Email Automation (v2, with logging)
 *
 * HOW TO USE
 * 1. Open your Google Form -> three dots -> Script editor (Apps Script).
 * 2. Replace everything with this file and fill in the CONFIG block below.
 * 3. Run diagnose() first (accept the permission prompts), then run setup() once.
 * 4. Submit a test form response. Check the "Logs" tab in the sheet, or Apps Script -> Executions.
 *
 * WHERE TO SEE LOGS
 *  - "Logs" tab in the response sheet (every step, persistent, works for triggers)
 *  - "Errors" tab in the response sheet (full stack traces)
 *  - "Email Status" column in Responses (SENT or FAILED + reason, per row)
 *  - Apps Script editor -> Executions (built-in run history + Logger output)
 */

const CONFIG = {
  // >>> CHANGE THESE <<<
  ADMINS: ['YOUR_REAL_EMAIL@gmail.com'], // gets edit access, test emails and error alerts
  MAPS_LINK: 'https://maps.google.com/?q=Nicoli+Pasticceria+Vijayawada', // replace with the exact link
  CONTACT_PHONE: '+91-XXXXXXXXXX',

  SENDER_NAME: 'The Common Bench Vijayawada',
  VENUE: 'Nicoli Pasticceria, Vijayawada',
  INSTAGRAM: '@thecommonbench_vijayawada',

  NOTIFY_ADMIN_ON_ERROR: true, // emails ADMINS[0] when something fails

  // Email Mode: 'GMAIL_APPS_SCRIPT' (default, free) or 'SMTP_VERCEL'
  EMAIL_MODE: 'GMAIL_APPS_SCRIPT',
  VERCEL_API_URL: 'https://your-site.vercel.app/api/send-confirmation',
  VERCEL_API_SECRET: 'replace-with-matching-API_SECRET',

  // Keys must match the answer options in your form's "Which event?" question EXACTLY.
  EVENTS: {
    'Tambola Evening - 26 Dec': {
      prefix: 'TCB-T-',
      dateTime: '26 December 2026, 2:00 PM - 4:00 PM IST',
    },
    'Cassette X Spotify - 27 Dec': {
      prefix: 'TCB-C-',
      dateTime: '27 December 2026, 7:30 PM - 9:30 PM IST',
    },
    Both: {
      prefix: 'TCB-B-',
      dateTime: '26 Dec (2-4 PM) & 27 Dec (7:30-9:30 PM) IST',
    },
  },
};

// Column headers. Form question titles must match (or be one of the ALIASES below).
const COL = {
  TIMESTAMP: 'Timestamp',
  EMAIL: 'Email Address',
  NAME: 'Name',
  PHONE: 'Phone Number',
  LOCATION: 'Location',
  EVENT: 'Which event?',
  TICKETS: 'Number of Tickets',
  AMOUNT: 'Amount Paid',
  SLIP: 'Payment Slip',
  // Added by this script:
  TICKET_ID: 'Ticket ID',
  STATUS: 'Payment Status',
  DUPLICATE: 'Duplicate Flag',
  VERIFIED_SENT: 'Verified Email Sent',
  EMAIL_STATUS: 'Email Status',
};

// Alternative header names that are accepted (case-insensitive).
const ALIASES = {
  EMAIL: ['Email', 'Email address', 'Your Email', 'E-mail', 'Email ID'],
  NAME: ['Full Name', 'Your Name'],
  PHONE: ['Phone', 'Mobile Number', 'Phone number', 'WhatsApp Number'],
  EVENT: ['Which event', 'Event', 'Select Event'],
  TICKETS: ['No. of Tickets', 'Number of tickets', 'Tickets'],
  AMOUNT: ['Amount', 'Amount paid'],
  SLIP: ['Payment screenshot', 'Payment Screenshot', 'Payment slip'],
};

/* ====================================================================
 * LOGGING
 * ==================================================================== */

function log_(level, context, message, ss) {
  const line = '[' + level + '] ' + context + ': ' + message;
  Logger.log(line);
  console.log(line);
  try {
    ss = ss || getSS_();
    let sh = ss.getSheetByName('Logs');
    if (!sh) {
      sh = ss.insertSheet('Logs');
      sh.appendRow(['Timestamp', 'Level', 'Context', 'Message']);
      sh.getRange(1, 1, 1, 4).setFontWeight('bold');
    }
    sh.appendRow([new Date(), level, context, String(message)]);
    if (sh.getLastRow() > 2000) sh.deleteRows(2, 1000); // keep the log from growing forever
  } catch (_) {}
}

function logError_(ss, context, err) {
  const msg = err && err.stack ? err.stack : String(err);
  log_('ERROR', context, err && err.message ? err.message : String(err), ss);
  try {
    const errSheet = ss.getSheetByName('Errors') || ss.insertSheet('Errors');
    if (errSheet.getLastRow() === 0) errSheet.appendRow(['Timestamp', 'Context', 'Error Message']);
    errSheet.appendRow([new Date(), context, msg]);
  } catch (_) {}

  if (CONFIG.NOTIFY_ADMIN_ON_ERROR && !isPlaceholderEmail_(CONFIG.ADMINS[0])) {
    try {
      MailApp.sendEmail({
        to: CONFIG.ADMINS[0],
        subject: '[Common Bench Automation] Error in ' + context,
        body: msg,
      });
    } catch (_) {}
  }
}

/* ====================================================================
 * HELPERS
 * ==================================================================== */

function norm_(s) {
  return String(s === null || s === undefined ? '' : s).trim().toLowerCase();
}

function isPlaceholderEmail_(email) {
  return !email || /YOUR_REAL_EMAIL|example\.com/i.test(email);
}

function isValidEmail_(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

function escapeHtml_(s) {
  return String(s === null || s === undefined ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function colLetter_(n) {
  let s = '';
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

function getSS_() {
  const id = PropertiesService.getScriptProperties().getProperty('SS_ID');
  if (id) return SpreadsheetApp.openById(id);
  const destId = FormApp.getActiveForm().getDestinationId();
  if (!destId) throw new Error('No response spreadsheet linked to the form. Run setup() first.');
  return SpreadsheetApp.openById(destId);
}

function getResponsesSheet_(ss) {
  let sh = ss.getSheetByName('Responses');
  if (sh) return sh;
  sh = ss.getSheets().find((s) => /^form responses/i.test(s.getName()));
  return sh || ss.getSheets()[0];
}

function getHeaders_(sheet) {
  return sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1)).getValues()[0];
}

// Column index (1-based) by exact header name (case/space-insensitive). 0 if missing.
function getColIndex_(sheet, headerName) {
  const idx = getHeaders_(sheet).findIndex((h) => norm_(h) === norm_(headerName));
  return idx + 1;
}

// Column index by key (COL key), also trying aliases. 0 if missing.
function getColByKey_(sheet, key) {
  const names = [COL[key]].concat(ALIASES[key] || []);
  const headers = getHeaders_(sheet).map(norm_);
  for (let i = 0; i < names.length; i++) {
    const idx = headers.indexOf(norm_(names[i]));
    if (idx >= 0) return idx + 1;
  }
  return 0;
}

function ensureColumns_(sheet, names) {
  names.forEach((name) => {
    if (!getColIndex_(sheet, name)) {
      const nextCol = sheet.getLastColumn() + 1;
      sheet.getRange(1, nextCol).setValue(name).setFontWeight('bold');
      log_('INFO', 'ensureColumns_', 'Added column "' + name + '"');
    }
  });
}

function readRow_(sheet, row) {
  const lastCol = sheet.getLastColumn();
  const headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  const values = sheet.getRange(row, 1, 1, lastCol).getValues()[0];
  const obj = {};
  headers.forEach((h, i) => (obj[norm_(h)] = values[i]));
  return obj;
}

function getField_(rowObj, key) {
  const names = [COL[key]].concat(ALIASES[key] || []);
  for (let i = 0; i < names.length; i++) {
    const v = rowObj[norm_(names[i])];
    if (v !== undefined && v !== null && String(v).trim() !== '') return v;
  }
  return '';
}

function resolveEvent_(rawChoice) {
  const raw = String(rawChoice || '').trim();
  if (CONFIG.EVENTS[raw]) return { name: raw, meta: CONFIG.EVENTS[raw] };
  const key = Object.keys(CONFIG.EVENTS).find((k) => norm_(k) === norm_(raw));
  if (key) return { name: key, meta: CONFIG.EVENTS[key] };
  log_(
    'WARN',
    'resolveEvent_',
    'Event value "' + raw + '" does not match any CONFIG.EVENTS key (' +
      Object.keys(CONFIG.EVENTS).join(' | ') + '). Falling back to "Both". Fix the option text in the form or CONFIG.'
  );
  return { name: raw || 'Both', meta: CONFIG.EVENTS['Both'] };
}

/* ====================================================================
 * SETUP (run once)
 * ==================================================================== */

function setup() {
  const form = FormApp.getActiveForm();
  const sheetName = form.getTitle() + ' - Registrations';

  let ss;
  const destId = form.getDestinationId();
  if (destId) {
    ss = SpreadsheetApp.openById(destId);
    log_('INFO', 'setup', 'Using existing linked sheet: ' + ss.getUrl(), ss);
  } else {
    ss = SpreadsheetApp.create(sheetName);
    form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
    log_('INFO', 'setup', 'Created and linked new sheet: ' + ss.getUrl(), ss);
  }

  PropertiesService.getScriptProperties().setProperty('SS_ID', ss.getId());

  const respSheet = getResponsesSheet_(ss);
  respSheet.setName('Responses');

  ensureColumns_(respSheet, [
    COL.TICKET_ID,
    COL.STATUS,
    COL.DUPLICATE,
    COL.VERIFIED_SENT,
    COL.EMAIL_STATUS,
  ]);

  // Warn if any expected form column is missing
  ['EMAIL', 'NAME', 'EVENT', 'TICKETS', 'AMOUNT'].forEach((k) => {
    if (!getColByKey_(respSheet, k)) {
      log_('WARN', 'setup', 'Form column for ' + k + ' ("' + COL[k] + '") NOT FOUND in the sheet headers. Rename the form question or add an alias.', ss);
    }
  });

  // Hide internal tracking column
  const verifiedColIdx = getColIndex_(respSheet, COL.VERIFIED_SENT);
  if (verifiedColIdx > 0) respSheet.hideColumns(verifiedColIdx);

  // Payment Status dropdown
  const statusColIdx = getColIndex_(respSheet, COL.STATUS);
  if (statusColIdx > 0) {
    const rule = SpreadsheetApp.newDataValidation()
      .requireValueInList(['Pending', 'Verified', 'Rejected'], true)
      .setAllowInvalid(false)
      .build();
    respSheet.getRange(2, statusColIdx, 1000, 1).setDataValidation(rule);
  }

  ensureErrorsSheet_(ss);
  buildDashboard_(ss, respSheet);
  lockPrivacy_(ss);
  installTriggers_(ss);

  log_('INFO', 'setup', 'SETUP COMPLETE. Sheet URL: ' + ss.getUrl(), ss);
}

function ensureErrorsSheet_(ss) {
  let errSheet = ss.getSheetByName('Errors');
  if (!errSheet) {
    errSheet = ss.insertSheet('Errors');
    errSheet.appendRow(['Timestamp', 'Context', 'Error Message']);
  }
}

function buildDashboard_(ss, respSheet) {
  let dash = ss.getSheetByName('Dashboard');
  if (!dash) dash = ss.insertSheet('Dashboard');
  dash.clear();
  dash.getCharts().forEach((c) => dash.removeChart(c));

  const L = (key) => colLetter_(getColByKey_(respSheet, key) || getColIndex_(respSheet, COL[key]));
  const status = 'Responses!' + L('STATUS') + ':' + L('STATUS');
  const tickets = 'Responses!' + L('TICKETS') + ':' + L('TICKETS');
  const amount = 'Responses!' + L('AMOUNT') + ':' + L('AMOUNT');
  const event = 'Responses!' + L('EVENT') + ':' + L('EVENT');

  dash.getRange('A1').setValue('The Common Bench Vijayawada - Live Dashboard').setFontSize(14).setFontWeight('bold');

  const kpis = [
    ['Metric', 'Verified', 'Pending'],
    ['Total Registrations', '=COUNTIF(' + status + ',"Verified")', '=COUNTIF(' + status + ',"Pending")'],
    ['Total Tickets Sold', '=SUMIF(' + status + ',"Verified",' + tickets + ')', '=SUMIF(' + status + ',"Pending",' + tickets + ')'],
    ['Total Payment Received', '=SUMIF(' + status + ',"Verified",' + amount + ')', '=SUMIF(' + status + ',"Pending",' + amount + ')'],
  ];
  dash.getRange(3, 1, kpis.length, 3).setValues(kpis);
  dash.getRange(3, 1, 1, 3).setFontWeight('bold').setBackground('#e5d8ff');

  dash.getRange('A9').setValue('Tickets & Amount by Event (Verified)').setFontWeight('bold');
  const eventRows = [['Event', 'Verified Tickets', 'Verified Amount']];
  Object.keys(CONFIG.EVENTS).forEach((name) => {
    eventRows.push([
      name,
      '=SUMIFS(' + tickets + ',' + event + ',"' + name + '",' + status + ',"Verified")',
      '=SUMIFS(' + amount + ',' + event + ',"' + name + '",' + status + ',"Verified")',
    ]);
  });
  dash.getRange(10, 1, eventRows.length, 3).setValues(eventRows);
  dash.getRange(10, 1, 1, 3).setFontWeight('bold').setBackground('#e5d8ff');

  // Latest-first table (sorted by timestamp, newest on top)
  dash.getRange('A16').setValue('All Registrations (Latest First)').setFontWeight('bold');
  const headersRow = ['Timestamp', 'Name', 'Email', 'Phone', 'Event', 'Tickets', 'Amount', 'Payment Status', 'Ticket ID'];
  dash.getRange(17, 1, 1, headersRow.length).setValues([headersRow]).setFontWeight('bold').setBackground('#e5d8ff');

  const keys = ['TIMESTAMP', 'NAME', 'EMAIL', 'PHONE', 'EVENT', 'TICKETS', 'AMOUNT', 'STATUS', 'TICKET_ID'];
  const cols = keys.map((k) => {
    const l = L(k);
    return 'Responses!' + l + '2:' + l;
  });
  const tsRange = cols[0];
  dash.getRange('A18').setFormula(
    '=IFERROR(SORT(FILTER({' + cols.join(',') + '},' + tsRange + '<>""),1,FALSE),"No registrations yet")'
  );

  const chart = dash
    .newChart()
    .setChartType(Charts.ChartType.COLUMN)
    .addRange(dash.getRange(10, 1, eventRows.length, 2))
    .setPosition(3, 5, 0, 0)
    .setOption('title', 'Verified Tickets per Event')
    .build();
  dash.insertChart(chart);
}

function lockPrivacy_(ss) {
  const ssFile = DriveApp.getFileById(ss.getId());
  ssFile.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
  CONFIG.ADMINS.forEach((email) => {
    if (isPlaceholderEmail_(email)) {
      log_('WARN', 'lockPrivacy_', 'Skipping placeholder admin email "' + email + '". Put your real email in CONFIG.ADMINS.', ss);
      return;
    }
    try {
      ssFile.addEditor(email);
    } catch (err) {
      log_('WARN', 'lockPrivacy_', 'Could not add editor ' + email + ': ' + err.message, ss);
    }
  });
}

function installTriggers_(ss) {
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  // Spreadsheet-based form-submit trigger gives us the exact row (e.range), no race conditions.
  ScriptApp.newTrigger('onFormSubmit').forSpreadsheet(ss).onFormSubmit().create();
  ScriptApp.newTrigger('onEditHandler').forSpreadsheet(ss).onEdit().create();
  const names = ScriptApp.getProjectTriggers().map((t) => t.getHandlerFunction() + ' (' + t.getEventType() + ')');
  log_('INFO', 'installTriggers_', 'Triggers installed: ' + names.join(', '), ss);
}

/* ====================================================================
 * FORM SUBMIT
 * ==================================================================== */

function onFormSubmit(e) {
  let ss;
  const lock = LockService.getScriptLock();
  try {
    ss = getSS_();
    log_('INFO', 'onFormSubmit', 'Trigger fired.', ss);
    lock.waitLock(30000);

    const sheet = getResponsesSheet_(ss);
    let row;
    if (e && e.range) {
      if (e.range.getSheet().getName() !== sheet.getName()) {
        log_('INFO', 'onFormSubmit', 'Ignoring submit on other sheet: ' + e.range.getSheet().getName(), ss);
        return;
      }
      row = e.range.getRow();
    } else {
      row = sheet.getLastRow();
    }
    processNewRow_(ss, sheet, row, false);
  } catch (err) {
    if (!ss) {
      Logger.log('FATAL (no spreadsheet): ' + err);
      return;
    }
    logError_(ss, 'onFormSubmit', err);
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

function processNewRow_(ss, sheet, row, force) {
  if (row < 2) throw new Error('Row ' + row + ' is a header row.');
  log_('INFO', 'processNewRow_', 'Processing row ' + row, ss);

  const rowObj = readRow_(sheet, row);
  const email = String(getField_(rowObj, 'EMAIL')).trim();
  const name = getField_(rowObj, 'NAME') || 'there';
  const ev = resolveEvent_(getField_(rowObj, 'EVENT') || 'Both');
  const tickets = getField_(rowObj, 'TICKETS') || 1;
  const amount = getField_(rowObj, 'AMOUNT') || '-';

  log_('INFO', 'processNewRow_', 'Row ' + row + ' -> email="' + email + '", name="' + name + '", event="' + ev.name + '", tickets=' + tickets, ss);

  const ticketCol = getColIndex_(sheet, COL.TICKET_ID);
  const statusCol = getColIndex_(sheet, COL.STATUS);
  const dupCol = getColIndex_(sheet, COL.DUPLICATE);
  const emailStatusCol = getColIndex_(sheet, COL.EMAIL_STATUS);

  // Ticket ID (reuse if already present, e.g. when re-running via testLastRow)
  let ticketId = String(sheet.getRange(row, ticketCol).getValue() || '').trim();
  if (!ticketId) {
    ticketId = generateTicketId_(sheet, ev.meta.prefix);
    sheet.getRange(row, ticketCol).setValue(ticketId);
    log_('INFO', 'processNewRow_', 'Generated Ticket ID ' + ticketId, ss);
  }

  if (!String(sheet.getRange(row, statusCol).getValue() || '').trim()) {
    sheet.getRange(row, statusCol).setValue('Pending');
  }

  const isDuplicate = checkDuplicate_(sheet, row, email, ev.name);
  sheet.getRange(row, dupCol).setValue(isDuplicate ? 'DUPLICATE' : '');
  if (isDuplicate) log_('WARN', 'processNewRow_', 'Row ' + row + ' is a duplicate (same email + event).', ss);

  const result = sendEmailWithFallback_(ss, {
    email,
    name,
    event: ev.name,
    dateTime: ev.meta.dateTime,
    tickets,
    amount,
    ticketId,
    isVerifiedNotice: false,
  });

  sheet.getRange(row, emailStatusCol).setValue(result.ok ? 'SENT via ' + result.via + ' @ ' + new Date().toLocaleString('en-IN') : 'FAILED: ' + result.error);
  if (!result.ok) throw new Error('Confirmation email failed for row ' + row + ': ' + result.error);
}

function generateTicketId_(sheet, prefix) {
  const colIdx = getColIndex_(sheet, COL.TICKET_ID);
  const lastRow = sheet.getLastRow();
  let maxNum = 0;
  if (lastRow >= 2) {
    const existing = sheet.getRange(2, colIdx, lastRow - 1, 1).getValues().flat();
    existing.forEach((id) => {
      if (typeof id === 'string' && id.indexOf(prefix) === 0) {
        const n = parseInt(id.substring(prefix.length), 10);
        if (!isNaN(n) && n > maxNum) maxNum = n;
      }
    });
  }
  return prefix + String(maxNum + 1).padStart(4, '0');
}

// FIXED: no longer asks for a 0-row range on the first response.
function checkDuplicate_(sheet, currentRow, email, eventName) {
  if (currentRow <= 2 || !email) return false;
  const emailCol = getColByKey_(sheet, 'EMAIL');
  const eventCol = getColByKey_(sheet, 'EVENT');
  if (!emailCol || !eventCol) return false;
  const data = sheet.getRange(2, 1, currentRow - 2, sheet.getLastColumn()).getValues();
  return data.some(
    (r) =>
      norm_(r[emailCol - 1]) === norm_(email) &&
      norm_(r[eventCol - 1]) === norm_(eventName)
  );
}

/* ====================================================================
 * PAYMENT VERIFIED (admin edits Payment Status)
 * ==================================================================== */

function onEditHandler(e) {
  if (!e || !e.range) return;
  const sheet = e.range.getSheet();
  if (sheet.getName() !== 'Responses') return;

  const ss = sheet.getParent();
  try {
    const statusCol = getColIndex_(sheet, COL.STATUS);
    const range = e.range;
    if (statusCol < range.getColumn() || statusCol > range.getLastColumn()) return;

    const sentCol = getColIndex_(sheet, COL.VERIFIED_SENT);
    const emailStatusCol = getColIndex_(sheet, COL.EMAIL_STATUS);

    for (let row = Math.max(range.getRow(), 2); row <= range.getLastRow(); row++) {
      if (String(sheet.getRange(row, statusCol).getValue()).trim() !== 'Verified') continue;
      if (sheet.getRange(row, sentCol).getValue() === 'YES') {
        log_('INFO', 'onEditHandler', 'Row ' + row + ' already got the verified email. Skipping.', ss);
        continue;
      }

      log_('INFO', 'onEditHandler', 'Row ' + row + ' set to Verified. Sending verified email.', ss);
      const rowObj = readRow_(sheet, row);
      const ev = resolveEvent_(getField_(rowObj, 'EVENT') || 'Both');

      const result = sendEmailWithFallback_(ss, {
        email: String(getField_(rowObj, 'EMAIL')).trim(),
        name: getField_(rowObj, 'NAME') || 'there',
        event: ev.name,
        dateTime: ev.meta.dateTime,
        tickets: getField_(rowObj, 'TICKETS') || 1,
        amount: getField_(rowObj, 'AMOUNT') || '-',
        ticketId: sheet.getRange(row, getColIndex_(sheet, COL.TICKET_ID)).getValue(),
        subject: 'Payment verified, your ticket is ready | The Common Bench',
        isVerifiedNotice: true,
      });

      if (result.ok) {
        sheet.getRange(row, sentCol).setValue('YES');
        sheet.getRange(row, emailStatusCol).setValue('VERIFIED MAIL SENT via ' + result.via + ' @ ' + new Date().toLocaleString('en-IN'));
      } else {
        sheet.getRange(row, emailStatusCol).setValue('VERIFIED MAIL FAILED: ' + result.error);
        throw new Error('Verified email failed for row ' + row + ': ' + result.error);
      }
    }
  } catch (err) {
    logError_(ss, 'onEditHandler', err);
  }
}

/* ====================================================================
 * EMAIL
 * ==================================================================== */

// Returns { ok: boolean, via: string, error: string }
function sendEmailWithFallback_(ss, payload) {
  if (!payload.email) {
    const msg = 'No email address found in the row. Check that the form collects "Email Address" (Form settings -> Responses -> Collect email addresses) or has an Email question.';
    log_('ERROR', 'sendEmail', msg, ss);
    return { ok: false, via: '', error: msg };
  }
  if (!isValidEmail_(payload.email)) {
    const msg = 'Invalid email address: "' + payload.email + '"';
    log_('ERROR', 'sendEmail', msg, ss);
    return { ok: false, via: '', error: msg };
  }

  if (CONFIG.EMAIL_MODE === 'SMTP_VERCEL') {
    try {
      const res = UrlFetchApp.fetch(CONFIG.VERCEL_API_URL, {
        method: 'post',
        contentType: 'application/json',
        headers: { 'x-api-secret': CONFIG.VERCEL_API_SECRET },
        payload: JSON.stringify(payload),
        muteHttpExceptions: true,
      });
      const code = res.getResponseCode();
      if (code >= 200 && code < 300) {
        log_('INFO', 'sendEmail', 'Sent via Vercel SMTP to ' + payload.email, ss);
        return { ok: true, via: 'VERCEL', error: '' };
      }
      log_('WARN', 'sendEmail', 'Vercel returned HTTP ' + code + ': ' + res.getContentText() + ' -> falling back to Gmail', ss);
    } catch (err) {
      log_('WARN', 'sendEmail', 'Vercel call failed: ' + err.message + ' -> falling back to Gmail', ss);
    }
  }

  // Gmail via Apps Script
  try {
    const quota = MailApp.getRemainingDailyQuota();
    log_('INFO', 'sendEmail', 'Gmail quota remaining: ' + quota, ss);
    if (quota < 1) return { ok: false, via: '', error: 'Gmail daily quota exhausted' };
    if (quota < 15) log_('WARN', 'sendEmail', 'Low Gmail daily quota: ' + quota, ss);

    const subject = payload.subject || 'Your registration is confirmed | The Common Bench';
    MailApp.sendEmail({
      to: payload.email,
      subject: subject,
      name: CONFIG.SENDER_NAME,
      body: buildTextBody_(payload),
      htmlBody: buildHtmlBody_(payload),
    });
    log_('INFO', 'sendEmail', 'Sent via Gmail to ' + payload.email + ' (subject: ' + subject + ')', ss);
    return { ok: true, via: 'GMAIL', error: '' };
  } catch (err) {
    log_('ERROR', 'sendEmail', 'Gmail send failed: ' + err.message, ss);
    return { ok: false, via: '', error: err.message };
  }
}

function buildTextBody_(p) {
  return [
    CONFIG.SENDER_NAME,
    '',
    'Hi ' + p.name + ',',
    p.isVerifiedNotice ? 'Your payment is verified! Your ticket is ready.' : 'Your registration is confirmed!',
    '',
    'Ticket ID: ' + p.ticketId,
    'Event: ' + p.event,
    'Date & Time: ' + p.dateTime,
    'Venue: ' + CONFIG.VENUE,
    'Tickets: ' + p.tickets,
    'Amount Paid: ' + p.amount,
    '',
    'Show this email at the counter to collect your ticket.',
    'Instagram: ' + CONFIG.INSTAGRAM + ' | Phone: ' + CONFIG.CONTACT_PHONE,
  ].join('\n');
}

function buildHtmlBody_(p) {
  const hasMaps = /^https?:\/\//i.test(CONFIG.MAPS_LINK);
  const mapsHtml = hasMaps ? ' (<a href="' + escapeHtml_(CONFIG.MAPS_LINK) + '">Maps</a>)' : '';
  return (
    '<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#f7f5fc;padding:20px;border-radius:10px;">' +
    '<h2 style="color:#120921;">' + escapeHtml_(CONFIG.SENDER_NAME) + '</h2>' +
    '<p>Hi <strong>' + escapeHtml_(p.name) + '</strong>,</p>' +
    '<p>' + (p.isVerifiedNotice ? 'Your payment is verified! Your ticket is ready.' : 'Your registration is confirmed!') + '</p>' +
    '<div style="background:#120921;color:#ffd426;padding:14px;border-radius:8px;text-align:center;margin:16px 0;">' +
    '<div style="font-size:12px;color:#e5d8ff;">UNIQUE TICKET ID</div>' +
    '<div style="font-size:22px;font-weight:bold;">' + escapeHtml_(p.ticketId) + '</div></div>' +
    '<p><strong>Event:</strong> ' + escapeHtml_(p.event) + '<br/>' +
    '<strong>Date &amp; Time:</strong> ' + escapeHtml_(p.dateTime) + '<br/>' +
    '<strong>Venue:</strong> ' + escapeHtml_(CONFIG.VENUE) + mapsHtml + '<br/>' +
    '<strong>Tickets:</strong> ' + escapeHtml_(p.tickets) + '<br/>' +
    '<strong>Amount Paid:</strong> ' + escapeHtml_(p.amount) + '</p>' +
    '<p style="background:#fff8d6;padding:10px;border-left:4px solid #ffd426;"><strong>Show this email at the counter to collect your ticket.</strong></p>' +
    '<p style="font-size:12px;color:#5b556b;">Instagram: ' + escapeHtml_(CONFIG.INSTAGRAM) + ' | Phone: ' + escapeHtml_(CONFIG.CONTACT_PHONE) + '</p>' +
    '</div>'
  );
}

/* ====================================================================
 * TEST / DIAGNOSTIC FUNCTIONS (run these manually from the editor)
 * ==================================================================== */

/**
 * RUN THIS FIRST. Checks config, headers, triggers, quota and sends a real test email.
 * Open View -> Logs (or Execution log) after running.
 */
function diagnose() {
  const issues = [];
  Logger.log('===== DIAGNOSE START =====');

  // 1. Config
  if (isPlaceholderEmail_(CONFIG.ADMINS[0])) issues.push('CONFIG.ADMINS[0] is still a placeholder. Put your real Gmail there.');
  if (!/^https?:\/\//i.test(CONFIG.MAPS_LINK)) issues.push('CONFIG.MAPS_LINK is not a real URL (the Maps link will be omitted from emails).');
  if (/XXXX/.test(CONFIG.CONTACT_PHONE)) issues.push('CONFIG.CONTACT_PHONE is still a placeholder.');

  // 2. Linked sheet + headers
  let ss = null;
  try {
    ss = getSS_();
    Logger.log('Linked sheet: ' + ss.getUrl());
    const sheet = getResponsesSheet_(ss);
    Logger.log('Responses sheet name: ' + sheet.getName());
    Logger.log('Headers found: ' + JSON.stringify(getHeaders_(sheet)));
    ['EMAIL', 'NAME', 'EVENT', 'TICKETS', 'AMOUNT'].forEach((k) => {
      if (!getColByKey_(sheet, k)) issues.push('Header for ' + k + ' ("' + COL[k] + '") not found in the sheet. Rename the form question or add an alias in ALIASES.');
    });
    ['TICKET_ID', 'STATUS', 'DUPLICATE', 'VERIFIED_SENT', 'EMAIL_STATUS'].forEach((k) => {
      if (!getColIndex_(sheet, COL[k])) issues.push('Script column "' + COL[k] + '" missing. Run setup().');
    });
  } catch (err) {
    issues.push('No linked spreadsheet yet (' + err.message + '). Run setup().');
  }

  // 3. Triggers
  const triggers = ScriptApp.getProjectTriggers();
  Logger.log('Triggers: ' + (triggers.map((t) => t.getHandlerFunction() + ' [' + t.getEventType() + ']').join(', ') || 'NONE'));
  const handlers = triggers.map((t) => t.getHandlerFunction());
  if (handlers.indexOf('onFormSubmit') < 0) issues.push('No onFormSubmit trigger installed. Run setup().');
  if (handlers.indexOf('onEditHandler') < 0) issues.push('No onEditHandler trigger installed. Run setup().');

  // 4. Quota + real test email
  try {
    Logger.log('Gmail quota remaining today: ' + MailApp.getRemainingDailyQuota());
    const to = isPlaceholderEmail_(CONFIG.ADMINS[0]) ? Session.getEffectiveUser().getEmail() : CONFIG.ADMINS[0];
    MailApp.sendEmail({
      to: to,
      subject: 'Diagnose test | The Common Bench Vijayawada',
      name: CONFIG.SENDER_NAME,
      htmlBody: '<p>If you can read this, Gmail sending works from Apps Script.</p>',
    });
    Logger.log('Test email sent to ' + to + '. Check inbox AND spam.');
  } catch (err) {
    issues.push('Sending email FAILED: ' + err.message + ' (usually a missing permission: run again and accept the prompt).');
  }

  Logger.log(issues.length ? 'ISSUES FOUND:\n - ' + issues.join('\n - ') : 'No issues found.');
  Logger.log('===== DIAGNOSE END =====');
  if (ss) log_('INFO', 'diagnose', issues.length ? 'Issues: ' + issues.join(' | ') : 'No issues found.', ss);
}

/**
 * Re-processes the LAST row in the Responses sheet (without submitting the form again).
 * Use this after fixing something, to see whether the email goes out.
 */
function testLastRow() {
  const ss = getSS_();
  const sheet = getResponsesSheet_(ss);
  const row = sheet.getLastRow();
  log_('INFO', 'testLastRow', 'Re-processing row ' + row, ss);
  try {
    processNewRow_(ss, sheet, row, true);
    Logger.log('Done. Check the Email Status column for row ' + row + ' and the Logs tab.');
  } catch (err) {
    logError_(ss, 'testLastRow', err);
  }
}

function testEmail() {
  const to = isPlaceholderEmail_(CONFIG.ADMINS[0]) ? Session.getEffectiveUser().getEmail() : CONFIG.ADMINS[0];
  MailApp.sendEmail({
    to: to,
    subject: 'Test Confirmation | The Common Bench Vijayawada',
    name: CONFIG.SENDER_NAME,
    htmlBody: '<p>This is a test confirmation email. Ticket ID: <strong>TCB-B-0001</strong>. Show this email at the counter to collect your ticket.</p>',
  });
  Logger.log('Test email sent to ' + to);
}