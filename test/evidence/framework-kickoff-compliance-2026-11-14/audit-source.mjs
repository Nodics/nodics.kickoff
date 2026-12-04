/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module nodics.kickoff/test/evidence/framework-kickoff-compliance-2026-11-14/audit-source
 * @description Inspects declarations and configuration expressions for the historical Kickoff source audit.
 * @layer test
 * @owner nodics.kickoff
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 */
/** Read-only supplemental source audit. Writes evidence only; it is not a Nodics validator or runtime authority. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
const base='/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot';
const output=path.dirname(new URL(import.meta.url).pathname);
const require=createRequire(base+'/nodics.ai/nodics.foundation/modules/nTooling/src/service/quality/defaultDesignPrincipleAuditService.js');
const acorn=require('acorn');
const inventory=JSON.parse(fs.readFileSync(path.join(output,'file-inventory.json')));
const cache=new Map(), sourceChecks=[], duplicates=[], reads=[], configurations=[];
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const stable=x=>JSON.stringify(x,(_key,value)=>value&&typeof value==='object'&&!Array.isArray(value)?Object.fromEntries(Object.entries(value).sort(([a],[b])=>a.localeCompare(b))):value);
const dynamic=x=>Boolean(x&&typeof x==='object'&&(x.__auditDynamic||x.__auditSpread||x.__auditComputed||Object.values(x).some(dynamic)));
const save=(name,value)=>fs.writeFileSync(path.join(output,name+'.json'),JSON.stringify(value,null,2)+'\n');
function parse(file){
 if(cache.has(file))return cache.get(file);
 const source=fs.readFileSync(file,'utf8');let ast;
 try{ast=acorn.parse(source,{ecmaVersion:'latest',sourceType:'module',locations:true,allowReturnOutsideFunction:true,allowHashBang:true});}
 catch(e){ast=acorn.parse(source,{ecmaVersion:'latest',sourceType:'script',locations:true,allowReturnOutsideFunction:true,allowHashBang:true});}
 const declarations=new Map();let exported;
 for(const n of ast.body){
  if(n.type==='VariableDeclaration')for(const d of n.declarations)if(d.id.type==='Identifier')declarations.set(d.id.name,d.init);
  if(n.type==='ExpressionStatement'&&n.expression.type==='AssignmentExpression'&&source.slice(n.expression.left.start,n.expression.left.end).replaceAll(' ','')==='module.exports')exported=n.expression.right;
  if(n.type==='ExportDefaultDeclaration')exported=n.declaration;
 }
 const result={source,ast,declarations,exported};cache.set(file,result);return result;
}
function key(n){return n.computed?(n.key?.type==='Literal'?String(n.key.value):undefined):n.key?.name??String(n.key?.value);}
function walk(n,fn,parents=[]){if(!n||typeof n!=='object')return; if(n.type)fn(n,parents);for(const [k,v]of Object.entries(n)){if(k==='loc')continue;if(Array.isArray(v))v.forEach(x=>walk(x,fn,[...parents,n]));else if(v&&typeof v==='object')walk(v,fn,[...parents,n]);}}
function unknown(n){return {__auditDynamic:n?.type||'missing'};}
function evaluate(n,file,seen=new Set()){
 if(!n)return unknown(n);const p=parse(file);
 if(n.type==='AssignmentExpression')return evaluate(n.right,file,seen);
 if(n.type==='Literal')return n.regex?unknown(n):n.value;
 if(n.type==='TemplateLiteral'&&!n.expressions.length)return n.quasis[0].value.cooked;
 if(n.type==='UnaryExpression'&&['-','+','!'].includes(n.operator)){let v=evaluate(n.argument,file,seen);if(v&&typeof v==='object')return unknown(n);return n.operator==='-'?-v:n.operator==='+'?+v:!v;}
 if(n.type==='Identifier') {if(n.name==='undefined')return null; const id=file+':'+n.name;if(seen.has(id))return unknown(n);return evaluate(p.declarations.get(n.name),file,new Set([...seen,id]));}
 if(n.type==='ObjectExpression') {const o={};for(const x of n.properties){if(x.type==='SpreadElement'){const v=evaluate(x.argument,file,seen);if(v&&typeof v==='object'&&!v.__auditDynamic)Object.assign(o,v);else o.__auditSpread=unknown(x);}else {const k=key(x);if(k!==undefined)o[k]=evaluate(x.value,file,seen);else o.__auditComputed=unknown(x);}}return o;}
 if(n.type==='ArrayExpression')return n.elements.flatMap(x=>{if(x?.type!=='SpreadElement')return [evaluate(x,file,seen)];const value=evaluate(x.argument,file,seen);return Array.isArray(value)?value:[unknown(x)];});
 if(n.type==='CallExpression'&&n.callee.type==='Identifier'&&n.callee.name==='require'&&n.arguments[0]?.type==='Literal'){
  const rel=n.arguments[0].value;if(typeof rel!=='string'||!rel.startsWith('.'))return unknown(n);
  let target=path.resolve(path.dirname(file),rel);if(!path.extname(target))target+='.js';
  if(!target.startsWith(base+'/')||!fs.existsSync(target)||seen.has(target))return unknown(n);
  if(target.endsWith('.json'))return JSON.parse(fs.readFileSync(target));
  try{return evaluate(parse(target).exported,target,new Set([...seen,target]));}catch{return unknown(n);}
 }
 if(n.type==='MemberExpression'){
  const o=evaluate(n.object,file,seen), k=n.computed?evaluate(n.property,file,seen):n.property.name;
  return o&&typeof o==='object'&&k in o?o[k]:unknown(n);
 }
 return unknown(n);
}
function leaves(v,prefix=[],out=[]){
 if(prefix.length===0&&v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===0)return out;
 if(v&&typeof v==='object'&&!Array.isArray(v)&&!v.$config&&!v.__auditDynamic&&Object.keys(v).length){for(const[k,x]of Object.entries(v))leaves(x,[...prefix,k],out);}
 else out.push({key:prefix.join('.'),value:v,type:Array.isArray(v)?'array':v?.$config?'binding':v?.__auditDynamic?'dynamic':v===null?'null':typeof v});return out;
}
for(const f of inventory){
 const absolute=path.join(base,f.repo,f.path);const result={repo:f.repo,path:f.path,sourceRead:true,syntax:'not-applicable',duplicateObjectKeys:0};
 if(['.js','.mjs','.cjs'].includes(f.extension)){
  try{
   const p=parse(absolute);result.syntax='pass';
   walk(p.ast,(n,parents)=>{
    if(n.type==='ObjectExpression'){
     const keys=new Map();for(const x of n.properties){if(x.type==='SpreadElement')continue;const k=key(x);if(k===undefined)continue;const prev=keys.get(k);if(prev&&!(new Set([prev.kind,x.kind]).size===2&&[prev.kind,x.kind].every(a=>['get','set'].includes(a)))){duplicates.push({repo:f.repo,path:f.path,module:f.module,artifact:f.artifact,key:k,line:x.loc.start.line,previousLine:prev.loc.start.line,functionValue:['FunctionExpression','ArrowFunctionExpression'].includes(x.value?.type),exportedObject:n===p.exported});result.duplicateObjectKeys++;}keys.set(k,x);}
    }
    if(n.type==='CallExpression'&&n.callee.type==='MemberExpression'&&['get','getConfig','getConfiguration'].includes(n.callee.property.name)&&n.arguments[0]?.type==='Literal'&&typeof n.arguments[0].value==='string'){
     const callee=p.source.slice(n.callee.start,n.callee.end);if(/config/i.test(callee))reads.push({repo:f.repo,path:f.path,module:f.module,line:n.loc.start.line,callee,key:n.arguments[0].value});
    }
   });
   if(f.artifact==='properties'){
    const evaluated=evaluate(p.exported,absolute);const ls=leaves(evaluated);
    for(const l of ls) configurations.push({...l,repo:f.repo,path:f.path,module:f.module,moduleRoot:f.moduleRoot});
    result.configurationLeaves=ls.length;result.dynamicConfigurationLeaves=ls.filter(x=>x.type==='dynamic').length;
   }
  }catch(e){result.syntax='fail';result.error=e.message;}
 }else if(f.extension==='.json'){
  try{JSON.parse(fs.readFileSync(absolute));result.syntax='pass';}catch(e){result.syntax='fail';result.error=e.message;}
 }
 sourceChecks.push(result);
}
const framework=new Map();for(const c of configurations.filter(c=>c.repo==='nodics.ai'&&!dynamic(c.value))){const a=framework.get(c.key)||[];a.push(c);framework.set(c.key,a);}
const comparisons=configurations.filter(c=>c.repo==='nodics.kickoff').map(c=>{
 const candidates=framework.get(c.key)||[];const same=candidates.filter(a=>!dynamic(c.value)&&stable(a.value)===stable(c.value));
 return {repo:c.repo,path:c.path,module:c.module,key:c.key,type:c.type,valueHash:hash(stable(c.value)??'undefined'),frameworkExactPathCandidates:candidates.map(a=>({module:a.module,path:a.path})),equalValueCandidates:same.map(a=>({module:a.module,path:a.path})),status:dynamic(c.value)?'dynamic-unresolved':same.length?'equal-literal-candidate-needs-effective-layer-proof':candidates.length?'declared-owner-path-value-differs':'no-exact-path-owner-found-not-proof-of-new-property'};
});
save('file-static-checks',sourceChecks);save('duplicate-object-keys',duplicates);save('configuration-read-sites',reads);save('kickoff-configuration-leaves',comparisons);
save('framework-configuration-leaves',configurations.filter(c=>c.repo==='nodics.ai').map(({value,...c})=>({...c,valueHash:hash(JSON.stringify(value)??'undefined')})));
const manifestChecks=[];
for(const f of inventory.filter(f=>f.artifact==='data-manifest')){
 const absolute=path.join(base,f.repo,f.path), dataRoot=path.dirname(absolute),m=JSON.parse(fs.readFileSync(absolute)),selected=new Set();
 const sections=[];
 for(const [section,v]of Object.entries(m.sections||{})){
  const checks=[];for(const[file,expected]of Object.entries(v.files||v.generatedHashes||{})){const target=path.join(dataRoot,file);selected.add(file);const exists=fs.existsSync(target);const actual=exists?hash(fs.readFileSync(target)):null;checks.push({path:file,status:actual===expected?'pass':exists?'hash-mismatch':'missing',expected,actual});}
  sections.push({section,kind:v.kind,version:v.version,root:v.sourceRoot||v.contentPath,files:checks});
 }
 for(const r of Object.values(m.retainedRoots||{}))for(const k of Object.keys(r.files||{}))selected.add(k);
 const prefix=f.path.slice(0,-'manifest.json'.length);const unselected=inventory.filter(x=>x.repo===f.repo&&x.path.startsWith(prefix)&&x.path!==f.path).map(x=>x.path.slice(prefix.length)).filter(x=>!selected.has(x));
 manifestChecks.push({repo:f.repo,path:f.path,module:f.module,sections,unselectedTrackedFiles:unselected});
}
save('data-file-integrity',manifestChecks);
const summary={files:sourceChecks.length,syntaxApplicable:sourceChecks.filter(x=>x.syntax!=='not-applicable').length,syntaxFailures:sourceChecks.filter(x=>x.syntax==='fail'),duplicateKeys:duplicates.length,productionDuplicateKeys:duplicates.filter(x=>!x.artifact.startsWith('test')).length,configurationReadSites:reads.length,frameworkLeaves:configurations.filter(x=>x.repo==='nodics.ai').length,kickoffLeaves:comparisons.length,kickoffStatuses:Object.fromEntries([...new Set(comparisons.map(c=>c.status))].map(s=>[s,comparisons.filter(c=>c.status===s).length])),dataManifests:manifestChecks.length,declaredDataFiles:manifestChecks.flatMap(x=>x.sections).flatMap(x=>x.files).length,dataIntegrityFailures:manifestChecks.flatMap(x=>x.sections.flatMap(s=>s.files.filter(f=>f.status!=='pass').map(f=>({repo:x.repo,manifest:x.path,section:s.section,...f}))))};
save('supplemental-summary',summary);console.log(JSON.stringify(summary,null,2));
