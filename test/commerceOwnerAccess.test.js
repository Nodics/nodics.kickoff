/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/**
 * @module test/commerceOwnerAccess
 * @description Exercises operational Store and Digital decisions and Staged Product assignments against in-memory receiver stores.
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

const folders = { store: "baseCommerce/modules/store", product: "baseCommerce/modules/product", digitalCore: "digitalCommerce/modules/digitalCore" };
const services = { store: "Store", product: "Product", digitalCore: "DigitalCommerce" };
const routes = name => require(path.join(frameworkRoot, "nodics.commerce/modules", folders[name], "src/router/routers"))[name].ownerAccess;
const principal = (tenant, entCode, permission) => ({ tenant, authData: { tenant, entCode, principalType: "human", loginId: "operator",
  userGroups: ["adminGroup"], tokenType: "access", permissions: [permission, "profile.enterpriseAccess.assign", "import.sample.run"] } });

/** Exercise both callback and direct calls to the same registered controller. */
function commands(name, tenant, enterprise, params = {}) {
  const { inspectOwnerAccess: inspect, changeOwnerAccess: change } = routes(name);
  const actor = principal(tenant, enterprise, inspect.permission);
  const controller = require(path.join(frameworkRoot, "nodics.commerce/modules", folders[name], "src/controller",
    "d" + inspect.controller.slice(1)));
  assert.equal(inspect.controller, change.controller);
  assert.equal(inspect.permission, change.permission);
  for (const route of [inspect, change]) {
    assert.equal(route.apiExposure, "commerceManagement");
    assert.deepEqual(route.authTokenTypes, ["access"]);
    assert.equal(route.secured, true);
  }
  const dispatcher = SERVICE.DefaultRequestHandlerPipelineService;
  global.CONTROLLER ||= {};
  global.CONTROLLER[inspect.controller] = controller;
  const read = (authData = actor.authData) => new Promise((resolve, reject) =>
    dispatcher.handleRequest.call({ ...dispatcher, LOG: { debug() {} } },
      { tenant, authData, router: inspect, httpRequest: { params } }, {}, {
        nextSuccess: (_request, result) => resolve(result.success.data),
        error: (_request, _response, error) => reject(error),
      }));
  const update = async (current, selection, enabled = true, extra = {}) =>
    (await controller.change({ ...actor, httpRequest: { params, body: { expectedCode: current.expectedCode,
      expectedRevision: current.revision, enabled, reason: "Reviewed owner decision", selection, ...extra } } })).data;
  return { read, update, actor };
}

const placements = new Map();
const stores = new Map();
function installDoubles() {
  SERVICE.DefaultEnterpriseProviderService = { resolveEnterpriseTenant: async code => placements.get(code) };
  SERVICE.DefaultLoggerService = { ...SERVICE.DefaultLoggerService, hasPrivateCaptureProtection: () => true };
  SERVICE.DefaultStoreService = { get: async input => {
    const row = stores.get(input.query.code);
    return { code: "SUC_FIND_00000", count: row ? 1 : 0, result: row ? [structuredClone(row)] : [] };
  } };
  for (const prefix of ["Product", "Store", "DigitalCore"]) storage(SERVICE.DefaultRuntimeReceiverApprovalService, prefix);
}
function history(request, name, scopeCode, entries, revoked = false) {
  const owner = SERVICE.DefaultRuntimeReceiverApprovalService;
  const tenant = request.tenant, { code, receiver } = owner.scope(tenant, name, scopeCode);
  const source = { moduleName: "sample", releaseCode: "sample:original", version: "0.0.0", checksum: "a".repeat(64) };
  historical.set(code, { code, tenant, receiver, entries, scopeCode, digest: owner.digest(entries), adoptedBy: "operator",
    status: revoked ? "REVOKED" : "APPROVED", active: !revoked, adoptionSource: source,
    ...(revoked ? { revokedBy: "reviewer", revocationSource: source } : {}) });
}

/** Rebuild the four exact signed pairs from the original approval through owner commands. */
async function verifyStore() {
  const owner = SERVICE.DefaultStorePlacementService;
  const { entries } = require("./evidence/owner-sample-replay/storePlacementReceiverApprovals.json").policies[0];
  const tenant = "default";
  const invoke = (caller, storeCode) => {
    const { tenant, principalEnterpriseCode, serviceId, ...runtimeScope } = caller;
    return owner.placement({ tenant, payload: { contractVersion: 2, storeCode }, authData: { tenant, entCode: principalEnterpriseCode,
      principalType: "service", tokenType: "service", modules: ["store"], permissions: ["commerce.store.read"],
      runtimeInstanceId: runtimeScope.instanceCode, runtimeScope, serviceId } });
  };
  for (const row of entries) {
    const purpose = row.callerRole === "COMMERCE" ? "cart" : "listing";
    const caller = owner.placementCaller(tenant, purpose);
    const prior = SERVICE.DefaultRuntimeReceiverApprovalService.resolveCallerEntries([row],
      { project: NODICS.getEnvironmentName(), environment: NODICS.getSelectedEnvironmentName() })[0];
    assert.deepEqual({ ...caller, placements: row.placements }, prior);
    for (const { storeCode, enterpriseCode } of row.placements) {
      placements.set(enterpriseCode, tenant);
      stores.set(storeCode, { tenant, code: storeCode, status: "ACTIVE", active: true, enterpriseRef: enterpriseCode,
        revision: 1, marketplaceCatalogVersion: "pinned" });
      const admin = commands("store", tenant, "default", { purpose, storeCode });
      await assert.rejects(invoke(caller, storeCode));
      const first = await admin.read();
      assert.equal(first.enabled, false);
      await assert.rejects(admin.update(first, "wrong"));
      await assert.rejects(admin.update(first, enterpriseCode, true, { caller }));
      const active = await admin.update(first, enterpriseCode);
      assert.equal(active.enabled, true);
      assert.equal((await invoke(caller, storeCode)).store.enterpriseCode, enterpriseCode);
      await assert.rejects(invoke({ ...caller, assignmentCode: "wrong" }, storeCode));
      await assert.rejects(admin.update(first, enterpriseCode, false));
    }
  }
  const staged = owner.placementCaller(tenant, "listing");
  await assert.rejects(invoke(staged, "agoraApparelStore"));
  await assert.rejects(commands("store", tenant, "default", { purpose: "other", storeCode: "circaMainStore" }).read());
  const storeCode = "circaMainStore";
  const admin = commands("store", tenant, "default", { purpose: "listing", storeCode });
  const active = await admin.read();
  const before = SERVICE.DefaultStoreService.get;
  let withdrawn;
  SERVICE.DefaultStoreService.get = async input => {
    SERVICE.DefaultStoreService.get = before;
    withdrawn = await admin.update(active, active.selection, false);
    return before(input);
  };
  await assert.rejects(invoke(staged, storeCode));
  await admin.update(withdrawn, active.selection);
  stores.get(storeCode).enterpriseRef = "default";
  await assert.rejects(invoke(staged, storeCode));
  const transfer = await admin.read();
  assert.equal(transfer.enabled, false);
  await assert.rejects(admin.update(transfer, active.selection));
  assert.equal((await admin.update(transfer, "default")).enabled, true);
  assert.equal((await invoke(staged, storeCode)).store.enterpriseCode, "default");
}

/** Enrollment never supplies POS, customer identity, Store or coupon authority. */
async function verifyDigital() {
  const owner = SERVICE.DefaultDigitalCommerceMerchantService;
  const admin = commands("digitalCore", "default", "default");
  const employee = () => structuredClone(admin.actor);
  const initial = await admin.read();
  await assert.rejects(owner.redemptionDecision(employee()));
  await assert.rejects(admin.update(initial, "ANY"));
  for (const permission of admin.actor.authData.permissions) {
    await assert.rejects(admin.read({ ...admin.actor.authData, permissions: admin.actor.authData.permissions.filter(p => p !== permission) }));
  }
  await assert.rejects(admin.read({ ...admin.actor.authData, tokenType: "service" }));
  const entry = require("./evidence/owner-sample-replay/defaultEnterpriseMerchantRedemption.json").policies[0].entries[0];
  const fresh = await admin.update(initial, entry.outletPolicy);
  assert.deepEqual(await owner.redemptionDecision(employee()), { storeRequired: true });
  const other = commands("digitalCore", "default", "GREENPERKS_ONLINE");
  assert.equal((await other.read()).enabled, false);
  await assert.rejects(other.update(fresh, "ENTERPRISE_ONLY"));
  controls.delete(fresh.expectedCode); // Simulate a separate existing deployment with only the signed receipt.
  history(employee(), "digitalCore", "merchantRedemption", [entry]);
  const installed = await admin.read();
  assert.equal(installed.selection, "STORE_REQUIRED");
  assert.equal(installed.enabled, true);
  const original = employee();
  assert.deepEqual(await owner.redemptionDecision(original), { storeRequired: true });
  const changed = await admin.update(installed, "ENTERPRISE_ONLY");
  await assert.rejects(owner.redemptionDecision(original));
  assert.deepEqual(await owner.redemptionDecision(employee()), { storeRequired: false });
  const suspended = await admin.update(changed, changed.selection, false);
  await assert.rejects(owner.redemptionDecision(employee()));
  await admin.update(suspended, entry.outletPolicy);
  history(employee(), "digitalCore", "merchantRedemption", [entry], true);
  await assert.rejects(owner.redemptionDecision(employee()));
  await assert.rejects(admin.read());
}

/** The same catalogue string is five independent assignments and never moves a partial request. */
async function verifyProducts() {
  const codes = new Set();
  const owner = SERVICE.DefaultProductListingAuthoringService;
  const evidence = require("./evidence/owner-sample-replay/retiredOperatorReleases.json");
  for (const name of Object.keys(evidence).filter(value => value.startsWith("productDirectListingCatalogue"))) {
    const { tenant, policies } = require("./evidence/owner-sample-replay/" + name + ".json");
    const { enterpriseCode, catalogVersion } = policies[0].entries[0];
    if (tenant !== "default") CONFIG.setProperties(structuredClone(CONFIG.getProperties()), tenant);
    placements.set(enterpriseCode, tenant);
    const admin = commands("product", tenant, enterpriseCode);
    const scope = { tenant, enterpriseCode };
    const open = () => owner.openDirectCatalogue({ tenant, authData: { tenant, entCode: enterpriseCode } }, scope);
    const first = await admin.read();
    assert.equal(first.enabled, false);
    await assert.rejects(open());
    await assert.rejects(admin.update(first, "*"));
    const active = await admin.update(first, catalogVersion);
    codes.add(active.expectedCode);
    const pin = await open();
    assert.equal(pin.catalogVersion, catalogVersion);
    const next = await admin.update(active, "nextStaged");
    await assert.rejects(pin.assertCurrent());
    assert.equal((await open()).catalogVersion, "nextStaged");
    placements.set(enterpriseCode, "moved");
    await assert.rejects(open());
    placements.set(enterpriseCode, tenant);
    const disabled = await admin.update(next, next.selection, false);
    await assert.rejects(open());
    await admin.update(disabled, catalogVersion);
    history(admin.actor, "product", "directListingCatalogue", policies[0].entries, true);
    await assert.rejects(open());
  }
  assert.equal(codes.size, 5);
}

test("Commerce resolves each private decision only under its owning receiver", async () => {
  const providers = { store: [], product: [], digitalCore: [] };
  for (const server of ["commerceServer", "commerceStagedServer"]) {
    await projection.resolve({ projectRoot, frameworkRoot, environment: "kickoffLocal", server });
    const runtimeRole = CONFIG.get("runtimeRole");
    for (const [name, rows] of Object.entries(providers)) {
      const backoffice = SERVICE["Default" + services[name] + "BackofficeCapabilityService"].getCapability();
      rows.push({ runtimeRole, backoffice });
      const items = backoffice.navigation.filter(row => row.backendWorkspace?.workspaceCode === name + ".ownerAccess");
      assert.equal(items.length, Number((name === "product") === (runtimeRole.publication === "STAGED")), name);
      if (items.length) assert(contracts.validateNavigation(items));
    }
    installDoubles();
    if (server === "commerceServer") {
      await verifyStore();
      await verifyDigital();
      await assert.rejects(commands("product", "default", "default").read());
    } else {
      await assert.rejects(commands("digitalCore", "default", "default").read());
      await verifyProducts();
    }
  }
  for (const [name, instances] of Object.entries(providers)) {
    for (const view of registry.alignRoleNavigation(name, instances)) {
      assert.equal(view.navigation.filter(row => row.backendWorkspace?.workspaceCode === name + ".ownerAccess").length, 1);
    }
  }
});
