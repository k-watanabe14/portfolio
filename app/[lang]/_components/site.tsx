import type { Route } from "next";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { ask } from "@/lib/content";
import { languages, original, type Language } from "@/lib/languages";
import { words } from "@/lib/words";

// 見出しは横書き。大きな英字の下に日本語を添える（docs/decisions/0061）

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
    <Tag className="heading">
      <span className="heading-en" lang="en" aria-hidden="true">
        {en}
      </span>
      <span className="heading-ja">{children}</span>
    </Tag>
  );
}

// リンクとボタン。IBM Carbon Design System の Button に沿い、主な行き先は塗りのボタン（primary）、
// ほかは文字と矢印にする（docs/decisions/0062）。ほかのサイトへ飛ぶものは、矢印を斜めにして分ける（docs/decisions/0048）
export function More({
  href: to,
  children,
  lang,
  primary = false,
}: {
  href: string;
  children: ReactNode;
  lang?: Language;
  primary?: boolean;
}) {
  if (to.startsWith("/")) {
    return (
      <Link className={primary ? "button" : "more"} href={to as Parameters<typeof Link>[0]["href"]}>
        <span>{children}</span>
        <span className="arrow" aria-hidden="true">
          →
        </span>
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

// いま開いているページか。事例の詳細は、事例の中にいるとみなす
function current(path: Path, to: Path) {
  if (to === "") return path === "";
  return path === to || path.startsWith(`${to}/`);
}

// 全幅のバー。PC では上に残す。お問い合わせだけを塗りのボタンにする（docs/decisions/0062）
// 言語の切り替えはフッターにある
export function Header({ lang, path }: { lang: Language; path: Path }) {
  const w = words[lang];
  const nav: { to: Path; label: string }[] = [
    { to: "", label: w.home },
    { to: "/cases", label: w.cases },
    { to: "/about", label: w.about },
  ];
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link className="logo" href={href(lang, "")}>
          <span className="logo-name" lang="en">
            Kazuma Watanabe
          </span>
          <span className="logo-sub">
            {/* 英語の版では、名前が上の行と同じになるので出さない */}
            {w.name === "Kazuma Watanabe" ? null : <span>{w.name}</span>}
            <span>AI コンサルティング・開発</span>
          </span>
        </Link>
        <nav className="site-nav" aria-label={w.menu}>
          {nav.map((n) => (
            <Link key={n.to} href={href(lang, n.to)} aria-current={current(path, n.to) ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
          <Link
            className="nav-cta"
            href={href(lang, "/contact")}
            aria-current={current(path, "/contact") ? "page" : undefined}
          >
            {w.contact}
          </Link>
        </nav>
      </div>
    </header>
  );
}

// 下のページの題。英字のラベルと、縦書きの見出し
export function PageTitle({ en, children }: { en: string; children: ReactNode }) {
  return (
    <div className="page-title">
      <Heading en={en} level={1}>
        {children}
      </Heading>
    </div>
  );
}

// どのページも、お問い合わせへの1行で終える（docs/decisions/0035・0053）
export function ContactEnd({ lang }: { lang: Language }) {
  const w = words[lang];
  return (
    <section className="contact-end" aria-label={w.contact}>
      <p>1営業日以内にお返事します。要件が決まっていなくてもかまいません。</p>
      <More href={href(lang, "/contact")} primary>
        {w.contact}
      </More>
    </section>
  );
}

// 言語の切り替えと、著作権の表示。LinkedIn はトップの経歴の段と自己紹介のページにある（docs/decisions/0057・0062）
export function Footer({ lang, path }: { lang: Language; path: Path }) {
  return (
    <footer className="site-footer">
      {/* 地球のアイコンに、言語の名前をその言語で添える。旗は使わない（docs/rules/screen.md 2章） */}
      {languages
        .filter((l) => l !== lang)
        .map((l) => (
          <Link key={l} className="lang" href={href(l, path)} lang={l} hrefLang={l}>
            <Globe />
            {l === "ja" ? "日本語" : "English"}
          </Link>
        ))}
      <small lang="en">© {new Date().getFullYear()} Kazuma Watanabe</small>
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
      <Footer lang={lang} path={path} />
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
      <Footer lang={lang} path={path} />
    </>
  );
}

export const hasBody = (lang: Language) => lang === original;
