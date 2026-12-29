'use strict';
const $=id=>document.getElementById(id);
function el(tag,text) {
  const e=document.createElement(tag);
  if (text!==undefined) e.textContent=text;
  return e;
}
function download(name,text) {
  const a=el('a');
  a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
  a.download=name;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
function metric(label,value) {
  const d=el('div');
  d.append(el('span',label),el('b',value));
  return d;
}
let state=fresh('深圳电子'), platform=0;
const labels={brand:'目标品牌',product:'地区与产品（不含品牌）',order:'订单数量和需求',terms:'一项交付条件',date:'本轮日期',notes:'地区、登录状态、模型与联网条件'};
const recorded=()=>state.answers.flat().some(r=>r.status!=='pending'||r.evidence);
const fraction=(n,d)=>d?n+' / '+d:'—';
const totals=()=>state.answers.map(summarize).reduce((a,b)=>Object.fromEntries(Object.keys(a).map(k=>[k,a[k]+b[k]])));
function paint() {
  const t=totals(), local=summarize(state.answers[platform]);
  $('score').replaceChildren(metric('主动入选 / 有效',fraction(t.hits,t.valid)),metric('官网引用 / 有效',fraction(t.cited,t.valid)),metric('点名正确 / 有效',fraction(t.correct,t.checked)));
  $('status').textContent=platforms[platform]+' 已核对 '+(local.checked+local.valid)+' / 10　·　全部平台缺证 '+t.missing+' 条，失败 '+t.failed+' 条。未保存请勿关闭。';
}
function render(refreshInputs=true) {
  $('scene').value=Object.keys(industries).find(k=>industries[k].every((v,i)=>state[['product','order','terms'][i]]===v))||'custom';
  if(refreshInputs) {
  $('inputs').replaceChildren();
  for(const [key,name] of Object.entries(labels)){
    const label=el('label',name),input=el('input');
    input.id=key;
    input.type=key==='date'?'date':'text';
    input.maxLength=5000;
    input.value=state[key];
    input.placeholder=key==='brand'?'请先填入品牌名称':'';
    input.onchange=()=>{
      if(input.value===state[key])return;
      if(!input.value.trim()&&key!=='notes'){
        input.value=state[key];return;
      }
      if(recorded() && key!=='notes'){
        if(!confirm('改动会清空本轮原答，请确认已保存。继续吗？')){input.value=state[key];return;}
        state.answers=fresh('深圳电子').answers;
      }
      state[key]=input.value.trim();
      if(key!=='notes')render(false);
    };
    label.append(input);$('inputs').append(label);
  }
  }
  $('platforms').replaceChildren();
  platforms.forEach((name,i)=>{
    const b=el('button',name);
    b.className=i===platform?'active':'';
    b.setAttribute('aria-pressed',i===platform);
    b.onclick=()=>{platform=i;render();};
    $('platforms').append(b);
  });
  $('list').replaceChildren();
  questions(state).forEach((q,i)=>{
    const named=i>=discovery.length, row=state.answers[platform][i];
    if(i===0||i===discovery.length)$('list').append(el('h2',named?'点名核对 · 单独统计':'无品牌初选 · 每题新开对话'));
    const article=el('article'),heading=el('div'),copy=el('button','复制问题'),status=el('select'),evidence=el('textarea');
    heading.append(el('span',String(i+1).padStart(2,'0')+'　/　'+platforms[platform]),document.createTextNode(q));
    copy.onclick=async()=>{
      try{await navigator.clipboard.writeText(q);copy.textContent='已复制';}
      catch{prompt('请复制此问题',q);}
    };
    for(const [code,name] of named?brandChoices:choices)status.add(new Option(name,code));
    status.setAttribute('aria-label','问题 '+(i+1)+' 的结果');
    status.value=row.status;status.onchange=()=>{row.status=status.value;paint();};
    evidence.setAttribute('aria-label','问题 '+(i+1)+' 的原答依据');
    evidence.rows=1;evidence.maxLength=5000;evidence.placeholder='原答摘录、截图编号或来源网址，缺证不计入';
    evidence.value=row.evidence;evidence.oninput=()=>{row.evidence=evidence.value;paint();};
    copy.disabled=status.disabled=evidence.disabled=invalidQuestion(state,q,i);
    if(copy.disabled)copy.textContent=state.brand?'请移除题中品牌':'请先填品牌';
    article.append(heading,copy,evidence,status);$('list').append(article);
  });
  paint();
}
Object.keys(industries).forEach(k=>$('scene').add(new Option(k,k)));
$('scene').add(new Option('自定义','custom'));
$('scene').onchange=()=>{
  if($('scene').value==='custom'){$('product').focus();return;}
  if(recorded()&&!confirm('换场景会清空原答。请确认已保存。'))return render();
  state={...fresh($('scene').value),brand:state.brand,notes:state.notes};render();
};
$('reset').onclick=()=>{
  if(confirm('清空所有平台的结果和依据？')){state.answers=fresh('深圳电子').answers;render();}
};
$('save').onclick=()=>download('geo-'+state.date+'.json',JSON.stringify(state,null,2));
$('load').onclick=()=>$('file').click();
$('file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
    if(file.size>2000000)throw Error();
    const next=parse(await file.text());
    if(recorded()&&!confirm('载入将替换现有结果。确认继续？'))return;
    state=next;platform=0;render();
  } catch { alert('无法载入。请使用本工具导出的 JSON 文件。'); }
  finally {e.target.value='';}
};
$('report').onclick=()=>{
  const lines=['GEO 推荐复盘',state.date,state.brand,state.notes,'','仅计有依据的有效回答，— 表示无样本。'];
  state.answers.forEach((rows,k)=>{
    const t=summarize(rows);
    lines.push('',platforms[k]+'　主动入选 '+fraction(t.hits,t.valid)+'　官网引用 '+fraction(t.cited,t.valid)+'　点名正确 '+fraction(t.correct,t.checked)+'　缺证 '+t.missing+'　失败 '+t.failed);
    questions(state).forEach((q,i)=>{
      const r=rows[i], label=(i<discovery.length?choices:brandChoices).find(c=>c[0]===r.status)[1];
      lines.push('',(i+1)+'. '+q,label+(complete(r)?'':'（未计入）'),r.evidence);
    });
  });
  download('geo-report-'+state.date+'.txt',lines.join('\n'));
};
render();
