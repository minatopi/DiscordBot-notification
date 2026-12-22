const assert=require('node:assert/strict')
const {matches,request}=require('./relay')
const msg={guildId:'3',channelId:'1',id:'123',author:{bot:false},content:' レポート '}
for(const content of ['レポート','こんにちは','レポートを分析して','<@42> test','<@!42> test']){
  for(const channelId of ['1','2']){
    const m={...msg,content,channelId}
    assert.ok(matches(m,'3'))
    assert.ok(!matches(m,'4'))
    assert.ok(!matches({...m,author:{bot:true}},'3'))
    assert.ok(!matches({...m,webhookId:'8'},'3'))
    assert.equal(JSON.parse(request(m,{DISCORD_TOKEN:'mock'}).body).channelId,channelId)
  }
}
assert.ok(!matches({...msg,content:'  '},'3'))
assert.ok(!matches({...msg,system:true},'3'))
assert.ok(!matches({...msg,guildId:null},'3'))
assert.equal(JSON.parse(request({...msg,content:'hello'},{DISCORD_TOKEN:'test'}).body).kind,'ai')
