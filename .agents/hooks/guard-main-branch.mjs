#!/usr/bin/env node
/* OCHE LIGHT — Antigravity PreToolUse Hook (matcher: run_command)
   Blocks accidental `git commit`, `git merge`, or `git push` directly on `main`
   in the oche-light repository (exit 0 + {"decision":"deny","reason":"..."}). */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');

function allow() {
  process.stdout.write(JSON.stringify({ decision: 'allow' }));
  process.exit(0);
}

function deny(reason) {
  process.stdout.write(JSON.stringify({ decision: 'deny', reason }));
  process.exit(0);
}

function realpathSafe(p) {
  try {
    return fs.realpathSync(p);
  } catch (_) {
    return path.resolve(p);
  }
}

const REAL_ROOT = realpathSafe(ROOT);

function isInsideRoot(targetPath) {
  if (!targetPath) return false;
  const resolved = realpathSafe(targetPath);
  return resolved === REAL_ROOT || resolved.startsWith(REAL_ROOT + path.sep);
}

try {
  const raw = fs.readFileSync(0, 'utf8').trim();
  if (!raw) allow();
  const payload = JSON.parse(raw);
  const args = payload?.toolCall?.args || {};
  const cmd = String(args.CommandLine || args.commandLine || args.command || '');

  // Fast exit for non-git or read-only git commands
  if (!/\bgit\b/.test(cmd) || !/\b(commit|push|merge)\b/.test(cmd)) {
    allow();
  }

  // Determine whether this git command targets oche-light
  let targetsOche = false;
  const cFlagMatch = cmd.match(/\bgit\s+(?:[^\n;&|]*?\s)?-C\s+(['"]?)([^'"\s;&|]+)\1/);
  if (cFlagMatch) {
    targetsOche = isInsideRoot(cFlagMatch[2]);
  } else if (cmd.includes(ROOT) || /\boche-light\b/.test(cmd)) {
    targetsOche = true;
  } else if (payload?.cwd) {
    targetsOche = isInsideRoot(payload.cwd);
  } else {
    targetsOche = true;
  }

  if (!targetsOche) allow();

  // Read current branch of oche-light
  let currentBranch = '';
  try {
    currentBranch = execFileSync('git', ['-C', ROOT, 'rev-parse', '--abbrev-ref', 'HEAD'], { encoding: 'utf8' }).trim();
  } catch (_) {
    allow();
  }

  // 1. Block pushing directly to main (explicitly OR implicitly while on main)
  if (/\bgit\b[^\n;&|]*\bpush\b/.test(cmd)) {
    const explicitMainPush = /\bgit\b[^\n;&|]*\bpush\b[^\n;&|]*\bmain\b/.test(cmd);
    const implicitMainPush = currentBranch === 'main' && !/\bcheckout\s+-b\s+(?!main\b)|\bswitch\s+-c\s+(?!main\b)/.test(cmd);
    if (explicitMainPush || implicitMainPush) {
      deny(
        'Blocked by Oche Light main-branch guard: never push directly to "main". ' +
        'Commit cleanly on an exp/<name> branch and provide the user with the copy-paste `git checkout main && git merge --no-edit <branch> && git push origin main` command for their terminal.'
      );
    }
  }

  // 2. Block explicit checkout/switch to main followed by commit or merge from ANY branch
  if (/\bgit\b[^\n;&|]*\b(?:checkout|switch)\s+main\b[\s\S]*\bgit\b[^\n;&|]*\b(?:commit|merge)\b/.test(cmd)) {
    deny(
      'Blocked by Oche Light main-branch guard: never switch to "main" to commit or merge inside the agent loop. ' +
      'Commit on your exp/<name> branch and give the user the copy-paste merge/push command for their terminal.'
    );
  }

  // 3. Block git commit or git merge while HEAD is on main (unless switching to a feature branch first)
  if (currentBranch === 'main') {
    const commitOrMergeIdx = cmd.search(/\bgit\b[^\n;&|]*\b(commit|merge)\b/);
    if (commitOrMergeIdx !== -1) {
      const prefix = cmd.slice(0, commitOrMergeIdx);
      const switchesAwayFirst =
        /\bgit\b[^\n;&|]*\b(checkout\s+-b|switch\s+-c)\s+(?!main\b)[A-Za-z0-9._/-]+/.test(prefix) ||
        /\bgit\b[^\n;&|]*\b(checkout|switch)\s+(?!-)(?!main\b)[A-Za-z0-9._/-]+/.test(prefix);

      if (!switchesAwayFirst) {
        deny(
          'Blocked by Oche Light main-branch guard: HEAD is currently on "main". ' +
          `Create or switch to a feature branch first (e.g., git -C ${ROOT} checkout -b exp/<name>) before committing or merging.`
        );
      }
    }
  }

  allow();
} catch (_) {
  // Fail open per Antigravity hook guidelines
  allow();
}
