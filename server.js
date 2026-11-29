"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");

// Load .env and .env.local if present (without overriding existing env vars)
for (const envFile of [".env", ".env.local"]) {
  const full = path.join(__dirname, envFile);
  if (fs.existsSync(full)) {
    const lines = fs.readFileSync(full, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq <= 0) continue;
      const key = trimmed.slice(eq <= 0 ? 0 : 0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) process.env[key] = val;
    }
  }
}

const cropDoctorHandler = require("./api/crop-doctor");
const cropDoctorChatHandler = require("./api/crop-doctor-chat");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp"
};

const PORT = Number(process.env.PORT) || 3000;

async function requestListener(req, res) {
  const reqUrl = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = decodeURIComponent(reqUrl.pathname);

  if (pathname === "/api/crop-doctor") {
    return cropDoctorHandler(req, res);
  }
  if (pathname === "/api/crop-doctor-chat") {
    return cropDoctorChatHandler(req, res);
  }

  const relPath = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  const safePath = path.normalize(path.join(__dirname, relPath));
  if (!safePath.startsWith(__dirname) || pathname.includes("/api/")) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  let target = safePath;
  if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) {
    target = path.join(__dirname, "index.html");
  }

  const ext = path.extname(target).toLowerCase();
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
  fs.createReadStream(target).pipe(res);
}

const server = http.createServer(requestListener);

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`KisanMitra server running at http://localhost:${PORT}`);
  });
}

module.exports = requestListener;
