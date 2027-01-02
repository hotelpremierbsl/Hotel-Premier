const {fs,path,readJSON}=require('../scripts/lib/project.cjs');
const assert=require('node:assert/strict');
const {generate}=require('../scripts/lib/search-pages.cjs');
const out=path.resolve('.cache/search-tests');
fs.mkdirSync(out,{recursive:true});
fs.copyFileSync('index.html',path.join(out,'index.html'));
const docs={menu:readJSON('content/menu.json'),rooms:readJSON('content/rooms.json'),settings:readJSON('content/settings.json')};
const url='https://www.hotelpremier.in/';
generate(out,docs,{url});
const sitemap=fs.readFileSync(path.join(out,'sitemap.xml'),'utf8');
const titles=new Set();
for(const slug of ['index',...readJSON('vercel.json').rewrites.map(rule=>rule.source.slice(1))]){
  const canonical=url+(slug==='index'?'':slug);
  const html=fs.readFileSync(path.join(out,slug+'.html'),'utf8');
  assert(html.includes('rel="canonical" href="'+canonical+'"'));
  assert(sitemap.includes('<loc>'+canonical+'</loc>'));
  assert(!/tanarika|NaN/.test(html));
  assert(html.includes('href="/group-stays"'));
  const [hotel,pride,web]=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  assert.equal(hotel.numberOfRooms,14);
  assert.equal(pride.menu,url+'menu');
  assert.equal(pride.openingHours,'Mo-Su 07:30-22:30');
  if(slug==='menu')assert.match(html,/class="initial-menu"[\s\S]*? — ₹[0-9]+/);
  assert(html.includes('class="guest-guide"'));
  assert(html.includes('href="/tariff"') && html.includes('href="/menu"'));
  assert(pride.image[0].endsWith('restaurant-dining-hall-1.jpg'));
  for(const src of [...hotel.image,...pride.image,web.primaryImageOfPage.url]) {
    assert(fs.existsSync(path.join('assets',new URL(src).pathname.slice('/assets/'.length))),src);
  }
  assert(html.includes('property="og:image" content="https://hotelpremier.in/assets/img/brand/hotel-premier-universal-v1.jpg"'));
  assert(html.indexOf('id="menu-container"') < html.indexOf('class="signature-creations-wrapper"'));
  titles.add(html.match(/<title>(.+?)<\/title>/)[1]);
}
assert.equal(titles.size,10);
assert(!sitemap.includes('#'));
console.log('PASS: ten self-canonical pages, menu, hotel and Pride data');
