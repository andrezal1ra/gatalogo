const { test } = require('node:test');
const assert = require('node:assert/strict');
const ts = require('typescript');
const fs = require('node:fs');
const Module = require('node:module');
function loadTs(path) {
  const m = new Module(path, module);
  m.paths = module.paths;
  m._compile(ts.transpileModule(fs.readFileSync(path, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, path);
  return m.exports;
}
const { createFavoritesStore, FAVORITES_KEY } = loadTs(require('node:path').resolve('src/favorites.ts'));
const breed = { id: 'abys', name: 'Abyssinian', origin: 'Egypt', temperament: 'Active', description: 'Cat', life_span: '14 - 15', image: { url: 'https://example.com/cat.jpg' } };
function memory() {
  const values = new Map();
  return { values, async getItem(k) { return values.get(k) ?? null; }, async setItem(k,v) { values.set(k,v); } };
}
test('favorites survive a new store instance; removal persists', async () => {
  const storage = memory();
  const store = createFavoritesStore(storage);
  assert.deepEqual(await store.load(), []);
  await store.save([breed]);
  assert.equal((await createFavoritesStore(storage).load())[0].image.url, breed.image.url);
  await store.save([]);
  assert.deepEqual(await createFavoritesStore(storage).load(), []);
});
test('only breed fields persist, duplicate ids are collapsed', async () => {
  const storage = memory();
  const store = createFavoritesStore(storage);
  await store.save([{ ...breed, apiKey: 'never-store-this' }, breed]);
  assert.ok(!storage.values.get(FAVORITES_KEY).includes('never-store-this'));
  assert.equal((await store.load()).length, 1);
});
test('corrupt data is reported and never overwritten on load', async () => {
  for (const raw of ['{broken', '{}', '[{"id":"x","name":"X"}]']) {
    const storage = memory();
    storage.values.set(FAVORITES_KEY, raw);
    await assert.rejects(() => createFavoritesStore(storage).load());
    assert.equal(storage.values.get(FAVORITES_KEY), raw);
  }
});
test('read and write failures propagate', async () => {
  const store = createFavoritesStore({ async getItem() { throw Error('read'); }, async setItem() { throw Error('write'); } });
  await assert.rejects(() => store.load(), /read/);
  await assert.rejects(() => store.save([breed]), /write/);
});

const { fetchBreeds, breedImage } = loadTs(require('node:path').resolve('src/api.ts'));
test('API keeps authentication, sorting, images and error handling', async () => {
  const oldKey = process.env.EXPO_PUBLIC_CAT_API_KEY;
  const oldFetch = global.fetch;
  try {
    delete process.env.EXPO_PUBLIC_CAT_API_KEY;
    await assert.rejects(fetchBreeds, /Configure/);
    process.env.EXPO_PUBLIC_CAT_API_KEY = 'test-placeholder';
    global.fetch = async (url, options) => {
      assert.equal(url, 'https://api.thecatapi.com/v1/breeds');
      assert.equal(options.headers['x-api-key'], 'test-placeholder');
      return { ok: true, status: 200, json: async () => [{ ...breed, name: 'Z' }, { ...breed, id: 'a', name: 'A' }] };
    };
    assert.deepEqual((await fetchBreeds()).map(b => b.name), ['A', 'Z']);
    assert.equal(breedImage(breed), breed.image.url);
    assert.equal(breedImage({ ...breed, image: undefined, reference_image_id: 'a b' }), 'https://cdn2.thecatapi.com/images/a%20b.jpg');
    for (const [status, message] of [[401, /recusada/], [403, /recusada/], [429, /Limite/], [500, /500/]]) {
      global.fetch = async () => ({ ok: false, status });
      await assert.rejects(fetchBreeds, message);
    }
  } finally {
    global.fetch = oldFetch;
    if (oldKey === undefined) delete process.env.EXPO_PUBLIC_CAT_API_KEY;
    else process.env.EXPO_PUBLIC_CAT_API_KEY = oldKey;
  }
});
