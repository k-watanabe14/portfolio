import { afterEach, describe, expect, it, vi } from "vitest";
import { sendContact } from "@/app/[lang]/contact/actions";

const idle = { status: "idle" } as const;

function form(values: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

const valid = {
  company: "株式会社テスト",
  name: "山田太郎",
  email: "taro@example.com",
  message: "AI の導入について相談したいです。",
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("お問い合わせの送信", () => {
  it("見えない欄が埋まっていたら、送らずに送ったことにする", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    expect(await sendContact(idle, form({ ...valid, website: "spam" }))).toEqual({ status: "sent" });
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each([
    ["お名前が空", { ...valid, name: "  " }],
    ["ご相談の内容が空", { ...valid, message: "" }],
    ["メールアドレスの形が違う", { ...valid, email: "taro@example" }],
    ["会社名が100字を超える", { ...valid, company: "あ".repeat(101) }],
    ["ご相談の内容が5,000字を超える", { ...valid, message: "あ".repeat(5001) }],
  ])("%s なら、送らずに入力を確かめるよう返す", async (_, values) => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    expect(await sendContact(idle, form(values))).toEqual({ status: "invalid" });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("会社名は空でも送れる", async () => {
    vi.stubEnv("RESEND_API_KEY", "key");
    vi.stubEnv("CONTACT_FROM", "form@kazumawatanabe.com");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 200 })));
    expect(await sendContact(idle, form({ ...valid, company: "" }))).toEqual({ status: "sent" });
  });

  it("送り先の設定が無ければ、送れなかったと返す", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("CONTACT_FROM", "");
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await sendContact(idle, form(valid))).toEqual({ status: "failed" });
  });

  it("Resend が受け付けなければ、送れなかったと返す", async () => {
    vi.stubEnv("RESEND_API_KEY", "key");
    vi.stubEnv("CONTACT_FROM", "form@kazumawatanabe.com");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 500 })));
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await sendContact(idle, form(valid))).toEqual({ status: "failed" });
  });

  it("info@ に、返信先を送った人にして送る", async () => {
    vi.stubEnv("RESEND_API_KEY", "key");
    vi.stubEnv("CONTACT_FROM", "form@kazumawatanabe.com");
    const fetch = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetch);

    expect(await sendContact(idle, form(valid))).toEqual({ status: "sent" });

    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    const body = JSON.parse(init.body);
    expect(body.to).toEqual(["info@kazumawatanabe.com"]);
    expect(body.reply_to).toBe(valid.email);
    expect(body.text).toContain(valid.message);
  });
});
