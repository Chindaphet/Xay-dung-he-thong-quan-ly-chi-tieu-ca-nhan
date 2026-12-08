import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import useLanguage from "../../hooks/useLanguage";

const LOCALE_MAP = {
    vi: "vi-VN",
    en: "en-US",
    th: "th-TH",
    lo: "lo-LA",
};

const ACTION_LABELS = {
    en: { clear: "Clear", today: "Today", placeholder: "Select date" },
    vi: { clear: "Xóa", today: "Hôm nay", placeholder: "Chọn ngày" },
    th: { clear: "ล้างค่า", today: "วันนี้", placeholder: "เลือกวันที่" },
    lo: { clear: "ລ້າງ", today: "ມື້ນີ້", placeholder: "ເລືອກວັນທີ" },
};

const pad2 = (n) => String(n).padStart(2, "0");

const parseDateStr = (val) => {
    if (!val || typeof val !== "string") return null;
    const match = val.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?/);
    if (!match) return null;
    return {
        year: Number(match[1]),
        month: Number(match[2]) - 1,
        day: match[3] ? Number(match[3]) : 1,
    };
};

const getTodayStr = () => {
    const now = new Date();
    return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
};

function CustomDatePicker({
    id,
    name,
    value = "",
    onChange,
    min,
    max,
    mode = "date",
    required = false,
    disabled = false,
    placeholder,
    className = "",
}) {
    const { language } = useLanguage();
    const locale = LOCALE_MAP[language] || "en-US";
    const labels = ACTION_LABELS[language] || ACTION_LABELS.en;
    const resolvedPlaceholder = placeholder || labels.placeholder;

    const weekdays = useMemo(() => {
        const fmt = new Intl.DateTimeFormat(locale, { weekday: "short" });
        return Array.from({ length: 7 }, (_, i) =>
            fmt.format(new Date(Date.UTC(2024, 0, 7 + i)))
        );
    }, [locale]);

    const monthsShort = useMemo(() => {
        const fmt = new Intl.DateTimeFormat(locale, { month: "short" });
        return Array.from({ length: 12 }, (_, i) =>
            fmt.format(new Date(Date.UTC(2024, i, 15)))
        );
    }, [locale]);

    const monthsLong = useMemo(() => {
        const fmt = new Intl.DateTimeFormat(locale, { month: "long" });
        return Array.from({ length: 12 }, (_, i) =>
            fmt.format(new Date(Date.UTC(2024, i, 15)))
        );
    }, [locale]);

    const [isOpen, setIsOpen] = useState(false);
    const [align, setAlign] = useState("right");
    const containerRef = useRef(null);

    const parsed = useMemo(() => parseDateStr(value), [value]);
    const todayStr = getTodayStr();
    const todayParsed = parseDateStr(todayStr);

    const [viewYear, setViewYear] = useState(
        () => parsed?.year ?? todayParsed.year
    );
    const [viewMonth, setViewMonth] = useState(
        () => parsed?.month ?? todayParsed.month
    );

    const handleOpenToggle = () => {
        if (disabled) return;
        if (!isOpen) {
            setViewYear(parsed?.year ?? todayParsed.year);
            setViewMonth(parsed?.month ?? todayParsed.month);
            if (containerRef.current) {
                const rect = containerRef.current.getBoundingClientRect();
                setAlign(rect.right < 304 ? "left" : "right");
            }
        }
        setIsOpen((prev) => !prev);
    };

    useEffect(() => {
        if (!isOpen) return undefined;

        const handleOutside = (event) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target)
            ) {
                setIsOpen(false);
            }
        };

        const handleEscape = (event) => {
            if (event.key === "Escape") {
                setIsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleOutside);
        document.addEventListener("keydown", handleEscape);
        return () => {
            document.removeEventListener("mousedown", handleOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [isOpen]);

    const emitChange = (nextValue) => {
        setIsOpen(false);
        if (onChange) {
            onChange({
                target: {
                    name: name || "",
                    value: nextValue,
                },
            });
        }
    };

    const displayLabel = useMemo(() => {
        if (!parsed) return resolvedPlaceholder;
        if (mode === "month") {
            return `${monthsLong[parsed.month]} ${parsed.year}`;
        }
        return `${pad2(parsed.month + 1)}/${pad2(parsed.day)}/${parsed.year}`;
    }, [parsed, mode, resolvedPlaceholder, monthsLong]);

    const calendarDays = useMemo(() => {
        if (mode !== "date") return [];
        const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
        const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
        const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

        const cells = [];

        for (let i = firstDayOfMonth - 1; i >= 0; i -= 1) {
            const d = daysInPrevMonth - i;
            const prevMonth = viewMonth === 0 ? 11 : viewMonth - 1;
            const prevYear = viewMonth === 0 ? viewYear - 1 : viewYear;
            cells.push({
                day: d,
                dateStr: `${prevYear}-${pad2(prevMonth + 1)}-${pad2(d)}`,
                isCurrentMonth: false,
            });
        }

        for (let d = 1; d <= daysInMonth; d += 1) {
            cells.push({
                day: d,
                dateStr: `${viewYear}-${pad2(viewMonth + 1)}-${pad2(d)}`,
                isCurrentMonth: true,
            });
        }

        const remaining = 42 - cells.length;
        for (let d = 1; d <= remaining; d += 1) {
            const nextMonth = viewMonth === 11 ? 0 : viewMonth + 1;
            const nextYear = viewMonth === 11 ? viewYear + 1 : viewYear;
            cells.push({
                day: d,
                dateStr: `${nextYear}-${pad2(nextMonth + 1)}-${pad2(d)}`,
                isCurrentMonth: false,
            });
        }

        return cells;
    }, [mode, viewYear, viewMonth]);

    const isOutOfBounds = (dateStr) => {
        if (min && dateStr < min) return true;
        if (max && dateStr > max) return true;
        return false;
    };

    const handlePrevMonth = () => {
        if (viewMonth === 0) {
            setViewMonth(11);
            setViewYear((y) => y - 1);
        } else {
            setViewMonth((m) => m - 1);
        }
    };

    const handleNextMonth = () => {
        if (viewMonth === 11) {
            setViewMonth(0);
            setViewYear((y) => y + 1);
        } else {
            setViewMonth((m) => m + 1);
        }
    };

    return (
        <div
            ref={containerRef}
            className={`custom-datepicker ${isOpen ? "open" : ""} ${
                disabled ? "disabled" : ""
            } ${className}`.trim()}
        >
            <button
                type="button"
                id={id}
                className="custom-datepicker-trigger"
                onClick={handleOpenToggle}
                disabled={disabled}
                aria-expanded={isOpen}
                aria-haspopup="dialog"
            >
                <span
                    className={`custom-datepicker-value ${
                        !parsed ? "placeholder" : ""
                    }`}
                >
                    {displayLabel}
                </span>
                <CalendarDays
                    size={16}
                    className="custom-datepicker-icon"
                    aria-hidden="true"
                />
            </button>

            {isOpen && (
                <>
                    <div
                        className="custom-datepicker-backdrop"
                        onClick={() => setIsOpen(false)}
                        aria-hidden="true"
                    />
                    <div
                        className={`custom-datepicker-popover align-${align}`}
                        role="dialog"
                        aria-label="Date picker"
                    >
                    {mode === "month" ? (
                        <>
                            <div className="datepicker-header">
                                <button
                                    type="button"
                                    className="datepicker-nav-btn"
                                    onClick={() => setViewYear((y) => y - 1)}
                                    aria-label="Previous year"
                                >
                                    <ChevronLeft size={16} />
                                </button>
                                <span className="datepicker-title">
                                    {viewYear}
                                </span>
                                <button
                                    type="button"
                                    className="datepicker-nav-btn"
                                    onClick={() => setViewYear((y) => y + 1)}
                                    aria-label="Next year"
                                >
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                            <div className="datepicker-month-grid">
                                {monthsShort.map((label, idx) => {
                                    const monthStr = `${viewYear}-${pad2(idx + 1)}`;
                                    const isSelected = value === monthStr;
                                    const isDisabled = isOutOfBounds(monthStr);
                                    return (
                                        <button
                                            key={label}
                                            type="button"
                                            disabled={isDisabled}
                                            className={`datepicker-month-btn ${
                                                isSelected ? "selected" : ""
                                            }`}
                                            onClick={() => emitChange(monthStr)}
                                        >
                                            {label}
                                        </button>
                                    );
                                })}
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="datepicker-header">
                                <button
                                    type="button"
                                    className="datepicker-nav-btn"
                                    onClick={handlePrevMonth}
                                    aria-label="Previous month"
                                >
                                    <ChevronLeft size={16} />
                                </button>
                                <span className="datepicker-title">
                                    {monthsLong[viewMonth]} {viewYear}
                                </span>
                                <button
                                    type="button"
                                    className="datepicker-nav-btn"
                                    onClick={handleNextMonth}
                                    aria-label="Next month"
                                >
                                    <ChevronRight size={16} />
                                </button>
                            </div>

                            <div className="datepicker-weekdays">
                                {weekdays.map((day, idx) => (
                                    <span key={`${day}-${idx}`}>{day}</span>
                                ))}
                            </div>

                            <div className="datepicker-days-grid">
                                {calendarDays.map((cell) => {
                                    const isSelected = value === cell.dateStr;
                                    const isToday = todayStr === cell.dateStr;
                                    const isDisabled = isOutOfBounds(cell.dateStr);
                                    return (
                                        <button
                                            key={cell.dateStr}
                                            type="button"
                                            disabled={isDisabled}
                                            className={`datepicker-day-btn ${
                                                !cell.isCurrentMonth
                                                    ? "outside"
                                                    : ""
                                            } ${isToday ? "today" : ""} ${
                                                isSelected ? "selected" : ""
                                            }`}
                                            onClick={() => emitChange(cell.dateStr)}
                                        >
                                            {cell.day}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="datepicker-footer">
                                {!required ? (
                                    <button
                                        type="button"
                                        className="datepicker-footer-btn"
                                        onClick={() => emitChange("")}
                                    >
                                        {labels.clear}
                                    </button>
                                ) : (
                                    <span />
                                )}
                                <button
                                    type="button"
                                    className="datepicker-footer-btn primary"
                                    disabled={isOutOfBounds(todayStr)}
                                    onClick={() => emitChange(todayStr)}
                                >
                                    {labels.today}
                                </button>
                            </div>
                        </>
                    )}
                    </div>
                </>
            )}
        </div>
    );
}

export default CustomDatePicker;
