# 参与贡献

谢谢你愿意让这张地图更完整。任何写作者、读者与写作老师都可以参与，不需要会写程式。

1. **推荐一项写作资源**：[开推荐表单](https://github.com/iamvista/awesome-writing-map-tw/issues/new?template=recommend-resource.yml)，附上网址与一句话说明它解决什么写作问题。
2. **写作老师与创作者加入收录**：看[加入收录作者](JOIN.md)。
3. **回报失效连结**：[用表单回报](https://github.com/iamvista/awesome-writing-map-tw/issues/new?template=report-broken-link.yml)。错字请[开 issue](https://github.com/iamvista/awesome-writing-map-tw/issues/new)，或直接开 PR。
4. **不使用 GitHub**：到 https://www.vista.tw/contact 写信寄来同样的资料。

## 收录标准

- 主旨是教人怎么写、怎么改、怎么用文字沟通或经营写作，说得出能解决什么写作问题。
- 以繁体中文为主，或对台湾读者特别有用。
- 免费资源要不用付费、不用登入就看得到实质内容。
- 书与付费课程可以列，但只放在各站末尾的「付费延伸」与 [PRODUCTS.md](PRODUCTS.md)，所有作者（包括维护者）规则相同。
- 不收以「代写作业或论文」「绕过 AI 侦测」「保证爆红或赚钱」为卖点的资源。

我们不依交情决定收谁：符合标准就收。

## 资料格式

想直接开 PR 的话，资料都在 `data/`，改完跑一次建置：

```bash
npm ci
node scripts/build.mjs
node scripts/lint-zh.mjs
```

`data/resources.json`：一项资源一笔。

```json
{
  "id": "kebab-case-id",
  "kind": "article",
  "title": "标题",
  "url": "https://完整网址",
  "date": "2026-12-01",
  "creator": "作者 slug，对应 data/creators.json",
  "stations": ["structure"],
  "roles": ["creator", "author"],
  "takeaway": "一句话说明它能帮读者解决什么写作问题，30 字内",
  "featured": false,
  "paid": false
}
```

- `kind`：`article`（文章）、`video`（影片，另加 `videoKind`：`interview`／`talk`／`podcast`／`own`，以及 `channel`）、`tool`（工具）、`handbook`（免费手册）、`course`（课程）、`book`（书，另加 `publisher`，一律 `paid: true`）。
- `source`：作者还不是收录作者的单篇资源，不写 `creator`，改写 `"source": { "name": "来源名称", "url": "https://来源网站" }`。资源旁会标示来源，但不会列入收录作者。
- `stations`：`start`、`ideas`、`structure`、`copywriting`、`editing`、`content`、`ai`、`book`、`professional`、`career`，第一个是主站。
- `roles`：`student`、`workplace`、`marketer`、`creator`、`author`。

`stations/`、`roles/`、`creators/`、`ARTICLES.md`、`VIDEOS.md`、`PRODUCTS.md`、`BOOKS.md`、`CREATORS.md`、`zh-CN/` 都是产生档，不要手改；`en/`、`ja/` 除了 CONTRIBUTING、JOIN、MAINTAINER 三份手写译文，其余也是产生档。

## 多语版本

- **简体中文**：由繁中以 OpenCC 自动转换，不必另外翻译。
- **English、日本语**：译文在 `i18n/curated.<lang>.json`（站、身分、作者、书）与 `i18n/resources.<lang>.json`（以资源 id 对应，含 title 与 takeaway，有 `source` 的另加来源名称），README 范本在 `i18n/README.<lang>.md`。新增资源后补上英日译文；缺译文时 build 只警告，先以中文代替。vista.tw 文章的英日标题沿用官网译文，连结自动改成 `/en/blog/`、`/ja/blog/`。

## 维护者：定期补新文章

`npm run candidates` 会扫 vista.tw 原始码（预设路径 `../vista-official-site`），列出带写作标签、地图还没收的新文章。逐篇判断后：要收的加进 `data/resources.json`，不收的把 slug 与理由写进 `data/candidates-ignore.json`，下次就不会再列出。加 `--all` 可列出所有未收文章。

每周一 GitHub Actions 会扫一次全部连结，发现失效连结时自动开一张标签为 `link-check` 的 issue。

## 用字

CI 会检查：用「台」不用「台」、用「批次」不用「批量」、中文段落用全形标点、不用单线破折号、不用「神器」「秒杀」这类夸大用语。
