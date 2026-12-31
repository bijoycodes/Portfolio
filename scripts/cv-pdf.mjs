// Prints the page /cv to public/Saif-Uddin-Bijoy-CV.pdf with Chrome. Run it with `npm run cv`.
import { spawn } from "node:child_process";
import { copyFileSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { preview } from "vite";

const chrome = [
  process.env.CHROME,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
].find((path) => path && existsSync(path));
if (!chrome) throw new Error("Chrome was not found. Put its path in the variable CHROME.");

const file = "Saif-Uddin-Bijoy-CV.pdf";
const profile = mkdtempSync(join(tmpdir(), "cv-pdf-"));
const server = await preview({ preview: { port: 4199 } });

// The server runs in this process, so Chrome must not block it
const code = await new Promise((done, fail) => {
  const run = spawn(
    chrome,
    [
      "--headless",
      "--disable-gpu",
      "--disable-3d-apis",
      "--no-first-run",
      `--user-data-dir=${profile}`,
      "--virtual-time-budget=6000",
      "--no-pdf-header-footer",
      `--print-to-pdf=${join("public", file)}`,
      `${server.resolvedUrls.local[0]}cv`,
    ],
    { stdio: "ignore", timeout: 60000 },
  );
  run.on("error", fail);
  run.on("exit", done);
});
await server.close();
rmSync(profile, { recursive: true, force: true });
if (code !== 0) throw new Error(`Chrome stopped with code ${code}`);
copyFileSync(join("public", file), join("dist", file));
console.log(`public/${file} is ready`);
