const {createHmac}=require('node:crypto')
function matches(message,guild,bot){
  return !!guild && message.guildId===guild && !message.author.bot && !message.webhookId &&
    (message.content.trim()==='レポート'||new RegExp('<@!?'+bot+'>').test(message.content))
}
function request(message,env){
  const timestamp=String(Date.now())
  const {guildId,channelId,id:messageId}=message
  const kind=message.content.trim()==='レポート'?'report':'ai'
  const signature=createHmac('sha256',env.DISCORD_TOKEN)
    .update(['chanpro-v2',timestamp,guildId,channelId,messageId,kind].join(':')).digest('hex')
  return {method:'POST',redirect:'error',signal:AbortSignal.timeout(125000),
    headers:{authorization:'Bearer '+signature,'x-timestamp':timestamp,'content-type':'application/json'},
    body:JSON.stringify({guildId,channelId,messageId,kind})}
}
module.exports={matches,request}
