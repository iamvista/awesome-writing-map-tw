# コントリビューション

<!-- ../CONTRIBUTING.md の日本語訳（人手で翻訳）。原文が変わったらこのファイルも更新してください -->

このマップをより充実させるお手伝いをありがとうございます。書き手、読者、ライティング講師のどなたでも参加できます。プログラミングの知識は不要です。

1. **執筆リソースの推薦**：[推薦フォーム](https://github.com/iamvista/awesome-writing-map-tw/issues/new?template=recommend-resource.yml)に、URL と、そのリソースがどんな書く悩みを解決するかを一文で書いてください（フォームは中国語です）。
2. **ライティング講師・クリエイターとしての掲載**：[掲載著者に応募する](JOIN.md)をご覧ください。
3. **リンク切れの報告**：[フォームから報告](https://github.com/iamvista/awesome-writing-map-tw/issues/new?template=report-broken-link.yml)してください（フォームは中国語です）。誤字は [issue を作成](https://github.com/iamvista/awesome-writing-map-tw/issues/new)するか、そのまま PR を送ってください。
4. **GitHub を使わない場合**：https://www.vista.tw/contact から、同じ内容をメールで送ってください。

## 掲載基準

- 書き方、直し方、文章での伝え方、書く活動の運営を教える内容で、どんな書く悩みを解決するかを説明できること。
- 主に繁体字中国語で書かれている、または台湾の読者に特に役立つこと。
- 無料のリソースは、支払いもログインもなしで中身が読めること。
- 本と有料講座も掲載できますが、各ステップ末尾の「有料で深める」と [PRODUCTS.md](PRODUCTS.md) にのみ載せます。メンテナーを含むすべての作者に同じルールを適用します。
- 「宿題や論文の代筆」「AI 検出のすり抜け」「必ずバズる・稼げる」を売りにしたリソースは掲載しません。

人間関係で掲載を決めることはありません。基準を満たしていれば掲載します。

## データの形式

PR を直接送る場合、データはすべて `data/` にあります。編集したらビルドを一度実行してください。

```bash
npm ci
node scripts/build.mjs
node scripts/lint-zh.mjs
```

`data/resources.json`：リソース 1 件につき 1 エントリー。

```json
{
  "id": "kebab-case-id",
  "kind": "article",
  "title": "タイトル",
  "url": "https://完全な URL",
  "date": "2026-12-01",
  "creator": "作者の slug（data/creators.json に対応）",
  "stations": ["structure"],
  "roles": ["creator", "author"],
  "takeaway": "そのリソースが読者のどんな書く悩みを解決するかを一文で（中国語 30 字以内）",
  "featured": false,
  "paid": false
}
```

- `kind`：`article`（記事）、`video`（動画。`videoKind` に `interview`／`talk`／`podcast`／`own` を、`channel` も追加）、`tool`（ツール）、`handbook`（無料ハンドブック）、`course`（講座）、`book`（本。`publisher` を追加し、必ず `paid: true`）。
- `source`：掲載著者ではない作者のリソースを一件だけ載せる場合は、`creator` の代わりに `"source": { "name": "出典名", "url": "https://出典サイト" }` を書きます。リソースの横に出典を表示しますが、掲載著者には加わりません。
- `stations`：`start`、`ideas`、`structure`、`copywriting`、`editing`、`content`、`ai`、`book`、`professional`、`career`。先頭が主ステップです。
- `roles`：`student`、`workplace`、`marketer`、`creator`、`author`。

日本語のタイトルと一言の要点は、`i18n/resources.ja.json` に `id` ごとに書きます。記事のタイトルは公式サイトの日本語版を使うため、書く必要はありません。翻訳できない場合は省略してかまいません。ビルド時は中国語で表示され、警告が出ます。

`stations/`、`roles/`、`creators/`、`ARTICLES.md`、`VIDEOS.md`、`PRODUCTS.md`、`BOOKS.md`、`CREATORS.md`、`zh-CN/` は生成ファイルです。直接編集しないでください。`en/` と `ja/` の中身も、手書きの翻訳である `CONTRIBUTING.md`、`JOIN.md`、`MAINTAINER.md` を除いてすべて生成ファイルです。

## 多言語版

- **簡体字中国語**は、繁体字中国語から OpenCC で自動変換しています。
- **英語と日本語**の訳文は `i18n/curated.<lang>.json`（ステップ、読者タイプ、著者、書籍）と `i18n/resources.<lang>.json`（リソースの id ごとに `title` と `takeaway`、`source` がある場合は出典名）にあり、README のテンプレートは `i18n/README.<lang>.md` です。訳文がない項目はビルド時に警告が出て、中国語のまま表示されます。vista.tw の記事タイトルは公式サイトの英語版・日本語版の訳を使い、リンクも `/en/blog/`、`/ja/blog/` に自動で切り替わります。

## 用字

CI では次を確認します：「台」ではなく「臺」を使う、「批量」ではなく「批次」を使う、中国語の段落は全角句読点を使う、単線のダッシュを使わない、「神器」「秒殺」のような大げさな表現を使わない。これらは中国語の原文にのみ適用されます。
