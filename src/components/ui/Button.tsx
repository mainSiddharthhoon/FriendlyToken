import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant =
  | "primary"
  | "crimson"
  | "secondary"
  | "light"
  | "ghost"
  | "danger";
type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#2A0818] text-[#FAF7F2] font-medium hover:bg-[#3E0D24] active:bg-[#1E0511] border border-transparent",
  crimson:
    "bg-[#B5174D] text-[#FAF7F2] font-medium hover:bg-[#96103E] active:bg-[#7A0C32] border border-transparent",
  secondary:
    "bg-[#FFFFFF] text-[#2A0818] font-medium border border-[#2A0818]/20 hover:border-[#2A0818]/45 hover:bg-[#F3EDE4]/70",
  light:
    "bg-[#FAF7F2] text-[#260614] font-medium hover:bg-[#EFE7DC] border border-transparent",
  ghost:
    "bg-transparent text-[#53434A] font-medium border border-transparent hover:text-[#1C1216] hover:bg-[#2A0818]/[0.05]",
  danger:
    "bg-[#B42334]/[0.08] text-[#9E1C2B] font-medium border border-[#B42334]/25 hover:bg-[#B42334]/[0.14]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-sm rounded-full gap-1.5",
  md: "h-11 px-5 text-sm rounded-full gap-2",
  lg: "h-12 px-7 text-[15px] rounded-full gap-2.5",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  className = "",
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex cursor-pointer items-center justify-center transition-[background-color,border-color,color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F2] disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </button>
  );
}
