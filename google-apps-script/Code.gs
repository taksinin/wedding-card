/**
 * ============================================================================
 * WEDDING CARD BACKEND — Google Apps Script (Google Sheets + Google Drive)
 * ============================================================================
 * วิธีติดตั้ง (ใช้เวลา ~3 นาที ฟรี 100%):
 * 1. สร้าง Google Sheet ใหม่ (เช่น ตั้งชื่อ "ข้อมูลงานแต่งงาน")
 * 2. ไปที่เมนู ส่วนขยาย (Extensions) > Apps Script (ต้องเปิดจากใน Google Sheet นะครับ)
 * 3. ลบโค้ดเดิมทั้งหมด แล้ววางโค้ดไฟล์นี้ลงไป -> กดปุ่ม บันทึก (Ctrl+S)
 * 4. กดปุ่ม "เรียกใช้" (Run) ที่ฟังก์ชัน setupWeddingSheets (ระบบจะขออนุญาตสิทธิ์และสร้าง 4 แท็บให้ทันที!)
 * 5. กดปุ่ม "ทำให้ใช้งานได้" (Deploy) > "การทำให้ใช้งานได้รายการใหม่" (New deployment)
 *    - ประเภท: เว็บแอป (Web app)
 *    - ดำเนินการในฐานะ (Execute as): ฉัน (Me)
 *    - ผู้ที่มีสิทธิ์เข้าถึง (Who has access): ทุกคน (Anyone)
 * 6. คัดลอก "URL ของเว็บแอป" (ลงท้ายด้วย /exec) ไปใส่ใน Vercel (VITE_GOOGLE_SCRIPT_URL)
 * ============================================================================
 */

// รหัสผ่านสำหรับเข้าหน้า Admin ของคู่บ่าวสาว (/#admin) — เปลี่ยนได้ตามต้องการ
var ADMIN_PIN = '2026';

// ถ้าสร้าง Apps Script จากใน Google Sheet ให้ปล่อยว่างไว้ได้เลยครับ
// แต่ถ้าสร้าง Apps Script แบบแยกออกมา สามารถเอา ID ของ Google Sheet จาก URL มาใส่ตรงนี้ได้
var SPREADSHEET_ID = '';

// ชื่อโฟลเดอร์ที่จะสร้างอัตโนมัติใน Google Drive ของคุณ
var MOMENTS_FOLDER_NAME = 'Wedding_Share_Moments';
var SLIPS_FOLDER_NAME = 'Wedding_Transfer_Slips';

/**
 * ฟังก์ชันเริ่มต้น (กดปุ่ม "เรียกใช้ / Run" ที่ฟังก์ชันนี้เพื่อสร้างตาราง 4 แท็บ + โฟลเดอร์ใน Drive ทันที)
 */
function setupWeddingSheets() {
  var ss = getSpreadsheet();
  getOrCreateSheet(ss, 'RSVP', ['ID', 'Timestamp', 'ชื่อ', 'ฝ่าย', 'สะดวกหรือไม่', 'จำนวนผู้เข้าร่วม']);
  getOrCreateSheet(ss, 'Wishes', ['ID', 'Timestamp', 'ชื่อผู้อวยพร', 'คำอวยพร']);
  getOrCreateSheet(ss, 'Slips', ['ID', 'Timestamp', 'ชื่อผู้โอน', 'ImageURL', 'DriveLink']);
  getOrCreateSheet(ss, 'Moments', ['ID', 'Timestamp', 'ผู้โพสต์', 'ความประทับใจ', 'ImageURL', 'DriveLink', 'Likes']);

  getOrCreateFolder(MOMENTS_FOLDER_NAME, true);
  getOrCreateFolder(SLIPS_FOLDER_NAME, false);

  Logger.log('✅ สร้างตารางทั้ง 4 แท็บ (RSVP, Wishes, Slips, Moments) และโฟลเดอร์ Google Drive เรียบร้อยแล้ว!');
  Logger.log('📄 ลิงก์ Google Sheet: ' + ss.getUrl());
}

function getSpreadsheet() {
  var ss = SPREADSHEET_ID
    ? SpreadsheetApp.openById(SPREADSHEET_ID)
    : SpreadsheetApp.getActiveSpreadsheet();

  if (!ss) {
    throw new Error(
      'ไม่พบ Google Sheet! กรุณาเปิด Apps Script จากเมนู "ส่วนขยาย > Apps Script" ภายในไฟล์ Google Sheet หรือใส่ SPREADSHEET_ID ที่ด้านบนของโค้ดครับ'
    );
  }
  return ss;
}

function getOrCreateSheet(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#FBECEE');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function getOrCreateFolder(folderName, isPublic) {
  var folders = DriveApp.getFoldersByName(folderName);
  var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(folderName);
  if (isPublic) {
    folder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  }
  return folder;
}

function saveBase64ImageToDrive(dataUrl, prefix, folderName, makePublic) {
  if (!dataUrl || dataUrl.indexOf('data:image') !== 0) {
    return { fileId: '', imageUrl: dataUrl || '', driveUrl: '' };
  }

  var parts = dataUrl.split(',');
  var mimeMatch = parts[0].match(/data:(image\/[a-zA-Z0-9.+-]+);base64/);
  var mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  var ext = mimeType.indexOf('png') !== -1 ? 'png' : 'jpg';
  var decoded = Utilities.base64Decode(parts[1]);
  var fileName = prefix + '_' + new Date().getTime() + '.' + ext;
  var blob = Utilities.newBlob(decoded, mimeType, fileName);

  var folder = getOrCreateFolder(folderName, makePublic);
  var file = folder.createFile(blob);

  // Set Anyone with link can view so <img> tags can render it seamlessly
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  var fileId = file.getId();
  return {
    fileId: fileId,
    imageUrl: 'https://lh3.googleusercontent.com/d/' + fileId + '=w1200',
    driveUrl: file.getUrl(),
  };
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function readRows(sheet) {
  var lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];
  return sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getValues();
}

/**
 * GET requests:
 * - ?action=getPublicData          -> คืนค่า Wishes, Share Moments และยอดรวม RSVP
 * - ?action=getAdminData&pin=XXXX  -> คืนค่าทั้งหมดรวมรายชื่อ RSVP และรูปสลิปสำหรับคู่บ่าวสาว
 */
function doGet(e) {
  try {
    var action = (e && e.parameter && e.parameter.action) || 'getPublicData';
    var ss = getSpreadsheet();

    var rsvpSheet = getOrCreateSheet(ss, 'RSVP', [
      'ID',
      'Timestamp',
      'ชื่อ',
      'ฝ่าย',
      'สะดวกหรือไม่',
      'จำนวนผู้เข้าร่วม',
    ]);
    var wishesSheet = getOrCreateSheet(ss, 'Wishes', ['ID', 'Timestamp', 'ชื่อผู้อวยพร', 'คำอวยพร']);
    var slipsSheet = getOrCreateSheet(ss, 'Slips', [
      'ID',
      'Timestamp',
      'ชื่อผู้โอน',
      'ImageURL',
      'DriveLink',
    ]);
    var momentsSheet = getOrCreateSheet(ss, 'Moments', [
      'ID',
      'Timestamp',
      'ผู้โพสต์',
      'ความประทับใจ',
      'ImageURL',
      'DriveLink',
      'Likes',
    ]);

    var wishes = readRows(wishesSheet)
      .map(function (r) {
        return {
          id: String(r[0]),
          createdAt: String(r[1]),
          name: String(r[2]),
          message: String(r[3]),
        };
      })
      .reverse();

    var moments = readRows(momentsSheet)
      .map(function (r) {
        return {
          id: String(r[0]),
          createdAt: String(r[1]),
          author: String(r[2]),
          caption: String(r[3]),
          image: String(r[4]),
          driveUrl: String(r[5]),
          likes: Number(r[6]) || 0,
        };
      })
      .reverse();

    var rsvpRows = readRows(rsvpSheet);

    if (action === 'getAdminData') {
      var pin = (e && e.parameter && e.parameter.pin) || '';
      if (String(pin) !== String(ADMIN_PIN)) {
        return jsonResponse({ ok: false, error: 'รหัสผ่านไม่ถูกต้อง (Invalid PIN)' });
      }

      var rsvps = rsvpRows
        .map(function (r) {
          return {
            id: String(r[0]),
            createdAt: String(r[1]),
            name: String(r[2]),
            side: String(r[3]) === 'ฝ่ายเจ้าสาว' || String(r[3]) === 'bride' ? 'bride' : 'groom',
            attending: String(r[4]) === 'สะดวก' || String(r[4]) === 'yes' ? 'yes' : 'no',
            guests: Number(r[5]) || 0,
          };
        })
        .reverse();

      var slips = readRows(slipsSheet)
        .map(function (r) {
          return {
            id: String(r[0]),
            createdAt: String(r[1]),
            senderName: String(r[2]),
            slipData: String(r[3]),
            driveUrl: String(r[4]),
          };
        })
        .reverse();

      return jsonResponse({
        ok: true,
        sheetUrl: ss.getUrl(),
        rsvps: rsvps,
        wishes: wishes,
        slips: slips,
        moments: moments,
      });
    }

    return jsonResponse({
      ok: true,
      rsvpCount: rsvpRows.length,
      wishes: wishes,
      moments: moments,
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

/**
 * POST requests:
 * - action: 'addRsvp' | 'addWish' | 'addSlip' | 'addMoment' | 'likeMoment'
 */
function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var body = JSON.parse(raw);
    var action = body.action;
    var payload = body.payload || {};
    var ss = getSpreadsheet();
    var nowISO = payload.createdAt || new Date().toISOString();

    if (action === 'addRsvp') {
      var rsvpSheet = getOrCreateSheet(ss, 'RSVP', [
        'ID',
        'Timestamp',
        'ชื่อ',
        'ฝ่าย',
        'สะดวกหรือไม่',
        'จำนวนผู้เข้าร่วม',
      ]);
      var id = payload.id || 'rsvp-' + new Date().getTime();
      rsvpSheet.appendRow([
        id,
        nowISO,
        payload.name || '',
        payload.side === 'bride' ? 'ฝ่ายเจ้าสาว' : 'ฝ่ายเจ้าบ่าว',
        payload.attending === 'yes' ? 'สะดวก' : 'ไม่สะดวก',
        Number(payload.guests) || 0,
      ]);
      return jsonResponse({ ok: true, id: id });
    }

    if (action === 'addWish') {
      var wishesSheet = getOrCreateSheet(ss, 'Wishes', [
        'ID',
        'Timestamp',
        'ชื่อผู้อวยพร',
        'คำอวยพร',
      ]);
      var wishId = payload.id || 'wish-' + new Date().getTime();
      wishesSheet.appendRow([wishId, nowISO, payload.name || '', payload.message || '']);
      return jsonResponse({ ok: true, id: wishId });
    }

    if (action === 'addSlip') {
      var slipsSheet = getOrCreateSheet(ss, 'Slips', [
        'ID',
        'Timestamp',
        'ชื่อผู้โอน',
        'ImageURL',
        'DriveLink',
      ]);
      var slipId = payload.id || 'slip-' + new Date().getTime();
      var savedSlip = saveBase64ImageToDrive(
        payload.slipData,
        'slip',
        SLIPS_FOLDER_NAME,
        false
      );
      slipsSheet.appendRow([
        slipId,
        nowISO,
        payload.senderName || 'แขกผู้มีเกียรติ',
        savedSlip.imageUrl,
        savedSlip.driveUrl,
      ]);
      return jsonResponse({
        ok: true,
        id: slipId,
        imageUrl: savedSlip.imageUrl,
        driveUrl: savedSlip.driveUrl,
      });
    }

    if (action === 'addMoment') {
      var momentsSheet = getOrCreateSheet(ss, 'Moments', [
        'ID',
        'Timestamp',
        'ผู้โพสต์',
        'ความประทับใจ',
        'ImageURL',
        'DriveLink',
        'Likes',
      ]);
      var momentId = payload.id || 'moment-' + new Date().getTime();
      var savedImg = saveBase64ImageToDrive(
        payload.image,
        'moment',
        MOMENTS_FOLDER_NAME,
        true
      );
      momentsSheet.appendRow([
        momentId,
        nowISO,
        payload.author || '',
        payload.caption || '',
        savedImg.imageUrl,
        savedImg.driveUrl,
        Number(payload.likes) || 1,
      ]);
      return jsonResponse({
        ok: true,
        id: momentId,
        imageUrl: savedImg.imageUrl,
        driveUrl: savedImg.driveUrl,
      });
    }

    if (action === 'likeMoment') {
      var mSheet = getOrCreateSheet(ss, 'Moments', [
        'ID',
        'Timestamp',
        'ผู้โพสต์',
        'ความประทับใจ',
        'ImageURL',
        'DriveLink',
        'Likes',
      ]);
      var targetId = String(payload.id || '');
      var delta = Number(payload.delta) || 1;
      var lastRow = mSheet.getLastRow();
      if (lastRow > 1 && targetId) {
        var ids = mSheet.getRange(2, 1, lastRow - 1, 1).getValues();
        for (var i = 0; i < ids.length; i++) {
          if (String(ids[i][0]) === targetId) {
            var likesCell = mSheet.getRange(i + 2, 7);
            var current = Number(likesCell.getValue()) || 0;
            var nextVal = Math.max(0, current + delta);
            likesCell.setValue(nextVal);
            return jsonResponse({ ok: true, id: targetId, likes: nextVal });
          }
        }
      }
      return jsonResponse({ ok: false, error: 'Moment not found' });
    }

    return jsonResponse({ ok: false, error: 'Unknown action: ' + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}
