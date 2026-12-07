#!/usr/bin/env node
/**
 * 由 data/*.json 產生寫作資源地圖：
 *   繁體中文（根目錄）與简体中文（zh-CN/，由繁中以 OpenCC 自動轉換）
 * 產生檔：stations/、roles/、creators/、ARTICLES.md、VIDEOS.md、PRODUCTS.md、CREATORS.md，
 * 以及 README.md 裡 <!-- BEGIN:x --> 與 <!-- END:x --> 之間的區塊。
 *
 * 產生檔開頭有「自動產生」註記，NEVER 手改，改 data/ 後重跑：
 *   node scripts/build.mjs
 * 加 --check 只比對不寫入（CI 用），有差異或資料有誤時以非零狀態結束。
 */
import { readFileSync, writeFileSync, existsSync, readdirSync, unlinkSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import * as OpenCC from "opencc-js";

const CHECK = process.argv.includes("--check");
const root = new URL("../", import.meta.url);
const read = (p) => JSON.parse(readFileSync(new URL(p, root), "utf8"));

const STATIONS = read("data/stations.json");
const ROLES = read("data/roles.json");
const CREATORS = read("data/creators.json");
const RES = read("data/resources.json");
const GUIDE = read("data/book-guide.json");
const REPO = "https://github.com/iamvista/awesome-writing-map-tw";
const READING_SHELF = "https://github.com/iamvista/awesome-reading-map-tw/blob/main/shelves/02-writing.md";

const GEN = "<!-- 本檔由 scripts/build.mjs 自動產生，請改 data/ 後重跑，不要手改 -->";
const KIND = { article: "文章", video: "影片", tool: "工具", handbook: "免費手冊", course: "課程", book: "書" };
const VKIND = { interview: "訪談", talk: "講座", podcast: "Podcast", own: "自製節目" };
const FREE_KINDS = ["article", "video", "tool", "handbook", "course"];
const PAID_KINDS = ["book", "course"];

// ---------- 資料檢查 ----------
const errors = [];
const sid = new Set(STATIONS.map((s) => s.id));
const rid = new Set(ROLES.map((r) => r.id));
const cid = new Set(CREATORS.map((c) => c.slug));
const ids = new Set();
const urls = new Set();
for (const r of RES) {
  const where = `resources.json ${r.id}`;
  if (!r.id || ids.has(r.id)) errors.push(`${where}：id 缺少或重複`);
  ids.add(r.id);
  if (!KIND[r.kind]) errors.push(`${where}：kind 期望 ${Object.keys(KIND).join("／")}，實際 ${r.kind}`);
  if (!/^https:\/\//.test(r.url || "")) errors.push(`${where}：url 期望 https 網址，實際 ${r.url}`);
  if (urls.has(r.url)) errors.push(`${where}：url 重複 ${r.url}`);
  urls.add(r.url);
  if (!cid.has(r.creator)) errors.push(`${where}：creator 期望 creators.json 的 slug，實際 ${r.creator}`);
  if (!r.stations?.length) errors.push(`${where}：stations 不可為空`);
  for (const s of r.stations || []) if (!sid.has(s)) errors.push(`${where}：未知站別 ${s}`);
  for (const x of r.roles || []) if (!rid.has(x)) errors.push(`${where}：未知身分 ${x}`);
  if (!r.takeaway) errors.push(`${where}：takeaway 不可為空`);
  if (r.kind === "book" && r.paid === false) errors.push(`${where}：書一律算付費品`);
}
for (const s of STATIONS)
  for (const p of s.path) {
    const r = RES.find((x) => x.id === p.id);
    if (!r) errors.push(`stations.json ${s.id}：path 指向不存在的資源 ${p.id}`);
    else if (r.paid) errors.push(`stations.json ${s.id}：path 只放免費資源，${p.id} 是付費品`);
  }

for (const b of GUIDE.books) {
  if (!RES.find((r) => r.id === b.resource && r.kind === "book")) errors.push(`book-guide.json：找不到書 ${b.resource}`);
  for (const c of b.chapters) for (const x of c.stations) if (!sid.has(x)) errors.push(`book-guide.json ${b.resource} ${c.no}：未知站別 ${x}`);
}
for (const q of GUIDE.quotes) {
  if (!sid.has(q.station)) errors.push(`book-guide.json 引文：未知站別 ${q.station}`);
  if (q.text.replace(/[A-Za-z（），、：]/g, "").length > 100) errors.push(`book-guide.json 引文：期望 100 字內，實際 ${q.text.length} 字`);
}
const chaptersFor = (resId, station) => (GUIDE.books.find((b) => b.resource === resId)?.chapters || []).filter((c) => c.stations.includes(station));

// ---------- 共用 ----------
const dkey = (r) => r.date || String(r.year || "");
const byDate = (a, b) => dkey(b).localeCompare(dkey(a));
const sortRes = (a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || byDate(a, b);
const isPaid = (r) => r.paid === true;
const stationFile = (s) => `${s.no}-${s.id}.md`;
const stationLink = (s, pre = "") => `[${s.no}｜${s.title}](${pre}stations/${stationFile(s)})`;
const st = Object.fromEntries(STATIONS.map((s) => [s.id, s]));
const creatorName = (slug) => CREATORS.find((c) => c.slug === slug).name;
// 外部標題的中文後半形標點，顯示時轉全形
const FW = { ":": "：", ",": "，", "?": "？", "!": "！", ";": "；" };
for (const r of RES) for (const k of ["title", "channel"]) if (r[k]) r[k] = r[k].replace(/(\p{Script=Han})\s*([:,?!;])(?![\/\d])/gu, (m, h, p) => h + FW[p]);
const year = (r) => (r.date ? r.date.slice(0, 4) : r.year ? String(r.year) : "");

function meta(r) {
  const bits = [];
  if (r.kind === "video") bits.push(`${VKIND[r.videoKind] || "影片"}${r.channel ? `・${r.channel}` : ""}`);
  else if (r.kind !== "article") bits.push(KIND[r.kind]);
  if (r.kind === "book" && r.publisher) bits.push(r.publisher);
  if (year(r)) bits.push(year(r));
  return bits.length ? `（${bits.join("，")}）` : "";
}
const item = (r) => `- ${r.featured ? "⭐ " : ""}[${r.title}](${r.url})${meta(r)}：${r.takeaway}`;

// ---------- 各站頁 ----------
const out = {};
const counts = {};
for (const s of STATIONS) {
  const mine = RES.filter((r) => r.stations.includes(s.id));
  const free = mine.filter((r) => !isPaid(r));
  const paid = mine.filter(isPaid);
  counts[s.id] = { free: free.length, paid: paid.length };
  const idx = STATIONS.indexOf(s);
  const prev = STATIONS[idx - 1];
  const next = STATIONS[idx + 1];
  const L = [GEN, "", `# 第 ${s.no} 站｜${s.title}`, "", `**這一站回答什麼**：${s.solves}`, ""];
  L.push(`共 ${free.length} 項免費資源${paid.length ? `，另有 ${paid.length} 項書與課程放在最後的付費延伸` : ""}。⭐ 是維護者建議先看的，依內容紮實、適用面廣挑選；其餘依日期排列，新的在前。`, "");
  if (s.path.length) {
    L.push("## 建議先看這三篇", "", "維護者建議的順序，可以依自己的需要跳著看。", "");
    s.path.forEach((p, i) => {
      const r = RES.find((x) => x.id === p.id);
      L.push(`${i + 1}. [${r.title}](${r.url})：${p.why}`);
    });
    L.push("");
  }
  const sections = [
    ["文章", free.filter((r) => r.kind === "article")],
    ["影片、訪談與講座", free.filter((r) => r.kind === "video")],
    ["免費工具、手冊與課程", free.filter((r) => ["tool", "handbook", "course"].includes(r.kind))],
  ];
  for (const [h, list] of sections) {
    if (!list.length) continue;
    L.push(`## ${h}（${list.length}）`, "", ...list.sort(sortRes).map(item), "");
  }
  if (!free.length) L.push(`這一站的資源還在整理中，歡迎[推薦資源](../CONTRIBUTING.md)。`, "");
  const quotes = GUIDE.quotes.filter((q) => q.station === s.id);
  if (quotes.length) {
    L.push("## 書裡的一個觀念", "");
    for (const q of quotes) {
      const b = RES.find((r) => r.id === q.resource);
      L.push(`> ${q.text}`, ">", `> 摘自[《${b.title}》](${b.url})${q.chapter}`, "");
    }
    L.push("書摘逐字引自原書，著作權屬作者與出版社，不在本地圖的 CC BY 授權範圍內。", "");
  }
  if (paid.length) {
    L.push(`## 付費延伸：書與課程（${paid.length}）`, "", "以下是需要付費的書與課程，列出來方便想深入的讀者找到，**作者都會清楚標示**，所有作者（包括維護者）規則相同。全部清單見[付費延伸](../PRODUCTS.md)。", "");
    for (const r of paid.sort(byDate)) {
      const ch = chaptersFor(r.id, s.id);
      L.push(`- [${r.title}](${r.url})${meta(r)}｜${creatorName(r.creator)}：${r.takeaway}${ch.length ? `。這一站對應${ch.map((c) => `${c.no}〈${c.title}〉`).join("、")}` : ""}`);
    }
    L.push("");
  }
  const nav = (x) => `[${x.no}｜${x.title}](${stationFile(x)})`;
  L.push("---", "", [prev && `← ${nav(prev)}`, `[回到總覽](../README.md)`, next && `${nav(next)} →`].filter(Boolean).join("｜"), "");
  out[`stations/${stationFile(s)}`] = L.join("\n");
}

// ---------- 身分頁 ----------
for (const ro of ROLES) {
  const L = [GEN, "", `# 給${ro.title}的寫作路線`, "", ro.intro, "", "建議依下面的順序走，每站先挑幾篇看，想深入再點進該站看全部。", ""];
  ro.stations.forEach((id, i) => {
    const s = st[id];
    const list = RES.filter((r) => !isPaid(r) && r.stations.includes(id) && (r.roles || []).includes(ro.id)).sort(sortRes);
    L.push(`## ${i + 1}. 第 ${s.no} 站｜${s.title}`, "", s.solves, "");
    if (list.length) L.push(...list.slice(0, 8).map(item), "");
    L.push(`看這一站的全部資源：[第 ${s.no} 站｜${s.title}](../stations/${stationFile(s)})`, "");
  });
  L.push("---", "", "[回到總覽](../README.md)", "");
  out[`roles/${ro.id}.md`] = L.join("\n");
}

// ---------- 全部文章 ----------
{
  const arts = RES.filter((r) => r.kind === "article").sort(byDate);
  const L = [GEN, "", "# 全部文章", "", `共 ${arts.length} 篇，依發表年份排列，新的在前。想照寫作問題找，請回[總覽](README.md)挑一站。`, ""];
  const years = [...new Set(arts.map(year))];
  for (const y of years) {
    const list = arts.filter((r) => year(r) === y);
    L.push(`## ${y || "年份待補"}（${list.length}）`, "", "| 文章 | 站別 |", "|---|---|");
    for (const r of list) L.push(`| ${r.featured ? "⭐ " : ""}[${r.title}](${r.url}) | ${r.stations.map((x) => `[${st[x].no}](stations/${stationFile(st[x])})`).join("、")} |`);
    L.push("");
  }
  out["ARTICLES.md"] = L.join("\n");
}

// ---------- 影片 ----------
{
  const vids = RES.filter((r) => r.kind === "video").sort(byDate);
  const L = [GEN, "", "# 影片、訪談與講座", "", `共 ${vids.length} 支，依類型分組，新的在前。多數是其他節目主持人或單位的訪談與講座錄影，著作權屬於各頻道。`, ""];
  for (const [k, label] of Object.entries(VKIND)) {
    const list = vids.filter((r) => r.videoKind === k);
    if (!list.length) continue;
    L.push(`## ${label}（${list.length}）`, "", ...list.map(item), "");
  }
  out["VIDEOS.md"] = L.join("\n");
}

// ---------- 付費延伸 ----------
{
  const paid = RES.filter(isPaid);
  const L = [GEN, "", "# 付費延伸：書與課程", "", "這一頁集中列出需要付費的書與課程。地圖的主體是免費資源；書與課程只出現在這裡與各站末尾，所有作者（包括維護者）規則相同。價格以各頁面為準，這裡不列。部分購買連結含聯盟行銷參數，透過連結購買，維護者會得到少量回饋，價格不變。兩本文案書每一章對應哪一站，見[兩本文案書怎麼讀](BOOKS.md)。", ""];
  for (const [k, label] of [["book", "書"], ["course", "課程"]]) {
    const list = paid.filter((r) => r.kind === k).sort(byDate);
    if (!list.length) continue;
    L.push(`## ${label}（${list.length}）`, "", "| 名稱 | 作者 | 站別 | 一句話 |", "|---|---|---|---|");
    for (const r of list) L.push(`| [${r.title}](${r.url})${meta(r)} | ${creatorName(r.creator)} | ${r.stations.map((x) => `[${st[x].no}](stations/${stationFile(st[x])})`).join("、")} | ${r.takeaway} |`);
    L.push("");
  }
  out["PRODUCTS.md"] = L.join("\n");
}

// ---------- 書的章節導讀 ----------
{
  const L = [GEN, "", "# 兩本文案書怎麼讀", "", "Vista 的兩本文案寫作書，每一章對應地圖的哪一站。卡在哪一站，就先讀對應的那一章，不必從頭讀到尾。", ""];
  for (const g of GUIDE.books) {
    const b = RES.find((r) => r.id === g.resource);
    L.push(`## 《${b.title}》`, "", `${b.publisher}，${g.edition}。${b.takeaway}。[看書與購買](${b.url})`, "", "| 章 | 主題 | 對應的站 |", "|---|---|---|");
    for (const c of g.chapters) L.push(`| ${c.no} | ${c.title} | ${c.stations.map((x) => `[第 ${st[x].no} 站｜${st[x].title}](stations/${stationFile(st[x])})`).join("、")} |`);
    L.push("");
  }
  L.push("各站頁面的「書裡的一個觀念」收了幾則書摘，逐字引自原書，著作權屬作者與出版社，不在本地圖的 CC BY 授權範圍內。購買連結可能含聯盟行銷參數，透過連結購買，維護者會得到少量回饋，價格不變。", "", "---", "", "[回到總覽](README.md)", "");
  out["BOOKS.md"] = L.join("\n");
}

// ---------- 作者 ----------
{
  const L = [GEN, "", "# 收錄作者", "", "地圖裡每一項資源都標明作者。想加入的寫作老師與創作者，請看[加入收錄作者](JOIN.md)。", "", "| 作者 | 介紹 | 免費資源 |", "|---|---|---|"];
  for (const c of CREATORS) {
    const n = RES.filter((r) => r.creator === c.slug && !isPaid(r)).length;
    L.push(`| [${c.name}](creators/${c.slug}.md)${c.maintainer ? "（維護者）" : ""} | ${c.intro} | ${n} 項 |`);
    const mine = RES.filter((r) => r.creator === c.slug);
    const P = [GEN, "", `# ${c.name}`, "", c.intro, "", "## 網站與頻道", "", ...c.sites.map((x) => `- [${x.name}](${x.url})：${x.desc}`), ""];
    P.push("## 各站收錄", "", "| 站別 | 免費 | 付費 |", "|---|---|---|");
    for (const s of STATIONS) {
      const a = mine.filter((r) => r.stations.includes(s.id));
      if (a.length) P.push(`| [第 ${s.no} 站｜${s.title}](../stations/${stationFile(s)}) | ${a.filter((r) => !isPaid(r)).length} | ${a.filter(isPaid).length} |`);
    }
    P.push("", "---", "", "[回到收錄作者](../CREATORS.md)", "");
    out[`creators/${c.slug}.md`] = P.join("\n");
  }
  L.push("");
  out["CREATORS.md"] = L.join("\n");
}

// ---------- README 區塊 ----------
const free = RES.filter((r) => !isPaid(r));
const cnt = (k) => free.filter((r) => r.kind === k).length;
const blocks = {
  stats: `10 站寫作路線｜${cnt("article")} 篇文章｜${cnt("video")} 支影片｜${cnt("tool") + cnt("handbook") + cnt("course")} 項免費工具與課程｜${RES.filter(isPaid).length} 項書與付費課程｜${CREATORS.length} 位作者`,
  tasks: ["| 你現在…… | 從這一站開始 |", "|---|---|", ...STATIONS.map((s) => `| ${s.task} | [第 ${s.no} 站｜${s.title}](stations/${stationFile(s)}) |`)].join("\n"),
  stations: STATIONS.map((s) => `- **[第 ${s.no} 站｜${s.title}](stations/${stationFile(s)})**（${counts[s.id].free} 項${counts[s.id].paid ? `＋付費 ${counts[s.id].paid}` : ""}）：${s.solves}`).join("\n"),
  roles: ROLES.map((r) => `- **[${r.title}](roles/${r.id}.md)**：${r.intro}`).join("\n"),
  featured: free.filter((r) => r.featured).sort(byDate).slice(0, 12).map((r) => `- [${r.title}](${r.url})：${r.takeaway}`).join("\n"),
};
let readme = readFileSync(new URL("README.md", root), "utf8");
for (const [k, v] of Object.entries(blocks)) {
  const re = new RegExp(`(<!-- BEGIN:${k} -->\\n)[\\s\\S]*?(<!-- END:${k} -->)`);
  if (!re.test(readme)) errors.push(`README.md 缺少區塊：${k}`);
  readme = readme.replace(re, `$1${v}\n$2`);
}
out["README.md"] = readme;

// ---------- 简体中文 ----------
const all = { ...out };
const t2s = OpenCC.Converter({ from: "tw", to: "cn" });
const hand = ["CONTRIBUTING.md", "JOIN.md", "MAINTAINER.md"].filter((p) => existsSync(new URL(p, root)));
for (const p of [...Object.keys(out), ...hand]) {
  const c = out[p] ?? readFileSync(new URL(p, root), "utf8");
  let s = t2s(c).replace(t2s(GEN), "<!-- 本文件由 scripts/build.mjs 从繁体中文自动转换，请勿手改 -->");
  if (p === "README.md")
    s = s.replace(/<!-- BEGIN:lang -->\n[^\n]*\n/, "<!-- BEGIN:lang -->\n[繁體中文](../README.md)｜**简体中文**\n").replace(/\]\(LICENSE\)/g, "](../LICENSE)");
  all[`zh-CN/${p}`] = s;
}

// ---------- 寫入或比對 ----------
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
let diff = 0;
for (const pre of ["", "zh-CN/"])
  for (const d of ["stations", "roles", "creators"]) {
    const dir = new URL(`${pre}${d}/`, root);
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir))
      if (!all[`${pre}${d}/${f}`]) {
        diff++;
        console.log(`多餘的產生檔：${pre}${d}/${f}`);
        if (!CHECK) unlinkSync(new URL(`${pre}${d}/${f}`, root));
      }
  }
for (const [p, c] of Object.entries(all)) {
  const url = new URL(p, root);
  const old = existsSync(url) ? readFileSync(url, "utf8") : null;
  if (old === c) continue;
  diff++;
  if (CHECK) console.log(`期望與 data/ 一致，實際不同：${p}`);
  else {
    mkdirSync(dirname(url.pathname), { recursive: true });
    writeFileSync(url, c);
  }
}
if (CHECK && diff) {
  console.log(`\n${diff} 個檔案與 data/ 不一致，請跑 node scripts/build.mjs`);
  process.exit(1);
}
console.log(`${CHECK ? "檢查" : "產生"}完成：${RES.length} 項資源、${Object.keys(all).length} 個檔案${CHECK ? "" : `（更新 ${diff} 個）`}`);
