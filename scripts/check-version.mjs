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

// Validate the same wardrobe mapping used by the app before shipping an outfit.
const { runInNewContext } = await import('node:vm');
const context = { petOk: k => ['cap','panda','peng'].includes(k) };
runInNewContext(read('art-index.js') + '\n' + read('redesign.js'), context);
const checklist = runInNewContext(`
  Object.keys(petWardrobe).map(skin => [
    skin, petOutfitKnown(skin),
    ['cap','panda','peng'].flatMap(k =>
      [...new Set(Object.values(petPoses))].map(pose => petArtKey(k,pose,skin)))
  ])
`, context);
const cache = read('sw.js');
for (const [skin, selectable, keys] of checklist) {
  if (!selectable) {
    console.error('Incomplete wardrobe:', skin || 'base');
    process.exitCode = 1;
  }
  for (const key of keys) {
    const path = './assets/art/' + key + '.webp';
    let validWebp = false;
    try {
      const file = readFileSync(new URL('../' + path, import.meta.url));
      validWebp = file.length > 12 && file.toString('ascii', 0, 4) === 'RIFF' &&
        file.toString('ascii', 8, 12) === 'WEBP';
    } catch {}
    if (!validWebp || !cache.includes(JSON.stringify(path))) {
      console.error('Missing/bad or not cached:', path);
      process.exitCode = 1;
    }
  }
}
if (!process.exitCode) console.log('Wardrobe complete, including offline assets.');
