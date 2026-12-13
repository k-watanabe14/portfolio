"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { isLanguage, original } from "@/lib/languages";
import { words } from "@/lib/words";
import ui from "./_components/site.module.css";
import styles from "../not-found.module.css";

export default function PageFailed({ error, retry }: { error: unknown; retry: () => void }) {
  const params = useParams<{ lang: string }>();
  const lang = isLanguage(params.lang) ? params.lang : original;
  const w = words[lang];

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className={`${ui.wrap} ${styles.notFound}`}>
      <section className={styles.notFoundSection}>
        <h1>{w.pageFailed}</h1>
        <p className={styles.actions}>
          <button type="button" className={ui.button} onClick={() => retry()}>
            {w.retry}
          </button>
          <Link className={ui.more} href={`/${lang}`}>
            {w.home}
          </Link>
        </p>
      </section>
    </main>
  );
}
