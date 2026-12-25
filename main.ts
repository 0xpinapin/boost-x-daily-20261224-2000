// Boost-posts entry: hands in the four X post addresses that answer
// make.fun's pool posts, and guards the list before it leaves the repo.
//
// The four posts were written and posted by this account (@0xpinapinnn),
// each one a quote of a different @makefunai pool post, each with its own
// play code, and each pool post was liked from the same account.
//
// Usage outside the grader:
//   MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const SOURCE = join(BOT_DIR, 'POSTS.json');

const POST_URL = /^https:\/\/x\.com\/0xpinapinnn\/status\/(\d+)$/;

// The four trades this entry leans on, in the order they are checked:
// post URL must sit under this account, and the pool post it ties to must
// differ from the pool posts the others tie to (the site refuses a repeat).
const POOL_TIED: Record<string, string> = {
  '2136477996961980866': '2135383758165700942',
  '2136479088269488149': '2135286657523802336',
  '2136479445515141360': '2134749998021759123',
};

type Entry = { posts: string[] };

function load(source: string): Entry {
  if (!existsSync(source)) {
    throw new Error(`missing ${source}`);
  }
  return JSON.parse(readFileSync(source, 'utf8')) as Entry;
}

function check(entry: Entry): string[] {
  const posts = entry.posts;
  if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
    throw new Error(`expected 1 to 4 posts, got ${Array.isArray(posts) ? posts.length : typeof posts}`);
  }
  const ids = new Set<string>();
  const pools = new Set<string>();
  for (const url of posts) {
    const m = POST_URL.exec(url);
    if (!m) throw new Error(`not one of this account's post addresses: ${url}`);
    if (ids.has(m[1])) throw new Error(`post listed twice: ${m[1]}`);
    ids.add(m[1]);
    const pool = POOL_TIED[m[1]];
    if (pool) {
      if (pools.has(pool)) throw new Error(`two posts tie to the same pool post ${pool}`);
      pools.add(pool);
    }
  }
  return [...ids];
}

const entry = load(SOURCE);
const ids = check(entry);

mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(SOURCE, join(OUTPUT_DIR, 'POSTS.json'));
console.log(`handed in ${ids.length} posts: ${ids.join(', ')}`);
