const {createHmac}=require('node:crypto')
function matches(message,channel,bot){
  const text=message.content.trim()
  return Boolean(message.guildId) && !message.author.bot && !message.webhookId &&
    (text==='レポート'||(message.channelId===channel && new RegExp('<@!?'+bot+'>').test(text)))
}
function request(id,env,reportChannelId){
  const timestamp=String(Date.now())
  const scope=reportChannelId?'chanpro-report-v1':'chanpro-analysis-v1'
  const signature=createHmac('sha256',env.DISCORD_TOKEN)
    .update([scope,timestamp,reportChannelId||env.DISCORD_CHANNEL_ID,id].join(':')).digest('hex')
  return {method:'POST',redirect:'error',signal:AbortSignal.timeout(125000),
    headers:{authorization:'Bearer '+signature,'x-timestamp':timestamp,'content-type':'application/json'},
    body:JSON.stringify({messageId:id,reportChannelId})}
}
module.exports={matches,request}
