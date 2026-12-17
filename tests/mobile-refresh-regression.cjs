const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
require('../assets/js/content-schema.js');
const docs = Object.fromEntries(HotelContentSchema.files.map(key => [key, JSON.parse(fs.readFileSync('content/'+key+'.json'))]));
async function load(path, mode) {
  let requests = 0, matches = 0;
  const window = {HotelContentSchema, performance:{getEntriesByType:()=>[{type:'reload'}]}, caches:{
    async match(url, options) {
      matches++;
      assert.equal(options.cacheName, 'premier-shell-sample');
      assert.equal(url, 'https://example.org/site/assets/public-content-fallback.json');
      if(mode==='blocked')return new Promise(()=>{});
      return Response.json(mode==='bad'?{}:docs);
    }
  }};
  const context = {window, document:{addEventListener(){}}, location:{href:'https://example.org/site/'+path},
    URL, AbortSignal, setTimeout, clearTimeout, console,
    fetch:async url=>{requests++;return Response.json(docs[url.split('/').pop().split('.')[0]]);}};
  vm.runInNewContext(fs.readFileSync('assets/js/content-runtime.js','utf8').replaceAll('__BUILD_VERSION__','sample'),context);
  const result = await window.HotelContentReady;
  assert.equal(result.menu.items.length,docs.menu.items.length);
  assert.equal(matches,path.includes('staff')?0:1);
  assert.equal(requests,mode==='warm'?0:HotelContentSchema.files.length);
}
(async()=>{
  await load('#home','warm');
  await load('#dine','bad');
  await load('#stay','blocked');
  await load('?staff=1#admin','staff');
  console.log('PASS: version-specific guest reload, invalid or blocked cache recovery and staff network reads');
})().catch(error=>{console.error(error);process.exitCode=1;});
