export const TOUR_CONFIGS = {
    transactions: {
        page: "transactions",
        steps: [
            {
                target: '[data-tour="tx-add-btn"]',
                onEnter: "tx:close-form",
                title: {
                    th: "ขั้นตอนที่ 1: กดปุ่ม '+ เพิ่ม'",
                    en: "Step 1: Click '+ Add'",
                    vi: "Bước 1: Nhấn nút '+ Thêm'",
                },
                description: {
                    th: "เมื่อต้องการจดรายรับหรือรายจ่ายใหม่ ให้กดที่ปุ่ม '+ เพิ่ม' ตรงนี้ (กด 'ถัดไป' เพื่อดูหน้าต่างฟอร์มเพิ่มรายการจริง!)",
                    en: "Click '+ Add' whenever you want to log a new income or expense. Click 'Next' to open the form and walk through each field!",
                    vi: "Nhấn '+ Thêm' mỗi khi muốn ghi thu/chi mới. Nhấn 'Tiếp theo' để mở biểu mẫu và xem hướng dẫn từng ô nhập!",
                },
            },
            {
                target: '[data-tour="tx-form-type"]',
                onEnter: "tx:open-form",
                title: {
                    th: "ขั้นตอนที่ 2: เลือกประเภทธุรกรรม",
                    en: "Step 2: Choose Transaction Type",
                    vi: "Bước 2: Chọn loại giao dịch",
                },
                description: {
                    th: "ช่องนี้ให้เลือกว่าเป็น 'รายจ่าย' (เงินออก) หรือ 'รายรับ' (เงินเข้า) ระบบจะกรองรายการหมวดหมู่ให้ตรงกับประเภทที่เลือกอัตโนมัติ",
                    en: "Select whether this entry is an 'Expense' (money out) or 'Income' (money in). Available categories update automatically.",
                    vi: "Chọn 'Chi tiêu' (tiền ra) hoặc 'Thu nhập' (tiền vào). Danh sách danh mục bên dưới sẽ tự động lọc tương ứng.",
                },
            },
            {
                target: '[data-tour="tx-form-category"]',
                onEnter: "tx:open-form",
                title: {
                    th: "ขั้นตอนที่ 3: เลือกหมวดหมู่",
                    en: "Step 3: Pick a Category",
                    vi: "Bước 3: Chọn danh mục",
                },
                description: {
                    th: "เลือกหมวดหมู่ของรายการ เช่น ค่าอาหาร ค่าเดินทาง เงินเดือน เพื่อนำไปจัดกลุ่มในกราฟและงบประมาณรายเดือน",
                    en: "Choose a category (e.g., Food, Transport, Salary) so Devo can group it into your charts and monthly budget.",
                    vi: "Chọn danh mục phù hợp (vd: Ăn uống, Đi lại, Lương) để hệ thống thống kê vào biểu đồ và ngân sách tháng.",
                },
            },
            {
                target: '[data-tour="tx-form-payment"]',
                onEnter: "tx:open-form",
                title: {
                    th: "ขั้นตอนที่ 4: เลือกวิธีชำระเงิน",
                    en: "Step 4: Select Payment Method",
                    vi: "Bước 4: Chọn phương thức thanh toán",
                },
                description: {
                    th: "ระบุว่าจ่ายหรือรับผ่านช่องทางไหน เช่น เงินสด โอนเงินผ่านธนาคาร บัตรเครดิต หรืออีวอลเล็ต",
                    en: "Choose how you paid or received the money — Cash, Bank Transfer, Card, or E-Wallet.",
                    vi: "Chọn hình thức thanh toán như Tiền mặt, Chuyển khoản ngân hàng, Thẻ hoặc Ví điện tử.",
                },
            },
            {
                target: '[data-tour="tx-form-amount"]',
                onEnter: "tx:open-form",
                title: {
                    th: "ขั้นตอนที่ 5: กรอกจำนวนเงินและสกุลเงิน",
                    en: "Step 5: Enter Amount & Currency",
                    vi: "Bước 5: Nhập số tiền & loại tiền tệ",
                },
                description: {
                    th: "พิมพ์ตัวเลขจำนวนเงินที่ช่องนี้ หากคุณเปิดใช้หลายสกุลเงิน (ในหน้าตั้งค่า) สามารถเลือกสกุลเงินด้านข้างได้เลย ระบบจะแปลงและแสดงยอดเทียบให้อัตโนมัติ",
                    en: "Enter the exact amount here. If you enabled multiple currencies in Settings, pick the currency beside it — Devo auto-converts it for you.",
                    vi: "Nhập số tiền vào ô này. Nếu bạn đã bật nhiều loại tiền tệ trong Cài đặt, hãy chọn đơn vị tiền bên cạnh — Devo sẽ tự động quy đổi.",
                },
            },
            {
                target: '[data-tour="tx-form-date"]',
                onEnter: "tx:open-form",
                title: {
                    th: "ขั้นตอนที่ 6: เลือกวันที่เกิดรายการ",
                    en: "Step 6: Pick Transaction Date",
                    vi: "Bước 6: Chọn ngày giao dịch",
                },
                description: {
                    th: "ระบบจะตั้งเป็นวันปัจจุบันให้อัตโนมัติ หรือกดเลือกวันย้อนหลังจากปฏิทินได้เลย",
                    en: "Defaults to today automatically, or click the calendar icon to pick any past date.",
                    vi: "Mặc định là ngày hôm nay, hoặc nhấn biểu tượng lịch để chọn ngày khác.",
                },
            },
            {
                target: '[data-tour="tx-form-desc"]',
                onEnter: "tx:open-form",
                title: {
                    th: "ขั้นตอนที่ 7: เพิ่มรายละเอียด / โน้ตช่วยจำ",
                    en: "Step 7: Add Optional Notes",
                    vi: "Bước 7: Thêm ghi chú (tùy chọn)",
                },
                description: {
                    th: "จดบันทึกสั้นๆ เช่น 'กาแฟตอนเช้า' หรือ 'ค่าหอเดือนนี้' เพื่อให้ค้นหาและทบทวนภายหลังได้ง่าย",
                    en: "Jot down a short memo like 'Morning coffee' or 'Monthly rent' to make searching easier later.",
                    vi: "Ghi chú ngắn như 'Cà phê sáng' hoặc 'Tiền phòng tháng này' để dễ tìm lại về sau.",
                },
            },
            {
                target: '[data-tour="tx-form-save"]',
                onEnter: "tx:open-form",
                title: {
                    th: "ขั้นตอนที่ 8: กดปุ่มบันทึก",
                    en: "Step 8: Save Transaction",
                    vi: "Bước 8: Nhấn Lưu giao dịch",
                },
                description: {
                    th: "เมื่อกรอกข้อมูลครบแล้ว กดปุ่มบันทึกสีม่วงตรงนี้ รายการจะถูกบันทึกขึ้นระบบคลาวด์และอัปเดตยอดสรุปทันที!",
                    en: "Once filled in, click Save here. Your entry syncs to the cloud and updates all totals immediately!",
                    vi: "Sau khi điền xong, nhấn Lưu tại đây. Giao dịch sẽ đồng bộ lên đám mây và cập nhật số dư ngay lập tức!",
                },
            },
            {
                target: '[data-tour="tx-summary"]',
                onEnter: "tx:close-form",
                title: {
                    th: "ขั้นตอนที่ 9: ตรวจสอบยอดสรุปและตัวกรอง",
                    en: "Step 9: Track Summary & Totals",
                    vi: "Bước 9: Theo dõi tổng quan tài chính",
                },
                description: {
                    th: "ด้านบนจะสรุปรายรับ รายจ่าย ยอดคงเหลือสุทธิ และอัตราการออมแบบเรียลไทม์ พร้อมแสดงยอดแยกสกุลเงินให้อัตโนมัติครับ",
                    en: "Your Total Income, Expenses, Net Balance, and Savings Rate update live here with per-currency breakdowns.",
                    vi: "Tổng thu nhập, chi tiêu, số dư ròng và tỷ lệ tiết kiệm sẽ tự động cập nhật kèm chi tiết từng loại tiền.",
                },
            },
        ],
    },
    budget: {
        page: "budget",
        steps: [
            {
                target: '[data-tour="budget-month"]',
                onEnter: "budget:close-cat-form",
                title: {
                    th: "ขั้นตอนที่ 1: เลือกเดือนที่ต้องการวางแผน",
                    en: "Step 1: Choose Budget Month",
                    vi: "Bước 1: Chọn tháng lập ngân sách",
                },
                description: {
                    th: "กดลูกศรซ้าย-ขวา หรือคลิกชื่อเดือนเพื่อสลับดูและวางแผนงบประมาณของแต่ละเดือนได้อิสระ",
                    en: "Use the arrows or click the month name to review past months or plan upcoming monthly budgets.",
                    vi: "Dùng mũi tên hoặc nhấn vào tên tháng để xem lại các tháng trước hoặc lập kế hoạch tháng mới.",
                },
            },
            {
                target: '[data-tour="budget-total"]',
                onEnter: "budget:close-cat-form",
                title: {
                    th: "ขั้นตอนที่ 2: กำหนดงบประมาณรวมรายเดือน",
                    en: "Step 2: Set Monthly Total Budget",
                    vi: "Bước 2: Đặt tổng ngân sách tháng",
                },
                description: {
                    th: "ตั้งหรือแก้ไขวงเงินงบประมาณรวมของเดือนนี้ ระบบจะคำนวณยอดใช้จ่ายจริงและยอดคงเหลือให้อัตโนมัติ",
                    en: "Set or edit your overall spending limit for the month. Devo tracks real spending and remaining balance live.",
                    vi: "Thiết lập hoặc sửa tổng hạn mức chi tiêu của tháng. Hệ thống tự động tính số tiền đã chi và còn lại.",
                },
            },
            {
                target: '[data-tour="budget-add-cat-btn"]',
                onEnter: "budget:close-cat-form",
                title: {
                    th: "ขั้นตอนที่ 3: กดเพิ่มงบประมาณรายหมวดหมู่",
                    en: "Step 3: Add Category Budget",
                    vi: "Bước 3: Thêm ngân sách theo danh mục",
                },
                description: {
                    th: "กดปุ่มนี้เพื่อแบ่งเพดานงบให้แต่ละหมวดหมู่ เช่น ค่าอาหาร ค่าเดินทาง (กด 'ถัดไป' เพื่อเปิดดูฟอร์มตั้งค่า!)",
                    en: "Click here to assign spending caps to individual categories like Food or Transport. Click 'Next' to open the form!",
                    vi: "Nhấn vào đây để chia hạn mức cho từng danh mục như Ăn uống, Đi lại. Nhấn 'Tiếp theo' để xem biểu mẫu!",
                },
            },
            {
                target: '[data-tour="budget-cat-form"]',
                onEnter: "budget:open-cat-form",
                title: {
                    th: "ขั้นตอนที่ 4: เลือกหมวดหมู่และระบุวงเงิน",
                    en: "Step 4: Pick Category & Amount",
                    vi: "Bước 4: Chọn danh mục & số tiền",
                },
                description: {
                    th: "เลือกหมวดหมู่รายจ่ายที่ต้องการคุมงบ กรอกจำนวนเงินตามสกุลเงินที่ใช้อยู่ แล้วกดบันทึกได้เลย",
                    en: "Select an expense category, enter its monthly limit in your active currency, and click Save.",
                    vi: "Chọn danh mục chi tiêu cần kiểm soát, nhập hạn mức theo loại tiền đang dùng rồi nhấn Lưu.",
                },
            },
            {
                target: '[data-tour="budget-categories"]',
                onEnter: "budget:close-cat-form",
                title: {
                    th: "ขั้นตอนที่ 5: ติดตามแถบสีแจ้งเตือนแต่ละหมวดหมู่",
                    en: "Step 5: Track Category Progress",
                    vi: "Bước 5: Theo dõi tiến độ từng danh mục",
                },
                description: {
                    th: "ด้านล่างจะแสดงแถบความคืบหน้าของทุกหมวดหมู่ เปลี่ยนสีแจ้งเตือนทันทีเมื่อใช้ใกล้เต็มหรือเกินงบที่ตั้งไว้",
                    en: "Each category shows a live progress bar that changes color when you approach or exceed your limit.",
                    vi: "Mỗi danh mục hiển thị thanh tiến độ trực quan và đổi màu cảnh báo ngay khi sắp vượt hạn mức.",
                },
            },
        ],
    },
    recurring: {
        page: "recurring",
        steps: [
            {
                target: '[data-tour="rec-add-btn"]',
                onEnter: "rec:close-form",
                title: {
                    th: "ขั้นตอนที่ 1: กด '+ เพิ่มรายการประจำ'",
                    en: "Step 1: Click '+ Add Recurring'",
                    vi: "Bước 1: Nhấn '+ Thêm định kỳ'",
                },
                description: {
                    th: "ใช้สร้างรายการที่เกิดซ้ำอัตโนมัติ เช่น เงินเดือน ค่าเช่า หรือค่าอินเทอร์เน็ต (กด 'ถัดไป' เพื่อเปิดดูฟอร์มตั้งค่า!)",
                    en: "Schedule repeating income or bills like salary, rent, or internet. Click 'Next' to preview the setup form!",
                    vi: "Đặt lịch thu/chi tự động như lương, tiền nhà, internet. Nhấn 'Tiếp theo' để xem chi tiết biểu mẫu!",
                },
            },
            {
                target: '[data-tour="rec-form-type"]',
                onEnter: "rec:open-form",
                title: {
                    th: "ขั้นตอนที่ 2: เลือกประเภทและหมวดหมู่",
                    en: "Step 2: Choose Type & Category",
                    vi: "Bước 2: Chọn loại & danh mục",
                },
                description: {
                    th: "เลือกว่าเป็นรายรับหรือรายจ่ายประจำ จากนั้นเลือกหมวดหมู่และวิธีชำระเงินที่ต้องการ",
                    en: "Pick Expense or Income, then select the category and payment method for this recurring rule.",
                    vi: "Chọn Chi tiêu hoặc Thu nhập, sau đó chọn danh mục và phương thức thanh toán tương ứng.",
                },
            },
            {
                target: '[data-tour="rec-form-amount"]',
                onEnter: "rec:open-form",
                title: {
                    th: "ขั้นตอนที่ 3: กรอกจำนวนเงินและสกุลเงิน",
                    en: "Step 3: Enter Amount & Currency",
                    vi: "Bước 3: Nhập số tiền & tiền tệ",
                },
                description: {
                    th: "ใส่ยอดเงินประจำและเลือกสกุลเงินได้เลย ระบบจะแปลงและสร้างรายการให้อัตโนมัติเมื่อถึงกำหนด",
                    en: "Enter the recurring amount and currency. Devo automatically converts and logs it when due.",
                    vi: "Nhập số tiền định kỳ và loại tiền tệ. Hệ thống sẽ tự quy đổi và tạo giao dịch khi đến hạn.",
                },
            },
            {
                target: '[data-tour="rec-form-frequency"]',
                onEnter: "rec:open-form",
                title: {
                    th: "ขั้นตอนที่ 4: ตั้งความถี่และวันที่เริ่ม",
                    en: "Step 4: Set Frequency & Start Date",
                    vi: "Bước 4: Chọn tần suất & ngày bắt đầu",
                },
                description: {
                    th: "เลือกรอบการทำงาน (รายวัน / รายสัปดาห์ / รายเดือน / รายปี) และกำหนดวันเริ่มต้น-สิ้นสุด",
                    en: "Choose how often it repeats (Daily, Weekly, Monthly, Yearly) along with the start and optional end date.",
                    vi: "Chọn chu kỳ lặp lại (Hàng ngày / Tuần / Tháng / Năm) cùng ngày bắt đầu và kết thúc.",
                },
            },
            {
                target: '[data-tour="rec-form-save"]',
                onEnter: "rec:open-form",
                title: {
                    th: "ขั้นตอนที่ 5: บันทึกรายการประจำ",
                    en: "Step 5: Save Recurring Rule",
                    vi: "Bước 5: Lưu giao dịch định kỳ",
                },
                description: {
                    th: "กดบันทึกตรงนี้เพื่อเปิดใช้งานอัตโนมัติ คุณสามารถกลับมาปิดพักชั่วคราวหรือแก้ไขได้ตลอดเวลา",
                    en: "Click Save to activate automatic generation. You can pause, edit, or delete it anytime.",
                    vi: "Nhấn Lưu để kích hoạt tự động tạo giao dịch. Bạn có thể tạm dừng hoặc chỉnh sửa bất cứ lúc nào.",
                },
            },
            {
                target: '[data-tour="rec-stats"]',
                onEnter: "rec:close-form",
                title: {
                    th: "ขั้นตอนที่ 6: ติดตามสถานะรายการประจำ",
                    en: "Step 6: Monitor Active Rules",
                    vi: "Bước 6: Theo dõi trạng thái định kỳ",
                },
                description: {
                    th: "ดูจำนวนรายการทั้งหมด รายการที่เปิดใช้งานอยู่ และรายการที่พักไว้ได้ทันทีจากแถบสรุปด้านบนนี้",
                    en: "Check total rules, active automated schedules, and paused entries right from this summary bar.",
                    vi: "Xem tổng số lịch định kỳ, số mục đang hoạt động và số mục tạm dừng ngay tại thanh này.",
                },
            },
        ],
    },
    "smart-analysis": {
        page: "smart-analysis",
        steps: [
            {
                target: '[data-tour="analysis-period"]',
                title: {
                    th: "ขั้นตอนที่ 1: เลือกช่วงวันที่ต้องการวิเคราะห์",
                    en: "Step 1: Select Date Range",
                    vi: "Bước 1: Chọn khoảng thời gian phân tích",
                },
                description: {
                    th: "กำหนดวันเริ่มต้นและวันสิ้นสุดเพื่อวิเคราะห์แนวโน้มรายรับ-รายจ่ายในช่วงเวลาที่ต้องการ",
                    en: "Pick your start and end dates to analyze income and spending trends over any period.",
                    vi: "Chọn ngày bắt đầu và kết thúc để phân tích xu hướng thu chi trong khoảng thời gian mong muốn.",
                },
            },
            {
                target: '[data-tour="analysis-kpis"]',
                title: {
                    th: "ขั้นตอนที่ 2: ดูตัวชี้วัดสุขภาพการเงิน",
                    en: "Step 2: Review Financial KPIs",
                    vi: "Bước 2: Xem chỉ số sức khỏe tài chính",
                },
                description: {
                    th: "ดูยอดรายรับรวม รายจ่ายรวม ยอดคงเหลือ และอัตราการออมในช่วงเวลาที่เลือกได้ทันที",
                    en: "Review Total Income, Expenses, Net Balance, and Savings Rate for the selected timeframe.",
                    vi: "Xem nhanh Tổng thu nhập, Tổng chi tiêu, Số dư ròng và Tỷ lệ tiết kiệm của giai đoạn đã chọn.",
                },
            },
            {
                target: '[data-tour="analysis-insights"]',
                title: {
                    th: "ขั้นตอนที่ 3: วิเคราะห์หมวดหมู่ใช้จ่ายสูงสุด",
                    en: "Step 3: Top Spending Categories",
                    vi: "Bước 3: Danh mục chi tiêu nhiều nhất",
                },
                description: {
                    th: "ระบบจะจัดอันดับหมวดหมู่ที่ใช้เงินเยอะที่สุดพร้อมสัดส่วนเปอร์เซ็นต์และยอดแยกสกุลเงิน ช่วยวางแผนประหยัดได้ตรงจุด",
                    en: "See which categories take the largest share of your spending, with percentages and original currency totals.",
                    vi: "Xem các danh mục tốn kém nhất kèm tỷ lệ phần trăm và tổng theo từng loại tiền để tối ưu chi tiêu.",
                },
            },
        ],
    },
    "savings-goals": {
        page: "savings-goals",
        steps: [
            {
                target: '[data-tour="goals-add-btn"]',
                onEnter: "goals:close-form",
                title: {
                    th: "ขั้นตอนที่ 1: กดปุ่มสร้างเป้าหมายการออม",
                    en: "Step 1: Click '+ Add Goal'",
                    vi: "Bước 1: Nhấn '+ Thêm mục tiêu'",
                },
                description: {
                    th: "อยากเก็บเงินซื้อของ เที่ยว หรือสำรองฉุกเฉิน? กดปุ่มนี้เพื่อเริ่มสร้างเป้าหมายใหม่ (กด 'ถัดไป' เพื่อดูฟอร์มจริง!)",
                    en: "Saving for a trip, laptop, or emergency fund? Click here to create a goal. Click 'Next' to open the form!",
                    vi: "Muốn tiết kiệm mua đồ, du lịch hay quỹ dự phòng? Nhấn vào đây để tạo mục tiêu mới!",
                },
            },
            {
                target: '[data-tour="goals-form-name"]',
                onEnter: "goals:open-form",
                title: {
                    th: "ขั้นตอนที่ 2: ตั้งชื่อเป้าหมาย",
                    en: "Step 2: Name Your Goal",
                    vi: "Bước 2: Đặt tên mục tiêu",
                },
                description: {
                    th: "ตั้งชื่อเป้าหมายที่ต้องการ เช่น 'ทริปญี่ปุ่น', 'ซื้อแล็ปท็อปใหม่' หรือ 'เงินสำรอง 6 เดือน'",
                    en: "Give your savings goal a clear name like 'Japan Trip', 'New Laptop', or 'Emergency Fund'.",
                    vi: "Đặt tên rõ ràng cho mục tiêu như 'Du lịch Đà Lạt', 'Mua laptop mới' hoặc 'Quỹ dự phòng'.",
                },
            },
            {
                target: '[data-tour="goals-form-target"]',
                onEnter: "goals:open-form",
                title: {
                    th: "ขั้นตอนที่ 3: กำหนดยอดเงินเป้าหมายและสกุลเงิน",
                    en: "Step 3: Target Amount & Currency",
                    vi: "Bước 3: Số tiền mục tiêu & tiền tệ",
                },
                description: {
                    th: "กรอกจำนวนเงินที่ต้องการเก็บให้ครบ พร้อมเลือกสกุลเงินของเป้าหมาย และสามารถใส่ยอดเงินที่มีอยู่แล้วในช่องถัดไปได้",
                    en: "Enter how much you want to save and choose its currency. You can also enter any starting amount you already saved.",
                    vi: "Nhập số tiền cần đạt và chọn loại tiền tệ. Bạn cũng có thể nhập số tiền đã có sẵn ở ô bên cạnh.",
                },
            },
            {
                target: '[data-tour="goals-form-date"]',
                onEnter: "goals:open-form",
                title: {
                    th: "ขั้นตอนที่ 4: เลือกวันที่ตั้งเป้า (ไม่บังคับ)",
                    en: "Step 4: Target Date (Optional)",
                    vi: "Bước 4: Chọn ngày hoàn thành (tùy chọn)",
                },
                description: {
                    th: "กำหนดวันที่อยากเก็บให้ครบ เพื่อใช้เป็นแรงกระตุ้นและดูว่าเหลือเวลาอีกกี่วัน",
                    en: "Set a target deadline so Devo can help you stay on pace.",
                    vi: "Đặt ngày dự kiến hoàn thành để theo dõi tiến độ dễ dàng hơn.",
                },
            },
            {
                target: '[data-tour="goals-form-icon"]',
                onEnter: "goals:open-form",
                title: {
                    th: "ขั้นตอนที่ 5: เลือกไอคอนประจำเป้าหมาย",
                    en: "Step 5: Pick a Goal Icon",
                    vi: "Bước 5: Chọn biểu tượng mục tiêu",
                },
                description: {
                    th: "เลือกอิโมจิน่ารักๆ หรือพิมพ์อิโมจิเองเพื่อให้การ์ดเป้าหมายของคุณดูโดดเด่นและจำง่าย",
                    en: "Pick a preset emoji or type your own so your goal card stands out at a glance.",
                    vi: "Chọn emoji có sẵn hoặc tự nhập để thẻ mục tiêu nổi bật và dễ nhận diện.",
                },
            },
            {
                target: '[data-tour="goals-form-save"]',
                onEnter: "goals:open-form",
                title: {
                    th: "ขั้นตอนที่ 6: กดบันทึกเป้าหมาย",
                    en: "Step 6: Save Your Goal",
                    vi: "Bước 6: Lưu mục tiêu tiết kiệm",
                },
                description: {
                    th: "กดบันทึกเพื่อสร้างการ์ดเป้าหมาย จากนั้นคุณสามารถกดเติมเงินออมเพิ่มและดูเปอร์เซ็นต์ความคืบหน้าได้ตลอดเวลา",
                    en: "Click Save to create your goal card — then add deposits anytime and watch your progress bar fill up!",
                    vi: "Nhấn Lưu để tạo mục tiêu — sau đó bạn có thể nạp thêm tiền tiết kiệm và xem phần trăm hoàn thành bất kỳ lúc nào!",
                },
            },
            {
                target: '[data-tour="goals-summary"]',
                onEnter: "goals:close-form",
                title: {
                    th: "ขั้นตอนที่ 7: ดูภาพรวมเงินออมทั้งหมด",
                    en: "Step 7: Track Total Savings",
                    vi: "Bước 7: Theo dõi tổng tiền tiết kiệm",
                },
                description: {
                    th: "แถบสรุปด้านบนจะรวมยอดเงินที่ออมได้แล้ว ยอดเป้าหมายรวม และจำนวนเป้าหมายที่ทำสำเร็จให้อัตโนมัติครับ",
                    en: "This bar totals all money saved across goals, combined targets, and completed milestones automatically.",
                    vi: "Thanh này tự động tổng hợp toàn bộ tiền đã tiết kiệm, tổng mục tiêu và số mục tiêu đã hoàn thành.",
                },
            },
        ],
    },
    categories: {
        page: "categories",
        steps: [
            {
                target: '[data-tour="cat-add-btn"]',
                onEnter: "cat:close-form",
                title: {
                    th: "ขั้นตอนที่ 1: กดปุ่ม '+ เพิ่ม' เพื่อสร้างหมวดหมู่",
                    en: "Step 1: Click '+ Add' to Create Category",
                    vi: "Bước 1: Nhấn '+ Thêm' để tạo danh mục",
                },
                description: {
                    th: "สร้างหมวดหมู่รายรับ-รายจ่ายได้เองตามไลฟ์สไตล์ เช่น กาแฟ สัตว์เลี้ยง หรือรายได้เสริม (กด 'ถัดไป' เพื่อเปิดดูฟอร์ม!)",
                    en: "Create custom income or expense categories tailored to your life (e.g., Coffee, Pets, Freelance). Click 'Next' to see the form!",
                    vi: "Tự tạo danh mục thu/chi theo thói quen cá nhân (Cà phê, Thú cưng, Làm thêm...). Nhấn 'Tiếp theo' để xem biểu mẫu!",
                },
            },
            {
                target: '[data-tour="cat-form-name"]',
                onEnter: "cat:open-form",
                title: {
                    th: "ขั้นตอนที่ 2: ตั้งชื่อหมวดหมู่",
                    en: "Step 2: Enter Category Name",
                    vi: "Bước 2: Nhập tên danh mục",
                },
                description: {
                    th: "พิมพ์ชื่อหมวดหมู่ที่ต้องการ เช่น 'ค่าอาหาร', 'ค่าหอพัก' หรือ 'เงินเดือน'",
                    en: "Type a clear name such as 'Food & Dining', 'Rent', or 'Salary'.",
                    vi: "Nhập tên dễ nhớ như 'Ăn uống', 'Tiền phòng' hoặc 'Lương chính'.",
                },
            },
            {
                target: '[data-tour="cat-form-type"]',
                onEnter: "cat:open-form",
                title: {
                    th: "ขั้นตอนที่ 3: เลือกประเภท (รายรับ / รายจ่าย)",
                    en: "Step 3: Choose Category Type",
                    vi: "Bước 3: Chọn loại (Thu nhập / Chi tiêu)",
                },
                description: {
                    th: "กำหนดให้ชัดว่าเป็นหมวดหมู่ฝั่ง 'รายรับ' หรือ 'รายจ่าย' เพื่อให้ไปโผล่ถูกฝั่งเวลาจดรายการธุรกรรม",
                    en: "Mark it as Income or Expense so it appears in the right dropdown when recording transactions.",
                    vi: "Chọn đúng loại Thu nhập hoặc Chi tiêu để hiển thị chính xác khi bạn ghi chép giao dịch.",
                },
            },
            {
                target: '[data-tour="cat-form-icon"]',
                onEnter: "cat:open-form",
                title: {
                    th: "ขั้นตอนที่ 4: เลือกสีและไอคอน",
                    en: "Step 4: Customize Color & Icon",
                    vi: "Bước 4: Chọn màu sắc & biểu tượng",
                },
                description: {
                    th: "เลือกสีประจำกราฟและอิโมจิประจำหมวดหมู่ เพื่อให้ดูกราฟวงกลมในหน้าแดชบอร์ดแยกแยะได้ง่ายขึ้น",
                    en: "Pick a chart color and emoji icon so your dashboard doughnut chart is easy to read at a glance.",
                    vi: "Chọn màu biểu đồ và emoji riêng giúp biểu đồ tròn trên trang Tổng quan trực quan và dễ nhìn hơn.",
                },
            },
            {
                target: '[data-tour="cat-form-save"]',
                onEnter: "cat:open-form",
                title: {
                    th: "ขั้นตอนที่ 5: กดบันทึกหมวดหมู่",
                    en: "Step 5: Save Category",
                    vi: "Bước 5: Lưu danh mục",
                },
                description: {
                    th: "กดบันทึกเพื่อเริ่มใช้งานได้ทันที หมวดหมู่ใหม่จะไปปรากฏในหน้าธุรกรรม งบประมาณ และรายการประจำโดยอัตโนมัติ",
                    en: "Click Save — your new category becomes immediately available in Transactions, Budgets, and Recurring rules.",
                    vi: "Nhấn Lưu để sử dụng ngay trong trang Giao dịch, Ngân sách và Giao dịch định kỳ.",
                },
            },
            {
                target: '[data-tour="cat-toolbar"]',
                onEnter: "cat:close-form",
                title: {
                    th: "ขั้นตอนที่ 6: ค้นหาและจัดการสถานะหมวดหมู่",
                    en: "Step 6: Search & Manage Categories",
                    vi: "Bước 6: Tìm kiếm & quản lý danh mục",
                },
                description: {
                    th: "ใช้ช่องค้นหาและตัวกรองตรงนี้เพื่อหาหมวดหมู่ และสามารถกดแก้ไข ปิดใช้งานชั่วคราว หรือลบได้จากการ์ดด้านล่างครับ",
                    en: "Search or filter by type and status here, and edit, deactivate, or delete any category from the list below.",
                    vi: "Tìm kiếm hoặc lọc theo loại/trạng thái tại đây, và chỉnh sửa, tạm ẩn hoặc xóa ở danh sách bên dưới.",
                },
            },
        ],
    },
};

export const TOUR_UI_TEXT = {
    th: {
        stepLabel: "ขั้นตอน",
        of: "จาก",
        skip: "ข้าม",
        prev: "ย้อนกลับ",
        next: "ถัดไป",
        finish: "เสร็จสิ้น",
        close: "ปิดคู่มือ",
        guideBadge: "โหมดแนะนำการใช้งาน",
    },
    en: {
        stepLabel: "Step",
        of: "of",
        skip: "Skip",
        prev: "Back",
        next: "Next",
        finish: "Got it!",
        close: "Close guide",
        guideBadge: "Interactive Guide",
    },
    vi: {
        stepLabel: "Bước",
        of: "/",
        skip: "Bỏ qua",
        prev: "Quay lại",
        next: "Tiếp theo",
        finish: "Hoàn tất",
        close: "Đóng hướng dẫn",
        guideBadge: "Hướng dẫn tương tác",
    },
};
