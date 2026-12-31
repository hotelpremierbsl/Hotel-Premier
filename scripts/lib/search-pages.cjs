const {fs,path}=require('./project.cjs');
const escapeText = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const active = row => row.visible !== false && !row.hidden && !row.notAvailable;
const dishes = menu => menu.categories.filter(active).flatMap(category => {
  const items = menu.items.filter(i => active(i) && !i.groupedUnder && i.categoryId===category.id);
  const entries = items.flatMap(item=>{
    const options=(item.variants||[]).filter(active);
    return options.length ? options.map(v=>[item.name+' · '+v.name,v.price===undefined?item.price:v.price]) :
      item.variants?.length ? [] : [[item.name,item.price]];
  });
  return entries.length ? ['<h2>'+escapeText(category.name)+'</h2><ul>'+entries.map(([name,price])=>
    '<li>'+escapeText(name)+(Number.isFinite(price)&&price>0?' — ₹'+price:' — Price on request')+'</li>').join('')+'</ul>'] : [];
}).join('\n');

function generate(out,docs,target){
  const base=target.url;
  if(!base.endsWith('/')) throw Error('Expected a site root');
  const info=docs.settings.hotelInfo;
  const rooms=docs.rooms.items.filter(active);
  const hotel=info.name, pride=info.restaurantName;
  const count=rooms.reduce((n,r)=>n+(parseInt(r.inventoryCount,10)||0),0);
  const hours='7:30 AM to 10:30 PM';
  const pages=[
    ['','home','Hotel',hotel+' Bhusawal | AC Rooms & Pride Pure Veg Restaurant',
      count+' AC rooms on Jamner Road, Bhusawal, and pure vegetarian dining at Pride. Explore room rates, browse the menu or enquire directly with Hotel Premier.'],
    ['rooms','stay','Rooms','AC Rooms in Bhusawal | '+hotel,
      'Compare '+rooms.map(r=>r.name).join(', ')+' rooms, view photographs and ask reception about availability near Bhusawal Junction.'],
    ['tariff','tariffs','Tariff','Room Rates & Breakfast Plans | '+hotel+' Bhusawal',
      'Compare single and double occupancy rates, extra beds and fixed-menu breakfast. Direct stays include 24-hour checkout from check-in.'],
    ['restaurant','dine','Restaurant',pride+' in Bhusawal | '+hotel,
      'Visit Pride on Jamner Road for pure vegetarian breakfast, lunch and dinner from '+hours+'. Jain preparation is available on request.'],
    ['menu','dine','Menu','Pride Pure Veg Menu & Prices | '+hotel+' Bhusawal',
      'Browse vegetarian breakfast, soups, Khandeshi dishes, paneer, tandoor, biryani, Indo-Chinese favourites and desserts at Pride in Bhusawal.'],
    ['celebrations','events','Celebrations','Birthday Parties & Restaurant Events | Pride Bhusawal',
      'Plan a birthday or special occasion for up to 40 guests inside Pride Pure Veg AC Restaurant. Enquire about dates, seating and menus.'],
    ['group-stays','events','Group stays','Group Accommodation in Bhusawal | '+hotel,
      'Choose a room mix for a wedding party, family or business group. Estimate a stay for up to 12 rooms and 36 guests, subject to hotel confirmation.'],
    ['explore-bhusawal','explore','Explore','Places to Visit Near Bhusawal | '+hotel,
      'Explore local attractions and plan your journey from Hotel Premier on Jamner Road, Bhusawal.'],
    ['guest-reviews','reviews','Reviews','Guest Reviews & Feedback | '+hotel+' Bhusawal',
      'Read guest experiences on Google, MakeMyTrip and Goibibo or send private feedback about your stay or meal at Pride.'],
    ['contact','contact','Contact','Contact & Directions | '+hotel+' and Pride, Bhusawal',
      'Find Hotel Premier and Pride Pure Veg AC Restaurant near Nahata College on Jamner Road. Get directions, call reception or enquire on WhatsApp.']
  ];
  const small=path.join(out,'assets/img/menu-small');
  if(fs.existsSync(small)){
    const photos=fs.readdirSync(small).filter(f=>/^published-[a-f0-9]+\.webp$/.test(f));
    fs.appendFileSync(path.join(out,'assets/js/legacy/menu-image-sizes.js'),'\nwindow.HP_MENU_THUMBS=new Set('+JSON.stringify(photos)+');\n');
  }
  const html=fs.readFileSync(path.join(out,'index.html'),'utf8');
  const schema=/<script type="application\/ld\+json">([\s\S]*?)<\/script>/;
  const original=JSON.parse(html.match(schema)[1]);
  delete original['@context'];
  const photo=new URL('assets/img/brand/hotel-premier-universal-v1.jpg',base).href;
  const address=original.address;
  const hotelId=base+'#hotel-premier', prideId=base+'restaurant#pride';
  const restaurant={'@type':'Restaurant','@id':prideId,name:pride,url:base+'restaurant',menu:base+'menu',address,
    image:photo,telephone:original.telephone,openingHours:'Mo-Su 07:30-22:30',
    servesCuisine:['Vegetarian','Indian','Khandeshi','Indo-Chinese'],containedInPlace:{'@id':hotelId}};
  const property={...original,'@id':hotelId,name:hotel,url:base,email:info.email,image:rooms.map(r=>r.images?.[0]||r.image)
    .filter(src=>/^assets\//.test(src)).map(src=>new URL(src,base).href),
    numberOfRooms:count,containsPlace:{'@id':prideId},description:pages[0][4]};
  const instagram=docs.settings.socialLinks?.instagram;
  if(/^https:\/\/(www\.)?instagram\.com\/[a-z0-9._]+\/?$/i.test(instagram)) property.sameAs=[instagram];
  const nav=pages.map(([slug,,label])=>'<a href="/'+slug+'">'+label+'</a>').join(' · ');
  for(const [slug,section,label,title,description] of pages){
    const url=base+slug;
    const graph={'@context':'https://schema.org','@graph':[property,restaurant,
      {'@type':'WebPage','@id':url+'#page',url,name:title,description,about:{'@id':['restaurant','menu','celebrations'].includes(slug)?prideId:hotelId}}]};
    let content='';
    if(slug==='menu') content=dishes(docs.menu);
    if(slug==='rooms'||slug==='tariff') content=rooms.map(room=>{
      const rates=room.tariff;
      return '<h2>'+escapeText(room.name)+'</h2><p>'+escapeText(room.description)+'</p>'+
        (slug==='tariff'?['single','double'].map(key=>'<p>'+key+': ₹'+Number(rates[key].roomOnly)+' room only / ₹'+Number(rates[key].withBreakfast)+' with breakfast</p>').join(''):'');
    }).join('');
    const fallback='<noscript><style>#content-startup-status{display:none}body>*:not(noscript){display:none!important}body{overflow:auto!important}</style><main><nav>'+nav+'</nav><h1>'+escapeText(title)+'</h1><p>'+escapeText(description)+'</p>'+content+'<p>'+escapeText(info.fullAddress)+' · '+escapeText(info.phones[0])+'</p></main></noscript>';
    let page=html.replace('<html lang="en">','<html lang="en" data-entry="'+section+'" data-page="'+slug+'">')
      .replace(/<title>.*?<\/title>/,()=>'<title>'+escapeText(title)+'</title>')
      .replace(/<link rel="canonical" href="[^"]+">/,'<link rel="canonical" href="'+url+'">')
      .replace(/(<meta (?:property|name)="(description|og:title|og:description|og:url)" content=")[^"]*"/g,
        (_,prefix,key)=>prefix+escapeText(key==='og:title'?title:key==='og:url'?url:description)+'"')
      .replace(schema,()=>'<script type="application/ld+json">'+JSON.stringify(graph).replaceAll('<','\\u003c')+'</script>')
      .replace(/<noscript><style>#content-startup-status[\s\S]*?<\/noscript>/,()=>fallback)
      .replace(/href="#(home|stay|dine|celebrate|explore)" onclick=/g,(_,key)=>'href="/'+({home:'',stay:'rooms',dine:'restaurant',celebrate:'celebrations',explore:'explore-bhusawal'})[key]+'" onclick=');
    // Provide the published dish list before the interactive grid replaces it.
    if(slug==='menu') page=page.replace(/(<div id="menu-items-grid">)[\s\S]*?(<\/div>\s*<\/main>)/,(_,start,end)=>start+'<div class="initial-menu">'+content+'</div>'+end);
    page=page.replace('href="/celebrations" onclick=', 'href="/group-stays" onclick=');
    // Preserve the same PWA handlers and classes while making tabs discoverable links.
    page=page.replace(/<button (class="hotel-nav-tab[^"]*" id="tab-nav-([a-z-]+)" onclick=")([^"]+)">([\s\S]*?)<\/button>/g,
      (source,attrs,key,handler,body)=>{
        const route=pages.find(([slug,section])=>section===(key==='celebrate'?'events':key) && slug!=='restaurant');
        return route ? '<a href="/'+route[0]+'" data-search-title="'+escapeText(route[3])+'" style="text-decoration:none" '+attrs+'if(window.app){event.preventDefault();'+handler+'}">'+body+'</a>' : source;
      });
    fs.writeFileSync(path.join(out,(slug||'index')+'.html'),page);
  }
  fs.writeFileSync(path.join(out,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.map(([slug])=>'  <url><loc>'+escapeText(base+slug)+'</loc></url>').join('\n')+'\n</urlset>\n');
}
module.exports={generate};
