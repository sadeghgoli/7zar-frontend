"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "@/components/sunzar/Icons";
import styles from "./AnnouncementModal.module.css";

export default function AnnouncementModal() {
  const [open, setOpen] = useState(true);
  const dialogRef = useRef(null);
  const confirmRef = useRef(null);
  const previousFocusRef = useRef(null);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    confirmRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = dialogRef.current?.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable?.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;

      const previousFocus = previousFocusRef.current;
      if (previousFocus && typeof previousFocus.focus === "function") {
        previousFocus.focus();
      }
    };
  }, [open, close]);

  if (!open) return null;

  const handleBackdropMouseDown = (event) => {
    if (event.target === event.currentTarget) close();
  };

  return (
    <div className={styles.backdrop} onMouseDown={handleBackdropMouseDown}>
      <div
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="announcement-title"
        aria-describedby="announcement-description"
      >
        <span className={styles.glow} aria-hidden="true" />

        <button type="button" className={styles.closeBtn} onClick={close} aria-label="بستن اطلاعیه">
          <Icon name="close" />
        </button>

        <div className={styles.content}>
          <span className={styles.iconWrap} aria-hidden="true">
            <Icon name="bell" className={styles.bell} />
          </span>

          <span className={styles.eyebrow}>
            <i aria-hidden="true" />
            اطلاعیه مهم
          </span>

          <h2 id="announcement-title" className={styles.title}>
            خرید موقتاً غیرفعال است
          </h2>

          <p id="announcement-description" className={styles.description}>
            به علت ارتقای زیرساخت، امکان خرید تا{" "}
            <strong className={styles.highlight}>۲۴ ساعت آینده</strong> وجود ندارد.
          </p>

          <p className={styles.note}>از صبر و همراهی شما سپاسگزاریم.</p>

          <button
            ref={confirmRef}
            type="button"
            className={`sz-btn sz-btn-dark sz-btn-wide ${styles.confirmBtn}`}
            onClick={close}
          >
            متوجه شدم
          </button>
        </div>
      </div>
    </div>
  );
}
