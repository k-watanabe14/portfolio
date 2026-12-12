import { beforeEach, describe, expect, it, vi } from "vitest";
import { sendContact } from "@/app/[lang]/contact/actions";

const { checkBotId, checkRateLimit } = vi.hoisted(() => ({ checkBotId: vi.fn(), checkRateLimit: vi.fn() }));
vi.mock("botid/server", () => ({ checkBotId }));
vi.mock("@vercel/firewall", () => ({ checkRateLimit }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

const idle = { status: "idle" } as const;

const valid = {
  company: "株式会社テスト",
  name: "山田太郎",
  email: "taro@example.com",
  message: "AI の導入について相談したいです。",
};

function form(values: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

let fetch: ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.stubEnv("RESEND_API_KEY", "key");
  vi.stubEnv("CONTACT_FROM", "form@kazumawatanabe.com");
  fetch = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
  vi.stubGlobal("fetch", fetch);
});

describe("Vercel の上では、ボットと送りすぎを断る", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_VERCEL_ENV", "production");
  });

  it("ボットなら、送らずに、送れなかったと返す", async () => {
    checkBotId.mockResolvedValue({ isBot: true });
    expect(await sendContact(idle, form(valid))).toEqual({ status: "failed", values: valid });
    expect(checkRateLimit).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("送りすぎなら、送らずに、送れなかったと返す", async () => {
    checkBotId.mockResolvedValue({ isBot: false });
    checkRateLimit.mockResolvedValue({ rateLimited: true });
    expect(await sendContact(idle, form(valid))).toEqual({ status: "failed", values: valid });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("どちらでもなければ送る", async () => {
    checkBotId.mockResolvedValue({ isBot: false });
    checkRateLimit.mockResolvedValue({ rateLimited: false });
    expect(await sendContact(idle, form(valid))).toEqual({ status: "sent" });
    expect(fetch).toHaveBeenCalledOnce();
  });

  it("送りすぎの確かめは、決まった名前で、待つ時間に上限を付ける", async () => {
    checkBotId.mockResolvedValue({ isBot: false });
    checkRateLimit.mockResolvedValue({ rateLimited: false });
    await sendContact(idle, form(valid));
    expect(checkRateLimit).toHaveBeenCalledWith(
      "contact-form",
      expect.objectContaining({ headers: expect.any(Headers), timeout: 2000 }),
    );
  });

  it("送りすぎの確かめが失敗しても送り、記録を残す", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    checkBotId.mockResolvedValue({ isBot: false });
    checkRateLimit.mockRejectedValue(new Error("timeout"));
    expect(await sendContact(idle, form(valid))).toEqual({ status: "sent" });
    expect(fetch).toHaveBeenCalledOnce();
    expect(console.warn).toHaveBeenCalledOnce();
  });

  it("ボットの確かめが失敗したら、送らずに、送れなかったと返す", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    checkBotId.mockRejectedValue(new Error("botid down"));
    expect(await sendContact(idle, form(valid))).toEqual({ status: "failed", values: valid });
    expect(fetch).not.toHaveBeenCalled();
    expect(console.error).toHaveBeenCalledOnce();
  });

  it("入力が正しくなければ、確かめる前に返す", async () => {
    const state = await sendContact(idle, form({ ...valid, email: "taro@example" }));
    expect(state.status).toBe("invalid");
    expect(checkBotId).not.toHaveBeenCalled();
  });
});

describe("Vercel の環境の名前", () => {
  it.each(["", undefined])("%j なら、確かめずに送る", async (env) => {
    vi.stubEnv("NEXT_PUBLIC_VERCEL_ENV", env);
    expect(await sendContact(idle, form(valid))).toEqual({ status: "sent" });
    expect(checkBotId).not.toHaveBeenCalled();
    expect(checkRateLimit).not.toHaveBeenCalled();
  });

  it.each(["preview", "development"])("%s でも確かめる", async (env) => {
    // current behavior: production に限らず、値があれば確かめる
    vi.stubEnv("NEXT_PUBLIC_VERCEL_ENV", env);
    checkBotId.mockResolvedValue({ isBot: true });
    expect(await sendContact(idle, form(valid))).toEqual({ status: "failed", values: valid });
    expect(checkBotId).toHaveBeenCalledOnce();
  });
});
