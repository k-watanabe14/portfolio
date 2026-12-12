import { describe, expect, it } from "vitest";
import { search } from "@/app/[lang]/_components/demo/chat-search";

describe("当てはまる規程を探す", () => {
  it.each([
    [
      "ja",
      "出張の日当はいくら？",
      ["旅費規程.pdf", "出張の手引き.pdf", "勤怠システムの使い方.pdf"],
      ["第12条（日当）", "第13条（宿泊料）"],
    ],
    [
      "ja",
      "PCを社外に持ち出したい",
      ["情報セキュリティ規程.pdf", "PC 利用ガイド.pdf", "持出し申請の手順.pdf"],
      ["第8条（情報機器の持出し）", "第9条（社外での利用）"],
    ],
    [
      "ja",
      "有給休暇の申請",
      ["就業規則.pdf", "勤怠システムの使い方.pdf", "持出し申請の手順.pdf"],
      ["第20条（年次有給休暇）", "休暇の申請"],
    ],
    [
      "en",
      "How much is the daily allowance?",
      ["Travel rules.pdf", "Work rules.pdf"],
      ["Article 12 (Daily allowance)", "Article 13 (Lodging)"],
    ],
    [
      "en",
      "Can I use public Wi-Fi?",
      ["Security rules.pdf", "PC guide.pdf", "Travel rules.pdf"],
      ["Article 9 (Use outside the office)"],
    ],
  ] as const)("%s「%s」は、文書 %j と、条 %j を返す", (lang, question, files, headings) => {
    const result = search(lang, question);
    expect(result.docs.map((d) => d.file)).toEqual(files);
    expect(result.cites.map((c) => c.heading)).toEqual(headings);
  });

  it.each([
    ["ja", "出張の日当はいくら？", [96, 42, 17]],
    ["en", "How much is the daily allowance?", [96, 45]],
    ["en", "Can I use public Wi-Fi?", [96, 17, 15]],
  ] as const)("%s「%s」の文書の当てはまり具合は %j", (lang, question, hits) => {
    expect(search(lang, question).docs.map((d) => d.hit)).toEqual(hits);
  });

  it.each([
    ["ja", "出張の日当はいくら？", "第12条・4ページ"],
    ["ja", "有給休暇の申請", "第20条・12ページ"],
    ["en", "How much is the daily allowance?", "Art. 12, p. 4"],
  ] as const)("%s「%s」の1つめの出典は %s", (lang, question, where) => {
    expect(search(lang, question).cites[0].where).toBe(where);
  });

  it("条の無い文書は、ページだけを示す", () => {
    expect(search("ja", "有給休暇の申請").cites[1].where).toBe("3ページ");
  });

  it("条の中で、質問に最も合う文を示す", () => {
    expect(search("en", "Can I use public Wi-Fi?").cites[0].mark).toBe(1);
  });
});

describe("答え", () => {
  it("日本語は、引いた文を丁寧な言い方にし、出典の番号を付ける", () => {
    expect(search("ja", "出張の日当はいくら？").answer).toEqual([
      "国内出張の日当は、1日につき○○円です。",
      1,
      "宿泊を伴う出張には、日当のほかに、1泊につき○○円の宿泊料を支給します。",
      2,
    ]);
  });

  it("日本語は、「こと。」で終わる文を「必要があります。」にする", () => {
    expect(search("ja", "PCを社外に持ち出したい").answer[0]).toBe(
      "PC などの情報機器を社外に持ち出すときは、持出し申請を行い、上長の承認を得る必要があります。",
    );
  });

  it("英語は、2つめの文の前に空白を入れる", () => {
    expect(search("en", "How much is the daily allowance?").answer).toEqual([
      "The daily allowance for domestic business trips is ○○ yen per day.",
      1,
      " Trips with an overnight stay also receive a lodging allowance of ○○ yen per night, on top of the daily allowance.",
      2,
    ]);
  });
});

describe("見つからないとき", () => {
  it.each([
    ["ja", "ランチのおすすめ", "社内の規程とマニュアルに、当てはまる記載が見つかりませんでした。"],
    ["en", "lunch menu", "I couldn't find anything on this in the company rules and manuals."],
    ["en", "", "I couldn't find anything on this in the company rules and manuals."],
    ["ja", "", "社内の規程とマニュアルに、当てはまる記載が見つかりませんでした。"],
  ] as const)("%s「%s」は、見つからなかったと答える", (lang, question, message) => {
    expect(search(lang, question)).toEqual({ docs: [], cites: [], answer: [message] });
  });
});

it("同じ質問には、同じ結果を返す", () => {
  expect(search("ja", "有給休暇の申請")).toEqual(search("ja", "有給休暇の申請"));
});
