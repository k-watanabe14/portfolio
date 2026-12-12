import Image from "next/image";
import Link from "next/link";
import { ViewTransition, type ReactNode } from "react";
import { caseStill } from "@/lib/case-stills";
import { phases, type CaseStudy, type Phase } from "@/lib/content";
import type { Language } from "@/lib/languages";
import { words } from "@/lib/words";
import { CaseFigure } from "../../_components/case-figures";
import { ClosingBand } from "../../_components/closing-band";
import { CalendarIcon, IndustryIcon, PersonIcon } from "../../_components/icons";
import { Phrases } from "../../_components/phrases";
import { More, Text, href } from "../../_components/site";
import ui from "../../_components/site.module.css";
import s from "./page.module.css";
import { StackFigure } from "./stack-figure";

export function Shell({ slug, children }: { slug: string; children: ReactNode }) {
  return (
    <ViewTransition
      name={`case-card-${slug}`}
      share="grow"
      enter={{ "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" }}
      exit={{ "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" }}
      default="none"
    >
      <main className={`${ui.wrap} ${ui.page} ${s.casePage}`} data-case>
        {children}
      </main>
    </ViewTransition>
  );
}

export function Crumb({ lang, c }: { lang: Language; c: CaseStudy }) {
  const w = words[lang];
  return (
    <nav aria-label={w.breadcrumb}>
      <ol className={s.crumb}>
        <li>
          <Link href={href(lang, "")}>{w.home}</Link>
        </li>
        <li>
          <Link href={href(lang, "/cases")} transitionTypes={["case-back"]}>
            {w.cases}
          </Link>
        </li>
        <li aria-current="page">{c.title}</li>
      </ol>
    </nav>
  );
}

export function Head({ lang, c }: { lang: Language; c: CaseStudy }) {
  const w = words[lang];
  return (
    <header className={s.head}>
      <p className={s.kicker} data-rise>
        {c.field}
      </p>
      <h1 className={s.title} data-rise>
        <Phrases>{c.title}</Phrases>
      </h1>
      <ul className={s.facts}>
        <li>
          <PersonIcon size={18} />
          {c.role}
        </li>
        {c.industry ? (
          <li>
            <IndustryIcon size={18} />
            {c.industry}
          </li>
        ) : null}
        <li>
          <CalendarIcon size={18} />
          {w.dates(c.from, c.to)}
        </li>
      </ul>
    </header>
  );
}

export function Result({ lang, c }: { lang: Language; c: CaseStudy }) {
  return (
    <section className={s.result} aria-labelledby="result">
      <h2 id="result" className={s.kicker}>
        {words[lang].result}
      </h2>
      <p className={s.resultText} data-rise>
        <Text phrases>{c.result}</Text>
      </p>
      {c.highlight ? (
        <div className={s.big}>
          <span className={s.bigNum}>
            {c.highlight.value.toLocaleString(lang)}
            <small>{c.highlight.unit}</small>
          </span>
          <span className={s.bigLabel}>{c.highlight.label}</span>
        </div>
      ) : null}
    </section>
  );
}

export function Changes({ lang, c }: { lang: Language; c: CaseStudy }) {
  if (!c.changes) return null;
  const w = words[lang];
  return (
    <section className={s.changes} aria-labelledby="changes" data-reveal>
      <h2 id="changes" className={s.changesHead}>
        {w.changes}
      </h2>
      <dl className={s.changesGrid}>
        {c.changes.map((x, i) => (
          <div key={x.label} className={s.change} style={{ "--i": i }}>
            <dt>{x.label}</dt>
            <dd className={s.changeBefore}>
              <span className="visually-hidden">{w.before}</span>
              {x.before}
            </dd>
            <dd className={s.changeAfter}>
              <span className="visually-hidden">{w.after}</span>
              {x.after}
            </dd>
          </div>
        ))}
      </dl>
      {c.changesNote ? <p className={s.changesNote}>{c.changesNote}</p> : null}
    </section>
  );
}

export function Demo({ lang, c }: { lang: Language; c: CaseStudy }) {
  return (
    <section className={s.demo} aria-labelledby="mechanism">
      <h2 id="mechanism" className={s.kicker}>
        {words[lang].mechanism}
      </h2>
      <CaseFigure slug={c.slug} lang={lang} />
    </section>
  );
}

export function Row({ label, children, reveal = true }: { label: string; children: ReactNode; reveal?: boolean }) {
  return (
    <section className={s.row} data-reveal={reveal ? "" : undefined}>
      <h2 className={s.rowLabel}>
        <Phrases>{label}</Phrases>
      </h2>
      <div className={s.rowBody}>{children}</div>
    </section>
  );
}

export function Actions({ lang, c }: { lang: Language; c: CaseStudy }) {
  const w = words[lang];
  return (
    <Row label={c.reasons ? w.decisions : w.actions} reveal={false}>
      <ol className={s.timeline} data-tl>
        {c.actions.map((a, i) => (
          <li key={a} data-tl-step>
            <span className={s.tlDot} aria-hidden="true">
              {i + 1}
            </span>
            <div className={s.tlBody}>
              <p className={s.what}>
                <Text>{a}</Text>
              </p>
              {c.reasons?.[i] ? (
                <p className={s.why}>
                  <span className={s.whyLabel}>{w.why}</span>
                  <span>
                    <Text>{c.reasons[i]}</Text>
                  </span>
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </Row>
  );
}

export function Hard({ lang, c }: { lang: Language; c: CaseStudy }) {
  if (!c.hard) return null;
  const w = words[lang];
  return (
    <Row label={w.hard}>
      <div className={s.hards}>
        {c.hard.map((h, i) => (
          <article key={h.problem} className={s.hard} style={{ "--i": i }} data-flip>
            <div className={s.hardInner}>
              <div className={s.hardFront}>
                <span className={s.hardNo} aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className={s.hardMark} aria-hidden="true">
                  <svg
                    viewBox="0 0 24 24"
                    width="18"
                    height="18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <path d="M12 7.5v6M12 16.6v.1" />
                  </svg>
                </span>
                <h3 className={s.hardProblem}>
                  <Text phrases>{h.problem}</Text>
                </h3>
                <span className={s.hardPeek} aria-hidden="true">
                  {w.fix}
                  <svg
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 12a8 8 0 1 1-2.4-5.7M20 4.5v4h-4" />
                  </svg>
                </span>
              </div>
              <div className={s.hardBack}>
                <p className={s.hardRecap} aria-hidden="true">
                  {h.problem}
                </p>
                <dl className={s.hardSteps}>
                  <div>
                    <dt>{w.fix}</dt>
                    <dd>
                      <Text>{h.fix}</Text>
                    </dd>
                  </div>
                  <div className={s.hardAfter}>
                    <dt>{w.result}</dt>
                    <dd>
                      <Text>{h.after}</Text>
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </article>
        ))}
      </div>
    </Row>
  );
}

export function Notes({ c }: { c: CaseStudy }) {
  return (c.notes ?? []).map((n) => (
    <Row key={n.heading} label={n.heading}>
      <p className={s.prose}>
        <Text>{n.body}</Text>
      </p>
    </Row>
  ));
}

function PhaseBand({ lang, covered }: { lang: Language; covered: Phase[] }) {
  const w = words[lang];
  return (
    <ol className={s.band} data-reveal>
      {phases.map((p, i) => {
        const on = covered.includes(p);
        const link = on && i < phases.length - 1 && covered.includes(phases[i + 1]);
        return (
          <li
            key={p}
            className={on ? s.bandOn : undefined}
            data-link={link ? "" : undefined}
            aria-hidden={on ? undefined : true}
            style={{ "--i": i }}
          >
            <span className={s.bandDot} aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className={s.bandName}>{w.phaseNames[p]}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function Role({ lang, c }: { lang: Language; c: CaseStudy }) {
  const w = words[lang];
  return (
    <Row label={w.role}>
      <p className={s.roleName}>{c.role}</p>
      <p className={s.prose}>
        <Text>{c.roleDetail}</Text>
      </p>
      <h3 className={s.subLabel}>{w.phases}</h3>
      <PhaseBand lang={lang} covered={c.phases} />
      {c.link && c.linkLabel ? (
        <p className={s.siteLink}>
          <a href={c.link} target="_blank" rel="noopener noreferrer">
            {c.linkLabel}
            <span className="visually-hidden">{words[lang].external}</span>
          </a>
        </p>
      ) : null}
    </Row>
  );
}

export function Tech({ lang, c }: { lang: Language; c: CaseStudy }) {
  return (
    <Row label={words[lang].technologies}>
      {c.stack ? (
        <StackFigure lang={lang} stack={c.stack} />
      ) : (
        <ul className={s.chips}>
          {c.technologies.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      )}
    </Row>
  );
}

export function Contact({ lang, body }: { lang: Language; body: string }) {
  return (
    <section className={s.contact} aria-labelledby="case-contact" data-reveal>
      <ClosingBand lang={lang} id="case-contact" body={body} track="case" />
    </section>
  );
}

export function Neighbors({ lang, previous, next }: { lang: Language; previous: CaseStudy; next: CaseStudy }) {
  const w = words[lang];
  const card = (to: CaseStudy, label: string, dir: "nav-back" | "nav-forward") => (
    <Link className={s.nCard} href={href(lang, `/cases/${to.slug}`)} transitionTypes={[dir]}>
      <span className={s.nThumb}>
        <Image src={caseStill(to.slug, lang)} alt="" sizes="(max-width: 671px) 128px, 540px" />
      </span>
      <span className={s.nMeta}>
        <span className={s.nDir}>{label}</span>
        <span>{to.field}</span>
      </span>
      <span className={s.nTitle}>
        <Phrases>{to.title}</Phrases>
      </span>
    </Link>
  );
  return (
    <>
      <nav className={s.neighbors} aria-label={w.cases}>
        {card(previous, w.previousCase, "nav-back")}
        {card(next, w.nextCase, "nav-forward")}
      </nav>
      <div className={`${ui.bandMore} ${s.more}`}>
        <More href={href(lang, "/cases")}>{w.cases}</More>
      </div>
    </>
  );
}
