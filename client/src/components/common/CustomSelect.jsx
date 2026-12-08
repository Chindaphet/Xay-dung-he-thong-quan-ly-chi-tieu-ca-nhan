import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

const flattenOptions = (children) => {
    const items = [];
    React.Children.forEach(children, (child) => {
        if (!child) return;
        if (Array.isArray(child)) {
            items.push(...flattenOptions(child));
            return;
        }
        if (child.type === React.Fragment) {
            items.push(...flattenOptions(child.props.children));
            return;
        }
        if (child.type === "option") {
            const label = Array.isArray(child.props.children)
                ? child.props.children.join("")
                : String(child.props.children ?? "");
            items.push({
                value: String(child.props.value ?? label),
                label,
                disabled: Boolean(child.props.disabled),
            });
        }
    });
    return items;
};

function CustomSelect({
    id,
    name,
    value,
    onChange,
    disabled = false,
    className = "",
    children,
    ariaLabel,
}) {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);

    const options = useMemo(() => flattenOptions(children), [children]);
    const stringValue = value === undefined || value === null ? "" : String(value);
    const selectedOption =
        options.find((opt) => opt.value === stringValue) || options[0] || null;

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

    const handleSelect = (option) => {
        if (option.disabled || disabled) return;
        setIsOpen(false);
        if (onChange) {
            onChange({
                target: {
                    name: name || "",
                    value: option.value,
                },
            });
        }
    };

    const handleKeyDown = (event) => {
        if (disabled) return;
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setIsOpen((prev) => !prev);
            return;
        }
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const enabled = options.filter((o) => !o.disabled);
            if (enabled.length === 0) return;
            const currentIdx = enabled.findIndex((o) => o.value === stringValue);
            const nextIdx =
                event.key === "ArrowDown"
                    ? (currentIdx + 1) % enabled.length
                    : (currentIdx - 1 + enabled.length) % enabled.length;
            handleSelect(enabled[nextIdx]);
        }
    };

    return (
        <div
            ref={containerRef}
            className={`custom-select ${isOpen ? "open" : ""} ${
                disabled ? "disabled" : ""
            } ${className}`.trim()}
        >
            <button
                type="button"
                id={id}
                className="custom-select-trigger"
                onClick={() => !disabled && setIsOpen((prev) => !prev)}
                onKeyDown={handleKeyDown}
                disabled={disabled}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-label={ariaLabel}
            >
                <span className="custom-select-value">
                    {selectedOption ? selectedOption.label : ""}
                </span>
                <ChevronDown
                    size={16}
                    className="custom-select-chevron"
                    aria-hidden="true"
                />
            </button>

            {isOpen && (
                <div className="custom-select-menu" role="listbox">
                    {options.map((option) => {
                        const isSelected = option.value === stringValue;
                        return (
                            <button
                                key={`${option.value}-${option.label}`}
                                type="button"
                                role="option"
                                aria-selected={isSelected}
                                disabled={option.disabled}
                                className={`custom-select-option ${
                                    isSelected ? "selected" : ""
                                }`}
                                onClick={() => handleSelect(option)}
                            >
                                <span>{option.label}</span>
                                {isSelected && (
                                    <Check
                                        size={15}
                                        className="custom-select-check"
                                        aria-hidden="true"
                                    />
                                )}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default CustomSelect;
