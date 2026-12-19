/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module circa.ewaste/test @description Source fixture and isolated owner-contract checks; no live storage, authentication or earning. @owner circa.ewaste @layer test */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { frameworkRoot, loadRuntime } = require("../../../test/helpers/configuration");
const manifest = require("../data/manifest.json");
const root = path.resolve(__dirname, "../data");
const ownerRoot = path.join(frameworkRoot, "nodics.waste/modules/wasteReward");
const ref = (module, schema, code) => ({ module, schema, code });
const load = name => Object.values(require(path.join(root, "sample-v001/material-value-mock/records", name)))[0];

const approvalService = require(path.join(frameworkRoot,
  "nodics.foundation/modules/nAuth/src/service/identity/defaultRuntimeReceiverApprovalService"));
const createReleaseHarness = require(path.join(frameworkRoot,
  "nodics.accelerators/modules/waste/modules/eWaste/test/fixtures/referenceReleaseHarness"));

function releaseHarness(destinationGroups) {
  return createReleaseHarness({ "circa.ewaste": { name: "circa.ewaste", index: "3100.90", path: path.resolve(__dirname, "..") } }, destinationGroups);
}

const retired = require("../../../test/evidence/owner-sample-replay/retiredOperatorReleases.json");
function approvalSample(key) {
  assert.equal(manifest.sections[key], undefined);
  const manifestEntry = retired[key].section;
  const [[file, digest]] = Object.entries(manifestEntry.files);
  const bytes = require("../../../test/helpers/exactFixtureSource")(path.join(root, file), digest);
  assert.equal(crypto.createHash("sha256").update(bytes).digest("hex"), digest);
  return JSON.parse(bytes);
}

async function adoptSimulationApproval(owner, key, defaults) {
  const businessServices = global.SERVICE;
  const businessUtilities = global.UTILS;
  const { service: releaseService } = releaseHarness();
  global.UTILS = { ...global.UTILS, ...businessUtilities };
  const contribution = { ...retired[key].section, moduleName: "circa.ewaste", releaseCode: "circa.ewaste:" + key,
    checksum: retired[key].releaseChecksum };
  const payload = approvalSample(key);
  const authority = { code: "WASTE", publication: "OPERATIONAL" };
  const runtimeModule = { rawSchema: require(path.join(frameworkRoot, `nodics.waste/modules/${owner}/src/schemas/schemas`))[owner] };
  const records = new Map();
  global.CONFIG = { get: name => name === "runtimeRole" ? authority : name === "environment" ? { class: "LOCAL" } : defaults[name] };
  global.NODICS = {
    getEnvironmentName: () => "nodics.kickoff",
    getSelectedEnvironmentName: () => "kickoffLocal",
    getServerName: () => "wasteServer",
    getModule: name => name === owner ? runtimeModule : undefined
  };
  global.SERVICE = Object.assign(businessServices, {
    DefaultRuntimeReceiverApprovalService: approvalService,
    ["Default" + owner[0].toUpperCase() + owner.slice(1) + "OperationControlService"]: {
      get: async input => {
        approvalService.guardRead(input);
        return { code: "SUC_FIND_00000", count: 0, result: [] };
      }
    },
    DefaultModuleService: { isLocalModuleActive: name => name === owner },
    DefaultDeploymentModuleOwnershipService: { runtimeTopology: () => [{
      projectCode: NODICS.getEnvironmentName(), environmentCode: NODICS.getSelectedEnvironmentName(),
      serverCode: NODICS.getServerName(), runtimeRole: authority, modules: [owner], remoteModules: []
    }] },
    DefaultSecuredRequestPipelineService: {
      getEffectiveUserGroupCodes: groups => groups,
      getGrantedPermissions: request => request.authData.principalType === "human"
        ? ["import.sample.run", "profile.enterpriseAccess.assign"] : request.authData.permissions,
      isPermissionGranted: (permission, permissions) => permissions.includes(permission)
    },
    DefaultDataReleaseService: {
      matchesContributionTenant: releaseService.matchesContributionTenant,
      readContributionPayload: async (release, installer, filename) => {
        assert.deepEqual(release, contribution);
        assert.equal(installer, "RUNTIME_RECEIVER_APPROVALS");
        assert.equal(filename, "runtimeReceiverApprovals.json");
        return payload;
      }
    },
    [`Default${owner[0].toUpperCase()}${owner.slice(1)}RuntimeReceiverApprovalService`]: {
      get: async request => {
        approvalService.guardRead(request);
        assert.equal(request.query.tenant, request.tenant);
        const row = records.get(request.query.code);
        const result = row?.tenant === request.tenant ? [structuredClone(row)] : [];
        return { code: "SUC_FIND_00000", count: result.length, result };
      },
      save: async request => {
        approvalService.guardSave(request);
        assert.equal(records.has(request.model.code), false);
        const stored = { ...structuredClone(request.model), _id: request.model.code };
        records.set(stored.code, stored);
        return { code: "SUC_SAVE_00000", result: structuredClone(stored) };
      }
    }
  });
  const command = { tenant: "default", contribution, authData: {
    tenant: "default", principalType: "human", tokenType: "access", loginId: "test-only", entCode: "default", userGroups: ["adminGroup"]
  } };
  const states = status => payload.policies.map(({ moduleName, scopeCode, digest }) =>
    ({ moduleName, scopeCode, status, digest: status === "ABSENT" ? null : digest }));
  assert.deepEqual((await approvalService.preflightContribution(command)).approvalStates, states("ABSENT"));
  await approvalService.installContribution(command);
  assert.deepEqual((await approvalService.preflightContribution(command)).approvalStates, states("APPROVED"));
}

test("retired simulation decisions replay with exact scopes and are absent from Sample discovery", () => {
  const { service } = releaseHarness();
  const releases = service.discoverReleases("sample");
  for (const [key, owner, schema, code, providers] of [
    ["circaCarbonSimulationApproval", "wasteCarbon", "wasteCarbonMockEvidence", "circa-e15-carbon-mock-v001",
      { providerService: "DefaultWasteCarbonMockProviderService" }],
    ["circaMaterialValueSimulationApproval", "wasteReward", "wasteMaterialValueMockEvidence", "circa-e16-valuation-mock-v001",
      { valuationProviderService: "DefaultWasteMaterialValueMockProviderService", paymentProviderService: "DefaultWasteMaterialValueMockProviderService" }]
  ]) {
    assert.equal(releases.some(item => item.releaseCode === "circa.ewaste:" + key), false);
    const release = retired[key].section;
    assert.equal(release.owningDomain, owner);
    assert.equal(release.version, "0.0.0");
    assert.equal(release.selectionPolicy, "EXPLICIT");
    assert.deepEqual(release.environmentScope, ["LOCAL"]);
    assert.equal(release.destinationRole, "WASTE");
    assert.equal(release.installer, "RUNTIME_RECEIVER_APPROVALS");
    const sample = approvalSample(key);
    const entries = [{ ...providers, qualificationRef: ref(owner, schema, code) }];
    const target = sample.contractVersion === 3 ? { contractVersion: 3 } : {
      contractVersion: 1, receiver: { project: "nodics.kickoff", environment: "kickoffLocal", server: "wasteServer" },
    };
    assert.deepEqual(sample, {
      ...target, tenant: "default",
      policies: ["mockEvidenceProvider", "syntheticEvidence"].map(scopeCode =>
        ({ moduleName: owner, scopeCode, action: "ADOPT", digest: approvalService.digest(entries), entries }))
    });
  }
});

test("E15/E16 have separate explicit Local release-zero sections with exact source hashes and record counts", () => {
  for (const [key, pack, count] of [["circaCarbonMock", "carbon-mock", 1], ["circaMaterialValueMock", "material-value-mock", 5]]) {
    const section = manifest.sections[key];
    assert.equal(section.selectionPolicy, "EXPLICIT");
    assert.deepEqual(section.environmentScope, ["LOCAL"]);
    assert.equal(section.sourceRoot, "sample-v001");
    assert.equal(section.version, "0.0.0");
    assert.equal(section.destinationRole, "WASTE");
    assert.equal(section.dataType, "sample");
    assert.equal(Object.keys(section.files).length, count + 1);
    let records = 0;
    for (const [file, hash] of Object.entries(section.files)) {
      assert.ok(file.startsWith(`sample-v001/${pack}/`));
      assert.equal(crypto.createHash("sha256").update(fs.readFileSync(path.join(root, file))).digest("hex"), hash, file);
      if (file.includes("/records/")) for (const row of Object.values(require(path.join(root, file)))) {
        records++;
        assert.equal(row.synthetic, true);
        if (row.evidence) assert.equal(row.evidence.synthetic, true);
      }
    }
    assert.equal(records, count);
  }
});

test("Native Waste inherits the disabled simulation defaults in both owner namespaces", () => {
  const runtime = loadRuntime("wasteServer", "kickoffLocal");
  const server = require("../../../envs/kickoffLocal/wasteServer/config/properties");
  for (const [namespace, module] of [["wasteCarbon", "wasteCarbon"], ["wasteMaterialValue", "wasteReward"]]) {
    const defaults = require(path.join(frameworkRoot, `nodics.waste/modules/${module}/config/properties`))[namespace];
    assert.equal(Object.hasOwn(server, namespace), false);
    assert.deepEqual(runtime[namespace], defaults);
    assert.equal(defaults.mock.enabled, false);
    assert.equal(defaults.evidence.allowSynthetic, false);
  }
});

test("discovery preserves both scenario sections and generic import refuses their read-only Waste destinations", () => {
  const state = releaseHarness({ "nodics.waste": ["wasteSubmission", "wasteReceipt", "wasteReward", "wasteCarbon"] });
  state.publication = "OPERATIONAL";
  assert.equal(CONFIG.get("runtimeRole").publication, "OPERATIONAL");
  const releases = state.service.discoverReleases("sample");
  for (const key of ["circaCarbonMock", "circaMaterialValueMock"]) {
    const matches = releases.filter(row => row.releaseCode === `circa.ewaste:${key}`);
    assert.equal(matches.length, 1);
    assert.ok(!matches[0].invalidManifest);
    assert.throws(() => state.service.validateDestination(matches[0]),
      error => error.code === "ERR_IMP_00004" && /schema publication context refuses import/.test(error.message));
    const section = manifest.sections[key];
    const headers = Object.keys(section.files).filter(file => file.includes("/headers/"));
    const schemas = [];
    for (const header of headers) for (const [module, entries] of Object.entries(require(path.join(root, header)))) {
      for (const { options, query } of Object.values(entries)) {
        assert.equal(options.operation, "saveAll");
        assert.deepEqual(options.tenants, ["default"]);
        assert.deepEqual(query, { code: "$code" });
        const files = Object.keys(section.files).filter(file => file.endsWith(`/records/${options.dataFilePrefix}.js`));
        assert.equal(files.length, 1);
        schemas.push(`${module}/${options.schemaName}`);
      }
    }
    assert.deepEqual(schemas.sort(), (key === "circaCarbonMock" ? ["wasteCarbon/wasteCarbonMockEvidence"] : [
      "wasteSubmission/wasteSubmission", "wasteReceipt/wasteReceipt", "wasteReward/wasteMaterialValuePolicy",
      "wasteReward/wasteMaterialValueMockEvidence", "wasteReward/wasteMaterialValueMockEvidence"
    ]).sort());
  }
  assert.equal(state.imports.length, 0);
});

test("E15 owner resolves the reviewed Carbon record and preserves its original qualification", async (t) => {
  const row = require("../data/sample-v001/carbon-mock/records/circaCarbonMockEvidenceData").circaE15CarbonMock;
  assert.equal(row.active, true);
  assert.deepEqual(row.qualificationRef, ref("wasteCarbon", "wasteCarbonMockEvidence", row.code));
  const allocation = row.evidence.allocations[0];
  assert.deepEqual(allocation.ownerRef, ref("profile", "customer", "circa-customer"));
  assert.deepEqual(allocation.contributionRef, ref("wasteSubmission", "wasteSubmission", "CIRCA_SUB_EWA-1042"));
  const hash = crypto.createHash("sha256").update(JSON.stringify(["wasteCarbon", "wasteCarbonMockEvidence", row.code])).digest("hex");
  const { run } = await import(path.join(frameworkRoot, "nodics.waste/modules/wasteCarbon/src/service/acceptance/defaultWasteCarbonHttpAcceptanceService.mjs"));
  const result = await run({ selection: {
    contractVersion: 1, approvalReference: "source-test-only", environmentCode: "kickoffLocal",
    localDemo: true, isolatedPartition: true, baseUrl: "http://127.0.0.1:4370", tenant: "default", enterpriseCode: "default", runCode: "circa-e15-source-test",
    evidenceRef: row.qualificationRef, lotCode: "CARBON_" + hash, ownerRef: allocation.ownerRef,
    recipientRef: ref("profile", "enterprise", "GREENPERKS_RETAIL"), contributionRef: allocation.contributionRef,
    allocationCode: allocation.code, allocationQuantity: allocation.quantity, issuedQuantity: row.evidence.issuedQuantity,
    quantity: "0.25", unitOfMeasure: row.evidence.unitOfMeasure, scale: row.evidence.scale,
    manifestRef: { ...row.qualificationRef, revision: 0 }
  }, fetch() { throw new Error("No network permitted"); } });
  assert.deepEqual(result, { state: "PLANNED", synthetic: true, liveEffects: false });

  const prior = Object.fromEntries(["CONFIG", "SERVICE", "ENUMS", "CLASSES", "NODICS", "UTILS"].map(key => [key, global[key]]));
  t.after(() => {
    for (const [key, value] of Object.entries(prior)) if (value === undefined) delete global[key]; else global[key] = value;
  });
  const carbonRoot = path.join(frameworkRoot, "nodics.waste/modules/wasteCarbon");
  const f = require(path.join(carbonRoot, "test/repositoryFixture")).create([
    "wasteCarbonMockEvidence", "wasteCarbonLot", "wasteCarbonAllocationClaim", "wasteSubmission", "wasteAsset"
  ]);
  const sourceSubmission = Object.values(require("../data/sample-v001/waste/records/circaWasteSubmissionData"))
    .find(item => item.code === allocation.contributionRef.code);
  assert(sourceSubmission);
  f.put("wasteSubmission", sourceSubmission, "default");
  f.put("wasteCarbonMockEvidence", row, "default");
  const holding = require(path.join(carbonRoot, "src/service/defaultWasteCarbonHoldingService"));
  global.ENUMS = f.enums;
  global.SERVICE = { ...f.services, DefaultWasteCarbonHoldingService: holding,
    DefaultWasteCarbonMockProviderService: require(path.join(carbonRoot, "src/service/defaultWasteCarbonMockProviderService")) };
  await adoptSimulationApproval("wasteCarbon", "circaCarbonSimulationApproval", require(path.join(carbonRoot, "config/properties")));
  const saved = await holding.synchronize({ tenant: "default", authData: { tenant: "default", principalType: "service",
    serviceId: "unit-test-only", permissions: ["carbon.evidence.record"] }, payload: { evidenceRef: row.qualificationRef } });
  assert.equal(saved.code, "CARBON_" + hash);
  assert.equal(saved.synthetic, true);
  assert.deepEqual(saved.qualificationRef, row.qualificationRef);
  assert.deepEqual(saved.allocations[0].ownerRef, allocation.ownerRef);
});

test("E16 source rows satisfy owner allocation and payment coverage without any earning", async () => {
  const prior = Object.fromEntries(["CONFIG", "SERVICE", "ENUMS", "CLASSES", "NODICS", "UTILS"].map(key => [key, global[key]]));
  try {
    require(path.join(ownerRoot, "test/runtimeEnums"))();
    const f = require(path.join(ownerRoot, "test/repositoryFixture")).create([
      "wasteSubmission", "wasteReceipt", "wasteAsset", "wasteMaterialValuePolicy", "wasteMaterialValueMockEvidence",
      "wasteMaterialValueBatch", "wasteMaterialValueContributionClaim", "wasteMaterialValuePaymentClaim"
    ]);
    const assessment = require(path.join(ownerRoot, "src/service/defaultWasteMaterialValueAssessmentService"));
    const provider = require(path.join(ownerRoot, "src/service/defaultWasteMaterialValueMockProviderService"));
    const settlement = require(path.join(ownerRoot, "src/service/defaultWasteMaterialValueSettlementService"));
    global.SERVICE = { ...f.services, DefaultWasteMaterialValueAssessmentService: assessment, DefaultWasteMaterialValueMockProviderService: provider };
    const rows = [
      ["wasteSubmission", load("circaMaterialMockSubmissionData")],
      ["wasteReceipt", load("circaMaterialMockReceiptData")],
      ["wasteMaterialValuePolicy", load("circaMaterialMockPolicyData")],
      ["wasteMaterialValueMockEvidence", load("circaMaterialMockValuationData")],
      ["wasteMaterialValueMockEvidence", load("circaMaterialMockPaymentData")]
    ];
    for (const [schema, row] of rows) {
      assert.equal(row.metadata.synthetic, true);
      const ownerModule = schema === "wasteSubmission" ? "wasteSubmission" : schema === "wasteReceipt" ? "wasteReceipt" : "wasteReward";
      const definition = require(path.join(frameworkRoot, `nodics.waste/modules/${ownerModule}/src/schemas/schemas`))[ownerModule][schema].definition;
      for (const [field, property] of Object.entries(definition)) if (property.required) assert.notEqual(row[field], undefined, `${schema}.${field}`);
      f.put(schema, row, "default");
    }
    const submission = rows[0][1], receipt = rows[1][1], valuation = rows[3][1], payment = rows[4][1];
    assert.notEqual(submission.code, "CIRCA_SUB_EWA-1042");
    assert.equal(receipt.submissionCode, submission.code);
    assert.equal(receipt.receivedFacts.synthetic, true);
    // Authority exists only inside the owner's isolated test repository harness.
    const request = { tenant: "default", authData: { tenant: "default", principalType: "service", loginId: "unit-test-only", permissions: ["waste.materialValue.assess"] }, payload: { evidenceRef: ref("wasteReward", "wasteMaterialValueMockEvidence", valuation.code) } };
    await adoptSimulationApproval("wasteReward", "circaMaterialValueSimulationApproval", require(path.join(ownerRoot, "config/properties")));
    const batch = await assessment.assess(request);
    assert.equal(batch.synthetic, true);
    assert.deepEqual(batch.qualificationRef, valuation.qualificationRef);
    assert.equal(batch.allocations.length, 1);
    const allocation = batch.allocations[0];
    assert.deepEqual(allocation.ownerRef, ref("profile", "customer", "circa-customer"));
    assert.equal(allocation.attributedValue, "1.00");
    assert.equal(allocation.beneficiaryValue, "1.00");
    assert.equal(allocation.rewardAmount, "1.00");
    assert.equal(batch.currency, "AED");
    assert.equal(batch.policy.programCode, "circa");
    assert.equal(batch.policy.rewardTypeCode, "points");
    const paymentRequest = { ...request, payload: { paymentEvidenceRef: ref("wasteReward", "wasteMaterialValueMockEvidence", payment.code) } };
    const validated = await settlement.payment(paymentRequest, batch, allocation);
    assert.equal(validated.synthetic, true);
    assert.equal(validated.coverage[0].allocationCode, allocation.code);
    const successor = { ...valuation, code: "other-valuation" };
    successor.qualificationRef = { ...valuation.qualificationRef, code: successor.code };
    f.put("wasteMaterialValueMockEvidence", successor, "default");
    assert.deepEqual((await assessment.evidenceSettings(request)).evidence.qualificationRef, valuation.qualificationRef);
    await assert.rejects(assessment.assess({ ...request, payload: { evidenceRef: successor.qualificationRef } }));
    f.put("wasteMaterialValueMockEvidence", { ...valuation, active: false }, "default");
    await assert.rejects(settlement.payment(paymentRequest, batch, allocation), { code: "ERR_MATERIAL_VALUE_UNAVAILABLE" });
    assert.deepEqual(f.get("wasteMaterialValueBatch", batch.code, "default").qualificationRef, valuation.qualificationRef);
    assert.deepEqual(batch.releases, []);
    assert.ok(f.calls.every(call => ["wasteMaterialValueBatch", "wasteMaterialValueContributionClaim"].includes(call.schema)));
  } finally {
    for (const [key, value] of Object.entries(prior)) if (value === undefined) delete global[key]; else global[key] = value;
  }
});
