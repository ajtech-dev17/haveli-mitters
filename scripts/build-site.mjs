import "./portal.mjs";
import fs from "node:fs";
import path from "node:path";
const dest = path.resolve("dist");
fs.rmSync(dest, { recursive: true, force: true });
fs.mkdirSync(dest, { recursive: true });
for (const name of fs.readdirSync("."))
  if (name.endsWith(".html")) fs.copyFileSync(name, path.join(dest, name));
fs.cpSync("assets", path.join(dest, "assets"), { recursive: true });
fs.writeFileSync(path.join(dest, ".nojekyll"), "");
if (fs.existsSync("robots.txt"))
  fs.copyFileSync("robots.txt", path.join(dest, "robots.txt"));
console.log(
  "Built static website in dist/ (source SQL, tests and private project files excluded).",
);

// Version the full module graph together so Pages never pairs a new entry with old imports.
const { createHash } = await import("node:crypto");
const assets = ["assets/css/scoreboard.css","assets/portal.js","assets/portal.css","assets/css/portal.css","assets/css/workspace.css", ...fs.readdirSync("assets/js").filter(name => name.endsWith(".js")).sort().map(name => "assets/js/" + name)];
const hash = createHash("sha256");
for (const name of assets) hash.update(name).update(fs.readFileSync(name));
const version = hash.digest("hex").slice(0, 12);
const html = fs.readdirSync(dest).filter(name => name.endsWith(".html"));
for (const name of [...assets, ...html]) {
  const file = path.join(dest,name);
  const source = fs.readFileSync(file,"utf8");
  const updated = source.replace(/(["'])(assets\/(?:(?:css|js)\/)?[\w.-]+\.(?:js|css)|\.\/[\w.-]+\.js)\1/g,
    (_, quote, asset) => quote + asset + "?v=" + version + quote);
  fs.writeFileSync(file,updated);
}
