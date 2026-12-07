const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const actions={hidden:false},photo={dataset:{menuPhoto:'vs-1'},removeAttribute(){}};
const c={window:{AssetPipeline:{versionedPhotoSource:p=>p+'?v=test'}},document:{readyState:'loading',addEventListener(){},querySelector:()=>actions,querySelectorAll:()=>[photo]},console};
vm.createContext(c);vm.runInContext(fs.readFileSync('assets/js/app.js','utf8')+';window.App=HotelPremierApp;',c);
const app=Object.create(c.window.App.prototype);
for(const id of ['hh-beverages-group','ff-ice-cream-group','mm-sundae-group','cb-packaged-fruit-juice-group','ms-7','ms-cold-coffee','cb-1','cb-2','cb-jaljeera','cb-freshlime','cb-milkshakes-group','cb-mastani-group','cb-mocktails-group']){app.syncDishDelivery({id},null);assert.equal(actions.hidden,true,id);}
for(const id of ['fa-7','fa-8']){app.syncDishDelivery({id},{name:'Cheese Masala'});assert.equal(actions.hidden,true);app.syncDishDelivery({id},{name:'Roasted'});assert.equal(actions.hidden,false,'Switching back restores both partners');}
app.syncDishDelivery({id:'future-hot-drink',categoryId:'hot-hearty'},null);assert.equal(actions.hidden,true);
app.syncDishDelivery({id:'paneer-main'},null);assert.equal(actions.hidden,false);
app.menuData=[{id:'vs-1',image:'old.webp',groupedUnder:'royal'},{id:'royal',variants:[{id:'vs-1',image:'new.webp'}]}];app.syncSignaturePhotos();assert.equal(photo.src,'new.webp?v=test','Signature uses the currently editable menu option');app.menuData[1].variants[0].image='';app.syncSignaturePhotos();assert.equal(photo.src,'assets/img/brand-placeholder.svg?v=test','Removed image does not reappear');
console.log('PASS delivery exclusions, papad selection transitions and canonical Signature photo');
