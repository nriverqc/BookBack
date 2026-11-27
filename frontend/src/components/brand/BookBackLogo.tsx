import React from "react";

export type LogoVariant =
  | "horizontal"
  | "inverse"
  | "stacked"
  | "monogram"
  | "favicon";

interface BookBackLogoProps {
  variant?: LogoVariant;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * Official BookBack Shield Monogram ("Interlocking Mirror B's")
 * Left B: Deep Slate Navy (#0F172A) | Right B: Reward Gold (#F59E0B)
 * Wordmark: "Book" (#0F172A) + "Back" (#F59E0B)
 */
export function BookBackLogo({
  variant = "horizontal",
  size = "md",
  className = "",
}: BookBackLogoProps) {
  const isInverse = variant === "inverse";
  const leftColor = isInverse ? "#FFFFFF" : "#0F172A";
  const rightColor = "#F59E0B";
  const bookTextColor = isInverse ? "text-white" : "text-[#0F172A]";

  const iconSizes = {
    sm: 30,
    md: 38,
    lg: 54,
  };
  const iconPx = iconSizes[size];

  const textSizes = {
    sm: "text-lg",
    md: "text-2xl",
    lg: "text-3xl",
  };

  const ShieldSvg = (
    <svg
      width={iconPx}
      height={iconPx}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="BookBack Shield Monogram"
      className="shrink-0"
    >
      {/* Left Mirrored 'B' Half Shield (#0F172A or #FFFFFF in inverse) */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M30 6L12 12.5C9.5 13.4 8 15.8 8 18.5V30.5C8 43.2 17.2 53.8 30 58V6ZM24.5 15.2L14.5 18.8V28.2H24.5V15.2ZM24.5 33.8H14.5V35.2C14.5 42.4 18.6 48.2 24.5 51.3V33.8Z"
        fill={leftColor}
      />
      {/* Right Forward 'B' Half Shield (#F59E0B) */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M34 6L52 12.5C54.5 13.4 56 15.8 56 18.5V30.5C56 43.2 46.8 53.8 34 58V6ZM39.5 15.2V28.2H49.5V18.8L39.5 15.2ZM39.5 33.8V51.3C45.4 48.2 49.5 42.4 49.5 35.2V33.8H39.5Z"
        fill={rightColor}
      />
    </svg>
  );

  if (variant === "favicon") {
    return (
      <div
        className={`inline-flex items-center justify-center rounded-[12px] bg-white p-1.5 shadow-card border border-[#E2E8F0] ${className}`}
      >
        {ShieldSvg}
      </div>
    );
  }

  if (variant === "monogram") {
    return <div className={`inline-flex items-center ${className}`}>{ShieldSvg}</div>;
  }

  if (variant === "stacked") {
    return (
      <div className={`inline-flex flex-col items-center gap-2 ${className}`}>
        {ShieldSvg}
        <span
          className={`font-display font-bold tracking-[-0.02em] leading-none ${textSizes[size]}`}
        >
          <span className={bookTextColor}>Book</span>
          <span className="text-[#F59E0B]">Back</span>
        </span>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      {ShieldSvg}
      <span
        className={`font-display font-bold tracking-[-0.02em] leading-none ${textSizes[size]}`}
      >
        <span className={bookTextColor}>Book</span>
        <span className="text-[#F59E0B]">Back</span>
      </span>
    </div>
  );
}
