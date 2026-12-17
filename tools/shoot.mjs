// Screenshot helper for previews: node tools/shoot.mjs <url> <out-prefix> "<steps>"
// steps: space-separated; "w500" waits 500 ms, "s" takes a screenshot, anything else is a key
// (z, x, ArrowLeft, Digit…). Needs `npx vite preview --port 4173` (or dev) running.
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const [url, out, steps = "w1500 s"] = process.argv.slice(2);
const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const page = await browser.newPage({ viewport: { width: 640, height: 480 } });
page.on("pageerror", (e) => console.error("pageerror:", e.message));
page.on("console", (m) => m.type() === "error" && console.error("console:", m.text()));
await page.goto(url);
let n = 0;
for (const step of steps.split(" ")) {
  if (/^w\d+$/.test(step)) await page.waitForTimeout(Number(step.slice(1)));
  else if (step === "s")
    await page.screenshot({ path: `${out}-${String(++n).padStart(2, "0")}.png` });
  else await page.keyboard.press(step);
}
await browser.close();
