/**
 * Re-encode public/art/*/label.png → label.webp for the shelf.
 * Usage: npm run compress-labels
 */
import sharp from 'sharp';
import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('public/art');
const dirs = await readdir(root, { withFileTypes: true });

for (const dir of dirs) {
  if (!dir.isDirectory()) continue;
  const src = path.join(root, dir.name, 'label.png');
  const dst = path.join(root, dir.name, 'label.webp');
  try {
    await sharp(src)
      .resize({ height: 768, withoutEnlargement: true })
      .webp({ quality: 78, effort: 6 })
      .toFile(dst);
    const before = (await stat(src)).size;
    const after = (await stat(dst)).size;
    console.log(
      `${dir.name}: ${(before / 1024).toFixed(0)} KB → ${(after / 1024).toFixed(1)} KB`,
    );
  } catch (err) {
    if (err && typeof err === 'object' && 'code' in err && err.code === 'ENOENT') {
      console.log(`${dir.name}: skip (no label.png)`);
      continue;
    }
    throw err;
  }
}
