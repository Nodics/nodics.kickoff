/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/**
 * @module test/ownerDelegations
 * @description Exercises exact operator decisions in six domains against in-memory receiver stores.
 * @layer test
 * @owner nodics.kickoff
 * @override Extend the expected placements when a local owner or role changes. Never enroll a real tenant here.
 */
const assert = require("node:assert/strict");
const path = require("node:path");
const test = require("node:test");
const { frameworkRoot } = require("./helpers/configuration");
const projectRoot = path.resolve(__dirname, "..");
const projection = require(path.join(frameworkRoot,
  "nodics.foundation/modules/nConfig/src/service/defaultDeploymentConfigurationProjectionService"));
const contracts = require(path.join(frameworkRoot,
  "nodics.platform/modules/backoffice/src/service/contract/defaultBackofficeContractService"));
const controls = new Map();
const historical = new Map();

/** Use in-memory persistence with nAuth's owner guards. Profile, Store and rollout evidence are fixtures. */
function storage(owner, prefix) {
  const get = (store, reader=owner) => input => {
    if(reader===owner) owner.guardRead(input);
    else reader.guardSettingRead(input);
    const row = store.get(input.query.code);
    return { code: "SUC_FIND_00000", count: row ? 1 : 0, result: row ? [structuredClone(row)] : [] };
  };
  SERVICE["Default" + prefix + "RuntimeReceiverApprovalService"] = { get: get(historical) };
  SERVICE["Default" + prefix + "DelegationControlService"] = {
    get: get(controls),
    save(input) {
      owner.guardSave(input);
      assert.equal(input.options.insertOnly, true);
      assert(!controls.has(input.model.code));
      controls.set(input.model.code, structuredClone(input.model));
      return { code: "SUC_SAVE_00000", result: structuredClone(input.model) };
    },
    update(input) {
      owner.guardUpdate(input);
      const row = controls.get(input.query.code);
      assert.equal(row.revision, input.query.revision);
      Object.assign(row, input.model.$set);
      return { code: "SUC_UPD_00000", result: { acknowledged: true, matchedCount: 1, modifiedCount: 1 } };
    },
  };
  const reader=prefix==="CommsSchema" ? SERVICE.DefaultCommunicationRuntimeService : SERVICE.DefaultEngagementCapabilityActivationService;
  if (["CommsSchema","CustomerReview","CustomerFeedback"].includes(prefix)) {
    SERVICE["Default"+prefix+"OperationControlService"]={
      ...SERVICE["Default"+prefix+"DelegationControlService"], get:get(controls,reader)
    };
  }
}

function history(request, name, scopeCode, entries, revoked = false) {
  const owner = SERVICE.DefaultRuntimeReceiverApprovalService;
  const tenant = request.tenant, { code, receiver } = owner.scope(tenant, name, scopeCode);
  const source = { moduleName: "sample", releaseCode: "sample:original", version: "0.0.0", checksum: "a".repeat(64) };
  historical.set(code, { code, tenant, receiver, entries, scopeCode, digest: owner.digest(entries), adoptedBy: "operator",
    status: revoked ? "REVOKED" : "APPROVED", active: !revoked, adoptionSource: source,
    ...(revoked ? { revokedBy: "reviewer", revocationSource: source } : {}) });
}



const { reviewedReceiverApproval } = require("./helpers/configuration");
const folders = {
  workflow: "nodics.process/modules/workflow",
  copilotKnowledge: "nodics.copilot/modules/copilotKnowledge",
  commsSchema: "nodics.communication/modules/commsApi",
  customerReview: "nodics.engagement/modules/engagementApi",
  customerFeedback: "nodics.engagement/modules/engagementApi",
  pricing: "nodics.commerce/modules/baseCommerce/modules/pricing",
  product: "nodics.commerce/modules/baseCommerce/modules/product",
  promotion: "nodics.commerce/modules/baseCommerce/modules/promotion",
  digitalCore: "nodics.commerce/modules/digitalCommerce/modules/digitalCore",
  loyaltyWallet: "nodics.loyalty/modules/loyaltyApi",
  eWaste: "nodics.accelerators/modules/waste/modules/eWaste"
};

function admin(name, operation, tenant="default") {
  const folder = path.join(frameworkRoot, folders[name], "src");
  const api = path.basename(folders[name]);
  const routes = require(path.join(folder, "router/routers"))[api];
  const route = operation ? routes[name+"Participation"].change : routes.delegations.reviewDelegation;
  assert.equal(route.secured,true);
  assert.deepEqual(route.authTokenTypes,["access"]);
  const controller = require(path.join(folder,"controller","d"+route.controller.slice(1)));
  global.CONTROLLER ||= {};
  global.CONTROLLER[route.controller] = controller;
  const request = { tenant, authData:{tenant, entCode:"default",tokenType:"access",
    principalType:"human", loginId:"user", userGroups:["adminGroup"],
    permissions:[route.permission,"profile.enterpriseAccess.assign","import.sample.run"]} };
  const call = body => new Promise((resolve,reject)=>{
    const dispatcher=SERVICE.DefaultRequestHandlerPipelineService;
    dispatcher.handleRequest.call({...dispatcher,LOG:{debug(){}}},{...request,router:operation && !body ? routes[name+"Participation"].read : route,
      httpRequest:{body,params:{operation}}}, {}, {
      nextSuccess: (_,result)=>resolve(result.success.data), error:(_,__,err)=>reject(err)
    });
  });
  return {call,request};
}

test("Axis recreates only explicitly chosen responsibilities on each exact receiver and preserves historical withdrawals",async()=>{
  let decisions=0;
  const providers={product:"Product",digitalCore:"DigitalCommerce",pricing:"Pricing",promotion:"Promotion",
    loyaltyWallet:"LoyaltyWallet",eWaste:"EWaste"};
  for(const [server,sections] of [
    ["commerceServer",["commercePricingBundleInspection","commerceReceiverApprovals"]],
    ["commerceStagedServer",["commerceStagedProductBundleInspection","commerceStagedReceiverApprovals"]],
    ["wasteServer",["wasteDigitalOwnershipServicePrincipals","wasteReceiverApprovals"]]
  ]) {
    await projection.resolve({projectRoot,frameworkRoot,environment:"kickoffLocal",server});
    const auth=SERVICE.DefaultRuntimeReceiverApprovalService;
    const owner=SERVICE.DefaultRuntimeDelegationService;
    const known=new Set(["GREENPERKS_ONLINE","GREENPERKS_RETAIL","RENEWWORKS_REPAIR_REUSE","LOOPCYCLE_RECYCLING"]);
    SERVICE.DefaultEnterpriseProviderService={resolveEnterpriseTenant: async code=>known.has(code)?"default":"other"};
    const roots=["circaPointsPriceBook"];
    SERVICE.DefaultPublicationDeliverySelectionService={
      read:async()=>({revision:1,stores:[{storeCode:"circaMainStore",status:"ACTIVE",enterpriseCode:"GREENPERKS_ONLINE"}]}),
      resolve:async()=>({adopted:true,selected:true,rootCodes:roots,revision:1})
    };
    NODICS.getInternalAuthToken=()=>"fixture";
    SERVICE.DefaultModuleService.invokeModule=async call=>{
      assert.equal(call.apiName,"/internal/stores/placement");
      assert.equal(call.secureTransport.required,true);
      return {contractVersion:2,tenant:"default",store:{code:"circaMainStore",status:"ACTIVE",active:true,revision:1,
        enterpriseCode:"GREENPERKS_ONLINE",catalogVersion:"circaStaged"}};
    };
    const rows=[];
    for(const section of sections){
      for (const policy of reviewedReceiverApproval(section,CONFIG.get("runtimeRole").code).policies){
        const {moduleName:name,scopeCode:scope,entries}=policy;
        storage(auth,name[0].toUpperCase()+name.slice(1));
        const navigation=SERVICE["Default"+providers[name]+"BackofficeCapabilityService"].getCapability().navigation
          .filter(x=>x.backendWorkspace?.workspaceCode===name+".delegations");
        assert.equal(navigation.length,1,name);
        assert(contracts.validateNavigation(navigation));
        const {request,call}=admin(name);
        const {actions}=await call({list:true});
        const inspect=()=>auth.open(request,name,scope,{requireAdopted:true});
        await assert.rejects(inspect());
        const options=actions.filter(row=>row.scope===scope);
        assert(options.length,scope);
        const original=request.authData.permissions;
        request.authData.permissions=[];
        await assert.rejects(call({list:true}));
        request.authData.permissions=original;
        for(const entry of entries){
          const spec=owner.definition(name).actions.filter(row=>row.scope===scope);
          for(const option of spec){
            if(option.permissions && !entry.permissions.includes(option.permissions[0])) continue;
            if(option.phases && !entry.phases.includes(option.phases[0])) continue;
            if(option.kinds && !entry.kinds.includes(option.kinds[0])) continue;
            if(option.callerModule && owner.caller("default",option).serverCode!==entry.serverCode) continue;
            const input={action:option.id,add:true,...(option.enterprise?{target:entry.enterpriseCode}:option.resolve?{target:entry.storeCode}:{})};
            await assert.rejects(call({...input,phase:"publish"}));
            if(option.enterprise) await assert.rejects(call({...input,target:"outside"}));
            if(option.resolve) await assert.rejects(call({...input,target:"differentStore"}));
            const {preview}=await call(input);
            const save=()=>call({...input,reason:"Reviewed",preview});
            if(scope==="automaticBundleListing"){
              roots.push("unexpectedBook");
              await assert.rejects(save());
              roots.pop();
            }
            await save();
            await assert.rejects(save());
          }
        }
        const proof=await inspect();
        const signedOnly = await auth.open({authData:request.authData},name,scope,{requireAdopted:true});
        assert.deepEqual(signedOnly.entries,entries);
        await auth.assertCurrent(signedOnly);
        assert.deepEqual(proof.entries,entries,scope);
        assert.equal(auth.digest(proof.entries),policy.digest);
        rows.push({proof,inspect,call,request,name,scope,entries,action:options[0].id});
        decisions++;
      }
    }
    for(const row of rows) {
      const {proof,inspect,call,request,name,scope,entries,action}=row;
      await auth.assertCurrent(proof);
      const {grants}=await call({action});
      for(const {id:withdraw} of grants){
        const {preview}=await call({action,withdraw});
        await call({action,withdraw,preview,reason:"Withdraw just the reviewed effect"});
        await assert.rejects(auth.assertCurrent(proof));
      }
      await assert.rejects(inspect());
      // Simulate a deployment upgraded with an adopted receipt and no new decisions yet.
      const key = auth.scope(request.tenant,name,scope).code;
      controls.delete("operation-" + auth.digest([key, null]));
      history(request,name,scope,entries);
      const baseline=structuredClone(historical.get(key));
      const adopted=await inspect();
      assert.deepEqual(adopted.entries,entries);
      const removals=await call({action});
      const withdraw=removals.grants[0].id;
      const {preview}=await call({action,withdraw});
      const updated=await call({action,withdraw,preview,reason:"Withdraw from adopted scope"});
      assert.deepEqual(updated.grants,removals.grants.slice(1));
      assert.deepEqual(historical.get(key),baseline);
      await assert.rejects(auth.assertCurrent(adopted));
      history(request,name,scope,entries,true);
      await assert.rejects(call({action}));
      await assert.rejects(inspect());
    }
  }
  assert.equal(decisions,15);
});

/** Reproduce the historical choices through actual signed routes against detached storage. */
test("Workflow, Knowledge and Communication require separate explicit grants and preserve withdrawals",async()=>{
  controls.clear();
  historical.clear();
  for(const [server,sections] of [
    ["wasteServer",["wasteKnowledgeSourceRefreshApproval"]],
    ["processServer",["processWasteKnowledgeRefreshApproval","processCommunicationApprovals","dedicatedProcessCommunicationApprovals"]]
  ]){
    await projection.resolve({projectRoot,frameworkRoot,environment:"kickoffLocal",server});
    const auth=SERVICE.DefaultRuntimeReceiverApprovalService;
    const context={enterprise:"default",tenant:"default",actor:"user",channel:"EMPLOYEE"};
    let digest="a".repeat(64);
    if(server==="wasteServer"){
      SERVICE.DefaultEnterpriseProviderService={loadEnterprise:async()=>({active:true,code:"default",tenant:{code:"default",active:true}})};
      SERVICE.DefaultCopilotKnowledgeDefinitionService.migratedConfiguration=async(_,config)=>({
        ...config,knowledge:{...config.knowledge,groups:{enabled:false}}
      });
      SERVICE.DefaultCopilotKnowledgeRuntimeService.securityContext=()=>context;
      SERVICE.DefaultCopilotKnowledgeRuntimeService.registry=()=>({sources:[
        {code:"circa-published-customer-policies-native",enabled:true,sourceType:"README",sourcePolicyDigest:digest}
      ]});
      SERVICE.DefaultCopilotPolicyService={hasPermission:()=>true,decideSourceAccess:()=>({allowed:true})};
    }
    for(const section of sections){
      const archived=reviewedReceiverApproval(section);
      for(const tenant of archived.tenants??[archived.tenant]){
        if(tenant!=="default") CONFIG.setProperties(structuredClone(CONFIG.getProperties()),tenant);
        for(const {moduleName:name,scopeCode:scope,entries} of archived.policies){
          const title=name[0].toUpperCase()+name.slice(1);
          storage(auth,title);
          assert(contracts.validateNavigation(SERVICE.DefaultRuntimeDelegationService.navigation(name)));
          const {call,request}=admin(name,undefined,tenant);
          const inspect=()=>auth.open(request,name,scope,{requireAdopted:true});
          await assert.rejects(inspect());
          const {actions}=await call({list:true});
          const choice=actions.find(a=>a.scope===scope);
          const action=choice.id;
          if(scope==="verificationSources")assert.deepEqual(choice.options,["profile"]);
          if(scope==="intentSources")assert(choice.options.includes("bidding"));
          if(name==="workflow")assert.deepEqual(choice.options,["copilotKnowledge.refreshKnowledge:wasteServer"]);
          await assert.rejects(call({action,add:true,target:"other",...(choice.versioned?{version:1}:{})}));
          for(const entry of entries){
            const target=entry.actionKey?entry.actionKey+":"+entry.targetAuthority.server:entry.sourceCode??entry;
            const add={action,add:true,target,...(entry.version?{version:entry.version}:{})};
            if(entry.version)await assert.rejects(call({...add,version:0}));
            const review=await call(add);
            assert.deepEqual(review.selected,[entry]);
            const save=()=>call({...add,preview:review.preview,reason:"Owner selection"});
            if(entry.version){
              digest="b".repeat(64);
              await assert.rejects(save());
              digest="a".repeat(64);
            }
            await save();
            await assert.rejects(save());
          }
          const proof=await inspect();
          assert.deepEqual(proof.entries,entries);
          if(name==="commsSchema"){
            const delivery=SERVICE.DefaultCommunicationRuntimeService;
            await assert.rejects(delivery.sourceApproval(request,"bidding",scope));
            await (await delivery.sourceApproval(request,"profile",scope))();
          }else if(name==="copilotKnowledge"){
            const service=SERVICE.DefaultCopilotKnowledgeWorkflowService, first=entries[0];
            assert.throws(()=>service.ownedAssignments(proof,{runtimeScope:{...first,serverCode:"other"}},context));
            assert.throws(()=>service.source({instance:{...first,version:2,context:{sourceCode:first.sourceCode,expectedPolicyDigest:digest}}},
              context,CONFIG.get("copilot"),name,entries));
          }
          if(name==="copilotKnowledge"){
            const foreign=admin(name);
            foreign.request.authData.entCode="sibling";
            assert.deepEqual((await foreign.call({action})).grants,[]);
            await assert.rejects(foreign.call({action,withdraw:auth.digest(entries[0])}));
          }
          const current=await call({action});
          for(const row of current.grants){
            const remove={action,withdraw:row.id};
            const {preview}=await call(remove);
            const result=await call({...remove,preview,reason:"Withdraw"});
            if(result.grants.length)assert.deepEqual((await inspect()).entries,result.grants.map(x=>x.entry));
          }
          await assert.rejects(inspect());
          await assert.rejects(auth.assertCurrent(proof,request,name,scope));
          if(name==="workflow") assert.deepEqual((await auth.open(request,name,scope)).entries,[]);
          history(request,name,scope,entries,true);
          await assert.rejects(call({action}));
        }
      }
    }
  }
});

test("each audience and channel stays private to its receiver and tenant on first use, update and withdrawal", async()=>{
  controls.clear();
  historical.clear();
  await projection.resolve({projectRoot,frameworkRoot,environment:"kickoffLocal",server:"processServer"});
  const auth=SERVICE.DefaultRuntimeReceiverApprovalService;
  const delivery=SERVICE.DefaultCommunicationRuntimeService;
  const audience=SERVICE.DefaultEngagementCapabilityActivationService;
  const operations={publicActivation:"public",signedActivation:"signed",employeeSmtpDelivery:"smtp",telegramOutboundDelivery:"telegram"};
  let decisions=0;
  for(const section of ["processEngagementActivationApprovals","dedicatedProcessEngagementActivationApprovals",
    "processCommunicationDeliverySelections","dedicatedProcessCommunicationDeliverySelections"]){
    const archived=reviewedReceiverApproval(section);
    for(const tenant of archived.tenants??[archived.tenant]){
      if(tenant!=="default") CONFIG.setProperties(structuredClone(CONFIG.getProperties()),tenant);
      for(const {moduleName:name,scopeCode:scope,entries} of archived.policies){
        const title=name[0].toUpperCase()+name.slice(1);
        storage(auth,title);
        const operation=operations[scope];
        const {request,call}=admin(name,operation,tenant);
        const channel=operation==="telegram"?"TELEGRAM":"EMAIL";
        const enabled=async()=>{
          if(name==="commsSchema"){
            const value=await delivery.channelSelection(tenant,CONFIG.get("communication",tenant),channel);
            if(value)assert.deepEqual(value,operation==="telegram"?{type:"TELEGRAM",credentialReferences:[entries[0].credentialReference]}:entries[0]);
            return Boolean(value);
          }
          const action=name==="customerReview"?"listReviews":"submitFeedback";
          const publicRequest={tenant,entCode:"default",enterprise:{code:"default",tenant:{code:tenant}},
            router:{secured:false,apiExposure:"engagementPublic",operation:action}};
          return operation==="public"?audience.enabled(publicRequest,name,action):audience.enabled(request,name);
        };
        const off=await call();
        assert.equal(off.enabled,false);
        assert.equal(await enabled(),false);
        const body={expectedCode:off.expectedCode,expectedRevision:0,enabled:true,reason:"Reviewed",
          ...(name==="commsSchema"?{selection:operation==="telegram"?entries[0].credentialReference:"employeeMail"}:{})};
        const permissions=request.authData.permissions;
        request.authData.permissions=[];
        await assert.rejects(call(body));
        request.authData.permissions=permissions;
        const on=await call(body);
        assert.equal(on.enabled,true);
        assert.equal(await enabled(),true);
        await assert.rejects(call(body));
        if(name==="commsSchema"){
          assert.equal(await delivery.channelSelection(tenant,{providers:{[channel]:false}},channel),false);
          const alternate={type:"OTHER"};
          await assert.rejects(delivery.channelSelection(tenant,{providers:{[channel]:alternate}},channel),/COMMUNICATION_DELIVERY_SELECTION_INVALID/);
          const sandbox={type:channel==="EMAIL"?"SMTP":"TELEGRAM",sandboxOnly:true};
          await assert.rejects(delivery.channelSelection(tenant,{providers:{[channel]:sandbox}},channel),/COMMUNICATION_DELIVERY_SELECTION_INVALID/);
        }
        else assert.equal(await audience.enabled(request,name,undefined,false),false);
        await call({...body,expectedRevision:1,enabled:false});
        assert.equal((await call()).enabled,false);
        if(name==="commsSchema"){
          await assert.rejects(enabled());
          await assert.rejects(delivery.channelSelection(tenant,{providers:{[channel]:{type:"OTHER"}}},channel));
        }
        else assert.equal(await enabled(),false);
        history(request,name,scope,entries,true);
        await assert.rejects(call({...body,expectedRevision:2}));
        decisions++;
      }
    }
  }
  assert.equal(decisions,30);
});
