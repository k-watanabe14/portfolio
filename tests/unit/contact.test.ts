import { describe, expect, it, vi } from "vitest";
import { sendContact } from "@/app/[lang]/contact/actions";
import { validateContact } from "@/lib/contact";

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

describe("お問い合わせの送信", () => {
  it("見えない欄が埋まっていたら、送らずに送ったことにする", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    expect(await sendContact(idle, form({ ...valid, website: "spam" }))).toEqual({ status: "sent" });
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each([
    ["お名前が空", { ...valid, name: "  " }, { name: "required" }],
    ["ご相談の内容が空", { ...valid, message: "" }, { message: "required" }],
    ["メールアドレスの形が違う", { ...valid, email: "taro@example" }, { email: "email" }],
    ["会社名が100字を超える", { ...valid, company: "あ".repeat(101) }, { company: "tooLong" }],
    ["ご相談の内容が5,000字を超える", { ...valid, message: "あ".repeat(5001) }, { message: "tooLong" }],
  ])("%s なら、送らずに、どの欄が違うかと入力した値を返す", async (_, values, errors) => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    const state = await sendContact(idle, form(values));
    expect(state).toEqual({ status: "invalid", errors, values: { ...values, name: values.name.trim() } });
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
    expect(await sendContact(idle, form(valid))).toEqual({ status: "failed", values: valid });
  });

  it("Resend が受け付けなければ、送れなかったと、入力した値を返す", async () => {
    vi.stubEnv("RESEND_API_KEY", "key");
    vi.stubEnv("CONTACT_FROM", "form@kazumawatanabe.com");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 500 })));
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await sendContact(idle, form(valid))).toEqual({ status: "failed", values: valid });
  });

  it("Resend に届かなければ、送れなかったと、入力した値を返す", async () => {
    vi.stubEnv("RESEND_API_KEY", "key");
    vi.stubEnv("CONTACT_FROM", "form@kazumawatanabe.com");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new DOMException("timeout", "TimeoutError")));
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await sendContact(idle, form(valid))).toEqual({ status: "failed", values: valid });
  });

  it("Resend への送信は、待つ時間に上限を付ける", async () => {
    vi.stubEnv("RESEND_API_KEY", "key");
    vi.stubEnv("CONTACT_FROM", "form@kazumawatanabe.com");
    const fetch = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetch);
    await sendContact(idle, form(valid));
    expect(fetch.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);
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

  it("会社名とお名前の改行やタブは空白にし、本文の改行は残す", async () => {
    vi.stubEnv("RESEND_API_KEY", "key");
    vi.stubEnv("CONTACT_FROM", "form@kazumawatanabe.com");
    const fetch = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetch);

    const values = { ...valid, company: "株式会社\r\nテスト", name: "山田\t太郎", message: "1行目\n2行目" };
    expect(await sendContact(idle, form(values))).toEqual({ status: "sent" });

    const body = JSON.parse(fetch.mock.calls[0][1].body);
    expect(body.subject).toBe("お問い合わせ：株式会社 テスト");
    expect(body.text).toContain("お名前：山田 太郎");
    expect(body.text).toContain("1行目\n2行目");
  });
});

describe("お問い合わせの入力の確かめ", () => {
  it("正しい入力なら、誤りを返さない", () => {
    expect(validateContact(valid)).toEqual({});
  });

  it("必須の欄がすべて空なら、3つとも必須と返す", () => {
    expect(validateContact({ company: "", name: "", email: "", message: "" })).toEqual({
      name: "required",
      email: "required",
      message: "required",
    });
  });

  it("空白だけの欄は空とみなす", () => {
    expect(validateContact({ ...valid, message: " \n " })).toEqual({ message: "required" });
  });

  it("上限ちょうどの長さは通す", () => {
    expect(validateContact({ ...valid, message: "あ".repeat(5000), name: "あ".repeat(100) })).toEqual({});
  });
});
