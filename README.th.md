<div align="center">

**🌐 ภาษา / Language / Ngôn ngữ:**
[🇻🇳 Tiếng Việt](./README.md) · [🇬🇧 English](./README.en.md) · **🇹🇭 ภาษาไทย**

</div>

# ระบบบริหารจัดการรายรับ-รายจ่ายส่วนบุคคล

**ชื่อระบบ:** Devo – Personal Expense Management System

## 1. ภาพรวมโปรเจกต์

ในชีวิตประจำวันยุคปัจจุบัน การจัดการการเงินส่วนบุคคลมีความสำคัญอย่างยิ่ง แต่หลายคนยังคงพบปัญหาในการบันทึกรายรับ ควบคุมรายจ่าย และวางแผนงบประมาณอย่างเป็นระบบ

โปรเจกต์ **“ระบบบริหารจัดการรายรับ-รายจ่ายส่วนบุคคล (Devo)”** จึงถูกพัฒนาขึ้นเป็นเว็บแอปพลิเคชันที่ทันสมัย ใช้งานง่าย และปลอดภัย เพื่อช่วยให้ผู้ใช้บริหารการเงินได้อย่างมีประสิทธิภาพ

ระบบ Devo รองรับการบันทึกรายรับ-รายจ่าย, จัดการหมวดหมู่และวิธีการชำระเงิน, ตั้งงบประมาณรายเดือน, สร้างรายการประจำอัตโนมัติ, ติดตาม **เป้าหมายการออม (Savings Goals)**, สะสม **ความสำเร็จและสถิติต่อเนื่อง (Achievements & Streaks)**, วิเคราะห์การเงินอัจฉริยะ (Smart Analysis), จำลองสถานการณ์การเงิน (What-If Simulator), ส่งออกรายงาน CSV/PDF, **แปลง 22 สกุลเงินด้วยอัตราแลกเปลี่ยนแบบเรียลไทม์**, **คู่มือสอนใช้งานแบบโต้ตอบ 6 บทเรียน (Spotlight Guided Tours)**, **กระดิ่งแจ้งเตือนแบบเรียลไทม์จาก Supabase**, เปลี่ยนชุดสีธีมได้ 5 สไตล์ และจัดการโปรไฟล์พร้อมรูปประจำตัว

## 2. วัตถุประสงค์ของโปรเจกต์

- พัฒนาระบบจัดการรายรับ-รายจ่ายส่วนบุคคลบนเว็บแพลตฟอร์มสมัยใหม่
- ช่วยผู้ใช้ติดตาม จัดหมวดหมู่ และควบคุมธุรกรรม งบประมาณ รายการประจำ และเป้าหมายการออม
- แสดงข้อมูลการเงินในรูปแบบกราฟที่เข้าใจง่าย พร้อมระบบวิเคราะห์อัจฉริยะและจำลองสถานการณ์
- รองรับ 3 ภาษาเต็มรูปแบบ (เวียดนาม, อังกฤษ, ไทย) และแปลงค่า **22 สกุลเงินสากลและอาเซียน** ด้วยอัตราแลกเปลี่ยนเรียลไทม์
- มั่นใจในความปลอดภัยของข้อมูลด้วย Supabase Row Level Security (RLS), JWT และ Express Rate Limiting

## 3. ฟีเจอร์หลักของระบบ

### 3.1. จัดการบัญชีและโปรไฟล์ส่วนตัว
- สมัครสมาชิก เข้าสู่ระบบ (อีเมล/ชื่อผู้ใช้ หรือ Google OAuth) และออกจากระบบ
- กู้คืนรหัสผ่านผ่านอีเมลและเปลี่ยนรหัสผ่านได้ในหน้าตั้งค่า
- แก้ไขข้อมูลส่วนตัวและ **อัปโหลด / เปลี่ยน / ลบรูปโปรไฟล์** (รองรับ JPG, PNG, WebP ≤ 2 MB เก็บบน Supabase Storage)

### 3.2. จัดการธุรกรรม (Transactions) & ส่งออกรายงาน
- เพิ่ม แก้ไข ลบ และค้นหา/กรองรายการรายรับ-รายจ่ายตามช่วงวันที่ หมวดหมู่ ประเภท และวิธีชำระเงิน พร้อม **ปุ่มกรองวันที่แบบด่วน** (วันนี้, 7 วัน, เดือนนี้, เดือนที่แล้ว)
- บันทึกรายการตาม **สกุลเงินจริง** (รองรับ **22 สกุลเงิน** เช่น `VND`, `USD`, `THB`, `LAK`, `EUR`, `JPY`, `KRW`, `CNY`, `GBP`, `SGD`, ...) แสดงทั้งยอดสกุลเงินเดิมพร้อมยอดแปลงอัตโนมัติ และการ์ดสรุปยอดแยกตามแต่ละสกุลเงิน
- **ส่งออกไฟล์ CSV (UTF-8 BOM)** เปิดใน Excel ภาษาไทย/เวียดนามไม่เพี้ยน และ **หน้าต่างรายงานสรุปรายเดือนแบบ PDF** (Monthly Report Modal) สั่งพิมพ์ได้ทันที

### 3.3. จัดการหมวดหมู่ & วิธีการชำระเงิน
- สร้าง แก้ไข เปิด/ปิดการใช้งาน และลบหมวดหมู่ (เลือกสี ไอคอน และมีหน้าต่างยืนยันก่อนลบ)
- จัดการวิธีการชำระเงิน (เงินสด, โอนเงิน, บัตรเครดิต, บัตรเดบิต, กระเป๋าเงินอิเล็กทรอนิกส์) ครบทั้งเพิ่ม แก้ไข เปิด/ปิด และ **ลบพร้อมยืนยัน**

### 3.4. แดชบอร์ด (Dashboard)
- สรุปรายรับรวม รายจ่ายรวม ยอดคงเหลือสุทธิ และอัตราการออมตามช่วงเวลาที่เลือก
- กราฟแท่งเปรียบเทียบรายรับ-รายจ่าย (รายเดือน/รายสัปดาห์), กราฟวงกลมสัดส่วนรายจ่ายตามหมวดหมู่, สรุปแยกตามสกุลเงิน และตารางธุรกรรมล่าสุด

### 3.5. งบประมาณ (Budget) & รายการประจำ (Recurring)
- ตั้งงบประมาณรวมรายเดือนและวงเงินแยกตามหมวดหมู่ พร้อมแจ้งเตือนเมื่อใกล้หรือเกินงบ
- สร้างรายการประจำ (รายวัน, รายสัปดาห์, รายเดือน, รายปี) พร้อมกลไกสร้างรายการอัตโนมัติเมื่อถึงกำหนด

### 3.6. วิเคราะห์อัจฉริยะ (Smart Analysis) & จำลองสถานการณ์ (What-If Simulator)
- วิเคราะห์แนวโน้มรายรับ-รายจ่ายรายเดือน คะแนนสุขภาพทางการเงิน และคำแนะนำปรับปรุง
- จำลองผลกระทบทางการเงินเมื่อปรับลดรายจ่ายตามหมวดหมู่หรือปรับงบประมาณ/เป้าหมายการออม

### 3.7. เป้าหมายการออม (Savings Goals) & ความสำเร็จ (Achievements)
- **เป้าหมายการออม (`Savings Goals`):** สร้าง แก้ไข เติมเงินออม ติดตามเปอร์เซ็นต์ความคืบหน้า วันครบกำหนด และแยกสกุลเงินได้อิสระ (ป้องกันข้อมูลด้วย RLS บนตาราง `savings_goals`)
- **ความสำเร็จ & สถิติต่อเนื่อง (`Achievements & Streaks`):** ระบบแต้ม XP, เลเวล, เหรียญตรา และสถิติการบันทึกต่อเนื่องเพื่อสร้างวินัยทางการเงิน

### 3.8. 3 ภาษา, 5 ชุดสีธีม, 22 สกุลเงิน, คู่มือสอนใช้แบบโต้ตอบ & การแจ้งเตือนเรียลไทม์
- รองรับครบ 3 ภาษา 100%: **เวียดนาม (`vi`)**, **อังกฤษ (`en`)**, **ไทย (`th`)**
- สลับ **โหมดสว่าง/โหมดมืด (Light/Dark Mode)** คู่กับ **5 ชุดสีธีม** (Royal Violet, Ocean Blue, Emerald Green, Navy & Gold, Swiss Minimal) ปรับขนาดอัตโนมัติรองรับทุกหน้าจอ (มือถือจอเล็ก, แท็บเล็ต/iPad, Desktop และจอ UltraWide)
- **รองรับ 22 สกุลเงินสากลและอาเซียน:** เลือกเปิดใช้งานด่วน 3 สกุลเงินหลัก (**VND**, **USD**, **THB**) และเพิ่มอีก 19 สกุลเงินผ่านปุ่ม **เพิ่มเติม** พร้อมช่องค้นหา แสดงยอดสกุลเงินเดิมคู่ยอดแปลงด้วย **อัตราแลกเปลี่ยนเรียลไทม์** จาก ExchangeRate-API (`open.er-api.com`, สำรอง jsDelivr) พร้อมแคช 1 ชั่วโมงและปุ่มอัปเดตเรท
- **คู่มือสอนใช้งานแบบโต้ตอบ (Spotlight Guided Tours):** บทสอนทีละขั้นตอนสไตล์เกม 6 หัวข้อในศูนย์ช่วยเหลือ (`HelpCenter`) พร้อมพื้นหลังเบลอ กรอบไฟส่องเป้าหมาย และเปิดฟอร์มจริงอัตโนมัติ (ธุรกรรม, งบประมาณ, รายการประจำ, วิเคราะห์อัจฉริยะ, เป้าหมายการออม และหมวดหมู่)
- **การแจ้งเตือนเรียลไทม์ (Live Notifications):** กระดิ่งแจ้งเตือนบนแถบหัวเว็บดึงข้อมูลจริงจาก Supabase (แจ้งเตือนงบ ≥ 80%/100%, เป้าหมายการออม, ข้อความตอบกลับจากแอดมิน, รายการประจำ) คลิกนำทางไปยังหน้านั้นได้ทันที พร้อมปุ่มลบทีละรายการและล้างทั้งหมด

## 4. เทคโนโลยีที่ใช้

### 4.1. Frontend (`client/`)
| เทคโนโลยี | หน้าที่การใช้งาน |
|---|---|
| React 19 + Vite 8 | สร้างเว็บ SPA ความเร็วสูง แยก bundle ตามหน้า (code-splitting) |
| `@supabase/supabase-js` | ยืนยันตัวตน (Auth + Google OAuth), คิวรี PostgreSQL (RLS) และเก็บรูปโปรไฟล์ (Storage) |
| Chart.js (`react-chartjs-2`) & Recharts | แสดงกราฟและแผนภูมิข้อมูลการเงิน |
| Lucide React | ชุดไอคอนดีไซน์สม่ำเสมอ |
| ExchangeRate-API (`open.er-api.com`) | ดึงอัตราแลกเปลี่ยน 22 สกุลเงินแบบเรียลไทม์ |

### 4.2. Backend REST & Worker (`server/` – ส่วนเสริมทำงานแยกอิสระ)
| เทคโนโลยี | หน้าที่การใช้งาน |
|---|---|
| Node.js + Express 5 | RESTful API แบบแบ่งชั้น MVC (`routes → controllers → services → repositories → validators`) |
| PostgreSQL (`pg`) | ฐานข้อมูลเชิงสัมพันธ์ |
| JWT (`jsonwebtoken`) + `bcrypt` | ยืนยันตัวตน Access/Refresh Token และเข้ารหัสรหัสผ่าน |
| `helmet`, `cors`, `express-rate-limit` | ความปลอดภัย HTTP headers, CORS และป้องกัน brute-force |
| `node-cron` + `nodemailer` | รันงานรายการประจำ, Gamification Worker และส่งอีเมล |

## 5. โครงสร้างโฟลเดอร์โปรเจกต์ (ตามโมเดล MVC)

จัดโครงสร้างตามสถาปัตยกรรม **MVC / Layered Architecture**:
- **Model & Data Layer:** `supabase_schema.sql`, `client/src/services/`, `server/src/repositories/`, `server/src/services/`
- **View Layer:** `client/src/pages/`, `client/src/components/`, `client/src/styles/`, `client/src/locales/`
- **Controller & Routing Layer:** `client/src/App.jsx`, `client/src/contexts/`, `server/src/routes/`, `server/src/controllers/`, `server/src/validators/`

```text
Xay-dung-he-thong-quan-ly-chi-tieu-ca-nhan/
├── .github/workflows/           # CI อัตโนมัติ (ci.yml: client lint/build & server unit tests; graceful shutdown)
├── client/                      # เว็บแอป React + Vite (View & Client Logic)
│   ├── public/
│   ├── src/
│   │   ├── components/          # common/ (GuidedTour, CurrencyBreakdown), dashboard/, layout/, transactions/ (MonthlyReportModal)
│   │   ├── contexts/            # LanguageContext, ThemeContext, CurrencyContext
│   │   ├── data/                # tourConfigs.js (บทสอนใช้งานแบบโต้ตอบ 6 หัวข้อ)
│   │   ├── hooks/               # useLanguage, useCurrency
│   │   ├── locales/             # en/, vi/, th/, languages.js
│   │   ├── pages/               # Dashboard, Transactions, Categories, PaymentMethods, Budget,
│   │   │                        # Recurring, SavingsGoals, Achievements, SmartAnalysis, WhatIfSimulator,
│   │   │                        # HelpCenter, MyProfile, Settings
│   │   ├── services/            # supabase.js, auth.js, api.js, exchangeRates.js
│   │   ├── styles/              # ไฟล์ CSS แยกตามโมดูล
│   │   └── utils/               # exportCsv.js
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── server/                      # Backend Express + PostgreSQL (MVC REST API & Worker)
│   ├── database/migrations/     # 001_initial_schema.sql
│   ├── src/                     # config/, controllers/, jobs/, middlewares/, repositories/,
│   │                            # routes/, services/, utils/, validators/, workers/
│   ├── tests/                   # Unit & integration tests (node --test)
│   └── package.json
├── supabase_schema.sql          # ไฟล์ SQL เดียวสำหรับสร้างฐานข้อมูล Supabase ทั้งหมด (รวม savings_goals, RLS, RPC, avatar storage, multi-currency)
├── .env.example
└── README.md / README.en.md / README.th.md
```

## 6. การแบ่งงานสมาชิก & ขั้นตอน GitHub Workflow

ทีมพัฒนาใช้กระบวนการ **GitHub Flow**: สมาชิกแต่ละคนพัฒนาบน **Branch ของตัวเอง**, ตั้งชื่อ Commit ตามมาตรฐาน **Conventional Commits** (`feat:`, `fix:`, `test:`, `ci:`), เปิด **Pull Request**, ผ่านการตรวจสอบจาก **GitHub Actions CI** แล้วจึง Merge เข้า `main`

| สมาชิก | บัญชี / Branch GitHub | โมดูลและโฟลเดอร์ที่รับผิดชอบ |
|---|---|---|
| **Lattanaphimphone Chindaphet** | `Chindaphet` (`main`) | โครงสร้างหลัก MVC, Backend Express & Gamification Worker (`server/src/`), Smart Analysis และโครงสร้างพื้นฐาน Frontend (`client/src/`) |
| **Phitsamay** | `Cosmx-0` (`Phitsamay`, PR #2–#7) | เชื่อมต่อ Supabase Auth/API/Storage (`client/src/services/`, `supabase_schema.sql`), โปรไฟล์และรูปประจำตัว, หลายสกุลเงินเรียลไทม์ (`CurrencyContext`, `exchangeRates.js`), 5 ชุดสีธีม (`ThemeContext`), 3 ภาษา (`vi`/`en`/`th`), Help Center, ปรับแต่ง UI/UX และความปลอดภัย |
| **Saengnga** | `luangchomsanga` (`SaNga`, PR #10, #15) | ออกแบบตาราง & RLS `savings_goals` (`supabase_schema.sql`), CRUD API (`client/src/services/api.js`), หน้า **เป้าหมายการออม** (`SavingsGoals.jsx`, `savings-goals.css`), ปุ่มลบพร้อมยืนยันในหน้าวิธีการชำระเงิน (`PaymentMethods.jsx`); **ขยายระบบรองรับ 22 สกุลเงิน** พร้อมช่องค้นหาและแสดงยอดเดิม+ยอดแปลง (`exchangeRates.js`, `CurrencyContext.jsx`, `Settings.jsx`), **คู่มือสอนใช้งาน Spotlight 6 บท** (`GuidedTour.jsx`, `tourConfigs.js`, `HelpCenter.jsx`), **ระบบแจ้งเตือนเรียลไทม์บน Header** (`Header.jsx`), แก้การลบข้อมูลที่เชื่อมโยง และปรับ Responsive อัตโนมัติทุกขนาดหน้าจอ (`index.css`, `transactions.css`) |
| **Aisavanh** | `Aisavanh` (`Aisavanh`, PR #11) | หน้า **ความสำเร็จ & สถิติต่อเนื่อง** (`Achievements.jsx`, `achievements.css`), เพิ่มชุด Unit Tests (`server/tests/extra-validators.test.js`) และตั้งค่า **GitHub Actions CI** (`.github/workflows/ci.yml`) |
| **Syvone** | `syvone` (`Syvone`, PR #9) | ส่งออก **CSV UTF-8** รองรับหลายสกุลเงิน (`client/src/utils/exportCsv.js`), **รายงาน PDF รายเดือน** (`components/transactions/MonthlyReportModal.jsx`) และปุ่มกรองวันที่แบบด่วน (`Transactions.jsx`) |

## 7. ความต้องการของระบบ

- **Node.js** เวอร์ชัน 20 ขึ้นไป และ **npm**
- โปรเจกต์ **[Supabase](https://supabase.com)** (Auth + PostgreSQL + Storage)
- **PostgreSQL** ในเครื่อง (จำเป็นเฉพาะกรณีต้องการรัน Backend Express ในโฟลเดอร์ `server/`)

## 8. วิธีติดตั้งและรันโปรเจกต์

### ขั้นตอนที่ 1: สร้างฐานข้อมูลบน Supabase
เปิด **Supabase Dashboard → SQL Editor** แล้วรัน **ไฟล์เดียวคือ `supabase_schema.sql`** (รวมทุกตาราง, `savings_goals`, RLS, trigger, RPC, bucket `avatars` และคอลัมน์หลายสกุลเงิน ปลอดภัยหากรันซ้ำ)

### ขั้นตอนที่ 2: ตั้งค่าและรัน Frontend (`client/`)
```powershell
cd client
Copy-Item .env.example .env
# กรอกค่า VITE_SUPABASE_URL และ VITE_SUPABASE_ANON_KEY ในไฟล์ client/.env
npm install
npm run dev
```
เปิดใช้งานที่: `http://localhost:9165`

### ขั้นตอนที่ 3: ตรวจสอบโค้ด & Build
```powershell
cd client
npm run lint
npm run build
```

### ขั้นตอนที่ 4: รัน Backend Express & Tests (ทางเลือก)
```powershell
Copy-Item .env.example .env
# แก้ไขค่า PostgreSQL, JWT_SECRET และ SMTP ในไฟล์ .env
cd server
npm install
npm test
npm run dev
```
Backend จะทำงานที่ `http://localhost:6116` (ตรวจสอบสถานะที่ `/api/health`)

## 9. ความปลอดภัย

- **Supabase Row Level Security (RLS):** ผู้ใช้แต่ละคนเข้าถึงและแก้ไขได้เฉพาะข้อมูลและโฟลเดอร์รูปโปรไฟล์ (`<user_id>/`) ของตัวเองเท่านั้น
- **ไม่เก็บคีย์ลับในโค้ด:** ไฟล์ `.env` ถูกกันไว้ด้วย `.gitignore`
- **Backend Express:** เข้ารหัสรหัสผ่านด้วย `bcrypt` (cost 12), Access Token อายุสั้นคู่กับ Refresh Token แบบแฮช, `helmet`, `cors`, จำกัดขนาด request (`100kb`) และ `express-rate-limit` ป้องกัน brute-force

## 10. ภาษาที่รองรับ

| รหัสภาษา | ภาษา |
|---|---|
| `vi` | Tiếng Việt (เวียดนาม) |
| `en` | English (อังกฤษ) |
| `th` | ภาษาไทย (Thai) |

## 11. สถานะโปรเจกต์

พัฒนาเพื่อใช้เป็นโปรเจกต์กลุ่มทางวิชาการ มีฟีเจอร์หลักครบถ้วน พร้อมระบบทดสอบอัตโนมัติ (Unit Tests & GitHub Actions CI) และพร้อมใช้งานจริง
