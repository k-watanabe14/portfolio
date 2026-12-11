import type { Route } from "next";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { ask, caseMeta, caseStudies, site, type CaseStudy } from "@/lib/content";
import { languages, original, type Language } from "@/lib/languages";
import { words } from "@/lib/words";
import { AreaIcon } from "./icons";

// 見た目の手本は yasudayuko.com（docs/rules/screen.md 4章）。縦書きの見出しと英字のラベル、丸い矢印のリンク

// 言語より後ろの道。ヘッダーと言語の切り替えが同じ値を見る
export type Path = "" | "/cases" | `/cases/${string}` | "/about" | "/contact";

// typedRoutes は、事例の詳細の道（/ja/cases/${string}）を和の型のままでは受けないので、Route として渡す
export function href(lang: Language, path: Path) {
  return `/${lang}${path}` as Route;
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

// 丸い矢印のリンク。ほかのサイトへ飛ぶものは、矢印を斜めにして分ける（docs/decisions/0048）
export function More({ href: to, children, lang }: { href: string; children: ReactNode; lang?: Language }) {
  if (to.startsWith("/")) {
    return (
      <Link className="more" href={to as Parameters<typeof Link>[0]["href"]}>
        <span>{children}</span>
        <span className="arrow" aria-hidden="true" />
      </Link>
    );
  }
  return (
    <a className="more more-external" href={to}>
      <span>{children}</span>
      {lang ? <span className="visually-hidden">（{words[lang].external}）</span> : null}
      <span className="arrow" aria-hidden="true">
        <ExternalArrow />
      </span>
    </a>
  );
}

// ほかのサイトへ飛ぶことを示す、斜めの矢印
export function ExternalArrow({ size = 12 }: { size?: number }) {
  return (
    <svg className="external-arrow" viewBox="0 0 12 12" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2">
      <path d="M3 9 9 3M4.5 3H9v4.5" />
    </svg>
  );
}

function Globe() {
  return (
    <svg className="globe" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9M12 3c-2.5 2.6-3.8 5.6-3.8 9s1.3 6.4 3.8 9" />
    </svg>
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
        <Link href={href(lang, "")}>{w.home}</Link>
        <Link href={href(lang, "/cases")}>{w.cases}</Link>
        <Link href={href(lang, "/about")}>{w.about}</Link>
        <Link href={href(lang, "/contact")}>{w.contact}</Link>
        {/* 地球のアイコンに、言語の名前をその言語で添える。旗は使わない（docs/rules/screen.md 2章） */}
        {languages
          .filter((l) => l !== lang)
          .map((l) => (
            <Link key={l} className="lang" href={href(l, path)} lang={l} hrefLang={l}>
              <Globe />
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

// どのページも、同じお問い合わせの入口で終える（docs/decisions/0035・0046）
export function ContactEnd({ lang }: { lang: Language }) {
  const w = words[lang];
  return (
    <section className="contact-end">
      <div className="panel">
        <Heading en="Contact">{w.contact}</Heading>
        <div className="contact-body">
          <p>1営業日以内にお返事します。要件が決まっていなくてもかまいません。</p>
          <More href={href(lang, "/contact")}>{w.toForm}</More>
        </div>
      </div>
    </section>
  );
}

// 著作権の表示と LinkedIn だけを置く（docs/decisions/0047）
export function Footer({ lang }: { lang: Language }) {
  const w = words[lang];
  return (
    <footer className="site-footer">
      <small lang="en">© {new Date().getFullYear()} Kazuma Watanabe</small>
      <a className="footer-link" href={site.linkedin}>
        LinkedIn
        <span className="visually-hidden">（{w.external}）</span>
        <ExternalArrow />
      </a>
    </footer>
  );
}

// お問い合わせのページは、それ自体が入口なので、終わりの入口を置かない
export function Page({ lang, path, children }: { lang: Language; path: Path; children: ReactNode }) {
  return (
    <>
      <Header lang={lang} path={path} />
      {children}
      {path === "/contact" ? null : <ContactEnd lang={lang} />}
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

// トップでは題だけを並べる。件数が多いので、要約は事例のページに任せる（docs/decisions/0042）
// 代表的な事例を、要約つきで並べる。各件は詳細のページへ飛ぶ（docs/decisions/0043）
export function CaseList({ lang, items }: { lang: Language; items: CaseStudy[] }) {
  return (
    <ol className="case-list">
      {items.map((c) => (
        <li key={c.slug}>
          <p className="case-meta">
            <AreaIcon area={c.area} size={18} />
            {c.field}　{caseMeta(c)}
          </p>
          <Link className="case-title" href={href(lang, `/cases/${c.slug}`)}>
            {c.title}
          </Link>
          <p>
            <Text>{c.summary}</Text>
          </p>
        </li>
      ))}
    </ol>
  );
}

// 事例は、仕事（依頼と前職）を主に、開発（自分で作ったもの）を副に置く（docs/decisions/0039）
export function CaseGroups({ lang }: { lang: Language }) {
  const w = words[lang];
  return (
    <>
      <CaseList lang={lang} items={caseStudies.filter((c) => c.group === "work" && c.representative)} />
      <div className="sub">
        <h3 className="sub-heading">{w.development}</h3>
        <CaseList lang={lang} items={caseStudies.filter((c) => c.group === "development" && c.representative)} />
      </div>
    </>
  );
}
