# คู่มือเชื่อมต่อ Google Sheets + Google Drive และ Deploy ขึ้น Vercel

ทำตาม 4 ขั้นตอนนี้แล้ว **แขกทุกคนจะเห็นคำอวยพรและรูป Share Moment ร่วมกันแบบเรียลไทม์** ส่วน **รายชื่อตอบรับคำเชิญ (RSVP) และรูปสลิปโอนเงิน** จะบันทึกลง Google Sheet & Google Drive ของคู่บ่าวสาวโดยตรงและเปิดดูในหน้า Admin หลังบ้านได้ทันที (ฟรี 100% ไม่ต้องเช่าเซิร์ฟเวอร์)

---

## ขั้นตอนที่ 1: สร้าง Google Sheet และวาง Apps Script (~3 นาที)

1. เข้าไปที่ [Google Sheets](https://sheets.google.com) แล้วกดสร้างไฟล์ใหม่ ตั้งชื่อเช่น **`Wedding Card Data`**
2. กดเมนูด้านบน **ส่วนขยาย (Extensions) → Apps Script**
3. ลบโค้ดเดิมทั้งหมดในหน้าต่าง Editor ออก แล้วคัดลอกโค้ดทั้งหมดจากไฟล์ **`google-apps-script/Code.gs`** มาวางแทน
4. แก้ไขรหัสผ่านหน้า Admin บรรทัดที่ 21 ตามต้องการ:
   ```js
   var ADMIN_PIN = '2026'; // เปลี่ยนเป็นรหัสของคู่บ่าวสาว
   ```
5. กดปุ่ม **ทำให้ใช้งานได้ (Deploy)** มุมขวาบน → **การทำให้ใช้งานได้รายการใหม่ (New deployment)**
   - กดรูปเฟืองเลือกประเภท: **เว็บแอป (Web app)**
   - **ดำเนินการในฐานะ (Execute as):** `ฉัน (Me)`
   - **ผู้ที่มีสิทธิ์เข้าถึง (Who has access):** `ทุกคน (Anyone)`
6. กด **ทำให้ใช้งานได้ (Deploy)** → กดอนุญาตสิทธิ์เข้าถึง Google Sheets และ Google Drive *(หากขึ้นหน้าแจ้งเตือน Google hasn't verified this app ให้กด ขั้นสูง / Advanced → Go to ... (unsafe) → อนุญาต)*
7. คัดลอก **URL ของเว็บแอป** (จะขึ้นต้นด้วย `https://script.google.com/macros/s/...` และลงท้ายด้วย `/exec`) เก็บไว้

> ระบบจะสร้าง 4 ชีต (`RSVP`, `Wishes`, `Slips`, `Moments`) และ 2 โฟลเดอร์ใน Google Drive (`Wedding_Share_Moments`, `Wedding_Transfer_Slips`) ให้อัตโนมัติทันทีที่มีการใช้งานครั้งแรกครับ

---

## ขั้นตอนที่ 2: ใส่รูปภาพจริงและข้อมูลบ่าวสาวก่อนขึ้นเว็บจริง

1. นำรูป Pre-wedding จริงและรูป QR ธนาคารของบ่าวสาวมาวางในโฟลเดอร์ **`public/images/`** (เช่น `hero.jpg`, `story-1.jpg`, `story-2.jpg`, `gallery-1.jpg`, `qr-bank.jpg`)
2. แก้ไขข้อมูลชื่อบ่าวสาว วันงาน กำหนดการ พิกัดแผนที่ บัญชีธนาคาร และชื่อไฟล์รูป QR ใน **`src/config/weddingConfig.js`**
3. เมื่อพร้อมส่งให้แขกใช้งานจริง แนะนำปรับบรรทัดนี้ใน `src/config/weddingConfig.js` เพื่อซ่อนปุ่ม "จัดการรูปภาพ" จากแขกทั่วไป:
   ```js
   backend: {
     googleScriptUrl: import.meta.env.VITE_GOOGLE_SCRIPT_URL || '',
     localAdminPin: import.meta.env.VITE_ADMIN_PIN || '2026',
     showPublicStudio: false, // ซ่อนปุ่มแก้ไขรูปจากหน้าแขกทั่วไป
   }
   ```

---

## ขั้นตอนที่ 3: เชื่อมต่อและ Deploy ขึ้น Vercel

### ทดสอบในเครื่องก่อนขึ้นจริง (ไม่บังคับ)
สร้างไฟล์ `.env` ไว้ที่โฟลเดอร์หลัก (คัดลอกจาก `.env.example`) แล้ววาง URL จากขั้นตอนที่ 1:
```env
VITE_GOOGLE_SCRIPT_URL=https://script.google.com/macros/s/xxxxx/exec
VITE_ADMIN_PIN=2026
```
*(หรือกดปุ่ม `จัดการรูปภาพ` → แท็บ `ข้อมูล & แผนที่` → วาง URL ทดสอบได้ทันที)*

### นำขึ้น Vercel
1. Push โค้ดโปรเจกต์ขึ้น **GitHub**
2. เข้า [vercel.com](https://vercel.com) → กด **Add New Project** → เลือก Repository ของคุณ
3. ตรวจสอบค่า Build Settings (Vercel จะจับให้อัตโนมัติ):
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. เปิดหัวข้อ **Environment Variables** แล้วเพิ่มค่า:
   - Key: `VITE_GOOGLE_SCRIPT_URL` → Value: `https://script.google.com/macros/s/xxxxx/exec`
   - *(ถ้ามี Google Maps API Key)* Key: `VITE_GOOGLE_MAPS_API_KEY` → Value: `AIzaSy...`
5. กด **Deploy** รอ ~1 นาที จะได้ลิงก์เว็บการ์ดงานแต่งงานพร้อมส่งให้แขกทาง LINE ได้เลย!

---

## ขั้นตอนที่ 4: วิธีดูข้อมูลของคู่บ่าวสาว (Admin)

- **ดูผ่านหน้าเว็บสวยๆ:** เข้าลิงก์ **`https://เว็บของคุณ.vercel.app/#admin`** (หรือกดไอคอนแม่กุญแจมุมขวาบน) แล้วกรอกรหัส PIN ที่ตั้งไว้ใน `Code.gs` จะเห็น:
  - ยอดรวมจำนวนแขกที่มาร่วมงาน แยกฝ่ายเจ้าสาว / ฝ่ายเจ้าบ่าว และตารางรายชื่อทั้งหมด
  - รูปสลิปโอนเงินทั้งหมด (แขกคนอื่นมองไม่เห็น เห็นเฉพาะคู่บ่าวสาว!) พร้อมปุ่มเปิดดูใน Google Drive
  - ปุ่มกดเปิด **Google Sheet** โดยตรงเพื่อ Export Excel หรือจัดโต๊ะจีนได้ทันที
