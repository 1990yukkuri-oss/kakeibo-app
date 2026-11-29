# kakeibo-app

入出金の履歴を記録・確認できる家計簿アプリです。
スクールの課題で作った家計簿アプリを、個人開発として作り直しています。

## 主な機能（予定）

- 入出金履歴の一覧表示
- 入出金の詳細表示
- 月ごとの入金・出金の合計と差額の表示
- 入出金の登録・更新・削除

## 使用技術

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
- 変更はプルリクエストで取り込み、レビューを受けてからマージします。
- 生成AIを次のように分担して使っています。
  - フロントエンドの実装：Claude（レビュー：Codex）
  - バックエンドの実装：Codex（レビュー：Claude）

## 起動方法

準備中です。