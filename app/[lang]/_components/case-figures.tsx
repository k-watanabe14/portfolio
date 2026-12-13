import type { Slug } from "@/lib/content";
import type { Language } from "@/lib/languages";
import { CaseDemo } from "./case-demo";
import { corpora } from "./demo/documents-corpus";
import { prepare } from "./demo/documents-model";
import styles from "./figures.module.css";

export function CaseFigure({ slug, lang }: { slug: Slug; lang: Language }) {
  return (
    <figure className={styles.fig}>
      {slug === "document-analysis" ? (
        <CaseDemo slug={slug} lang={lang} model={prepare(corpora[lang])} />
      ) : (
        <CaseDemo slug={slug} lang={lang} />
      )}
    </figure>
  );
}
