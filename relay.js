const {createHmac}=require('node:crypto')
function matches(message,channel,bot){
  const text=message.content.trim()
  return message.channelId===channel && !message.author.bot && !message.webhookId &&
    (text==='レポート'||new RegExp('<@!?'+bot+'>').test(text))
}
function request(id,env){
  const timestamp=String(Date.now())
  const signature=createHmac('sha256',env.DISCORD_TOKEN)
    .update(['chanpro-analysis-v1',timestamp,env.DISCORD_CHANNEL_ID,id].join(':')).digest('hex')
  return {method:'POST',redirect:'error',signal:AbortSignal.timeout(125000),
    headers:{authorization:'Bearer '+signature,'x-timestamp':timestamp,'content-type':'application/json'},
    body:JSON.stringify({messageId:id})}
}
module.exports={matches,request}
