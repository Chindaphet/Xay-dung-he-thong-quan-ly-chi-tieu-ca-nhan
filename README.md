# XÂY DỰNG HỆ THỐNG QUẢN LÝ CHI TIÊU CÁ NHÂN

**Tên hệ thống:** Devo – Personal Expense Management System

## 1. Giới thiệu đề tài

Trong cuộc sống hiện đại, việc quản lý tài chính cá nhân đóng vai trò quan trọng đối với mỗi người. Tuy nhiên, nhiều người vẫn gặp khó khăn trong việc theo dõi thu nhập, kiểm soát chi tiêu và lập kế hoạch sử dụng tiền một cách hợp lý.

Xuất phát từ nhu cầu đó, đề tài **“Xây dựng hệ thống quản lý chi tiêu cá nhân”** được thực hiện nhằm xây dựng một ứng dụng web hỗ trợ người dùng quản lý các hoạt động tài chính cá nhân một cách thuận tiện, trực quan và an toàn.

Hệ thống Devo cho phép người dùng ghi chép các khoản thu nhập và chi tiêu, quản lý danh mục, phương thức thanh toán, thiết lập ngân sách, giao dịch định kỳ, phân tích tài chính thông minh, mô phỏng kịch bản chi tiêu (What-If Simulator), quy đổi tiền tệ theo tỷ giá thời gian thực và quản lý hồ sơ cá nhân kèm ảnh đại diện.

## 2. Mục tiêu của đề tài

- Xây dựng hệ thống quản lý thu nhập và chi tiêu cá nhân trên nền tảng web hiện đại.
- Hỗ trợ người dùng theo dõi, phân loại và kiểm soát các khoản thu chi, ngân sách và giao dịch định kỳ.
- Trực quan hóa dữ liệu tài chính qua biểu đồ, phân tích thông minh và công cụ mô phỏng kịch bản.
- Hỗ trợ đa ngôn ngữ (Tiếng Việt, Tiếng Anh, Tiếng Thái) và quy đổi đa tiền tệ (VND, USD, THB) theo tỷ giá thời gian thực.
- Đảm bảo bảo mật dữ liệu người dùng (Row Level Security trên Supabase, JWT + Rate Limiting trên backend Express).

## 3. Các chức năng chính

### 3.1. Quản lý tài khoản và hồ sơ cá nhân
- Đăng ký, đăng nhập (email/username hoặc Google OAuth) và đăng xuất.
- Khôi phục mật khẩu qua email và đổi mật khẩu trong cài đặt.
- Chỉnh sửa thông tin cá nhân và **tải lên / thay đổi / xóa ảnh đại diện** (JPG, PNG, WebP ≤ 2 MB lưu trên Supabase Storage).

### 3.2. Quản lý giao dịch (Transactions)
- Thêm, chỉnh sửa, xóa và tìm kiếm/lọc giao dịch thu nhập – chi tiêu theo thời gian, danh mục, loại giao dịch và phương thức thanh toán.

### 3.3. Quản lý danh mục & phương thức thanh toán
- Tạo, chỉnh sửa, bật/tắt và xóa danh mục thu chi (kèm màu sắc và biểu tượng).
- Quản lý các phương thức thanh toán (tiền mặt, chuyển khoản, thẻ tín dụng, thẻ ghi nợ, ví điện tử).

### 3.4. Bảng điều khiển (Dashboard)
- Thống kê tổng thu nhập, tổng chi tiêu, số dư ròng và tỷ lệ tiết kiệm theo khoảng thời gian.
- Biểu đồ cột so sánh thu nhập – chi tiêu (theo tháng/tuần), biểu đồ tròn chi tiêu theo danh mục và bảng giao dịch gần đây.

### 3.5. Quản lý ngân sách (Budget) & Giao dịch định kỳ (Recurring)
- Thiết lập ngân sách tổng theo tháng và hạn mức cho từng danh mục, cảnh báo khi vượt ngân sách.
- Tạo và quản lý giao dịch định kỳ (hàng ngày, hàng tuần, hàng tháng, hàng năm) với cơ chế tự động sinh giao dịch đến hạn.

### 3.6. Phân tích thông minh (Smart Analysis) & Mô phỏng kịch bản (What-If Simulator)
- Phân tích xu hướng chi tiêu, điểm sức khỏe tài chính và gợi ý tối ưu.
- Mô phỏng tác động khi cắt giảm chi tiêu theo danh mục hoặc điều chỉnh ngân sách/mục tiêu tiết kiệm.

### 3.7. Đa ngôn ngữ, Giao diện Sáng/Tối & Quy đổi tiền tệ thời gian thực
- Hỗ trợ 3 ngôn ngữ đầy đủ: **Tiếng Việt (`vi`)**, **Tiếng Anh (`en`)**, **Tiếng Thái (`th`)**.
- Chuyển đổi chế độ Sáng/Tối (Light/Dark Mode) và tương thích đa thiết bị (Desktop, Tablet, Mobile).
- Hỗ trợ hiển thị theo **VND**, **USD**, **THB** với **tỷ giá hối đoái thời gian thực** lấy từ ExchangeRate-API (`open.er-api.com`, dự phòng jsDelivr Currency API) và bộ nhớ đệm 1 giờ kèm nút làm mới thủ công trong phần Cài đặt.

## 4. Công nghệ sử dụng

### 4.1. Frontend (`client/`)
| Công nghệ | Mục đích sử dụng |
|---|---|
| React 19 + Vite 8 | Xây dựng giao diện SPA tốc độ cao, code-splitting theo trang |
| `@supabase/supabase-js` | Xác thực (Auth + Google OAuth), truy vấn Postgres (RLS) và lưu trữ ảnh đại diện (Storage) |
| Chart.js (`react-chartjs-2`) & Recharts | Trực quan hóa dữ liệu tài chính |
| Lucide React | Bộ biểu tượng nhất quán |
| ExchangeRate-API (`open.er-api.com`) | Cung cấp tỷ giá quy đổi VND / USD / THB thời gian thực |

### 4.2. Backend REST & Worker (`server/` – tùy chọn độc lập)
| Công nghệ | Mục đích sử dụng |
|---|---|
| Node.js + Express 5 | Xây dựng RESTful API theo kiến trúc phân lớp (routes → controllers → services → repositories → validators) |
| PostgreSQL (`pg`) | Lưu trữ dữ liệu quan hệ |
| JWT (`jsonwebtoken`) + `bcrypt` | Xác thực Access/Refresh Token và băm mật khẩu |
| `helmet`, `cors`, `express-rate-limit` | Bảo mật HTTP headers, kiểm soát nguồn gốc và chống brute-force |
| `node-cron` + `nodemailer` | Xử lý giao dịch định kỳ, Gamification Worker và gửi email |

## 5. Cấu trúc thư mục dự án

```text
Xay-dung-he-thong-quan-ly-chi-tieu-ca-nhan/
├── .github/workflows/           # CI kiểm thử tự động (graceful shutdown & integration)
├── client/                      # Ứng dụng web React + Vite
│   ├── public/
│   ├── src/
│   │   ├── components/          # common/, dashboard/, layout/
│   │   ├── contexts/            # LanguageContext, ThemeContext, CurrencyContext
│   │   ├── hooks/               # useLanguage, useCurrency
│   │   ├── locales/             # en/, vi/, th/, languages.js
│   │   ├── pages/               # Dashboard, Transactions, Budget, Recurring, SmartAnalysis, WhatIfSimulator, ...
│   │   ├── services/            # supabase.js, auth.js, api.js, exchangeRates.js
│   │   └── styles/
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── server/                      # Backend Express + PostgreSQL (tùy chọn)
│   ├── database/migrations/     # 001_initial_schema.sql
│   ├── src/                     # config/, controllers/, jobs/, middlewares/, repositories/, routes/, services/, utils/, validators/, workers/
│   ├── tests/                   # Unit & integration tests (node --test)
│   └── package.json
├── supabase_schema.sql          # Tệp SQL duy nhất khởi tạo toàn bộ DB Supabase (bảng, RLS, RPC, avatar storage, đa tiền tệ)
├── .env.example
└── README.md
```

## 6. Yêu cầu môi trường

- **Node.js** 20 trở lên và **npm**
- Một dự án **[Supabase](https://supabase.com)** (Auth + PostgreSQL + Storage)
- **PostgreSQL** cục bộ (chỉ cần nếu chạy thêm backend Express trong thư mục `server/`)

## 7. Hướng dẫn cài đặt và chạy dự án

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

## 8. Bảo mật

- **Supabase Row Level Security (RLS):** Mỗi người dùng chỉ đọc/ghi được dữ liệu và thư mục ảnh đại diện (`<user_id>/`) của chính mình.
- **Không lưu khóa bí mật trong mã nguồn:** Các tệp `.env` được loại trừ qua `.gitignore`.
- **Backend Express:** Mã hóa mật khẩu bằng `bcrypt` (cost 12), Access Token ngắn hạn kèm Refresh Token băm, `helmet`, `cors`, giới hạn kích thước request (`100kb`) và `express-rate-limit` chống brute-force.

## 9. Ngôn ngữ hỗ trợ

| Mã ngôn ngữ | Ngôn ngữ |
|---|---|
| `vi` | Tiếng Việt |
| `en` | Tiếng Anh (English) |
| `th` | Tiếng Thái (ไทย) |

## 10. Trạng thái dự án

Dự án được xây dựng phục vụ đồ án học thuật, đã hoàn thiện đầy đủ các chức năng cốt lõi, kiểm thử tự động (unit tests & CI) và sẵn sàng triển khai thực tế.
