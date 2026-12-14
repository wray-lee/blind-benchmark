<div align="center">

# 🙈 Blind Benchmark

### **真盲审对比评审：把你的论文草稿与同领域同档次已发表 OA 论文剥离指纹、打乱混排，送进隔离无头审稿器做背靠背盲排**

*定范围与自检 → 选 OA 对照论文 → 正文去指纹与防泄漏审计 → 隔离无头盲审 → 揭盲出修改方案*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Claude Code](https://img.shields.io/badge/Claude_Code-Skill-blueviolet?logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJ3aGl0ZSI+PHBhdGggZD0iTTEyIDJMMyA3djEwbDkgNSA5LTVWN2wtOS01eiIvPjwvc3ZnPg==)](https://docs.anthropic.com/en/docs/claude-code)
[![通过 bunx 安装](https://img.shields.io/badge/%E5%AE%89%E8%A3%85%E6%96%B9%E5%BC%8F-bunx_|_npx-success?logo=bun)](https://bun.sh)
[![Platform](https://img.shields.io/badge/Platform-Win%20%7C%20Mac%20%7C%20Linux-brightgreen)]()

<br/>

**[English](README.md)** | **[简体中文](README.zh-CN.md)** | **[日本語](README.ja.md)**

<br/>

<p align="center">
  <img src="assets/architecture.svg" alt="Blind Benchmark 隔离盲审架构" width="100%" />
</p>

</div>

---

## 🌟 为什么需要 Blind Benchmark？

直接在当前项目会话里问大模型“我这篇稿子投顶刊行不行”，十有八九只会换来礼貌夸奖或泛泛建议——因为它看得见你的 `CLAUDE.md`、知道哪个文件是草稿，甚至读过作者背景。

**Blind Benchmark** 玩的是**真盲审**：把你的稿件和 `N` 篇同领域、同档次的已发表开放获取（OA）论文统一抽成**格式完全一致的纯正文文本**，过一遍硬泄漏审计确认没有身份线索，再洗牌扔进隔离的临时沙盒，让完全无上下文的审稿实例在不认识谁是谁的前提下做背靠背打分与排名。

### 它是怎么锁死盲审隔离的？

- **严禁用 `Agent` 工具派发审稿人**：普通子 Agent 会继承项目 `CLAUDE.md` 破坏盲态。`run_blind.py` 在干净无祖先规则的临时目录里用 `claude -p --restricted --tools Read --strict-mcp-config` 启动隔离审稿器，并剥离 `CLAUDE*` 环境变量（仅保留 `CLAUDE_CONFIG_DIR`）。
- **硬泄漏先审即停（Fail-closed）**：送审前扫描审稿人将读到的精确文本，一旦命中 DOI、URL、邮箱、ORCID、arXiv/PMC/OSF 编号、LaTeX/XML 标签、本机路径、草稿占位符或自定义 `--forbid` 词立即中止。
- **Transcript 逐行读全校验**：只有当转录日志证明每个 `paper-*.txt` 都被**完整读完**且没有调用任何其他工具或读取沙盒外路径时，`verified_ok` 才为 `true`；随后自动销毁沙盒与 CLI 临时项目目录。
- **对原稿严格只读**：绝不修改你的 `.tex` / `.md` / `.pdf` 源文件，只输出对比报告和按影响力排序的修改清单。

---

## 🔄 五步工作流程

<p align="center">
  <img src="assets/workflow.svg" alt="Blind Benchmark 五步流程" width="100%" />
</p>

1. **定范围与环境自检**：运行 `run_blind.py --check-config` 和 `--self-test`，在仓库外部挑一个临时输出目录 `<out-dir>`，确定目标期刊档位与禁词列表（作者名、项目代号、期刊全称、预注册编号）。
2. **筛选同档次 OA 对照论文**：按学科挑选匹配论文（生物医学用 PMC OA JATS XML / Europe PMC；CS/数理用 arXiv / OpenReview / ACL Anthology；社科用 OpenAlex + Unpaywall），把来源记录进 `comparators.json`。
3. **正文抽取与去指纹**：所有论文统一只保留 Abstract、Introduction、Results/Main、Discussion；剥除 Methods、参考文献、图表、期刊专栏与排版标记，引用统一折叠为 `[ref]`，并通过 `run_blind.py --audit-only` 零硬泄漏检查。
4. **隔离无头盲审**：将论文洗牌成 `paper-A.txt..`，按 `reviewer.count` 独立洗牌并发运行（受 `maxConcurrent` 限制），严格校验读全覆盖率后归档日志并清理临时目录。
5. **揭盲与输出修改方案**：通过 `blind-key*.json` 映射回真实标题，生成 `<out-dir>/blind-benchmark-report.md`，包含揭盲对照表、审计与残留不对称说明、5 维度盲排评分、审稿批评原文以及按影响力排序的修改计划。

---

## 🚀 快速上手

### 1. 一行命令洁净安装（`bunx` 或 `npx`）

直接安装到 `~/.claude/skills/blind-benchmark`，升级时会自动保留你本地改过的 `blind-benchmark.json`：

**使用 `bunx`（推荐）：**
```bash
bunx github:wray-lee/blind-benchmark
```

**或者用 `npx`：**
```bash
npx github:wray-lee/blind-benchmark
```

<details>
<summary><b>指定自定义安装目录</b></summary>

```bash
bunx github:wray-lee/blind-benchmark --path /custom/path/to/skills/blind-benchmark
```
</details>

装好后跑一下自检，并在 Claude Code 里重载插件：

```bash
python -I ~/.claude/skills/blind-benchmark/run_blind.py --self-test
```
```
/reload-plugins
```

### 2. 配置（`blind-benchmark.json`）

直接编辑 `~/.claude/skills/blind-benchmark/blind-benchmark.json` 即可调整审稿模型、并发数、独立洗牌轮数（`count` 设为 `2–3` 可看排名稳定性）、审稿语言和对照论文数量：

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

### 3. 日常使用

```bash
# 让草稿与 4 篇同档次已发表 OA 论文做真盲对比评审
/blind-benchmark 把 paper/main.tex 跟近期 Nature Neuroscience / Neuron 的 OA 论文做一次盲审对标
```

---

## 📁 仓库结构

```
blind-benchmark/
├── SKILL.md                # 5 步去指纹、泄漏审计与揭盲流程规范
├── blind-benchmark.json    # 审稿员、收集员、对照数与沙盒运行配置
├── run_blind.py            # 隔离无头运行器、泄漏审计器与 Transcript 校验器
├── install.ts              # 安装脚本源码（TypeScript）
├── install.js              # 编译后的 bunx / npx 入口文件
├── tsconfig.json           # TypeScript 编译配置
├── package.json            # CLI 与构建配置
├── LICENSE                 # MIT 开源协议
├── assets/                 # 架构图与流程图
│   ├── architecture.svg
│   └── workflow.svg
├── README.md               # English documentation
├── README.zh-CN.md         # 简体中文文档
└── README.ja.md            # 日本語ドキュメント
```

---

## 📄 开源协议

基于 [MIT License](LICENSE) 开源。

<div align="center">
<sub>专为 <a href="https://docs.anthropic.com/en/docs/claude-code">Claude Code</a> 打造 · 真盲隔离，拒绝客套，全篇精读校验 🙈</sub>
</div>
