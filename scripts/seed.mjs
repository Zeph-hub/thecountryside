// Builds data/ from seed-assets/ (the original site's photos). Run once, before the first start.
import fs from "node:fs";
import path from "node:path";
if (fs.existsSync(path.resolve(process.env.DATA_DIR || "data", "db.json"))) { console.log("data/db.json already exists. Nothing to do."); process.exit(0); }
const { db, save, addImage } = await import("../server/store.mjs");
const { images } = await import("../server/seed.mjs");
const ids = {};
for (const [key, [file, alt]] of Object.entries(images)) {
  const p = path.join("seed-assets", file);
  if (!fs.existsSync(p)) { console.log("Missing", file); continue; }
  ids[key] = (await addImage(fs.readFileSync(p), alt)).id; console.log("Imported", file);
}
const swap = o => { for (const k of ["image", "heroImage", "logo", "footerLogo", "featuredImage"]) if (k in o) o[k] = ids[o[k]] || ""; };
swap(db.settings); for (const t of ["rooms", "destinations", "experiences", "dishes"]) db[t].forEach(swap);
save(); console.log("Done.");
