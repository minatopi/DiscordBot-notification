const {createHmac} = require('node:crypto')
const {Client, Events, GatewayIntentBits: I} = require('discord.js')
const env = process.env
for (const key of ['DISCORD_CHANNEL_ID','DISCORD_TOKEN','ANALYZE_URL'])
  if (!env[key]) throw Error('Missing '+key)
const client = new Client({intents:[I.Guilds,I.GuildMessages,I.MessageContent]})
client.on(Events.MessageCreate, async message => {
  if (message.channelId !== env.DISCORD_CHANNEL_ID || message.author.bot ||
      !new RegExp('<@!?'+client.user.id+'>').test(message.content)) return
  try {
    const timestamp = String(Date.now())
    const signature = createHmac('sha256',env.DISCORD_TOKEN)
      .update(['chanpro-analysis-v1',timestamp,message.channelId,message.id].join(':')).digest('hex')
    const response = await fetch(env.ANALYZE_URL,{
      method:'POST',signal:AbortSignal.timeout(125000),
      headers:{Authorization:'Bearer '+signature,'X-Timestamp':timestamp,'Content-Type':'application/json'},
      body:JSON.stringify({messageId:message.id})
    })
    if (!response.ok) throw Error('Analysis HTTP '+response.status)
  } catch (error) {
    console.error(error.message)
    await message.reply({content:'分析に失敗しました。再度お試しください。',allowedMentions:{repliedUser:false}}).catch(console.error)
  }
})
require('node:http').createServer((req,res)=>res.end(client.isReady()?'ready':'connecting')).listen(env.PORT || 3000)
client.login(env.DISCORD_TOKEN)
