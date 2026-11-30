# バックエンドAPI設計書

## 1. 目的・対象範囲・前提

Issue #5に基づき、最初のバージョンで使用するAPIの契約を定める。
対象は入出金の月別一覧・詳細・登録・更新・削除、月次集計、カテゴリ一覧である。
作成担当はCodex、レビュー担当はClaude、仕様の承認とマージ判断は人間とする。

- フロントエンド：Next.js（App Router）／TypeScript／Tailwind CSS／SWR。
- バックエンド：Express.js／TypeScript／Prisma／PostgreSQL。
- Docker Composeで`frontend`・`api`・`db`を起動する。
- 単一利用者を前提とし、最初のバージョンでは認証・認可を提供しない。
- 本書はAPI契約とSeedingの前提を定める。コード・Prismaスキーマ・Seedコード・環境設定は作成しない。
- 日付、金額、初期カテゴリ、削除方式、接続方式はIssueで承認された決定に従う。

## 2. 接続先・CORS・共通規則

### 2.1 接続先と形式

- 開発時のベースURL：`http://localhost:4000/api/v1`。
- ブラウザ上のSWRから直接接続する。Next.jsによるAPI中継は行わない。
- ブラウザからDocker Compose内のサービス名`api`には接続しない。
- POST・PATCHのボディはJSONオブジェクトとし、`Content-Type: application/json`を必須とする。`charset=utf-8`付きも受け付ける。
- GET・DELETEのリクエストボディはなし。成功時にボディがあるレスポンスとエラーは`application/json`で返す。
- GETの`Content-Type`指定は不要。必要に応じて`Accept: application/json`を指定できる。
- パスは英小文字の複数名詞、複数語はハイフン区切り、JSONの項目名はcamelCaseとする。
- IDはサーバーが生成するUUID v4文字列。APIでは標準のハイフン付き形式を検証し、返却は小文字とする。
- クライアントはIDを不透明な識別子として扱い、値から意味や順序を推測しない。

### 2.2 CORS

| 項目 | 方針 |
|---|---|
| 許可するOrigin | `http://localhost:3000`のみ。ワイルドカードは使わない |
| 許可するメソッド | GET、POST、PATCH、DELETE、OPTIONS |
| 許可するリクエストヘッダー | Content-Type |
| Cookieなどの資格情報 | 使用しない。SWR側で資格情報の送信を要求しない |
| プリフライト | 共通処理でOPTIONSに204・ボディなしを返す |

Locationはブラウザ向けには公開しない（Access-Control-Expose-Headersで指定しない）。
フロントエンドは登録後のIDをレスポンスボディの`data.id`から取得する。

許可元には、エラー応答にも必要なCORSヘッダーを付ける。Originによって応答する場合は`Vary: Origin`を付ける。
許可しないOriginにはアクセス許可ヘッダーを返さない。ブラウザは応答を読み取れず、共通JSONエラーを読めるとは限らない。
CORSは認証・認可や非ブラウザクライアントのアクセス制限を代替しない。本書の接続設定はローカル開発用である。

### 2.3 成功レスポンス

- 単一データ・登録結果・更新結果・集計結果は`{"data": オブジェクト}`。
- 一覧は`{"data": 配列}`。入出金一覧には`meta.month`を付ける。
- 一覧が空の場合も200を返し、`data`は`[]`とする。
- POSTは201、PATCHは200とし、保存後の入出金を返す。
- DELETE成功は204とし、JSONを含むボディは返さない。
- 日時・ID・集計値などの読み取り専用項目はクライアントから指定できない。

## 3. リソース一覧とデータ定義

| リソース | 役割 | 関係 |
|---|---|---|
| transactions | 入金・出金の明細 | 各入出金が1つのカテゴリを参照する |
| categories | 分類と選択肢の提供 | 1カテゴリを0件以上の入出金が参照する |
| monthly-summaries | 指定月の合計・差額の提供 | 入出金から算出する読み取り専用リソース。集計専用テーブルは作らない |

### 3.1 入出金

| レスポンス項目 | 型 | 内容 |
|---|---|---|
| id | string | 入出金のUUID v4 |
| title | string | 件名。必須、前後の空白を取り除いた後の1〜100文字 |
| date | string | 入出金が発生した日。`YYYY-MM-DD`、時刻なし |
| type | string | `income`（入金）または`expense`（出金） |
| amount | number | 1〜99,999,999円の整数。種別にかかわらず正の値 |
| category | object | `{ id, name, type }`。categoryIdに対応する現在のカテゴリ情報 |
| memo | stringまたはnull | 前後の空白を取り除いた後で最大1,000文字のメモ。空文字は返さずnullに統一 |
| createdAt | string | 作成日時。UTCのISO 8601、ミリ秒3桁、末尾`Z` |
| updatedAt | string | 更新日時。createdAtと同じ形式 |

登録・更新のリクエストでは`categoryId`を指定し、`category`は指定しない。
入出金レスポンスには`categoryId`を重複して含めず、`category.id`から取得する。
一覧・詳細・登録・更新のすべてで同じ入出金レスポンス形式を使う。
作成日時・更新日時はサーバーが設定し、登録時は同じ値とする。
PATCH成功時はupdatedAtを更新する。HTTP応答はDBへの保存が成功した後に返す。

### 3.2 カテゴリ

| 項目 | 型 | 内容 |
|---|---|---|
| id | string | 固定のUUID v4。初期データの識別に使用 |
| name | string | 表示名 |
| type | string | `income`または`expense` |
| sortOrder | number | 同じ種別内での表示順。1以上の整数 |

カテゴリ一覧では上記4項目を返す。入出金に含めるcategoryにはsortOrderを含めない。
入出金のtypeと参照カテゴリのtypeは必ず一致させる。
最初のバージョンでは一覧取得だけを提供し、カテゴリの登録・更新・削除APIは設けない。

### 3.3 月次集計

| 項目 | 型 | 内容 |
|---|---|---|
| month | string | 対象月。`YYYY-MM` |
| incomeTotal | number | 対象月の入金額の合計 |
| expenseTotal | number | 対象月の出金額の合計 |
| balance | number | incomeTotalからexpenseTotalを引いた値。負数も可 |

合計・差額はいずれも整数の円で返す。1件のamountの上限を集計結果には適用しない。
集計は正確な整数演算で行い、JavaScriptの安全な整数範囲を超える結果を丸めて返さない。
JSON数値として正確に返せない場合は500・INTERNAL_ERRORとし、部分的な集計を成功扱いしない。

## 4. エンドポイント一覧

表内のパスは`/api/v1`から記載する。`{id}`・`{month}`はパスパラメータである。

| メソッド | パス | 用途 | 成功 |
|---|---|---|---|
| GET | /api/v1/transactions?month=YYYY-MM | 指定月の入出金全件 | 200 |
| GET | /api/v1/transactions/{id} | 入出金の詳細 | 200 |
| POST | /api/v1/transactions | 入出金の登録 | 201 |
| PATCH | /api/v1/transactions/{id} | 入出金の部分更新 | 200 |
| DELETE | /api/v1/transactions/{id} | 入出金の物理削除 | 204 |
| GET | /api/v1/categories | カテゴリ一覧 | 200 |
| GET | /api/v1/monthly-summaries/{month} | 月次合計・差額 | 200 |

## 5. 入力項目とバリデーション

### 5.1 共通の検証

- JSON構文不正はINVALID_JSON。JSONとして有効でもnull・配列・文字列など、オブジェクト以外のボディはVALIDATION_ERROR。
- 数値・真偽値・配列などを文字列に、数値文字列を数値に暗黙変換しない。
- 未定義のクエリ・ボディ項目、読み取り専用項目の指定はVALIDATION_ERROR。
- 宣言していないクエリは使用しない。monthの重複指定や配列形式もVALIDATION_ERROR。
- ボディなしのGET・DELETEに空でないボディを送信した場合はINVALID_REQUEST。
- ボディ全体の欠落、空のPATCHオブジェクトはVALIDATION_ERROR。
- 日付・月は形式だけでなく暦としての妥当性も検証する。年は0001〜9999とし、うるう年も考慮する。
- 文字数はUnicodeコードポイント数で数える。バイト数やUTF-16コード単位数では数えない。
- titleはJavaScriptのtrim()で前後の空白を取り除き、その後の文字列で空文字の判定と1〜100文字の判定を行い、取り除いた後の値を保存する。
- memoが文字列の場合はJavaScriptのtrim()で前後の空白を取り除く。その結果が空文字ならnullにし、それ以外は取り除いた後の文字列で最大1,000文字を判定して保存する。

### 5.2 パラメータ・ボディ項目

| 項目 | POST | PATCH | 制約 |
|---|---|---|---|
| title | 必須 | 省略時は維持 | string、前後の空白を取り除いた後の1〜100文字。空文字・空白だけ・nullは不可 |
| date | 必須 | 省略時は維持 | string、実在する`YYYY-MM-DD`。null不可 |
| type | 必須 | 省略時は維持 | string、incomeまたはexpense。null不可 |
| amount | 必須 | 省略時は維持 | number、1〜99,999,999の整数。null・0・負数・小数不可 |
| categoryId | 必須 | 省略時は維持 | string、存在するカテゴリのUUID v4。null不可 |
| memo | 任意。省略時はnull | 省略時は維持 | stringで前後の空白を取り除いた後で最大1,000文字、またはnull。空白除去後の空文字・nullは保存値null |

| パラメータ | 使用箇所 | 制約 |
|---|---|---|
| id | 入出金の詳細・更新・削除 | UUID v4。不正形式は400、正しい形式で対象なしは404 |
| month | 入出金一覧のクエリ | 必須の単一文字列、実在する`YYYY-MM` |
| month | 月次集計のパス | 実在する`YYYY-MM` |

登録時はcategoryIdの存在と種別一致を確認する。
更新時は指定値と既存値を組み合わせた結果について、カテゴリの存在と種別一致を確認する。
カテゴリが存在しない・種別が一致しない場合は400・VALIDATION_ERRORとする。
検証または保存に失敗した場合は、入出金を一部だけ変更しない。

### 5.3 PATCHの省略とnull

すべての更新可能項目は、省略すると既存値を維持する。memoも同じ扱いとする。
memo以外の項目はnullでは消去できない。
memoは文字列の前後の空白を取り除いた結果が空文字、またはnullを指定した場合にnullとして保存する。
`{}`は更新項目のないリクエストとして拒否する。
メモだけを消去する場合は`{"memo": null}`、または空白除去後に空文字となるmemoを送る。

## 6. エンドポイント詳細

全エンドポイントで予期しない障害は500・INTERNAL_ERRORを返す。
各節のエラー欄にはそれ以外の主なエラーを記載する。エラーの形式と例は7章を参照する。
JSON例に登場する入出金は例示用であり、Seeding対象ではない。
各節の例は独立した状態を示し、上から順に実行した結果ではない。6.7は明記した6.4更新後の状態を前提とする。

### 6.1 GET /api/v1/transactions

- 用途：通常の履歴一覧と月別履歴一覧。monthで対象月を指定する。
- パスパラメータ：なし。クエリ：month必須。必要なリクエストヘッダー：なし。ボディ：なし。
- 取得範囲：指定月の全件。ページング・件数上限・黙示的な打ち切りは設けない。
- 並び順：date降順、createdAt降順、id昇順。idは同値時の順序を安定させるために使用する。
- 成功：200。dataは入出金配列、meta.monthは指定月。履歴なしはdataが空配列。
- エラー：monthの省略・形式不正・重複・未知のクエリは400・VALIDATION_ERROR。

リクエスト例：`GET http://localhost:4000/api/v1/transactions?month=2026-11`（ボディなし）。
レスポンス例：200。

```json
{
  "data": [
    {
      "id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
      "title": "昼食",
      "date": "2026-11-30",
      "type": "expense",
      "amount": 1200,
      "category": {
        "id": "11111111-1111-4111-8111-111111111104",
        "name": "食費",
        "type": "expense"
      },
      "memo": null,
      "createdAt": "2026-11-30T03:00:00.000Z",
      "updatedAt": "2026-11-30T03:00:00.000Z"
    }
  ],
  "meta": { "month": "2026-11" }
}
```

### 6.2 GET /api/v1/transactions/{id}

- パス：id必須。クエリ：なし。必要なリクエストヘッダー：なし。ボディ：なし。
- 成功：200。dataは対象の入出金。
- エラー：id形式不正は400・VALIDATION_ERROR、対象なしは404・NOT_FOUND。

リクエスト例：`GET http://localhost:4000/api/v1/transactions/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1`（ボディなし）。
レスポンス例：200。

```json
{
  "data": {
    "id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
    "title": "昼食",
    "date": "2026-11-30",
    "type": "expense",
    "amount": 1200,
    "category": {
      "id": "11111111-1111-4111-8111-111111111104",
      "name": "食費",
      "type": "expense"
    },
    "memo": null,
    "createdAt": "2026-11-30T03:00:00.000Z",
    "updatedAt": "2026-11-30T03:00:00.000Z"
  }
}
```

### 6.3 POST /api/v1/transactions

- パスパラメータ・クエリ：なし。必要なヘッダー：Content-Type: application/json。
- ボディ：title・date・type・amount・categoryId必須、memo任意。5章の制約を適用する。
- 成功：201。dataは保存後の入出金。Locationヘッダーに`/api/v1/transactions/{生成したid}`を返す。
- エラー：JSON不正は400・INVALID_JSON、入力不正は400・VALIDATION_ERROR、Content-Type不正は415・UNSUPPORTED_MEDIA_TYPE。
- 同じ内容のPOSTも別の入出金として登録する。自動的な重複排除は行わない。

リクエスト例：`POST http://localhost:4000/api/v1/transactions`。

```json
{
  "title": "昼食",
  "date": "2026-11-30",
  "type": "expense",
  "amount": 1200,
  "categoryId": "11111111-1111-4111-8111-111111111104",
  "memo": "定食"
}
```

レスポンス例：201。

```json
{
  "data": {
    "id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
    "title": "昼食",
    "date": "2026-11-30",
    "type": "expense",
    "amount": 1200,
    "category": {
      "id": "11111111-1111-4111-8111-111111111104",
      "name": "食費",
      "type": "expense"
    },
    "memo": "定食",
    "createdAt": "2026-11-30T03:00:00.000Z",
    "updatedAt": "2026-11-30T03:00:00.000Z"
  }
}
```

### 6.4 PATCH /api/v1/transactions/{id}

- パス：id必須。クエリ：なし。必要なヘッダー：Content-Type: application/json。
- ボディ：5章の更新可能項目を1つ以上指定する。省略した項目はmemoも含めて既存値を維持する。
- 成功：200。dataは更新後の入出金。更新後に月が変わる場合は移動先の月に所属する。
- エラー：JSON不正は400・INVALID_JSON、入力・カテゴリ不正は400・VALIDATION_ERROR、対象なしは404・NOT_FOUND、Content-Type不正は415・UNSUPPORTED_MEDIA_TYPE。
- 同時更新の競合検出は提供せず、後から保存が完了した更新を反映する。

リクエスト例：`PATCH http://localhost:4000/api/v1/transactions/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1`。

```json
{
  "title": "昼食代",
  "amount": 1300,
  "memo": null
}
```

レスポンス例：200。date・type・categoryは維持され、memoは消去される。

```json
{
  "data": {
    "id": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
    "title": "昼食代",
    "date": "2026-11-30",
    "type": "expense",
    "amount": 1300,
    "category": {
      "id": "11111111-1111-4111-8111-111111111104",
      "name": "食費",
      "type": "expense"
    },
    "memo": null,
    "createdAt": "2026-11-30T03:00:00.000Z",
    "updatedAt": "2026-11-30T03:05:00.000Z"
  }
}
```

### 6.5 DELETE /api/v1/transactions/{id}

- パス：id必須。クエリ：なし。必要なリクエストヘッダー：なし。ボディ：なし。
- 成功：204。入出金を物理削除する。カテゴリは削除しない。レスポンスボディ：なし（JSON例なし）。
- エラー：id形式不正は400・VALIDATION_ERROR、対象なしは404・NOT_FOUND。
- 削除後の再取得・再削除も対象なしとして404を返す。削除済みフラグや復元機能は設けない。

リクエスト例：`DELETE http://localhost:4000/api/v1/transactions/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1`（ボディなし）。
レスポンス例：204 No Content（ボディなし）。

### 6.6 GET /api/v1/categories

- パスパラメータ・クエリ：なし。必要なリクエストヘッダー：なし。ボディ：なし。
- 成功：200。dataはカテゴリ配列。初期状態では9章の12件すべてを返す。
- 並び順：income、expenseの順。同じ種別内ではsortOrder昇順、同値ならid昇順。
- 入力不正は400・VALIDATION_ERROR。カテゴリ未投入で0件の場合は200・空配列で、サンプル値を補完しない。
- 画面では取得したtypeにより選択肢を絞る。サーバーでも登録・更新時に種別一致を再検証する。

リクエスト例：`GET http://localhost:4000/api/v1/categories`（ボディなし）。
レスポンス例：200。以下は初期12件すべてを示す。

```json
{
  "data": [
    { "id": "11111111-1111-4111-8111-111111111101", "name": "給与", "type": "income", "sortOrder": 1 },
    { "id": "11111111-1111-4111-8111-111111111102", "name": "副業", "type": "income", "sortOrder": 2 },
    { "id": "11111111-1111-4111-8111-111111111103", "name": "その他の入金", "type": "income", "sortOrder": 3 },
    { "id": "11111111-1111-4111-8111-111111111104", "name": "食費", "type": "expense", "sortOrder": 1 },
    { "id": "11111111-1111-4111-8111-111111111105", "name": "日用品", "type": "expense", "sortOrder": 2 },
    { "id": "11111111-1111-4111-8111-111111111106", "name": "住居費", "type": "expense", "sortOrder": 3 },
    { "id": "11111111-1111-4111-8111-111111111107", "name": "水道光熱費", "type": "expense", "sortOrder": 4 },
    { "id": "11111111-1111-4111-8111-111111111108", "name": "通信費", "type": "expense", "sortOrder": 5 },
    { "id": "11111111-1111-4111-8111-111111111109", "name": "交通費", "type": "expense", "sortOrder": 6 },
    { "id": "11111111-1111-4111-8111-111111111110", "name": "娯楽", "type": "expense", "sortOrder": 7 },
    { "id": "11111111-1111-4111-8111-111111111111", "name": "医療費", "type": "expense", "sortOrder": 8 },
    { "id": "11111111-1111-4111-8111-111111111112", "name": "その他の出金", "type": "expense", "sortOrder": 9 }
  ]
}
```

### 6.7 GET /api/v1/monthly-summaries/{month}

- パス：month必須。クエリ：なし。必要なリクエストヘッダー：なし。ボディ：なし。
- 成功：200。dataは3.3の月次集計。対象月に履歴がなくても200で各金額0。
- エラー：month形式不正は400・VALIDATION_ERROR。
- クエリによる追加絞り込みは行わず、入出金一覧と同じ対象月の全件を集計する。

リクエスト例：`GET http://localhost:4000/api/v1/monthly-summaries/2026-11`（ボディなし）。
レスポンス例：200。対象月の履歴が6.4更新後の出金1件だけの場合。

```json
{
  "data": {
    "month": "2026-11",
    "incomeTotal": 0,
    "expenseTotal": 1300,
    "balance": -1300
  }
}
```

## 7. 共通エラー形式・ステータスコード別の例

### 7.1 形式とcodeの一覧

エラーは`error.code`・`error.message`・`error.details`を必ず含める。
messageは利用者向けの日本語で、クライアントの分岐は文言ではなくcodeで行う。
detailsは`{ field, message }`の配列。fieldは入力項目名（amount、categoryId、month、idなど）。
ボディ全体は`body`、項目に紐づかないエラーは空配列とし、送信された秘密情報や内部例外は含めない。

| code | HTTPステータス | 意味 |
|---|---|---|
| INVALID_JSON | 400 | JSON構文として解析できない |
| INVALID_REQUEST | 400 | GET・DELETEへのボディなど、リクエストの構成が不正 |
| VALIDATION_ERROR | 400 | 必須不足・型・範囲・文字数・日付・ID・カテゴリ参照・種別整合性などの入力不正 |
| NOT_FOUND | 404 | 対象の入出金またはAPIルートが存在しない |
| UNSUPPORTED_MEDIA_TYPE | 415 | POST・PATCHのContent-Typeが未指定または非対応 |
| INTERNAL_ERROR | 500 | DB障害など、サーバー内部の予期しない障害 |

未定義のメソッド・パスの組み合わせも404・NOT_FOUNDとし、HTMLの既定エラーを返さない。
検証はContent-Type、JSON解析、入力形式・制約、対象入出金の存在、カテゴリ整合性の順で行う。
複数項目の検証エラーは可能な範囲でdetailsにまとめるが、解析不能なJSONの項目検証は行わない。
対象入出金がなく、入力も不正な場合は、先に検出した入力エラーを返す。
ここで定義する形式はAPIアプリが返すエラーに適用する。通信失敗やCORSで読み取れない応答は別扱いである。

### 7.2 400の例

JSON構文不正の例。リクエストの`{"title":`のような未完了JSONに対する応答。

```json
{
  "error": {
    "code": "INVALID_JSON",
    "message": "JSONの形式が正しくありません。",
    "details": []
  }
}
```

GETにボディを指定した場合の例。

```json
{
  "error": {
    "code": "INVALID_REQUEST",
    "message": "この操作ではリクエストボディを指定できません。",
    "details": []
  }
}
```

amountに0を指定した場合の例。

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "入力内容を確認してください。",
    "details": [
      { "field": "amount", "message": "金額は1円以上99,999,999円以下の整数で指定してください。" }
    ]
  }
}
```

### 7.3 404の例

形式が正しいidに対応する入出金が存在しない場合。

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "指定された入出金が見つかりません。",
    "details": []
  }
}
```

### 7.4 415の例

POST・PATCHでContent-Typeを省略、またはtext/plainなどを指定した場合。

```json
{
  "error": {
    "code": "UNSUPPORTED_MEDIA_TYPE",
    "message": "Content-Typeにapplication/jsonを指定してください。",
    "details": []
  }
}
```

### 7.5 500の例

DB障害などの場合。例外の具体的な内容はAPIレスポンスに含めない。

```json
{
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "サーバーでエラーが発生しました。",
    "details": []
  }
}
```

## 8. 日付・月次抽出・集計の仕様

- dateは日本の暦日を表す日付のみの値とし、時刻・オフセットを付けない。
- DBでは日付を時刻なしで扱う。PrismaとAPIの変換でも日付をUTCの瞬間に変換して月判定しない。
- 月の区切りはAsia/Tokyo。対象月の初日以上・翌月初日未満に該当するdateを抽出する。
- 年9999の12月も扱う。内部の翌月境界は翌年1月1日となるが、API入力として年10000を受け付ける意味ではない。
- createdAt・updatedAtはUTCの日時であり、月次抽出や表示上の入出金日には使わない。
- incomeTotalはtype=incomeのamount合計、expenseTotalはtype=expenseのamount合計。
- balanceはincomeTotal - expenseTotal。出金額を負数で保存したり、絶対値で差額を返したりしない。
- 履歴なしは一覧が空配列、incomeTotal・expenseTotal・balanceがすべて0。
- 1回の集計応答内で入金・出金の合計は同じデータ状態を参照し、並行更新で合計の前提が分かれないようにする。
- 一覧と集計は別リクエストのため、同じ瞬間のスナップショットを保証しない。
- SWR側は登録・更新・削除後に対象月の一覧と集計を再取得する。日付変更では変更前後の両月を対象とする。

### 8.1 設計上の境界確認

| ケース | 期待する扱い |
|---|---|
| 2026-11の取得で2026-10-31 | 対象外 |
| 2026-11-01、2026-11-30 | 2026-11の対象 |
| 2026-12-01 | 2026-11の対象外 |
| 2026-12-31、2027-01-01 | それぞれ2026-12、2027-01に所属 |
| 2024-02-29、2026-02-29 | 前者は有効、後者は400 |
| dateが2026-11-30、createdAtが2026-12-01T00:00:00.000Z | 2026-11の対象 |
| 入金10,000円・出金1,200円と800円 | incomeTotal=10,000、expenseTotal=2,000、balance=8,000 |
| 履歴0件 | 一覧[]、合計・差額0 |

## 9. カテゴリ初期データとSeedingの前提

- 初期データが必要なテーブルはカテゴリの論理テーブルcategories。物理名やPrismaモデルは後続実装で対応付ける。
- 投入項目はid・name・type・sortOrder。投入する12件と固定IDは6.6のJSON例を正本とする。
- 入金は給与・副業・その他の入金の3件、出金は食費・日用品・住居費・水道光熱費・通信費・交通費・娯楽・医療費・その他の出金の9件。
- PrismaのSeedingを使用する。実行コード・コマンド・環境設定は実装時に定める。
- 固定IDをキーに存在しない行だけ追加し、同じ内容での再実行は重複も変更も発生させない。
- 固定IDの既存行が本書と異なる、または別IDで同じ種別・名前の行がある場合は、黙って上書きせず競合として報告する。
- 初期データ投入は一体として行い、競合などで失敗した場合は途中の追加を残さない。
- 既存カテゴリや入出金を削除・初期化しない。Seed用に架空の入出金を投入しない。
- 初期カテゴリは画面で入出金を登録する前に投入する。未投入の検出と解消は環境構築・運用の作業で扱う。

## 10. 拡張時の方針

- リソースの役割を分け、追加機能も/api/v1配下の共通命名・成功形式・エラー形式に従う。
- 互換性を壊す変更は既存クライアントへの影響を確認し、必要ならAPIバージョンを分ける。
- 将来のユーザー追加では、認証・認可・所有者情報・既存データ移行を別途設計する。
- 現時点ではuserIdやユーザーAPIを先行追加せず、単一利用者という前提を処理の各所に散在させない。
- 月内の全件取得は件数増加で負荷が増える。今回はページングを追加せず、必要時に別Issueで検討する。
- POSTの重複送信対策やPATCHの競合検出は今回の契約に含めない。クライアントは保存操作を無条件に自動再送しない。
- カテゴリ管理、複数通貨、論理削除、将来機能の詳細設計は本書の対象外とする。

## 11. 関連資料

- [README](../README.md)
- [AIエージェントの共通ルール](../AGENTS.md)
- [GitHub運用ルール](github-workflow.md)
- [Pull Requestテンプレート](../.github/PULL_REQUEST_TEMPLATE.md)
- [HTTP Semantics（RFC 9110）](https://www.rfc-editor.org/rfc/rfc9110.html)
- [PostgreSQLの日付・時刻型](https://www.postgresql.org/docs/current/datatype-datetime.html)

## 12. 確認事項

なし。Issueの決定済み6項目と、承認された設計案・追加変更を反映済み。