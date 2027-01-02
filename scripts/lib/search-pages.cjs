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

const guides = {
  stay: [
    ['How far is the hotel from Bhusawal Junction?', 'We’re about 3 km from the station, on Jamner Road near Nahata College.',
     'भुसावल जंक्शन से होटल कितनी दूर है?', 'होटल स्टेशन से लगभग 3 किमी दूर, जामनेर रोड पर नाहाटा कॉलेज के पास है।',
     'भुसावळ जंक्शनपासून हॉटेल किती दूर आहे?', 'हॉटेल स्टेशनपासून सुमारे ३ किमी अंतरावर जामनेर रोडवर नाहाटा महाविद्यालयाजवळ आहे.', 'contact'],
    ['How does 24-hour checkout work?', 'For direct stays, checkout is 24 hours after check-in. If you booked through a travel site, follow the times on your confirmation.',
     '24 घंटे का चेकआउट कैसे काम करता है?', 'सीधे होटल से बुकिंग पर चेक-इन के 24 घंटे बाद चेकआउट होता है। अन्य वेबसाइट से बुकिंग पर पुष्टि में दिया गया समय लागू होगा।',
     '२४ तासांची चेकआउट सुविधा कोणासाठी आहे?', 'थेट हॉटेलकडे बुकिंग केल्यास चेक-इनपासून २४ तासांनी चेकआउट असते. इतर संकेतस्थळावरून बुकिंग केले असल्यास पुष्टीपत्रातील वेळ लागू होते.', 'tariff'],
    ['Can we enquire for a group?', 'We can accommodate groups of up to 36 guests in up to 12 rooms. Reception will confirm the room mix and availability for your dates.',
     'क्या समूह के लिए कमरे मिल सकते हैं?', 'समूह के लिए अधिकतम 12 कमरों में 36 अतिथि ठहर सकते हैं। तारीख के अनुसार कमरों की उपलब्धता की पुष्टि रिसेप्शन करेगा।',
     'समूहासाठी खोल्या मिळतील का?', 'समूहासाठी जास्तीत जास्त १२ खोल्यांत ३६ पाहुणे राहू शकतात. तुमच्या तारखांना कोणत्या खोल्या उपलब्ध आहेत हे स्वागत कक्षातून कळवले जाईल.', 'group-stays']
  ],
  dine: [
    ['When is Pride open?', 'We serve breakfast, lunch and dinner from 7:30 am to 10:30 pm daily. Dine in, collect a takeaway or check Swiggy and Zomato for delivery in your area.',
     'प्राइड कितने बजे खुलता है?', 'रोज़ सुबह 7:30 से रात 10:30 तक नाश्ता और भोजन मिलता है। यहाँ खाएँ, पैक करवाएँ या डिलीवरी के लिए Swiggy और Zomato देखें।',
     'प्राइड कधी सुरू असते?', 'दररोज सकाळी ७:३० ते रात्री १०:३० पर्यंत नाश्ता व जेवण मिळते. येथे जेवा, पार्सल घ्या किंवा घरपोच सेवेसाठी Swiggy आणि Zomato तपासा.', 'menu'],
    ['Can I request Jain food?', 'Yes. Tell us your preferences before ordering so the kitchen can prepare your dish accordingly.',
     'क्या जैन भोजन मिल सकता है?', 'हाँ। ऑर्डर देने से पहले अपनी पसंद और परहेज़ बता दें ताकि हम उसी अनुसार भोजन बना सकें।',
     'जैन जेवण मिळेल का?', 'होय. ऑर्डर देण्यापूर्वी तुमची आवड आणि पथ्ये सांगा. त्यानुसार आम्ही पदार्थ तयार करू.'],
    ['Is there parking for diners?', 'Car and bus parking is complimentary for restaurant guests and hotel residents.',
     'क्या रेस्तराँ में आने वालों के लिए पार्किंग है?', 'रेस्तराँ और होटल के अतिथियों के लिए कार और बस की पार्किंग निःशुल्क है।',
     'जेवायला येणाऱ्यांसाठी पार्किंग आहे का?', 'रेस्टॉरंट व हॉटेलच्या पाहुण्यांसाठी कार आणि बस पार्किंग मोफत आहे.', 'contact'],
    ['Can we celebrate a birthday at Pride?', 'Our air-conditioned vegetarian restaurant seats up to 40 guests. Ask our team to confirm the date, seating and menu.',
     'क्या प्राइड में जन्मदिन मना सकते हैं?', 'हमारे वातानुकूलित शाकाहारी रेस्तराँ में 40 अतिथियों तक के बैठने की जगह है। तारीख, व्यवस्था और मेन्यू की पुष्टि हमारी टीम से करें।',
     'प्राइडमध्ये वाढदिवस साजरा करता येईल का?', 'आमच्या वातानुकूलित शाकाहारी रेस्टॉरंटमध्ये ४० पाहुण्यांपर्यंत आसनव्यवस्था आहे. तारीख, बैठक व्यवस्था आणि मेनू आमच्या टीमशी बोलून ठरवा.', 'celebrations']
  ]
};
const labels = {
  stay:['Stay FAQs','ठहरने से जुड़े सवाल','मुक्कामाबद्दल प्रश्न'],
  dine:['Dining FAQs','भोजन से जुड़े सवाल','भोजनाबद्दल प्रश्न'],
  contact:['Get directions','रास्ता देखें','मार्ग पहा'],
  tariff:['Compare rates','दर देखें','दर पहा'],
  'group-stays':['Plan a group stay','समूह के लिए पूछताछ','समूहासाठी चौकशी'],
  celebrations:['Enquire about an event','समारोह की पूछताछ','कार्यक्रमासाठी चौकशी'],
  menu:['View menu','मेन्यू देखें','मेनू पहा']
};
function guide(section) {
  const local = values => ['en','hi','mr'].map((lang,i)=>'<span lang="'+lang+'">'+escapeText(values[i])+'</span>').join('');
  return '<details class="guest-guide" translate="no"><summary>'+local(labels[section])+'</summary>'+
    guides[section].map(([q,a,h,b,m,c,link])=>'<details><summary>'+local([q,h,m])+'</summary><p>'+local([a,b,c])+
      (link?' <a href="/'+link+'">'+local(labels[link])+' →</a>':'')+'</p></details>').join('')+'</details>';
}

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
      'Compare King, Queen and Twin AC rooms on Jamner Road, about 3 km from Bhusawal Junction. View photos and enquire about family or group stays.'],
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
  const html=fs.readFileSync(path.join(out,'index.html'),'utf8').replace('<h1 class="brand-hotel-name">HOTEL PREMIER</h1>','<div class="brand-hotel-name">HOTEL PREMIER</div>');
  const schema=/<script type="application\/ld\+json">([\s\S]*?)<\/script>/;
  const original=JSON.parse(html.match(schema)[1]);
  delete original['@context'];
  const hotelImage=file=>new URL('assets/img/hotel-images/'+file+'.jpg',base).href;
  const hall=hotelImage('restaurant-dining-hall-1');
  const exterior=hotelImage('exterior-entrance-night');
  const featured=docs.menu.items.find(item=>active(item)&&item.name==='Veg Pride Special');
  const dish=featured && /^assets\/img\//.test(featured.image) && fs.existsSync(path.join(out,featured.image)) ? new URL(featured.image,base).href : hall;
  const address=original.address;
  const hotelId=base+'#hotel-premier', prideId=base+'restaurant#pride';
  const restaurant={'@type':'Restaurant','@id':prideId,name:pride,url:base+'restaurant',menu:base+'menu',address,
    image:[...new Set([hall,hotelImage('restaurant-dining-hall-2'),dish])],
    description:'Pure vegetarian breakfast, lunch and dinner on Jamner Road in Bhusawal. Jain food on request, takeaway and seating for up to 40 guests.',
    telephone:original.telephone,openingHours:'Mo-Su 07:30-22:30',
    servesCuisine:['Vegetarian','Indian','Khandeshi','Indo-Chinese'],containedInPlace:{'@id':hotelId}};
  const property={...original,'@id':hotelId,name:hotel,url:base,email:info.email,image:rooms.map(r=>r.images?.[0]||r.image)
    .filter(src=>/^assets\//.test(src)).map(src=>new URL(src,base).href),
    numberOfRooms:count,containsPlace:{'@id':prideId},description:pages[0][4]};
  property.image.unshift(exterior);
  const instagram=docs.settings.socialLinks?.instagram;
  if(/^https:\/\/(www\.)?instagram\.com\/[a-z0-9._]+\/?$/i.test(instagram)) property.sameAs=[instagram];
  const nav=pages.map(([slug,,label])=>'<a href="/'+slug+'">'+label+'</a>').join(' · ');
  for(const [slug,section,label,title,description] of pages){
    const url=base+slug;
    const dining=['restaurant','menu','celebrations'].includes(slug);
    const mainImage=slug==='menu'?dish:dining?hall:['rooms','tariff','group-stays'].includes(slug)?property.image[1]||exterior:exterior;
    const graph={'@context':'https://schema.org','@graph':[property,restaurant,
      {'@type':'WebPage','@id':url+'#page',url,name:title,description,primaryImageOfPage:{'@type':'ImageObject',url:mainImage},about:{'@id':dining?prideId:hotelId}}]};
    let content='';
    if(slug==='menu') content=dishes(docs.menu);
    if(slug==='rooms'||slug==='tariff') content=rooms.map(room=>{
      const rates=room.tariff;
      return '<h2>'+escapeText(room.name)+'</h2><p>'+escapeText(room.description)+'</p>'+
        (slug==='tariff'?['single','double'].map(key=>'<p>'+key+': ₹'+Number(rates[key].roomOnly)+' room only / ₹'+Number(rates[key].withBreakfast)+' with breakfast</p>').join(''):'');
    }).join('');
    if(slug==='tariff') content+='<p>Breakfast is served from a fixed menu. Ask reception about extra beds and the terms for your stay.</p>';
    if(slug==='restaurant') content='<p>Join us near Nahata College for Khandeshi favourites, tandoor dishes and Indo-Chinese starters. We offer takeaway and delivery through Swiggy and Zomato.</p>';
    if(slug==='rooms'||slug==='restaurant') content+=guide(section);
    const fallback='<noscript><style>#content-startup-status{display:none}body>*:not(noscript){display:none!important}body{overflow:auto!important}</style><main><nav>'+nav+'</nav><h1>'+escapeText(title)+'</h1><p>'+escapeText(description)+'</p>'+content+'<p>'+escapeText(info.fullAddress)+' · '+escapeText(info.phones[0])+'</p></main></noscript>';
    let page=html.replace(/(<section [^>]*id="section-(stay|dine)"[^>]*>[\s\S]*?)(<\/section>)/g,
      (_,body,key,end)=>body+guide(key)+end)
      .replace('<html lang="en">','<html lang="en" data-entry="'+section+'" data-page="'+slug+'">')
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
