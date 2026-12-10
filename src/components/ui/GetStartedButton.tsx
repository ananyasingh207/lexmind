/*
 * From Uiverse.io by Yaseen549 - https://uiverse.io/Yaseen549/curly-termite-88
 * MIT License, Copyright (c) Yaseen549 (Yaseen)
 */

import React from "react";
import Link from "next/link";
import styles from "./GetStartedButton.module.css";

interface GetStartedButtonProps {
  href?: string;
  onClick?: () => void;
  children?: React.ReactNode;
  className?: string;
  size?: "sm" | "md";
  type?: "button" | "submit" | "reset";
}

export function GetStartedButton({
  href,
  onClick,
  children = "Get Started",
  className = "",
  size = "md",
  type = "button",
}: GetStartedButtonProps) {
  const combinedClass = `${styles.getStartedButton} ${
    size === "sm" ? styles.compact : ""
  } ${className}`.trim();

  if (href) {
    return (
      <Link href={href} className={combinedClass}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} className={combinedClass}>
      {children}
    </button>
  );
}

