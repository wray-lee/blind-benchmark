#!/usr/bin/env node
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const os = __importStar(require("os"));
const args = process.argv.slice(2);
let customPath = null;
function printHelp() {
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
    }
    else if (arg === '--help' || arg === '-h') {
        printHelp();
        process.exit(0);
    }
}
const skillTargetDir = customPath
    ? path.resolve(customPath)
    : path.join(os.homedir(), '.claude', 'skills', 'blind-benchmark');
const srcDir = __dirname;
const runtimeFiles = ['SKILL.md', 'run_blind.py'];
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
}
else {
    console.log(`\x1b[33mℹ Kept existing blind-benchmark.json configuration\x1b[0m`);
}
console.log(`\n\x1b[32m✨ Clean installation complete! (Zero bloat, no .git or doc clutter)\x1b[0m`);
console.log(`\x1b[33m👉 Verify runner:\x1b[0m python -I "${path.join(skillTargetDir, 'run_blind.py')}" --self-test`);
console.log(`\x1b[36m👉 Run '/reload-plugins' in Claude Code to start using /blind-benchmark.\x1b[0m\n`);
