'use strict';
// Dependency-free XMind exporter. Topic depth is the Feishu import contract.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const xml = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const uid = () => crypto.randomBytes(12).toString('hex');
const prefix = /^\s*(?:前置条件|前置|预期结果|预期|操作步骤|步骤)\s*[:：]/;
function text(value, label) {
  if (typeof value !== 'string' || !value.trim()) throw new Error(label + '不能为空');
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/.test(value)) throw new Error(label + '含不支持的控制字符');
  return value.trim();
}
function plain(value, label) {
  const result = text(value, label);
  if (prefix.test(result)) throw new Error(label + '不能带前置条件、步骤或预期结果前缀');
  return result;
}
function validate(data) {
  text(data.title, '根主题');
  if (!data.review || (data.review.confirmed !== true && data.review.waivedByUser !== true)) throw new Error('先展示测试点并获得用户确认；未确认不能导出');
  if (!Array.isArray(data.cases) || !data.cases.length) throw new Error('至少需要一条用例');
  const titles = new Set();
  data.cases.forEach((c, i) => {
    const title = text(c.title, `用例${i+1}标题`);
    if (titles.has(title)) throw new Error('重复用例标题：' + title);
    titles.add(title);
    if (!/^验证.+【.+】P[012]$/.test(title)) throw new Error('标题需为“验证…【实际端名称】P0/P1/P2”：' + title);
    plain(c.precondition, title + '条件');
    if (!Array.isArray(c.steps) || !c.steps.length) throw new Error(title + '缺少步骤');
    c.steps.forEach((s,j) => { plain(s.action, `${title}步骤${j+1}`); plain(s.expected, `${title}步骤${j+1}结果`); });
  });
}
function topic(title, children = []) {
  return {id:uid(),class:'topic',title,...(children.length ? {children:{attached:children}} : {})};
}
function makeTree(data) {
  return topic(data.title.trim(), data.cases.map(c => topic(c.title.trim(), [topic(c.precondition.trim(), c.steps.map(s => topic(s.action.trim(), [topic(s.expected.trim())])))])));
}
function topicXml(t, root=false) {
  return `<topic id="${t.id}"${root?' structure-class="org.xmind.ui.logic.right"':''}><title>${xml(t.title)}</title>${t.children?'<children><topics type="attached">'+t.children.attached.map(c=>topicXml(c)).join('')+'</topics></children>':''}</topic>`;
}
function crc32(buffer) {
  let crc = 0xffffffff;
  for (const b of buffer) { crc ^= b; for(let i=0;i<8;i++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0); }
  return (crc ^ 0xffffffff) >>> 0;
}
function zip(entries) {
  const locals=[], central=[];
  let offset=0;
  for (const [name,value] of Object.entries(entries)) {
    const filename=Buffer.from(name,'utf8'), data=Buffer.from(value,'utf8'), crc=crc32(data);
    const header=Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50,0); header.writeUInt16LE(20,4); header.writeUInt16LE(0x800,6);
    header.writeUInt16LE(33,12); header.writeUInt32LE(crc,14); header.writeUInt32LE(data.length,18); header.writeUInt32LE(data.length,22); header.writeUInt16LE(filename.length,26);
    locals.push(header,filename,data);
    const directory=Buffer.alloc(46);
    directory.writeUInt32LE(0x02014b50,0); directory.writeUInt16LE(20,4); directory.writeUInt16LE(20,6); directory.writeUInt16LE(0x800,8); directory.writeUInt16LE(33,14);
    directory.writeUInt32LE(crc,16); directory.writeUInt32LE(data.length,20); directory.writeUInt32LE(data.length,24); directory.writeUInt16LE(filename.length,28); directory.writeUInt32LE(offset,42);
    central.push(directory,filename); offset+=header.length+filename.length+data.length;
  }
  const directory=Buffer.concat(central), end=Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50,0); end.writeUInt16LE(Object.keys(entries).length,8); end.writeUInt16LE(Object.keys(entries).length,10); end.writeUInt32LE(directory.length,12); end.writeUInt32LE(offset,16);
  return Buffer.concat([...locals,directory,end]);
}
function unzipStored(buffer) {
  const entries={}; let p=0;
  while (buffer.readUInt32LE(p) === 0x04034b50) {
    if (buffer.readUInt16LE(p+8) !== 0) throw new Error('只支持检查本导出器的ZIP格式');
    const size=buffer.readUInt32LE(p+18), length=buffer.readUInt16LE(p+26), extra=buffer.readUInt16LE(p+28);
    const name=buffer.subarray(p+30,p+30+length).toString('utf8'), start=p+30+length+extra, data=buffer.subarray(start,start+size);
    if (data.length !== size || crc32(data) !== buffer.readUInt32LE(p+14)) throw new Error('ZIP校验失败');
    entries[name]=data.toString('utf8'); p=start+size;
  }
  if(buffer.readUInt32LE(p)!==0x02014b50 || buffer.readUInt32LE(buffer.length-22)!==0x06054b50) throw new Error('ZIP目录损坏');
  return entries;
}
function verify(buffer, data) {
  const entries=unzipStored(buffer);
  const sheets=JSON.parse(entries['content.json']), cases=sheets[0].rootTopic.children.attached;
  if (cases.length!==data.cases.length) throw new Error('用例数量不一致');
  cases.forEach((c,i)=>{
    const source=data.cases[i], pre=c.children.attached;
    if(c.title!==source.title.trim() || pre.length!==1 || pre[0].title!==source.precondition.trim()) throw new Error('前置条件层级不一致');
    const steps=pre[0].children.attached;
    if(steps.length!==source.steps.length) throw new Error('步骤数量不一致');
    steps.forEach((s,j)=>{if(s.title!==source.steps[j].action.trim() || s.children.attached.length!==1 || s.children.attached[0].title!==source.steps[j].expected.trim() || s.children.attached[0].children)throw new Error('操作与预期未一一对应');});
  });
  const expected=1+data.cases.reduce((n,c)=>n+2+2*c.steps.length,0);
  if((entries['content.xml'].match(/<topic /g)||[]).length!==expected) throw new Error('传统XMind节点数不一致');
  return {cases:cases.length,steps:data.cases.reduce((n,c)=>n+c.steps.length,0),topics:expected};
}
function exportXmind(data, output) {
  validate(data);
  if(path.extname(output).toLowerCase()!=='.xmind')throw new Error('输出必须为.xmind');
  const markdown=output.slice(0,-6)+'.md';
  if(fs.existsSync(output)||fs.existsSync(markdown))throw new Error('输出文件已存在，请改用新的版本化名称');
  const root=makeTree(data), sheetId=uid(); root.structureClass='org.xmind.ui.logic.right';
  const modern=[{id:sheetId,class:'sheet',title:data.title.trim(),rootTopic:root}];
  const entries={
    'content.json':JSON.stringify(modern),
    'metadata.json':JSON.stringify({creator:{name:'Codex',version:'1.0'},activeSheetId:sheetId}),
    'manifest.json':JSON.stringify({'file-entries':{'content.json':{},'metadata.json':{},'content.xml':{},'META-INF/manifest.xml':{}}}),
    'content.xml':'<?xml version="1.0" encoding="UTF-8"?><xmap-content xmlns="urn:xmind:xmap:xmlns:content:2.0" xmlns:xhtml="http://www.w3.org/1999/xhtml" version="2.0"><sheet id="'+sheetId+'"><title>'+xml(data.title.trim())+'</title>'+topicXml(root,true)+'</sheet></xmap-content>',
    'META-INF/manifest.xml':'<?xml version="1.0" encoding="UTF-8"?><manifest xmlns="urn:xmind:xmap:xmlns:manifest:1.0"><file-entry full-path="content.xml" media-type="text/xml"/><file-entry full-path="content.json" media-type="application/json"/><file-entry full-path="metadata.json" media-type="application/json"/></manifest>'
  };
  let md='# '+data.title.trim()+'\n';
  for(const c of data.cases){md+='\n## '+c.title.trim()+'\n\n### '+c.precondition.trim().replace(/\r?\n/g,'；')+'\n\n';for(const s of c.steps)md+='- '+s.action.trim().replace(/\r?\n/g,'；')+'\n  - '+s.expected.trim().replace(/\r?\n/g,'；')+'\n';}
  const buffer=zip(entries); const summary=verify(buffer,data);
  fs.mkdirSync(path.dirname(path.resolve(output)),{recursive:true});
  fs.writeFileSync(output,buffer,{flag:'wx'});fs.writeFileSync(markdown,md,{flag:'wx'});
  verify(fs.readFileSync(output),data);
  return {...summary,xmind:path.resolve(output),markdown:path.resolve(markdown)};
}
module.exports={validate,exportXmind,unzipStored,verify};
if(require.main===module){try{const [, ,input,output]=process.argv;if(!input||!output)throw new Error('用法：node export-xmind.cjs cases.json output.xmind');const data=JSON.parse(fs.readFileSync(input,'utf8').replace(/^\uFEFF/,''));console.log(JSON.stringify(exportXmind(data,output),null,2));}catch(error){console.error(error.message);process.exitCode=1;}}
