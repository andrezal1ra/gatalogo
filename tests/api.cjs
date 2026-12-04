const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (mod, filename) => mod._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText, filename);
process.env.EXPO_PUBLIC_API_URL='http://backend.test:3000/';
const { favoritesApi }=require('../src/favorites-api.ts');
const { fetchBreeds, breedImage }=require('../src/api.ts');

test('frontend sends create/read/update/delete to its backend without CatAPI credentials', async () => {
  const original = global.fetch;
  const seen=[];
  global.fetch=async (url,options) => {
    seen.push({url,options});
    return { ok:true,status:options.method==='DELETE'?204:200,json:async()=>({id:'saved'}) };
  };
  try {
    await favoritesApi.list();
    await favoritesApi.create('abys',{nickname:'Meu gato',notes:'Nota'});
    await favoritesApi.update('saved',{nickname:'Editado',notes:''});
    assert.equal(await favoritesApi.remove('saved'),undefined);
    await fetchBreeds();
    assert.deepEqual(seen.map(x=>x.options.method || 'GET'),['GET','POST','PUT','DELETE','GET']);
    assert.deepEqual(seen.map(x=>x.url),[
      'http://backend.test:3000/api/favorites','http://backend.test:3000/api/favorites',
      'http://backend.test:3000/api/favorites/saved','http://backend.test:3000/api/favorites/saved',
      'http://backend.test:3000/api/breeds',
    ]);
    assert.deepEqual(JSON.parse(seen[1].options.body),{breedId:'abys',nickname:'Meu gato',notes:'Nota'});
    assert.equal(seen[1].options.headers['Content-Type'],'application/json');
    assert.ok(seen.every(x=>!('x-api-key' in x.options.headers)));
  } finally { global.fetch=original; }
});
test('backend errors and connectivity errors are presented to the user',async()=>{
  const original=global.fetch;
  try {
    global.fetch=async()=>({ok:false,status:409,json:async()=>({message:'Esta raça já está nos favoritos.'})});
    await assert.rejects(favoritesApi.list,/já está/);
    global.fetch=async()=>{throw TypeError('Network request failed');};
    await assert.rejects(favoritesApi.list,/Sem conexão com o backend/);
    global.fetch=async()=>{const e=Error('aborted');e.name='AbortError';throw e;};
    await assert.rejects(favoritesApi.list,/atualize a lista/);
  } finally {global.fetch=original;}
});
test('photos keep the original URL and encoded image fallback',()=>{
  assert.equal(breedImage({image:{url:'https://example.com/photo.png'}}),'https://example.com/photo.png');
  assert.equal(breedImage({reference_image_id:'a b'}),'https://cdn2.thecatapi.com/images/a%20b.jpg');
  assert.equal(breedImage({}),undefined);
});
