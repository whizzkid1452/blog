import { mkdir, readdir, copyFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const source = resolve('node_modules/decap-cms/dist');
const target = resolve('public/admin/vendor');
await mkdir(target, { recursive: true });
for (const entry of await readdir(source, { withFileTypes: true })) {
  if (entry.isFile() && /(?:\.decap-cms\.js|^decap-cms\.js(?:\.LICENSE\.txt)?|\.wasm)$/.test(entry.name)) {
    await copyFile(resolve(source, entry.name), resolve(target, entry.name));
  }
}
