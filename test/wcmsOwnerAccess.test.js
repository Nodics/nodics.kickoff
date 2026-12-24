/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/**
 * @module test/wcmsOwnerAccess
 * @description Projects both WCMS receivers and exercises Media admission against in-memory receiver stores.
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
const controller = require(ownerArtifact(frameworkRoot, 'media', 'defaultCustomerMediaController', 'controller'));
const controls = new Map();
const historical = new Map();

/** Only database operations are simulated. Every access still passes nAuth's owner guards. */
function storage(owner) {
  const get = store => input => {
    owner.guardRead(input);
    const row = store.get(input.query.code);
    return { code: "SUC_FIND_00000", count: row ? 1 : 0, result: row ? [structuredClone(row)] : [] };
  };
  SERVICE.DefaultCmsRuntimeReceiverApprovalService = { get: get(historical) };
  SERVICE.DefaultMediaRuntimeReceiverApprovalService = { get: get(historical) };
  SERVICE.DefaultMediaOperationControlService = {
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

/** Preserve the old record shape, including adoption and withdrawal evidence. */
function record(tenant, moduleName, scopeCode, entry, revoked = false) {
  const owner = SERVICE.DefaultRuntimeReceiverApprovalService;
  const scope = owner.scope(tenant, moduleName, scopeCode);
  const source = { moduleName: "sample", releaseCode: "sample:original", version: "0.0.0", checksum: "a".repeat(64) };
  historical.set(scope.code, { code: scope.code, tenant, receiver: scope.receiver, scopeCode,
    entries: [entry], digest: owner.digest([entry]), adoptedBy: "signed", active: !revoked,
    status: revoked ? "REVOKED" : "APPROVED", adoptionSource: source,
    ...(revoked ? { revokedBy: "signed", revocationSource: source } : {}) });
}

/** Replace only external Profile transport and physical persistence for the real photo entry points. */
function photoCommands(tenant, customer) {
  const original = SERVICE.DefaultModuleService;
  const records = new Map();
  SERVICE.DefaultModuleService = { ...original, invokeModule: async call => {
    assert.equal(call.apiName, "/customer/identity");
    assert.equal(call.header["X-Enterprise-Code"], "shop");
    return { code: "SUC_PRFL_00000", data: { contractVersion: 1, tenant, enterpriseCode: "shop",
      customer: { loginId: "shopper", code: "shopper-1" } } };
  } };
  SERVICE.DefaultMediaReferenceLookupService = { loadReference: async (_, kind, code) => records.get(code) };
  SERVICE.DefaultMediaUploadService = { upload: async input => {
    assert.equal(input.tenant, tenant);
    assert.equal(input.ownerReference, "shopper-1");
    assert.equal(records.has(input.mediaCode), false);
    const row = { code: input.mediaCode, mimeType: input.files[0].mimeType, ownerReference: input.ownerReference, ownerType: input.ownerType,
      checksum: require("node:crypto").createHash("sha256").update(input.files[0].buffer).digest("hex") };
    records.set(input.mediaCode, row);
    return row;
  } };
  return (service, key, text = "photo", mimeType = "image/png") => {
    const principal = { tenant, loginId: "shopper", code: "shopper-1", principalType: "customer" };
    const request = { tenant, authorization: "Bearer fixture", submissionUpload: service,
      authData: { ...principal, entCode: "shop", tokenType: "access" },
      payload: { mimeType, idempotencyKey: key, contentBase64: Buffer.from(text).toString("base64") } };
    return customer.uploadEncoded(request);
  };
}

/** Verify first use, two independent write paths and terminal legacy revocations. */
async function exercise(tenant, staged) {
  const customer = SERVICE.DefaultCustomerMediaService;
  const cms = SERVICE.DefaultCmsDeliveryService;
  const media = SERVICE.DefaultMediaRetainedPublicationService;
  const permissions = ["media.folder.policy.manage"];
  const authData = { tenant, entCode: "shop", tokenType: "access", principalType: "human", loginId: "administrator",
    userGroups: ["adminGroup"], permissions };
  const employee = { tenant, authData };
  const direct = "customerUpload", delegated = "delegatedCustomerUpload";
  const scope = scopeCode => ({ ...employee, httpRequest: { params: { scopeCode } } });
  const read = async code => (await controller.inspectIntake(scope(code))).data;
  const change = async (observed, enabled, code = observed.scopeCode) => (await controller.changeIntake({
    ...employee, httpRequest: { params: { scopeCode: code }, body: { expectedCode: observed.expectedCode,
      expectedRevision: observed.revision, enabled, reason: "Reviewed intake" } } })).data;
  let placement = tenant;
  NODICS.getActiveEnterprises = () => ["shop", "other"];
  NODICS.getTenantForEnterprise = () => placement;
  const intake = (service, entCode = "shop") => customer.uploadsEnabled({ tenant, submissionUpload: service,
    authData: { tenant, entCode, tokenType: "access", principalType: "customer" } }, null);
  const delivery = SERVICE.DefaultMediaDeliveryService;
  const preview = { ...employee, mediaCode: "draft", authData: { ...authData, permissions: ["media.content.read"] } };
  const asset = { code: "draft", enterpriseCode: "shop", access: "PUBLIC", mimeType: "image/png", sizeBytes: 5 };
  const reader = { ...delivery, loadMedia: async () => asset, describeFile: () => ({ mediaCode: "draft" }) };
  const models = NODICS.getModels;
  NODICS.getModels = () => ({ [UTILS.createModelName("media")]: { versioned: true, rawSchema: { versionedReadMode: "CURRENT" } } });
  try {
    if (staged) {
      assert.equal((await reader.previewDraftImage(preview)).cacheControl, "no-store");
      await assert.rejects(reader.previewDraftImage({ ...preview, authData: { ...preview.authData, entCode: "other" } }));
      await assert.rejects(reader.previewDraftImage({ ...preview, authData: { ...preview.authData, permissions: [] } }));
      await assert.rejects(reader.deliver({ tenant, mediaCode: "draft" }), { code: "ERR_MED_00012" });
    } else await assert.rejects(reader.previewDraftImage(preview));
  } finally { NODICS.getModels = models; }
  assert.equal(await cms.immutableDelivery(employee), true);
  assert.equal(await media.isEnabled(employee), true);
  assert.equal(await intake(false), false);
  assert.equal(await intake(true), false);
  await assert.rejects(cms.immutableDelivery({ ...employee, tenant: "foreign" }));
  await assert.rejects(media.isEnabled({ ...employee, tenant: "foreign" }));
  const get = CONFIG.get;
  CONFIG.get = function (key, target) {
    const value = get.call(this, key, target);
    if (!["cms", "media"].includes(key) || target !== tenant) return value;
    return { ...value, publication: { ...value.publication, enabled: false, versionProviderEnabled: false } };
  };
  try {
    await assert.rejects(cms.immutableDelivery(employee));
    await assert.rejects(media.isEnabled(employee));
  } finally { CONFIG.get = get; }
  if (!staged) {
    await assert.rejects(read(direct));
    await assert.rejects(read(delegated));
    return;
  }
  await assert.rejects(read("retainedPublication"));
  const photo = photoCommands(tenant, customer);
  await assert.rejects(photo(false, "first-direct"), { code: "ERR_MED_00007" });
  const initial = await read(direct);
  assert.equal(initial.revision, 0);
  assert.equal(initial.canChange, true);
  assert.equal(initial.enabled, false);
  for (const missing of permissions) {
    authData.permissions = permissions.filter(value => value !== missing);
    await assert.rejects(read(direct));
    await assert.rejects(change(initial, true));
    authData.permissions = permissions;
  }
  await assert.rejects(controller.inspectIntake({ ...scope(delegated), authData: { ...authData, tokenType: "service" } }));
  await assert.rejects(change(initial, true, delegated));
  const granted = await change(initial, true);
  assert.equal(granted.revision, 1);
  await assert.rejects(change(initial, true));
  assert.equal(await intake(false), true);
  assert.equal(await intake(true), false);
  assert.equal(await intake(false, "other"), false);
  const stored = await photo(false, "first-direct");
  await assert.rejects(photo(true, "first-delegated"), { code: "ERR_MED_00007" });
  const proof = await customer.intakeDecision(employee, direct);
  await change(granted, false);
  await assert.rejects(proof.verify());
  assert.deepEqual(await photo(false, "first-direct"), stored);
  await assert.rejects(photo(false, "first-direct", "photo", "image/jpeg"), { code: "ERR_MED_00007" });
  await assert.rejects(photo(false, "first-direct", "changed"), { code: "ERR_MED_00007" });
  await assert.rejects(photo(false, "second-direct"), { code: "ERR_MED_00007" });
  assert.equal(await intake(false), false);
  const enabled = await change(await read(delegated), true);
  assert.equal(await intake(true), true);
  assert.equal(await intake(false), false);
  assert.equal(await customer.uploadsEnabled({ tenant, submissionUpload: true,
    authData: { tenant, entCode: "shop", tokenType: "service", principalType: "service" } }, null), false);
  const delegatedPhoto = await photo(true, "first-delegated");
  placement = "moved";
  assert.equal(await intake(true), false);
  await assert.rejects(change(enabled, false));
  placement = tenant;
  await change(enabled, false);
  assert.deepEqual(await photo(true, "first-delegated"), delegatedPhoto);
  await assert.rejects(photo(true, "second-delegated"), { code: "ERR_MED_00007" });
  assert.equal(await intake(true), false);
  record(tenant, "media", direct, "ENABLED");
  assert.equal(await intake(false), false, "suspension wins over a historical selection");
  assert.equal(await intake(false, "other"), true, "preserve the existing receiver decision");
  await change(await read(direct), true);
  record(tenant, "media", direct, "ENABLED", true);
  assert.equal(await intake(false), false);
  await assert.rejects(read(direct));
  return initial.expectedCode;
}

test("WCMS protects both receivers without Samples and isolates customer intake by path and Enterprise", async () => {
  const codes = new Set();
  for (const server of ["wcmsStagedServer", "wcmsOnlineServer"]) {
    await projection.resolve({ projectRoot, frameworkRoot, environment: "kickoffLocal", server });
    assert.equal(NODICS.getModule("media").rawSchema.mediaOperationControl.super, "runtimeOperationControl");
    const interceptors = require(ownerArtifact(frameworkRoot, 'media', 'interceptors', 'interceptors'));
    for (const [trigger, guard] of [["preGet", "guardRead"], ["preSave", "guardSave"], ["preUpdate", "guardUpdate"], ["preRemove", "fail"]]) {
      assert.equal(interceptors["mediaOperationControl" + trigger].handler, "DefaultRuntimeReceiverApprovalService." + guard);
      assert.throws(() => SERVICE.DefaultRuntimeReceiverApprovalService[guard]({}));
    }
    storage(SERVICE.DefaultRuntimeReceiverApprovalService);
    for (const tenant of ["default", "dedicated"]) {
      if (tenant !== "default") CONFIG.setProperties(structuredClone(CONFIG.getProperties()), tenant);
      const code = await exercise(tenant, server === "wcmsStagedServer");
      if (code) codes.add(code);
    }
  }
  assert.equal(codes.size, 2);
  assert.equal(controls.size, 4);
});
