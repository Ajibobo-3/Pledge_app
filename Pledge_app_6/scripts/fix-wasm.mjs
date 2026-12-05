// @lightprotocol/hasher.rs (used by Helius's @heliuslabs/spr) references its .wasm
// files relative to dist/browser-*/es/, but ships them in dist/. Copy them next to
// the ES builds so the Next.js bundler can resolve them. Runs on every install.
import { copyFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = join(process.cwd(), "node_modules", "@lightprotocol", "hasher.rs", "dist");
if (!existsSync(root)) process.exit(0);
for (const dir of ["browser-fat/es", "browser-slim/es"]) {
  for (const f of ["hasher_wasm_simd_bg.wasm", "light_wasm_hasher_bg.wasm"]) {
    const from = join(root, f);
    const to = join(root, dir, f);
    if (existsSync(from) && existsSync(join(root, dir))) copyFileSync(from, to);
  }
}
console.log("fix-wasm: hasher wasm files in place");
