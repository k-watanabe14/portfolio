import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { ask, site } from "@/lib/content";
import { languages, original, type Language } from "@/lib/languages";
import { words } from "@/lib/words";

// 見た目の手本は yasudayuko.com（docs/rules/screen.md 4章）。縦書きの見出しと英字のラベル、丸い矢印のリンク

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

// 縦書きの見出しに、小さな英字のラベルを添える。スマホでは横に寝かせる
export function Heading({ en, children, level = 2 }: { en: string; children: ReactNode; level?: 1 | 2 }) {
  const Tag = level === 1 ? "h1" : "h2";
  return (
    <Tag className="v-heading">
      <span className="v-ja">{children}</span>
      <span className="v-en" lang="en">
        {en}
      </span>
    </Tag>
  );
}

// 丸い矢印のリンク
export function More({ href: to, children }: { href: string; children: ReactNode }) {
  const inner = (
    <>
      <span>{children}</span>
      <span className="arrow" aria-hidden="true" />
    </>
  );
  return to.startsWith("/") ? (
    <Link className="more" href={to as Parameters<typeof Link>[0]["href"]}>
      {inner}
    </Link>
  ) : (
    <a className="more" href={to}>
      {inner}
    </a>
  );
}

export function Header({ lang, path }: { lang: Language; path: Path }) {
  const w = words[lang];
  return (
    <header className="site-header">
      <Link className="logo" href={href(lang, "")}>
        <span className="logo-role">AI コンサルティング・開発</span>
        <span className="logo-name" lang="en">
          Kazuma Watanabe
        </span>
        <span className="logo-ja">{w.name}</span>
      </Link>
      <nav className="site-nav" aria-label={w.menu}>
        <Link href={href(lang, "")}>Home</Link>
        <Link href={href(lang, "/cases")}>{w.cases}</Link>
        <Link href={href(lang, "/how-i-build")}>{w.howIBuild}</Link>
        <Link href={href(lang, "/about")}>{w.about}</Link>
        <Link href={href(lang, "/work-with-me")}>{w.contact}</Link>
        {languages
          .filter((l) => l !== lang)
          .map((l) => (
            <Link key={l} className="lang" href={href(l, path)} lang={l} hrefLang={l}>
              {l === "ja" ? "日本語" : "English"}
            </Link>
          ))}
      </nav>
    </header>
  );
}

// 下のページの題。英字のラベルと、縦書きの見出し
export function PageTitle({ en, children }: { en: string; children: ReactNode }) {
  return (
    <div className="page-title">
      <p className="page-label" lang="en">
        {en}
      </p>
      <Heading en={en} level={1}>
        {children}
      </Heading>
    </div>
  );
}

// どのページも、同じ相談の入口で終える（docs/decisions/0035）
export function ContactEnd({ lang }: { lang: Language }) {
  return (
    <section className="contact-end">
      <div className="panel">
        <Heading en="Contact">ご相談・ご依頼</Heading>
        <div className="contact-body">
          <p>ご相談は、メールでどうぞ。1営業日以内にお返事します。要件が決まっていなくてもかまいません。</p>
          <p>
            <a className="mail" href={`mailto:${site.email}`}>
              {site.email}
            </a>
          </p>
          <More href={href(lang, "/work-with-me")}>料金と、ご相談からの流れ</More>
        </div>
      </div>
    </section>
  );
}

export function Footer({ lang }: { lang: Language }) {
  const w = words[lang];
  return (
    <footer className="site-footer">
      <span className="footer-name" lang="en">
        Kazuma Watanabe
      </span>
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
