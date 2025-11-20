"use client";

import Link from "next/link";
import { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  className?: string;
  href?: string;
  disabled?: boolean;
}

export default function Button({
  className,
  href,
  disabled,
  ...props
}: ButtonProps) {
  const baseClasses =
    "bg-cyan-600 hover:bg-cyan-700 text-white text-lg px-4 py-2 rounded-md sm:rounded-r-md sm:rounded-l-none whitespace-nowrap";
  const disabledClasses = "opacity-50 cursor-not-allowed pointer-events-none";

  if (href) {
    return (
      <Link
        href={href}
        className={cn(baseClasses, className, disabled && disabledClasses)}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : undefined}
      >
        {props.children}
      </Link>
    );
  }

  return (
    <button
      className={cn(baseClasses, className, disabled && disabledClasses)}
      disabled={disabled}
      {...props}
    />
  );
}
