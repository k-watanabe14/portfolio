import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { ask, site } from "@/lib/content";
import { languages, original, type Language } from "@/lib/languages";
import { words } from "@/lib/words";

// 言語より後ろの道。ヘッダーと言語の切り替えが同じ値を見る
export type Path = "" | "/cases" | "/how-i-build" | "/about" | "/work-with-me" | `/cases/${string}`;

export function href(lang: Language, path: Path) {
  return `/${lang}${path}` as const;
}

// ［本人に聞く：…］を、色を変えて出す（lib/content.ts）
export function Text({ children }: { children: string }) {
  const parts = children.split(ask);
  const marks = children.match(ask) ?? [];
  return parts.map((part, i) => (
    <Fragment key={i}>
      {part}
      {marks[i] ? <mark className="ask">{marks[i]}</mark> : null}
    </Fragment>
  ));
}

export function Header({ lang, path }: { lang: Language; path: Path }) {
  const w = words[lang];
  return (
    <header className="site-header">
      <Link className="logo" href={href(lang, "")}>
        {w.name}
      </Link>
      <nav className="site-nav" aria-label={w.menu}>
        <Link href={href(lang, "/cases")}>{w.cases}</Link>
        <Link href={href(lang, "/how-i-build")}>{w.howIBuild}</Link>
        <Link href={href(lang, "/about")}>{w.about}</Link>
        {languages
          .filter((l) => l !== lang)
          .map((l) => (
            <Link key={l} className="lang" href={href(l, path)} lang={l} hrefLang={l}>
              {l === "ja" ? "日本語" : "English"}
            </Link>
          ))}
      </nav>
      <Link className="button button-small" href={href(lang, "/work-with-me")}>
        {w.contact}
      </Link>
    </header>
  );
}

// どのページも、同じ相談の入口で終える（docs/decisions/0035）
export function ContactEnd({ lang }: { lang: Language }) {
  return (
    <section className="contact-end">
      <div className="wrap">
        <h2>ご相談は、メールでどうぞ</h2>
        <p>1営業日以内にお返事します。要件が決まっていなくてもかまいません。</p>
        <p>
          <a className="mail" href={`mailto:${site.email}`}>
            {site.email}
          </a>
        </p>
        <p>
          <Link href={href(lang, "/work-with-me")}>料金と、ご相談からの流れ</Link>
        </p>
      </div>
    </section>
  );
}

export function Footer({ lang }: { lang: Language }) {
  const w = words[lang];
  return (
    <footer className="site-footer">
      <a href={site.linkedin}>LinkedIn</a>
      <a href={site.repository}>{w.thisRepository}</a>
      <span>
        {w.updated} {site.updated}
      </span>
    </footer>
  );
}

export function Page({ lang, path, children }: { lang: Language; path: Path; children: ReactNode }) {
  return (
    <>
      <Header lang={lang} path={path} />
      {children}
      <ContactEnd lang={lang} />
      <Footer lang={lang} />
    </>
  );
}

// 本文がまだ無い言語の版。プロトタイプのあいだだけ（公開の前に、全言語の本文をそろえる。docs/rules/languages.md 3章）
export function ComingSoon({ lang, path }: { lang: Language; path: Path }) {
  return (
    <>
      <Header lang={lang} path={path} />
      <main className="wrap coming-soon">
        <h1>{words[lang].comingSoon}</h1>
      </main>
    </>
  );
}

export const hasBody = (lang: Language) => lang === original;
