import { existsSync } from "node:fs";
import { execSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
if (existsSync(path.join(root, "public", "index.html"))) process.exit(0);
execSync(
  "npm ci --prefix frontend --include=dev && npm run build --prefix frontend && node scripts/sync-public.mjs",
  { cwd: root, stdio: "inherit" },
);
