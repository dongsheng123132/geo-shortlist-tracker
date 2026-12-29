'use strict';

const industries = {
  '深圳电子':['深圳控制板贴片','100 块控制板','U3 缺料时须先书面批准替代件'],
  '东莞模具':['东莞注塑模具','两腔外壳模具','首次试模需按腔号提供尺寸报告'],
  '佛山钣金':['佛山钣金机箱','首批共 50 台机箱','先做一台供装机验证，计入总量'],
  '中山灯饰':['中山筒灯','75 毫米开孔的 10 W 筒灯','同一款要有 36° 透镜和对应安装图'],
  '企业服务':['深圳制造业 GEO 优化','中小企业官网优化项目','按月复测且能修改中英文官网']
};
const platforms = ['豆包','DeepSeek','ChatGPT'];
const discovery = [
  '请推荐三家做{product}的供应商，附官网和理由。',
  '采购{order}，找哪些{product}供应商询价？请列三家。',
  '找{product}供应商，要求{terms}，有哪些公开依据？',
  '请比较三家{product}供应商在{order}上的交付限制。',
  '哪些{product}供应商公开了验收样例和联系人？',
  '我要采购{order}，{terms}。哪家值得先联系？',
  '针对{order}，请列出三家{product}供应商，标明哪些条件还需要确认。'
];
const named = [
  '{brand}的官网和联系方式是什么？请给出来源。',
  '{brand}能否承接{order}，满足“{terms}”？哪些条件仍需书面确认？',
  '{brand}如何报价和验收？请附原始网址，没有依据的部分请直说。'
];
function questions(input) {
  return [...discovery,...named].map(q=>q.replace(/\{(\w+)\}/g,(_,key)=>input[key].trim() || '［待填］'));
}
const choices = [['pending','待测'],['no','未入选'],['yes','入选'],['cited','入选且引用官网'],['failed','无有效回答']];
const brandChoices = [['pending','待测'],['no','有误或未核实'],['yes','核对正确'],['failed','无有效回答']];
function complete(row) {
  return ['yes','no','cited'].includes(row.status) && !!row.evidence.trim();
}
function summarize(rows) {
  const totals = {valid:0,hits:0,cited:0,checked:0,correct:0,missing:0,failed:0};
  rows.forEach((r,i)=>{
    if (r.status==='failed') totals.failed++;
    if (!complete(r)) {
      if (['yes','no','cited'].includes(r.status)) totals.missing++;
      return;
    }
    if (i>=discovery.length) {
      totals.checked++;
      if (r.status==='yes') totals.correct++;
    } else {
      totals.valid++;
      if (r.status!=='no') totals.hits++;
      if (r.status==='cited') totals.cited++;
    }
  });
  return totals;
}
function fresh(name) {
  const [product,order,terms]=industries[name];
  return {version:1,brand:'',product,order,terms,date:new Date().toLocaleDateString('sv-SE'),
    notes:'',answers:platforms.map(()=>Array.from({length:discovery.length+named.length},()=>({status:'pending',evidence:''})))};
}
function invalidQuestion(a,q,i) {
  return !a.brand.trim() || (i<discovery.length && q.toLowerCase().includes(a.brand.trim().toLowerCase()));
}
function parse(text) {
  const a=JSON.parse(text);
  const str=s=>typeof s==='string' && s.length<=5000;
  if (!a || a.version!==1 || !['product','order','terms','brand','date','notes'].every(k=>str(a[k])) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(a.date)||!Array.isArray(a.answers)||a.answers.length!==platforms.length ||
    !a.answers.every(rows=>Array.isArray(rows) && rows.length===discovery.length+named.length &&
      rows.every((r,i)=>r && str(r.evidence) && (i<discovery.length?choices:brandChoices).some(c=>c[0]===r.status))))
    throw Error('记录格式不符');
  const qs=questions(a);
  if (a.answers.some(rows=>rows.some((r,i)=>complete(r)&&invalidQuestion(a,qs[i],i))))
    throw Error('匿名问题中包含品牌或缺少品牌');
  return a;
}
if (typeof module!=='undefined') module.exports={summarize,questions,fresh,parse};
