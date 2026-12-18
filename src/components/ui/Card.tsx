import { forwardRef, type HTMLAttributes, type ReactNode } from "react";

type CardTone = "paper" | "stone" | "burgundy" | "plum" | "outline";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  tone?: CardTone;
  children: ReactNode;
}

const TONE_CLASSES: Record<CardTone, string> = {
  paper: "bg-[#FFFFFF] border border-[#2A0818]/12 text-[#1C1216]",
  stone: "bg-[#F3EDE4] border border-[#2A0818]/12 text-[#1C1216]",
  burgundy: "bg-[#260614] border border-[#FAF7F2]/14 text-[#FAF7F2]",
  plum: "bg-[#1A040E] border border-[#FAF7F2]/14 text-[#FAF7F2]",
  outline: "bg-transparent border border-[#2A0818]/15 text-[#1C1216]",
};

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { tone = "paper", className = "", children, ...props },
  ref
) {
  return (
    <div
      ref={ref}
      className={`rounded-2xl ${TONE_CLASSES[tone]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
});
