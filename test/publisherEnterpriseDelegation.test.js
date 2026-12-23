/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/**
 * @module test/publisherEnterpriseDelegation
 * @description Projects publication workspaces and exercises the signed nPublish decision against in-memory receiver stores.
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
const registry = require(path.join(frameworkRoot,
  "nodics.platform/modules/backoffice/src/service/registry/defaultBackofficeCapabilityRegistryService"));
const controller = require(path.join(frameworkRoot,
  "nodics.foundation/modules/nPublish/src/controller/defaultPublicationLifecycleController"));
const controls = new Map();
const historical = new Map();

/** Only database operations are simulated. Every access still passes nAuth's owner guards. */
function storage(owner) {
  const get = store => input => {
    owner.guardRead(input);
    const row = store.get(input.query.code);
    return { code: "SUC_FIND_00000", count: row ? 1 : 0, result: row ? [structuredClone(row)] : [] };
  };
  SERVICE.DefaultPublishRuntimeReceiverApprovalService = { get: get(historical) };
  SERVICE.DefaultPublishOperationControlService = {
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

/** Use ordinary tenant-scoped administrator permissions. Every control is independently bound. */
async function exercise(tenant, server, prior) {
  const publisher = SERVICE.DefaultPublicationApprovalWorkflowService;
  const owner = SERVICE.DefaultRuntimeReceiverApprovalService;
  const enterpriseCode = "shop", principal = "deployment";
  const authData = { tenant, entCode: enterpriseCode, tokenType: "access", principalType: "human", loginId: "administrator",
    userGroups: ["adminGroup"], permissions: ["publish.lifecycle.withdraw", "publish.lifecycle.activate"] };
  const employee = { tenant, authData, httpRequest: { params: { enterpriseCode } } };
  const peer = { tenant, authData: { tenant, entCode: principal, tokenType: "service", principalType: "service",
    runtimeScope: { serverCode: "source" } } };
  const read = () => controller.inspectEnterpriseDelegation(employee);
  const change = body => controller.changeEnterpriseDelegation({ ...employee, httpRequest: { ...employee.httpRequest, body } });
  const open = () => publisher.openRuntimeEnterprise(peer, enterpriseCode);
  let placement = tenant;
  NODICS.getActiveEnterprises = () => ["shop", "foreign", "second"];
  NODICS.getTenantForEnterprise = code => code === "foreign" ? "other" : placement;
  const same = await publisher.openRuntimeEnterprise(employee, enterpriseCode);
  await same();
  await assert.rejects(publisher.openRuntimeEnterprise(employee, principal));
  await assert.rejects(open());
  const reader = { ...employee, authData: { ...authData, userGroups: ["adminGroup"], permissions: ["publish.lifecycle.withdraw"] } };
  assert.deepEqual(await controller.listEnterpriseDelegations(reader), ["shop"]);
  assert.equal((await controller.inspectEnterpriseDelegation(reader)).canChange, false);
  assert.deepEqual(await controller.listEnterpriseDelegations(employee), ["shop"]);
  for (const code of ["second", "foreign"]) {
    await assert.rejects(controller.inspectEnterpriseDelegation({ ...employee, httpRequest: { params: { enterpriseCode: code } } }));
  }
  const initial = await read();
  assert.equal(initial.canChange, true);
  assert.equal(initial.enabled, false);
  assert.equal(initial.revision, 0);
  const allow = { enabled: true, expectedCode: initial.expectedCode, expectedRevision: 0, reason: "Allow service" };
  for (const remove of authData.permissions) {
    await assert.rejects(controller.changeEnterpriseDelegation({ ...employee, authData: { ...authData,
      permissions: authData.permissions.filter(p => p !== remove) }, httpRequest: { ...employee.httpRequest, body: allow } }));
  }
  // Withdrawing a user permission during the owner read must cancel this write.
  const storage = SERVICE.DefaultPublishOperationControlService;
  const originalRead = storage.get;
  const originalRights = authData.permissions;
  storage.get = input => {
    const result = originalRead(input);
    authData.permissions = ["publish.lifecycle.withdraw"];
    return result;
  };
  try {
    await assert.rejects(change(allow));
    assert.equal(controls.has(initial.expectedCode), false);
  } finally {
    authData.permissions = originalRights;
    storage.get = originalRead;
  }
  await assert.rejects(change({ ...allow, server }));
  await assert.rejects(change({ ...allow, expectedCode: prior || "foreign" }));
  await assert.rejects(change({ ...allow, reason: "" }));
  assert.equal((await change(allow)).revision, 1);
  const verify = await open();
  await verify();
  await assert.rejects(publisher.openRuntimeEnterprise(peer, "second"));
  await assert.rejects(publisher.openRuntimeEnterprise(peer, "foreign"));
  placement = "other";
  await assert.rejects(open());
  await assert.rejects(verify());
  placement = tenant;
  await assert.rejects(change({ ...allow, enabled: false }));
  const suspended = await change({ ...allow, enabled: false, expectedRevision: 1 });
  assert.equal(suspended.enabled, false);
  await assert.rejects(open());
  await assert.rejects(verify());
  await change({ ...allow, expectedRevision: 2 });
  await assert.rejects(verify());
  const active = await open();
  const policy = CONFIG.get("publish", tenant).approvalWorkflow.runtimeEnterpriseScope;
  const get = CONFIG.get;
  CONFIG.get = function (key, selectedTenant) {
    const value = get.call(this, key, selectedTenant);
    if (key !== "publish" || selectedTenant !== tenant) return value;
    return { ...value, approvalWorkflow: { ...value.approvalWorkflow,
      runtimeEnterpriseScope: { ...policy, enabled: false } } };
  };
  try {
    await assert.rejects(active());
    await assert.rejects(read());
    await assert.rejects(open());
    await same();
  } finally { CONFIG.get = get; }
  peer.authData.entCode = "another";
  await assert.rejects(active());
  peer.authData.entCode = principal;
  const scope = owner.scope(tenant, "publish", "runtimeEnterprises");
  assert.equal(scope.receiver.server, server);
  const entries = ["second"];
  const record = { code: scope.code, tenant, receiver: scope.receiver, scopeCode: scope.scopeCode,
    entries, digest: owner.digest(entries), adoptedBy: "signed", active: true, status: "APPROVED",
    adoptionSource: { moduleName: "sample", releaseCode: "sample:original", version: "0.0.0", checksum: "a".repeat(64) } };
  historical.set(scope.code, record);
  await assert.rejects(open());
  await assert.rejects(read());
  const existing = await publisher.openRuntimeEnterprise(peer, "second");
  await existing();
  historical.set(scope.code, { ...record, status: "REVOKED", active: false, revokedBy: "signed", revocationSource: record.adoptionSource });
  await assert.rejects(existing());
  await assert.rejects(open());
  await assert.rejects(read());
  await same();
  return initial.expectedCode;
}

test("only the three owner receivers admit independent default and dedicated decisions through the Axis routes", async () => {
  const roles = new Set(["commerceServer", "commerceStagedServer", "wcmsStagedServer"]);
  const providers = [], codes = new Set();
  let previous;
  for (const server of [...roles, "platformServer", "processServer", "wasteServer", "wcmsOnlineServer"]) {
    await projection.resolve({ projectRoot, frameworkRoot, environment: "kickoffLocal", server });
    const capability = SERVICE.DefaultPublishBackofficeCapabilityService.getCapability();
    const role = CONFIG.get("runtimeRole");
    providers.push({ runtimeRole: role, backoffice: capability });
    const matches = capability.navigation.filter(item => item.backendWorkspace?.workspaceCode === "publish.enterpriseAccess");
    assert.equal(matches.length, Number(roles.has(server)), server);
    if (!roles.has(server)) continue;
    assert.deepEqual(matches[0].backendWorkspace.ownerSelector, { runtimeRoleCode: role.code, publicationRole: role.publication });
    assert.equal(NODICS.getModule("publish").rawSchema.publishOperationControl.super, "runtimeOperationControl");
    const routes = require(path.join(frameworkRoot, "nodics.foundation/modules/nPublish/src/router/routers")).publish.publicationEnterpriseDelegation;
    assert.equal(Object.keys(routes).length, 3);
    for (const route of Object.values(routes)) {
      assert(route.secured);
      assert.deepEqual(route.authTokenTypes, ["access"]);
      assert.equal(route.permission, "publish.lifecycle.withdraw");
      assert.equal(route.apiExposure, "publicationLifecycle");
      assert.equal(typeof controller[route.operation], "function");
    }
    const interceptors = require(path.join(frameworkRoot, "nodics.foundation/modules/nPublish/src/interceptors/interceptors"));
    for (const [trigger, guard] of [["preGet", "guardRead"], ["preSave", "guardSave"], ["preUpdate", "guardUpdate"], ["preRemove", "fail"]]) {
      assert.equal(interceptors["publishOperationControl" + trigger].handler, "DefaultRuntimeReceiverApprovalService." + guard);
      assert.throws(() => SERVICE.DefaultRuntimeReceiverApprovalService[guard]({}));
    }
    storage(SERVICE.DefaultRuntimeReceiverApprovalService);
    for (const tenant of ["default", "dedicated"]) {
      if (tenant !== "default") CONFIG.setProperties(structuredClone(CONFIG.getProperties()), tenant);
      previous = await exercise(tenant, server, previous);
      codes.add(previous);
    }
  }
  assert.equal(codes.size, 6);
  assert.equal(controls.size, 6);
  for (const aligned of registry.alignRoleNavigation("publish", providers)) {
    const entries = aligned.navigation.filter(row => row.backendWorkspace?.workspaceCode === "publish.enterpriseAccess");
    assert.equal(entries.length, 3);
    assert(contracts.validateNavigation(entries));
  }
});
