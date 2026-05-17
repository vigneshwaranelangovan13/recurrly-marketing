function doGet() {
  return ContentService
    .createTextOutput("Recurrly Google Sheets webhook is live. Use POST requests only.")
    .setMimeType(ContentService.MimeType.TEXT);
}

function doPost(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getActiveSheet();

    const data = JSON.parse(e.postData.contents);

    setupSheet(sheet);

    sheet.appendRow([
      new Date(),
      data.name || "",
      data.email || "",
      data.subscriptionCount || 0,
      Number(data.monthlySpend || 0),
      Number(data.annualSpend || 0),
      data.personality || "",
      data.couponCode || ""
    ]);

    formatSheet(sheet);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: error.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function setupSheet(sheet) {
  const headers = [
    "Timestamp",
    "Name",
    "Email",
    "Sub Count",
    "Monthly",
    "Annual",
    "Personality",
    "Coupon Code"
  ];

  // Only create title + headers if not already created
  if (sheet.getRange("A1").getValue() !== "Recurrly Waitlist") {
    sheet.clear();

    sheet.getRange("A1:H1").merge();
    sheet.getRange("A1")
      .setValue("Recurrly Waitlist")
      .setFontSize(28)
      .setFontWeight("bold")
      .setFontColor("#58558f")
      .setHorizontalAlignment("left")
      .setVerticalAlignment("middle");

    sheet.setRowHeight(1, 60);

    sheet.getRange(3, 1, 1, headers.length).setValues([headers]);
  }
}

function formatSheet(sheet) {
  const lastRow = sheet.getLastRow();
  const lastCol = 8;

  const headerRange = sheet.getRange(3, 1, 1, lastCol);
  headerRange
    .setBackground("#58558f")
    .setFontColor("#ffffff")
    .setFontWeight("bold")
    .setFontSize(11)
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle");

  sheet.setRowHeight(3, 42);
  sheet.setFrozenRows(3);

  sheet.setColumnWidth(1, 210);
  sheet.setColumnWidth(2, 170);
  sheet.setColumnWidth(3, 270);
  sheet.setColumnWidth(4, 110);
  sheet.setColumnWidth(5, 120);
  sheet.setColumnWidth(6, 120);
  sheet.setColumnWidth(7, 260);
  sheet.setColumnWidth(8, 180);

  if (lastRow >= 4) {
    const dataRange = sheet.getRange(4, 1, lastRow - 3, lastCol);

    dataRange
      .setFontSize(10)
      .setVerticalAlignment("middle")
      .setWrap(false);

    sheet.getRange(4, 1, lastRow - 3, 1)
      .setNumberFormat("mmm d, yyyy h:mm AM/PM");

    sheet.getRange(4, 5, lastRow - 3, 2)
      .setNumberFormat("₹#,##0.00")
      .setHorizontalAlignment("right");

    sheet.getRange(4, 4, lastRow - 3, 1)
      .setHorizontalAlignment("center");

    sheet.getRange(4, 8, lastRow - 3, 1)
      .setHorizontalAlignment("center");

    for (let r = 4; r <= lastRow; r++) {
      const bg = r % 2 === 0 ? "#ffffff" : "#f7f5fb";
      sheet.getRange(r, 1, 1, lastCol).setBackground(bg);
    }
  }
}