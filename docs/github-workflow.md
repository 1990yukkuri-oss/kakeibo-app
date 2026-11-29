# GitHub運用ルール

このリポジトリでのブランチ・Issue・コミット・Pull Request・レビューの運用ルールを定める。
AIエージェントの行動ルールは [AGENTS.md](../AGENTS.md) を参照する。

## 1. ブランチ

### 1.1 ブランチの種類

| ブランチ | 役割 | 作成元 | マージ先 |
|---|---|---|---|
| `main` | 完成版。アプリ完成時に1回だけ `develop` から反映する | - | - |
| `develop` | 開発の統合ブランチ。デフォルトブランチ | `main` | `main` |
| 作業用ブランチ | Issueごとの作業 | `develop` | `develop` |

- `main` と `develop` には直接コミット・pushしない。必ずPull Requestを経由する。
- `main` と `develop` にはGitHubのブランチ保護を設定する。

### 1.2 作業用ブランチの命名

```text
種別/Issue番号-内容
```

- 内容は英小文字の単語をハイフンでつなぐ。
- 例：`feature/12-transaction-list`、`fix/25-monthly-summary-timezone`

| 種別 | 用途 |
|---|---|
| `feature` | 機能の追加 |
| `fix` | 不具合の修正 |
| `docs` | ドキュメントのみの変更 |
| `refactor` | 挙動を変えないコードの整理 |
| `test` | テストの追加・修正 |
| `chore` | 設定・依存パッケージ・ビルドなど、上記以外 |

リポジトリの初期設定など、Issueを作る前の作業に限り、Issue番号なし（例：`docs/add-github-workflow`）を許可する。

## 2. 作業の流れ

1. Issueを作成する（テンプレート：`.github/ISSUE_TEMPLATE/task.md`）。
2. 最新の `develop` から作業用ブランチを作成する。
3. 実装し、意味のある単位でコミットする。
4. 作業用ブランチをpushし、`develop` に向けてPull Requestを作成する（テンプレート：`.github/PULL_REQUEST_TEMPLATE.md`）。
5. レビューを受け、指摘に対応する。
6. 人間が内容を確認し、Squash and mergeでマージする。
7. マージ後、作業用ブランチを削除する（GitHub上とローカルの両方）。

## 3. Issue

- 1つのIssueには1つの目的だけを書く。大きい作業は複数のIssueに分ける。
- Issueテンプレートの項目をすべて埋める。「動作確認・品質確認」欄は、実際に実施する項目だけを残す。
- Issueの優先順位と着手順は人間が決める。

## 4. コミット

### 4.1 コミットメッセージ

[Conventional Commits](https://www.conventionalcommits.org/ja/v1.0.0/) の形式で、内容は日本語で書く。

```text
種別: 変更内容
```

- 例：`feat: 入出金一覧画面を追加`、`fix: 月末の入出金が翌月に集計される問題を修正`

| 種別 | 用途 |
|---|---|
| `feat` | 機能の追加 |
| `fix` | 不具合の修正 |
| `docs` | ドキュメントのみの変更 |
| `style` | 挙動に影響しない見た目の整形（空白・フォーマットなど） |
| `refactor` | 挙動を変えないコードの整理 |
| `test` | テストの追加・修正 |
| `chore` | 設定・依存パッケージ・ビルドなど、上記以外 |

### 4.2 コミットの単位

- 1つのコミットには1つの意味のある変更だけを含める。
- 生成物・ログ・環境変数ファイルなど、`.gitignore` の対象になるべきファイルはコミットしない。

## 5. Pull Request

- 作業用ブランチから `develop` に向けて作成する。
- 1つのPull Requestは1つのIssueに対応させる。本文に `Closes #Issue番号` を書き、マージ時にIssueが自動で閉じるようにする。
- 差分は目安として400行程度までにする。大きく超える場合は分割を検討し、分割できない場合は理由を本文に書く。
- マージ方法はSquash and mergeとする。マージ後のコミットメッセージにはPull Requestのタイトルが使われるため、**タイトルは4.1のコミットメッセージの形式で書く**。

## 6. レビュー

### 6.1 生成AIの分担

実装したAIとは別のAIがレビューする。

| 対象 | 実装・作成 | レビュー |
|---|---|---|
| フロントエンド（`frontend/`） | Claude | Codex |
| バックエンド（`api/`） | Codex | Claude |
| API設計書 | Codex | Claude |
| 画面設計書 | Claude | Codex |
| README | Claude（全体）・Codex（API・DBの手順） | 担当外の部分を相手のAIが確認 |
| Issue | 担当の側のAI | 人間 |

- CodexのレビューはPull Requestに `@codex review` とコメントして依頼する。
- Claudeのレビューは、差分をClaudeのチャットに貼って依頼する。

### 6.2 レビューの回数

- AIによるレビューは、1つのPull Requestにつき1回だけとする。修正後の再レビューは依頼しない。
- レビューを依頼するときは、指摘を1回ですべて出すように伝える。
- 指摘への対応は人間が決める。
  - 対応する指摘：そのPull Requestで修正し、修正内容は人間が確認する。
  - 対応しない指摘：理由をPull Requestにコメントで残す。
  - 今回の範囲外だが対応したい指摘：別のIssueを作成する。

### 6.3 マージの判断

- AIのレビューは判断材料の1つであり、マージするかどうかは人間が決める。
- 人間が内容を理解できていない変更はマージしない。

## 7. mainへの反映

- アプリの完成時に、`develop` から `main` へPull Requestを作成して1回だけ反映する。
- このPull Requestのみ、作業内容をそのまま残すためCreate a merge commitでマージする。