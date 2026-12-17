import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Sparkles, X, Check } from "lucide-react";
import useLanguage from "../../hooks/useLanguage";
import { TOUR_CONFIGS, TOUR_UI_TEXT } from "../../data/tourConfigs";
import "../../styles/guided-tour.css";

const SPOTLIGHT_PADDING = 10;
const POPOVER_GAP = 16;

function GuidedTour({ tourId, onClose }) {
    const { language } = useLanguage();
    const config = tourId ? TOUR_CONFIGS[tourId] : null;
    const steps = config?.steps || [];
    const ui = TOUR_UI_TEXT[language] || TOUR_UI_TEXT.en;

    const [stepIndex, setStepIndex] = useState(0);
    const [targetRect, setTargetRect] = useState(null);
    const [popoverStyle, setPopoverStyle] = useState({});
    const [arrowSide, setArrowSide] = useState("none");
    const popoverRef = useRef(null);

    const currentStep = steps[stepIndex] || null;
    const targetSelector = currentStep?.target || null;
    const stepAction = currentStep?.onEnter || null;

    // Clean up any tour-opened UI when tour unmounts
    useEffect(() => {
        return () => {
            window.dispatchEvent(
                new CustomEvent("devo-tour-action", {
                    detail: { action: "tour:cleanup" },
                })
            );
        };
    }, []);

    // Locate target (polling briefly while lazy page / async data mounts) and scroll into view
    useEffect(() => {
        if (!tourId || !targetSelector) return;

        if (stepAction) {
            window.dispatchEvent(
                new CustomEvent("devo-tour-action", {
                    detail: { action: stepAction },
                })
            );
        }

        let cancelled = false;
        let attempts = 0;
        let pollTimer = null;
        let settleTimer = null;

        const measureTarget = () => {
            const el = document.querySelector(targetSelector);
            if (!el) {
                setTargetRect(null);
                return false;
            }

            const rect = el.getBoundingClientRect();
            if (rect.width === 0 && rect.height === 0) {
                setTargetRect(null);
                return false;
            }

            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const top = Math.max(4, rect.top - SPOTLIGHT_PADDING);
            const left = Math.max(4, rect.left - SPOTLIGHT_PADDING);
            const right = Math.min(vw - 4, rect.right + SPOTLIGHT_PADDING);
            const bottom = Math.min(vh - 4, rect.bottom + SPOTLIGHT_PADDING);

            setTargetRect({
                top,
                left,
                width: Math.max(0, right - left),
                height: Math.max(0, bottom - top),
                right,
                bottom,
            });
            return true;
        };

        const locate = () => {
            if (cancelled) return;
            const el = document.querySelector(targetSelector);

            if (el) {
                const rect = el.getBoundingClientRect();
                const inView =
                    rect.top >= 80 &&
                    rect.bottom <= window.innerHeight - 80 &&
                    rect.left >= 0 &&
                    rect.right <= window.innerWidth;

                if (!inView) {
                    el.scrollIntoView({
                        behavior: "smooth",
                        block: "center",
                        inline: "nearest",
                    });
                    settleTimer = setTimeout(() => {
                        if (!cancelled) measureTarget();
                    }, 360);
                } else {
                    measureTarget();
                }
                return;
            }

            attempts += 1;
            if (attempts < 25) {
                pollTimer = setTimeout(locate, 120);
            } else {
                setTargetRect(null);
            }
        };

        locate();

        const handleReposition = () => measureTarget();
        window.addEventListener("resize", handleReposition);
        window.addEventListener("scroll", handleReposition, true);

        return () => {
            cancelled = true;
            clearTimeout(pollTimer);
            clearTimeout(settleTimer);
            window.removeEventListener("resize", handleReposition);
            window.removeEventListener("scroll", handleReposition, true);
        };
    }, [tourId, targetSelector, stepAction]);

    // Position the tooltip popover smartly around the spotlight
    useLayoutEffect(() => {
        if (!tourId || !currentStep) return;

        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const popW = Math.min(360, vw - 28);
        const popH = popoverRef.current?.offsetHeight || 210;

        if (!targetRect) {
            setPopoverStyle({
                width: `${popW}px`,
                top: `${Math.max(16, (vh - popH) / 2)}px`,
                left: `${Math.max(14, (vw - popW) / 2)}px`,
            });
            setArrowSide("none");
            return;
        }

        const spaceBelow = vh - targetRect.bottom;
        const spaceAbove = targetRect.top;
        const targetCenterX = targetRect.left + targetRect.width / 2;
        const clampedLeft = Math.min(
            Math.max(14, targetCenterX - popW / 2),
            vw - popW - 14
        );

        let top;
        let side = "none";

        if (spaceBelow >= popH + POPOVER_GAP + 12) {
            top = targetRect.bottom + POPOVER_GAP;
            side = "top";
        } else if (spaceAbove >= popH + POPOVER_GAP + 12) {
            top = targetRect.top - popH - POPOVER_GAP;
            side = "bottom";
        } else {
            top = Math.max(16, Math.min(vh - popH - 16, (vh - popH) / 2));
            side = "none";
        }

        const arrowOffset = Math.min(
            Math.max(24, targetCenterX - clampedLeft),
            popW - 24
        );

        setPopoverStyle({
            width: `${popW}px`,
            top: `${top}px`,
            left: `${clampedLeft}px`,
            "--tour-arrow-x": `${arrowOffset}px`,
        });
        setArrowSide(side);
    }, [tourId, currentStep, targetRect, stepIndex, language]);

    // Keyboard shortcuts (Escape / ArrowLeft / ArrowRight)
    useEffect(() => {
        if (!tourId) return;
        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                onClose?.();
            } else if (event.key === "ArrowRight") {
                if (stepIndex < steps.length - 1) {
                    setStepIndex((prev) => prev + 1);
                } else {
                    onClose?.();
                }
            } else if (event.key === "ArrowLeft") {
                setStepIndex((prev) => Math.max(0, prev - 1));
            }
        };
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [tourId, stepIndex, steps.length, onClose]);

    if (!tourId || !currentStep) return null;

    const isFirst = stepIndex === 0;
    const isLast = stepIndex === steps.length - 1;
    const title = currentStep.title[language] || currentStep.title.en;
    const description =
        currentStep.description[language] || currentStep.description.en;

    const handleNext = () => {
        if (isLast) {
            onClose?.();
        } else {
            setStepIndex((prev) => prev + 1);
        }
    };

    const handlePrev = () => {
        if (!isFirst) {
            setStepIndex((prev) => prev - 1);
        }
    };

    return (
        <div
            className="tour-overlay-root"
            role="dialog"
            aria-modal="true"
            aria-label={title}
        >
            {/* 4 surrounding blur/dim panels keep the spotlight cutout crystal-clear */}
            {targetRect ? (
                <>
                    <div
                        className="tour-backdrop-panel"
                        style={{
                            top: 0,
                            left: 0,
                            width: "100vw",
                            height: `${targetRect.top}px`,
                        }}
                        onClick={onClose}
                    />
                    <div
                        className="tour-backdrop-panel"
                        style={{
                            top: `${targetRect.bottom}px`,
                            left: 0,
                            width: "100vw",
                            height: `calc(100vh - ${targetRect.bottom}px)`,
                        }}
                        onClick={onClose}
                    />
                    <div
                        className="tour-backdrop-panel"
                        style={{
                            top: `${targetRect.top}px`,
                            left: 0,
                            width: `${targetRect.left}px`,
                            height: `${targetRect.height}px`,
                        }}
                        onClick={onClose}
                    />
                    <div
                        className="tour-backdrop-panel"
                        style={{
                            top: `${targetRect.top}px`,
                            left: `${targetRect.right}px`,
                            width: `calc(100vw - ${targetRect.right}px)`,
                            height: `${targetRect.height}px`,
                        }}
                        onClick={onClose}
                    />
                    <div
                        className="tour-spotlight-ring"
                        style={{
                            top: `${targetRect.top}px`,
                            left: `${targetRect.left}px`,
                            width: `${targetRect.width}px`,
                            height: `${targetRect.height}px`,
                        }}
                        aria-hidden="true"
                    />
                </>
            ) : (
                <div
                    className="tour-backdrop-panel tour-backdrop-full"
                    onClick={onClose}
                />
            )}

            {/* Floating instructional popover */}
            <div
                ref={popoverRef}
                className={`tour-popover tour-arrow-${arrowSide}`}
                style={popoverStyle}
            >
                <div className="tour-popover-header">
                    <span className="tour-guide-badge">
                        <Sparkles size={13} aria-hidden="true" />
                        <span>
                            {ui.stepLabel} {stepIndex + 1} {ui.of} {steps.length}
                        </span>
                    </span>
                    <button
                        type="button"
                        className="tour-close-btn"
                        onClick={onClose}
                        aria-label={ui.close}
                    >
                        <X size={16} aria-hidden="true" />
                    </button>
                </div>

                <h4 className="tour-popover-title">{title}</h4>
                <p className="tour-popover-desc">{description}</p>

                <div className="tour-popover-footer">
                    <div className="tour-dots" role="tablist" aria-label={ui.guideBadge}>
                        {steps.map((_, idx) => (
                            <button
                                key={idx}
                                type="button"
                                className={`tour-dot ${idx === stepIndex ? "active" : ""}`}
                                onClick={() => setStepIndex(idx)}
                                aria-label={`${ui.stepLabel} ${idx + 1}`}
                                aria-current={idx === stepIndex ? "step" : undefined}
                            />
                        ))}
                    </div>

                    <div className="tour-actions">
                        <button
                            type="button"
                            className="tour-btn tour-btn-ghost"
                            onClick={onClose}
                        >
                            {ui.skip}
                        </button>

                        {!isFirst && (
                            <button
                                type="button"
                                className="tour-btn tour-btn-secondary"
                                onClick={handlePrev}
                            >
                                <ChevronLeft size={15} aria-hidden="true" />
                                <span>{ui.prev}</span>
                            </button>
                        )}

                        <button
                            type="button"
                            className="tour-btn tour-btn-primary"
                            onClick={handleNext}
                        >
                            <span>{isLast ? ui.finish : ui.next}</span>
                            {isLast ? (
                                <Check size={15} aria-hidden="true" />
                            ) : (
                                <ChevronRight size={15} aria-hidden="true" />
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default GuidedTour;
