# agent-cost

Scan AI context files in a project and estimate their token cost per model — no API key required.

## What it scans

| File | Purpose |
|------|---------|
| `CLAUDE.md` | Claude Code instructions |
| `AGENTS.md` | OpenAI Codex / multi-agent instructions |
| `.cursorrules` | Cursor IDE rules |
| `.clinerules` | Cline rules |
| `.github/copilot-instructions.md` | GitHub Copilot instructions |

## Usage

```bash
# Scan current directory
npx agent-cost

# Scan a specific project
npx agent-cost --dir /path/to/project
```

## Output

```
Scanning: /your/project

┌─────────────────────────────────────┬────────┬──────────────────────────┬──────────────────┬─────────────────────────┐
│ File                                │ Tokens │ claude-sonnet-4-6        │ gpt-4o           │ gemini-2.5-flash        │
│                                     │        │ ($3/1M)                  │ ($2.50/1M)       │ ($0.075/1M)             │
├─────────────────────────────────────┼────────┼──────────────────────────┼──────────────────┼─────────────────────────┤
│ AGENTS.md                           │    312 │ $0.000936                │ $0.000780        │ $0.000023               │
│ CLAUDE.md                           │  4,821 │ $0.014463                │ $0.012053        │ $0.000362               │  ← red (>2000)
├─────────────────────────────────────┼────────┼──────────────────────────┼──────────────────┼─────────────────────────┤
│ TOTAL                               │  5,133 │ $0.015399                │ $0.012833        │ $0.000385               │
└─────────────────────────────────────┴────────┴──────────────────────────┴──────────────────┴─────────────────────────┘

● = over 2,000 tokens
```

Rows highlighted in **red** exceed 2,000 tokens — a rough threshold where context file size starts meaningfully affecting per-call cost.

## Prices (hardcoded, as of 2026-06)

| Model | Input price |
|-------|------------|
| claude-sonnet-4-6 | $3.00 / 1M tokens |
| gpt-4o | $2.50 / 1M tokens |
| gemini-2.5-flash | $0.075 / 1M tokens |

Prices are stored as a hardcoded constant in `index.js` and updated manually at each npm publish.

## Install locally

```bash
npm install
node index.js --dir /path/to/project
```
