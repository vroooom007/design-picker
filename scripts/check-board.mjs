#!/usr/bin/env node
// Checks a design-picker board before a person sees it: the BOARD data block runs,
// ids are unique, every option says where it came from, and every script parses.
//
//   node check-board.mjs path/to/board.html
//
// Exits 1 on problems that would break the board, 0 otherwise (warnings are advice).
import { readFileSync } from "node:fs";
import vm from "node:vm";

const file = process.argv[2];
if (!file) { console.error("Usage: node check-board.mjs <board.html>"); process.exit(2); }
const src = readFileSync(file, "utf8");
const errors = [];
const warns = [];

const scripts = [...src.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
const dataBlock = scripts.find((m) => /id\s*=\s*["']board-data["']/.test(m[1]));
if (!dataBlock) {
  console.error('No <script id="board-data"> block. Start from the skill\'s assets/board.html.');
  process.exit(1);
}
scripts.forEach((m, i) => {
  if (/\bsrc\s*=/.test(m[1]) || /type\s*=\s*["'](?!text\/javascript|module)/.test(m[1])) return;
  try { new vm.Script(m[2], { filename: `${file} script ${i + 1}` }); }
  catch (e) {
    const hint = m === dataBlock ? ' If an option holds a <script>, write its closing tag as <\\/script>; a plain one ends the block early.' : "";
    errors.push(`${m === dataBlock ? "The BOARD block" : `Script ${i + 1}`} does not parse: ${e.message}.${hint}`);
  }
});

let B = null;
if (!errors.length) {
  try {
    const ctx = vm.createContext({ console, URL });
    vm.runInContext(dataBlock[2] + "\n;globalThis.__BOARD = BOARD;", ctx, { timeout: 2000 });
    B = ctx.__BOARD;
  } catch (e) { errors.push(`The BOARD block throws when it runs: ${e.message}`); }
}

if (B) {
  if (!B.id || !/^[a-z0-9-]{1,60}$/.test(B.id)) errors.push("BOARD.id should be lowercase letters, digits and hyphens. It names the saved picks.");
  if (!B.title) warns.push("BOARD.title is empty.");
  const introWords = String(B.intro || "").trim().split(/\s+/).filter(Boolean).length;
  if (introWords > 60) warns.push(`BOARD.intro is ${introWords} words. Keep it to one or two sentences (what is being decided, and anything the person must know to judge it); put the rest in your message.`);
  if (/^example/.test(B.id || "") || /example board/i.test(B.title || "") || /^An example\./.test(B.intro || "")) warns.push("The template's example id, title or intro is still here. Replace them with this board's own.");
  if (!Array.isArray(B.parts) || !B.parts.length) errors.push("BOARD.parts is empty.");
  const partIds = new Map();
  const optIds = new Map();
  const sources = new Map();
  const longSources = new Set();
  const vias = new Map();
  (B.parts || []).forEach((p, i) => {
    const pid = String(p.id ?? i + 1);
    if (partIds.has(pid)) errors.push(`Part id ${pid} is used twice.`);
    partIds.set(pid, p);
    if (!p.title) warns.push(`Part ${pid} has no title.`);
    const opts = Array.isArray(p.options) ? p.options : [];
    if (opts.length < 2) warns.push(`Part ${pid} "${p.title || ""}" has ${opts.length} option(s). A choice needs at least two (keeping today counts as one).`);
    opts.forEach((o, j) => {
      const oid = String(o.id ?? pid + String.fromCharCode(65 + j));
      if (optIds.has(oid)) errors.push(`Option id ${oid} is used twice.`);
      optIds.set(oid, pid);
      if (!o.label) warns.push(`Option ${oid} has no label.`);
      if (!o.source || !String(o.source).trim()) errors.push(`Option ${oid} has no source. Say where it came from: a skill, tool, model, reference, today's code, or Claude.`);
      else {
        sources.set(o.source, (sources.get(o.source) || 0) + 1);
        if (o.via) vias.set(`${o.source} via ${o.via}`, (vias.get(`${o.source} via ${o.via}`) || 0) + 1);
        if (/[(),]|\b(rules|by the|lens|idea from)\b/i.test(o.source) && !o.via) longSources.add(o.source);
      }
      const kinds = ["html", "text", "src", "img"].filter((k) => o[k] != null);
      if (kinds.length !== 1) errors.push(`Option ${oid} needs exactly one of html, text, src or img (it has ${kinds.join(", ") || "none"}).`);
      if (typeof o.html === "function") {
        try { const out = o.html(); if (typeof out !== "string") errors.push(`Option ${oid}: html() should return a string.`); }
        catch (e) { errors.push(`Option ${oid}: html() throws: ${e.message}`); }
      }
      if (o.src && !o.height) warns.push(`Option ${oid} loads ${o.src}. Give it a height; the board can't measure a page from another address.`);
    });
  });
  const sug = B.suggested && B.suggested.picks;
  if (sug) for (const [pid, oid] of Object.entries(sug)) {
    if (!partIds.has(pid)) errors.push(`suggested.picks names part ${pid}, which doesn't exist.`);
    else if (!optIds.has(String(oid))) errors.push(`suggested.picks names option ${oid}, which doesn't exist.`);
    else if (optIds.get(String(oid)) !== pid) errors.push(`suggested.picks puts ${oid} under part ${pid}, but ${oid} belongs to part ${optIds.get(String(oid))}.`);
  }
  if (B.picks) warns.push("BOARD.picks is ignored. The person starts with no picks; put your suggestion in BOARD.suggested.");
  if (B.together != null && typeof B.together !== "function") errors.push("BOARD.together should be a function, or left out.");
  if (typeof B.together === "function") {
    const list = (B.parts || []).map((p) => ({ part: p, option: (p.options || [])[0] })).filter((x) => x.option);
    const h = { html: (o) => (typeof o.html === "function" ? o.html() : o.html ?? o.text ?? ""), esc: (s) => String(s ?? "") };
    try { const out = B.together(list, h); if (typeof out !== "string") errors.push("BOARD.together should return a string of HTML."); }
    catch (e) { errors.push(`BOARD.together throws with the first option of each part picked: ${e.message}`); }
  }
  (B.switches || []).forEach((s) => {
    if (!/^[a-z][a-z0-9-]*$/.test(s.id || "")) errors.push(`Switch id "${s.id}" should be lowercase letters, digits and hyphens. It becomes data-${s.id} on each option's page.`);
    if (!Array.isArray(s.values) || s.values.length < 2) warns.push(`Switch "${s.id}" needs at least two values.`);
  });
  if (longSources.size) warns.push(`Some sources carry detail that belongs in via: ${[...longSources].map((x) => `"${x}"`).join(", ")}. Keep source to who made the option (Claude, a tool, a reference, Current code) and put the skill or rules it followed in via, e.g. source: "Claude", via: "ux-copy rules". The board then groups sources instead of listing every wording.`);
  if (sources.size === 1) warns.push(`Every option comes from one source (${[...sources.keys()][0]}). The board is most useful with options from several differently informed sources. If one author wrote them all, some by other skills' rules (via), say so in the intro.`);

  const nOpts = [...optIds.keys()].length;
  console.log(`${B.title || B.id}: ${partIds.size} parts, ${nOpts} options.`);
  console.log(`Sources: ${[...sources].map(([s, n]) => `${s} (${n})`).join(", ") || "none"}`);
  if (vias.size) console.log(`Via: ${[...vias].map(([s, n]) => `${s} (${n})`).join(", ")}`);
}

for (const w of warns) console.log(`warn: ${w}`);
for (const e of errors) console.log(`error: ${e}`);
if (errors.length) { console.log(`${errors.length} problem(s) to fix.`); process.exit(1); }
console.log(warns.length ? "OK, with the warnings above." : "OK.");
