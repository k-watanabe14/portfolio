import { initBotId } from "botid/client/core";

if (process.env.NEXT_PUBLIC_VERCEL_ENV) {
  initBotId({ protect: [{ path: "/*/contact", method: "POST" }] });
}
