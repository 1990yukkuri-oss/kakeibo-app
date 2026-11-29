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

### 1.2 作業用ブランチの命名

```text
種別/Issue番号-内容
```

- 内容は英小文字の単語をハイフンでつなぐ。
- 例：`feature/12-transaction-list`、`fix/25-monthly-summary-timezone`
- Issue番号を付けない例外は、8章を参照する。

| 種別 | 用途 |
|---|---|
| `feature` | 機能の追加 |
| `fix` | 不具合の修正 |
| `docs` | ドキュメントのみの変更 |
| `refactor` | 挙動を変えないコードの整理 |
| `test` | テストの追加・修正 |
| `chore` | 設定・依存パッケージ・ビルドなど、上記以外 |

## 2. GitHubの設定

### 2.1 マージ方法（Settings → General → Pull Requests）

| 設定 | 値 | 理由 |
|---|---|---|
| Allow merge commits | 有効 | `main` 反映PR（9章）で使う |
| Allow squash merging | 有効 | 通常の作業用PRで使う |
| Default commit message（Squash） | Pull request title | Squash後のコミットメッセージをPRタイトルにそろえる |
| Allow rebase merging | 無効 | 使わない |

### 2.2 ブランチ保護（`main`・`develop`）

| 設定 | 値 | 理由 |
|---|---|---|
| Require a pull request before merging | 有効 | 直接pushを防ぐ |
| Required approvals | 0 | 1人開発のため。AIレビューと人間の確認は運用（7章）で行う |
| Require linear history | 無効 | `main` 反映PRでmerge commitを使うため |
| Allow force pushes | 無効 | 履歴の書き換えを防ぐ |
| Allow deletions | 無効 | ブランチの削除を防ぐ |
| Do not allow bypassing the above settings | 有効 | 管理者（本人）にも保護を適用する |

## 3. 作業の流れ（通常の作業用PR）

1. Issueを作成する（テンプレート：`.github/ISSUE_TEMPLATE/task.md`）。
2. 最新の `develop` から作業用ブランチを作成する。
3. 実装し、意味のある単位でコミットする。自己確認と、必要な動作確認を行う。
4. 作業用ブランチをpushし、`develop` に向けてPull Requestを作成する（テンプレート：`.github/PULL_REQUEST_TEMPLATE.md`）。
5. AIにレビューを1回だけ依頼する（7章）。
6. 指摘への対応を決めて、対応する（7.3）。
7. 人間が内容を確認し、Squash and mergeでマージする（6章・7.4）。
8. マージ後、作業用ブランチを削除する（GitHub上とローカルの両方）。

`develop` から `main` への反映は、9章に従う。

## 4. Issue

- 1つのIssueには1つの目的だけを書く。大きい作業は、完了を判断できる単位で複数のIssueに分ける。
- Issueテンプレートの項目をすべて埋める。「動作確認・品質確認」欄は、実際に実施する項目だけを残す。
- Issueの優先順位と着手順は人間が決める。

## 5. コミット

### 5.1 コミットメッセージ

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

### 5.2 コミットの単位

- 1つのコミットには1つの意味のある変更だけを含める。
- 生成物・ログ・環境変数ファイルなど、`.gitignore` の対象になるべきファイルはコミットしない。

## 6. Pull Request

- 作業用ブランチから `develop` に向けて作成する。
- 1つのPull Requestには、1つのIssueの作業だけを含める。
  - Issueを完了させるPull Requestには `Closes #Issue番号` を書く。
  - 1つのIssueを複数のPull Requestに分ける場合、途中のPull Requestには `Refs #Issue番号` を書き、最後のPull Requestだけに `Closes #Issue番号` を書く。
- 1つのPull Requestには、1つの担当AIの変更だけを含める。`frontend/` と `api/` の両方を変更する必要がある場合は、Pull Requestを分ける。
- 差分は目安として400行程度までにする。大きく超える場合は分割を検討し、分割できない場合は理由を本文に書く。
- 本文には、テンプレートに従って動作確認の項目・結果・実施しなかった理由を書く。
- マージ方法はSquash and mergeとする。タイトルは5.1のコミットメッセージの形式で書き、マージ前に最終的なコミットメッセージが5.1の形式になっていることを人間が確認する。

## 7. レビュー

### 7.1 生成AIの分担

実装したAIとは別のAIがレビューする。

| 対象 | 実装・作成 | レビュー |
|---|---|---|
| フロントエンド（`frontend/`） | Claude | Codex |
| バックエンド（`api/`） | Codex | Claude |
| API設計書 | Codex | Claude |
| 画面設計書 | Claude | Codex |
| README（全体） | Claude | Codex |
| README（API・DBの手順） | Codex | Claude |
| Issue | 担当の側のAI | 人間 |

- 表にない変更（AGENTS.md・本書・CI・共通設定・依存パッケージなど）や、人間が作成する変更は、着手前に人間が実装担当とレビュー担当を決める。
- 担当はPull Requestの本文に書く。

### 7.2 レビューの依頼方法

- Codex：Pull Requestに `@codex review` とコメントするか、Codexのチャットに依頼する。
- Claude：Claudeのチャットに依頼する。
- チャットで依頼するときは、次の内容を渡す。
  - Issueの目的と完了条件
  - 変更の全差分（または変更したファイルの全文）
  - 動作確認の結果
  - 判断に必要な関連ファイル（設計書、AGENTS.md、本書など）
- チャットで受けたレビューの結果は、Pull Requestにコメントで要約して残す。

### 7.3 レビューの回数と指摘への対応

- AIによるレビューは、1つのPull Requestにつき1回だけとする。修正後の再レビューは依頼しない。
- レビューは、実装と動作確認が終わってから依頼する。依頼した時点の最新コミットを、Pull Requestにコメントで記録する。
- レビューを依頼するときは、指摘を1回ですべて出すように伝える。
- レビューを依頼したあとの変更は、指摘への対応と、それに必要な修正だけにする。新しい目的の変更は、別のIssue・別のPull Requestにする。
- 指摘への対応は人間が決め、すべての指摘について、次のどれにしたかをPull Requestに記録する。
  - 修正済み：そのPull Requestで修正する。修正内容は人間が確認し、影響する動作確認をやり直す。
  - 対応しない：理由を書く。
  - 別Issueへ移す：理由と、作成したIssueへのリンクを書く。

### 7.4 マージの判断

- AIのレビューは判断材料の1つであり、マージするかどうかは人間が決める。
- 次がすべてそろっていることを、人間が確認してからマージする。
  - すべての指摘について、7.3の対応が記録されている。
  - 動作確認の結果を把握している（失敗・未実施の項目があれば、その理由も含む）。
  - 変更の内容を理解できている。

## 8. 初期作業の例外

リポジトリの初期設定（AGENTS.md・本書・テンプレートの追加など、Issueテンプレートができる前の作業）に限り、次を省略できる。

- Issueの作成
- ブランチ名のIssue番号（例：`docs/add-github-workflow`）
- Pull Requestの `Closes #Issue番号`

省略した場合は、Pull Requestの本文に初期作業であることを書く。

## 9. mainへの反映

- アプリの完成時に、`develop` から `main` へPull Requestを作成して、1回だけ反映する。
- このPull Requestには、3章・6章のルールのうち次を適用しない。
  - Issueの作成と `Closes #Issue番号`
  - 差分の目安（400行程度）
  - Squash and merge（作業の履歴をそのまま残すため、Create a merge commitでマージする）
  - マージ後のブランチ削除（`develop` は削除しない）
- 各Pull RequestでAIレビュー済みのため、AIレビューは行わない。人間がアプリ全体の動作確認を行い、結果を本文に書いてからマージする。