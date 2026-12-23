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
    permissions:[route.permission]} };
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
  const exercised = new Set();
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
    NODICS.getActiveEnterprises=()=>[...known,"default"];
    NODICS.getTenantForEnterprise=code=>known.has(code)||code==="default"?"default":"other";
    SERVICE.DefaultEnterpriseProviderService={resolveEnterpriseTenant: async code=>known.has(code)?"default":"other"};
    const roots=["circaPointsPriceBook"];
    let revision = 1;
    SERVICE.DefaultPublicationDeliverySelectionService={
      read:async()=>({revision,stores:[{storeCode:"circaMainStore",status:"ACTIVE",enterpriseCode:"GREENPERKS_ONLINE"}]}),
      resolve:async()=>({adopted:true,selected:true,rootCodes:roots,revision})
    };
    NODICS.getInternalAuthToken=()=>"fixture";
    SERVICE.DefaultModuleService.invokeModule=async call=>{
      assert.equal(call.apiName,"/internal/stores/placement");
      assert.equal(call.secureTransport.required,true);
      return {contractVersion:2,tenant:"default",store:{code:"circaMainStore",status:"ACTIVE",active:true,revision,
        enterpriseCode:"GREENPERKS_ONLINE",catalogVersion:"circaStaged"}};
    };
    if (server === "commerceServer" || server === "wasteServer") {
      const graph = SERVICE.DefaultDeploymentModuleOwnershipService;
      const name = server === "commerceServer" ? "digitalCore" : "eWaste";
      const actions = owner.definition(name).actions.filter(action => action.callerOperation);
      assert.equal(actions.length, name === "digitalCore" ? 7 : 3);
      const topology = graph.runtimeTopology;
      for (const action of actions) {
        const { caller, placement } = graph.operationCaller(name, action.callerOperation, action.publication);
        assert.equal(caller, action.phases ? "wasteCore" : action.kinds ? "eWaste" :
          action.publication === "STAGED" ? "product" : "digitalCore");
        assert.equal(owner.caller("default", action).serverCode, placement.serverCode);
        assert.throws(() => owner.caller("default", { ...action, callerModule: caller }));
        for (const drift of [{ key: "/different" }, { method: "GET" }, { permission: "other" }])
          assert.throws(() => owner.caller("default", { ...action, callerOperation: { ...action.callerOperation, ...drift } }));
        try {
          const rows = topology.call(graph);
          const source = rows.find(row => row.instanceCode === placement.instanceCode);
          graph.runtimeTopology = () => rows;
          const client = source.serviceClients.find(row => row.key === action.callerOperation.key);
          const different = source.modules.find(module => module !== caller && !source.remoteModules.includes(module));
          source.serviceClients.push({ ...client, caller: different });
          assert.throws(() => owner.caller("default", action));
          source.serviceClients = source.serviceClients.filter(row => row.key !== action.callerOperation.key);
          assert.throws(() => owner.caller("default", action));
        } finally { graph.runtimeTopology = topology; }
      }
    }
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
        // This replay spans several Enterprises. Use the native Platform claim only for this administrative fixture.
        Object.assign(request.authData, { authenticationMethod:"PASSWORD", userGroups:["platformAdministratorUserGroup"], permissions:["*"] });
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
            if((option.callerModule || option.callerOperation) && owner.caller("default",option).serverCode!==entry.serverCode) continue;
            const input={action:option.id,add:true,...(option.enterprise?{target:entry.enterpriseCode}:option.resolve?{target:entry.storeCode}:{})};
            await assert.rejects(call({...input,phase:"publish"}));
            if(option.enterprise) await assert.rejects(call({...input,target:"outside"}));
            if (option.resolve) {
              await assert.rejects(call({...input,target:"differentStore"}));
              const editor = admin(name);
              await assert.rejects(editor.call(input));
              editor.request.authData.entCode = entry.enterpriseCode;
              await assert.rejects(editor.call(input));
              const proposed = await call(input);
              assert.deepEqual(proposed.selected, [entry]);
              revision++;
              await assert.rejects(call({ ...input, preview: proposed.preview, reason: "Stale owner revision" }));
            }
            const fixed = ["digitalOwnershipServicePrincipals", "publicationSource", "reservationDecisions"].includes(scope);
            if (fixed) assert.equal((await call({ action: option.id })).canAdd, true);
            const {preview}=await call(input);
            const save=()=>call({...input,reason:"Reviewed",preview});
            if(scope==="automaticBundleListing"){
              roots.push("unexpectedBook");
              await assert.rejects(save());
              roots.pop();
            }
            const saved = await save();
            if (fixed) {
              assert.equal(saved.canAdd, false);
              assert.equal((await call({ action: option.id })).canAdd, false);
              await assert.rejects(call(input));
            }
            await assert.rejects(save());
          }
        }
        const proof=await inspect();
        const signedOnly = await auth.open({authData:request.authData},name,scope,{requireAdopted:true});
        assert.deepEqual(signedOnly.entries,entries);
        await auth.assertCurrent(signedOnly);
        assert.deepEqual(proof.entries,entries,scope);
        assert.equal(auth.digest(proof.entries),policy.digest);
        const reader = admin(name);
        reader.request.authData.userGroups = ["adminGroup", "runtimeConfigAdminUserGroup"];
        reader.request.authData.permissions = [owner.definition(name).info.permission];
        for (const option of owner.definition(name).actions.filter(item => item.scope === scope)) {
          const action = option.id;
          if (option.resolve) {
            assert.deepEqual((await reader.call({ action })).grants, []);
            const [entry] = entries;
            reader.request.authData.entCode = entry.enterpriseCode;
            const view = await reader.call({ action });
            assert.equal(view.canChange, false);
            assert.equal(view.canParticipate, true);
            assert.equal(view.grants[0].entry.storeCode, entry.storeCode);
            await assert.rejects(reader.call({ action, withdraw: auth.digest(entry) }));
            await assert.rejects(reader.call({ action, add: true, target: entry.storeCode }));
            continue;
          }
          if (owner.definition(name).info.permission === "*" || scope === "reservationDecisions") {
            await assert.rejects(reader.call({ action }));
            continue;
          }
          reader.request.authData.entCode = option.enterprise ? entries[0].enterpriseCode : "default";
          assert((await reader.call({ list: true })).actions.some(item => item.id === action));
          const view = await reader.call({ action });
          assert.equal(view.canChange, false);
          for (const grant of view.grants) {
            if (option.enterprise) assert.equal(grant.entry.enterpriseCode, reader.request.authData.entCode);
            assert.equal(grant.entry.assignmentCode, undefined);
            await assert.rejects(reader.call({ action, withdraw: grant.id }));
          }
          await assert.rejects(reader.call({ action, add: true }));
        }
        rows.push({proof,inspect,call,request,name,scope,entries,options});
        decisions++;
      }
    }
    for(const row of rows) {
      const {proof,inspect,call,request,name,scope,entries,options}=row;
      await auth.assertCurrent(proof);
      // Each Enterprise can narrow its own approved effect. The signed entries must
      // survive unchanged, including every other Enterprise and phase in the same row.
      for (const action of owner.definition(name).actions.filter(item => item.scope === scope &&
        (item.enterprise || item.resolve))) {
        const merchant = admin(name);
        merchant.request.authData.entCode = entries[0].enterpriseCode;
        const read = () => merchant.call({ action: action.id });
        const view = await read();
        assert.equal(view.canChange, false);
        assert.equal(view.canParticipate, true);
        if (!view.grants.length) continue;
        const { id, entry } = view.grants[0];
        assert.equal(entry.assignmentCode, undefined);
        const pause = { action: action.id, effect: id, paused: true };
        await assert.rejects(merchant.call({ ...pause, target: "default" }));
        await assert.rejects(merchant.call({ ...pause, effect: "0".repeat(64) }));
        const { preview } = await merchant.call(pause);
        const commit = () => merchant.call({ ...pause, preview, reason: "Pause this business activity" });
        const actor = merchant.request.authData;
        const permissions = actor.permissions;
        actor.permissions = [];
        await assert.rejects(commit());
        actor.permissions = permissions;
        actor.entCode = "default";
        await assert.rejects(commit());
        actor.entCode = entries[0].enterpriseCode;
        if (action.resolve) {
          revision++;
          await assert.rejects(commit());
        }
        const confirmed = await merchant.call(pause);
        await merchant.call({ ...pause, preview: confirmed.preview,
          reason: "Pause this business activity" });
        await assert.rejects(commit());
        await assert.rejects(auth.assertCurrent(proof));
        assert.equal((await read()).grants[0].paused, true);
        assert.deepEqual((await owner.state(request, name, action)).entries, entries);
        const remaining = owner.units(entries).filter(unit => auth.digest(unit) !== id);
        if (remaining.length) assert.deepEqual(owner.units((await inspect()).entries), remaining);
        else await assert.rejects(inspect());
        const resume = { ...pause, paused: false };
        const reviewed = await merchant.call(resume);
        await merchant.call({ ...resume, preview: reviewed.preview, reason: "Resume approved activity" });
        assert.deepEqual((await inspect()).entries, entries);
        exercised.add(scope);
      }
      const effects = new Set();
      for (const {id:action} of options) {
        const {grants}=await call({action});
        for (const {id:withdraw} of grants) {
          assert(!effects.has(withdraw));
          effects.add(withdraw);
          const {preview}=await call({action,withdraw});
          await call({action,withdraw,preview,reason:"Withdraw just the reviewed effect"});
          await assert.rejects(auth.assertCurrent(proof));
        }
      }
      assert.equal(effects.size, owner.units(entries).length,scope);
      await assert.rejects(inspect());
      // Simulate a deployment upgraded with an adopted receipt and no new decisions yet.
      const key = auth.scope(request.tenant,name,scope).code;
      controls.delete("operation-" + auth.digest([key, null]));
      history(request,name,scope,entries);
      const baseline=structuredClone(historical.get(key));
      const adopted=await inspect();
      assert.deepEqual(adopted.entries,entries);
      const action = options[0].id;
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
  assert.deepEqual([...exercised].sort(), ["automaticBundleListing", "automaticBundlePublication",
    "digitalOwnership", "merchantEvidence", "couponAcquisitionSource", "ownershipEvidence", "sourceCallers",
    "sweepCallers", "dispatchCallers", "readEvidence"].sort());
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
      NODICS.getActiveEnterprises = () => ["default", "sibling"];
      NODICS.getTenantForEnterprise = () => "default";
      SERVICE.DefaultEnterpriseProviderService = { resolveEnterpriseTenant: async (code, employee) => {
        assert.equal(code, employee.authData.entCode);
        return "default";
      } };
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
          if (tenant !== "default") {
            await assert.rejects(call({ list: true }));
            history(request,name,scope,entries);
            const retained = await inspect();
            assert.deepEqual(retained.entries, entries);
            await assert.rejects(call({action:scope+"-0",withdraw:auth.digest(entries[0])}));
            history(request,name,scope,entries,true);
            await assert.rejects(inspect());
            await assert.rejects(auth.assertCurrent(retained,request,name,scope));
            continue;
          }
          if (name !== "copilotKnowledge") Object.assign(request.authData, { authenticationMethod:"PASSWORD",
            userGroups:["platformAdministratorUserGroup"], permissions:["*"] });
          const {actions}=await call({list:true});
          const choice=actions.find(a=>a.scope===scope);
          const action=choice.id;
          const reader = admin(name,undefined,tenant);
          reader.request.authData.userGroups = ["adminGroup", "runtimeConfigAdminUserGroup"];
          reader.request.authData.permissions = [SERVICE.DefaultRuntimeDelegationService.definition(name).info.permission];
          if (name === "commsSchema") {
            await assert.rejects(reader.call({ list: true }));
            await assert.rejects(reader.call({ action }));
            await assert.rejects(reader.call({ action, add: true, target: "profile" }));
          } else if (name === "copilotKnowledge") {
            assert.equal((await reader.call({ action })).canChange, true);
            reader.request.authData.permissions = ["profile.enterpriseAccess.assign"];
            await assert.rejects(reader.call({ action }));
          } else {
            await assert.rejects(reader.call({ action }));
          }
          if (name === "workflow") {
            reader.request.authData.permissions.push("runtime.config.update");
            reader.request.authData.userGroups = ["adminGroup"];
            await assert.rejects(reader.call({ action }));
          }
          if (name === "commsSchema") {
            assert.equal(choice.options, undefined);
            const available = (await call({ action })).options;
            if (scope === "verificationSources") assert.deepEqual(available, ["profile"]);
            if (scope === "intentSources") assert(available.includes("bidding"));
          }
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
            foreign.request.authData.entCode="inactive";
            await assert.rejects(foreign.call({action}));
            foreign.request.authData.entCode="sibling";
            assert.deepEqual((await foreign.call({action})).grants,[]);
            await assert.rejects(foreign.call({action,withdraw:auth.digest(entries[0])}));
          }
          const current=await call({action});
          if (name === "commsSchema") {
            assert(current.options.every(target => !entries.includes(target)));
            if (scope === "intentSources") assert(current.options.includes("bidding"));
            if (scope === "verificationSources") assert.deepEqual(current.options, []);
            await assert.rejects(call({ action, add: true, target: entries[0] }));
          }
          for(const row of current.grants){
            const remove={action,withdraw:row.id};
            const {preview}=await call(remove);
            const result=await call({...remove,preview,reason:"Withdraw"});
            if (name === "commsSchema") assert(result.options.includes(row.entry));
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
  NODICS.getActiveEnterprises=()=>["default","sibling"];
  NODICS.getTenantForEnterprise=()=> "default";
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
        if (tenant !== "default") {
          assert.equal(await enabled(), false);
          await assert.rejects(call({enabled:true,expectedRevision:0,reason:"Not authorized"}));
          history(request,name,scope,entries);
          assert.equal(await enabled(), true);
          history(request,name,scope,entries,true);
          if (name === "commsSchema") await assert.rejects(enabled());
          else assert.equal(await enabled(), false);
          decisions++;
          continue;
        }
        Object.assign(request.authData, {authenticationMethod:"PASSWORD",userGroups:["platformAdministratorUserGroup"],permissions:["*"]});
        if (name === "commsSchema") {
          // Compare inherited selection with dispatch without starting a provider or using credentials.
          const get = CONFIG.get;
          const selected = operation === "telegram"
            ? { type: "TELEGRAM", credentialReferences: ["reviewedSlot"] }
            : { type: "SMTP", mode: "SMTP", sandboxOnly: false };
          const config = CONFIG.get("communication", tenant);
          try {
            for (const [provider, transport] of [
              [selected, "SELECTED"], [{ ...selected, sandboxOnly: true }, "SANDBOX"],
              [{ ...selected, enabled: false }, "DISABLED"], [false, "DISABLED"],
            ]) {
              const policy = { ...config, providers: { ...config.providers, [channel]: provider } };
              CONFIG.get = function (key, ...args) {
                return key === "communication" ? policy : get.call(this, key, ...args);
              };
              const view = await call();
              assert.deepEqual(view.delivery, { inherited: true, transport });
              assert.equal(view.enabled, false);
              assert.equal(view.canChange, transport === "SELECTED");
              assert.equal(view.revision, 0);
              if (operation === "telegram") assert.equal(view.selection, view.canChange ? "reviewedSlot" : null);
              assert.deepEqual(await delivery.channelSelection(tenant, policy, channel),
                transport === "DISABLED" ? false : provider);
              if (!view.canChange || operation === "telegram")
                await assert.rejects(call({ enabled: true, expectedCode: view.expectedCode, expectedRevision: 0,
                  selection: operation === "telegram" ? "otherSlot" : "employeeMail", reason: "Invalid selection" }));
            }
            if (operation === "telegram") {
              const ambiguous = { ...selected, credentialReferences: ["first", "second"] };
              CONFIG.get = function (key, ...args) {
                return key === "communication" ? { ...config, providers: { [channel]: ambiguous } } : get.call(this, key, ...args);
              };
              const view = await call();
              assert.equal(view.selection, null);
              assert.equal(view.canChange, false);
            }
          } finally { CONFIG.get = get; }
        }
        const off=await call();
        if (name === "commsSchema") assert.deepEqual(off.delivery, { inherited: true, transport: "UNSELECTED" });
        assert.equal(off.enabled,false);
        assert.equal(await enabled(),false);
        const body={expectedCode:off.expectedCode,expectedRevision:0,enabled:true,reason:"Reviewed",
          ...(name==="commsSchema"?{selection:operation==="telegram"?entries[0].credentialReference:"employeeMail"}:{})};
        const permissions=request.authData.permissions;
        assert.equal(off.canChange, true);
        const groups=request.authData.userGroups;
        request.authData.userGroups=["adminGroup","runtimeConfigAdminUserGroup"];
        if (name === "commsSchema") await assert.rejects(call());
        else {
          request.authData.permissions = [require(path.join(frameworkRoot,folders[name],"src/router/routers"))
            .engagementApi[name+"Participation"].read.permission];
          assert.equal((await call()).canChange, false);
        }
        await assert.rejects(call(body));
        request.authData.userGroups=groups;
        request.authData.permissions=["runtime.config.update","communication.delivery.retry"];
        await assert.rejects(call(body));
        request.authData.permissions=[];
        await assert.rejects(call(body));
        request.authData.permissions=permissions;
        const on=await call(body);
        assert.equal(on.enabled,true);
        assert.equal(await enabled(),true);
        await assert.rejects(call(body));
        if(name==="commsSchema"){
          assert.deepEqual(on.delivery, { inherited: false, transport: "SELECTED" });
          assert.equal(await delivery.channelSelection(tenant,{providers:{[channel]:false}},channel),false);
          const alternate={type:"OTHER"};
          await assert.rejects(delivery.channelSelection(tenant,{providers:{[channel]:alternate}},channel),/COMMUNICATION_DELIVERY_SELECTION_INVALID/);
          const sandbox={type:channel==="EMAIL"?"SMTP":"TELEGRAM",sandboxOnly:true};
          await assert.rejects(delivery.channelSelection(tenant,{providers:{[channel]:sandbox}},channel),/COMMUNICATION_DELIVERY_SELECTION_INVALID/);
        }
        else {
          assert.equal(await audience.enabled(request,name,undefined,false),false);
          const editor = admin(name,operation,tenant);
          const sibling = admin(name,operation,tenant);
          sibling.request.authData.entCode = "sibling";
          const local = await editor.call();
          assert.equal(local.canChange, true);
          assert.equal(local.participation, true);
          assert.notEqual(local.expectedCode, on.expectedCode);
          const pause = {enabled:false, expectedCode:local.expectedCode, expectedRevision:0, reason:"Pause locally"};
          await assert.rejects(sibling.call(pause));
          await assert.rejects(editor.call({...pause, enterpriseCode:"sibling"}));
          await assert.rejects(editor.call({...pause, expectedCode:on.expectedCode, expectedRevision:on.revision}));
          const paused = await editor.call(pause);
          assert.equal(paused.enabled,false);
          assert.equal(await enabled(),false);
          assert.equal((await call()).enabled,true);
          assert.equal((await sibling.call()).enabled,true);
          const subject = operation === "public" ?
            {tenant,entCode:"sibling",enterprise:{code:"sibling",tenant:{code:tenant}},
              router:{secured:false,apiExposure:"engagementPublic",operation:name==="customerReview"?"listReviews":"submitFeedback"}} :
            sibling.request;
          assert.equal(await audience.enabled(subject,name,subject.router?.operation),true);
          assert.equal(await audience.enabled({...subject,enterpriseCode:"default"},name,subject.router?.operation),false);
          await assert.rejects(editor.call(pause));
          const resume = {...pause,enabled:true,expectedRevision:1};
          const rights = editor.request.authData.permissions;
          editor.request.authData.permissions = [];
          await assert.rejects(editor.call(resume));
          editor.request.authData.permissions = rights;
          assert.equal((await editor.call(resume)).enabled,true);
          assert.equal(await enabled(),true);
        }
        await call({...body,expectedRevision:1,enabled:false});
        assert.equal((await call()).enabled,false);
        if(name==="commsSchema"){
          assert.deepEqual((await call()).delivery, { inherited: false, transport: "DISABLED" });
          await assert.rejects(enabled());
          await assert.rejects(delivery.channelSelection(tenant,{providers:{[channel]:{type:"OTHER"}}},channel));
        }
        else {
          assert.equal(await enabled(),false);
          const editor = admin(name,operation,tenant);
          const local = await editor.call();
          assert.equal(local.canChange,false);
          await assert.rejects(editor.call({enabled:true,expectedCode:local.expectedCode,
            expectedRevision:local.revision,reason:"Cannot reopen shared access"}));
        }
        history(request,name,scope,entries,true);
        await assert.rejects(call({...body,expectedRevision:2}));
        decisions++;
      }
    }
  }
  assert.equal(decisions,30);
});

/** Keep the signed partition complete while exposing and changing just the selected Enterprise and action. */
test("two Enterprises share one receipt without sharing inspection, previews or withdrawal", async () => {
  controls.clear();
  historical.clear();
  await projection.resolve({ projectRoot, frameworkRoot, environment: "kickoffLocal", server: "commerceServer" });
  const auth = SERVICE.DefaultRuntimeReceiverApprovalService;
  const owner = SERVICE.DefaultRuntimeDelegationService;
  storage(auth, "DigitalCore");
  const name = "digitalCore", scope = "couponAcquisitionSource";
  const { request, call } = admin(name);
  const actor = request.authData;
  actor.entCode = "merchant";
  actor.userGroups = ["adminGroup"];
  const definition = owner.definition(name);
  const [reserve, consume] = definition.actions.filter(item => item.scope === scope);
  const make = (enterpriseCode, phases) => ({ ...owner.caller("default", reserve), enterpriseCode, phases });
  const entries = [make("merchant", ["reserve", "consume"]), make("sibling", ["reserve"])];
  NODICS.getActiveEnterprises = () => ["default", "merchant", "sibling", "foreign"];
  NODICS.getTenantForEnterprise = code => code === "foreign" ? "other" : "default";
  SERVICE.DefaultEnterpriseProviderService = { resolveEnterpriseTenant: async code => NODICS.getTenantForEnterprise(code) };
  history(request, name, scope, entries);
  const action = reserve.id;
  actor.permissions = [definition.info.permission];
  const view = await call({ action });
  assert.equal(view.canChange, false);
  assert.equal(view.grants.length, 1);
  assert.equal(view.grants[0].entry.enterpriseCode, "merchant");
  assert.deepEqual(view.grants[0].entry.phases, ["reserve"]);
  const withdraw = view.grants[0].id;
  await assert.rejects(call({ action, withdraw }));
  await assert.rejects(call({ action, canChange: true }));
  await assert.rejects(call({ action, add: true, target: "merchant" }));
  assert.equal(controls.size, 0);
  await assert.rejects(call({ action, withdraw: auth.digest(entries[1]) }));
  await assert.rejects(call({ action: consume.id, withdraw }));
  await assert.rejects(call({ action, add: true, target: "sibling" }));
  const pause = { action, effect: withdraw, paused: true };
  const resume = { action, effect: withdraw, paused: false };
  await assert.rejects(call({ ...pause, effect: auth.digest(entries[1]) }));
  await assert.rejects(call({ ...pause, action: consume.id }));
  const original = structuredClone(historical);
  const review = await call(pause);
  actor.userGroups = ["employeeUserGroup"];
  await assert.rejects(call({ ...pause, preview: review.preview, reason: "No admin" }));
  actor.userGroups = ["adminGroup"];
  await call({ ...pause, preview: review.preview, reason: "Pause reservations" });
  assert.deepEqual(historical, original);
  assert.deepEqual((await auth.open(request, name, scope, { requireAdopted: true })).entries,
    [make("merchant", ["consume"]), entries[1]]);
  const retry = await call(resume);
  const platform = admin(name);
  Object.assign(platform.request.authData, { entCode: "default", authenticationMethod: "PASSWORD",
    userGroups: ["platformAdministratorUserGroup"], permissions: ["*"] });
  const { preview } = await platform.call({ action, withdraw });
  const confirm = () => platform.call({ action, withdraw, preview, reason: "Suspend reservations" });
  platform.request.authData.userGroups = ["adminGroup"];
  await assert.rejects(confirm());
  platform.request.authData.userGroups = ["platformAdministratorUserGroup"];
  platform.request.authData.permissions = [];
  await assert.rejects(confirm());
  platform.request.authData.permissions = ["*"];
  assert.deepEqual((await confirm()).grants.map(row => row.entry), [entries[1]]);
  await assert.rejects(call({ ...resume, preview: retry.preview, reason: "Withdrawn while pending" }));
  await assert.rejects(call(resume));
  assert.deepEqual((await call({ action })).grants, []);
  const proof = await auth.open(request, name, scope, { requireAdopted: true });
  assert.deepEqual(proof.entries, [make("merchant", ["consume"]), entries[1]]);
  await assert.rejects(confirm());
  const mixed = admin("pricing");
  mixed.request.authData.entCode = "merchant";
  mixed.request.authData.userGroups = ["adminGroup"];
  mixed.request.authData.permissions = ["commerce.pricing.publish"];
  assert.deepEqual((await mixed.call({ list: true })).actions.map(item => item.scope), ["automaticBundleListing", "merchantEvidence"]);
  await assert.rejects(mixed.call({ action: "publicationSource-0" }));
  const records = SERVICE.DefaultDigitalCoreRuntimeReceiverApprovalService;
  const read = records.get;
  records.get = input => {
    const result = read(input);
    actor.permissions = [];
    return result;
  };
  await assert.rejects(call({ action: consume.id }));
  records.get = read;
  actor.permissions = [definition.info.permission];
  history(request, name, scope, entries, true);
  await assert.rejects(call({ action }));
});

/** Exercise the direct service and signed route against a dedicated tenant without a Platform identity. */
test("a dedicated Enterprise can restrict its approved reward evidence without controlling reservations", async () => {
  controls.clear();
  historical.clear();
  await projection.resolve({ projectRoot, frameworkRoot, environment: "kickoffLocal", server: "commerceServer" });
  const auth = SERVICE.DefaultRuntimeReceiverApprovalService;
  const owner = SERVICE.DefaultRuntimeDelegationService;
  storage(auth, "LoyaltyWallet");
  const name = "loyaltyWallet", scope = "readEvidence", tenant = "dedicated";
  CONFIG.setProperties(structuredClone(CONFIG.getProperties()), tenant);
  const merchant = admin(name, undefined, tenant);
  const { request, call } = merchant;
  request.authData.entCode = "merchant";
  NODICS.getActiveEnterprises = () => ["merchant"];
  NODICS.getTenantForEnterprise = () => tenant;
  SERVICE.DefaultEnterpriseProviderService = { resolveEnterpriseTenant: async (code, employee) => {
    assert.equal(code, "merchant");
    assert.equal(employee.authData.entCode, code);
    return tenant;
  } };
  const [waste, commerce, reservations] = owner.definition(name).actions;
  assert.deepEqual((await call({ list: true })).actions.map(row => row.id), [waste.id, commerce.id]);
  await assert.rejects(call({ action: reservations.id }));
  const entries = [waste, commerce].map(row => ({ ...owner.caller(tenant, row), enterpriseCode: "merchant" }));
  const action = waste.id;
  const pause = { action, effect: auth.digest(entries[0]), paused: true };
  await assert.rejects(call(pause));
  history(request, name, scope, entries);
  const { preview } = await call(pause);
  const confirm = () => owner.review({ ...request, httpRequest: { body: { ...pause, preview,
    reason: "Pause Waste only" } } }, name);
  request.authData.userGroups = ["customerUserGroup"];
  await assert.rejects(confirm());
  request.authData.userGroups = ["adminGroup"];
  NODICS.getTenantForEnterprise = () => "other";
  await assert.rejects(confirm());
  NODICS.getTenantForEnterprise = () => tenant;
  await confirm();
  assert.deepEqual((await auth.open(request, name, scope)).entries, [entries[1]]);
  const [control] = controls.values();
  control.suspended = [];
  await assert.rejects(auth.open(request, name, scope));
});

test("dedicated Engagement participation is bound to the selected audience and current placement", async () => {
  controls.clear();
  historical.clear();
  await projection.resolve({ projectRoot, frameworkRoot, environment: "kickoffLocal", server: "processServer" });
  const tenant = "dedicated", name = "customerFeedback";
  CONFIG.setProperties(structuredClone(CONFIG.getProperties()), tenant);
  NODICS.getActiveEnterprises = () => ["merchant"];
  NODICS.getTenantForEnterprise = () => tenant;
  storage(SERVICE.DefaultRuntimeReceiverApprovalService, "CustomerFeedback");
  const activation = SERVICE.DefaultEngagementCapabilityActivationService;
  const editor = admin(name, "signed", tenant);
  editor.request.authData.entCode = "merchant";
  const request = editor.request;
  const guest = { tenant, entCode: "merchant", enterprise: { code: "merchant", tenant: { code: tenant } },
    router: { secured: false, apiExposure: "engagementPublic", operation: "submitFeedback" } };
  const before = await editor.call();
  assert.equal(before.canChange, false);
  history(request, name, "signedActivation", ["ENABLED"]);
  history(request, name, "publicActivation", ["ENABLED"]);
  const enabled = await editor.call();
  assert.equal(enabled.canChange, true);
  assert.equal(enabled.participation, true);
  const change = { enabled: false, expectedCode: enabled.expectedCode, expectedRevision: 0, reason: "Pause" };
  await assert.rejects(editor.call({ ...change, expectedCode: before.expectedCode }));
  const paused = await editor.call(change);
  assert.equal(await activation.enabled(request, name), false);
  assert.equal(await activation.enabled(guest, name, "submitFeedback"), true);
  const resume = { ...change, enabled: true, expectedRevision: paused.revision };
  NODICS.getTenantForEnterprise = () => "moved";
  await assert.rejects(editor.call(resume));
  NODICS.getTenantForEnterprise = () => tenant;
  await editor.call(resume);
  assert.equal(await activation.enabled(request, name), true);
  history(request, name, "signedActivation", ["ENABLED"], true);
  assert.equal(await activation.enabled(request, name), false);
  await assert.rejects(editor.call({ ...change, expectedRevision: 2 }));
  assert.equal(await activation.enabled(guest, name, "submitFeedback"), true);
});

test("Service access menus respect the signed actor on the exact publication side", async () => {
  const registry = require(path.join(frameworkRoot,
    "nodics.platform/modules/backoffice/src/service/registry/defaultBackofficeCapabilityRegistryService"));
  const registrations = {};
  for (const [server, owners] of [
    ["commerceServer", [["pricing", undefined], ["promotion", "receiver"]]],
    ["commerceStagedServer", [["pricing", "receiver"]]],
    ["processServer", [["workflow", "platform"]]],
  ]) {
    await projection.resolve({ projectRoot, frameworkRoot, environment: "kickoffLocal", server });
    const delegations = SERVICE.DefaultRuntimeDelegationService;
    for (const [name, audience] of owners) {
      const navigation = delegations.navigation(name);
      const original = structuredClone(navigation);
      (registrations[name] ??= []).push({
        runtimeRole: structuredClone(CONFIG.get("runtimeRole")),
        backoffice: { enabled: true, contractVersion: 1, minimumClientContractVersion: 1, navigation },
      });
      assert(contracts.validateNavigation(navigation));
      assert.equal(navigation[0].delegationAudience, audience);
      assert(!contracts.validateNavigation([{ ...navigation[0], delegationAudience: "other" }]));
      const permission = delegations.definition(name).info.permission;
      const menu = (userGroups, permissions = [permission]) => {
        const authData = { tenant: "default", entCode: "default", loginId: "admin", principalType: "human",
          tokenType: "access", authenticationMethod: "PASSWORD", userGroups, permissions };
        return registry.authorizeNavigation(navigation, permissions, authData);
      };
      assert.equal(menu(["adminGroup"]).length, audience ? 0 : 1);
      assert.equal(menu(["adminGroup", "runtimeConfigAdminUserGroup"]).length, audience === "platform" ? 0 : 1);
      assert.equal(menu(["adminGroup", { code: "runtimeConfigAdminUserGroup", active: false }]).length, audience ? 0 : 1);
      assert.equal(menu(["adminGroup", "runtimeConfigAdminUserGroup"], []).length, 0);
      const editor = menu(["platformAdministratorUserGroup"], ["*"]);
      assert.equal(editor.length, 1);
      assert.equal(Object.hasOwn(editor[0], "delegationAudience"), false);
      assert.deepEqual(navigation, original);
    }
  }
  await projection.resolve({ projectRoot, frameworkRoot, environment: "kickoffLocal", server: "platformServer" });
  const original = structuredClone(registrations);
  const named = ["process.definition.publish", "commerce.pricing.publish", "commerce.promotion.manage"];
  for (const [userGroups, permissions, counts] of [
    [["adminGroup"], named, [1, 0, 0]],
    [["adminGroup", "runtimeConfigAdminUserGroup"], named, [2, 1, 0]],
    [["platformAdministratorUserGroup"], ["*"], [2, 1, 1]],
  ]) {
    const catalogue = SERVICE.DefaultBackofficeCapabilityRegistryService.buildCatalogue(registrations, 1, {
      tenant: "default", entCode: "default", loginId: "admin", principalType: "human",
      tokenType: "access", authenticationMethod: "PASSWORD", userGroups, permissions,
    });
    assert.deepEqual(["pricing", "promotion", "workflow"].map(name => catalogue[name].navigation.length), counts);
    assert.deepEqual(registrations, original);
  }
});
