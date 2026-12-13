// Startup file for cPanel "Setup Node.js App"
const fs = require("node:fs");
process.chdir(__dirname);
if (fs.existsSync(".env")) process.loadEnvFile(".env");
import("./server/index.mjs").catch(e => { console.error(e); process.exit(1); });
