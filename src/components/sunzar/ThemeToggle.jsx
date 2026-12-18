"use client";
import { useEffect, useState } from "react";
import { Icon } from "./Icons";

export function getCurrentTheme() {
  if (typeof document === "undefined") return "light";
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "dark" || attr === "light") return attr;
  try {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  } catch {
    return "light";
  }
}

export function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  try {
    localStorage.setItem("sz-theme", theme);
  } catch {}
  try {
    window.dispatchEvent(new CustomEvent("sz-theme", { detail: theme }));
  } catch {}
}

export default function ThemeToggle({ className = "" }) {
  const [theme, setThemeState] = useState(null);

  useEffect(() => {
    setThemeState(getCurrentTheme());
    const mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
    const onChange = () => {
      if (!document.documentElement.getAttribute("data-theme")) {
        setThemeState(getCurrentTheme());
      }
    };
    const onCustom = () => setThemeState(getCurrentTheme());
    try {
      mq?.addEventListener?.("change", onChange);
    } catch {}
    window.addEventListener("sz-theme", onCustom);
    return () => {
      try {
        mq?.removeEventListener?.("change", onChange);
      } catch {}
      window.removeEventListener("sz-theme", onCustom);
    };
  }, []);

  const toggle = () => {
    const next = getCurrentTheme() === "dark" ? "light" : "dark";
    setTheme(next);
    setThemeState(next);
  };

  return (
    <button
      type="button"
      className={`sz-icon-btn ${className}`.trim()}
      aria-label="تغییر تم روشن و تیره"
      title="تغییر تم روشن و تیره"
      onClick={toggle}
    >
      <Icon name={theme === "dark" ? "sun" : "moon"} />
    </button>
  );
}
