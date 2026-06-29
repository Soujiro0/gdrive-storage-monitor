// Handles incoming data from family accounts (POST)
function doPost(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // Connect to the specific tabs matching your exact sheet names
  const mainSheet = ss.getSheetByName("logs");
  const auditSheet = ss.getSheetByName("audit_trail");
  
  const data = JSON.parse(e.postData.contents);
  
  // Data Formatting & Fallbacks
  const usedBytes = data.used_bytes !== undefined ? data.used_bytes : data.used;
  const limitBytes = data.limit_bytes !== undefined ? data.limit_bytes : data.limit;
  const photosBytes = data.photos_bytes || 0;

  const usedGB = (usedBytes / (1024 * 1024 * 1024)).toFixed(2);
  const photosGB = (photosBytes / (1024 * 1024 * 1024)).toFixed(2);

  const now = new Date();
  const fullIsoDate = now.toISOString();
  const simpleDate = Utilities.formatDate(now, Session.getScriptTimeZone(), "MMM dd, yyyy hh:mm a");

  const rowData = [
    data.account, 
    data.account_name || "Unknown",
    usedBytes, 
    limitBytes, 
    data.percentage, 
    photosBytes, 
    fullIsoDate, 
    usedGB, 
    photosGB, 
    simpleDate
  ];
  
  // 1. Update the Main Dashboard Sheet (Update existing row or append new user)
  if (mainSheet) {
    const dataRange = mainSheet.getDataRange().getValues();
    let rowIndex = -1;
    for (let i = 1; i < dataRange.length; i++) {
      if (dataRange[i][0] === data.account) {
        rowIndex = i + 1;
        break;
      }
    }

    if (rowIndex > -1) {
      mainSheet.getRange(rowIndex, 1, 1, 10).setValues([rowData]);
    } else {
      mainSheet.appendRow(rowData);
    }
  }

  // 2. Add to the Audit Trail Sheet (Always append a new row for history)
  if (auditSheet) {
    auditSheet.appendRow(rowData);
  }
  
  return ContentService.createTextOutput(JSON.stringify({success: true})).setMimeType(ContentService.MimeType.JSON);
}

// Handles outgoing data to your React Widget (GET)
function doGet(e) {

  // 1. ROUTER: Check if the URL contains "?view=dashboard"
  if (e && e.parameter && e.parameter.view === 'dashboard') {
    return HtmlService.createHtmlOutputFromFile('Index')
        .setTitle('System Logs')
        .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  }

  // 2. DEFAULT: Your existing JSON API for React

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  // Ensure we only send the live dashboard data to React, not the massive audit trail
  const sheet = ss.getSheetByName("logs");
  
  if (!sheet) {
    return ContentService.createTextOutput(JSON.stringify([])).setMimeType(ContentService.MimeType.JSON);
  }

  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const logs = [];
  
  for (let i = 1; i < data.length; i++) {
    let rowObj = {};
    for (let j = 0; j < headers.length; j++) {
      rowObj[headers[j]] = data[i][j];
    }
    logs.push(rowObj);
  }
  
  return ContentService.createTextOutput(JSON.stringify(logs))
    .setMimeType(ContentService.MimeType.JSON);
}
