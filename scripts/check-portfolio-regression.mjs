import assert from "node:assert/strict";
import { chromium } from "playwright";

const base = process.argv[2];
if (!base) throw new Error("Pass the running application's base URL.");
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  await page.goto(base);
  await page.waitForFunction(() => window.__libration?.snapshot().probeCount > 0);
  const before = await page.evaluate(() => {
    window.__libration.setPaused(true);
    return window.__libration.snapshot().probeCount;
  });
  for (const shortcut of ["Control+c", "Meta+c"]) {
    await page.keyboard.press(shortcut);
    assert.equal(await page.evaluate(() => window.__libration.snapshot().probeCount), before, shortcut);
  }
  const control = page.getByRole("button", { name: "Clear probes" });
  await control.focus();
  await page.keyboard.press("c");
  assert.equal(await page.evaluate(() => window.__libration.snapshot().probeCount), before);
  await control.evaluate((element) => element.blur());
  await page.keyboard.press("c");
  assert.equal(await page.evaluate(() => window.__libration.snapshot().probeCount), 0);
} finally {
  await browser.close();
}
