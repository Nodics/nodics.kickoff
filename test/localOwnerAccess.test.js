/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/**
 * @module test/localOwnerAccess
 * @description Exercises Loyalty and Waste controls against in-memory receiver stores.
 * @layer test
 * @owner nodics.kickoff
 * @override Extend the expected placements when a local owner or role changes. Never enroll a real tenant here.
 */
const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const assert = require("node:assert/strict");
const path = require("node:path");
const test = require("node:test");
const { frameworkRoot } = require("./helpers/configuration");
const projectRoot = path.resolve(__dirname, "..");
const projection = require(ownerArtifact(frameworkRoot, 'config', 'defaultDeploymentConfigurationProjectionService'));
const contracts = require(ownerArtifact(frameworkRoot, 'backoffice', 'defaultBackofficeContractService'));
const controls = new Map();
const historical = new Map();

/** Only database operations are simulated. Every access still passes nAuth's owner guards. */
function storage(owner, prefix) {
  const get = store => input => {
    owner.guardRead(input);
    const row = store.get(input.query.code);
    return { code: "SUC_FIND_00000", count: row ? 1 : 0, result: row ? [structuredClone(row)] : [] };
  };
  SERVICE["Default" + prefix + "RuntimeReceiverApprovalService"] = { get: get(historical) };
  SERVICE["Default" + prefix + "OperationControlService"] = {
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
}

function history(request, name, scopeCode, entries, revoked = false) {
  const owner = SERVICE.DefaultRuntimeReceiverApprovalService;
  const tenant = request.tenant, { code, receiver } = owner.scope(tenant, name, scopeCode);
  const source = { moduleName: "sample", releaseCode: "sample:original", version: "0.0.0", checksum: "a".repeat(64) };
  historical.set(code, { code, tenant, receiver, entries, scopeCode, digest: owner.digest(entries), adoptedBy: "operator",
    status: revoked ? "REVOKED" : "APPROVED", active: !revoked, adoptionSource: source,
    ...(revoked ? { revokedBy: "reviewer", revocationSource: source } : {}) });
}


/** Use registered controller callbacks with signed request shapes and an in-memory persistence boundary. */
function admin(wallet, params) {
  const api = wallet ? "loyaltyApi" : "wasteApi";
  const folder = path.join(frameworkRoot, wallet ? "nodics.loyalty" : "nodics.waste", "modules", api, "src");
  const {inspectOwnerAccess: read, changeOwnerAccess: write} = require(path.join(folder,"router/routers"))[api].ownerAccess;
  const authData = { principalType: "human", tokenType: "access", entCode: "default", tenant: "default",
    loginId: "operator", authVersion: 1, authenticationMethod: "PASSWORD", userGroups: wallet ? ["adminGroup", ...read.accessGroups] : ["platformAdministratorUserGroup"],
    permissions: wallet ? [read.permission] : ["*"] };
  const request = { tenant: authData.tenant, authData, authorization: "signed-request", httpRequest: { params } };
  global.CONTROLLER ||= {};
  global.CONTROLLER[read.controller] = require(path.join(folder,"controller","d"+read.controller.slice(1)));
  const dispatcher = SERVICE.DefaultRequestHandlerPipelineService;
  const call = (router, body) => new Promise((resolve,reject) =>
    dispatcher.handleRequest.call({...dispatcher, LOG: {debug(){}}}, {...request,router,httpRequest:{params,body}}, {}, {
      nextSuccess: (_, result) => resolve(result.success.data), error: (_,__,error) => reject(error)
    }));
  return { request, inspect: () => call(read), change: (row,extra={}) => call(write,{
    expectedCode:row.expectedCode,expectedRevision:row.revision,enabled:!row.enabled,
    reason:"Owner decision",...(wallet?{}:{selection:row.selection}),...extra
  }) };
}

async function project(server, service, count) {
  await projection.resolve({projectRoot, frameworkRoot, environment:"kickoffLocal",server});
  const nav = SERVICE[service].getCapability().navigation.filter(n=>n.backendWorkspace?.workspaceCode.endsWith(".localAccess"));
  assert.equal(nav.length,count);
  assert(contracts.validateNavigation(nav));
  SERVICE.DefaultLoggerService = {...SERVICE.DefaultLoggerService, assertSensitiveRequest(){}};
}

test("Local Wallet enrolls only the exact beneficiary under fresh Profile and independent program checks", async () => {
  await project("commerceServer","DefaultLoyaltyWalletBackofficeCapabilityService",1);
  NODICS.getActiveEnterprises = () => ["default"];
  NODICS.getTenantForEnterprise = code => code === "default" ? "default" : undefined;
  storage(SERVICE.DefaultRuntimeReceiverApprovalService,"LoyaltyWallet");
  const owner = SERVICE.DefaultLoyaltyEnterpriseTestCreditService;
  const [original] = require("./evidence/owner-sample-replay/circaLocalRetailTestProvisioningApproval.json").policies;
  const [target] = original.entries;
  SERVICE.DefaultLoyaltyParticipantService = {
    profile: async ({tenant,authData},path,enterpriseCode,{permission,nonce})=>({
      contractVersion:1,tenant,enterpriseCode,permission,nonce,actorCode:authData.loginId,
      principalType:"human",platformAdministrator:true,authVersion:authData.authVersion
    }),
    recipient: async (_,row)=>row
  };
  const record = row=>({get:async()=>({code:"SUC_FIND_00000",count:1,result:[row]})});
  SERVICE.DefaultLoyaltyProgramService=record({code:target.programCode,status:"ACTIVE",earningEnabled:true,testCreditRewardTypeCodes:[target.rewardTypeCode]});
  SERVICE.DefaultLoyaltyRewardTypeService=record({code:target.rewardTypeCode,status:"ACTIVE",unitType:"POINT",precision:2});
  const provision=admin(true,{...target,operation:"provision"});
  const fund=admin(true,{...target,operation:"fund"});
  const authorize = (op,first,code=target.enterpriseCode)=>owner.approveFirstUse(op.request,
    {intent:target,assertBound(){},policy:{}},code,first);
  const first=await provision.inspect();
  assert.equal(first.enabled,false);
  await assert.rejects(authorize(provision,true));
  await assert.rejects(provision.change(first,{selection:"other"}));
  const enabled=await provision.change(first);
  await assert.rejects(provision.change(first));
  const check=await authorize(provision,true);
  await check();
  await assert.rejects(authorize(fund,false));
  await assert.rejects(authorize(provision,true,"another"));
  await fund.change(await fund.inspect());
  await provision.change(enabled);
  await assert.rejects(check());
  await assert.rejects(authorize(provision,true));
  await (await authorize(fund,false))();
  history(provision.request,"loyaltyWallet",original.scopeCode,original.entries);
  await assert.rejects(authorize(provision,true));
  await provision.change(await provision.inspect());
  history(provision.request,"loyaltyWallet",original.scopeCode,original.entries,true);
  await assert.rejects(authorize(provision,true));
  fund.request.authData.permissions=[];
  await assert.rejects(fund.inspect());
});

test("Local Waste derives exact qualifications, controls each effect and rechecks withdrawal",async()=>{
  await project("wasteServer","DefaultWasteBackofficeCapabilityService",2);
  for (const carbon of [true,false]) {
    const kind=carbon?"carbon":"material";
    const mod=carbon?"wasteCarbon":"wasteReward";
    storage(SERVICE.DefaultRuntimeReceiverApprovalService,carbon?"WasteCarbon":"WasteReward");
    const owner=carbon?SERVICE.DefaultWasteCarbonHoldingService:SERVICE.DefaultWasteMaterialValueAssessmentService;
    const row=Object.values(require("../modules/circa.ewaste/data/sample-v001/"+(carbon?
      "carbon-mock/records/circaCarbonMockEvidenceData":"material-value-mock/records/circaMaterialMockValuationData")))[0];
    const {policies}=require("./evidence/owner-sample-replay/"+(carbon?"circaCarbonSimulationApproval":"circaMaterialValueSimulationApproval")+".json");
    let total=2;
    SERVICE.DefaultWastePersistenceService={page:async()=>({items:[row],total})};
    const generate=admin(false,{kind,operation:"simulate"}), consume=admin(false,{kind,operation:"consume"});
    const req=generate.request;
    const read=()=>owner.evidenceSettings(req,row.qualificationRef);
    await assert.rejects(generate.inspect());
    total=1;
    const draft=await generate.inspect();
    assert.equal(draft.enabled,false);
    assert.equal(draft.selection,row.code);
    for (const access of [generate, consume]) {
      const before = await access.inspect();
      const actor = access.request.authData;
      const editor = structuredClone(actor);
      Object.assign(actor, { userGroups: ["adminGroup"], permissions: ["waste.review.approve"] });
      assert.deepEqual(await access.inspect(), {
        enterpriseCode: actor.entCode, enabled: false, selection: row.code, canChange: false,
      });
      await assert.rejects(access.change(before));
      actor.permissions = [];
      await assert.rejects(access.inspect());
      Object.assign(actor, editor);
      assert.deepEqual(await access.inspect(), before);
    }
    await assert.rejects(generate.change(draft,{selection:"other"}));
    await assert.rejects(generate.change(draft,{providerService:"injected"}));
    const enabled=await generate.change(draft);
    assert.equal((await consume.inspect()).enabled,false);
    if(carbon)await assert.rejects(read());
    else await assert.rejects(owner.syntheticApproval(req,policies[1].entries[0]));
    const accepted=await consume.change(await consume.inspect());
    const result=await read();
    const identity=policies[1].entries[0];
    assert.deepEqual(result.evidence.qualificationRef,identity.qualificationRef);
    const recheck=carbon?()=>owner.assertEvidenceApprovals(req,result):
      (await owner.syntheticApproval(req,identity)).assertCurrent;
    await recheck();
    total=0;
    await generate.change(enabled);
    total=1;
    await assert.rejects(read());
    if(!carbon) await recheck();
    await consume.change(accepted);
    await assert.rejects(recheck());
    for(const policy of policies)history(req,mod,policy.scopeCode,policy.entries);
    await assert.rejects(read());
    await generate.change(await generate.inspect());
    await consume.change(await consume.inspect());
    await read();
    history(req,mod,policies[0].scopeCode,policies[0].entries,true);
    await assert.rejects(read());
  }
});
