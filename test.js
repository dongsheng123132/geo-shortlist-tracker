'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const {summarize,questions,fresh,parse}=require('./engine');
const data=fresh('佛山钣金');
data.brand='虚构甲厂';
const rows=data.answers[0];
test('Seven blind prompts and three brand checks',()=>{
  const qs=questions(data);
  assert.equal(qs.length,10);
  assert.ok(qs.slice(0,7).every(q=>!q.includes(data.brand)));
  assert.ok(qs.slice(7).every(q=>q.includes(data.brand)));
});
test('Missing evidence and failures are excluded, not counted as rejections',()=>{
  rows[0]={status:'cited',evidence:'fixture 1'};
  rows[1]={status:'yes',evidence:' '};
  rows[2]={status:'no',evidence:'fixture 2'};
  rows[3]={status:'failed',evidence:'network'};
  rows[9]={status:'yes',evidence:'fixture 3'};
  assert.deepEqual(summarize(rows),{valid:2,hits:1,cited:1,checked:1,correct:1,missing:1,failed:1});
});
test('Validate saved records before restoring',()=>{
  const json=JSON.stringify(data);
  assert.deepEqual(parse(json),data);
  assert.throws(()=>parse('{}'));
  assert.throws(()=>parse(json.replace('pending','unknown')));
  assert.throws(()=>parse(json.replace(data.product,data.brand)));
  assert.throws(()=>parse(json.replace(data.brand,'')));
});
