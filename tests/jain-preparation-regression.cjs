const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const context = {window:{},document:{readyState:'loading',addEventListener(){}}};
vm.runInNewContext(fs.readFileSync('assets/js/app.js','utf8')+';window.App=HotelPremierApp;',context);
const app = context.window.App.prototype;
const menu = require('../content/menu.json');
for(const item of menu.items.filter(row=>row.visible!==false)){
  const drink = ['hot-hearty','chilled-beverages','milkshake-mastani','mocktails'].includes(item.categoryId);
  assert.equal(app.offersJainPreparation(item),!drink,item.name);
}
assert.equal(app.offersJainPreparation({categoryId:'premier-soups'}),true);
console.log('PASS: Jain preparation for food including soup, excluding beverages');
