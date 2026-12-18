import { forwardRef, type InputHTMLAttributes } from "react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  badge?: string;
  numeric?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    id,
    label,
    hint,
    error,
    badge,
    numeric = false,
    className = "",
    ...props
  },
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
      <input
        ref={ref}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`h-11 w-full rounded-xl border bg-[#FFFFFF] px-3.5 text-[15px] text-[#1C1216] placeholder:text-[#8A7A80] transition-[border-color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]/55 ${
          error
            ? "border-[#B42334] focus-visible:ring-[#B42334]/45"
            : "border-[#2A0818]/18 hover:border-[#2A0818]/35 focus-visible:border-[#B5174D]"
        } ${numeric ? "font-mono tabular-nums" : ""} ${className}`}
        {...props}
      />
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
});
