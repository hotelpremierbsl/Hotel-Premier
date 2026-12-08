const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('assets/js/startup-loader.js','utf8');
function fixture({language='en',reduced=false,blockedStorage=false}={}){
  const timers=new Map(),events={},fields={};let id=0,reloads=0;
  class Element{
    constructor(tag='DIV'){this.tagName=tag;this.attrs={};this.dataset={};this.events={};this.hidden=false;this.textContent='';}
    setAttribute(k,v){this.attrs[k]=v;}removeAttribute(k){delete this.attrs[k];}hasAttribute(k){return k in this.attrs;}
    querySelector(key){return fields[key];}addEventListener(k,fn){this.events[k]=fn;}remove(){this.removed=true;}
  }
  for(const key of ['message','retry','welcome','stays','dining'])fields['[data-startup-'+key+']']=new Element();
  const host=new Element(),page=new Element(),alreadyInert=new Element(),script=new Element('SCRIPT');alreadyInert.setAttribute('inert','');
  const c={console,Array,document:{getElementById:()=>host,body:{children:[host,page,alreadyInert,script]},documentElement:{dataset:{}}},localStorage:{getItem(){if(blockedStorage)throw Error('Blocked');return language;}},setTimeout(fn,ms){timers.set(++id,{fn,ms});return id;},clearTimeout(n){timers.delete(n);},window:{matchMedia:()=>({matches:reduced}),location:{reload(){reloads++;}},addEventListener(k,fn){events[k]=fn;}}};
  vm.runInNewContext(source,c);return {c,host,page,alreadyInert,script,fields,timers,events,get reloads(){return reloads;}};
}
let f=fixture();assert(f.page.hasAttribute('inert'));assert(!f.script.hasAttribute('inert'));assert.equal(f.timers.size,1);
f.c.window.HotelStartup.complete();assert(!f.page.hasAttribute('inert'));assert(f.alreadyInert.hasAttribute('inert'),'Keep pre-existing inert state');assert.equal(f.host.dataset.state,'ready','Ready immediately, with no enforced display delay');assert.equal(f.host.attrs['aria-hidden'],'true');assert.equal([...f.timers.values()][0].ms,350);[...f.timers.values()][0].fn();assert(f.host.removed);assert.equal(f.timers.size,0);
f=fixture();[...f.timers.values()][0].fn();assert.equal(f.host.dataset.state,'error');assert.equal(f.fields['[data-startup-retry]'].hidden,false);assert.match(f.fields['[data-startup-message]'].textContent,/longer than expected/);f.fields['[data-startup-retry]'].events.click();assert.equal(f.reloads,1);f.c.window.HotelStartup.complete();assert(!f.page.hasAttribute('inert'),'Slow startup can still recover without a reload');
f=fixture({reduced:true});f.c.window.HotelStartup.complete();assert(f.host.removed);assert.equal(f.timers.size,0);
for(const language of ['hi','mr']){f=fixture({language});assert.equal(f.host.lang,language);assert(!/Preparing/.test(f.fields['[data-startup-message]'].textContent));f.c.window.HotelStartup.fail();assert.equal(f.host.dataset.state,'error');}
f=fixture({blockedStorage:true});assert.equal(f.host.lang,'en');f.events.pagehide();assert.equal(f.timers.size,0);f.events.pageshow();assert.equal(f.timers.size,1);f.c.document.documentElement.dataset.appState='ready';f.events.pageshow();assert.equal(f.host.dataset.state,'ready');
// The whole startup chain, including app construction and hydration, must recover.
const app=fs.readFileSync('assets/js/app.js','utf8');const boot=app.slice(app.indexOf('async function initializeHotelPremierApp()'),app.indexOf("if (document.readyState === 'loading')",app.indexOf('// Global bootstrap')));
async function run(stage){let failures=0,completed=0;const root={};const c={document:{getElementById:()=>null,documentElement:{setAttribute(k,v){root[k]=v;}}},window:{HotelContentReady:Promise.resolve(),HotelPublicContent:{afterStartup:async()=>{if(stage==='hydrate')throw Error('Fixture');}},HotelStartup:{complete(){completed++;assert.equal(root['data-app-state'],'ready');},fail(){failures++;}}},HotelPremierApp:class{constructor(){if(stage==='constructor')throw Error('Fixture');this.ready=stage==='app'?Promise.reject(Error('Fixture')):Promise.resolve();}}};if(stage==='content')c.window.HotelContentReady=Promise.reject(Error('Fixture'));vm.runInNewContext(boot,c);await c.initializeHotelPremierApp();assert.equal(failures,stage==='success'?0:1);assert.equal(completed,stage==='success'?1:0);}
(async()=>{for(const stage of ['success','content','constructor','app','hydrate'])await run(stage);console.log('PASS: immediate completion, keyboard release, recovery, retry, reduced motion, Hindi/Marathi, cached-page return and all startup failure stages');})().catch(e=>{console.error(e);process.exitCode=1;});
