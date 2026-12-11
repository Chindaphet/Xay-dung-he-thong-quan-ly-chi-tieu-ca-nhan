import { useEffect } from "react";

function ConfirmModal({
    isOpen,
    title,
    message,
    confirmLabel,
    cancelLabel,
    busy = false,
    onConfirm,
    onCancel,
}) {
    useEffect(() => {
        if (!isOpen) return undefined;
        const handleKeyDown = (event) => {
            if (event.key === "Escape" && !busy) {
                onCancel();
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, busy, onCancel]);

    if (!isOpen) return null;

    return (
        <div
            className="confirm-modal-overlay"
            onClick={() => !busy && onCancel()}
            role="presentation"
        >
            <div
                className="confirm-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="confirm-modal-title"
                onClick={(event) => event.stopPropagation()}
            >
                <h3 id="confirm-modal-title">{title}</h3>
                <p>{message}</p>
                <div className="confirm-modal-actions">
                    <button
                        type="button"
                        className="confirm-modal-cancel"
                        onClick={onCancel}
                        disabled={busy}
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        className="confirm-modal-danger"
                        onClick={onConfirm}
                        disabled={busy}
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmModal;
