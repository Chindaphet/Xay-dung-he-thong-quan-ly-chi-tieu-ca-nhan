<div align="center">

**🌐 Ngôn ngữ / Language / ภาษา:**
**🇻🇳 Tiếng Việt** · [🇬🇧 English](./README.en.md) · [🇹🇭 ภาษาไทย](./README.th.md)

</div>

# XÂY DỰNG HỆ THỐNG QUẢN LÝ CHI TIÊU CÁ NHÂN

**Tên hệ thống:** Devo – Personal Expense Management System

## 1. Giới thiệu đề tài

Trong cuộc sống hiện đại, việc quản lý tài chính cá nhân đóng vai trò quan trọng đối với mỗi người. Tuy nhiên, nhiều người vẫn gặp khó khăn trong việc theo dõi thu nhập, kiểm soát chi tiêu và lập kế hoạch sử dụng tiền một cách hợp lý.

Xuất phát từ nhu cầu đó, đề tài **“Xây dựng hệ thống quản lý chi tiêu cá nhân”** được thực hiện nhằm xây dựng một ứng dụng web hỗ trợ người dùng quản lý các hoạt động tài chính cá nhân một cách thuận tiện, trực quan và an toàn.

Hệ thống Devo cho phép người dùng ghi chép các khoản thu nhập và chi tiêu, quản lý danh mục, phương thức thanh toán, thiết lập ngân sách, giao dịch định kỳ, **mục tiêu tiết kiệm (Savings Goals)**, **thành tích & chuỗi ngày (Achievements & Streaks)**, phân tích tài chính thông minh, mô phỏng kịch bản chi tiêu (What-If Simulator), xuất báo cáo CSV/PDF, **quy đổi 22 loại tiền tệ theo tỷ giá thời gian thực**, **6 hướng dẫn tương tác trực quan (Spotlight Guided Tours)**, **thông báo thời gian thực trên thanh tiêu đề**, tùy biến 5 bộ màu giao diện và quản lý hồ sơ cá nhân kèm ảnh đại diện.

## 2. Mục tiêu của đề tài

- Xây dựng hệ thống quản lý thu nhập và chi tiêu cá nhân trên nền tảng web hiện đại.
- Hỗ trợ người dùng theo dõi, phân loại và kiểm soát các khoản thu chi, ngân sách và giao dịch định kỳ.
- Trực quan hóa dữ liệu tài chính qua biểu đồ, phân tích thông minh và công cụ mô phỏng kịch bản.
- Hỗ trợ đa ngôn ngữ (Tiếng Việt, Tiếng Anh, Tiếng Thái) và quy đổi **22 loại tiền tệ quốc tế & ASEAN** theo tỷ giá thời gian thực.
- Đảm bảo bảo mật dữ liệu người dùng (Row Level Security trên Supabase, JWT + Rate Limiting trên backend Express).

## 3. Các chức năng chính

### 3.1. Quản lý tài khoản và hồ sơ cá nhân
- Đăng ký, đăng nhập (email/username hoặc Google OAuth) và đăng xuất.
- Khôi phục mật khẩu qua email và đổi mật khẩu trong cài đặt.
- Chỉnh sửa thông tin cá nhân và **tải lên / thay đổi / xóa ảnh đại diện** (JPG, PNG, WebP ≤ 2 MB lưu trên Supabase Storage).

### 3.2. Quản lý giao dịch (Transactions) & Xuất báo cáo
- Thêm, chỉnh sửa, xóa và tìm kiếm/lọc giao dịch thu nhập – chi tiêu theo thời gian, danh mục, loại giao dịch và phương thức thanh toán, kèm **bộ lọc nhanh theo khoảng thời gian** (hôm nay, 7 ngày, tháng này, tháng trước).
- Ghi nhận giao dịch theo **tiền tệ gốc** (hỗ trợ **22 loại tiền tệ** như `VND`, `USD`, `THB`, `LAK`, `EUR`, `JPY`, `KRW`, `CNY`, `GBP`, `SGD`, ...), hiển thị song song số tiền gốc kèm giá trị quy đổi và bảng tổng hợp tách biệt theo từng loại tiền.
- **Xuất dữ liệu CSV (UTF-8 BOM)** tương thích tốt với Excel cho tiếng Việt/Thái và **Báo cáo PDF theo tháng** (Monthly Report Modal) hỗ trợ in trực tiếp.

### 3.3. Quản lý danh mục & phương thức thanh toán
- Tạo, chỉnh sửa, bật/tắt và xóa danh mục thu chi (kèm màu sắc, biểu tượng và hộp thoại xác nhận).
- Quản lý đầy đủ các phương thức thanh toán (tiền mặt, chuyển khoản, thẻ tín dụng, thẻ ghi nợ, ví điện tử) bao gồm tạo, chỉnh sửa, bật/tắt và **xóa có xác nhận**.

### 3.4. Bảng điều khiển (Dashboard)
- Thống kê tổng thu nhập, tổng chi tiêu, số dư ròng và tỷ lệ tiết kiệm theo khoảng thời gian.
- Biểu đồ cột so sánh thu nhập – chi tiêu (theo tháng/tuần), biểu đồ tròn chi tiêu theo danh mục và bảng giao dịch gần đây.

### 3.5. Quản lý ngân sách (Budget) & Giao dịch định kỳ (Recurring)
- Thiết lập ngân sách tổng theo tháng và hạn mức cho từng danh mục, cảnh báo khi vượt ngân sách.
- Tạo và quản lý giao dịch định kỳ (hàng ngày, hàng tuần, hàng tháng, hàng năm) với cơ chế tự động sinh giao dịch đến hạn.

### 3.6. Phân tích thông minh (Smart Analysis) & Mô phỏng kịch bản (What-If Simulator)
- Phân tích xu hướng chi tiêu, điểm sức khỏe tài chính và gợi ý tối ưu.
- Mô phỏng tác động khi cắt giảm chi tiêu theo danh mục hoặc điều chỉnh ngân sách/mục tiêu tiết kiệm.

### 3.7. Mục tiêu tiết kiệm (Savings Goals) & Thành tích (Achievements)
- **Mục tiêu tiết kiệm (`Savings Goals`):** Tạo, chỉnh sửa, nạp thêm tiền tiết kiệm, theo dõi tiến độ trực quan theo phần trăm, hạn hoàn thành và tiền tệ riêng biệt (bảo vệ bằng RLS trên bảng `savings_goals`).
- **Thành tích & Chuỗi ngày (`Achievements & Streaks`):** Hệ thống điểm kinh nghiệm (XP), cấp độ, huy hiệu và chuỗi ngày ghi chép liên tục giúp duy trì thói quen quản lý tài chính.

### 3.8. Đa ngôn ngữ, 5 Bộ màu giao diện, 22 Tiền tệ, Hướng dẫn tương tác & Thông báo
- Hỗ trợ 3 ngôn ngữ đầy đủ 100%: **Tiếng Việt (`vi`)**, **Tiếng Anh (`en`)**, **Tiếng Thái (`th`)**.
- Chuyển đổi chế độ **Sáng/Tối (Light/Dark Mode)** kết hợp **5 bộ màu giao diện** (Royal Violet, Ocean Blue, Emerald Green, Navy & Gold, Swiss Minimal), tương thích mượt mà trên mọi kích thước màn hình (Mobile nhỏ, Tablet/iPad, Desktop, UltraWide).
- **Đa tiền tệ mở rộng (22 loại tiền tệ):** Cho phép chọn nhanh 3 tiền tệ chính (**VND**, **USD**, **THB**) và mở rộng thêm 19 loại tiền tệ quốc tế/ASEAN qua bộ chọn có thanh tìm kiếm, hiển thị đồng thời số tiền gốc và số tiền quy đổi theo **tỷ giá hối đoái thời gian thực** từ ExchangeRate-API (`open.er-api.com`, dự phòng jsDelivr Currency API) kèm bộ nhớ đệm 1 giờ và nút làm mới thủ công.
- **Hướng dẫn tương tác (Spotlight Guided Tours):** 6 bài hướng dẫn từng bước kiểu game trong Trung tâm Trợ giúp (`HelpCenter`) với hiệu ứng làm mờ nền, khung sáng Spotlight và tự động mở biểu mẫu thật cho Giao dịch, Ngân sách, Giao dịch định kỳ, Phân tích thông minh, Mục tiêu tiết kiệm và Danh mục.
- **Thông báo thời gian thực (Live Notifications):** Chuông thông báo trên Header lấy dữ liệu thực từ Supabase (cảnh báo ngân sách ≥ 80%/100%, tiến độ mục tiêu tiết kiệm, phản hồi hỗ trợ từ Admin, giao dịch định kỳ), hỗ trợ nhấn điều hướng nhanh, ẩn từng mục và xóa tất cả.

## 4. Công nghệ sử dụng

### 4.1. Frontend (`client/`)
| Công nghệ | Mục đích sử dụng |
|---|---|
| React 19 + Vite 8 | Xây dựng giao diện SPA tốc độ cao, code-splitting theo trang |
| `@supabase/supabase-js` | Xác thực (Auth + Google OAuth), truy vấn Postgres (RLS) và lưu trữ ảnh đại diện (Storage) |
| Chart.js (`react-chartjs-2`) & Recharts | Trực quan hóa dữ liệu tài chính |
| Lucide React | Bộ biểu tượng nhất quán |
| ExchangeRate-API (`open.er-api.com`) | Cung cấp tỷ giá quy đổi 22 loại tiền tệ thời gian thực |

### 4.2. Backend REST & Worker (`server/` – tùy chọn độc lập)
| Công nghệ | Mục đích sử dụng |
|---|---|
| Node.js + Express 5 | Xây dựng RESTful API theo kiến trúc phân lớp (routes → controllers → services → repositories → validators) |
| PostgreSQL (`pg`) | Lưu trữ dữ liệu quan hệ |
| JWT (`jsonwebtoken`) + `bcrypt` | Xác thực Access/Refresh Token và băm mật khẩu |
| `helmet`, `cors`, `express-rate-limit` | Bảo mật HTTP headers, kiểm soát nguồn gốc và chống brute-force |
| `node-cron` + `nodemailer` | Xử lý giao dịch định kỳ, Gamification Worker và gửi email |

## 5. Cấu trúc thư mục dự án (theo mô hình MVC)

Dự án được tổ chức rõ ràng theo mô hình **MVC / Phân lớp (Layered Architecture)**:
- **Model & Data Layer:** `supabase_schema.sql`, `client/src/services/`, `server/src/repositories/`, `server/src/services/`
- **View Layer:** `client/src/pages/`, `client/src/components/`, `client/src/styles/`, `client/src/locales/`
- **Controller & Routing Layer:** `client/src/App.jsx`, `client/src/contexts/`, `server/src/routes/`, `server/src/controllers/`, `server/src/validators/`

```text
Xay-dung-he-thong-quan-ly-chi-tieu-ca-nhan/
├── .github/workflows/           # CI tự động (ci.yml: client lint/build & server unit tests; graceful shutdown)
├── client/                      # Ứng dụng web React + Vite (View & Client Logic)
│   ├── public/
│   ├── src/
│   │   ├── components/          # common/ (GuidedTour, CurrencyBreakdown), dashboard/, layout/, transactions/ (MonthlyReportModal)
│   │   ├── contexts/            # LanguageContext, ThemeContext, CurrencyContext
│   │   ├── data/                # tourConfigs.js (6 kịch bản hướng dẫn tương tác)
│   │   ├── hooks/               # useLanguage, useCurrency
│   │   ├── locales/             # en/, vi/, th/, languages.js
│   │   ├── pages/               # Dashboard, Transactions, Categories, PaymentMethods, Budget,
│   │   │                        # Recurring, SavingsGoals, Achievements, SmartAnalysis, WhatIfSimulator,
│   │   │                        # HelpCenter, MyProfile, Settings
│   │   ├── services/            # supabase.js, auth.js, api.js, exchangeRates.js
│   │   ├── styles/              # CSS tách riêng theo từng mô-đun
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
├── supabase_schema.sql          # Tệp SQL duy nhất khởi tạo toàn bộ DB Supabase (gồm bảng savings_goals, RLS, RPC, avatar storage, đa tiền tệ)
├── .env.example
└── README.md / README.en.md / README.th.md
```

## 6. Phân công thành viên & Quy trình GitHub Workflow

Nhóm triển khai theo quy trình **GitHub Flow**: mỗi thành viên phát triển trên **nhánh (branch) riêng**, đặt tên commit theo chuẩn **Conventional Commits** (`feat:`, `fix:`, `test:`, `ci:`), tạo **Pull Request**, kiểm tra qua **GitHub Actions CI** rồi mới hợp nhất vào `main`.

| Thành viên | Tài khoản / Branch GitHub | Mô-đun & Thư mục đảm nhận |
|---|---|---|
| **Lattanaphimphone Chindaphet** | `Chindaphet` (`main`) | Kiến trúc tổng thể MVC, Backend REST & Gamification Worker (`server/src/`), Smart Analysis, nền tảng Frontend (`client/src/`) |
| **Phitsamay** | `Cosmx-0` (`Phitsamay`, PR #2–#7) | Tích hợp Supabase Auth/API/Storage (`client/src/services/`, `supabase_schema.sql`), Hồ sơ & Ảnh đại diện, Đa tiền tệ thời gian thực (`CurrencyContext`, `exchangeRates.js`), 5 bộ màu giao diện (`ThemeContext`), Đa ngôn ngữ `vi`/`en`/`th`, Help Center, hoàn thiện UI/UX & bảo mật |
| **Saengnga** | `luangchomsanga` (`SaNga`, PR #10, #15) | Thiết kế bảng & RLS `savings_goals` (`supabase_schema.sql`), CRUD API (`client/src/services/api.js`), trang **Mục tiêu tiết kiệm** (`SavingsGoals.jsx`, `savings-goals.css`), xóa có xác nhận cho Phương thức thanh toán (`PaymentMethods.jsx`); **mở rộng 22 loại tiền tệ** kèm bộ chọn tìm kiếm & hiển thị tiền gốc/quy đổi (`exchangeRates.js`, `CurrencyContext.jsx`, `Settings.jsx`), **6 hướng dẫn tương tác Spotlight** (`GuidedTour.jsx`, `tourConfigs.js`, `HelpCenter.jsx`), **thông báo thời gian thực** từ Supabase (`Header.jsx`), sửa xóa liên kết danh mục/PTTT và tối ưu responsive đa thiết bị (`index.css`, `transactions.css`) |
| **Aisavanh** | `Aisavanh` (`Aisavanh`, PR #11) | Trang **Thành tích & Chuỗi ngày** (`Achievements.jsx`, `achievements.css`), mở rộng Unit Tests (`server/tests/extra-validators.test.js`) và cấu hình **GitHub Actions CI** (`.github/workflows/ci.yml`) |
| **Syvone** | `syvone` (`Syvone`, PR #9) | Xuất dữ liệu **CSV UTF-8** đa tiền tệ (`client/src/utils/exportCsv.js`), **Báo cáo PDF theo tháng** (`components/transactions/MonthlyReportModal.jsx`) và bộ lọc nhanh theo ngày (`Transactions.jsx`) |

## 7. Yêu cầu môi trường

- **Node.js** 20 trở lên và **npm**
- Một dự án **[Supabase](https://supabase.com)** (Auth + PostgreSQL + Storage)
- **PostgreSQL** cục bộ (chỉ cần nếu chạy thêm backend Express trong thư mục `server/`)

## 8. Hướng dẫn cài đặt và chạy dự án

### Bước 1. Khởi tạo cơ sở dữ liệu trên Supabase
Mở **Supabase Dashboard → SQL Editor** và chạy **duy nhất tệp `supabase_schema.sql`** (tệp đã gộp đầy đủ bảng, chính sách RLS, trigger đồng bộ tài khoản, RPC đăng nhập username, giao dịch định kỳ, bucket `avatars` cho ảnh đại diện và hỗ trợ đa tiền tệ; an toàn khi chạy lại nhiều lần).

### Bước 2. Cấu hình và chạy Frontend (`client/`)
```powershell
cd client
Copy-Item .env.example .env
# Điền VITE_SUPABASE_URL và VITE_SUPABASE_ANON_KEY vào client/.env
npm install
npm run dev
```
Truy cập ứng dụng tại: `http://localhost:9165`

### Bước 3. Kiểm tra mã nguồn & build sản phẩm
```powershell
cd client
npm run lint
npm run build
```

### Bước 4. Chạy Backend Express & kiểm thử (tùy chọn)
```powershell
Copy-Item .env.example .env
# Cập nhật thông tin PostgreSQL, JWT_SECRET, SMTP trong .env
cd server
npm install
npm test
npm run dev
```
Backend mặc định chạy tại `http://localhost:6116` (kiểm tra tại `/api/health`).

## 9. Bảo mật

- **Supabase Row Level Security (RLS):** Mỗi người dùng chỉ đọc/ghi được dữ liệu và thư mục ảnh đại diện (`<user_id>/`) của chính mình.
- **Không lưu khóa bí mật trong mã nguồn:** Các tệp `.env` được loại trừ qua `.gitignore`.
- **Backend Express:** Mã hóa mật khẩu bằng `bcrypt` (cost 12), Access Token ngắn hạn kèm Refresh Token băm, `helmet`, `cors`, giới hạn kích thước request (`100kb`) và `express-rate-limit` chống brute-force.

## 10. Ngôn ngữ hỗ trợ

| Mã ngôn ngữ | Ngôn ngữ |
|---|---|
| `vi` | Tiếng Việt |
| `en` | Tiếng Anh (English) |
| `th` | Tiếng Thái (ไทย) |

## 11. Trạng thái dự án

Dự án được xây dựng phục vụ đồ án học thuật, đã hoàn thiện đầy đủ các chức năng cốt lõi, kiểm thử tự động (unit tests & CI) và sẵn sàng triển khai thực tế.
