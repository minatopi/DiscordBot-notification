const {Client,Events,GatewayIntentBits:I}=require('discord.js')
const {matches,request}=require('./relay')
const env=process.env
for(const key of ['DISCORD_TOKEN','ANALYZE_URL'])
  if(!env[key]) throw Error('Missing '+key)
if(!URL.canParse(env.ANALYZE_URL) || new URL(env.ANALYZE_URL).protocol!=='https:')
  throw Error('Invalid ANALYZE_URL')
const client=new Client({intents:[I.Guilds,I.GuildMessages,I.MessageContent]})
let guild
function resolveGuild(){
  guild=env.DISCORD_GUILD_ID || client.channels.cache.get('1578927844996816920')?.guildId ||
    (client.guilds.cache.size===1?client.guilds.cache.first().id:null)
  if(!guild) console.error('Cannot identify server. Set DISCORD_GUILD_ID.')
}
client.once(Events.ClientReady,()=>{resolveGuild();console.info('Discord ready')})
client.on(Events.GuildCreate,resolveGuild)
client.on(Events.GuildDelete,resolveGuild)
client.on(Events.ShardDisconnect,event=>console.warn('Discord disconnected',event.code))
client.on(Events.MessageCreate,async message=>{
  if(!matches(message,guild,client.user.id)) return
  const reply=content=>message.reply({content,allowedMentions:{parse:[],repliedUser:false}})
  try {
    if(message.content.trim()!=='レポート') await reply('AIを起動します')
    const response=await fetch(env.ANALYZE_URL,request(message,env))
    if(!response.ok) throw Error('Vercel HTTP '+response.status)
    console.info('Vercel HTTP',response.status)
  } catch(error) {
    console.error(error.message)
    await reply('処理に失敗しました。少し待って再度お試しください。').catch(()=>console.error('Reply failed'))
  }
})
require('node:http').createServer((req,res)=>res.end(client.isReady()&&guild?'ready':'connecting')).listen(env.PORT||3000)
client.login(env.DISCORD_TOKEN)
