const {Client,Events,GatewayIntentBits:I}=require('discord.js')
const {matches,request}=require('./relay')
const env=process.env
for(const key of ['DISCORD_TOKEN','DISCORD_CHANNEL_ID','ANALYZE_URL'])
  if(!env[key]) throw Error('Missing '+key)
if(!URL.canParse(env.ANALYZE_URL) || new URL(env.ANALYZE_URL).protocol!=='https:')
  throw Error('ANALYZE_URL must be an HTTPS endpoint such as https://example.vercel.app/api/analyze')
const client=new Client({intents:[I.Guilds,I.GuildMessages,I.MessageContent]})
client.once(Events.ClientReady,async bot=>{
  console.info('Discord ready')
  try {
    const channel=await bot.channels.fetch(env.DISCORD_CHANNEL_ID)
    if(!channel?.guild || !channel.isTextBased()){
      console.warn('Check DISCORD_CHANNEL_ID: expected a server text channel')
      return
    }
    const required=['ViewChannel','ReadMessageHistory','EmbedLinks',
      channel.isThread()?'SendMessagesInThreads':'SendMessages']
    const missing=channel.permissionsFor(bot.user)?.missing(required)
    if(!missing) console.warn('Unable to determine channel permissions')
    else if(missing.length) console.warn('Missing channel permissions:',missing.join(', '))
    else console.info('Channel permissions OK')
  } catch(error) {
    console.error('Channel lookup failed: check DISCORD_CHANNEL_ID and bot access',error.code)
  }
})
client.on(Events.ShardDisconnect,event=>console.warn('Discord disconnected',event.code))
client.on(Events.ShardResume,()=>console.info('Discord reconnected'))
client.on(Events.MessageCreate,async message=>{
  if(message.author.bot || message.webhookId) return
  if(message.channelId!==env.DISCORD_CHANNEL_ID){
    if(message.content.trim()==='レポート') console.warn('Report ignored: channel differs from DISCORD_CHANNEL_ID')
    return
  }
  if(!matches(message,env.DISCORD_CHANNEL_ID,client.user.id)) return
  console.info(message.content.trim()==='レポート'?'Report request received':'Analysis request received')
  try {
    const response=await fetch(env.ANALYZE_URL,request(message.id,env))
    if(!response.ok) throw Error('Vercel HTTP '+response.status)
    console.info('Vercel HTTP',response.status)
  } catch(error) {
    console.error(error.message)
    await message.reply({content:'処理に失敗しました。少し待って再度お試しください。',allowedMentions:{repliedUser:false}}).catch(()=>console.error('Reply failed'))
  }
})
require('node:http').createServer((req,res)=>res.end(client.isReady()?'ready':'connecting')).listen(env.PORT||3000)
client.login(env.DISCORD_TOKEN)
