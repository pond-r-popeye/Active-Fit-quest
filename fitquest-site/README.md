# Fit Quest: ชุดไฟล์อัปเดต (29 ธ.ค. 2026)

## ในโฟลเดอร์นี้
- `index.html` ไฟล์แอปเวอร์ชันล่าสุดทั้งหมด (ไฟล์เดียวใช้ได้เลย)
- `data/stretch-and-recovery.json` ข้อมูลท่า Stretching 22 ท่า กิจกรรมเสริม และชุด Active recovery 4 ชุด
- `media/stretch/*.svg` ภาพท่า Stretching 22 ภาพ
- `media/scan-guides/*.svg` กรอบรูปร่างสำหรับถ่ายภาพวัดสัดส่วน (หน้าตรง กางแขน ด้านข้าง)

## อัปโหลดขึ้น GitHub (ทำเองบนเครื่อง)
```
git add index.html data media
git commit -m "Add stretch library, Active recovery, body scan"
git push
```
หรือลากไฟล์เข้าหน้าเว็บ GitHub ของ repo (Add file > Upload files)

## ข้อควรรู้เมื่อใช้นอก claude.ai
- ใช้ได้: คลังท่า ชุด Active recovery ปุ่มคัดลอกท่า แบบย่อย หน่วย ซม./นิ้ว กล้องสดพร้อมกรอบ (ต้องเปิดผ่าน https)
- ใช้ไม่ได้: AI วิเคราะห์รูป และเก็บรูปไว้ดูย้อนหลัง เพราะต้องใช้ระบบของ claude.ai นอกนั้นแอปจะบันทึกเฉพาะตัวเลขที่กรอกเอง
- ภาพท่า Stretching ฝังอยู่ใน `index.html` อยู่แล้ว ไฟล์ใน `media/` เป็นสำเนาไว้ใช้แยก
