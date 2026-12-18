import { forwardRef, type SelectHTMLAttributes } from "react";
import { ChevronDownIcon } from "./Icons";

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
  badge?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select(
    { id, label, hint, error, badge, className = "", children, ...props },
    ref
  ) {
    const hintId = hint && id ? `${id}-hint` : undefined;
    const errorId = error && id ? `${id}-error` : undefined;
    const describedBy =
      [errorId, hintId].filter(Boolean).join(" ") || undefined;

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={id}
              className="text-[15px] font-medium text-[#2A0818]"
            >
              {label}
            </label>
            {badge && (
              <span className="rounded-full border border-[#C89226]/35 bg-[#FDF5E6] px-2 py-0.5 font-mono text-[11px] font-medium text-[#8C5B0A]">
                {badge}
              </span>
            )}
          </div>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={id}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={`h-11 w-full cursor-pointer appearance-none rounded-xl border bg-[#FFFFFF] pl-3.5 pr-10 text-[15px] text-[#1C1216] transition-[border-color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]/55 ${
              error
                ? "border-[#B42334] focus-visible:ring-[#B42334]/45"
                : "border-[#2A0818]/18 hover:border-[#2A0818]/35 focus-visible:border-[#B5174D]"
            } ${className}`}
            style={{ backgroundColor: "#FFFFFF", color: "#1C1216" }}
            {...props}
          >
            {children}
          </select>
          <ChevronDownIcon className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#53434A]" />
        </div>
        {error ? (
          <p id={errorId} className="text-[13.5px] font-medium text-[#B42334]" role="alert">
            {error}
          </p>
        ) : hint ? (
          <p id={hintId} className="text-[13.5px] leading-relaxed text-[#706067]">
            {hint}
          </p>
        ) : null}
      </div>
    );
  }
);
