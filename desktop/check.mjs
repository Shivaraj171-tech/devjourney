// Tries an unpacked download the way a learner would, on the system it is for:
//   1. its own start file opens the course in a real browser with no internet, and Python runs there;
//   2. a second start notices the first one;
//   3. the robot labs' start file shows the menu, and every lab's solution passes with the packages inside.
//
//   node desktop/check.mjs <unpacked DevJourney folder> windows|mac|linux
//
// CHECK_CHROMIUM_PATH picks a browser. Without it, the installed Google Chrome is used.
import { strict as assert } from "node:assert";
import { spawn, spawnSync } from "node:child_process";
import { join, resolve } from "node:path";
import { chromium } from "@playwright/test";

const [dir, system] = [resolve(process.argv[2]), process.argv[3]];
const windows = system === "windows";
const [course, labs] = { windows: ["Start DevJourney.bat", "Robot labs.bat"], mac: ["Start DevJourney.command", "Robot labs.command"], linux: ["start-devjourney.sh", "robot-labs.sh"] }[system];
const python = join(dir, "python", windows ? "python.exe" : "bin/python3.13");
const URL_ = "http://127.0.0.1:8765/";
const env = { ...process.env, DEVJOURNEY_NO_BROWSER: "1", DEVJOURNEY_LABS_HOME: join(dir, "..", "labs-home") };
// Windows starts a .bat through cmd, with its name in quotes because of the space.
const [cmd, opts] = windows ? [(f) => `"${join(dir, f)}"`, { shell: true, env }] : [(f) => join(dir, f), { env }];

async function browse() {
  const path = process.env.CHECK_CHROMIUM_PATH;
  const browser = await chromium.launch(path ? { executablePath: path } : { channel: "chrome" });
  try {
    const page = await (await browser.newContext()).newPage();
    const problems = [];
    page.on("pageerror", (e) => problems.push(e.message));
    await page.route((u) => u.origin !== new URL(URL_).origin && u.protocol.startsWith("http"), (r) => {
      problems.push(`asked the internet for ${r.request().url()}`);
      return r.abort();
    });
    await page.goto(URL_);
    await page.getByRole("heading").first().waitFor();
    await page.evaluate(() => localStorage.setItem("devjourney.playground.code", "print('sum', sum(range(101)))\n"));
    await page.goto(`${URL_}playground/`);
    await page.getByTestId("playground-run").click({ timeout: 90_000 });
    await page.getByTestId("program-output").getByText("sum 5050").waitFor({ timeout: 60_000 });
    await page.locator(".monaco-editor").first().waitFor();
    const missing = await page.goto(`${URL_}no-such-page/`);
    assert.equal(missing.status(), 404);
    assert.deepEqual(problems, []);
  } finally {
    await browser.close();
  }
}

const server = spawn(cmd(course), { ...opts, stdio: ["ignore", "pipe", "inherit"], detached: !windows });
const closed = new Promise((_, no) => server.once("exit", (code) => no(new Error(`${course} stopped with ${code}`))));
closed.catch(() => {});
const opened = new Promise((ok) => {
  let text = "";
  server.stdout.on("data", (d) => {
    text += d;
    if (text.includes(`DevJourney is open at ${URL_}`)) ok();
  });
});
try {
  await Promise.race([opened, closed]);
  console.log("ok: the start file opens the course");
  await browse();
  console.log("ok: the course and its Python run in the browser, with no internet");
  const second = spawnSync(cmd(course), { ...opts, encoding: "utf-8" });
  assert.match(second.stdout, /already open/);
  assert.equal(second.status, 0);
  console.log("ok: a second start finds the first");
} finally {
  if (windows) spawnSync("taskkill", ["/pid", String(server.pid), "/t", "/f"]);
  else process.kill(-server.pid);
}

const menu = spawnSync(`${cmd(labs)}`, ["show", "lab01"], { ...opts, encoding: "utf-8" });
assert.equal(menu.status, 0, menu.stderr);
assert.match(menu.stdout, /starter\.py/);
const status = spawnSync(`${cmd(labs)}`, ["status"], { ...opts, encoding: "utf-8" });
assert.match(status.stdout, /MuJoCo 4\./);
console.log("ok: the robot labs' menu");

const tests = spawnSync(python, ["-m", "pytest", "-q", "-p", "no:cacheprovider", "labs/manipulators", "--ignore=labs/manipulators/tools"], {
  cwd: dir,
  env: { ...env, PYTHONUTF8: "1", LAB_TARGET: "solution" },
  encoding: "utf-8",
});
console.log(tests.stdout.split("\n").slice(-12).join("\n"), tests.stderr);
assert.equal(tests.status, 0);
assert.doesNotMatch(tests.stdout, /skipped/);
console.log("ok: every lab's solution passes, and none is skipped");
