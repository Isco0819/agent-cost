#!/usr/bin/env node
import { Command } from 'commander';
import { encodingForModel } from 'js-tiktoken';
import Table from 'cli-table3';
import chalk from 'chalk';
import fg from 'fast-glob';
import fs from 'fs';
import path from 'path';

// Hardcoded price table — update manually at each npm publish
// Prices in USD per 1M input tokens (as of 2026-06)
const PRICES = {
  'claude-sonnet-4-6': 3.00,
  'gpt-4o':            2.50,
  'gemini-2.5-flash':  0.075,
};

const SCAN_PATTERNS = [
  'CLAUDE.md',
  'AGENTS.md',
  '.cursorrules',
  '.clinerules',
  '.github/copilot-instructions.md',
];

const HIGH_TOKEN_THRESHOLD = 2000;

const program = new Command();

program
  .name('agent-cost')
  .description('Estimate token cost of AI context files (no API key required)')
  .option('-d, --dir <path>', 'project root to scan', '.')
  .action(async (opts) => {
    const root = path.resolve(opts.dir);

    const files = await fg(SCAN_PATTERNS, {
      cwd: root,
      absolute: true,
      dot: true,
    });

    if (files.length === 0) {
      console.log(chalk.yellow(`No AI context files found in: ${root}`));
      return;
    }

    // cl100k_base encoding via gpt-4o alias (same encoding used by GPT-4o and Claude)
    const enc = encodingForModel('gpt-4o');

    const modelNames = Object.keys(PRICES);
    const modelPrices = Object.values(PRICES);

    const table = new Table({
      head: [
        chalk.bold('File'),
        chalk.bold('Tokens'),
        ...modelNames.map((m, i) => chalk.bold(`${m}\n($${modelPrices[i]}/1M)`)),
      ],
      style: { head: [] },
    });

    let totalTokens = 0;
    let hasHighRows = false;
    const totalCostByModel = new Array(modelNames.length).fill(0);

    for (const file of files.sort()) {
      const content = fs.readFileSync(file, 'utf-8');
      const tokens = enc.encode(content).length;
      totalTokens += tokens;

      const costCells = modelPrices.map((price, i) => {
        const cost = (tokens / 1_000_000) * price;
        totalCostByModel[i] += cost;
        return `$${cost.toFixed(6)}`;
      });

      const rel = path.relative(root, file) || path.basename(file);
      const row = [rel, tokens.toLocaleString(), ...costCells];

      if (tokens > HIGH_TOKEN_THRESHOLD) {
        hasHighRows = true;
        table.push(row.map(cell => chalk.red(cell)));
      } else {
        table.push(row);
      }
    }

    table.push([
      chalk.bold('TOTAL'),
      chalk.bold(totalTokens.toLocaleString()),
      ...totalCostByModel.map(c => chalk.bold(`$${c.toFixed(6)}`)),
    ]);

    console.log(`\nScanning: ${chalk.cyan(root)}\n`);
    console.log(table.toString());

    if (hasHighRows) {
      console.log(`\n${chalk.red('●')} = over ${HIGH_TOKEN_THRESHOLD.toLocaleString()} tokens\n`);
    }
  });

program.parse();
