import type { Language } from "@/lib/languages";

type Article = { doc: string; article?: number; page: number; title: string; body: string[] };

const rules: Record<Language, Article[]> = {
  ja: [
    {
      doc: "旅費規程.pdf",
      article: 10,
      page: 3,
      title: "出張の申請",
      body: [
        "出張の前に申請を出し、上長の承認を得ること。",
        "急な用事で前もって申請できないときは、戻った日から○日以内に申請すること。",
      ],
    },
    {
      doc: "旅費規程.pdf",
      article: 11,
      page: 3,
      title: "交通費",
      body: [
        "交通費は、最も経済的な経路と方法による運賃の実費を支給する。",
        "新幹線と特急は、片道○km以上の出張で使うことができる。",
      ],
    },
    {
      doc: "旅費規程.pdf",
      article: 12,
      page: 4,
      title: "日当",
      body: [
        "国内出張の日当は、1日につき○○円とする。",
        "日帰りの出張で、移動が○時間に満たないときは、日当を支給しない。",
      ],
    },
    {
      doc: "旅費規程.pdf",
      article: 13,
      page: 4,
      title: "宿泊料",
      body: [
        "宿泊を伴う出張には、日当のほかに、1泊につき○○円の宿泊料を支給する。",
        "会社が宿を手配したときは、宿泊料を支給しない。",
      ],
    },
    {
      doc: "旅費規程.pdf",
      article: 14,
      page: 5,
      title: "旅費の精算",
      body: ["旅費は、戻った日から○日以内に、経費精算システムで精算すること。", "精算には、領収書を添付すること。"],
    },
    {
      doc: "出張の手引き.pdf",
      page: 2,
      title: "出張の流れ",
      body: ["出張の前に、申請と、交通機関と宿の予約を済ませてください。", "戻ったら、領収書をそろえて精算します。"],
    },
    {
      doc: "就業規則.pdf",
      article: 20,
      page: 12,
      title: "年次有給休暇",
      body: [
        "年次有給休暇を取得するときは、原則として取得する日の○日前までに申請しなければならない。",
        "会社は、業務に大きな支障があるときに限り、取得する日を変えるよう求めることができる。",
      ],
    },
    {
      doc: "就業規則.pdf",
      article: 21,
      page: 12,
      title: "欠勤と遅刻",
      body: ["病気などで欠勤や遅刻をするときは、始業の時刻までに上長へ連絡しなければならない。"],
    },
    {
      doc: "就業規則.pdf",
      article: 22,
      page: 13,
      title: "在宅勤務",
      body: [
        "在宅勤務をするときは、前日までに勤怠システムで申請し、上長の承認を得ること。",
        "在宅勤務の日も、始業と終業の時刻を勤怠システムに記録しなければならない。",
      ],
    },
    {
      doc: "就業規則.pdf",
      article: 23,
      page: 13,
      title: "特別休暇",
      body: [
        "本人が結婚するときは、○日の特別休暇を取得できる。",
        "家族が亡くなったときは、続柄に応じて特別休暇を取得できる。",
      ],
    },
    {
      doc: "就業規則.pdf",
      article: 35,
      page: 18,
      title: "通勤手当",
      body: ["通勤手当は、最も経済的な経路による定期券の代金を支給する。"],
    },
    {
      doc: "勤怠システムの使い方.pdf",
      page: 3,
      title: "休暇の申請",
      body: [
        "休暇は、勤怠システムの「休暇申請」から申請します。",
        "急な休みは、当日に上長へ連絡し、あとから申請してください。",
      ],
    },
    {
      doc: "勤怠システムの使い方.pdf",
      page: 4,
      title: "打刻の修正",
      body: ["打刻を忘れたときは、「打刻修正」から理由を書いて申請します。"],
    },
    {
      doc: "情報セキュリティ規程.pdf",
      article: 8,
      page: 8,
      title: "情報機器の持出し",
      body: [
        "PC などの情報機器を社外に持ち出すときは、持出し申請を行い、上長の承認を得ること。",
        "持ち出した機器は、身に付けるか、鍵のかかる場所に保管すること。",
      ],
    },
    {
      doc: "情報セキュリティ規程.pdf",
      article: 9,
      page: 8,
      title: "社外での利用",
      body: ["社外で PC を使うときは、のぞき見防止のフィルターを付けること。", "公共の無線 LAN への接続は禁止する。"],
    },
    {
      doc: "情報セキュリティ規程.pdf",
      article: 10,
      page: 9,
      title: "紛失",
      body: ["パソコンなどの情報機器をなくしたときは、すぐに情報システム部へ連絡すること。"],
    },
    {
      doc: "情報セキュリティ規程.pdf",
      article: 11,
      page: 9,
      title: "パスワード",
      body: ["パスワードは○文字以上とし、ほかの人に教えないこと。"],
    },
    {
      doc: "PC 利用ガイド.pdf",
      page: 5,
      title: "社外での利用",
      body: [
        "社外では、のぞき見防止のフィルターを付けて使ってください。",
        "席を離れるときは、必ず画面をロックしてください。",
      ],
    },
    {
      doc: "持出し申請の手順.pdf",
      page: 1,
      title: "申請の出し方",
      body: ["持出し申請は、社内ポータルの「申請」から出します。", "機器を返したら、申請の画面で返却を登録します。"],
    },
    {
      doc: "経費精算規程.pdf",
      article: 5,
      page: 2,
      title: "精算の締め日",
      body: [
        "経費の精算は、毎月○日を締め日とし、その月の分をまとめて申請すること。",
        "締め日を過ぎた分は、翌月の分として申請すること。",
      ],
    },
    {
      doc: "経費精算規程.pdf",
      article: 6,
      page: 2,
      title: "領収書",
      body: ["精算の申請には、領収書の原本か、その画像を添付すること。"],
    },
    {
      doc: "総務の手引き.pdf",
      page: 6,
      title: "名刺の発注",
      body: ["名刺は、社内ポータルの「名刺発注」から注文します。", "届くまで、○営業日ほどかかります。"],
    },
    { doc: "総務の手引き.pdf", page: 8, title: "健康診断", body: ["定期健康診断は、毎年○月に社内で行います。"] },
  ],
  en: [
    {
      doc: "Travel rules.pdf",
      article: 10,
      page: 3,
      title: "Trip requests",
      body: [
        "Before a trip, file a request and obtain your manager's approval.",
        "If there is no time to apply in advance, file it within ○ days of returning.",
      ],
    },
    {
      doc: "Travel rules.pdf",
      article: 11,
      page: 3,
      title: "Transport",
      body: [
        "Transport is reimbursed at the actual fare of the most economical route.",
        "Bullet trains and limited express trains may be used for trips of ○ km or more one way.",
      ],
    },
    {
      doc: "Travel rules.pdf",
      article: 12,
      page: 4,
      title: "Daily allowance",
      body: [
        "The daily allowance for domestic business trips is ○○ yen per day.",
        "No daily allowance is given for day trips with under ○ hours of travel.",
      ],
    },
    {
      doc: "Travel rules.pdf",
      article: 13,
      page: 4,
      title: "Lodging",
      body: [
        "Trips with an overnight stay also receive a lodging allowance of ○○ yen per night, on top of the daily allowance.",
        "No lodging allowance is given when the company books the hotel.",
      ],
    },
    {
      doc: "Travel rules.pdf",
      article: 14,
      page: 5,
      title: "Settlement",
      body: [
        "Settle travel expenses in the expense system within ○ days of returning.",
        "Attach receipts to the claim.",
      ],
    },
    {
      doc: "Travel guide.pdf",
      page: 2,
      title: "Trip steps",
      body: [
        "Before a trip, file the request and book transport and a hotel.",
        "After returning, gather your receipts and settle the expenses.",
      ],
    },
    {
      doc: "Work rules.pdf",
      article: 20,
      page: 12,
      title: "Paid leave",
      body: [
        "To take paid leave, as a rule, request it ○ days before the day off.",
        "Only when work would be seriously affected may the company ask you to change the day.",
      ],
    },
    {
      doc: "Work rules.pdf",
      article: 21,
      page: 12,
      title: "Absence and lateness",
      body: ["If you will be absent or late due to illness, tell your manager before the workday starts."],
    },
    {
      doc: "Work rules.pdf",
      article: 22,
      page: 13,
      title: "Remote work",
      body: [
        "For remote work, request it in the attendance system by the day before and obtain your manager's approval.",
        "On remote work days, also record your start and end times in the attendance system.",
      ],
    },
    {
      doc: "Work rules.pdf",
      article: 23,
      page: 13,
      title: "Special leave",
      body: [
        "When you get married, you may take ○ days of special leave.",
        "When a family member dies, you may take special leave depending on the relationship.",
      ],
    },
    {
      doc: "Work rules.pdf",
      article: 35,
      page: 18,
      title: "Commuting allowance",
      body: ["The commuting allowance covers a commuter pass on the most economical route."],
    },
    {
      doc: "Attendance system guide.pdf",
      page: 3,
      title: "Requesting leave",
      body: [
        "Request leave from “Leave request” in the attendance system.",
        "For sudden leave, tell your manager that day and request it afterwards.",
      ],
    },
    {
      doc: "Attendance system guide.pdf",
      page: 4,
      title: "Fixing clock-ins",
      body: ["If you forget to clock in, request a fix from “Clock-in fix” with a reason."],
    },
    {
      doc: "Security rules.pdf",
      article: 8,
      page: 8,
      title: "Taking devices out",
      body: [
        "To take a PC or other device outside the office, file a take-out request and obtain your manager's approval.",
        "Keep devices you take out on you, or in a locked place.",
      ],
    },
    {
      doc: "Security rules.pdf",
      article: 9,
      page: 8,
      title: "Use outside the office",
      body: [
        "When using a PC outside the office, attach a privacy filter.",
        "Connecting to public Wi-Fi is prohibited.",
      ],
    },
    {
      doc: "Security rules.pdf",
      article: 10,
      page: 9,
      title: "Loss",
      body: ["If a laptop or other device is lost, contact the IT department right away."],
    },
    {
      doc: "Security rules.pdf",
      article: 11,
      page: 9,
      title: "Passwords",
      body: ["Passwords must be at least ○ characters, and must not be shared with anyone."],
    },
    {
      doc: "PC guide.pdf",
      page: 5,
      title: "Working outside",
      body: [
        "Outside the office, use your PC with a privacy filter attached.",
        "Always lock the screen when you leave your seat.",
      ],
    },
    {
      doc: "Take-out steps.pdf",
      page: 1,
      title: "Filing the request",
      body: [
        "File the take-out request from “Requests” on the company portal.",
        "When you return the device, record the return on the request screen.",
      ],
    },
    {
      doc: "Expense rules.pdf",
      article: 5,
      page: 2,
      title: "Closing date",
      body: [
        "The closing date for expenses is the ○th of each month, and each month's expenses are claimed together.",
        "Expenses after the closing date are claimed with the next month's.",
      ],
    },
    {
      doc: "Expense rules.pdf",
      article: 6,
      page: 2,
      title: "Receipts",
      body: ["Attach the original receipt, or an image of it, to each expense claim."],
    },
    {
      doc: "General affairs guide.pdf",
      page: 6,
      title: "Ordering business cards",
      body: [
        "Order business cards from “Business cards” on the company portal.",
        "They take about ○ working days to arrive.",
      ],
    },
    {
      doc: "General affairs guide.pdf",
      page: 8,
      title: "Health checkups",
      body: ["The annual health checkup is held at the office every ○."],
    },
  ],
};

const where = (a: Article, lang: Language) =>
  lang === "ja"
    ? a.article
      ? `第${a.article}条・${a.page}ページ`
      : `${a.page}ページ`
    : a.article
      ? `Art. ${a.article}, p. ${a.page}`
      : `p. ${a.page}`;
const heading = (a: Article, lang: Language) =>
  a.article ? (lang === "ja" ? `第${a.article}条（${a.title}）` : `Article ${a.article} (${a.title})`) : a.title;

const han = /[\p{Script=Han}々]/u;
const kana = /[\p{Script=Katakana}ー]/u;
const latin = /[a-z0-9]/;

function wordsJa(text: string) {
  const out: string[] = [];
  const runs: [number, string][] = [];
  for (const c of text.normalize("NFKC").toLowerCase()) {
    const k = han.test(c) ? 1 : kana.test(c) ? 2 : latin.test(c) ? 3 : 0;
    const last = runs[runs.length - 1];
    if (k && last?.[0] === k) last[1] += c;
    else runs.push([k, k ? c : ""]);
  }
  for (const [k, run] of runs) {
    const cs = [...run];
    if (k === 3) {
      if (!/^\d+$/.test(run)) out.push(run);
      continue;
    }
    if (k === 1) out.push(...cs);
    if (k === 2 && cs.length > 1) out.push(run);
    if (k) for (let i = 0; i + 1 < cs.length; i++) out.push(cs[i] + cs[i + 1]);
  }
  return out;
}

const stop = new Set(
  "a an the is are am was be been do does did i me my we our you your it its to of for in on at by with from about what how when where which who whom can could should would will shall may there any and or if this that these those as have has had much many get so than then up".split(
    " ",
  ),
);
const stem = (w: string) => {
  let s = w;
  if (s.length > 4 && s.endsWith("ies")) s = s.slice(0, -3) + "y";
  else if (s.length > 3 && s.endsWith("s") && !s.endsWith("ss")) s = s.slice(0, -1);
  if (s.length >= 5 && s.endsWith("ing")) s = s.slice(0, -3);
  else if (s.length >= 4 && s.endsWith("ed")) s = s.slice(0, -2);
  if (s.length >= 3 && s.endsWith("e")) s = s.slice(0, -1);
  return s;
};
const wordsEn = (text: string) =>
  (
    text
      .normalize("NFKC")
      .toLowerCase()
      .match(/[a-z0-9]+/g) ?? []
  )
    .filter((w) => w.length > 1 && !stop.has(w) && !/^\d+$/.test(w))
    .map(stem);

const words: Record<Language, (text: string) => string[]> = { ja: wordsJa, en: wordsEn };

type Entry = { article: Article; tf: Map<string, number>; length: number; sentences: Set<string>[] };
type Index = { entries: Entry[]; df: Map<string, number>; average: number };

const count = (list: string[]) => {
  const m = new Map<string, number>();
  for (const w of list) m.set(w, (m.get(w) ?? 0) + 1);
  return m;
};

const built = new Map<Language, Index>();
function index(lang: Language): Index {
  const ready = built.get(lang);
  if (ready) return ready;
  const split = words[lang];
  const entries = rules[lang].map((article) => {
    const list = split(`${article.title} ${article.body.join(" ")}`);
    return { article, tf: count(list), length: list.length, sentences: article.body.map((s) => new Set(split(s))) };
  });
  const df = new Map<string, number>();
  for (const e of entries) for (const w of e.tf.keys()) df.set(w, (df.get(w) ?? 0) + 1);
  const made = { entries, df, average: entries.reduce((n, e) => n + e.length, 0) / entries.length };
  built.set(lang, made);
  return made;
}

const k1 = 1.2;
const b = 0.75;
const idf = (ix: Index, w: string) => {
  const n = ix.df.get(w) ?? 0;
  return Math.log(1 + (ix.entries.length - n + 0.5) / (n + 0.5));
};
const score = (ix: Index, e: Entry, query: string[]) =>
  query.reduce((sum, w) => {
    const f = e.tf.get(w) ?? 0;
    return f ? sum + (idf(ix, w) * f * (k1 + 1)) / (f + k1 * (1 - b + (b * e.length) / ix.average)) : sum;
  }, 0);

const polite: [string, string][] = [
  ["しなければならない。", "する必要があります。"],
  ["ないこと。", "ないでください。"],
  ["こと。", "必要があります。"],
  ["とする。", "です。"],
  ["しない。", "しません。"],
  ["できる。", "できます。"],
  ["による。", "によります。"],
  ["する。", "します。"],
];
const speak = (sentence: string, lang: Language) => {
  if (lang !== "ja") return sentence;
  const rule = polite.find(([end]) => sentence.endsWith(end));
  return rule ? sentence.slice(0, -rule[0].length) + rule[1] : sentence;
};

export type Part = string | number;
export type Cited = { file: string; where: string; heading: string; body: string[]; mark: number };
export type Found = { file: string; hit: number };
export type Result = { docs: Found[]; cites: Cited[]; answer: Part[] };

const missing = {
  ja: "社内の規程とマニュアルに、当てはまる記載が見つかりませんでした。",
  en: "I couldn't find anything on this in the company rules and manuals.",
};

export function search(lang: Language, question: string): Result {
  const ix = index(lang);
  const query = [...new Set(words[lang](question))];
  const ranked = ix.entries
    .map((e, i) => ({ e, i, s: score(ix, e, query) }))
    .filter((x) => x.s > 0)
    .sort((x, y) => y.s - x.s || x.i - y.i);
  const top = ranked[0];
  const weight = query.reduce((n, w) => n + idf(ix, w), 0);
  const covered = top ? query.filter((w) => top.e.tf.has(w)).reduce((n, w) => n + idf(ix, w), 0) : 0;
  if (!top || covered / weight < 0.4) return { docs: [], cites: [], answer: [missing[lang]] };

  const docs: Found[] = [];
  for (const x of ranked) {
    if (docs.length === 3) break;
    if (!docs.some((d) => d.file === x.e.article.doc))
      docs.push({ file: x.e.article.doc, hit: Math.max(8, Math.round((96 * x.s) / top.s)) });
  }

  const cites = ranked
    .filter((x) => x.s >= top.s * 0.45)
    .slice(0, 2)
    .map(({ e }) => {
      const fit = e.sentences.map((set) => query.reduce((n, w) => (set.has(w) ? n + idf(ix, w) : n), 0));
      const mark = fit.indexOf(Math.max(...fit));
      return {
        file: e.article.doc,
        where: where(e.article, lang),
        heading: heading(e.article, lang),
        body: e.article.body,
        mark,
      };
    });

  const answer = cites.flatMap((c, i) => [(i && lang !== "ja" ? " " : "") + speak(c.body[c.mark], lang), i + 1]);
  return { docs, cites, answer };
}
