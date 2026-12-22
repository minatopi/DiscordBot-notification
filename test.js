const assert=require('node:assert/strict')
const {matches,request}=require('./relay')
const message={channelId:'1',author:{bot:false},content:' レポート '}
assert.ok(matches(message,'1','42'))
assert.ok(!matches(message,'2','42'))
assert.ok(!matches({...message,author:{bot:true}},'1','42'))
assert.ok(!matches({...message,content:'レポートです'},'1','42'))
assert.ok(matches({...message,content:'<@!42> test'},'1','42'))
assert.deepEqual(JSON.parse(request('123',{DISCORD_TOKEN:'mock',DISCORD_CHANNEL_ID:'1'}).body),{messageId:'123'})
