// Copies the Playwright tests into src/specs.json, so the code shown on the page is the code that really runs.
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const source = fs.readFileSync(path.join(root, "e2e", "portfolio.spec.ts"), "utf8").replace(/\r\n/g, "\n");
const specs = {};
for (const [code, name] of source.matchAll(/^test\("([^"]+)"[\s\S]*?^\}\);$/gm)) specs[name] = code;
if (!Object.keys(specs).length) throw new Error("No tests found in e2e/portfolio.spec.ts");
fs.writeFileSync(path.join(root, "src", "specs.json"), JSON.stringify(specs, null, 2) + "\n");
