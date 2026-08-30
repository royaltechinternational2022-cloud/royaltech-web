/* ============================================================
   RoyalTech — publish to the `deploy` branch for Hostinger
   ------------------------------------------------------------
   Hostinger's Git integration copies a whole branch into
   public_html. Pointing it at `main` would publish tooling,
   the Node API and the 1.4MB logo source. So `main` stays the
   source of truth, and this pushes only the built site to a
   separate `deploy` branch that Hostinger tracks.

   Run:  npm run deploy
   Then: hPanel -> Advanced -> Git -> Deploy  (or the webhook)
   ============================================================ */
import { execFileSync } from 'node:child_process';
import { cpSync, rmSync, existsSync, readdirSync } from 'node:fs';

const TREE = '.deploytree';
const BRANCH = 'deploy';

const git = (...args) => execFileSync('git', args, { stdio: 'pipe', encoding: 'utf8' }).trim();
const gitLoud = (...args) => execFileSync('git', args, { stdio: 'inherit' });

// refuse to publish a dirty tree — what you push should be what you reviewed
const dirty = git('status', '--porcelain');
if (dirty) {
  console.error('Working tree has uncommitted changes:\n' + dirty);
  console.error('\nCommit or stash first — the deploy branch should mirror a known commit.');
  process.exit(1);
}

console.log('> building pages and package');
execFileSync(process.execPath, ['tools/pages.mjs'], { stdio: 'inherit' });
execFileSync(process.execPath, ['tools/dist.mjs'], { stdio: 'inherit' });

if (!existsSync('dist/index.html')) {
  console.error('dist/ did not build; aborting.');
  process.exit(1);
}

// a worktree keeps the deploy branch off the main checkout
rmSync(TREE, { recursive: true, force: true });
try { git('worktree', 'prune'); } catch {}

const branchExists = (() => {
  try { git('rev-parse', '--verify', BRANCH); return true; } catch { return false; }
})();

console.log(`> preparing ${BRANCH} worktree`);
if (branchExists) gitLoud('worktree', 'add', TREE, BRANCH);
else gitLoud('worktree', 'add', '--orphan', '-b', BRANCH, TREE);

// clear the worktree, keeping .git
for (const entry of readdirSync(TREE)) {
  if (entry === '.git') continue;
  rmSync(`${TREE}/${entry}`, { recursive: true, force: true });
}

// copy the built site in
for (const entry of readdirSync('dist')) {
  cpSync(`dist/${entry}`, `${TREE}/${entry}`, { recursive: true });
}

const sha = git('rev-parse', '--short', 'HEAD');
const files = readdirSync(TREE).filter(f => f !== '.git').length;

console.log(`> committing ${files} top-level entries`);
execFileSync('git', ['-C', TREE, 'add', '-A'], { stdio: 'inherit' });

const staged = execFileSync('git', ['-C', TREE, 'status', '--porcelain'], { encoding: 'utf8' }).trim();
if (!staged) {
  console.log('Nothing changed since the last deploy.');
} else {
  execFileSync('git', ['-C', TREE, '-c', 'user.email=info@royaltech.no', '-c', 'user.name=RoyalTech',
    'commit', '-q', '-m', `Deploy site from main@${sha}`], { stdio: 'inherit' });
  execFileSync('git', ['-C', TREE, 'push', '-q', '-u', 'origin', BRANCH], { stdio: 'inherit' });
  console.log(`> pushed ${BRANCH} (from main@${sha})`);
}

git('worktree', 'remove', TREE, '--force');
console.log('\nHostinger will pull this on its next deploy.');
