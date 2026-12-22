const assert=require('node:assert/strict')
const fs=require('node:fs/promises')
const {scratchHandler}=require('./scratch')
async function test(){
  const dir=await fs.mkdtemp('./.scratch-test-')
  const env={CRON_SECRET:'secret',SCRATCH_TOKEN:'mock',SCRATCH_STATE_DIR:dir}
  let rows=Array.from({length:40},(_,id)=>({id,type:'follow'}))
  let requests=0,fail=false
  global.fetch=async(url,opts)=>{
    requests++
    assert.equal(opts.headers['X-Token'],'mock')
    assert.ok(url.endsWith('/fre_bull/messages?limit=40&offset=0'))
    return Response.json(rows)
  }
  const sent=[]
  const notify=async embed=>{
    if(fail) throw Error('offline')
    sent.push(embed)
  }
  let handler=scratchHandler(env,notify)
  async function call(authorization='Bearer secret'){
    let status,body
    await handler({method:'GET',headers:{authorization}},{writeHead:s=>status=s,end:s=>body=JSON.parse(s)})
    return {status,...body}
  }
  try {
    assert.equal((await call('wrong')).status,401)
    assert.equal(requests,0)
    assert.equal((await call()).initialized,true)
    assert.equal(sent.length,0)
    handler=scratchHandler(env,notify)
    rows=[{id:40,type:'addcomment',comment_fragment:'private'},...rows.slice(0,39)]
    await Promise.all([call(),call()])
    assert.equal(requests,2)
    assert.equal(sent.length,1)
    assert.ok(!JSON.stringify(sent).includes('private'))
    assert.equal((await call()).newCount,0)
    fail=true
    rows.unshift({id:41,type:'follow'})
    assert.equal((await call()).status,502)
    fail=false
    assert.equal((await call()).newCount,1)
    assert.equal(sent.length,2)
    console.log('Scratch checks passed')
  } finally {
    await fs.unlink(dir+'/.scratch-fre_bull.json').catch(()=>{})
    await fs.rmdir(dir)
  }
}
test().catch(error=>{console.error(error);process.exitCode=1})
