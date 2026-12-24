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
 * @module circa.ewaste/test/circaOpeningWasteSamples @description Tests actual projected Waste schema and release admission, source seals, owner boundaries and retry using in-memory repositories. @owner circa.ewaste @layer test */
const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { applicationProfile, frameworkRoot, loadRuntime } = require("../../../test/helpers/configuration");
const projectRoot = path.resolve(__dirname, "../../..");
const codes = ["waste", "waste-opening-impact", "waste-opening-assets"].map(code => "circa.ewaste:" + code);

test("Native Local selects reviewed opening estimates then assets before the Circa catalogue", () => {
  const initialization = require(ownerArtifact(frameworkRoot, 'backoffice', 'defaultBackofficeApplicationInitializationService'));
  const profile = applicationProfile(loadRuntime("platformServer", "kickoffLocal"), "circa");
  const steps = initialization.preparationSteps(profile).sort((a, b) => a.order - b.order);
  const selected = steps.filter(step => codes.includes(step.code));
  assert.deepEqual(selected.map(step => step.code), codes);
  assert(selected.every(step => step.targetServer === "wasteServer" && step.required));
  assert(selected.slice(1).every(step => step.batchBoundaryBefore));
  assert(selected[2].order < steps.find(step => step.code === "circa.ewaste:commerce").order);
});

test("native Waste admits the real source and owner-specific opening installers recover partial progress", async () => {
  await require(ownerArtifact(frameworkRoot, 'config', 'defaultDeploymentConfigurationProjectionService'))
    .resolve({ frameworkRoot, projectRoot, environment: "kickoffLocal", server: "wasteServer" });
  assert.equal(Object.hasOwn(CONFIG.get("database"), "eWaste"), false);
  assert.equal(SERVICE.DefaultDatabaseConfigurationService.getDatabaseActiveModules().includes("eWaste"), false);
  const releases = SERVICE.DefaultDataReleaseService;
  const [base, impact, assets] = codes.map(code => releases.discoverReleases("sample").find(row => row.releaseCode === code));
  assert.equal(releases.discoverReleases("sample").some(row =>
    row.releaseCode === "circa.ewaste:wasteOpeningSampleApprovals"), false);
  const marketRelease = releases.discoverManifestRelease({ moduleName: "circa.ewaste", sectionCode: "marketplaceBinding" }, "sample");
  assert.equal(releases.discoverReleases("sample").some(row =>
    row.releaseCode === "kickoffCore:wasteDigitalOwnershipServicePrincipals"), false);
  for (const release of [marketRelease]) {
    assert.equal(releases.validateDestination(release), true);
    assert.equal(release.selectionPolicy, "EXPLICIT");
  }
  assert(releases.releaseDestinationTargets(marketRelease).some(target => target.schemaName === "eWasteMarketplaceBinding"));
  for (const release of [base, impact, assets]) assert.equal(releases.validateDestination(release), true);
  assert(!releases.releaseDestinationTargets(base).some(target => ["wasteAsset", "wasteImpactResult"].includes(target.schemaName)));
  const originals = { ...SERVICE };
  const ledger = new Map();
  for (const [schema, file] of [["wasteSubmission", "circaWasteSubmissionData"], ["wasteVerification", "circaWasteVerificationData"]])
    for (const row of Object.values(require("../data/sample-v001/waste/records/" + file))) ledger.set(schema + "/" + row.code, row);
  let attempts = 0, failureAt;
  const schemas = ["wasteSubmission", "wasteVerification", "wasteAsset", "wasteAssetOwnershipEvent", "wasteImpactResult"];
  const fakeServices = {};
  for (const schema of schemas) fakeServices["Default" + schema[0].toUpperCase() + schema.slice(1) + "Service"] = {
    async get({ query }) {
      const row = ledger.get(schema + "/" + query.code);
      return { code: "SUC_FIND_00000", count: row ? 1 : 0, result: row ? [structuredClone(row)] : [] };
    },
    async save({ model, options }) {
      attempts++;
      if (attempts === failureAt) throw Error("simulated interruption");
      const id = schema + "/" + model.code;
      assert(!ledger.has(id), id);
      if (schema === "wasteAsset") assert.equal(model.revision, undefined);
      else assert.equal(options.insertOnly, true);
      const stored = structuredClone({ ...model, _id: id, revision: schema === "wasteAsset" ? 1 : model.revision });
      ledger.set(id, stored);
      return { code: "SUC_SAVE_00000", result: structuredClone(stored) };
    },
  };
  const absent = new Set();
  const controls = new Map();
  const reviews = new Map();
  const approvalOwner = SERVICE.DefaultRuntimeReceiverApprovalService;
  const approvalStore = {
    get: async input => {
      approvalOwner.guardRead(input);
      assert.equal(input.query.tenant, input.tenant);
      const row = reviews.get(input.query.code);
      return { code: "SUC_FIND_00000", count: row ? 1 : 0, result: row ? [structuredClone(row)] : [] };
    },
    save: async input => {
      approvalOwner.guardSave(input);
      assert.equal(input.options.insertOnly, true);
      const stored = { ...structuredClone(input.model), _id: input.model.code };
      reviews.set(stored.code, stored);
      return { code: "SUC_SAVE_00000", result: structuredClone(stored) };
    },
  };
  const { circaMarketplace } = require("../data/sample-v001/marketplace-binding/records/circaEWasteMarketplaceBindingData");
  global.SERVICE = { ...originals, ...fakeServices,
    DefaultModuleService: { ...originals.DefaultModuleService, isLocalModuleActive: name => !absent.has(name) && NODICS.getActiveModules().includes(name) },
    DefaultDatabaseModelHandlerService: { inspectIndexes: async () => ({ indexes: [{ unique: true, key: { code: 1 } }] }) },
    DefaultIdentityGovernanceService: { getSystemAuthData: () => ({ principalType: "service" }) },
    DefaultWasteCoreOperationControlService: {
      get(input) {
        approvalOwner.guardRead(input);
        const row = controls.get(input.query.code);
        return { code: "SUC_FIND_00000", result: row ? [structuredClone(row)] : [], count: row ? 1 : 0 };
      },
      save(input) {
        approvalOwner.guardSave(input);
        assert.equal(input.options.insertOnly, true);
        assert(!controls.has(input.model.code));
        controls.set(input.model.code, structuredClone(input.model));
        return { code: "SUC_SAVE_00000", result: structuredClone(input.model) };
      },
      update(input) {
        approvalOwner.guardUpdate(input);
        const row = controls.get(input.query.code);
        assert.equal(input.query.revision, row.revision);
        Object.assign(row, structuredClone(input.model.$set));
        return { code: "SUC_UPD_00000", result: { acknowledged: true, matchedCount: 1, modifiedCount: 1 } };
      },
    },
    DefaultWasteCoreRuntimeReceiverApprovalService: approvalStore,
    DefaultEWasteRuntimeReceiverApprovalService: approvalStore,
    DefaultEWasteMarketplaceBindingService: {
      get: async ({ query }) => {
        assert.deepEqual(query, { tenant: "default", code: "CIRCA_EWASTE" });
        return { code: "SUC_FIND_00000", count: 1, result: [structuredClone(circaMarketplace)] };
      },
    },
  };
  NODICS.getModels = owner => Object.fromEntries(Object.entries(NODICS.getModule(owner).rawSchema).map(([key, rawSchema]) =>
    [UTILS.createModelName(key), { primaryKey: "code", compareAndSetItem() {}, rawSchema }]));
  NODICS.getActiveEnterprises = () => [CONFIG.get("defaultEnterprise")];
  NODICS.getTenantForEnterprise = code => code === CONFIG.get("defaultEnterprise") ? "default" : undefined;
  releases.confirmedContribution = input => input.releaseRequest.expectedChecksums[input.contribution.releaseCode] === input.contribution.checksum;
  const request = contribution => ({ contribution, tenant: "default",
    releaseRequest: { expectedChecksums: { [contribution.releaseCode]: contribution.checksum } }, authData: { tokenType: "access", principalType: "human",
    loginId: "reviewer", tenant: "default", entCode: "default", permissions: ["import.sample.run", "waste.review.approve"] } });
  const impactOwner = SERVICE.DefaultWasteOpeningImpactContributionService;
  const assetOwner = SERVICE.DefaultWasteOpeningAssetContributionService;
  assert.equal(CONFIG.get("wasteOpeningSamples")?.reviewed, undefined);
  assert.equal(CONFIG.get("eWaste").marketplace.digitalOwnership.allowedServicePrincipals, undefined);
  for (const name of ["storeCode", "programCode", "rewardTypeCode"]) assert.equal(CONFIG.get("eWaste").marketplace[name], null);
  assert.equal((await assetOwner.preflightContribution(request(assets))).ready, true);
  assert.equal((await impactOwner.preflightContribution(request(impact))).ready, true);
  const selection = request(impact);
  selection.authData.userGroups = ["adminGroup"];
  selection.authData.permissions = ["waste.review.approve"];
  assert.deepEqual((await approvalOwner.open(selection, "wasteCore", "openingSamples")).entries, []);
  const control = SERVICE.DefaultWasteOpeningSampleContributionService;
  const change = (enabled, expectedRevision) => control.openingControl({ ...selection, payload: {
    releaseCode: impact.releaseCode, checksum: impact.checksum, enabled, expectedRevision, reason: "Maintenance",
  } }, true);
  const peek = () => control.openingControl({ ...selection, payload: { releaseCode: impact.releaseCode, checksum: impact.checksum } });
  assert.equal((await peek()).suspended, false);
  await assert.rejects(impactOwner.preflightContribution(selection), /import.sample.run/);
  const human = selection.authData;
  for (const changed of [{ permissions: [] }, { entCode: "sibling" }, { userGroups: ["wasteApproverUserGroup"] },
    { tokenType: "service" }, { tenant: "another" }]) {
    selection.authData = { ...human, ...changed };
    await assert.rejects(change(false, 0));
  }
  selection.authData = human;
  assert.equal((await peek()).canChange, true);
  await assert.rejects(control.openingControl({ ...selection, payload: { releaseCode: impact.releaseCode,
    checksum: impact.checksum, enabled: false, expectedRevision: 0, reason: "Maintenance", enterpriseCode: "sibling" } }, true));
  await assert.rejects(control.openingControl({ ...selection, payload: {
    releaseCode: impact.releaseCode, checksum: "0".repeat(64) } }));
  assert.equal((await change(false, 0)).suspended, true);
  await assert.rejects(impactOwner.preflightContribution(request(impact)), /suspended/);
  assert.equal((await assetOwner.preflightContribution(request(assets))).ready, true);
  await assert.rejects(change(true, 0));
  assert.equal((await change(true, 1)).suspended, false);
  absent.add("wasteVerification");
  await assert.rejects(assetOwner.preflightContribution(request(assets)), /co-located.*wasteVerification/);
  absent.clear();
  const denied = request(assets);
  denied.authData.permissions.pop();
  await assert.rejects(assetOwner.preflightContribution(denied), /waste.review.approve/);
  const binding = await SERVICE.DefaultEWasteMarketplaceService.readBinding({ tenant: "default" });
  for (const name of ["storeCode", "programCode", "rewardTypeCode"]) assert.equal(binding[name], circaMarketplace[name]);
  const check = await impactOwner.preflightContribution(request(impact));
  assert(check.ready);
  assert.deepEqual(check.plan.requiredLocalOwners, ["wasteImpact", "wasteCore", "wasteSubmission"]);
  assert.deepEqual((await assetOwner.preflightContribution(request(assets))).plan.requiredLocalOwners,
    ["wasteCore", "wasteSubmission", "wasteVerification", "wasteImpact"]);
  assert.equal(attempts, 0);
  await assert.rejects(assetOwner.installContribution(request(assets)), /opening verification, impact/);
  assert.equal(attempts, 0);
  await impactOwner.installContribution(request(impact));
  assert.equal(attempts, 11);
  failureAt = 15;
  await assert.rejects(assetOwner.installContribution(request(assets)), /simulated interruption/);
  const progress = (await assetOwner.preflightContribution(request(assets))).plan;
  assert.equal(progress.current, 3);
  await assetOwner.installContribution(request(assets));
  assert.equal(attempts, 34);
  await assetOwner.installContribution(request(assets));
  assert.equal(attempts, 34);
  // Complete both opening releases without the historical adoption, then verify its original pins and stop.
  const evidence = require("../../../test/evidence/owner-sample-replay/retiredOperatorReleases.json").wasteOpeningSampleApprovals;
  const [previous] = require("../../../test/evidence/owner-sample-replay/wasteOpeningSampleApprovals.json").policies;
  const { code, tenant, receiver, scopeCode } = approvalOwner.scope(selection.tenant, previous.moduleName, previous.scopeCode);
  reviews.set(code, {
    code, tenant, receiver, scopeCode, entries: previous.entries, digest: previous.digest,
    status: "APPROVED", active: true, adoptedBy: selection.authData.loginId,
    adoptionSource: { moduleName: evidence.moduleName, version: evidence.section.version,
      releaseCode: "circa.ewaste:wasteOpeningSampleApprovals", checksum: evidence.releaseChecksum },
  });
  assert.equal((await assetOwner.preflightContribution(request(assets))).ready, true);
  assert.equal((await impactOwner.preflightContribution(request(impact))).ready, true);
  await assert.rejects(assetOwner.preflightContribution(request({ ...assets, checksum: "0".repeat(64) })), /reviewed Local/);
  ledger.get("wasteAsset/EWA-1042").assetStatus = "TRANSFERRED";
  await assert.rejects(assetOwner.installContribution(request(assets)), /conflicts.*EWA-1042/);
  assert.equal(attempts, 34);
  const row = [...reviews.values()].find(review => review.scopeCode === "openingSamples");
  Object.assign(row, { status: "REVOKED", active: false, revokedBy: "reviewer", revocationSource: row.adoptionSource });
  await assert.rejects(impactOwner.preflightContribution(request(impact)), /approval is unavailable/);
  assert.equal(attempts, 34);
});
