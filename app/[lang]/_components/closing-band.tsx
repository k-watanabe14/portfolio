import Image from "next/image";
import { cx } from "@/lib/cx";
import type { Language } from "@/lib/languages";
import { words } from "@/lib/words";
import portrait from "@/public/images/portrait.jpg";
import { Phrases } from "./phrases";
import { More, href } from "./site";
import styles from "./closing-band.module.css";

// ページの終わりの、お問い合わせへの帯。トップと事例のページで同じものを使う
export function ClosingBand({
  lang,
  id,
  body,
  track,
  className,
  motion = false,
}: {
  lang: Language;
  id: string;
  body: string;
  /** 問い合わせへのクリックを数えるときの、置き場所の名前 */
  track: string;
  className?: string;
  /** トップの動き（top-motion）が、スクロールに合わせて帯を広げる */
  motion?: boolean;
}) {
  const w = words[lang];
  return (
    <div className={cx(styles.band, className)} data-band={motion ? "" : undefined}>
      <Image className={styles.photo} src={portrait} alt="" sizes="112px" />
      <div>
        <h2 id={id} className={styles.title}>
          {w.contact}
        </h2>
        <p className={styles.body}>
          <Phrases>{body}</Phrases>
        </p>
      </div>
      <More href={href(lang, "/contact")} primary track={track}>
        {w.contact}
      </More>
    </div>
  );
}
