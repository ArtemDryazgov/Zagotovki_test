import { readFileSync } from 'node:fs';
const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const packageVersion = JSON.parse(read('package.json')).version;
const uiVersion = read('version.js').match(/ZAGOTOVKI_VERSION\s*=\s*'([^']+)'/)?.[1];
const workerVersion = read('sw.js').match(/const VERSION\s*=\s*'([^']+)'/)?.[1];
if (!uiVersion || packageVersion !== uiVersion || packageVersion !== workerVersion) {
  console.error({ packageVersion, uiVersion, workerVersion });
  process.exitCode = 1;
} else {
  console.log('Version ' + packageVersion + ' matches.');
}
