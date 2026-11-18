import fs from "node:fs";
import path from "node:path";

const root = "node_modules";
const missing = [];

function checkDir(dir) {
  if (!fs.existsSync(path.join(dir, "package.json"))) missing.push(dir);
}

for (const entry of fs.readdirSync(root)) {
  if (entry.startsWith(".")) continue;
  const full = path.join(root, entry);
  let stat;
  try {
    stat = fs.statSync(full);
  } catch {
    continue;
  }
  if (!stat.isDirectory()) continue;

  if (entry.startsWith("@")) {
    for (const sub of fs.readdirSync(full)) {
      const subFull = path.join(full, sub);
      if (fs.statSync(subFull).isDirectory()) checkDir(subFull);
    }
  } else {
    checkDir(full);
    const nested = path.join(full, "node_modules");
    if (fs.existsSync(nested)) {
      for (const sub of fs.readdirSync(nested)) {
        if (sub.startsWith(".")) continue;
        const subFull = path.join(nested, sub);
        if (!fs.statSync(subFull).isDirectory()) continue;
        if (sub.startsWith("@")) {
          for (const s2 of fs.readdirSync(subFull)) {
            const s2Full = path.join(subFull, s2);
            if (fs.statSync(s2Full).isDirectory()) checkDir(s2Full);
          }
        } else {
          checkDir(subFull);
        }
      }
    }
  }
}

console.log(`MISSING_COUNT=${missing.length}`);
console.log(missing.slice(0, 200).join("\n"));
