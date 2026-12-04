/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module nodics.kickoff/test/evidence/framework-kickoff-compliance-2026-11-14/audit-owner-checks
 * @description Runs the recorded owner checks used to reproduce the historical Framework and Kickoff audit.
 * @layer test
 * @owner nodics.kickoff
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 */
/** Calls existing read-only Nodics owners across the tracked module inventory. No runtime activation or data writes. */
const fs=require('node:fs'),path=require('node:path');
const base='/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot', output=__dirname, framework=path.join(base,'nodics.ai');
const modules=JSON.parse(fs.readFileSync(path.join(output,'module-inventory.json')));
const inventory=JSON.parse(fs.readFileSync(path.join(output,'file-inventory.json')));
const tooling=path.join(framework,'nodics.foundation/modules/nTooling');
const save=(name,value)=>fs.writeFileSync(path.join(output,name+'.json'),JSON.stringify(value,null,2)+'\n');
const policy=require(path.join(framework,'nodics.foundation/modules/nData/nImport/import/src/service/release/defaultDataReleaseService'));
const defaults=require(path.join(framework,'nodics.foundation/modules/nData/nImport/import/config/properties')).data.dataReleases;
const releases=Object.assign(Object.create(policy),{configuration:()=>defaults});
const docs=require(path.join(tooling,'src/service/defaultApplicationDocumentationContractService'));
const dataResults=[],descriptors=new Map();
for(const f of inventory.filter(x=>x.artifact==='data-manifest')){
 const owner=modules.find(x=>x.repo===f.repo&&x.moduleRoot===f.moduleRoot),root=path.join(base,f.repo,f.moduleRoot);
 const raw={name:owner.name,index:owner.index,path:root},manifestPath=path.join(base,f.repo,f.path);
 let manifest;
 try{manifest=releases.readAggregateManifest(raw,manifestPath);}catch(e){dataResults.push({repo:f.repo,path:f.path,check:'aggregate',status:'fail',message:e.message});continue;}
 for(const [code,section]of Object.entries(manifest.sections)){
  const item={repo:f.repo,path:f.path,module:owner.name,section:code,kind:section.kind,status:'pass'};
  try{
   if(section.kind==='DATA_RELEASE'){
    const d=releases.inspectSourceManifest(raw,manifestPath,section,code);descriptors.set(d.releaseCode,d);item.check='nImport.inspectSourceManifest';item.checksum=d.checksum;item.prerequisites=d.prerequisites;
   }else if(section.kind==='CONTENT_PACK'){
    const d=docs.validateDataRelease(root,code);item.check='nTooling.validateDataRelease';item.documents=d.documents.length;
   }else item.check='aggregate-envelope-only';
  }catch(e){item.status='fail';item.code=e.code;item.message=e.message;}
  dataResults.push(item);
 }
}
for(const item of dataResults.filter(x=>x.prerequisites)){
 item.prerequisiteChecks=item.prerequisites.map(p=>{const key=p.moduleName+':'+p.sectionCode,target=descriptors.get(key);return {target:key,status:!target?'not-in-this-scope':target.version===p.version&&target.checksum===p.checksum?'pass':'mismatch'};});
 delete item.prerequisites;
}
save('canonical-data-section-checks',dataResults);
const contextResults=[];
for(const repo of ['nodics.ai','nodics.kickoff']){
 const root=path.join(base,repo);process.env.NODICS_HOME=root;
 const helperPath=path.join(tooling,'src/service/context/defaultModuleLlmContextUtilsService.js');delete require.cache[require.resolve(helperPath)];const utils=require(helperPath);
 for(const m of modules.filter(x=>x.repo===repo)){
  const absolute=path.join(root,m.moduleRoot), manifestPath=path.join(absolute,'llm/generated/manifest.json');
  const result={repo,module:m.name,moduleRoot:m.moduleRoot};
  if(!fs.existsSync(manifestPath)){result.status=m.name==='nSetup'||m.moduleRoot==='.'?'not-required-here':'missing-generated-context';contextResults.push(result);continue;}
  const generated=JSON.parse(fs.readFileSync(manifestPath));const files=utils.collectModuleOwnedFiles(absolute),fingerprint=utils.createFilesFingerprint(files);
  const content=fs.readFileSync(path.join(absolute,'llm/generated/module-context.md'),'utf8');const listed=[...content.matchAll(/^\| `([^`]+)` \|/gm)].map(x=>x[1]);
  const missing=files.filter(x=>!listed.includes(x)),extra=listed.filter(x=>!files.includes(x));
  result.status=generated.ownedFiles===files.length&&generated.sourceFingerprint===fingerprint?'pass':'stale';result.declaredFiles=generated.ownedFiles;result.currentFiles=files.length;result.fingerprintMatches=generated.sourceFingerprint===fingerprint;
  result.unlisted=missing;result.noLongerOwned=extra;result.untrackedInputs=files.filter(x=>!inventory.some(y=>y.repo===repo&&y.path===x));result.documentation=generated.documentation;
  contextResults.push(result);
 }
}
save('generated-context-checks',contextResults);
console.log(JSON.stringify({dataSections:dataResults.length,dataFailures:dataResults.filter(x=>x.status==='fail'),prerequisiteFailures:dataResults.filter(x=>x.prerequisiteChecks?.some(y=>y.status!=='pass')).map(x=>({module:x.module,section:x.section,checks:x.prerequisiteChecks.filter(y=>y.status!=='pass')})),contexts:contextResults.length,contextStatus:contextResults.reduce((a,x)=>(a[x.status]=(a[x.status]||0)+1,a),{})},null,2));
