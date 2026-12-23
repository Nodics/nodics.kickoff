/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

'use strict';

/**
 * @module kickoff/test/ownerSettingsRetirement
 * @description Verify source retirements, guarded Store commands and effective destination equivalence.
 * @owner kickoffCore
 * @layer test
 * @override Preserve exact predecessor members and the original server and role for every projection.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { assertNoKickoffCoreData, frameworkRoot } = require('./helpers/configuration');
const projectRoot = path.resolve(__dirname, '..');
const evidence = path.join(__dirname, 'evidence/owner-sample-replay/owner-settings');
const projection = require(frameworkRoot + '/nodics.foundation/modules/nConfig/src/service/defaultDeploymentConfigurationProjectionService');

test('retired Circa decisions remain digest-exact only in evidence', () => {
  const archived = path.join(evidence, 'circa.ewaste/data');
  const current = path.join(projectRoot, 'modules/circa.ewaste/data');
  const prior = require(path.join(archived, 'manifest.json')).sections;
  const sections = require(path.join(current, 'manifest.json')).sections;
  for (const key of ['circaTelegramExternalApplication', 'circaCustomerBrowserSignup', 'locationPublicSurfaceTenantPin',
    'circaLocalE2ECustomerWalletCredit', 'circaLocalUnusedRefundExceptionStaffAssignment']) {
    assert.equal(sections[key], undefined);
    for (const [file, hash] of Object.entries(prior[key].files)) {
      assert.equal(createHash('sha256').update(fs.readFileSync(path.join(archived, file))).digest('hex'), hash);
      if (!Object.values(sections).some(row => row.files?.[file])) assert(!fs.existsSync(path.join(current, file)));
    }
  }
});

test('both active recipes recover all original logical names without changing destination or scope', async () => {
  await projection.resolve({projectRoot, frameworkRoot, environment:'kickoffLocal', server:'platformServer'});
  const owner = SERVICE.DefaultDataReleaseService;
  for (const [name, profile, count] of [['circa.ewaste', 'circa', 24], ['agora.apparel','agoraapparel',7]]) {
    const file = 'sample-v001/application-preparation/recipe.json';
    const prior = require(path.join(evidence,name,'data',file));
    const manifest = require(path.join(projectRoot,'modules',name,'data/manifest.json'));
    const current = require(path.join(projectRoot,'modules',name,'data',file));
    const { files } = manifest.sections[profile+'PreparationRecipe'];
    assert.equal(createHash('sha256').update(fs.readFileSync(path.join(projectRoot,'modules',name,'data',file))).digest('hex'),files[file]);
    assert.equal(JSON.stringify(current).includes('targetServer'),false);
    const options = { materializeDataPackages:true, materializePrerequisites:true,
      preparationSelection:Object.keys(current.referencePreparation || {})[0],
      getBindingContext: () => SERVICE.DefaultFrameworkInitializerService.getPropertyBindingContext(__filename) };
    const selected = owner.applicationPreparationRecipe(name,profile,options);
    const steps = data => [...data.dataPackages,...Object.values(data.referencePreparation || {}).flatMap(row=>row.prerequisites)];
    const previous = steps(prior).filter(row=>row.targetServer);
    assert.equal(previous.length,count);
    if(name==='agora.apparel') {
      const position = selected.dataPackages.findIndex(row=>row.code==='agora.apparel:agoraApparelDelivery');
      assert(position>0);
      assert.equal(selected.dataPackages[position-1].code,'agora.apparel:agoraApparelStoreReference');
      assert.equal(selected.dataPackages[position].targetServer,selected.dataPackages[position-1].targetServer);
    }
    for (const row of previous) {
      const code = row.code.replace(/^(circa\.ewaste:circa(?:GreenPerks|RenewWorks|LoopCycle))L08PublicationPlan$/, '$1PublicationPlan');
      const step = steps(selected).find(candidate => candidate.code === code);
      assert.ok(step, row.code);
      assert.equal(step.targetServer,row.targetServer,row.code);
      if (row.runtimeTarget) assert.equal(step.targetRuntimeRole,options.getBindingContext().readRuntimeProperty(row.targetServer,['runtimeRole','code']));
    }
  }
});


test('no Kickoff Core data ships and every previous delivery and template member remains exact', () => {
  const shipped = path.join(projectRoot, 'modules/kickoffCore/data');
  assertNoKickoffCoreData();
  const original = path.join(evidence, '../fulfillment-communication/kickoffCore/data');
  const members = new Set();
  for(const section of Object.values(require(path.join(original,'manifest.json')).sections)) {
    for (const [name,pin] of Object.entries(section.files)) {
      members.add(name);
      assert.equal(createHash('sha256').update(fs.readFileSync(path.join(original,name))).digest('hex'),pin);
      assert(!fs.existsSync(path.join(shipped,name)));
    }
  }
  assert.equal(members.size,8);
});

/** In-memory generated persistence with insert and revision checks. */
function repository() {
  const rows = new Map();
  return {
    rows,
    get:async ({query})=>{
      const result = [...rows.values()].filter(row=>Object.entries(query).every(([key,value])=>row[key]===value));
      return { code:'SUC_FIND_00000', result:structuredClone(result), count:result.length };
    },
    save:async ({model,options})=>{
      assert.equal(options.insertOnly,true);
      assert(!rows.has(model.code));
      rows.set(model.code,structuredClone(model));
      return {code:'SUC_SAVE_00000',result:model};
    },
    update:async ({query,model})=>{
      const row=rows.get(query.code);
      assert.equal(row.tenant,query.tenant);
      assert.equal(row.revision,query.revision);
      Object.assign(row,model.$set);
      return {code:'SUC_UPD_00000',result:{matchedCount:1,modifiedCount:1}};
    }
  };
}

/** Keep the owner command, nAuth digest and discovery real. Replace login and generated persistence only. */
function operator(permission) {
  SERVICE.DefaultSecuredRequestPipelineService={hasPlatformFullAccess:()=>true,getAuthorizationView(request) {
          return { permissions: this.getGrantedPermissions(request), platform: this.hasPlatformFullAccess(request) };
      },
      getGrantedPermissions:()=>[permission],
    isPermissionGranted:value=>value===permission};
  return (body,loginId='admin')=>({tenant:'default',authData:{loginId,tenant:'default',entCode:'default',
    tokenType:'access',principalType:'human'},httpRequest:{body}});
}

test('Process discovers original resource pins and can withdraw just one channel without sending',async () => {
  await projection.resolve({projectRoot,frameworkRoot,environment:'kickoffLocal',server:'processServer'});
  const runtime=SERVICE.DefaultCommunicationRuntimeService;
  const owner=SERVICE.DefaultCommunicationTemplateReviewService;
  const input=operator('communication.template.manage');
  const parents=SERVICE.DefaultCommsTemplateService=repository();
  const versions=SERVICE.DefaultCommsTemplateVersionService=repository();
  const available=await owner.templates(input({action:'inspect'}));
  const original = require('./helpers/configuration').reviewedCommunicationTemplates();
  for(const row of original.versions) {
    const selection=row.templateCode+'/'+row.channel;
    assert(available.choices.some(item=>item.value===selection));
    const enable={action:'enable',selection};
    const {preview}=await owner.templates(input(enable));
    assert(preview);
    await assert.rejects(owner.templates(input({...enable,preview},'other')));
    await owner.templates(input({...enable,preview}));
    await assert.rejects(owner.templates(input({...enable,preview})));
    assert.equal(versions.rows.get(row.code).checksum,row.checksum);
  }
  const disable={action:'disable',selection:'WASTE_REVIEW_OUTCOME_V1/TELEGRAM'};
  const {preview}=await owner.templates(input(disable));
  await owner.templates(input({...disable,preview}));
  assert.deepEqual(parents.rows.get('WASTE_REVIEW_OUTCOME_V1').channels,['IN_APP']);
  const other={action:'disable',selection:'WASTE_REVIEW_OUTCOME_V1/IN_APP'};
  const close=await owner.templates(input(other));
  await owner.templates(input({...other,preview:close.preview}));
  const parent=parents.rows.get('WASTE_REVIEW_OUTCOME_V1');
  assert.equal(parent.status,'RETIRED');
  assert(NODICS.getModule('commsSchema').rawSchema.commsTemplate.definition.status.enum.includes(parent.status));
  const open={...other,action:'enable'};
  const confirm=await owner.templates(input(open));
  await owner.templates(input({...open,preview:confirm.preview}));
  assert.equal(parent.status,'ACTIVE');
  assert.deepEqual(parent.channels,['IN_APP']);
  assert.equal(versions.rows.size,3);
  const resources=SERVICE.DefaultCommunicationTemplateService;
  const deployed=resources.selections.bind(resources);
  const before=structuredClone([...versions.rows.values()]);
  const next=deployed(CONFIG.get('communication'),['eWaste']).find(item=>item.channel==='IN_APP');
  // Simulate a reviewed higher owner version without changing any source or old receipt.
  const realService=SERVICE.DefaultCommunicationTemplateService;
  SERVICE.DefaultCommunicationTemplateService=Object.assign(Object.create(realService),{
    selections:()=>[{...next,version:next.version+1,checksum:'e'.repeat(64)}]
  });
  try {
    assert.equal((await owner.templates(input(open))).preview,undefined);
    const held=await owner.templates(input(other));
    await owner.templates(input({...other,preview:held.preview}));
    const proposed=await owner.templates(input(open));
    assert(proposed.preview);
    await owner.templates(input({...open,preview:proposed.preview}));
    assert.equal(parent.currentVersion,next.version+1);
    assert.equal(versions.rows.size,4);
    const successor = versions.rows.get([next.code,next.version+1,next.locale,next.channel].join(':'));
    assert.equal(successor.checksum,'e'.repeat(64));
    const last=await owner.templates(input(other));
    await owner.templates(input({...other,preview:last.preview}));
    SERVICE.DefaultCommunicationTemplateService.selections=()=>[{...next,version:next.version+1,checksum:'f'.repeat(64)}];
    assert.equal((await owner.templates(input(open))).preview,undefined);
    for(const row of before) assert.deepEqual(versions.rows.get(row.code),row);
  } finally { SERVICE.DefaultCommunicationTemplateService=realService; }
  const sources=runtime.senderOptions(input({}),'intentSources').filter(name=>name!=='eWaste');
  assert(!SERVICE.DefaultCommunicationTemplateService.selections(CONFIG.get('communication'),sources)
    .some(row=>row.owner==='eWaste'));
});

test('Apparel imports only Store choices and honors reviewed changes, withdrawal and foreign-scope denial',async () => {
  const fixture=require(path.join(frameworkRoot,'nodics.foundation/modules/nData/nImport/import/test/helpers/releaseExecution'));
  fixture({modules:{},environment:'kickoffLocal'});
  const { DefaultDataInstallationService }=SERVICE;
  await projection.resolve({projectRoot,frameworkRoot,environment:'kickoffLocal',server:'commerceServer'});
  SERVICE.DefaultDataInstallationService=DefaultDataInstallationService;
  delete SERVICE.DefaultDataReleaseExecutionService;
  const owner=SERVICE.DefaultFulfillmentMethodReviewService;
  const input=operator('commerce.fulfillment.method.manage');
  const terms=SERVICE.DefaultFulfillmentCustomerMethodsService=repository();
  const store=require('../modules/agora.apparel/data/sample-v001/store/records/agoraApparelStoreData').record0;
  const data=require('../modules/agora.apparel/data/sample-v001/fulfillment/records/agoraApparelDeliveryData').catalogue;
  SERVICE.DefaultStoreSalesChannelService={store:async (scope,code)=>{
    assert.equal(code,store.code);assert.equal(scope.tenant,store.tenant);return {...store,revision:1};
  }};
  const context={...input({}),operation:'saveAll'};
  const source=require('../modules/agora.apparel/data/sample-v001/fulfillment/headers/agoraApparelDeliveryHeader').fulfillmentCore.apparelDelivery;
  const header={...source,options:{...source.options,moduleName:'fulfillmentCore'}};
  const importer=SERVICE.DefaultDataReleaseService;
  const load=req=>SERVICE.DefaultModelImportProcessService.loadRawSchema(req,{},{
    nextSuccess:()=>true,error:(_req,_res,error)=>{throw error;}
  });
  await assert.rejects(load({...context,header,dataModel:[data]}));
  let record;
  SERVICE.DefaultImportService={importSampleData:async run=>{
    run.importRun={runId:'delivery-import'};
    importer.bindOperationMetadataRun(run);
    const req={tenant:run.tenant,authData:{userGroups:header.options.userGroups},header,importRun:run.importRun,dataModel:data};
    await assert.rejects(load({...req,dataModel:{...data,promise:'Foreign'}}));
    await load(req);
    record=req.dataModel;
    return {validationOnly:false};
  }};
  const releaseCode='agora.apparel:agoraApparelDelivery';
  await importer.execute({...input({}),releaseRequest:{dataType:'sample',releaseCodes:[releaseCode],
    expectedReleases:{[releaseCode]:'0.0.0'}}});
  assert.equal(record.tenant,store.tenant);
  assert.equal(record.tenant,'default');
  assert.equal(record.code,'customerMethods:'+store.code);
  assert.equal(record.methods[0].price,'0.00');
  assert.equal(record.methods[0].currency,store.defaultCurrency);
  assert.equal(record.enterpriseCode,store.enterpriseRef.code);
  await assert.rejects(owner.prepareImportRows({...context,actorEnterprise:'another'},[data]));
  terms.rows.set(record.code,{...record,revision:1});
  const enable={action:'enable',storeCode:store.code,promise:'Tomorrow',returns:['STORE_RETURN']};
  const {preview}=await owner.delivery(input(enable));
  await assert.rejects(owner.delivery(input({...enable,preview,promise:'Today'})));
  await owner.delivery(input({...enable,preview}));
  await assert.rejects(owner.delivery(input({...enable,preview})));
  const read=()=>SERVICE.DefaultFulfillmentOperationService.customerMethods({...context,storeCode:store.code});
  assert.deepEqual((await read()).returnMethods.map(row=>row.code),['STORE_RETURN']);
  const disable={action:'disable',storeCode:store.code};
  const revoke=await owner.delivery(input(disable));
  await owner.delivery(input({...disable,preview:revoke.preview}));
  assert.deepEqual(await read(),{methods:[],returnMethods:[]});
  await assert.rejects(owner.prepareImportRows({...context,actorEnterprise:store.enterpriseRef.code},[data]));
});

/** Exercise the private first-use command without a network listener or an installed write. */
test('Store review keeps actor, tenant, original receipt, independent permissions and withdrawals',async () => {
  const framework = value => require(frameworkRoot + '/' + value);
  const auth = framework('nodics.foundation/modules/nAuth/src/service/identity/defaultRuntimeReceiverApprovalService');
  const order = { ...framework('nodics.commerce/modules/checkout/modules/order/src/service/defaultOrderReviewPolicyService') };
  const bidding = { ...framework('nodics.commerce/modules/bidding/src/service/defaultBiddingStorePolicyService') };
  const original = { decisions:{ DISPUTE:{ stores:[{storeCode:'retained'}],applicationStores:[] } } };
  order.read = async () => structuredClone(original);
  bidding.originalStores = async () => ({});
  const placement = { publication:'OPERATIONAL',server:'storeServer',environment:'local',project:'project' };
  const permission = new Set(['commerce.dispute.review','commerce.bid.manage']);
  const input = (body, loginId='operator') => ({ tenant:'test', authData:{tenant:'test',entCode:'shop',loginId,
    principalType:'human',tokenType:'access'},httpRequest:{ body } });
  const repository = owner => {
    let row;
    return {
      get: async input => {
        owner.selectionRead(input);
        const result = row?.code === input.query.code ? [structuredClone(row)] : [];
        return { code:'SUC_FIND_00000', count:result.length,result };
      },
      save: async input => {
        owner.selectionSave(input);
        assert(input.options.insertOnly && !row);
        row=structuredClone(input.model);
        return {code:'SUC_SAVE_00000',result:row};
      },
      update: async input => {
        owner.selectionUpdate(input);
        assert.equal(input.query.revision,row.revision);
        Object.assign(row,input.model.$set);
        return {code:'SUC_UPD_00000',result:{matchedCount:1,modifiedCount:1}};
      },
    };
  };
  const service = {
    DefaultOrderReviewSelectionService:repository(order), DefaultBiddingStoreSelectionService:repository(bidding),
    DefaultRuntimeReceiverApprovalService:{...auth,fail(){throw Error('refused');}},
    DefaultOrderReviewAdmissionService:{placement:()=>placement, fail(){throw Error('refused');}},
    DefaultIdentityGovernanceService:{getSystemAuthData:()=>({})},
    DefaultSecuredRequestPipelineService:{getAuthorizationView(request) {
            return { permissions: this.getGrantedPermissions(request), platform: this.hasPlatformFullAccess(request) };
        },
        getGrantedPermissions:()=>[...permission],hasPlatformFullAccess:()=>true,
      isPermissionGranted:key=>permission.has(key)},
    DefaultModuleService:{isLocalModuleActive:()=>true},
    DefaultStoreSalesChannelService:{store:async(_,code)=>({code,enterpriseCode:'shop',revision:2}),
      discoverSources:()=>[{applicationCode:'app'}]},
    DefaultStoreContextService:{activeMerchantStore:(_,row)=>row},
    DefaultBiddingService:{fail:()=>{throw Error('refused');}},
  };
  const prior = {SERVICE:global.SERVICE,CONFIG:global.CONFIG,NODICS:global.NODICS};
  try {
    global.SERVICE=service;
    global.NODICS={getEnvironmentName:()=>placement.project,getServerName:()=>placement.server,
      getSelectedEnvironmentName:()=>placement.environment};
    global.CONFIG={get:key=>({runtimeRole:{code:'COMMERCE',publication:placement.publication},
      bidding:{orderCodePrefix:'BID_ORDER_'}}[key])};
    const choice={storeCode:'store',applicationCode:'app',action:'enable'};
    assert.throws(()=>order.selectionSave({}));
    assert.throws(()=>order.scope(input(choice), ['DISPUTE']), /refused/);
    assert.throws(()=>bidding.scope(input(choice)), /refused/);
    await assert.rejects(order.reviewStore(input(choice),'refund'), /refused/);
    // A dedicated administrator must still prove Store ownership on reads and withdrawals.
    const security=service.DefaultSecuredRequestPipelineService;
    security.hasPlatformFullAccess=()=>false;
    security.getEffectiveUserGroupCodes=groups=>groups;
    NODICS.getActiveEnterprises=()=>['shop','sibling'];
    NODICS.getTenantForEnterprise=()=> 'test';
    const scoped = (action, enterprise='shop') => {
      const request=input({...choice,action});
      Object.assign(request.authData,{entCode:enterprise,userGroups:['adminGroup'],authenticationMethod:'PASSWORD'});
      return request;
    };
    for (const action of ['inspect','enable','disable']) {
      await assert.rejects(order.reviewStore(scoped(action,'sibling'),'dispute'), /refused/);
    }
    assert((await order.reviewStore(scoped('inspect'),'dispute')).details);
    const refundRequest=scoped('enable');
    await assert.rejects(order.reviewStore(refundRequest,'refund'), /refused/);
    permission.add('commerce.refund.execute');
    const refund=await order.reviewStore(refundRequest,'refund');
    assert(refund.preview);
    permission.delete('commerce.refund.execute');
    refundRequest.httpRequest.body.preview=refund.preview;
    await assert.rejects(order.reviewStore(refundRequest,'refund'), /refused/);
    permission.add('commerce.refund.execute');
    await order.reviewStore(refundRequest,'refund');
    const stopRefund=scoped('disable');
    stopRefund.httpRequest.body.preview=(await order.reviewStore(stopRefund,'refund')).preview;
    await order.reviewStore(stopRefund,'refund');
    permission.delete('commerce.refund.execute');
    security.hasPlatformFullAccess=()=>true;
    service.DefaultOrderReviewSelectionService=repository(order);
    const {preview}=await order.reviewStore(input(choice),'dispute');
    assert.match(preview,/^[a-f0-9]{64}$/);
    await assert.rejects(order.reviewStore(input({...choice,preview},'other'),'dispute'));
    await assert.rejects(order.reviewStore({...input({...choice,preview}),tenant:'other'},'dispute'));
    await order.reviewStore(input({...choice,preview}),'dispute');
    await assert.rejects(order.reviewStore(input({...choice,preview}),'dispute'));
    const read=async()=> (await order.firstUse(input({}),'DISPUTE',{})).policy;
    assert.equal((await read()).storeCodes.retained,true);
    assert.deepEqual((await read()).applicationStores,[{storeCode:'store',applicationCode:'app'}]);
    const withdraw = { ...choice, action:'disable' };
    const held=await order.reviewStore(input(withdraw),'dispute');
    await order.reviewStore(input({...withdraw,preview:held.preview}),'dispute');
    assert.deepEqual((await read()).applicationStores,[]);
    assert.equal((await read()).storeCodes.retained,true);
    original.decisions.DISPUTE.stores=[];
    await assert.rejects(read());
    bidding.jurisdiction=async()=> 'UAE';
    const bid={action:'enable',storeCode:'store',currency:'POINTS',taxRootCode:'points',allowOwnerReference:false};
    const terms=await bidding.reviewStore(input(bid));
    await assert.rejects(bidding.reviewStore(input({...bid,preview:terms.preview,allowOwnerReference:true})));
    await bidding.reviewStore(input({...bid,preview:terms.preview}));
    const approved=(await bidding.stores(input({}))).store;
    assert.equal(approved.allowOwnerReference,false);
    assert.equal(approved.orderCodePrefix,'BID_ORDER_');
    const previousConfig=global.CONFIG.get;
    global.CONFIG.get=key=>key==='bidding'?{orderCodePrefix:'NEW_BID_'}:previousConfig(key);
    const amended={...bid,allowOwnerReference:true};
    const changed=await bidding.reviewStore(input(amended));
    await bidding.reviewStore(input({...amended,preview:changed.preview}));
    const updated=(await bidding.stores(input({}))).store;
    assert.equal(updated.allowOwnerReference,true);
    assert.equal(updated.orderCodePrefix,approved.orderCodePrefix);
    const revoke={action:'disable',storeCode:'store'};
    const confirmed=await bidding.reviewStore(input(revoke));
    await bidding.reviewStore(input({...revoke,preview:confirmed.preview}));
    assert.deepEqual(await bidding.stores(input({})),{});
    permission.delete('commerce.bid.manage');
    await assert.rejects(bidding.reviewStore(input(bid)));
  } finally {Object.assign(global,prior);}
});

test('Apparel content preserves the lifecycle description without granting appeal eligibility', () => {
  const file = 'sample-v001/content/records/agoraApparelSharedComponentData.js';
  const current = path.join(projectRoot, 'modules/agora.apparel/data');
  const previous = fs.readFileSync(path.join(evidence, 'agora.apparel/data', file), 'utf8');
  const component = fs.readFileSync(path.join(current, file), 'utf8');
  assert.equal(createHash('sha256').update(previous).digest('hex'), '17358afc44ed74b62a1971ff42b7890d25685dcbb8756268961dec0b28ad5b9a');
  const panel = source => Object.values(require(source)).find(row => row.code === 'agoraOrderLifecyclePanel');
  const expected = structuredClone(panel(path.join(evidence, 'agora.apparel/data', file)));
  assert.equal(expected.properties.appealSupportedByPolicy, true);
  delete expected.properties.appealSupportedByPolicy;
  assert.deepEqual(panel(path.join(current, file)), expected);
  assert.equal(createHash('sha256').update(component).digest('hex'),
    require(path.join(current, 'manifest.json')).sections.agoraApparelContentCatalog.files[file]);
});

test('retired Axis decisions are replay evidence only and the optional role never assigns people', async () => {
  const prior = path.join(evidence, '..', 'axis-administration');
  const retired = ["locationPublicSurface","circaRuntimeEnterpriseLookup","circaRuntimeCustomerEvidence","orderReviewOriginPolicy","orderStagedReviewOriginPolicy","dedicatedOrderReviewOriginPolicy","dedicatedOrderStagedReviewOriginPolicy","auctionStorePolicy","auctionNegotiationTerms","auctionPublicationStorePolicy","loyaltyCreditSourceApprovals","dedicatedCutoverOperatorAssignments","dedicatedCutoverOperatorGroups","dedicatedCutoverOperatorAuthority"];
  const referenced = new Set();
  for (const name of ['kickoffCore','circa.ewaste']) {
    const archived = path.join(prior,name,'data');
    const shipping = path.join(projectRoot,'modules',name,'data');
    if (name === 'kickoffCore') assertNoKickoffCoreData();
    const active = name === 'kickoffCore' ? {} : require(path.join(shipping, 'manifest.json')).sections;
    for (const [key, section] of Object.entries(require(path.join(archived,'manifest.json')).sections)) {
      if (!retired.includes(key)) continue;
      referenced.add(key);
      assert.equal(active[key],undefined,key);
      for(const [file,digest] of Object.entries(section.files)) {
        assert.equal(createHash('sha256').update(fs.readFileSync(path.join(archived,file))).digest('hex'),digest);
        assert(!fs.existsSync(path.join(shipping,file)),file);
      }
    }
  }
  assert.deepEqual([...referenced].sort(),retired.sort());
  await projection.resolve({projectRoot,frameworkRoot,environment:'kickoffLocal',server:'platformServer'});
  const data = SERVICE.DefaultDataReleaseService;
  const release = data.discoverManifestRelease({moduleName:'order',sectionCode:'reviewAdministration'},'init');
  assert.equal(data.validateDestination(release),true);
  assert.equal(release.selectionPolicy,'EXPLICIT');
  assert.deepEqual(release.environmentScope,['LOCAL']);
  assert.equal(release.version,'0.0.0');
  assert.deepEqual(data.releaseDestinationTargets(release).map(row=>row.schemaName),['userGroup','enterpriseRole']);
  const src=path.join(NODICS.getRawModule('order').path,'data/init-v001/records/identity');
  const row = part=>require(path.join(src,'orderReviewAdministration'+part+'Data.js')).record0;
  const before = require(path.join(prior,'kickoffCore/data/init-v001/dedicated-cutover-operator/assignments/profileReferenceRoleAssignments.json'));
  assert.deepEqual(row('Group').permissions,before.permissions.filter(code => code !== 'import.sample.run'));
  assert.deepEqual(row('Group').permissions,['commerce.dispute.review','commerce.refund.execute']);
  assert.deepEqual(release.prerequisites.map(item => item.moduleName),['profile','order']);
  assert.deepEqual(row('Role').groupCodes,[row('Group').code]);
  assert.deepEqual(row('Role').assignmentPermissions,['identity.migration.apply']);
  assert.equal(row('Role').ownerModule,'order');
  assert(!JSON.stringify(row('Role')).includes('kickoff'));
});

test('each active decision workspace matches its exact signed route, role and permission', async () => {
  const receivers = {
    platformServer:{profile:['lookup','evidence']},
    processServer:{commsSchema:['templates']},
    commerceServer:{fulfillmentCore:['delivery'],order:['dispute','refund'],bidding:['bids'],loyaltyWallet:['credit']},
    commerceStagedServer:{order:['dispute'],bidding:['bids']},
    wasteServer:{locationMap:['surface']},
  };
  for(const [server,owners] of Object.entries(receivers)) {
    await projection.resolve({projectRoot,frameworkRoot,environment:'kickoffLocal',server});
    const role=CONFIG.get('runtimeRole');
    if(role.publication==='STAGED') {
      const sales=SERVICE.DefaultStoreSalesChannelService;
      assert.throws(()=>sales.discoverSources());
      assert(sales.applicationSources().some(source=>source.applicationCode==='CIRCA_EWASTE'));
    }
    for(const [name,expected] of Object.entries(owners)) {
      const moduleName=name==='loyaltyWallet'?'loyaltyApi':name==='commsSchema'?'commsApi':name;
      const api=NODICS.getRawModule(moduleName);
      await SERVICE.DefaultFrameworkInitializerService.loadControllers(api);
      const definition=require(path.join(api.path,'src/router/routers.js'))[moduleName].reviewSettings;
      const service=name==='commsSchema'?SERVICE.DefaultCommsSchemaAccessBackofficeCapabilityService:SERVICE['Default'+name[0].toUpperCase()+name.slice(1)+'BackofficeCapabilityService'];
      const capability=await service.getCapability();
      const registry=require(path.join(frameworkRoot,'nodics.platform/modules/backoffice/src/service/contract/defaultBackofficeContractService'));
      assert(registry.validateBackofficeMetadata(capability));
      const items=capability.navigation.filter(x=>x.backendWorkspace?.workspaceCode?.startsWith(name+'.review.'));
      assert.deepEqual(items.map(x=>x.backendWorkspace.viewCode),expected);
      for(const item of items) {
        const {viewCode,ownerSelector}=item.backendWorkspace;
        assert.deepEqual(ownerSelector,{runtimeRoleCode:role.code,publicationRole:role.publication});
        const route=definition[viewCode];
        assert.deepEqual(item.requiredPermissions,[route.permission,
          ...(viewCode==='refund'?['commerce.dispute.review']:[])]);
        assert.equal(route.method,'POST');
        assert.equal(route.key,'/administration/review/'+viewCode);
        assert.equal(route.secured,true);
        assert.equal(route.requestPrivacy.sensitive,true);
        assert.equal(route.cache.enabled,false);
        assert.deepEqual(route.authTokenTypes,['access']);
        assert.equal(CONFIG.get('apiExposure').categories[route.apiExposure].enabled,true);
        const fn=CONTROLLER[route.controller][viewCode];
        assert.equal(typeof fn,'function');
        await assert.rejects(async()=>fn({tenant:'default',authData:{principalType:'service'}}));
      }
    }
  }
});
