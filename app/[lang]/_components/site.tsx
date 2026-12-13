import type { Route } from "next";
import Link from "next/link";
import { Fragment, ViewTransition, type ReactNode } from "react";
import { ask, type Slug } from "@/lib/content";
import { languageInfo, languages, type Language } from "@/lib/languages";
import { words } from "@/lib/words";
import { Phrases } from "./phrases";
import styles from "./site.module.css";

export type Path = "" | "/cases" | `/cases/${Slug}` | "/profile" | "/contact";

export function href<P extends Path>(lang: Language, path: P) {
  return `/${lang}${path}` as const;
}

export function Text({ children, phrases = false }: { children: string; phrases?: boolean }) {
  const parts = children.split(ask);
  const marks = children.match(ask) ?? [];
  const show = (text: string) => (phrases ? <Phrases>{text}</Phrases> : text);
  return parts.map((part, i) => (
    <Fragment key={i}>
      {show(part)}
      {marks[i] ? <mark className={styles.ask}>{show(marks[i])}</mark> : null}
    </Fragment>
  ));
}

export function Heading({ children, level = 2 }: { children: ReactNode; level?: 1 | 2 }) {
  const Tag = level === 1 ? "h1" : "h2";
  return (
    <Tag className={styles.heading}>{typeof children === "string" ? <Phrases>{children}</Phrases> : children}</Tag>
  );
}

export function More<T extends string>({
  href: to,
  children,
  lang,
  primary = false,
  track,
}: {
  href: Route<T>;
  children: ReactNode;
  lang?: Language;
  primary?: boolean;
  track?: string;
}) {
  if (to.startsWith("/")) {
    return (
      <Link
        className={primary ? styles.button : styles.more}
        href={to}
        data-track={track ? "contact-click" : undefined}
        data-track-place={track}
      >
        <span>{children}</span>
        <span className={styles.arrow} aria-hidden="true">
          →
        </span>
      </Link>
    );
  }
  return (
    <a className={`${styles.more} ${styles.moreExternal}`} href={to} target="_blank" rel="noopener noreferrer">
      <span>{children}</span>
      {lang ? <span className="visually-hidden">{words[lang].external}</span> : null}
      <span className={styles.arrow} aria-hidden="true">
        <ExternalArrow />
      </span>
    </a>
  );
}

export function ExternalArrow({ size = 12 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 12 12"
      width={size}
      height={size}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
    >
      <path d="M3 9 9 3M4.5 3H9v4.5" />
    </svg>
  );
}

function Globe() {
  return (
    <svg
      className={styles.globe}
      viewBox="0 0 24 24"
      width="16"
      height="16"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9M12 3c-2.5 2.6-3.8 5.6-3.8 9s1.3 6.4 3.8 9" />
    </svg>
  );
}

function current(path: Path, to: Path) {
  return path === to || path.startsWith(`${to}/`);
}

export function Header({ lang, path }: { lang: Language; path: Path }) {
  const w = words[lang];
  const nav: { to: Path; label: string }[] = [
    { to: "/cases", label: w.cases },
    { to: "/profile", label: w.about },
  ];
  return (
    <ViewTransition name="site-header">
      <header className={styles.siteHeader}>
        <div className={styles.siteHeaderInner}>
          <Link className={styles.logo} href={href(lang, "")} lang="en" aria-current={path === "" ? "page" : undefined}>
            Kazuma Watanabe
          </Link>
          <nav className={styles.siteNav} aria-label={w.menu}>
            {nav.map((n) => (
              <Link key={n.to} href={href(lang, n.to)} aria-current={current(path, n.to) ? "page" : undefined}>
                {n.label}
              </Link>
            ))}
            <Link
              className={styles.navCta}
              href={href(lang, "/contact")}
              data-track="contact-click"
              data-track-place="header"
              aria-current={current(path, "/contact") ? "page" : undefined}
            >
              {w.contact}
            </Link>
          </nav>
        </div>
      </header>
    </ViewTransition>
  );
}

export function PageTitle({ children, lead }: { children: ReactNode; lead?: ReactNode }) {
  return (
    <div className={styles.pageTitle}>
      <Heading level={1}>{children}</Heading>
      {lead ? <p className={styles.lead}>{lead}</p> : null}
    </div>
  );
}

export function Footer({ lang, path }: { lang: Language; path: Path }) {
  return (
    <footer className={styles.siteFooter}>
      {languages
        .filter((l) => l !== lang)
        .map((l) => (
          <Link key={l} className={styles.lang} href={href(l, path)} lang={l} hrefLang={l}>
            <Globe />
            {languageInfo[l].name}
          </Link>
        ))}
      <small lang="en">© Kazuma Watanabe</small>
    </footer>
  );
}

export function Page({ lang, path, children }: { lang: Language; path: Path; children: ReactNode }) {
  return (
    <>
      <Header lang={lang} path={path} />
      {children}
      <Footer lang={lang} path={path} />
    </>
  );
}
