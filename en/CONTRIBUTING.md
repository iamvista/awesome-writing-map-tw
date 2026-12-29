# Contributing

Thank you for helping make this map more complete. Any writer, reader or writing teacher can take part, and no coding is required.

1. **Recommend a writing resource**: [open the recommendation form](https://github.com/iamvista/awesome-writing-map-tw/issues/new?template=recommend-resource.yml) and give the URL plus a sentence on which writing problem it solves. (The form itself is in Chinese; English submissions are fine.)
2. **Writing teachers and creators, join the map**: see [Join as a Listed Author](JOIN.md).
3. **Report a broken link**: [use the form](https://github.com/iamvista/awesome-writing-map-tw/issues/new?template=report-broken-link.yml) (the form is in Chinese; English is fine). For typos, [open an issue](https://github.com/iamvista/awesome-writing-map-tw/issues/new) or send a pull request directly.
4. **Not on GitHub?** Send the same information via https://www.vista.tw/contact .

The map is maintained in Traditional Chinese, and the English pages are translated from it.

## Inclusion criteria

- The resource teaches how to write, revise, communicate in writing or build a writing practice, and you can say which writing problem it solves.
- Mainly in Traditional Chinese, or especially useful to readers in Taiwan.
- Free resources must show substantial content without payment or login.
- Books and paid courses may be listed, but only in the "Paid extras" at the end of each station and in [PRODUCTS.md](PRODUCTS.md), with the same rules for every author, the maintainer included.
- We don't include resources whose selling point is "ghostwriting assignments or theses", "getting around AI detection", or "guaranteed virality or income".

We don't decide whom to include based on personal connections: if a resource meets the criteria, it goes in.

## Data format

If you want to send a pull request directly, all data lives in `data/`. After editing, run the build once:

```bash
npm ci
node scripts/build.mjs
node scripts/lint-zh.mjs
```

`data/resources.json`: one entry per resource.

```json
{
  "id": "kebab-case-id",
  "kind": "article",
  "title": "Title",
  "url": "https://full-url",
  "date": "2026-12-01",
  "creator": "author slug, matching data/creators.json",
  "stations": ["structure"],
  "roles": ["creator", "author"],
  "takeaway": "One sentence on which writing problem it helps the reader solve, about 20 words",
  "featured": false,
  "paid": false
}
```

- `kind`: `article`, `video` (also add `videoKind`: `interview`, `talk`, `podcast` or `own`, plus `channel`), `tool`, `handbook` (free handbook), `course`, `book` (also add `publisher`; always `paid: true`).
- `source`: for a single resource whose author is not a listed author, leave out `creator` and use `"source": { "name": "source name", "url": "https://source-site" }`. The source is credited next to the resource but is not added to the listed authors.
- `stations`: `start`, `ideas`, `structure`, `copywriting`, `editing`, `content`, `ai`, `book`, `professional`, `career`; the first one is the main station.
- `roles`: `student`, `workplace`, `marketer`, `creator`, `author`.

`stations/`, `roles/`, `creators/`, `ARTICLES.md`, `VIDEOS.md`, `PRODUCTS.md`, `BOOKS.md`, `CREATORS.md` and `zh-CN/` are generated files; don't edit them by hand. The same goes for everything under `en/` and `ja/`, except the hand-translated `CONTRIBUTING.md`, `JOIN.md` and `MAINTAINER.md`.

## Translations

- **Simplified Chinese** is converted automatically from Traditional Chinese with OpenCC.
- **English and Japanese** translations live in `i18n/curated.<lang>.json` (stations, roles, authors, books) and `i18n/resources.<lang>.json` (keyed by resource id, with `title` and `takeaway`, plus the `source` name if the resource has one). The README templates are `i18n/README.<lang>.md`. When a translation is missing, the build only warns and shows the Chinese text. Titles of vista.tw articles reuse the site's own English and Japanese translations, and links switch to `/en/blog/` and `/ja/blog/` automatically.

## Wording

CI checks the Chinese data: it requires 臺 rather than 台, 批次 rather than 批量, full-width punctuation in Chinese paragraphs, no single-line dashes, and no exaggerated terms such as 神器 or 秒殺.
