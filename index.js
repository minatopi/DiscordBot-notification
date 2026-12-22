const {Client,Events,GatewayIntentBits:I}=require('discord.js')
const {matches,request}=require('./relay')
const env=process.env
for(const key of ['DISCORD_TOKEN','DISCORD_CHANNEL_ID'])
  if(!env[key]) throw Error('Missing '+key)
const client=new Client({intents:[I.Guilds,I.GuildMessages,I.MessageContent]})
client.on(Events.MessageCreate,async message=>{
  if(!matches(message,env.DISCORD_CHANNEL_ID,client.user.id)) return
  try {
    const base=env.ANALYZE_URL || client.application.interactionsEndpointURL ||
      (await client.application.fetch()).interactionsEndpointURL
    if(!base) throw Error('Set Interactions Endpoint URL or ANALYZE_URL')
    const response=await fetch(new URL('/api/analyze',base),request(message.id,env))
    if(!response.ok) throw Error('Vercel HTTP '+response.status)
  } catch(error) {
    console.error(error.message)
    await message.reply({content:'処理に失敗しました。少し待って再度お試しください。',allowedMentions:{repliedUser:false}}).catch(()=>console.error('Reply failed'))
  }
})
require('node:http').createServer((req,res)=>res.end(client.isReady()?'ready':'connecting')).listen(env.PORT||3000)
client.login(env.DISCORD_TOKEN)
