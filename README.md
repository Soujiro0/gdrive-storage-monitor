# Google Drive Storage Monitor ☁️📊

<div align="center">

![Dashboard Showcase](assets/dashboard_showcase.png)

**A zero-dependency, 100% serverless monitoring system designed to track Google Drive storage quotas across multiple accounts.**

[![Google Apps Script](https://img.shields.io/badge/Backend-Google%20Apps%20Script-4285F4?style=for-the-badge&logo=google)](https://developers.google.com/apps-script)
[![Google Sheets](https://img.shields.io/badge/Database-Google%20Sheets-0F9D58?style=for-the-badge&logo=google-sheets&logoColor=white)](https://www.google.com/sheets/about/)
[![Serverless](https://img.shields.io/badge/Architecture-100%25%20Serverless-FF6F00?style=for-the-badge)](https://cloud.google.com/serverless)
[![Zero Dependency](https://img.shields.io/badge/Dependencies-Zero%20External-8A2BE2?style=for-the-badge)](#)

</div>

---

## 📖 Overview

**Google Drive Storage Monitor** is a lightweight, secure alternative to complex monitoring stacks. It utilizes **Google Apps Script** as the backend API engine, **Google Sheets** as a persistent database, and serves a modern, responsive HTML/CSS/JS dashboard directly within the Google Workspace ecosystem.

It automatically fetches, parses, and securely displays your family's or team's storage usage while maintaining an auto-archiving audit trail—all without third-party servers, Vercel, or complex OAuth flows.

---

## ✨ Features

- 🚀 **Zero-Dependency Native Architecture**: Requires no external hosting or heavy JavaScript frameworks. Everything runs natively within Google Sheets and Apps Script using `HtmlService`.
- 🎨 **Modern Dashboard UI**: Sleek built-in dashboard featuring glassmorphism cards, dynamic **Dark/Light mode**, live polling (`15s` sync), and interactive custom tooltips distinguishing Google Drive vs. Google Photos usage.
- 📈 **Automated Audit Trail**: Keeps a complete chronological history of every quota check and storage update.
- 🔄 **Smart Log Rotation**: A background daemon automatically exports logs to CSV files in Google Drive when they reach configurable thresholds, keeping your live spreadsheet blazing fast.
- 🔒 **Cross-Account Pulling**: Securely extracts and pushes storage metrics from completely separate Google accounts into one central unified dashboard without complex OAuth domain sharing.

---

## 📸 System Gallery

<div align="center">

### Live Dashboard Spreadsheet (`logs` tab)
![Live Spreadsheet Logs](assets/spreedsheet_logs.png)

### Historical Audit Trail (`audit_trail` tab)
![Audit Trail Spreadsheet](assets/audit_trail_spreedsheet_logs.png)

### Automated Log Rotation Archives in Drive
![Log Rotation Archives](assets/audit_trail_rotation.png)

</div>

---

## 📂 Repository Structure

Following clean architectural principles, the project is organized into modular components:

```text
gdrive-storage-monitor/
├── assets/
│   ├── dashboard_showcase.png              # Main web dashboard UI showcase
│   ├── spreedsheet_logs.png                # Live dashboard logs spreadsheet
│   ├── audit_trail_spreedsheet_logs.png    # Historical audit trail tab
│   └── audit_trail_rotation.png            # Log rotation daemon archive files
├── storage_monitor_code/
│   ├── Code.gs                             # Main Backend Router & API Handler (doPost / doGet)
│   ├── Index.html                          # Modern Web Dashboard Frontend (HtmlService)
│   ├── AuditTrailRotation.gs               # Automated CSV Log Rotation Daemon
│   └── Extractor.gs                        # Family Member Account Extraction Script
└── README.md                               # Project Documentation & Setup Guide
```

---

## 🛠️ Step-by-Step Implementation Guide

### Step 1: The Database (Google Sheets)

1. Create a new [Google Sheet](https://sheets.new).
2. Rename the first tab (at the bottom) to `logs`.
3. Click the **`+`** button at the bottom to add a second tab, and name it `audit_trail`.
4. Set row 1 headers in **BOTH** tabs exactly like this (`10 columns`):

```text
account | account_name | used_bytes | limit_bytes | percentage | photos_bytes | last_updated | used_bytes (GB) | photo_bytes (GB) | last_updated (Simplified)
```

---

### Step 2: The Backend Engine

1. In your Google Sheet, open **Extensions > Apps Script**.
2. Replace the default `Code.gs` content with the code found in [`storage_monitor_code/Code.gs`](file:///d:/Projects/gdrive-storage-monitor/storage_monitor_code/Code.gs).
   - This script acts as the webhook router, processing incoming family account POST requests, appending rows to `audit_trail`, and updating live states in `logs`.

---

### Step 3: The Log Rotation Daemon

1. Click the **`+`** icon in the Apps Script editor to add a new Script file named `AuditTrailRotation`.
2. Create a folder in Google Drive named `"Storage Archives"` and copy its **Folder ID** from your browser URL.
3. Paste the code from [`storage_monitor_code/AuditTrailRotation.gs`](file:///d:/Projects/gdrive-storage-monitor/storage_monitor_code/AuditTrailRotation.gs).
4. Update `ARCHIVE_FOLDER_ID` inside `CONFIG` with your copied Drive Folder ID.
5. Set up a time-driven **Trigger** (Clock Icon on sidebar) to run `autoRotateLogs` automatically (e.g., *Once a week*).

---

### Step 4: The Web Dashboard (Frontend)

1. Click the **`+`** icon in the Apps Script editor and select **HTML**. Name it exactly `Index` (Capital `I`).
2. Paste the HTML UI code from [`storage_monitor_code/Index.html`](file:///d:/Projects/gdrive-storage-monitor/storage_monitor_code/Index.html).
   - *Note: Leave the `SCRIPT_URL` placeholder as-is for now until after deployment.*

---

### Step 5: Deploy the Web App

1. In the Apps Script Editor, click **Deploy > New Deployment**.
2. Select type: **Web app**.
3. Set **Execute as**: `Me`.
4. Set **Who has access**: `Anyone`.
5. Click **Deploy** and copy your newly generated Web App URL.
6. **Crucial Step**: Open `Index.html` (around line 184), replace `SCRIPT_URL` with your exact deployed Web App URL, and click **Deploy > Manage Deployments > Edit > New Version > Deploy**.

To view your dashboard, take your Web App URL and append `?view=dashboard`:
```text
https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec?view=dashboard
```

---

### Step 6: Adding Family Accounts (The Extractors)

For every family member or team account you wish to monitor:

1. Log into their Google account and open [script.google.com](https://script.google.com).
2. Create a new standalone project.
3. On the left sidebar, click the **`+`** icon next to **Services**. Select **Drive API** and click **Add**.
4. Paste the extraction code from [`storage_monitor_code/Extractor.gs`](file:///d:/Projects/gdrive-storage-monitor/storage_monitor_code/Extractor.gs).
5. Change `FRIENDLY_NAME` (e.g., `"Mom"`, `"Dad"`, `"Team Shared"`) and paste your central **Web App URL** into `UrlFetchApp.fetch()`.
6. Click the **Clock Icon (Triggers)** and create a daily time-driven trigger for `sendStorageData`.

---

<div align="center">
  <p>Built with ❤️ using pure Google Workspace Serverless Architecture.</p>
</div>
