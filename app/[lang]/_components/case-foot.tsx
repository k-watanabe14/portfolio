import type { ReactNode } from "react";
import { ArrowIcon } from "./icons";
import styles from "./case-foot.module.css";

export function CaseFoot({ children }: { children: ReactNode }) {
  return (
    <span className={styles.foot}>
      <span className={styles.title}>{children}</span>
      <span className={styles.arrow} aria-hidden="true">
        <ArrowIcon size={16} />
      </span>
    </span>
  );
}
