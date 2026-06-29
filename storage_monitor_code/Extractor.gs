function sendStorageData() {
  const FRIENDLY_NAME = "Mom"; // Change per account!

  const about = Drive.About.get({fields: "storageQuota"});
  const limit = parseInt(about.storageQuota.limit, 10);
  const used = parseInt(about.storageQuota.usage, 10);
  const driveUsed = parseInt(about.storageQuota.usageInDrive, 10);
  
  if (!limit || limit === 0) return; 
  
  const photosAndMediaBytes = used - driveUsed;
  
  const payload = {
    account: Session.getActiveUser().getEmail(),
    account_name: FRIENDLY_NAME,
    used_bytes: used,
    limit_bytes: limit,
    photos_bytes: photosAndMediaBytes,
    percentage: parseFloat(((used / limit) * 100).toFixed(2))
  };
  
  const options = {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(payload)
  };
  
  // Paste your central Web App URL here
  UrlFetchApp.fetch("YOUR_WEB_APP_URL_HERE", options);
}
