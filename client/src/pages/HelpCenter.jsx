import { useEffect, useMemo, useState } from "react";
import {
    Search,
    X,
    ArrowLeftRight,
    Wallet,
    Repeat,
    ChartNoAxesCombined,
    Target,
    FolderKanban,
    ChevronDown,
    ChevronRight,
    Send,
    CheckCircle2,
    ShieldCheck,
    Sparkles,
    MessageSquareText,
    BookOpen,
    Clock,
    Copy,
    Check,
} from "lucide-react";
import Header from "../components/layout/Header";
import CustomSelect from "../components/common/CustomSelect";
import useLanguage from "../hooks/useLanguage";
import { createSupportTicket, getSupportTickets } from "../services/api";
import "../styles/help-center.css";

const COPY = {
    en: {
        pageTitle: "Help Center",
        pageSubtitle: "Guides, frequently asked questions, and direct support.",
        heroBadge: "Devo Support",
        heroTitle: "How can we help you today?",
        heroDesc:
            "Search guides, explore step-by-step workflows, or send us a message if you run into any issue.",
        searchPlaceholder: "Search help topics, e.g. Google login, budget, recurring...",
        clearSearch: "Clear search",
        quickGuidesTitle: "Quick Start Guides",
        quickGuidesSubtitle: "Click any card to launch an interactive step-by-step walkthrough.",
        openFeature: "Start Guide",
        faqTitle: "Frequently Asked Questions",
        faqSubtitle: "Quick answers to common questions about Devo.",
        noFaqResults: "No matching help topics found.",
        noFaqHint: "Try a different keyword or send your question using the form below.",
        categories: {
            all: "All Topics",
            account: "Account & Login",
            finance: "Transactions & Budgets",
            features: "Features & Display",
        },
        guides: [
            {
                id: "transactions",
                title: "Record Transactions",
                desc: "Log daily income & expenses, assign categories, and filter by date or keyword.",
                icon: ArrowLeftRight,
                tint: "primary",
            },
            {
                id: "budget",
                title: "Monthly Budgets",
                desc: "Set overall and per-category limits to track remaining balance in real time.",
                icon: Wallet,
                tint: "success",
            },
            {
                id: "recurring",
                title: "Recurring Bills",
                desc: "Schedule daily, weekly, monthly, or yearly entries that auto-generate when due.",
                icon: Repeat,
                tint: "info",
            },
            {
                id: "smart-analysis",
                title: "Smart Analysis",
                desc: "Compare spending periods, spot top categories, and simulate savings goals.",
                icon: ChartNoAxesCombined,
                tint: "warning",
            },
            {
                id: "savings-goals",
                title: "Savings Goals",
                desc: "Create personal targets, choose currencies, and track your deposit progress.",
                icon: Target,
                tint: "success",
            },
            {
                id: "categories",
                title: "Categories Setup",
                desc: "Create custom income & expense categories with icons and chart colors.",
                icon: FolderKanban,
                tint: "primary",
            },
        ],
        faqs: [
            {
                id: "faq-google-login",
                category: "account",
                q: "I signed in with Google. Do I need to set a password?",
                a: "No, you can always sign back in with the 'Continue with Google' button. However, if you also want to log in with your email and password on another device, go to Settings → Set Password to add a password to your account without needing an old password.",
            },
            {
                id: "faq-username-login",
                category: "account",
                q: "Can I sign in using my username instead of email?",
                a: "Yes! Enter either your username or your registered email address on the Sign In screen along with your password. Your username is visible and editable on the My Profile page.",
            },
            {
                id: "faq-category-delete",
                category: "finance",
                q: "Why can't I delete a category that already has transactions?",
                a: "To protect your financial history and reports from broken references, categories linked to existing transactions or budgets cannot be permanently deleted. Use the Deactivate button instead to hide it from new forms while keeping historical data intact.",
            },
            {
                id: "faq-budget-calc",
                category: "finance",
                q: "How are Monthly Budgets and Category Budgets calculated?",
                a: "Budgets track all active Expense transactions within the selected calendar month. You can set a total monthly budget first, then allocate specific limits to individual expense categories to see live spent vs. remaining amounts.",
            },
            {
                id: "faq-recurring",
                category: "features",
                q: "How do Recurring Transactions work automatically?",
                a: "Whenever you create an active recurring rule with a Start Date and Frequency (daily, weekly, monthly, or yearly), Devo automatically generates any due transactions when you sign in or open the Recurring page, preventing duplicate entries.",
            },
            {
                id: "faq-theme-lang",
                category: "features",
                q: "Will my Dark/Light theme and language preference be saved?",
                a: "Yes. Toggling Light or Dark mode from the top navigation bar or Settings saves instantly to both your browser and your cloud account settings, so your preference stays consistent after refresh and across devices.",
            },
        ],
        contactTitle: "Contact Support",
        contactSubtitle: "Found a bug or have an idea? Send us a message directly.",
        topicLabel: "Topic",
        topics: {
            bug: "Report a Bug",
            feature: "Feature Request",
            account: "Account & Login",
            general: "General Question",
        },
        subjectLabel: "Subject",
        subjectPlaceholder: "Briefly describe your question or issue",
        messageLabel: "Message",
        messagePlaceholder: "Share details or steps to reproduce so we can help faster...",
        submitButton: "Send Message",
        submitting: "Sending...",
        sentTitle: "Message received!",
        sentDesc: "Thank you for reaching out. Your ticket has been recorded.",
        sentFallbackDesc:
            "Your report is ready! You can copy the summary below or save it for our team.",
        copyReport: "Copy Summary",
        copied: "Copied",
        validationError: "Please enter both a subject and a message.",
        recentTicketsTitle: "Your Recent Requests",
        statusOpen: "Open",
        statusInProgress: "In Progress",
        statusResolved: "Resolved",
        adminReplyLabel: "Support Reply",
        tipsTitle: "Quick Tips & Status",
        cloudSyncLabel: "Cloud Sync",
        cloudSyncValue: "Connected · Supabase",
        accountLabel: "Signed in as",
        tips: [
            "Use the sun/moon icon in the top bar to switch Light & Dark mode anytime.",
            "Click any date field to use the calendar picker, or press Escape to close popups.",
            "Use What-if Simulator to test spending reductions without changing real data.",
        ],
    },
    vi: {
        pageTitle: "Trung tâm trợ giúp",
        pageSubtitle: "Hướng dẫn sử dụng, câu hỏi thường gặp và hỗ trợ trực tiếp.",
        heroBadge: "Hỗ trợ Devo",
        heroTitle: "Chúng tôi có thể giúp gì cho bạn?",
        heroDesc:
            "Tìm kiếm câu trả lời nhanh, xem hướng dẫn từng tính năng hoặc gửi phản hồi trực tiếp cho đội ngũ phát triển.",
        searchPlaceholder: "Tìm chủ đề hỗ trợ, vd: Google, ngân sách, định kỳ...",
        clearSearch: "Xóa tìm kiếm",
        quickGuidesTitle: "Hướng dẫn nhanh",
        quickGuidesSubtitle: "Chọn một tính năng để bắt đầu hướng dẫn tương tác từng bước.",
        openFeature: "Xem hướng dẫn",
        faqTitle: "Câu hỏi thường gặp",
        faqSubtitle: "Giải đáp các thắc mắc phổ biến khi sử dụng Devo.",
        noFaqResults: "Không tìm thấy chủ đề phù hợp.",
        noFaqHint: "Thử từ khóa khác hoặc gửi câu hỏi trực tiếp ở biểu mẫu bên dưới.",
        categories: {
            all: "Tất cả",
            account: "Tài khoản & Đăng nhập",
            finance: "Giao dịch & Ngân sách",
            features: "Tính năng & Giao diện",
        },
        guides: [
            {
                id: "transactions",
                title: "Ghi chép thu chi",
                desc: "Thêm khoản thu/chi hằng ngày, phân loại danh mục và lọc theo ngày hoặc từ khóa.",
                icon: ArrowLeftRight,
                tint: "primary",
            },
            {
                id: "budget",
                title: "Ngân sách tháng",
                desc: "Thiết lập hạn mức tổng và theo danh mục để theo dõi số tiền còn lại theo thời gian thực.",
                icon: Wallet,
                tint: "success",
            },
            {
                id: "recurring",
                title: "Giao dịch định kỳ",
                desc: "Lên lịch thu/chi hằng ngày, tuần, tháng hoặc năm để hệ thống tự động tạo khi đến hạn.",
                icon: Repeat,
                tint: "info",
            },
            {
                id: "smart-analysis",
                title: "Phân tích thông minh",
                desc: "So sánh chi tiêu giữa các kỳ, xem nhóm chi nhiều nhất và mô phỏng mục tiêu tiết kiệm.",
                icon: ChartNoAxesCombined,
                tint: "warning",
            },
            {
                id: "savings-goals",
                title: "Mục tiêu tiết kiệm",
                desc: "Tạo mục tiêu cá nhân, chọn tiền tệ và theo dõi tiến độ tích lũy trực quan.",
                icon: Target,
                tint: "success",
            },
            {
                id: "categories",
                title: "Quản lý danh mục",
                desc: "Tự tạo danh mục thu/chi kèm biểu tượng và màu sắc riêng cho biểu đồ.",
                icon: FolderKanban,
                tint: "primary",
            },
        ],
        faqs: [
            {
                id: "faq-google-login",
                category: "account",
                q: "Tôi đăng nhập bằng Google, có cần đặt mật khẩu không?",
                a: "Không bắt buộc — lần sau bạn chỉ cần nhấn 'Continue with Google'. Tuy nhiên nếu muốn đăng nhập thêm bằng email và mật khẩu, hãy vào Cài đặt → Đặt mật khẩu mà không cần nhập mật khẩu cũ.",
            },
            {
                id: "faq-username-login",
                category: "account",
                q: "Tôi có thể đăng nhập bằng tên đăng nhập (username) thay vì email không?",
                a: "Có! Bạn có thể nhập username hoặc email đã đăng ký cùng mật khẩu trên màn hình Đăng nhập. Bạn có thể xem hoặc cập nhật thông tin ở trang Hồ sơ cá nhân.",
            },
            {
                id: "faq-category-delete",
                category: "finance",
                q: "Tại sao không thể xóa danh mục đã có giao dịch?",
                a: "Để tránh làm sai lệch lịch sử giao dịch và báo cáo thống kê, danh mục đang được sử dụng sẽ không thể xóa vĩnh viễn. Bạn hãy chọn 'Ngưng kích hoạt' (Deactivate) để ẩn khỏi các biểu mẫu mới.",
            },
            {
                id: "faq-budget-calc",
                category: "finance",
                q: "Ngân sách tháng và ngân sách theo danh mục được tính như thế nào?",
                a: "Hệ thống tổng hợp toàn bộ giao dịch Chi tiêu trong tháng đã chọn. Bạn có thể đặt tổng ngân sách tháng trước, sau đó phân bổ hạn mức cho từng danh mục để theo dõi mức sử dụng.",
            },
            {
                id: "faq-recurring",
                category: "features",
                q: "Giao dịch định kỳ tự động tạo như thế nào?",
                a: "Khi bạn tạo lịch định kỳ đang hoạt động, Devo sẽ tự động kiểm tra và tạo các giao dịch đến hạn mỗi khi bạn đăng nhập hoặc mở trang Định kỳ, đảm bảo không bị trùng lặp.",
            },
            {
                id: "faq-theme-lang",
                category: "features",
                q: "Chế độ Sáng/Tối và ngôn ngữ có được lưu lại không?",
                a: "Có. Khi chuyển chế độ Sáng/Tối ở thanh trên cùng hoặc trang Cài đặt, lựa chọn sẽ được lưu ngay trên trình duyệt và đồng bộ với tài khoản đám mây.",
            },
        ],
        contactTitle: "Liên hệ hỗ trợ",
        contactSubtitle: "Gặp lỗi hoặc có góp ý cải thiện? Gửi tin nhắn cho chúng tôi.",
        topicLabel: "Chủ đề",
        topics: {
            bug: "Báo lỗi",
            feature: "Đề xuất tính năng",
            account: "Tài khoản & Đăng nhập",
            general: "Câu hỏi chung",
        },
        subjectLabel: "Tiêu đề",
        subjectPlaceholder: "Mô tả ngắn gọn vấn đề của bạn",
        messageLabel: "Nội dung chi tiết",
        messagePlaceholder: "Chia sẻ chi tiết hoặc các bước gặp lỗi để chúng tôi hỗ trợ nhanh hơn...",
        submitButton: "Gửi yêu cầu",
        submitting: "Đang gửi...",
        sentTitle: "Đã gửi yêu cầu hỗ trợ!",
        sentDesc: "Cảm ơn bạn đã liên hệ. Yêu cầu của bạn đã được ghi nhận.",
        sentFallbackDesc:
            "Nội dung hỗ trợ đã sẵn sàng! Bạn có thể sao chép tóm tắt bên dưới để gửi cho quản trị viên.",
        copyReport: "Sao chép nội dung",
        copied: "Đã sao chép",
        validationError: "Vui lòng nhập đầy đủ tiêu đề và nội dung.",
        recentTicketsTitle: "Yêu cầu gần đây của bạn",
        statusOpen: "Đang mở",
        statusInProgress: "Đang xử lý",
        statusResolved: "Đã giải quyết",
        adminReplyLabel: "Phản hồi từ hỗ trợ",
        tipsTitle: "Mẹo nhanh & Trạng thái",
        cloudSyncLabel: "Đồng bộ đám mây",
        cloudSyncValue: "Đã kết nối · Supabase",
        accountLabel: "Đang đăng nhập",
        tips: [
            "Nhấn biểu tượng mặt trời/mặt trăng ở thanh trên cùng để đổi Sáng/Tối nhanh.",
            "Nhấn vào ô ngày để mở lịch tùy chỉnh hoặc nhấn phím Esc để đóng cửa sổ.",
            "Dùng Mô phỏng What-If để thử cắt giảm chi tiêu mà không ảnh hưởng dữ liệu thật.",
        ],
    },
    th: {
        pageTitle: "ศูนย์ช่วยเหลือ",
        pageSubtitle: "คู่มือการใช้งาน คำถามที่พบบ่อย และการติดต่อฝ่ายสนับสนุน",
        heroBadge: "ฝ่ายสนับสนุน Devo",
        heroTitle: "มีอะไรให้เราช่วยไหมครับ?",
        heroDesc:
            "ค้นหาวิธีใช้งาน ดูคำตอบของคำถามที่พบบ่อย หรือส่งข้อความแจ้งปัญหาให้ทีมงานได้ทันที",
        searchPlaceholder: "ค้นหาหัวข้อ เช่น ล็อกอิน Google, งบประมาณ, รายการประจำ...",
        clearSearch: "ล้างการค้นหา",
        quickGuidesTitle: "คู่มือเริ่มต้นใช้งานด่วน",
        quickGuidesSubtitle: "คลิกเลือกฟีเจอร์เพื่อเปิดโหมดสอนใช้งานทีละขั้นแบบโต้ตอบ",
        openFeature: "เริ่มสอนใช้งาน",
        faqTitle: "คำถามที่พบบ่อย (FAQ)",
        faqSubtitle: "คำตอบรวดเร็วสำหรับข้อสงสัยทั่วไปเกี่ยวกับการใช้งาน Devo",
        noFaqResults: "ไม่พบหัวข้อช่วยเหลือที่ตรงกับคำค้นหา",
        noFaqHint: "ลองเปลี่ยนคำค้นหา หรือส่งคำถามผ่านแบบฟอร์มด้านล่างได้เลย",
        categories: {
            all: "ทั้งหมด",
            account: "บัญชี & การเข้าสู่ระบบ",
            finance: "รายการ & งบประมาณ",
            features: "ฟีเจอร์ & การแสดงผล",
        },
        guides: [
            {
                id: "transactions",
                title: "บันทึกรายรับ-รายจ่าย",
                desc: "เพิ่มรายการประจำวัน เลือกหมวดหมู่ ช่องทางชำระเงิน และกรองดูตามช่วงวันที่ได้ง่าย",
                icon: ArrowLeftRight,
                tint: "primary",
            },
            {
                id: "budget",
                title: "ตั้งงบประมาณรายเดือน",
                desc: "กำหนดงบรวมและงบแยกตามหมวดหมู่ พร้อมดูยอดใช้ไปและคงเหลือแบบเรียลไทม์",
                icon: Wallet,
                tint: "success",
            },
            {
                id: "recurring",
                title: "รายการประจำอัตโนมัติ",
                desc: "ตั้งรอบรายวัน รายสัปดาห์ รายเดือน หรือรายปี ระบบจะสร้างรายการให้อัตโนมัติเมื่อถึงกำหนด",
                icon: Repeat,
                tint: "info",
            },
            {
                id: "smart-analysis",
                title: "วิเคราะห์การเงินอัจฉริยะ",
                desc: "เปรียบเทียบรายจ่ายแต่ละช่วง ดูหมวดที่ใช้มากที่สุด และทดลองจำลองแผนออมเงิน",
                icon: ChartNoAxesCombined,
                tint: "warning",
            },
            {
                id: "savings-goals",
                title: "ตั้งเป้าหมายการออม",
                desc: "สร้างเป้าหมายเก็บเงิน เลือกสกุลเงิน ไอคอน และติดตามยอดเงินออมแบบเรียลไทม์",
                icon: Target,
                tint: "success",
            },
            {
                id: "categories",
                title: "จัดการหมวดหมู่รายรับ-รายจ่าย",
                desc: "สร้างหมวดหมู่เองได้อิสระ พร้อมเลือกสีประจำกราฟและอิโมจิที่ชอบ",
                icon: FolderKanban,
                tint: "primary",
            },
        ],
        faqs: [
            {
                id: "faq-google-login",
                category: "account",
                q: "ล็อกอินด้วย Google แล้วจำเป็นต้องตั้งรหัสผ่านไหม?",
                a: "ไม่จำเป็นครับ ครั้งหน้ากดปุ่ม Continue with Google ได้เลย แต่ถ้าต้องการล็อกอินด้วยอีเมล+รหัสผ่านเพิ่ม สามารถไปตั้งได้ที่หน้า Settings → Set Password โดยไม่ต้องกรอกรหัสผ่านเก่า",
            },
            {
                id: "faq-username-login",
                category: "account",
                q: "สามารถล็อกอินด้วย Username แทนอีเมลได้ไหม?",
                a: "ได้ครับ ในหน้าเข้าสู่ระบบสามารถพิมพ์ได้ทั้ง Username หรืออีเมลคู่กับรหัสผ่าน โดยดูชื่อผู้ใช้ของตัวเองได้ที่หน้า My Profile",
            },
            {
                id: "faq-category-delete",
                category: "finance",
                q: "ทำไมลบหมวดหมู่ที่มีรายการใช้งานอยู่แล้วไม่ได้?",
                a: "เพื่อป้องกันข้อมูลรายการเก่าและรายงานสถิติเสียหาย หมวดหมู่ที่ถูกใช้งานแล้วจะไม่สามารถลบถาวรได้ แนะนำให้กดปิดใช้งาน (Deactivate) แทนเพื่อซ่อนจากฟอร์มเพิ่มรายการใหม่",
            },
            {
                id: "faq-budget-calc",
                category: "finance",
                q: "งบประมาณรายเดือนคำนวณจากอะไร?",
                a: "ระบบคำนวณจากรายการประเภท Expense ทั้งหมดในเดือนที่เลือก โดยตั้งงบรวมของเดือนก่อน แล้วค่อยกำหนดวงเงินย่อยให้แต่ละหมวดหมู่เพื่อติดตามสัดส่วนการใช้จ่าย",
            },
            {
                id: "faq-recurring",
                category: "features",
                q: "รายการประจำ (Recurring) ทำงานอัตโนมัติอย่างไร?",
                a: "เมื่อเปิดใช้งานรายการประจำ ระบบจะตรวจสอบวันที่ครบกำหนดทุกครั้งที่ล็อกอินหรือเปิดหน้า Recurring และสร้างรายการให้อัตโนมัติโดยไม่ซ้ำซ้อน",
            },
            {
                id: "faq-theme-lang",
                category: "features",
                q: "สลับโหมดมืด/สว่าง และภาษาแล้วระบบจำค่าไว้ให้ไหม?",
                a: "จำไว้ให้ครับ ทั้งในเบราว์เซอร์และบนฐานข้อมูล Supabase เมื่อรีเฟรชหรือเข้าใช้งานครั้งถัดไปจะยังคงโหมดและภาษาที่เลือกไว้เหมือนเดิม",
            },
        ],
        contactTitle: "ติดต่อฝ่ายสนับสนุน / แจ้งปัญหา",
        contactSubtitle: "พบบั๊กหรือมีข้อเสนอแนะ? ส่งข้อความหาเราได้โดยตรง",
        topicLabel: "หัวข้อ",
        topics: {
            bug: "แจ้งปัญหา / บั๊ก",
            feature: "เสนอฟีเจอร์ใหม่",
            account: "บัญชีและการเข้าสู่ระบบ",
            general: "คำถามทั่วไป",
        },
        subjectLabel: "เรื่อง",
        subjectPlaceholder: "สรุปปัญหาหรือคำถามสั้น ๆ",
        messageLabel: "รายละเอียด",
        messagePlaceholder: "อธิบายรายละเอียดหรือขั้นตอนที่พบปัญหาเพื่อให้เราช่วยแก้ไขได้เร็วขึ้น...",
        submitButton: "ส่งข้อความ",
        submitting: "กำลังส่ง...",
        sentTitle: "ส่งข้อความเรียบร้อยแล้ว!",
        sentDesc: "ขอบคุณที่ติดต่อเรา คำขอของคุณถูกบันทึกเข้าระบบแล้ว",
        sentFallbackDesc:
            "เตรียมข้อความแจ้งปัญหาเรียบร้อย คุณสามารถคัดลอกสรุปด้านล่างเพื่อส่งต่อให้ทีมงานได้ทันที",
        copyReport: "คัดลอกสรุป",
        copied: "คัดลอกแล้ว",
        validationError: "กรุณากรอกทั้งหัวข้อและรายละเอียดก่อนส่ง",
        recentTicketsTitle: "คำขอล่าสุดของคุณ",
        statusOpen: "เปิดอยู่",
        statusInProgress: "กำลังดำเนินการ",
        statusResolved: "แก้ไขแล้ว",
        adminReplyLabel: "คำตอบจากทีมงาน",
        tipsTitle: "เคล็ดลับ & สถานะระบบ",
        cloudSyncLabel: "ซิงก์ข้อมูลคลาวด์",
        cloudSyncValue: "เชื่อมต่อแล้ว · Supabase",
        accountLabel: "บัญชีที่ใช้งาน",
        tips: [
            "กดปุ่มรูปดวงอาทิตย์/พระจันทร์บนแถบด้านบนเพื่อสลับโหมดมืด-สว่างได้ทันที",
            "กดที่ช่องวันที่เพื่อเลือกจากปฏิทิน หรือกดปุ่ม Esc เพื่อปิดหน้าต่างเมนู",
            "ใช้ What-if Simulator ทดลองลดค่าใช้จ่ายได้โดยไม่กระทบข้อมูลจริง",
        ],
    },
};

function HelpCenter({
    user,
    isSidebarOpen,
    onToggleSidebar,
    onNavigate,
    onStartTour,
    onLogout,
}) {
    const { language } = useLanguage();
    const text = COPY[language] || COPY.en;

    const [searchQuery, setSearchQuery] = useState("");
    const [activeCategory, setActiveCategory] = useState("all");
    const [openFaqId, setOpenFaqId] = useState("faq-google-login");

    const [topic, setTopic] = useState("general");
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState("");
    const [submittedTicket, setSubmittedTicket] = useState(null);
    const [copied, setCopied] = useState(false);
    const [recentTickets, setRecentTickets] = useState([]);

    useEffect(() => {
        let cancelled = false;
        getSupportTickets()
            .then((res) => {
                if (!cancelled && Array.isArray(res?.data)) {
                    setRecentTickets(res.data);
                }
            })
            .catch(() => {});
        return () => {
            cancelled = true;
        };
    }, []);

    const filteredFaqs = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return text.faqs.filter((item) => {
            const matchesCategory =
                activeCategory === "all" || item.category === activeCategory;
            const matchesQuery =
                !q ||
                item.q.toLowerCase().includes(q) ||
                item.a.toLowerCase().includes(q);
            return matchesCategory && matchesQuery;
        });
    }, [text.faqs, activeCategory, searchQuery]);

    const handleToggleFaq = (id) => {
        setOpenFaqId((prev) => (prev === id ? null : id));
    };

    const handleSubmitSupport = async (event) => {
        event.preventDefault();
        setFormError("");
        setSubmittedTicket(null);
        setCopied(false);

        const cleanSubject = subject.trim();
        const cleanMessage = message.trim();

        if (!cleanSubject || !cleanMessage) {
            setFormError(text.validationError);
            return;
        }

        setSubmitting(true);
        try {
            const result = await createSupportTicket({
                topic,
                subject: cleanSubject,
                message: cleanMessage,
            });

            const savedItem = result.data;
            setSubmittedTicket({
                ...savedItem,
                storedInCloud: Boolean(result.storedInCloud),
            });

            if (result.storedInCloud && savedItem) {
                setRecentTickets((prev) => [savedItem, ...prev].slice(0, 5));
            }

            setSubject("");
            setMessage("");
        } catch (err) {
            setFormError(err.message || "Unable to send message.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleCopyTicket = async () => {
        if (!submittedTicket) return;
        const summary = [
            `[Devo Support - ${submittedTicket.topic}]`,
            `User: ${user?.email || user?.username || "User"}`,
            `Subject: ${submittedTicket.subject}`,
            `Message: ${submittedTicket.message}`,
        ].join("\n");

        try {
            await navigator.clipboard.writeText(summary);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Clipboard unavailable
        }
    };

    return (
        <div className="dashboard-layout">
            <main className="dashboard-main">
                <Header
                    title={text.pageTitle}
                    subtitle={text.pageSubtitle}
                    user={user}
                    isSidebarOpen={isSidebarOpen}
                    onToggleSidebar={onToggleSidebar}
                    onNavigate={onNavigate}
                    onLogout={onLogout}
                />

                <div className="dashboard-content help-center-content">
                    {/* Hero Search Section */}
                    <section className="help-hero">
                        <div className="help-hero-badge">
                            <Sparkles size={14} aria-hidden="true" />
                            <span>{text.heroBadge}</span>
                        </div>
                        <h2>{text.heroTitle}</h2>
                        <p>{text.heroDesc}</p>

                        <div className="help-search-box">
                            <Search
                                size={18}
                                className="help-search-icon"
                                aria-hidden="true"
                            />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder={text.searchPlaceholder}
                                aria-label={text.searchPlaceholder}
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    className="help-search-clear"
                                    onClick={() => setSearchQuery("")}
                                    aria-label={text.clearSearch}
                                >
                                    <X size={16} aria-hidden="true" />
                                </button>
                            )}
                        </div>
                    </section>

                    {/* Quick Start Guides */}
                    <section className="help-section">
                        <div className="help-section-heading">
                            <div className="help-section-title-row">
                                <BookOpen size={18} aria-hidden="true" />
                                <h3>{text.quickGuidesTitle}</h3>
                            </div>
                            <p>{text.quickGuidesSubtitle}</p>
                        </div>

                        <div className="help-guides-grid">
                            {text.guides.map((guide) => {
                                const Icon = guide.icon;
                                return (
                                    <button
                                        key={guide.id}
                                        type="button"
                                        className="help-guide-card"
                                        onClick={() =>
                                            onStartTour
                                                ? onStartTour(guide.id)
                                                : onNavigate?.(guide.id)
                                        }
                                    >
                                        <div
                                            className={`help-guide-icon tint-${guide.tint}`}
                                        >
                                            <Icon size={20} strokeWidth={1.9} aria-hidden="true" />
                                        </div>
                                        <div className="help-guide-body">
                                            <h4>{guide.title}</h4>
                                            <p>{guide.desc}</p>
                                        </div>
                                        <span className="help-guide-link">
                                            <span>{text.openFeature}</span>
                                            <ChevronRight size={15} aria-hidden="true" />
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </section>

                    {/* FAQ Accordion */}
                    <section className="help-section help-card">
                        <div className="help-faq-header">
                            <div className="help-section-heading">
                                <h3>{text.faqTitle}</h3>
                                <p>{text.faqSubtitle}</p>
                            </div>

                            <div
                                className="help-category-pills"
                                role="tablist"
                                aria-label={text.faqTitle}
                            >
                                {Object.entries(text.categories).map(
                                    ([key, label]) => (
                                        <button
                                            key={key}
                                            type="button"
                                            role="tab"
                                            aria-selected={activeCategory === key}
                                            className={`help-pill ${
                                                activeCategory === key
                                                    ? "active"
                                                    : ""
                                            }`}
                                            onClick={() => setActiveCategory(key)}
                                        >
                                            {label}
                                        </button>
                                    )
                                )}
                            </div>
                        </div>

                        {filteredFaqs.length === 0 ? (
                            <div className="help-empty-state">
                                <p>{text.noFaqResults}</p>
                                <span>{text.noFaqHint}</span>
                            </div>
                        ) : (
                            <div className="help-faq-list">
                                {filteredFaqs.map((item) => {
                                    const isOpen = openFaqId === item.id;
                                    return (
                                        <div
                                            key={item.id}
                                            className={`help-faq-item ${
                                                isOpen ? "open" : ""
                                            }`}
                                        >
                                            <button
                                                type="button"
                                                className="help-faq-trigger"
                                                aria-expanded={isOpen}
                                                aria-controls={`${item.id}-panel`}
                                                onClick={() =>
                                                    handleToggleFaq(item.id)
                                                }
                                            >
                                                <span>{item.q}</span>
                                                <ChevronDown
                                                    size={18}
                                                    className="help-faq-chevron"
                                                    aria-hidden="true"
                                                />
                                            </button>

                                            {isOpen && (
                                                <div
                                                    id={`${item.id}-panel`}
                                                    className="help-faq-answer"
                                                >
                                                    <p>{item.a}</p>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>

                    {/* Contact Support + Tips / Status */}
                    <div className="help-bottom-grid">
                        <section className="help-card help-contact-card">
                            <div className="help-section-heading">
                                <div className="help-section-title-row">
                                    <MessageSquareText
                                        size={18}
                                        aria-hidden="true"
                                    />
                                    <h3>{text.contactTitle}</h3>
                                </div>
                                <p>{text.contactSubtitle}</p>
                            </div>

                            <form
                                className="help-contact-form"
                                onSubmit={handleSubmitSupport}
                            >
                                <div className="help-form-group">
                                    <label htmlFor="help-topic">
                                        {text.topicLabel}
                                    </label>
                                    <CustomSelect
                                        id="help-topic"
                                        value={topic}
                                        onChange={(e) =>
                                            setTopic(e.target.value)
                                        }
                                    >
                                        {Object.entries(text.topics).map(
                                            ([key, label]) => (
                                                <option key={key} value={key}>
                                                    {label}
                                                </option>
                                            )
                                        )}
                                    </CustomSelect>
                                </div>

                                <div className="help-form-group">
                                    <label htmlFor="help-subject">
                                        {text.subjectLabel}
                                    </label>
                                    <input
                                        id="help-subject"
                                        type="text"
                                        maxLength={120}
                                        value={subject}
                                        onChange={(e) =>
                                            setSubject(e.target.value)
                                        }
                                        placeholder={text.subjectPlaceholder}
                                    />
                                </div>

                                <div className="help-form-group">
                                    <label htmlFor="help-message">
                                        {text.messageLabel}
                                    </label>
                                    <textarea
                                        id="help-message"
                                        rows={4}
                                        maxLength={1500}
                                        value={message}
                                        onChange={(e) =>
                                            setMessage(e.target.value)
                                        }
                                        placeholder={text.messagePlaceholder}
                                    />
                                </div>

                                {formError && (
                                    <div
                                        className="help-alert error"
                                        role="alert"
                                    >
                                        {formError}
                                    </div>
                                )}

                                {submittedTicket && (
                                    <div
                                        className="help-alert success"
                                        role="status"
                                    >
                                        <CheckCircle2
                                            size={18}
                                            aria-hidden="true"
                                        />
                                        <div className="help-alert-content">
                                            <strong>{text.sentTitle}</strong>
                                            <p>
                                                {submittedTicket.storedInCloud
                                                    ? text.sentDesc
                                                    : text.sentFallbackDesc}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            className="help-copy-button"
                                            onClick={handleCopyTicket}
                                        >
                                            {copied ? (
                                                <>
                                                    <Check size={14} aria-hidden="true" />
                                                    <span>{text.copied}</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Copy size={14} aria-hidden="true" />
                                                    <span>{text.copyReport}</span>
                                                </>
                                            )}
                                        </button>
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    className="help-submit-button"
                                    disabled={submitting}
                                >
                                    <Send size={16} aria-hidden="true" />
                                    <span>
                                        {submitting
                                            ? text.submitting
                                            : text.submitButton}
                                    </span>
                                </button>
                            </form>
                        </section>

                        <aside className="help-side-column">
                            <section className="help-card help-status-card">
                                <div className="help-section-heading">
                                    <div className="help-section-title-row">
                                        <ShieldCheck
                                            size={18}
                                            aria-hidden="true"
                                        />
                                        <h3>{text.tipsTitle}</h3>
                                    </div>
                                </div>

                                <div className="help-status-list">
                                    <div className="help-status-row">
                                        <span>{text.cloudSyncLabel}</span>
                                        <span className="help-status-badge">
                                            <span className="help-status-dot" />
                                            {text.cloudSyncValue}
                                        </span>
                                    </div>

                                    <div className="help-status-row">
                                        <span>{text.accountLabel}</span>
                                        <strong className="help-account-email">
                                            {user?.email || user?.username}
                                        </strong>
                                    </div>
                                </div>

                                <ul className="help-tips-list">
                                    {text.tips.map((tip, idx) => (
                                        <li key={idx}>{tip}</li>
                                    ))}
                                </ul>
                            </section>

                            {recentTickets.length > 0 && (
                                <section className="help-card help-tickets-card">
                                    <div className="help-section-heading">
                                        <div className="help-section-title-row">
                                            <Clock size={17} aria-hidden="true" />
                                            <h3>{text.recentTicketsTitle}</h3>
                                        </div>
                                    </div>

                                    <div className="help-tickets-list">
                                        {recentTickets.map((ticket) => {
                                            const statusKey =
                                                ticket.status || "open";
                                            const statusLabel =
                                                statusKey === "resolved"
                                                    ? text.statusResolved
                                                    : statusKey === "in_progress"
                                                        ? text.statusInProgress
                                                        : text.statusOpen;
                                            return (
                                                <div
                                                    key={
                                                        ticket.ticket_id ||
                                                        ticket.created_at
                                                    }
                                                    className="help-ticket-item"
                                                >
                                                    <div className="help-ticket-top">
                                                        <strong>
                                                            {ticket.subject}
                                                        </strong>
                                                        <span
                                                            className={`help-ticket-status status-${statusKey}`}
                                                        >
                                                            {statusLabel}
                                                        </span>
                                                    </div>
                                                    <p>{ticket.message}</p>
                                                    {ticket.admin_reply && (
                                                        <div className="help-ticket-reply">
                                                            <strong>
                                                                {text.adminReplyLabel}
                                                            </strong>
                                                            <p>
                                                                {ticket.admin_reply}
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </section>
                            )}
                        </aside>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default HelpCenter;
