/**
 * The Common Bench Vijayawada - Google Form + Sheet + Email Automation
 * Paste this into Extensions -> Apps Script (bound to your Google Form) and run setup() once.
 */

const CONFIG = {
  ADMINS: ['admin1@example.com'], // Replace with your admin Gmail(s)
  SENDER_NAME: 'The Common Bench Vijayawada',
  VENUE: 'Nicoli Pasticceria, Vijayawada',
  MAPS_LINK: '[MAPS_LINK_PLACEHOLDER]',
  INSTAGRAM: '@thecommonbench_vijayawada',
  CONTACT_PHONE: '[PHONE_NUMBER_PLACEHOLDER]',

  // Email Mode: 'GMAIL_APPS_SCRIPT' (default, free) or 'SMTP_VERCEL'
  EMAIL_MODE: 'GMAIL_APPS_SCRIPT',
  VERCEL_API_URL: 'https://your-site.vercel.app/api/send-confirmation',
  VERCEL_API_SECRET: 'replace-with-matching-API_SECRET',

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
      dateTime: '26 Dec (2–4 PM) & 27 Dec (7:30–9:30 PM) IST',
    },
  },
};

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
  TICKET_ID: 'Ticket ID',
  STATUS: 'Payment Status',
  DUPLICATE: 'Duplicate Flag',
  VERIFIED_SENT: 'Verified Email Sent',
};

/**
 * Run once to create/link the response sheet, build Dashboard, lock permissions, and install triggers.
 */
function setup() {
  const form = FormApp.getActiveForm();
  const sheetName = `${form.getTitle()} - Registrations`;

  let ss;
  const destId = form.getDestinationId();
  if (destId) {
    ss = SpreadsheetApp.openById(destId);
  } else {
    ss = SpreadsheetApp.create(sheetName);
    form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  }

  const respSheet = ss.getSheets()[0];
  respSheet.setName('Responses');

  ensureColumns_(respSheet, [
    COL.TICKET_ID,
    COL.STATUS,
    COL.DUPLICATE,
    COL.VERIFIED_SENT,
  ]);

  // Hide internal tracking column
  const verifiedColIdx = getColIndex_(respSheet, COL.VERIFIED_SENT);
  if (verifiedColIdx > 0) respSheet.hideColumns(verifiedColIdx);

  // Add Payment Status dropdown validation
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
  lockPrivacy_(ss, form);
  installTriggers_(form, ss);

  Logger.log('Setup complete! Sheet URL: ' + ss.getUrl());
}

function ensureColumns_(sheet, names) {
  const lastCol = Math.max(sheet.getLastColumn(), 1);
  const headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  names.forEach((name) => {
    if (!headers.includes(name)) {
      const nextCol = sheet.getLastColumn() + 1;
      sheet.getRange(1, nextCol).setValue(name).setFontWeight('bold');
    }
  });
}

function getColIndex_(sheet, headerName) {
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  return headers.indexOf(headerName) + 1;
}

function ensureErrorsSheet_(ss) {
  let errSheet = ss.getSheetByName('Errors');
  if (!errSheet) {
    errSheet = ss.insertSheet('Errors');
    errSheet.appendRow(['Timestamp', 'Context', 'Error Message']);
  }
}

function logError_(ss, context, err) {
  try {
    const errSheet = ss.getSheetByName('Errors') || ss.insertSheet('Errors');
    errSheet.appendRow([new Date(), context, String(err && err.stack ? err.stack : err)]);
  } catch (_) {}
}

function buildDashboard_(ss, respSheet) {
  let dash = ss.getSheetByName('Dashboard');
  if (!dash) dash = ss.insertSheet('Dashboard');
  dash.clear();

  dash.getRange('A1').setValue('The Common Bench Vijayawada — Live Dashboard').setFontSize(14).setFontWeight('bold');

  // Summary KPIs (Verified vs Pending)
  const kpis = [
    ['Metric', 'Verified', 'Pending'],
    ['Total Registrations', '=COUNTIF(Responses!K:K,"Verified")', '=COUNTIF(Responses!K:K,"Pending")'],
    ['Total Tickets Sold', '=SUMIF(Responses!K:K,"Verified",Responses!G:G)', '=SUMIF(Responses!K:K,"Pending",Responses!G:G)'],
    ['Total Payment Received', '=SUMIF(Responses!K:K,"Verified",Responses!H:H)', '=SUMIF(Responses!K:K,"Pending",Responses!H:H)'],
  ];
  dash.getRange(3, 1, kpis.length, 3).setValues(kpis);
  dash.getRange(3, 1, 1, 3).setFontWeight('bold').setBackground('#e5d8ff');

  // Event Breakdown
  dash.getRange('A9').setValue('Tickets & Amount by Event (Verified)').setFontWeight('bold');
  const eventRows = [
    ['Event', 'Verified Tickets', 'Verified Amount'],
    ['Tambola Evening - 26 Dec', '=SUMIFS(Responses!G:G,Responses!F:F,"Tambola Evening - 26 Dec",Responses!K:K,"Verified")', '=SUMIFS(Responses!H:H,Responses!F:F,"Tambola Evening - 26 Dec",Responses!K:K,"Verified")'],
    ['Cassette X Spotify - 27 Dec', '=SUMIFS(Responses!G:G,Responses!F:F,"Cassette X Spotify - 27 Dec",Responses!K:K,"Verified")', '=SUMIFS(Responses!H:H,Responses!F:F,"Cassette X Spotify - 27 Dec",Responses!K:K,"Verified")'],
    ['Both', '=SUMIFS(Responses!G:G,Responses!F:F,"Both",Responses!K:K,"Verified")', '=SUMIFS(Responses!H:H,Responses!F:F,"Both",Responses!K:K,"Verified")'],
  ];
  dash.getRange(10, 1, eventRows.length, 3).setValues(eventRows);
  dash.getRange(10, 1, 1, 3).setFontWeight('bold').setBackground('#e5d8ff');

  // Latest-first Buyer Table
  dash.getRange('A16').setValue('All Registrations (Latest First)').setFontWeight('bold');
  dash.getRange('A17').setFormula(
    '=IFERROR(SORT({Responses!B2:B,Responses!C2:C,Responses!D2:D,Responses!F2:F,Responses!G2:G,Responses!E2:E,Responses!H2:H,Responses!K2:K,Responses!I2:I}, 1, FALSE), "No registrations yet")'
  );

  // Charts: Tickets per Event
  const chart1 = dash
    .newChart()
    .setChartType(Charts.ChartType.COLUMN)
    .addRange(dash.getRange('A10:B13'))
    .setPosition(3, 5, 0, 0)
    .setOption('title', 'Verified Tickets per Event')
    .build();
  dash.insertChart(chart1);
}

function lockPrivacy_(ss, form) {
  const ssFile = DriveApp.getFileById(ss.getId());
  ssFile.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
  CONFIG.ADMINS.forEach((email) => {
    try { ssFile.addEditor(email); } catch (_) {}
  });
}

function installTriggers_(form, ss) {
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('onFormSubmit').forForm(form).onFormSubmit().create();
  ScriptApp.newTrigger('onEditHandler').forSpreadsheet(ss).onEdit().create();
}

/**
 * Triggered on every Google Form submission.
 */
function onFormSubmit(e) {
  const form = FormApp.getActiveForm();
  const ss = SpreadsheetApp.openById(form.getDestinationId());
  const sheet = ss.getSheetByName('Responses') || ss.getSheets()[0];

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);

  try {
    const lastRow = sheet.getLastRow();
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const rowValues = sheet.getRange(lastRow, 1, 1, sheet.getLastColumn()).getValues()[0];
    const rowObj = {};
    headers.forEach((h, i) => (rowObj[h] = rowValues[i]));

    const eventChoice = String(rowObj[COL.EVENT] || 'Both').trim();
    const eventMeta = CONFIG.EVENTS[eventChoice] || CONFIG.EVENTS['Both'];
    const ticketId = generateTicketId_(sheet, eventMeta.prefix);

    // Duplicate guard: same email + same event
    const isDuplicate = checkDuplicate_(sheet, lastRow, rowObj[COL.EMAIL], eventChoice);

    sheet.getRange(lastRow, getColIndex_(sheet, COL.TICKET_ID)).setValue(ticketId);
    sheet.getRange(lastRow, getColIndex_(sheet, COL.STATUS)).setValue('Pending');
    sheet.getRange(lastRow, getColIndex_(sheet, COL.DUPLICATE)).setValue(isDuplicate ? 'DUPLICATE' : '');

    sendEmailWithFallback_(ss, {
      email: rowObj[COL.EMAIL],
      name: rowObj[COL.NAME],
      event: eventChoice,
      dateTime: eventMeta.dateTime,
      tickets: rowObj[COL.TICKETS] || 1,
      amount: rowObj[COL.AMOUNT] || '—',
      ticketId,
      isVerifiedNotice: false,
    });
  } catch (err) {
    logError_(ss, 'onFormSubmit', err);
  } finally {
    lock.releaseLock();
  }
}

function generateTicketId_(sheet, prefix) {
  const colIdx = getColIndex_(sheet, COL.TICKET_ID);
  const existing = sheet.getRange(2, colIdx, Math.max(sheet.getLastRow() - 1, 1), 1).getValues().flat();
  let maxNum = 0;
  existing.forEach((id) => {
    if (typeof id === 'string' && id.startsWith(prefix)) {
      const n = parseInt(id.replace(prefix, ''), 10);
      if (!isNaN(n) && n > maxNum) maxNum = n;
    }
  });
  return `${prefix}${String(maxNum + 1).padStart(4, '0')}`;
}

function checkDuplicate_(sheet, currentRow, email, eventChoice) {
  const emailCol = getColIndex_(sheet, COL.EMAIL);
  const eventCol = getColIndex_(sheet, COL.EVENT);
  const data = sheet.getRange(2, 1, Math.max(currentRow - 2, 0), sheet.getLastColumn()).getValues();
  return data.some(
    (r) =>
      String(r[emailCol - 1]).toLowerCase() === String(email).toLowerCase() &&
      String(r[eventCol - 1]) === String(eventChoice)
  );
}

/**
 * Triggered when an admin edits Payment Status to "Verified".
 */
function onEditHandler(e) {
  if (!e || !e.range) return;
  const sheet = e.range.getSheet();
  if (sheet.getName() !== 'Responses') return;

  const statusCol = getColIndex_(sheet, COL.STATUS);
  if (e.range.getColumn() !== statusCol || e.range.getRow() < 2) return;
  if (e.value !== 'Verified') return;

  const row = e.range.getRow();
  const sentCol = getColIndex_(sheet, COL.VERIFIED_SENT);
  if (sheet.getRange(row, sentCol).getValue() === 'YES') return;

  const ss = sheet.getParent();
  try {
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const rowValues = sheet.getRange(row, 1, 1, sheet.getLastColumn()).getValues()[0];
    const rowObj = {};
    headers.forEach((h, i) => (rowObj[h] = rowValues[i]));

    const eventChoice = String(rowObj[COL.EVENT] || 'Both').trim();
    const eventMeta = CONFIG.EVENTS[eventChoice] || CONFIG.EVENTS['Both'];

    sendEmailWithFallback_(ss, {
      email: rowObj[COL.EMAIL],
      name: rowObj[COL.NAME],
      event: eventChoice,
      dateTime: eventMeta.dateTime,
      tickets: rowObj[COL.TICKETS] || 1,
      amount: rowObj[COL.AMOUNT] || '—',
      ticketId: rowObj[COL.TICKET_ID],
      subject: 'Payment verified, your ticket is ready | The Common Bench',
      isVerifiedNotice: true,
    });

    sheet.getRange(row, sentCol).setValue('YES');
  } catch (err) {
    logError_(ss, 'onEditHandler', err);
  }
}

function sendEmailWithFallback_(ss, payload) {
  if (CONFIG.EMAIL_MODE === 'SMTP_VERCEL') {
    try {
      const res = UrlFetchApp.fetch(CONFIG.VERCEL_API_URL, {
        method: 'post',
        contentType: 'application/json',
        headers: { 'x-api-secret': CONFIG.VERCEL_API_SECRET },
        payload: JSON.stringify(payload),
        muteHttpExceptions: true,
      });
      if (res.getResponseCode() >= 200 && res.getResponseCode() < 300) return;
      logError_(ss, 'SMTP_VERCEL_FALLBACK', `HTTP ${res.getResponseCode()}: ${res.getContentText()}`);
    } catch (err) {
      logError_(ss, 'SMTP_VERCEL_FALLBACK', err);
    }
  }

  // Mode A: GMAIL_APPS_SCRIPT
  const quota = MailApp.getRemainingDailyQuota();
  if (quota < 15) {
    Logger.log('WARNING: Low Gmail daily quota remaining: ' + quota);
  }

  const subject = payload.subject || 'Your registration is confirmed | The Common Bench';
  const htmlBody = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#f7f5fc;padding:20px;border-radius:10px;">
      <h2 style="color:#120921;">${CONFIG.SENDER_NAME}</h2>
      <p>Hi <strong>${payload.name}</strong>,</p>
      <p>${payload.isVerifiedNotice ? 'Your payment is verified! Your ticket is ready.' : 'Your registration is confirmed!'}</p>
      <div style="background:#120921;color:#ffd426;padding:14px;border-radius:8px;text-align:center;margin:16px 0;">
        <div style="font-size:12px;color:#e5d8ff;">UNIQUE TICKET ID</div>
        <div style="font-size:22px;font-weight:bold;">${payload.ticketId}</div>
      </div>
      <p><strong>Event:</strong> ${payload.event}<br/>
      <strong>Date &amp; Time:</strong> ${payload.dateTime}<br/>
      <strong>Venue:</strong> ${CONFIG.VENUE} (<a href="${CONFIG.MAPS_LINK}">Maps</a>)<br/>
      <strong>Tickets:</strong> ${payload.tickets}<br/>
      <strong>Amount Paid:</strong> ${payload.amount}</p>
      <p style="background:#fff8d6;padding:10px;border-left:4px solid #ffd426;"><strong>Show this email at the counter to collect your ticket.</strong></p>
      <p style="font-size:12px;color:#5b556b;">Instagram: ${CONFIG.INSTAGRAM} | Phone: ${CONFIG.CONTACT_PHONE}</p>
    </div>`;

  MailApp.sendEmail({
    to: payload.email,
    subject,
    name: CONFIG.SENDER_NAME,
    htmlBody,
  });
}

/**
 * Run manually from Apps Script editor to test confirmation email delivery.
 */
function testEmail() {
  const admin = CONFIG.ADMINS[0];
  MailApp.sendEmail({
    to: admin,
    subject: 'Test Confirmation | The Common Bench Vijayawada',
    name: CONFIG.SENDER_NAME,
    htmlBody: '<p>This is a test confirmation email. Ticket ID: <strong>TCB-B-0001</strong>. Show this email at the counter to collect your ticket.</p>',
  });
  Logger.log('Test email sent to ' + admin);
}
