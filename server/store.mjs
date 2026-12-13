import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";
import seed from "./seed.mjs";
// Keep memory use low for shared hosting limits
sharp.concurrency(1); sharp.cache(false);
export const DATA = path.resolve(process.env.DATA_DIR || "data");
export const UP = path.join(DATA, "uploads");
fs.mkdirSync(UP, { recursive: true });
const FILE = path.join(DATA, "db.json");
export const db = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, "utf8")) : structuredClone(seed);
// Adds settings introduced by newer versions to existing data
const upgrade = () => { db.settings = { ...seed.settings, ...db.settings }; for (const k of ["rooms", "destinations", "experiences", "dishes", "campaigns", "enquiries", "media"]) db[k] ||= []; };
upgrade();
let seen = fs.existsSync(FILE) ? fs.statSync(FILE).mtimeMs : 0;
// Shared hosts may run more than one copy of the app: pick up changes saved by another copy
export function refresh() {
  const t = fs.existsSync(FILE) ? fs.statSync(FILE).mtimeMs : 0;
  if (t && t !== seen) { for (const k of Object.keys(db)) delete db[k]; Object.assign(db, JSON.parse(fs.readFileSync(FILE, "utf8"))); seen = t; upgrade(); }
}
export function save() {
  const tmp = `${FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, FILE);
  seen = fs.statSync(FILE).mtimeMs;
}
export const id = () => crypto.randomBytes(6).toString("hex");
export const WIDTHS = [240, 480, 960, 1600, 2200];
export async function addImage(buffer, alt = "") {
  const key = id();
  const base = sharp(buffer, { limitInputPixels: 80e6 }).rotate();
  const meta = await base.clone().toBuffer({ resolveWithObject: true });
  const { width, height } = meta.info;
  const widths = [...new Set(WIDTHS.map(w => Math.min(w, width)))];
  for (const w of widths) await base.clone().resize({ width: w }).webp({ quality: 76 }).toFile(path.join(UP, `${key}-${w}.webp`));
  // JPEG copy for social networks and link previews
  await base.clone().resize({ width: 1440, height: 1440, fit: "inside", withoutEnlargement: true }).flatten({ background: "#fff" }).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(UP, `${key}.jpg`));
  const item = { id: key, alt: String(alt).slice(0, 160), width, height, widths };
  refresh(); db.media.unshift(item); save();
  return item;
}
