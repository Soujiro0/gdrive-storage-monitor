const CONFIG = {
  ACTIVE_SHEET_NAME: "audit_trail", 
  ARCHIVE_FOLDER_ID: "1QczRKdPMWx3K86-Wz5uXtLJZIR958db7", // Paste your Drive folder ID here
  ROW_THRESHOLD: 5000 // Set to 5 or 10 for your initial testing
};

function autoRotateLogs() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(CONFIG.ACTIVE_SHEET_NAME);
  
  if (!sheet) {
    console.error(`Sheet ${CONFIG.ACTIVE_SHEET_NAME} not found.`);
    return;
  }

  const lastRow = sheet.getLastRow();

  // 1. Check if we reached the threshold
  if (lastRow < CONFIG.ROW_THRESHOLD) {
    console.log(`Current rows (${lastRow}) below threshold. No action needed.`);
    return;
  }

  // 2. Extract all data
  const dataRange = sheet.getDataRange();
  const data = dataRange.getValues();

  // 3. Convert array to strict CSV format
  const csvContent = data.map(row => 
    row.map(cell => {
      let str = String(cell);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    }).join(",")
  ).join("\n");

  // 4. Create the archive file in Google Drive
  const folder = DriveApp.getFolderById(CONFIG.ARCHIVE_FOLDER_ID);
  const timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd_HH-mm-ss");
  const fileName = `audit_trail_archive_${timestamp}.csv`;
  
  folder.createFile(fileName, csvContent, MimeType.CSV);

  // 5. Clear the live sheet (leaving your Row 1 headers intact)
  sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).clearContent();

  // 6. Inject a system audit marker formatted to your 10-column layout
  const marker = [
    "SYSTEM",                                       // A: account
    "ROTATION_DAEMON",                              // B: account_name
    "0",                                            // C: used_bytes
    "0",                                            // D: limit_bytes
    "0%",                                           // E: percentage
    "0",                                            // F: photos_bytes
    new Date(),                                     // G: last_updated
    "0",                                            // H: used_bytes (GB)
    "0",                                            // I: photo_bytes (GB)
    `Archived ${lastRow - 1} rows to ${fileName}`   // J: last_updated (Simplified) - Repurposed for log note
  ];
  sheet.appendRow(marker);
  
  console.log(`Successfully rotated logs to ${fileName}`);
}
