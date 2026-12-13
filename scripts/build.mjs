import { build } from "esbuild";
import fs from "node:fs";
fs.rmSync("dist", { recursive: true, force: true });
const r = await build({ entryPoints: { admin: "src/admin.jsx", adminstyles: "src/admin.css" }, bundle: true, minify: true, jsx: "automatic", define: { "process.env.NODE_ENV": '"production"' }, outdir: "dist/assets", format: "esm", entryNames: "[name]-[hash]", metafile: true, logLevel: "warning" });
const manifest = {};
for (const [file, o] of Object.entries(r.metafile.outputs)) { const n = file.split("/").pop(); if (n.startsWith("adminstyles-")) manifest.css = n; else if (n.startsWith("admin-") && n.endsWith(".js")) manifest.admin = n; }
fs.writeFileSync("dist/manifest.json", JSON.stringify(manifest));
console.log("Build complete", manifest);
