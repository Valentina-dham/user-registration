import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const from = path.join(root, "frontend", "dist", "frontend", "browser");
const to = path.join(root, "public");
if (!existsSync(from)) {
  console.error(`sync-public: missing ${from}`);
  process.exit(1);
}
rmSync(to, { recursive: true, force: true });
mkdirSync(to, { recursive: true });
cpSync(from, to, { recursive: true });
console.log("sync-public: copied UI to public/");
