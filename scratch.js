const {timingSafeEqual}=require('node:crypto')
const {readFile,writeFile,rename}=require('node:fs/promises')
const {join}=require('node:path')
const account='fre_bull'
const endpoint='https://api.scratch.mit.edu/users/'+account+'/messages?limit=40&offset=0'
const labels={follow:'フォロー',loveproject:'好き',favoriteproject:'お気に入り',addcomment:'コメント',remixproject:'リミックス',studioactivity:'スタジオ活動',curatorinvite:'招待'}

async function check(env,notify){
  const file=join(env.SCRATCH_STATE_DIR||__dirname,'.scratch-'+account+'.json')
  let previous
  try {
    previous=JSON.parse(await readFile(file,'utf8'))
    if(!Array.isArray(previous)) throw Error('Invalid state')
  } catch(error) {
    if(error.code!=='ENOENT') throw error
  }
  const response=await fetch(endpoint,{
    headers:{'X-Token':env.SCRATCH_TOKEN,'X-Requested-With':'XMLHttpRequest'},
    signal:AbortSignal.timeout(15000),redirect:'error'
  })
  if(!response.ok) throw Error('Scratch HTTP '+response.status)
  const rows=await response.json()
  if(!Array.isArray(rows)||rows.some(m=>!/^\d+$/.test(String(m?.id)))) throw Error('Invalid Scratch response')
  const messages=new Map(rows.map(m=>[String(m.id),m]))
  const known=new Set(previous)
  const fresh=previous?[...messages].filter(([id])=>!known.has(id)):[]
  if(fresh.length){
    const counts=new Map()
    for(const [,msg] of fresh){
      const name=Object.hasOwn(labels,msg.type)?labels[msg.type]:'その他'
      counts.set(name,(counts.get(name)||0)+1)
    }
    await notify({
      title:'Scratch  ┃  新着通知 '+fresh.length+'件',
      url:'https://scratch.mit.edu/messages/',
      description:[...counts].map(([name,count])=>'**'+name+'**　'+count+'件').join('\n'),
      footer:{text:account+'  •  最新40件を比較'},color:0xffab19,timestamp:new Date().toISOString()
    },'scratch-'+fresh[0][0].slice(-16))
  }
  const ids=[...new Set([...messages.keys(),...known])].slice(0,400)
  await writeFile(file+'.tmp',JSON.stringify(ids),{mode:0o600})
  await rename(file+'.tmp',file)
  return {initialized:!previous,newCount:fresh.length}
}

function scratchHandler(env,notify){
  let running
  return async (req,res)=>{
    const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
    if(!['GET','POST'].includes(req.method)) return send(405,{error:'method'})
    if(!env.CRON_SECRET||!env.SCRATCH_TOKEN) return send(503,{error:'not configured'})
    const expected=Buffer.from('Bearer '+env.CRON_SECRET)
    const actual=Buffer.from(req.headers.authorization||'')
    if(expected.length!==actual.length||!timingSafeEqual(expected,actual)) return send(401,{error:'unauthorized'})
    try {
      running??=check(env,notify).finally(()=>{running=undefined})
      send(200,await running)
    } catch(error) {
      console.error('Scratch check failed',/^Scratch HTTP \d+$/.test(error.message)?error.message:error.code||error.name)
      send(502,{error:'check failed'})
    }
  }
}
module.exports={scratchHandler}
