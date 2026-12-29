# 參與貢獻

謝謝你願意讓這張地圖更完整。任何寫作者、讀者與寫作老師都可以參與，不需要會寫程式。

1. **推薦一項寫作資源**：[開推薦表單](https://github.com/iamvista/awesome-writing-map-tw/issues/new?template=recommend-resource.yml)，附上網址與一句話說明它解決什麼寫作問題。
2. **寫作老師與創作者加入收錄**：看[加入收錄作者](JOIN.md)。
3. **回報失效連結**：[用表單回報](https://github.com/iamvista/awesome-writing-map-tw/issues/new?template=report-broken-link.yml)。錯字請[開 issue](https://github.com/iamvista/awesome-writing-map-tw/issues/new)，或直接開 PR。
4. **不使用 GitHub**：到 https://www.vista.tw/contact 寫信寄來同樣的資料。

## 收錄標準

- 主旨是教人怎麼寫、怎麼改、怎麼用文字溝通或經營寫作，說得出能解決什麼寫作問題。
- 以繁體中文為主，或對臺灣讀者特別有用。
- 免費資源要不用付費、不用登入就看得到實質內容。
- 書與付費課程可以列，但只放在各站末尾的「付費延伸」與 [PRODUCTS.md](PRODUCTS.md)，所有作者（包括維護者）規則相同。
- 不收以「代寫作業或論文」「繞過 AI 偵測」「保證爆紅或賺錢」為賣點的資源。

我們不依交情決定收誰：符合標準就收。

## 資料格式

想直接開 PR 的話，資料都在 `data/`，改完跑一次建置：

```bash
npm ci
node scripts/build.mjs
node scripts/lint-zh.mjs
```

`data/resources.json`：一項資源一筆。

```json
{
  "id": "kebab-case-id",
  "kind": "article",
  "title": "標題",
  "url": "https://完整網址",
  "date": "2026-12-01",
  "creator": "作者 slug，對應 data/creators.json",
  "stations": ["structure"],
  "roles": ["creator", "author"],
  "takeaway": "一句話說明它能幫讀者解決什麼寫作問題，30 字內",
  "featured": false,
  "paid": false
}
```

- `kind`：`article`（文章）、`video`（影片，另加 `videoKind`：`interview`／`talk`／`podcast`／`own`，以及 `channel`）、`tool`（工具）、`handbook`（免費手冊）、`course`（課程）、`book`（書，另加 `publisher`，一律 `paid: true`）。
- `source`：作者還不是收錄作者的單篇資源，不寫 `creator`，改寫 `"source": { "name": "來源名稱", "url": "https://來源網站" }`。資源旁會標示來源，但不會列入收錄作者。
- `stations`：`start`、`ideas`、`structure`、`copywriting`、`editing`、`content`、`ai`、`book`、`professional`、`career`，第一個是主站。
- `roles`：`student`、`workplace`、`marketer`、`creator`、`author`。

`stations/`、`roles/`、`creators/`、`ARTICLES.md`、`VIDEOS.md`、`PRODUCTS.md`、`BOOKS.md`、`CREATORS.md`、`zh-CN/` 都是產生檔，不要手改；`en/`、`ja/` 除了 CONTRIBUTING、JOIN、MAINTAINER 三份手寫譯文，其餘也是產生檔。

## 多語版本

- **简体中文**：由繁中以 OpenCC 自動轉換，不必另外翻譯。
- **English、日本語**：譯文在 `i18n/curated.<lang>.json`（站、身分、作者、書）與 `i18n/resources.<lang>.json`（以資源 id 對應，含 title 與 takeaway，有 `source` 的另加來源名稱），README 範本在 `i18n/README.<lang>.md`。新增資源後補上英日譯文；缺譯文時 build 只警告，先以中文代替。vista.tw 文章的英日標題沿用官網譯文，連結自動改成 `/en/blog/`、`/ja/blog/`。

## 維護者：定期補新文章

`npm run candidates` 會掃 vista.tw 原始碼（預設路徑 `../vista-official-site`），列出帶寫作標籤、地圖還沒收的新文章。逐篇判斷後：要收的加進 `data/resources.json`，不收的把 slug 與理由寫進 `data/candidates-ignore.json`，下次就不會再列出。加 `--all` 可列出所有未收文章。

每週一 GitHub Actions 會掃一次全部連結，發現失效連結時自動開一張標籤為 `link-check` 的 issue。

## 用字

CI 會檢查：用「臺」不用「台」、用「批次」不用「批量」、中文段落用全形標點、不用單線破折號、不用「神器」「秒殺」這類誇大用語。
