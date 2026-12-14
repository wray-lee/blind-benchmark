<div align="center">

# 🙈 Blind Benchmark

### **未発表原稿を同分野・同ランクの公開済み OA 論文と「完全ブラインド」で比較査読するスキル**

*スコープ確認 → OA 比較論文選定 → 本文の匿名化・リーク監査 → 隔離ヘッドレス査読 → 盲検解除＆改訂計画*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Claude Code](https://img.shields.io/badge/Claude_Code-Skill-blueviolet?logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJ3aGl0ZSI+PHBhdGggZD0iTTEyIDJMMyA3djEwbDkgNSA5LTVWN2wtOS01eiIvPjwvc3ZnPg==)](https://docs.anthropic.com/en/docs/claude-code)
[![bunx でインストール](https://img.shields.io/badge/%E3%82%A4%E3%83%B3%E3%82%B9%E3%83%88%E3%83%BC%E3%83%AB-bunx_|_npx-success?logo=bun)](https://bun.sh)
[![Platform](https://img.shields.io/badge/Platform-Win%20%7C%20Mac%20%7C%20Linux-brightgreen)]()

<br/>

**[English](README.md)** | **[简体中文](README.zh-CN.md)** | **[日本語](README.ja.md)**

<br/>

<p align="center">
  <img src="assets/architecture.svg" alt="Blind Benchmark アーキテクチャ" width="100%" />
</p>

</div>

---

## 🌟 なぜ Blind Benchmark が必要なのか？

同じプロジェクトセッション内で「この論文はトップ誌に通る？」と LLM に聞いても、`CLAUDE.md` や作業コンテキストが見えているため、どうしてもお世辞や無難なコメントになりがちです。

**Blind Benchmark** は本物のブラインド比較を行います。対象原稿と同分野・同ランクの公開済み OA 論文 `N` 本から**同一フォーマットの本文テキスト**だけを抽出し、識別子のリーク検査に通したうえで中立な一時ディレクトリへシャッフル配置し、文脈を一切持たない隔離 `claude -p --restricted` インスタンスに一斉比較させます。

### ブラインド性を強制する仕組み

- **査読者に `Agent` ツールを使わない**：通常のサブエージェントは `CLAUDE.md` を継承してしまいます。`run_blind.py` は上位ディレクトリに `CLAUDE.md` / `AGENTS.md` のない一時フォルダで `claude -p --restricted --tools Read --strict-mcp-config` を起動し、`CLAUDE*` 環境変数（`CLAUDE_CONFIG_DIR` 以外）も除去します。
- **フェイルクローズのリーク監査**：DOI、URL、メール、ORCID、arXiv/PMC/OSF ID、LaTeX/XML タグ、ローカルパス、下書きマーカー、指定の `--forbid` 語が1件でも残っていれば実行前に即停止します。
- **トランスクリプト全行読込チェック**：中立ディレクトリ内の全 `paper-*.txt` が漏れなく最後まで `Read` され、他のツールや外部パスに触れていないことを検証（`verified_ok: true`）した後、一時ディレクトリを破棄します。
- **原稿は読み取り専用**：元の `.tex` / `.md` / `.pdf` は一切変更せず、レポートと優先度付き改訂計画のみを出力します。

---

## 🔄 5ステップの流れ

<p align="center">
  <img src="assets/workflow.svg" alt="Blind Benchmark 5ステップフロー" width="100%" />
</p>

1. **スコープ設定＆セルフチェック**：`run_blind.py --check-config` と `--self-test` を実行し、Git リポジトリ外の出力先 `<out-dir>` と禁止語リスト（著者名、コードネーム、誌名など）を定義します。
2. **OA 比較論文の選定**：分野に応じて公開済みの比較論文（PMC OA JATS XML、arXiv/OpenReview/ACL Anthology、OpenAlex + Unpaywall）を集め、`comparators.json` に来歴を記録します。
3. **本文抽出と匿名化**：Abstract / Introduction / Results(Main) / Discussion のみを抽出し、Methods・参考文献・図表・装飾を除去して `[ref]` 形式に統一し、`--audit-only` でハードリークゼロを確認します。
4. **隔離ヘッドレス査読**：`paper-A.txt..` へシャッフルして独立試行（`reviewer.count` 回、`maxConcurrent` 上限付き）を実行し、トランスクリプトの完全読込を検証後に一時領域を削除します。
5. **盲検解除＆改訂計画作成**：`blind-key*.json` から実タイトルを復元し、5軸スコア・順位・批判原文・影響度順アクションプランを `<out-dir>/blind-benchmark-report.md` にまとめます。

---

## 🚀 クイックスタート

### 1. クリーンインストール（`bunx` または `npx`）

1コマンドで `~/.claude/skills/blind-benchmark` へ配置します（既存の `blind-benchmark.json` は保持されます）：

**`bunx` を使う場合（推奨）：**
```bash
bunx github:wray-lee/blind-benchmark
```

**`npx` を使う場合：**
```bash
npx github:wray-lee/blind-benchmark
```

<details>
<summary><b>任意のパスにインストールする場合</b></summary>

```bash
bunx github:wray-lee/blind-benchmark --path /custom/path/to/skills/blind-benchmark
```
</details>

動作確認と Claude Code でのリロードを実行します：

```bash
python -I ~/.claude/skills/blind-benchmark/run_blind.py --self-test
```
```
/reload-plugins
```

### 2. 設定（`blind-benchmark.json`）

`~/.claude/skills/blind-benchmark/blind-benchmark.json` を編集することで、査読モデル・試行回数（順位分散を見る場合は `2–3`）・同時実行数・言語・比較論文数を調整できます：

```json
{
  "reviewer": {
    "model": "opus",
    "effort": "high",
    "count": 1,
    "maxConcurrent": 3,
    "maxWords": 2500,
    "reviewLanguage": "English"
  },
  "collector": {
    "model": "sub[1m]",
    "effort": "high"
  },
  "comparators": {
    "count": 4,
    "preferOpenAccess": true
  }
}
```

### 3. 使い方

```bash
# 同ランクの公開済み OA 論文 4 本とブラインド比較査読を実行
/blind-benchmark paper/main.tex を最近の Nature Neuroscience / Neuron の OA 論文とブラインド比較して
```

---

## 📁 リポジトリ構成

```
blind-benchmark/
├── SKILL.md                # 5ステップの匿名化・リーク監査・盲検解除手順
├── blind-benchmark.json    # 査読・収集・比較・サンドボックス実行設定
├── run_blind.py            # 隔離ヘッドレスランナー・リーク監査・ログ検証
├── install.ts              # インストーラソース（TypeScript）
├── install.js              # bunx / npx 用コンパイル済みエントリポイント
├── tsconfig.json           # TypeScript コンパイル設定
├── package.json            # CLI・ビルド設定
├── LICENSE                 # MIT ライセンス
├── assets/                 # 構成図・フロー図（SVG）
│   ├── architecture.svg
│   └── workflow.svg
├── README.md               # English documentation
├── README.zh-CN.md         # 简体中文文档
└── README.ja.md            # 日本語ドキュメント
```

---

## 📄 ライセンス

[MIT License](LICENSE) の下で公開されています。

<div align="center">
<sub><a href="https://docs.anthropic.com/en/docs/claude-code">Claude Code</a> 対応 · 本物のブラインド比較で忖度ゼロの査読を 🙈</sub>
</div>
