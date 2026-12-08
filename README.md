# kakeibo-app

入出金の履歴を記録・確認できる家計簿アプリを開発しています。
現在はリポジトリの初期設定の段階で、アプリ本体はまだ実装していません。

## 主な機能（予定）

- 入出金履歴の一覧表示
- 入出金の詳細表示
- 月ごとの入金・出金の合計と差額の表示
- 入出金の登録・更新・削除

## 使用技術（予定）

| 区分 | 技術 |
|---|---|
| フロントエンド | Next.js (App Router) / TypeScript / Tailwind CSS / SWR |
| バックエンド | Express.js / TypeScript / Prisma |
| データベース | PostgreSQL |
| 開発環境 | Docker / Docker Compose |

## ディレクトリ構成（予定）

```
kakeibo-app/
├── frontend/   # Next.js
├── api/        # Express.js + Prisma
├── docs/       # 設計書
└── compose.yaml
```

## ドキュメント

| ドキュメント | 内容 |
|---|---|
| [API設計書](docs/api-design.md) | バックエンドAPIのリソース・エンドポイント・データ形式・エラー |
| [画面設計書](docs/screen-design.md) | 画面一覧・画面遷移・各画面の表示と操作・コンポーネント |
| [GitHub運用ルール](docs/github-workflow.md) | ブランチ・Issue・コミット・プルリクエスト・レビューのルール |
| [AGENTS.md](AGENTS.md) | AIエージェント（Claude・Codex）向けの共通ルール |

## 開発の進め方

- 作業はIssueを作成してから、Issueごとにブランチを切って進めます。
- 通常の変更は `develop` 向けのプルリクエストを作成し、AIのレビューと指摘への対応を経て、人間が内容を確認・判断してからマージします。
- 運用ルールの詳細と、AIエージェント向けのルールは、「ドキュメント」の節にまとめています。

### 使用している生成AI

実装したAIとは別のAIがレビューする形で、次のように分担しています（2026年11月30日時点）。

| ツール | モデル | 担当 |
|---|---|---|
| Claude（チャット） | Claude Opus 5.5 | フロントエンドの実装、バックエンドのレビュー |
| Codex（デスクトップアプリ） | GPT-6.1 Sol | バックエンドの実装、フロントエンドのレビュー |

## 起動方法

### 現時点で起動できるもの

Docker Composeで、フロントエンド・API・PostgreSQLを起動できます。

- フロントエンド：`http://localhost:3000`。現時点では最小のトップページだけを表示します。
- API：`http://localhost:4000`
- DB：Compose内の`db:5432`。Windows側にはポートを公開しません。
- 画面（一覧・詳細・登録など）・業務API・テーブル・初期データは未実装です。
- Prismaはパッケージ導入と最小設定までです。Prisma Clientの生成・利用は後続で対応します。

### 必要な環境

- Windows
- VS Code
- Docker Desktop（Linuxコンテナを使用）
- Docker Compose
- Node.js 24.23.0（VS Codeで型の情報を表示するためのエディタ用。「エディタ（VS Code）の準備」を参照）

アプリはDockerのコンテナの中のNode.jsで動かします。
Windows側のNode.jsは、VS Code用の`node_modules`を作るときだけ使います。

採用バージョンは次のとおりです。

| 対象 | バージョン |
|---|---|
| Node.js | 24.23.0 |
| npm | 11.21.3 |
| PostgreSQL | 18.7 |
| Prisma CLI・Clientパッケージ | 7.10.1 |
| TypeScript | 5.9.3 |
| Next.js | 16.5.0 |

以下のコマンドは、リポジトリ直下をカレントディレクトリとするPowerShellで実行します。

### 環境変数の準備

VS Codeで、リポジトリ直下の`.env.example`をコピーし、同じ場所に`.env`として保存します。
`api/`の中ではなく、`compose.yaml`と同じ階層に置いてください。

| 変数 | 設定内容 |
|---|---|
| `PORT` | `4000` |
| `POSTGRES_DB` | ローカル開発用DB名 |
| `POSTGRES_USER` | ローカル開発用DBユーザー名 |
| `POSTGRES_PASSWORD` | ご自身で決めたローカル開発用パスワード |
| `DATABASE_URL` | 上記と同じDB名・ユーザー・パスワードを使う接続URL。接続先は`db:5432` |
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:4000/api/v1`。ブラウザ（フロントエンド）からAPIへの接続先 |

設定例のダミーパスワードは変更してください。
パスワードなどにURLの予約文字を使う場合は、`DATABASE_URL`内ではURLエンコードします。

`.env`はGit管理対象外です。内容をコミットしたり、チャットやログに貼り付けたりしないでください。

設定値を表示せずにComposeの構成を確認できます。

```powershell
docker compose --env-file .env config --quiet
```

何も表示されずに終了すれば、構成の確認は成功です。

### エディタ（VS Code）の準備

アプリはDockerのコンテナで動かすため、依存パッケージ（`node_modules`）はコンテナの中にあります。
VS Codeで型の情報・補完・ESLintの警告を表示できるように、Windows側にもエディタ用の`node_modules`を作ります。
Windows側の`node_modules`はエディタの表示にだけ使い、コンテナやDockerイメージには入りません。

VS Codeでは、「ファイル」→「フォルダーを開く」で`kakeibo-app`フォルダ自体を開きます。
親のフォルダを開くと、`.vscode/`の設定（おすすめの拡張機能・共通設定）が読み込まれません。

まず、Node.js 24.23.0を公式のインストーラーで入れます。
コンテナと同じバージョンにそろえるため、`https://nodejs.org/dist/v24.23.0/` から `node-v24.23.0-x64.msi`（ARM版のWindowsでは `node-v24.23.0-arm64.msi`）をダウンロードします。
インストール中の「Tools for Native Modules」は選択しません。

インストール後にVS Codeを開き直し、バージョンを確認します。

```powershell
node -v
npm -v
```

`v24.23.0`と`11.21.3`が表示されれば正常です。

次に、ロックファイルどおりに、エディタ用の`node_modules`を作ります。
`api/`では、コンテナと同じくPrisma Clientの自動生成を止めています。
設定した環境変数は、途中で失敗した場合も含めて、実行前の状態に戻します。

```powershell
$names = "PRISMA_SKIP_POSTINSTALL_GENERATE", "NEXT_TELEMETRY_DISABLED"
$saved = @{}
foreach ($name in $names) {
  $saved[$name] = [Environment]::GetEnvironmentVariable($name, "Process")
}

try {
  $env:PRISMA_SKIP_POSTINSTALL_GENERATE = "true"
  $env:NEXT_TELEMETRY_DISABLED = "1"

  foreach ($dir in "api", "frontend") {
    Push-Location $dir
    try {
      npm ci
      if ($LASTEXITCODE -ne 0) { throw "$dir の npm ci に失敗しました。" }
    } finally {
      Pop-Location
    }
  }
} finally {
  foreach ($name in $names) {
    [Environment]::SetEnvironmentVariable($name, $saved[$name], "Process")
  }
}
```

Windows側のnpmは、この`npm ci`にだけ使います。
依存パッケージの追加・更新とロックファイルの作成は、コンテナで行います（「依存パッケージを追加・更新する場合」を参照）。

最後に、VS Codeの拡張機能の画面で`@recommended`と検索し、表示された拡張機能（ESLint・Tailwind CSS IntelliSense・Prisma）を入れます。
おすすめの拡張機能の一覧は`.vscode/extensions.json`、リポジトリ共通の設定は`.vscode/settings.json`にあります。
入れたら、`Ctrl + Shift + P`で「Reload Window」を実行して、VS Codeを読み込み直します。

### ビルドと起動

Docker Desktopを起動してから、フロントエンドとAPIのイメージをビルドします。
この処理で、`frontend/package-lock.json`と`api/package-lock.json`に従って依存パッケージをインストールします。

```powershell
docker compose --env-file .env build
```

フロントエンド・API・DBをバックグラウンドで起動します。

```powershell
docker compose --env-file .env up -d
```

DBのヘルスチェックが成功してからAPIを起動します。
初回はPostgreSQLイメージのダウンロードとDBの初期化も行います。

### 起動状態とHTTP接続の確認

コンテナの状態を確認します。

```powershell
docker compose --env-file .env ps
```

DBがhealthy、APIとフロントエンドが起動状態になっていることを確認します。

Windows側からAPIに接続します。

```powershell
curl.exe --include --max-time 10 http://localhost:4000/
```

現時点では業務APIが未実装のため、HTTPステータス404と、`error.code`が`NOT_FOUND`のJSONが返れば正常です。

### フロントエンドの表示の確認

ブラウザで`http://localhost:3000`を開きます。
「家計簿」の見出しと説明文が表示されれば正常です。
最初の表示は、ページの組み立てに少し時間がかかります。

開発サーバーの状態は、フロントエンドのログで確認できます。

```powershell
docker compose --env-file .env logs --tail 30 frontend
```

`Ready`と表示されていれば、開発サーバーは起動しています。

### DB接続の確認

APIコンテナからDBへ接続し、テーブルを使用しない`SELECT 1`を実行します。
データの作成・変更は行いません。

```powershell
docker compose --env-file .env exec api npm run db:check
```

成功時は「DB接続確認に成功しました。」と表示されます。
失敗時は一般的なエラーメッセージを表示し、非0で終了します。

終了コードは、ほかの外部コマンドを実行する前に確認してください。

```powershell
"終了コード: $LASTEXITCODE"
```

`0`なら成功、非0なら失敗です。

### ソース変更とホットリロード

`api/src/`内のTypeScriptファイルをVS Codeで変更・保存すると、nodemonが約1秒間隔のポーリングで変更を検知し、APIプロセスを再起動します。
ソース変更のたびにイメージを再ビルドする必要はありません。

再起動の記録はAPIのログで確認できます。

```powershell
docker compose --env-file .env logs --tail 30 api
```

`package.json`、ロックファイル、Dockerfile、TypeScript・nodemon・Prismaの設定など、`src/`以外の変更にはAPIイメージの再ビルドが必要です。

`frontend/src/`内のファイルを変更・保存すると、開発サーバーがポーリングで変更を検知し、ブラウザの表示に反映します。
Next.js 16の標準の開発サーバー（Turbopack）は、DockerとWindowsの組み合わせでファイルの変更を検知できないため、開発サーバーは`--webpack`と`WATCHPACK_POLLING=true`で起動しています。
本番用のビルドは、標準のTurbopackで行います。

`package.json`、ロックファイル、Dockerfile、Next.js・TypeScript・ESLint・PostCSSの設定など、`frontend/src/`以外の変更には、フロントエンドのイメージの再ビルドが必要です。

```powershell
docker compose --env-file .env up -d --build frontend
```

### 型チェック・Lint・ビルド

APIのコンテナ内で、`src/**/*.ts`と`prisma.config.ts`を型チェックします。
`tsconfig.typecheck.json`を使用し、JavaScriptなどのファイルは出力しません。

```powershell
docker compose --env-file .env exec api npm run typecheck
```

`tsconfig.typecheck.json`・`prisma.config.ts`など、`api/src/`以外の変更を反映するには、APIイメージの再ビルドとコンテナへの反映が必要です（「ソース変更とホットリロード」を参照）。

コンテナ内で、APIコードをJavaScriptへビルドします。
ビルドには従来どおり`tsconfig.json`を使用し、`prisma.config.ts`はビルド対象に含めません。
正式な確認では、型チェックとビルドの両方を実行します。

```powershell
docker compose --env-file .env exec api npm run build
```

生成先はコンテナ内の`/app/dist`です。Windows側のソースフォルダには出力しません。
`npm start`は、ビルドで生成した`/app/dist/index.js`を起動します。

フロントエンドの型チェックとLintは、起動中のコンテナで実行します。
型チェックでは、Next.jsが作る型定義（`next typegen`）を先に生成してから確認します。

```powershell
docker compose --env-file .env exec frontend npm run typecheck
```

```powershell
docker compose --env-file .env exec frontend npm run lint
```

フロントエンドのビルドは、起動中の開発サーバーと生成物のフォルダ（`.next`）を取り合わないように、一時コンテナで実行します。

```powershell
docker compose --env-file .env run --rm frontend npm run build
```

VS Codeの表示は、Windows側のエディタ用の`node_modules`をもとにしています。
正式な確認は、上のコマンドで、コンテナの中で型チェック・Lint・ビルドを行います。

### Prismaの導入確認

Prisma CLIのバージョンと設定の読み込みを確認します。

```powershell
docker compose --env-file .env exec api npm run prisma:version
```

`prisma.config.ts`と`prisma/schema.prisma`が読み込まれ、CLIとClientパッケージのバージョンが表示されます。
このコマンドではClient生成やDBの変更は行いません。

### 停止と再起動

フロントエンド・API・DBのコンテナとComposeのネットワークを削除して停止します。
DBの名前付きボリュームは残ります。

```powershell
docker compose --env-file .env down
```

再び起動する場合は、次を実行します。

```powershell
docker compose --env-file .env up -d
```

通常の停止では、ボリュームを削除する`--volumes`や`-v`を付けないでください。

### 依存パッケージを追加・更新する場合

依存パッケージの変更は事前承認を得てから行います。
承認済みの内容を`api/package.json`へ反映した後、次の一時コンテナでインストールします。
ロックファイルを初めて生成する場合も、同じ方法を使用します。

```powershell
docker run --rm `
  --mount "type=bind,source=$($PWD.Path)\api,target=/app" `
  --mount "type=volume,target=/app/node_modules" `
  --workdir /app `
  --env PRISMA_SKIP_POSTINSTALL_GENERATE=true `
  node:24.23.0-bookworm `
  npm install --include=dev
```

`package-lock.json`はWindows側の`api/`に保存されます。
`node_modules`は一時ボリューム内に置き、コンテナ終了時に削除します。

監査結果とインストール時スクリプトの警告を確認してください。
`allowScripts`は必要なパッケージ・バージョンだけを許可し、`overrides`の変更も影響を確認してから行います。
Prisma Clientの自動生成は、上記の環境変数で抑制しています。

変更後はAPIイメージを再ビルドし、コンテナへ反映します。

```powershell
docker compose --env-file .env up -d --build api
```

フロントエンドの依存パッケージは、`frontend/package.json`へ反映した後、次の一時コンテナでインストールします。

```powershell
docker run --rm `
  --mount "type=bind,source=$($PWD.Path)\frontend,target=/app" `
  --mount "type=volume,target=/app/node_modules" `
  --workdir /app `
  --env NEXT_TELEMETRY_DISABLED=1 `
  node:24.23.0-bookworm `
  npm install --include=dev
```

`package-lock.json`はWindows側の`frontend/`に保存されます。
フロントエンドでは、Next.jsのESLint設定が使うプラグインの一部がESLint 10への対応を表示していないため、`npm warn ERESOLVE`の警告が出ます。
ESLint 10でこれらのプラグインが動作することは確認済みです。

変更後はフロントエンドのイメージを再ビルドし、コンテナへ反映します。

```powershell
docker compose --env-file .env up -d --build frontend
```

依存パッケージを変更したときや、ほかのブランチを取り込んでロックファイルが変わったときは、「エディタ（VS Code）の準備」の`npm ci`をやり直して、エディタ用の`node_modules`をロックファイルに合わせます。

### よくある問題

| 状況 | 確認すること |
|---|---|
| `.env`が見つからない | ファイル名と保存場所を確認する。リポジトリ直下に置く |
| `PORT`などが未設定と表示される | `.env`の変数名と設定漏れを、ご自身のエディタで確認する |
| 3000番・4000番ポートを使用できない | 同じポートを使用している別のアプリやコンテナがないか確認する |
| APIのソース変更が反映されない | `api/src/`内のファイルを変更しているか、APIログに再起動の記録があるか確認する |
| 画面の変更が反映されない | `frontend/src/`内のファイルを変更しているか、フロントエンドのログに再読み込みの記録があるか確認する |
| `NEXT_PUBLIC_API_BASE_URL`が未設定と表示される | `.env.example`に追加された変数が、`.env`にもあるか確認する |
| VS Codeで、問題のないコードに型エラーが表示される | 「エディタ（VS Code）の準備」の`npm ci`を実行したか、ロックファイルが変わったあとにやり直したかを確認する。そのあと、VS Codeを読み込み直す |
| VS CodeでESLintの警告やTailwind CSSの補完が出ない | おすすめの拡張機能が入っているか、`@recommended`で確認する |
| DB接続確認に失敗する | DBの起動状態と、`DATABASE_URL`・`POSTGRES_*`の対応を確認する |
| 設定・依存の変更が反映されない | 変更したサービスのイメージを再ビルドし、起動コマンドでコンテナへ反映する |

`POSTGRES_*`はDBの初期化に使う設定です。
既存のDBボリュームがある場合、`.env`の値を変更しただけではDB内のユーザー情報などは更新されません。
接続できない場合も、ボリュームを削除せず、原因を確認してください。
