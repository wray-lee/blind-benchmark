#!/usr/bin/env node

import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

const args: string[] = process.argv.slice(2);

let customPath: string | null = null;

function printHelp(): void {
  console.log(`
Usage: blind-benchmark [options]

Options:
  --path, -p <dir>   Install directly into a custom skill directory
  --help, -h         Show this help message
`);
}

for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === '--path' || arg === '-p') {
    customPath = args[++i] ?? null;
  } else if (arg === '--help' || arg === '-h') {
    printHelp();
    process.exit(0);
  }
}

const skillTargetDir: string = customPath
  ? path.resolve(customPath)
  : path.join(os.homedir(), '.claude', 'skills', 'blind-benchmark');

const srcDir: string = __dirname;
const runtimeFiles: readonly string[] = ['SKILL.md', 'run_blind.py'];

console.log(`\x1b[36m🙈 Installing Blind Benchmark skill for Claude Code...\x1b[0m`);
console.log(`\x1b[90mTarget skill directory: ${skillTargetDir}\x1b[0m\n`);

fs.mkdirSync(skillTargetDir, { recursive: true });

for (const file of runtimeFiles) {
  const src = path.join(srcDir, file);
  const dest = path.join(skillTargetDir, file);
  if (!fs.existsSync(src)) {
    console.error(`\x1b[31m✖ Error: source file not found at ${src}\x1b[0m`);
    process.exit(1);
  }
  fs.copyFileSync(src, dest);
  console.log(`\x1b[32m✔ Installed ${file}\x1b[0m`);
}

// Preserve existing blind-benchmark.json if present
const srcConfig = path.join(srcDir, 'blind-benchmark.json');
const destConfig = path.join(skillTargetDir, 'blind-benchmark.json');
if (!fs.existsSync(destConfig) && fs.existsSync(srcConfig)) {
  fs.copyFileSync(srcConfig, destConfig);
  console.log(`\x1b[32m✔ Created default blind-benchmark.json\x1b[0m`);
} else {
  console.log(`\x1b[33mℹ Kept existing blind-benchmark.json configuration\x1b[0m`);
}

console.log(`\n\x1b[32m✨ Clean installation complete! (Zero bloat, no .git or doc clutter)\x1b[0m`);
console.log(`\x1b[33m👉 Verify runner:\x1b[0m python -I "${path.join(skillTargetDir, 'run_blind.py')}" --self-test`);
console.log(`\x1b[36m👉 Run '/reload-plugins' in Claude Code to start using /blind-benchmark.\x1b[0m\n`);
