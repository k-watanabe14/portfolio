import type { ReactNode } from "react";
import { ArrowIcon } from "./icons";
import styles from "./case-foot.module.css";

/** arrow は、押せるカードのときだけ。押せない絵に矢印を付けると、押せるように見える */
export function CaseFoot({ children, arrow = true }: { children: ReactNode; arrow?: boolean }) {
  return (
    <span className={styles.foot}>
      <span className={styles.title}>{children}</span>
      {arrow ? (
        <span className={styles.arrow} aria-hidden="true">
          <ArrowIcon size={16} />
        </span>
      ) : null}
    </span>
  );
}
