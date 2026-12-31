// Local publish preparation only. Keep originals for details, sharing and zoom.
const sharp = require('sharp');
const {fs,path,root,readJSON}=require('./lib/project.cjs');
async function run(){
  const items=readJSON('content/menu.json').items;
  const sources=new Set(items.filter(i=>i.visible!==false).flatMap(i=>[i,...(i.variants||[])])
    .filter(i=>!i.hidden).map(i=>i.image).filter(src=>/^assets\/img\/menu-uploads\/published-[a-f0-9]+\.webp$/.test(src)));
  const directory=path.join(root,'assets/img/menu-small');
  fs.mkdirSync(directory,{recursive:true});
  for(const src of sources){
    const file=path.join(root,src);
    const dest=path.join(directory,path.basename(file));
    if(fs.statSync(file).size<=30000 || fs.existsSync(dest))continue;
    await sharp(file).rotate().resize({width:280,withoutEnlargement:true}).webp({quality:84}).toFile(dest);
  }
}
run().catch(error=>{console.error(error);process.exitCode=1});
