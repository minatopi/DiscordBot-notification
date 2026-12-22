const assert=require('node:assert/strict')
const {matches,request}=require('./relay')
const msg={guildId:'3',channelId:'1',id:'123',author:{bot:false},content:' レポート '}
for(const content of ['レポート','<@42> test','<@!42> test']){
  for(const channelId of ['1','2']){
    const m={...msg,content,channelId}
    assert.ok(matches(m,'3','42'))
    assert.ok(!matches(m,'4','42'))
    assert.ok(!matches({...m,author:{bot:true}},'3','42'))
    assert.ok(!matches({...m,webhookId:'8'},'3','42'))
    assert.equal(JSON.parse(request(m,{DISCORD_TOKEN:'mock'}).body).channelId,channelId)
  }
}
assert.ok(!matches({...msg,content:'hello'},'3','42'))
