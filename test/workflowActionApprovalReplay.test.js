/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module nodics.kickoff/test/workflowActionApprovalReplay
 * @description Verifies exact Workflow first-use selections and immutable approval replay on the Process receiver.
 * @owner nodics.kickoff
 * @layer test
 * @override Retain each receiver, original release identity, approved subset and terminal revocation.
 */
"use strict";
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { frameworkRoot } = require("./helpers/configuration");
const projection = require(path.join(frameworkRoot,
  "nodics.foundation/modules/nConfig/src/service/defaultDeploymentConfigurationProjectionService"));

test("Process validates new action decisions and preserves the exact historical approval and revocation", async t => {
  const projectRoot = path.resolve(__dirname, "..");
  await projection.resolve({ projectRoot, frameworkRoot, environment: "kickoffLocal", server: "processServer" });
  const moduleName = "kickoffCore", sectionCode = "processWorkflowActionApprovals";
  const selector = { moduleName, sectionCode };
  const releaseCode = moduleName + ":" + sectionCode;
  const owner = SERVICE.DefaultRuntimeReceiverApprovalService;
  const imports = SERVICE.DefaultDataReleaseService;
  const registry = SERVICE.DefaultProcessActionAdapterRegistryService;
  const scopeCode = "deployedActionAdapters", tenant = "default";
  const authData = { tenant, entCode: "default", loginId: "reviewer", principalType: "human",
    tokenType: "access", userGroups: ["adminGroup"], permissions: ["import.sample.run", "profile.enterpriseAccess.assign"] };
  const originalSource = { moduleName, releaseCode, version: "0.0.1",
    checksum: "87bba0a5a7cd32cbbd0979d348355230f135a18785ba85a22e4dbdfe7a1d275a" };
  const evidence = path.join(__dirname, "evidence/owner-sample-replay");
  const pin = require(path.join(evidence, "workflowActionApprovalRelease.json"));
  const [member] = Object.keys(pin.section.files);
  const bytes = fs.readFileSync(path.join(evidence, "workflowActionApprovals.json"));
  const current = JSON.parse(bytes);
  assert.equal(createHash("sha256").update(bytes).digest("hex"), pin.section.files[member]);
  const decision = current.policies[0];
  assert.equal(current.contractVersion, 3);
  assert.equal(decision.digest, "0cf14762c7b22802ec3a06b818c55d233d0cf18d424ef127bd6ed5f2fec85ef7");
  assert.equal(decision.entries.length, 13);
  const discovered = registry.availableDeployedActions().map(action => registry.actionKey(action));
  for (const key of decision.entries) assert(discovered.includes(key), key + " has no owner declaration");
  for (const domain of ["product", "pricing", "inventory", "promotion", "tax"]) {
    for (const section of [domain + "PublicationWorkflow", domain + "EmployeePublicationWorkflow"]) {
      const source = imports.discoverManifestRelease({ moduleName: domain, sectionCode: section }, "init");
      assert.equal(source.invalidManifest, undefined);
      assert.equal(source.destinationRole, "PROCESS");
      assert.equal(source.owningDomain, domain);
      assert.equal(source.selectionPolicy, "EXPLICIT");
    }
  }
  await verifyFreshWorkflow(owner, imports, { tenant, authData });
  const replayRoot = fs.mkdtempSync(path.join(os.tmpdir(), "nodics-workflow-action-replay-"));
  t.after(() => fs.rmSync(replayRoot, { recursive: true, force: true }));
  const data = path.join(replayRoot, "data");
  fs.mkdirSync(path.dirname(path.join(data, member)), { recursive: true });
  const getRawModule = NODICS.getRawModule;
  t.after(() => { NODICS.getRawModule = getRawModule; });
  NODICS.getRawModule = function (name, ...args) {
    const raw = getRawModule.call(this, name, ...args);
    return name === moduleName ? { ...raw, path: replayRoot } : raw;
  };
  function restoredRelease(source, version, checksum) {
    const memberHash = createHash("sha256").update(source).digest("hex");
    fs.writeFileSync(path.join(data, member), source);
    fs.writeFileSync(path.join(data, "manifest.json"), JSON.stringify({
      contractVersion: 2, module: moduleName, sections: {
        [sectionCode]: { ...pin.section, files: { [member]: memberHash }, version },
      },
    }));
    const restored = imports.discoverManifestRelease(selector, "sample");
    assert.equal(restored.checksum, checksum);
    assert.equal(restored.version, version);
    return restored;
  }
  const archivedZero = restoredRelease(bytes, pin.section.version, pin.releaseChecksum);
  const request = { tenant, authData, contribution: archivedZero };
  const store = SERVICE.DefaultWorkflowRuntimeReceiverApprovalService;
  let retained;
  SERVICE.DefaultWorkflowRuntimeReceiverApprovalService = {
    get: async input => {
      owner.guardRead(input);
      assert.deepEqual(input.query, { code: scope.code, tenant });
      const result = retained ? [structuredClone(retained)] : [];
      return { code: "SUC_FIND_00000", count: result.length, result };
    },
    save: () => assert.fail("Replay attempted to insert another approval"),
    update: () => assert.fail("Replay attempted to change an approval"),
  };
  t.after(() => { SERVICE.DefaultWorkflowRuntimeReceiverApprovalService = store; });

  const scope = owner.scope(tenant, "workflow", scopeCode);
  const recorded = { code: scope.code, tenant, receiver: scope.receiver, scopeCode, entries: decision.entries,
    digest: decision.digest, status: "APPROVED", active: true, adoptedBy: "original-reviewer", adoptionSource: originalSource };
  assert.equal((await owner.preflightContribution(request)).approvalStates[0].status, "ABSENT");
  const unselectedTenant = "new-enterprise-tenant";
  await assert.rejects(owner.preflightContribution({ ...request, tenant: unselectedTenant,
    authData: { ...authData, tenant: unselectedTenant } }));
  assert(discovered.includes("copilotApi.refreshKnowledge"));
  assert(!decision.entries.includes("copilotApi.refreshKnowledge"));
  const newScope = owner.scope(tenant, "workflow", scopeCode);
  await owner.validateNewApproval(newScope, [decision.entries[0]], authData.entCode);
  await assert.rejects(owner.validateNewApproval(newScope, ["missingOwner.publish"], authData.entCode));
  await assert.rejects(owner.validateNewApproval(newScope, ["copilotKnowledge.refreshKnowledge"], authData.entCode));
  await assert.rejects(owner.validateNewApproval(newScope, [decision.entries[0], decision.entries[0]], authData.entCode));
  assert.equal(registry.validateDeployedActionApproval({ entries: [] }), false);

  async function replay(contribution) {
    const selected = { ...request, contribution };
    retained = structuredClone(recorded);
    assert.deepEqual(await owner.installContribution(selected), { data: { policies: 1 } });
    assert.deepEqual(retained, recorded);
    const subset = decision.entries.slice(1);
    retained = { ...recorded, entries: subset, digest: owner.digest(subset) };
    await assert.rejects(owner.installContribution(selected));
    retained = { ...recorded, status: "REVOKED", active: false, revokedBy: "revoking-reviewer",
      revocationSource: { ...originalSource, releaseCode: moduleName + ":revokeActions" } };
    assert.equal((await owner.preflightContribution(selected)).ready, false);
    await assert.rejects(owner.installContribution(selected));
    await assert.rejects(owner.open(request, "workflow", scopeCode));
  }
  await replay(archivedZero);

  const history = fs.readFileSync(path.join(evidence, "previous-release-zero.tar.gz"));
  const previous = execFileSync("tar", ["-xOzf", "-", "modules/kickoffCore/data/" + member], { input: history });
  assert.equal(createHash("sha256").update(previous).digest("hex"),
    "eeaca07c2186baeb9818580eb3099de7d1794bd905074704bc3471ca93cf7666");
  assert.deepEqual(JSON.parse(previous).policies, current.policies);
  assert.deepEqual(JSON.parse(previous).tenants, current.tenants);
  await replay(restoredRelease(previous, originalSource.version, originalSource.checksum));
});

/** Exercises the projected owner services against an empty receiver without changing Native data. */
async function verifyFreshWorkflow(owner, imports, request) {
  const lifecycle = SERVICE.DefaultProcessRuntimeLifecycleService;
  const source = imports.discoverManifestRelease({ moduleName: "profile", sectionCode: "employeeApplicationReview" }, "init");
  const contribution = SERVICE.DefaultProcessDefinitionContributionService;
  const [definition] = contribution.contributionDefinitions(source);
  const version = { code: definition.code + "_v1", definitionCode: definition.code, status: "PUBLISHED", version: 1,
    checksum: contribution.executionChecksum(definition), policy: definition.policy, graph: definition.graph,
    contributionCode: source.releaseCode, contributionOwner: source.moduleName, contributionChecksum: source.checksum,
    contributionVersion: source.version };
  const records = new Map();
  const previous = {
    DefaultWorkflowOperationControlService: SERVICE.DefaultWorkflowOperationControlService,
    DefaultWorkflowRuntimeReceiverApprovalService: SERVICE.DefaultWorkflowRuntimeReceiverApprovalService,
  };
  const read = row => ({ code: "SUC_FIND_00000", count: row ? 1 : 0, result: row ? [structuredClone(row)] : [] });
  const actions = { ...lifecycle, definitionService: () => ({ get: () => read({ ...definition, status: "PUBLISHED" }) }),
    versionService: () => ({ get: () => read(version) }), startInstance: async () => "started" };
  const target = { scope: "ownedStarts", code: definition.code, version: 1 };
  const command = async (runtimeOperation, change = false) =>
    (await actions.manageWorkflowDelegation({ ...request, runtimeOperation }, change)).data;
  const start = () => actions.startOwnedInstance({ tenant: request.tenant, authData: {
    tokenType: "service", principalType: "service", serviceId: "profile-service", tenant: request.tenant,
    entCode: "default", modules: ["workflow", "profile"], permissions: ["process.instance.start.internal"],
    runtimeInstanceId: "profile-instance", runtimeScope: { projectCode: "reference", environmentCode: "test",
      serverCode: "profileHost", instanceCode: "profile-instance", assignmentCode: "profile-start" } },
    runtimeOperation: { sourceModule: "profile", definitionCode: definition.code, instanceCode: "application-review",
      version: 1, context: { enterpriseCode: "default", requestedBy: "applicant" } } });
  try {
    SERVICE.DefaultWorkflowRuntimeReceiverApprovalService = {
      get(input) { owner.guardRead(input); return read(); },
    };
    SERVICE.DefaultWorkflowOperationControlService = {
      get(input) { owner.guardRead(input); return read(records.get(input.query.code)); },
      save(input) {
        owner.guardSave(input);
        assert.equal(input.options.insertOnly, true);
        assert(!records.has(input.model.code));
        records.set(input.model.code, structuredClone(input.model));
        return { code: "SUC_SAVE_00000", result: structuredClone(input.model) };
      },
      update(input) {
        owner.guardUpdate(input);
        const row = records.get(input.query.code);
        assert.equal(row.revision, input.query.revision);
        Object.assign(row, input.model.$set);
        return { code: "SUC_UPD_00000", result: { acknowledged: true, matchedCount: 1, modifiedCount: 1 } };
      },
    };
    await assert.rejects(start());
    const initial = await command(target);
    assert.equal(initial.enabled, false);
    const enroll = { ...target, expectedCode: initial.expectedCode, enabled: true, expectedRevision: 0, reason: "Enable review" };
    await assert.rejects(command({ ...enroll, tenant: "another" }, true));
    await assert.rejects(command({ ...enroll, expectedCode: "other" }, true));
    await assert.rejects(actions.manageWorkflowDelegation({ ...request, authData: { ...request.authData,
      userGroups: [], permissions: [] }, runtimeOperation: enroll }, true));
    assert.equal((await command(enroll, true)).revision, 1);
    assert.equal(await start(), "started");
    await assert.rejects(command({ ...enroll, enabled: false }, true));
    const checksum = version.contributionChecksum;
    version.contributionChecksum = "0".repeat(64);
    await assert.rejects(start());
    version.contributionChecksum = checksum;
    assert.equal((await command({ ...enroll, enabled: false, expectedRevision: 1 }, true)).revision, 2);
    await assert.rejects(start());
    assert.equal(records.size, 1);
    const business = { scope: "remoteActionEnterprises", code: "businessA" };
    const { getActiveEnterprises, getTenantForEnterprise } = NODICS;
    try {
      NODICS.getActiveEnterprises = () => ["businessA", "businessB"];
      NODICS.getTenantForEnterprise = code => code === "businessA" ? request.tenant : "other";
      assert.deepEqual((await actions.workflowDelegationOptions(request)).data.enterprises, ["businessA"]);
      await assert.rejects(command({ ...business, code: "businessB" }));
      const view = await command(business);
      assert.equal(view.enabled, false);
      const allow = { ...business, expectedCode: view.expectedCode, enabled: true, expectedRevision: 0, reason: "Enable dispatch" };
      assert.equal((await command(allow, true)).revision, 1);
      const live = await actions.workflowDelegation(request, business.scope, business.code);
      await live.verify();
      await assert.rejects(start());
      assert.equal((await command({ ...allow, enabled: false, expectedRevision: 1 }, true)).revision, 2);
      await assert.rejects(live.verify());
      await assert.rejects(actions.workflowDelegation(request, business.scope, business.code));
      assert.equal(records.size, 2);
    } finally {
      Object.assign(NODICS, { getActiveEnterprises, getTenantForEnterprise });
    }
  } finally {
    Object.assign(SERVICE, previous);
  }
}
