<div align="center">

# 🙈 Blind Benchmark

### **Real-blind comparative peer review of your draft manuscript against published open-access papers — using isolated headless reviewers**

*Scope & Self-Check → Select OA Comparators → De-Fingerprint & Audit → Isolated Headless Review → Unblind & Revise*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Claude Code](https://img.shields.io/badge/Claude_Code-Skill-blueviolet?logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJ3aGl0ZSI+PHBhdGggZD0iTTEyIDJMMyA3djEwbDkgNSA5LTVWN2wtOS01eiIvPjwvc3ZnPg==)](https://docs.anthropic.com/en/docs/claude-code)
[![Install with bunx](https://img.shields.io/badge/Install_with-bunx_|_npx-success?logo=bun)](https://bun.sh)
[![Platform](https://img.shields.io/badge/Platform-Win%20%7C%20Mac%20%7C%20Linux-brightgreen)]()

<br/>

**[English](README.md)** | **[简体中文](README.zh-CN.md)** | **[日本語](README.ja.md)**

<br/>

<p align="center">
  <img src="assets/architecture.svg" alt="Blind Benchmark Architecture" width="100%" />
</p>

</div>

---

## Why Blind Benchmark?

Asking an LLM *"is my paper good enough for Nature / NeurIPS / ICML?"* in the same project session almost always produces flattery or generic advice—it sees your `CLAUDE.md`, knows which file is your draft, and reads your author context.

**Blind Benchmark** enforces real blinding. It strips your draft and `N` published open-access papers from the same field and venue tier down to **identically normalized plain-text bodies**, verifies zero identifier leaks, shuffles them into a neutral temp directory, and runs isolated headless `claude -p --restricted` reviewers that cannot tell which paper is yours.

### How Blinding Is Actually Enforced

- **Never uses the `Agent` tool for reviewers**: Subagents inherit project `CLAUDE.md` and settings. `run_blind.py` launches `claude -p --restricted --tools Read --strict-mcp-config` inside a clean temp directory with no ancestor `CLAUDE.md`/`AGENTS.md` and strips `CLAUDE*` env vars (except `CLAUDE_CONFIG_DIR`).
- **Fail-closed leak audit**: Automatically aborts on DOIs, URLs, emails, ORCIDs, arXiv/PMC/OSF IDs, LaTeX/XML markup, local file paths, draft markers, or custom `--forbid` terms before any reviewer runs.
- **Fail-closed transcript verification**: A review pass succeeds (`verified_ok: true`) only if the transcript proves every `paper-*.txt` file in the neutral directory was read in full and no other tool or path was touched—then purges the neutral directory.
- **Read-only on your manuscript**: Never edits your source `.tex`/`.md`/`.pdf`; outputs a comparative report and prioritized revision plan.

---

## How It Works

<p align="center">
  <img src="assets/workflow.svg" alt="Blind Benchmark 5-Step Workflow" width="100%" />
</p>

1. **Scope & Runner Self-Check**: Runs `run_blind.py --check-config` and `--self-test`, picks an external scratch directory outside git, and lists forbidden terms (author names, codenames, multi-word venues, repo IDs).
2. **Select Open-Access Comparators**: Gathers `comparators.count` (default `4`) matching OA papers by field (PMC OA JATS XML, arXiv/OpenReview/ACL Anthology, or OpenAlex + Unpaywall) and logs provenance in `comparators.json`.
3. **Extract Main Body & De-Fingerprint**: Extracts only Abstract, Introduction, Results/Main, and Discussion; strips Methods, References, figures/tables, venue boxes, and markup; normalizes headings and `[ref]` citations; passes `run_blind.py --audit-only` with zero hard leak hits.
4. **Run Isolated Headless Review**: Shuffles papers into `paper-A.txt..`, runs `reviewer.count` independent shuffles (up to `maxConcurrent`), verifies full read coverage fail-closed, archives transcripts, and cleans up temp directories.
5. **Unblind & Write Revision Plan**: Maps `blind-key*.json` back to real titles in `<out-dir>/blind-benchmark-report.md`—with an unblinded metadata table, audit & asymmetries log, 5-dimension blind ranking, verbatim critique, and impact-ranked action plan.

---

## Quick Start

### 1. Install (`bunx` or `npx`)

Install cleanly into `~/.claude/skills/blind-benchmark` in one command—preserving any existing `blind-benchmark.json` config:

**With `bunx` (Recommended):**
```bash
bunx github:wray-lee/blind-benchmark
```

**Or with `npx`:**
```bash
npx github:wray-lee/blind-benchmark
```

<details>
<summary><b>Custom target path</b></summary>

```bash
bunx github:wray-lee/blind-benchmark --path /custom/path/to/skills/blind-benchmark
```
</details>

Verify the runner and reload plugins in Claude Code:

```bash
python -I ~/.claude/skills/blind-benchmark/run_blind.py --self-test
```
```
/reload-plugins
```

### 2. Configuration (`blind-benchmark.json`)

Edit `~/.claude/skills/blind-benchmark/blind-benchmark.json` to tune `reviewer.model`, `reviewer.count` (set `2–3` to estimate ranking variance), `maxConcurrent`, `reviewLanguage`, `collector`, or `comparators.count`:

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

### 3. Usage

```bash
# Head-to-head blind benchmark against 4 OA papers from the same venue tier
/blind-benchmark Benchmark paper/main.tex against recent Nature Neuroscience / Neuron OA papers
```

---

## Repository Structure

```
blind-benchmark/
├── SKILL.md                # 5-step de-fingerprinting, audit & unblinding protocol
├── blind-benchmark.json    # Reviewer, collector, comparator & runner config
├── run_blind.py            # Isolated headless runner, leak auditor & transcript verifier
├── install.ts              # Clean installer source (TypeScript)
├── install.js              # Compiled CLI entrypoint for bunx / npx
├── tsconfig.json           # TypeScript compiler config
├── package.json            # CLI bin & build configuration
├── LICENSE                 # MIT License
├── assets/                 # Architecture & workflow diagrams
│   ├── architecture.svg
│   └── workflow.svg
├── README.md               # English documentation
├── README.zh-CN.md         # 简体中文文档
└── README.ja.md            # 日本語ドキュメント
```

---

## License

Distributed under the [MIT License](LICENSE).

<div align="center">
<sub>Built for <a href="https://docs.anthropic.com/en/docs/claude-code">Claude Code</a> · Real blinding, zero flattery, verified full-text reads 🙈</sub>
</div>
