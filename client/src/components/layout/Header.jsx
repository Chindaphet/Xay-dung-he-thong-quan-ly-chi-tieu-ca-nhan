
import {
    Menu,
    X,
    CalendarDays,
    Sun,
    Moon,
    Bell,
    ChevronDown,
    UserRound,
    Settings,
    LogOut,
    AlertTriangle,
    Target,
    Repeat,
    MessageSquareText,
    ArrowLeftRight,
    CheckCircle2,
    RefreshCw,
} from "lucide-react";
import {
    getSettings,
    updateSettings,
    getLiveNotifications,
} from "../../services/api";
import { useCallback, useEffect, useRef, useState } from "react";
import useLanguage from "../../hooks/useLanguage";
import useCurrency from "../../hooks/useCurrency";
import { useTheme } from "../../contexts/ThemeContext";

const READ_NOTIFICATIONS_KEY = "devo-read-notifications-v2";
const DISMISSED_NOTIFICATIONS_KEY = "devo-dismissed-notifications-v2";

const getDismissedIds = () => {
    try {
        const raw = localStorage.getItem(DISMISSED_NOTIFICATIONS_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
        return new Set();
    }
};

const saveDismissedIds = (idsSet) => {
    try {
        localStorage.setItem(
            DISMISSED_NOTIFICATIONS_KEY,
            JSON.stringify(Array.from(idsSet).slice(-150))
        );
    } catch {
        // Ignore storage errors
    }
};

const NOTIFICATION_COPY = {
    th: {
        liveSubtitle: "อัปเดตจากข้อมูลจริงของคุณ",
        liveFooter: "คลิกที่รายการเพื่อเปิดดูหน้านั้นทันที",
        clearAll: "ล้างทั้งหมด",
        dismiss: "ลบการแจ้งเตือนนี้",
        loading: "กำลังโหลดการแจ้งเตือน...",
        emptyHint: "ยังไม่มีการแจ้งเตือนใหม่ ทุกอย่างเรียบร้อยดี!",
        justNow: "เมื่อสักครู่",
        minsAgo: (m) => `${m} นาทีที่แล้ว`,
        hoursAgo: (h) => `${h} ชม. ที่แล้ว`,
        daysAgo: (d) => `${d} วันที่แล้ว`,
        budgetExceededTitle: "เกินงบประมาณรายเดือนแล้ว!",
        budgetExceededMsg: (pct) => `คุณใช้จ่ายไป ${pct}% ของงบเดือนนี้แล้ว`,
        budgetWarningTitle: "ใกล้ถึงวงเงินงบประมาณ",
        budgetWarningMsg: (pct) => `ใช้จ่ายไปแล้ว ${pct}% ของงบประมาณเดือนนี้`,
        supportReplyTitle: "ฝ่ายสนับสนุนตอบกลับแล้ว",
        goalDoneTitle: "ยินดีด้วย! ออมครบเป้าหมายแล้ว",
        goalDoneMsg: (name) => `เป้าหมาย "${name}" บรรลุ 100% เรียบร้อย`,
        goalNearTitle: "เป้าหมายการออมใกล้สำเร็จแล้ว",
        goalNearMsg: (name, pct) => `"${name}" คืบหน้าไปแล้ว ${pct}%`,
        recurringTitle: "รายการประจำอัตโนมัติกำลังทำงาน",
        recurringMsg: (count) => `มี ${count} รายการประจำที่ตั้งเวลาไว้`,
        latestTxTitle: "รายการธุรกรรมล่าสุด",
        incomeLabel: "รายรับ",
        expenseLabel: "รายจ่าย",
    },
    en: {
        liveSubtitle: "Live updates from your account",
        liveFooter: "Click any alert to jump straight to that page",
        clearAll: "Clear all",
        dismiss: "Dismiss notification",
        loading: "Loading notifications...",
        emptyHint: "You're all caught up! No new alerts right now.",
        justNow: "Just now",
        minsAgo: (m) => `${m}m ago`,
        hoursAgo: (h) => `${h}h ago`,
        daysAgo: (d) => `${d}d ago`,
        budgetExceededTitle: "Monthly Budget Exceeded!",
        budgetExceededMsg: (pct) => `You have spent ${pct}% of this month's budget.`,
        budgetWarningTitle: "Approaching Budget Limit",
        budgetWarningMsg: (pct) => `You have used ${pct}% of this month's budget.`,
        supportReplyTitle: "Support Replied to Your Ticket",
        goalDoneTitle: "Savings Goal Reached!",
        goalDoneMsg: (name) => `"${name}" has reached 100% of its target.`,
        goalNearTitle: "Almost at Your Savings Goal",
        goalNearMsg: (name, pct) => `"${name}" is now ${pct}% complete.`,
        recurringTitle: "Active Recurring Rules",
        recurringMsg: (count) => `${count} scheduled rule(s) running automatically.`,
        latestTxTitle: "Latest Transaction Recorded",
        incomeLabel: "Income",
        expenseLabel: "Expense",
    },
    vi: {
        liveSubtitle: "Cập nhật trực tiếp từ dữ liệu thật",
        liveFooter: "Nhấn vào thông báo để mở trang tương ứng",
        clearAll: "Xóa tất cả",
        dismiss: "Xóa thông báo này",
        loading: "Đang tải thông báo...",
        emptyHint: "Không có thông báo mới. Mọi thứ đều ổn!",
        justNow: "Vừa xong",
        minsAgo: (m) => `${m} phút trước`,
        hoursAgo: (h) => `${h} giờ trước`,
        daysAgo: (d) => `${d} ngày trước`,
        budgetExceededTitle: "Đã vượt ngân sách tháng!",
        budgetExceededMsg: (pct) => `Bạn đã chi ${pct}% ngân sách tháng này.`,
        budgetWarningTitle: "Sắp chạm hạn mức ngân sách",
        budgetWarningMsg: (pct) => `Bạn đã sử dụng ${pct}% ngân sách tháng này.`,
        supportReplyTitle: "Hỗ trợ đã phản hồi yêu cầu",
        goalDoneTitle: "Hoàn thành mục tiêu tiết kiệm!",
        goalDoneMsg: (name) => `Mục tiêu "${name}" đã đạt 100%.`,
        goalNearTitle: "Sắp đạt mục tiêu tiết kiệm",
        goalNearMsg: (name, pct) => `"${name}" đã hoàn thành ${pct}%.`,
        recurringTitle: "Giao dịch định kỳ đang hoạt động",
        recurringMsg: (count) => `Đang có ${count} lịch tự động chạy.`,
        latestTxTitle: "Giao dịch gần nhất",
        incomeLabel: "Thu nhập",
        expenseLabel: "Chi tiêu",
    },
};

const formatRelativeTime = (timestamp, copy) => {
    if (!timestamp) return copy.justNow;
    const diffMs = Math.max(0, Date.now() - new Date(timestamp).getTime());
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return copy.justNow;
    if (mins < 60) return copy.minsAgo(mins);
    const hours = Math.floor(mins / 60);
    if (hours < 24) return copy.hoursAgo(hours);
    const days = Math.floor(hours / 24);
    return copy.daysAgo(days);
};

const getInitialReadIds = () => {
    try {
        const raw = localStorage.getItem(READ_NOTIFICATIONS_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
        return new Set();
    }
};

const saveReadIds = (idsSet) => {
    try {
        localStorage.setItem(
            READ_NOTIFICATIONS_KEY,
            JSON.stringify(Array.from(idsSet).slice(-100))
        );
    } catch {
        // Ignore storage errors
    }
};

function Header({
    title = "Dashboard",
    subtitle = "Here's your financial overview.",
    user,
    onToggleSidebar,
    isSidebarOpen = false,
    onNavigate,
    onLogout,
}) {
    const { t, language, changeLanguage } = useLanguage();
    const { formatWithConversion } = useCurrency();
    const { theme, setTheme } = useTheme();
    const [activeDropdown, setActiveDropdown] = useState(null);
    const [notifications, setNotifications] = useState([]);
    const [notificationsLoading, setNotificationsLoading] = useState(false);

    const notifCopy = NOTIFICATION_COPY[language] || NOTIFICATION_COPY.en;

    const loadNotifications = useCallback(async (forceRefresh = false) => {
        if (!user) return;
        setNotificationsLoading(true);
        try {
            const res = await getLiveNotifications({ forceRefresh });
            const readIds = getInitialReadIds();
            const dismissedIds = getDismissedIds();
            const items = (res?.data || [])
                .filter((item) => !dismissedIds.has(item.id))
                .map((item) => ({
                    ...item,
                    read: readIds.has(item.id),
                }));
            setNotifications(items);
        } catch {
            // Keep existing notifications silently
        } finally {
            setNotificationsLoading(false);
        }
    }, [user]);

    useEffect(() => {
        if (!user) return undefined;
        let cancelled = false;
        getLiveNotifications({ forceRefresh: false })
            .then((res) => {
                if (cancelled) return;
                const readIds = getInitialReadIds();
                const dismissedIds = getDismissedIds();
                const items = (res?.data || [])
                    .filter((item) => !dismissedIds.has(item.id))
                    .map((item) => ({
                        ...item,
                        read: readIds.has(item.id),
                    }));
                setNotifications(items);
            })
            .catch(() => {});
        return () => {
            cancelled = true;
        };
    }, [user]);

    const headerActionsRef = useRef(null);
    const profileTriggerRef = useRef(null);
    const languageTriggerRef = useRef(null);
    const notificationTriggerRef = useRef(null);

    const unreadCount = notifications.filter(
        (notification) => !notification.read
    ).length;

    const localeMap = { vi: "vi-VN", th: "th-TH", en: "en-US" };
    const today = new Intl.DateTimeFormat(
        localeMap[language] || "en-US",
        {
            day: "2-digit",
            month: "long",
            year: "numeric",
        }
    ).format(new Date());

    const username = user?.username || "User";
    const [failedAvatarUrl, setFailedAvatarUrl] = useState(null);

    useEffect(() => {
        if (!activeDropdown) {
            return undefined;
        }

        const handleOutsideClick = (event) => {
            if (
                headerActionsRef.current &&
                !headerActionsRef.current.contains(event.target)
            ) {
                setActiveDropdown(null);
            }
        };

        const handleEscape = (event) => {
            if (event.key === "Escape") {
                setActiveDropdown(null);

                if (activeDropdown === "profile") {
                    profileTriggerRef.current?.focus();
                } else if (activeDropdown === "language") {
                    languageTriggerRef.current?.focus();
                } else {
                    notificationTriggerRef.current?.focus();
                }
            }
        };

        const handleScroll = (event) => {
            if (
                headerActionsRef.current &&
                headerActionsRef.current.contains(event.target)
            ) {
                return;
            }
            setActiveDropdown(null);
        };

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);
        window.addEventListener("scroll", handleScroll, true);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscape);
            window.removeEventListener("scroll", handleScroll, true);
        };
    }, [activeDropdown]);

    const toggleDropdown = (dropdown) => {
        setActiveDropdown((previous) =>
            previous === dropdown ? null : dropdown
        );
    };

    const closeDropdown = () => {
        setActiveDropdown(null);
    };

    const handleProfileNavigation = (pageId) => {
        closeDropdown();
        onNavigate?.(pageId);
    };

    const handleLogout = () => {
        closeDropdown();
        onLogout?.();
    };

    const handleThemeToggle = async () => {
        const nextTheme = theme === "light" ? "dark" : "light";
        setTheme(nextTheme);

        try {
            const result = await getSettings();
            const settings = result?.data?.settings;

            await updateSettings({
                theme: nextTheme,
                currency: settings?.currency || "VND",
                numberFormat: settings?.number_format || "vi-VN",
            });
        } catch (error) {
            console.error("Failed to update theme:", error);
        }
    };

    const handleNotificationClick = (notification) => {
        const readIds = getInitialReadIds();
        readIds.add(notification.id);
        saveReadIds(readIds);

        setNotifications((previous) =>
            previous.map((item) =>
                item.id === notification.id ? { ...item, read: true } : item
            )
        );
        closeDropdown();
        if (notification.page) {
            onNavigate?.(notification.page);
        }
    };

    const handleMarkAllAsRead = () => {
        const readIds = getInitialReadIds();
        notifications.forEach((item) => readIds.add(item.id));
        saveReadIds(readIds);

        setNotifications((previous) =>
            previous.map((notification) => ({
                ...notification,
                read: true,
            }));
            saveReadIds(next);
            return next;
        });
    };

    const handleDismissNotification = (event, notificationId) => {
        event.stopPropagation();
        const dismissedIds = getDismissedIds();
        dismissedIds.add(notificationId);
        saveDismissedIds(dismissedIds);
        setNotifications((previous) =>
            previous.filter((item) => item.id !== notificationId)
        );
    };

    const handleClearAllNotifications = () => {
        const dismissedIds = getDismissedIds();
        notifications.forEach((item) => dismissedIds.add(item.id));
        saveDismissedIds(dismissedIds);
        setNotifications([]);
    };

    const renderNotificationText = (item) => {
        const m = item.meta || {};
        switch (item.kind) {
            case "budget_exceeded":
                return {
                    title: notifCopy.budgetExceededTitle,
                    message: notifCopy.budgetExceededMsg(m.pct),
                    Icon: AlertTriangle,
                };
            case "budget_warning":
                return {
                    title: notifCopy.budgetWarningTitle,
                    message: notifCopy.budgetWarningMsg(m.pct),
                    Icon: AlertTriangle,
                };
            case "support_reply":
                return {
                    title: notifCopy.supportReplyTitle,
                    message: `${m.subject}: ${m.reply}`,
                    Icon: MessageSquareText,
                };
            case "goal_completed":
                return {
                    title: notifCopy.goalDoneTitle,
                    message: notifCopy.goalDoneMsg(m.name),
                    Icon: CheckCircle2,
                };
            case "goal_near":
                return {
                    title: notifCopy.goalNearTitle,
                    message: notifCopy.goalNearMsg(m.name, m.pct),
                    Icon: Target,
                };
            case "recurring_active":
                return {
                    title: notifCopy.recurringTitle,
                    message: notifCopy.recurringMsg(m.count),
                    Icon: Repeat,
                };
            case "latest_transaction": {
                const sign = m.type === "income" ? "+" : "-";
                const formatted = formatWithConversion(
                    m.originalAmount,
                    m.originalCurrency,
                    m.amount
                );
                const label =
                    m.description ||
                    m.categoryName ||
                    (m.type === "income"
                        ? notifCopy.incomeLabel
                        : notifCopy.expenseLabel);
                return {
                    title: notifCopy.latestTxTitle,
                    message: `${label} (${sign}${formatted})`,
                    Icon: ArrowLeftRight,
                };
            }
            default:
                return { title: "", message: "", Icon: Bell };
        }
    };

    const handleProfileMenuKeyDown = (event) => {
        const menu = event.currentTarget;
        const items = Array.from(
            menu.querySelectorAll('[role="menuitem"]')
        );

        const currentIndex = items.indexOf(document.activeElement);

        let nextIndex = currentIndex;

        switch (event.key) {
            case "ArrowDown":
                event.preventDefault();
                nextIndex = (currentIndex + 1) % items.length;
                break;

            case "ArrowUp":
                event.preventDefault();
                nextIndex =
                    (currentIndex - 1 + items.length) % items.length;
                break;

            case "Home":
                event.preventDefault();
                nextIndex = 0;
                break;

            case "End":
                event.preventDefault();
                nextIndex = items.length - 1;
                break;

            default:
                return;
        }

        items[nextIndex]?.focus();
    };

    return (
        <header className="dashboard-header">
            <div className="header-heading">
                <button
                    type="button"
                    className="sidebar-toggle-button"
                    onClick={onToggleSidebar}
                    aria-label={
                        isSidebarOpen
                            ? t("sidebar.closeNavigation")
                            : t("sidebar.openNavigation")
                    }
                    aria-expanded={isSidebarOpen}
                    aria-controls="main-sidebar"
                    title={
                        isSidebarOpen
                            ? t("sidebar.closeNavigation")
                            : t("sidebar.openNavigation")
                    }
                >
                    {isSidebarOpen ? (
                        <X size={20} strokeWidth={1.8} aria-hidden="true" />
                    ) : (
                        <Menu size={20} strokeWidth={1.8} aria-hidden="true" />
                    )}
                </button>

                <div>
                    <h1>{title}</h1>
                    <p>{subtitle}</p>
                </div>
            </div>
            <div className="header-actions" ref={headerActionsRef}>
            <div className="header-date">
                <span className="header-date-icon">
                    <CalendarDays size={18} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <span>{today}</span>
            </div>
                {/* Language Switcher */}
                <div className="header-language-dropdown">
                    <button
                        ref={languageTriggerRef}
                        type="button"
                        className="header-language-trigger"
                        onClick={() => toggleDropdown("language")}
                        aria-expanded={activeDropdown === "language"}
                        aria-haspopup="menu"
                        aria-label={t("header.language")}
                        title={t("header.language")}
                    >
                        {language.toUpperCase()}
                    </button>

                    {activeDropdown === "language" && (
                        <div
                            className="header-language-menu"
                            role="menu"
                            aria-label={t("header.language")}
                        >
                            <button
                                type="button"
                                role="menuitemradio"
                                aria-checked={language === "en"}
                                className={`header-language-option ${
                                    language === "en" ? "active" : ""
                                }`}
                                onClick={() => {
                                    changeLanguage("en");
                                    setActiveDropdown(null);
                                }}
                            >
                                <span className="header-language-circle">EN</span>
                                <span>{t("header.english")}</span>
                            </button>

                            <button
                                type="button"
                                role="menuitemradio"
                                aria-checked={language === "vi"}
                                className={`header-language-option ${
                                    language === "vi" ? "active" : ""
                                }`}
                                onClick={() => {
                                    changeLanguage("vi");
                                    setActiveDropdown(null);
                                }}
                            >
                                <span className="header-language-circle">VI</span>
                                <span>{t("header.vietnamese")}</span>
                            </button>

                            <button
                                type="button"
                                role="menuitemradio"
                                aria-checked={language === "th"}
                                className={`header-language-option ${
                                    language === "th" ? "active" : ""
                                }`}
                                onClick={() => {
                                    changeLanguage("th");
                                    setActiveDropdown(null);
                                }}
                            >
                                <span className="header-language-circle">TH</span>
                                <span>{t("header.thai")}</span>
                            </button>
                        </div>
                    )}
                </div>

                {/* Theme Switcher */}
                <button
                    type="button"
                    className="header-theme-button"
                    onClick={handleThemeToggle}
                    aria-label={
                        theme === "light"
                            ? t("header.switchToDark")
                            : t("header.switchToLight")
                    }
                    title={
                        theme === "light"
                            ? t("header.switchToDark")
                            : t("header.switchToLight")
                    }
                >
                    {theme === "light" ? (
                        <Moon size={19} strokeWidth={1.8} aria-hidden="true" />
                    ) : (
                        <Sun size={19} strokeWidth={1.8} aria-hidden="true" />
                    )}
                </button>

                {/* Notification Dropdown */}
                <div className="header-notification-wrapper">
                    <button
                        ref={notificationTriggerRef}
                        type="button"
                        className="notification-button"
                        onClick={() => {
                            const willOpen = activeDropdown !== "notifications";
                            toggleDropdown("notifications");
                            if (willOpen) {
                                loadNotifications(true);
                            }
                        }}
                        aria-label={t("header.notifications")}
                        aria-haspopup="dialog"
                        aria-expanded={
                            activeDropdown === "notifications"
                        }
                        title={t("header.notifications")}
                    >
                        <Bell size={19} strokeWidth={1.8} aria-hidden="true" />
                        {unreadCount > 0 && (
                            <span className="notification-badge" aria-hidden="true">
                                {unreadCount > 9 ? "9+" : unreadCount}
                            </span>
                        )}
                    </button>

                    {activeDropdown === "notifications" && (
                        <section
                            className="header-notification-menu"
                            role="dialog"
                            aria-label={t("header.notifications")}
                        >
                            <div className="notification-menu-header">
                                <div>
                                    <h3>
                                        {t("header.notifications")}
                                    </h3>
                                    <span>
                                        {notifCopy.liveSubtitle}
                                    </span>
                                </div>

                                <div className="notification-header-actions">
                                    <button
                                        type="button"
                                        className="notification-refresh-btn"
                                        onClick={() => loadNotifications(true)}
                                        disabled={notificationsLoading}
                                        aria-label="Refresh notifications"
                                    >
                                        <RefreshCw
                                            size={14}
                                            className={notificationsLoading ? "spin" : ""}
                                        />
                                    </button>
                                    {unreadCount > 0 && (
                                        <button
                                            type="button"
                                            className="notification-mark-all"
                                            onClick={handleMarkAllAsRead}
                                        >
                                            {t("header.markAllAsRead")}
                                        </button>
                                    )}
                                    {notifications.length > 0 && (
                                        <button
                                            type="button"
                                            className="notification-clear-all"
                                            onClick={handleClearAllNotifications}
                                        >
                                            {notifCopy.clearAll}
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div className="notification-list">
                                {notificationsLoading && notifications.length === 0 ? (
                                    <div className="notification-empty">
                                        <p>{notifCopy.loading}</p>
                                    </div>
                                ) : notifications.length > 0 ? (
                                    notifications.map((notification) => {
                                        const { title: nTitle, message: nMessage, Icon } =
                                            renderNotificationText(notification);
                                        return (
                                            <button
                                                type="button"
                                                key={notification.id}
                                                className={
                                                    notification.read
                                                        ? "notification-item read"
                                                        : "notification-item unread"
                                                }
                                                onClick={() =>
                                                    handleNotificationClick(
                                                        notification
                                                    )
                                                }
                                            >
                                                <span
                                                    className={`notification-item-icon tone-${
                                                        notification.tone || "primary"
                                                    }`}
                                                >
                                                    <Icon
                                                        size={16}
                                                        strokeWidth={1.9}
                                                        aria-hidden="true"
                                                    />
                                                </span>

                                                <span className="notification-item-content">
                                                    <strong>{nTitle}</strong>
                                                    <span>{nMessage}</span>
                                                    <small>
                                                        {formatRelativeTime(
                                                            notification.timestamp,
                                                            notifCopy
                                                        )}
                                                    </small>
                                                </span>

                                                {!notification.read && (
                                                    <span
                                                        className="notification-unread-dot"
                                                        aria-label={t("header.unread")}
                                                    />
                                                )}

                                                <span
                                                    role="button"
                                                    tabIndex={0}
                                                    className="notification-item-dismiss"
                                                    aria-label={notifCopy.dismiss}
                                                    title={notifCopy.dismiss}
                                                    onClick={(e) =>
                                                        handleDismissNotification(
                                                            e,
                                                            notification.id
                                                        )
                                                    }
                                                    onKeyDown={(e) => {
                                                        if (
                                                            e.key === "Enter" ||
                                                            e.key === " "
                                                        ) {
                                                            e.preventDefault();
                                                            handleDismissNotification(
                                                                e,
                                                                notification.id
                                                            );
                                                        }
                                                    }}
                                                >
                                                    <X size={13} aria-hidden="true" />
                                                </span>
                                            </button>
                                        );
                                    })
                                ) : (
                                    <div className="notification-empty">
                                        <Bell size={28} strokeWidth={1.8} aria-hidden="true" />
                                        <p>{notifCopy.emptyHint}</p>
                                    </div>
                                )}
                            </div>

                            <div className="notification-menu-footer">
                                {notifCopy.liveFooter}
                            </div>
                        </section>
                    )}
                </div>

                {/* Profile Dropdown */}
                <div className="header-profile-wrapper">
                    <button
                        ref={profileTriggerRef}
                        type="button"
                        className="header-user header-user-trigger"
                        onClick={() => toggleDropdown("profile")}
                        aria-haspopup="menu"
                        aria-expanded={activeDropdown === "profile"}
                        aria-controls="header-profile-menu"
                        aria-label={t("header.profileMenu")}
                    >
                        <span className="user-avatar" aria-hidden="true">
                            {user?.avatar_url && failedAvatarUrl !== user.avatar_url ? (
                                <img
                                    src={user.avatar_url}
                                    alt=""
                                    className="user-avatar-image"
                                    onError={() => setFailedAvatarUrl(user.avatar_url)}
                                />
                            ) : (
                                username.charAt(0).toUpperCase()
                            )}
                        </span>

                        <span className="header-user-info">
                            <strong>{username}</strong>
                            <span>{t("profile.personalAccount")}</span>
                        </span>

                        <span
                            className="profile-dropdown-arrow"
                            aria-hidden="true"
                        >
                            <ChevronDown size={15} strokeWidth={1.8} />
                        </span>
                    </button>

                    {activeDropdown === "profile" && (
                        <div
                            id="header-profile-menu"
                            className="header-profile-menu"
                            role="menu"
                            aria-label={t("header.profileMenu")}
                            onKeyDown={handleProfileMenuKeyDown}
                        >
                            <button
                                type="button"
                                role="menuitem"
                                className="profile-menu-item"
                                onClick={() =>
                                    handleProfileNavigation("profile")
                                }
                            >
                            <span aria-hidden="true">
                                <UserRound size={18} strokeWidth={1.8} />
                            </span>
                                {t("header.profile")}
                            </button>

                            <button
                                type="button"
                                role="menuitem"
                                className="profile-menu-item"
                                onClick={() =>
                                    handleProfileNavigation("settings")
                                }
                            >
                            <span aria-hidden="true">
                                <Settings size={18} strokeWidth={1.8} /></span>
                                {t("header.accountSettings")}
                            </button>

                            <div
                                className="profile-menu-divider"
                                role="separator"
                            />

                            <button
                                type="button"
                                role="menuitem"
                                className="profile-menu-item profile-menu-logout"
                                onClick={handleLogout}
                            >
                            <span aria-hidden="true">
                                <LogOut size={18} strokeWidth={1.8} />
                            </span>
                                {t("common.logout")}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}

export default Header;
