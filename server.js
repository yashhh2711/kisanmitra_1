"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");

// Load .env and .env.local if present locally
for (const envFile of [".env", ".env.local"]) {
  const full = path.join(__dirname, envFile);
  if (fs.existsSync(full)) {
    const lines = fs.readFileSync(full, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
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
  try {
    const rawUrl = req.url || "/";
    const pathname = decodeURIComponent(rawUrl.split("?")[0]);

    if (pathname === "/api/crop-doctor" || pathname === "/api/crop-doctor/") {
      return cropDoctorHandler(req, res);
    }
    if (pathname === "/api/crop-doctor-chat" || pathname === "/api/crop-doctor-chat/") {
      return cropDoctorChatHandler(req, res);
    }

    // Static files: check public/ first, then root
    const cleanPath = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
    let filePath = path.join(__dirname, "public", cleanPath);
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(__dirname, cleanPath);
    }
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(__dirname, "public", "index.html");
      if (!fs.existsSync(filePath)) {
        filePath = path.join(__dirname, "index.html");
      }
    }

    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      const ext = path.extname(filePath).toLowerCase();
      const content = fs.readFileSync(filePath);
      res.writeHead(200, {
        "Content-Type": MIME[ext] || "application/octet-stream",
        "Content-Length": Buffer.byteLength(content)
      });
      return res.end(content);
    }

    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not Found");
  } catch (err) {
    console.error("Server error:", err);
    res.writeHead(500, { "Content-Type": "text/plain" });
    res.end("Internal Server Error");
  }
}

const server = http.createServer(requestListener);

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`KisanMitra server running at http://localhost:${PORT}`);
  });
}

module.exports = requestListener;
