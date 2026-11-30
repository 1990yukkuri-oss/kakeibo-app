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

## 開発の進め方

- 作業はIssueを作成してから、Issueごとにブランチを切って進めます。
- 通常の変更は `develop` 向けのプルリクエストを作成し、AIのレビューと指摘への対応を経て、人間が内容を確認・判断してからマージします。
- 運用ルールの詳細は [docs/github-workflow.md](docs/github-workflow.md)、AIエージェント向けのルールは [AGENTS.md](AGENTS.md) にまとめています。

### 使用している生成AI

実装したAIとは別のAIがレビューする形で、次のように分担しています（2026年11月30日時点）。

| ツール | モデル | 担当 |
|---|---|---|
| Claude（チャット） | Claude Opus 5.5 | フロントエンドの実装、バックエンドのレビュー |
| Codex（デスクトップアプリ） | GPT-6.1 Sol | バックエンドの実装、フロントエンドのレビュー |

## 起動方法

準備中です。