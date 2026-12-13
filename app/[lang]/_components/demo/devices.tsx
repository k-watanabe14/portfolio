import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./demo.module.css";

function StatusIcons() {
  return (
    <span className={styles.icons} aria-hidden="true">
      <svg viewBox="0 0 18 12" width="18" height="12">
        <rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor" />
        <rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor" />
        <rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor" />
        <rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor" />
      </svg>
      <svg viewBox="0 0 16 12" width="16" height="12">
        <path
          d="M8 11.2 5.6 8.6a3.4 3.4 0 0 1 4.8 0zM3.4 6.4a6.6 6.6 0 0 1 9.2 0l-1.1 1.2a5 5 0 0 0-7 0zM1.1 4.1a9.9 9.9 0 0 1 13.8 0l-1.1 1.2a8.3 8.3 0 0 0-11.6 0z"
          fill="currentColor"
        />
      </svg>
      <svg viewBox="0 0 27 12" width="27" height="12">
        <rect x="0.5" y="0.5" width="23" height="11" rx="3.5" fill="none" stroke="currentColor" opacity="0.4" />
        <rect x="2" y="2" width="17" height="8" rx="2" fill="currentColor" />
        <path d="M25 4v4a2 2 0 0 0 0-4z" fill="currentColor" opacity="0.45" />
      </svg>
    </span>
  );
}

export function Phone({
  time,
  tone = "light",
  className,
  children,
}: {
  time: string;
  tone?: "light" | "dark";
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cx(styles.phone, className)}>
      <div className={styles.glass}>
        <div className={cx(styles.status, tone === "dark" && styles.statusDark)}>
          <span className={styles.time}>{time}</span>
          <span className={styles.island} aria-hidden="true" />
          <StatusIcons />
        </div>
        <div className={styles.view}>{children}</div>
        <span className={styles.home} aria-hidden="true" />
      </div>
    </div>
  );
}

export function Tablet({ time, className, children }: { time: string; className?: string; children: ReactNode }) {
  return (
    <div className={cx(styles.tablet, className)}>
      <div className={styles.glass}>
        <div className={cx(styles.status, styles.statusSlim)}>
          <span className={styles.time}>{time}</span>
          <StatusIcons />
        </div>
        <div className={styles.view}>{children}</div>
        <span className={styles.home} aria-hidden="true" />
      </div>
    </div>
  );
}

export function Browser({
  address,
  className,
  children,
}: {
  address: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cx(styles.browser, className)}>
      <div className={styles.chrome} aria-hidden="true">
        <span className={styles.lights}>
          <i />
          <i />
          <i />
        </span>
        <span className={styles.address}>
          <svg viewBox="0 0 12 14" width="9" height="11">
            <path d="M3 6V4.2a3 3 0 0 1 6 0V6" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <rect x="1.5" y="6" width="9" height="7" rx="1.6" fill="currentColor" />
          </svg>
          {address}
        </span>
      </div>
      <div className={styles.page}>{children}</div>
    </div>
  );
}
