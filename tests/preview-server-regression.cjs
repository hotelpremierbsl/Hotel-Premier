const assert=require('node:assert/strict'),{spawn}=require('node:child_process');
const {once}=require('node:events');
(async()=>{
  const server=spawn(process.execPath,['scripts/serve.cjs','--port','8976'],{windowsHide:true});
  try {
    await once(server.stdout,'data',{signal:AbortSignal.timeout(10000)});
    for(const [route,status] of [['/',200],['/assets/js/app.js',200],['/not-a-page',404]]) {
      const res=await fetch('http://127.0.0.1:8976'+route);
      assert.equal(res.status,status,route);
      await res.body.cancel();
    }
    console.log('PASS: Lighthouse preview serves homepage, assets and missing pages');
  } finally {server.kill();}
})().catch(error=>{console.error(error);process.exitCode=1});
