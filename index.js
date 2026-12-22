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
client.once(Events.ClientReady,async ()=>{
  resolveGuild()
  console.info('Discord ready')
  const previous=new Map([
    ['report','今日の差分とログを今すぐ表示'],
    ['ranking','閲覧数の増加ランキング上位10件'],
    ['ai','公開データと直前の会話をAIで分析（管理者向け）'],
    ['help','コマンドと定時配信の案内']
  ])
  try {
    const commands=await client.application.commands.fetch()
    for(const command of commands.values()){
      if(command.type===1 && previous.has(command.name) && previous.get(command.name)===command.description)
        await command.delete()
    }
  } catch(error) {
    console.warn('Legacy command cleanup failed',error.code)
  }
})
client.on(Events.GuildCreate,resolveGuild)
client.on(Events.GuildDelete,resolveGuild)
client.on(Events.ShardDisconnect,event=>console.warn('Discord disconnected',event.code))
client.on(Events.MessageCreate,async message=>{
  if(!matches(message,guild)) return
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
const scratch=require('./scratch').scratchHandler(env,async (embed,nonce)=>{
  const server=client.guilds.cache.get(guild)
  if(!server || !client.isReady()) throw Error('Discord unavailable')
  const target=server.channels.cache.filter(c=>c.type===0 && !c.nsfw &&
    (c.id===server.systemChannelId || c.permissionsFor(server.roles.everyone)?.has('ViewChannel')) &&
    c.permissionsFor(client.user)?.has(['ViewChannel','SendMessages','EmbedLinks']))
    .sort((a,b)=>Number(b.id===server.systemChannelId)-Number(a.id===server.systemChannelId)||a.rawPosition-b.rawPosition).first()
  if(!target) throw Error('No notification channel')
  await target.send({embeds:[embed],allowedMentions:{parse:[]},nonce,enforceNonce:true})
})
require('node:http').createServer((req,res)=>{
  if(req.url.split('?')[0]==='/scratch/check') return scratch(req,res)
  res.end(client.isReady()&&guild?'ready':'connecting')
}).listen(env.PORT||3000)
client.login(env.DISCORD_TOKEN)
