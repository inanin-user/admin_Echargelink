/**
 * Copies public/ and .next/static into the standalone output (required after next build).
 */
const fs = require("fs");
const path = require("path");

const appRoot = path.join(__dirname, "..");
const standaloneDir = path.join(appRoot, ".next", "standalone");

function copyDir(src, dest) {
  if (!fs.existsSync(src)) {
    console.warn(`prepare-standalone: skip missing ${src}`);
    return;
  }
  fs.cpSync(src, dest, { recursive: true });
}

if (!fs.existsSync(standaloneDir)) {
  console.error(
    "prepare-standalone: .next/standalone not found. Run npm run build first."
  );
  process.exit(1);
}

copyDir(path.join(appRoot, "public"), path.join(standaloneDir, "public"));

const staticSrc = path.join(appRoot, ".next", "static");
const staticDest = path.join(standaloneDir, ".next", "static");
fs.mkdirSync(path.join(standaloneDir, ".next"), { recursive: true });
copyDir(staticSrc, staticDest);

// Next standalone reads env from its cwd; keep a copy of server env there.
const envLocal = path.join(appRoot, ".env.local");
if (fs.existsSync(envLocal)) {
  fs.copyFileSync(envLocal, path.join(standaloneDir, ".env.local"));
}

console.log("prepare-standalone: done");
