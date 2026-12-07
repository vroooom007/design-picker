#!/usr/bin/env node
// Serves a design-picker board folder on this computer and saves picks beside it,
// so Claude can read them from a file instead of a paste. Optional; no dependencies.
//
//   node serve.mjs [folder] [--port 5241]
//
// Picks for a board with id "x" are written to <folder>/picks-x.json. Every earlier
// version is kept in <folder>/picks-history/, so a save never loses picks.
// Listens on 127.0.0.1 only.
import { createServer } from "node:http";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";

const args = process.argv.slice(2);
const portAt = args.indexOf("--port");
const PORT = Number(portAt >= 0 ? args[portAt + 1] : process.env.PORT || 5241);
const folderArg = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--port");
const DIR = resolve(folderArg || ".");
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif", ".woff2": "font/woff2",
  ".woff": "font/woff", ".mp4": "video/mp4", ".txt": "text/plain; charset=utf-8",
};

function send(res, code, body, type = "text/plain; charset=utf-8") {
  res.writeHead(code, { "content-type": type, "cache-control": "no-store" });
  res.end(body);
}

createServer(async (req, res) => {
  let url;
  try { url = new URL(req.url, "http://localhost"); } catch { return send(res, 400, "bad url"); }

  // The board calls api/picks relative to its own page, so any folder depth works.
  if (url.pathname.endsWith("/api/picks")) {
    const board = url.searchParams.get("board") || "";
    if (!/^[a-z0-9-]{1,60}$/.test(board)) return send(res, 400, "bad board id");
    const file = join(DIR, `picks-${board}.json`);
    if (req.method === "GET") {
      let state = null;
      try { state = JSON.parse(await readFile(file, "utf8")); } catch {}
      return send(res, 200, JSON.stringify({ designPicker: 1, state }), "application/json");
    }
    if (req.method === "POST") {
      let raw = "";
      for await (const chunk of req) { raw += chunk; if (raw.length > 2_000_000) return send(res, 413, "too large"); }
      let data;
      try { data = JSON.parse(raw); } catch { return send(res, 400, "bad json"); }
      data.savedAt = new Date().toISOString();
      const prev = await readFile(file, "utf8").catch(() => null);
      if (prev) {
        await mkdir(join(DIR, "picks-history"), { recursive: true });
        await writeFile(join(DIR, "picks-history", `${board}-${Date.now()}.json`), prev);
      }
      await writeFile(file, JSON.stringify(data, null, 2) + "\n");
      return send(res, 200, JSON.stringify({ ok: true, savedAt: data.savedAt }), "application/json");
    }
    return send(res, 405, "method not allowed");
  }

  let path;
  try { path = decodeURIComponent(url.pathname); } catch { return send(res, 400, "bad path"); }
  const full = resolve(DIR, "." + path);
  if (full !== DIR && !full.startsWith(DIR + sep)) return send(res, 403, "outside the board folder");
  try {
    const st = await stat(full);
    if (st.isDirectory()) {
      if (!path.endsWith("/")) { res.writeHead(301, { location: url.pathname + "/" + url.search }); return res.end(); }
      return send(res, 200, await readFile(join(full, "index.html")), TYPES[".html"]);
    }
    return send(res, 200, await readFile(full), TYPES[extname(full).toLowerCase()] || "application/octet-stream");
  } catch {
    return send(res, 404, "not found");
  }
}).listen(PORT, "127.0.0.1", () => {
  console.log(`Board at http://127.0.0.1:${PORT}/  (picks save as picks-<board id>.json in ${DIR})`);
});
