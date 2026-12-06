import {spawnSync} from "node:child_process";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
const root=fileURLToPath(new URL("../",import.meta.url));
const suites=["docs/engineering/33-technical-identity/transition-checks.mjs","docs/engineering/32-release/checks.mjs","docs/design/11-design-system/contrast-checks.mjs","docs/design/12-internationalization/checks.mjs","docs/design/13-appearance/checks.mjs","docs/design/14-app-shell/checks.mjs","docs/design/16-kanban/checks.mjs","docs/design/17-task-management/checks.mjs","docs/design/18-indicators/checks.mjs","docs/design/19-lifecycle/checks.mjs","docs/design/20-notes-editor/checks.mjs","docs/design/22-calendar/checks.mjs","docs/design/23-legacy-attachments/checks.mjs","docs/design/24-translation/checks.mjs","docs/design/25-assistant/checks.mjs","docs/design/28-landing/checks.mjs","docs/design/29-onboarding/checks.mjs","docs/engineering/10-security-and-privacy/policy-checks.mjs","docs/engineering/26-offline-android/checks.mjs","docs/engineering/27-billing/checks.mjs","docs/product/30-growth/checks.mjs","docs/engineering/31-quality/checks.mjs"];
const python=["docs/engineering/09-data-architecture/test_schema.py","docs/design/15-organization/test_organization.py","docs/design/21-note-links/test_links.py","docs/engineering/26-offline-android/test_local.py"];
// Probe real Python 3 + sqlite3; don't treat a missing interpreter as a passed suite.
const candidates = process.platform === "win32"
  ? [["py", "-3"], ["python3"], ["python"]]
  : [["python3"], ["python"], ["py", "-3"]];
function findPython() {
  for (const [exe, ...prefix] of candidates) {
    const probe = spawnSync(exe, [...prefix, "-c", "import sys, sqlite3; assert sys.version_info.major == 3; print(sys.version.split()[0])"], {
      cwd: root, encoding: "utf8", timeout: 10000, windowsHide: true
    });
    if (!probe.error && probe.status === 0 && /^3\.\d+\.\d+/.test(probe.stdout.trim())) {
      console.log("REFERENCE_PYTHON " + JSON.stringify({ executable: exe, prefix, version: probe.stdout.trim() }));
      return [exe, ...prefix];
    }
  }
  return null;
}
let failed = 0;
function run([exe, ...prefix], list) {
  for (const path of list) {
    console.log("\n=== " + path + " ===");
    const r = spawnSync(exe, [...prefix, join(root, path)], { cwd: root, stdio: "inherit", timeout: 120000, windowsHide: true, env: { ...process.env, PYTHONUTF8: "1" } });
    if (r.status !== 0 || r.error) {
      failed++;
      console.error("FAILED " + path, r.error?.message ?? r.status);
    }
  }
}
if (process.argv.slice(2).some(arg => arg !== "--python-only")) throw Error("Unknown reference runner argument");
if (!process.argv.includes("--python-only")) run([process.execPath], suites);
const interpreter = findPython();
if (interpreter) run(interpreter, python);
else {
  failed += python.length;
  console.error("Python 3 with sqlite3 unavailable. Tried " + candidates.map(c => c.join(" ")).join(", ") + "; install Python and rerun all reference suites.");
}
if (failed) process.exitCode = 1;
else console.log(process.argv.includes("--python-only") ? "All Python reference suites passed; not release certification." : "All reference suites passed; not release certification.");
