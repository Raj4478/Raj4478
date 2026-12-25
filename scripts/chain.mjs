// The README is a small chain. Each <!-- block: name --> section gets a SHA-256 of its text plus the hash before it.
import crypto from 'node:crypto';
import fs from 'node:fs';

export function readChain() {
  const readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const parts = readme.split(/<!-- block: ([\w-]+) -->\n/).slice(1);
  const blocks = {};
  let prev = '0'.repeat(64);
  for (let i = 0; i < parts.length; i += 2) {
    const hash = crypto.createHash('sha256').update(prev + parts[i + 1].trim()).digest('hex');
    blocks[parts[i]] = { index: i / 2, prev, hash };
    prev = hash;
  }
  return blocks;
}
