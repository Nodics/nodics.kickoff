/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
// Frozen reviewed fixture, not deployed authority or configuration-derived access.
const runtimePermissions = require("./fixtures/kickoffNativeRuntimePermissions.json");

/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module kickoff/test/runtimeEnterpriseResolutionAdoption @description Checks resolved Profile ownership and exact Local reference approvals without installed identity or publication qualification. @owner nodics.kickoff @layer test */
const test = require("node:test"), assert = require("node:assert/strict");
const { activeModuleNames, loadRuntime } = require("./helpers/configuration");
const manifest = require("./evidence/owner-sample-replay/axis-administration/circa.ewaste/data/manifest.json");
const reference = require("./evidence/owner-sample-replay/axis-administration/circa.ewaste/data/sample-v001/runtime-enterprise-lookup/records/runtimeEnterpriseLookup.json");
const evidence = require("./evidence/owner-sample-replay/axis-administration/circa.ewaste/data/sample-v001/runtime-customer-evidence/records/runtimeCustomerEvidence.json");
const sample = require("../modules/circa.ewaste/data/sample-v001/operations/records/circaEnterpriseData");

test("Local Commerce resolves remote Profile ownership while retaining the historical four-enterprise selection", () => {
  const commerce = loadRuntime("commerceServer", "kickoffLocal"), platform = loadRuntime("platformServer", "kickoffLocal");
  const authored = require("../envs/kickoffLocal/commerceServer/config/properties");
  assert.equal(authored.enterpriseResolution?.runtimeLookup, undefined);
  assert.equal(commerce.enterpriseResolution?.runtimeLookup, undefined);
  assert(!activeModuleNames(commerce).includes("profile"));
  assert(activeModuleNames(platform).includes("profile"));
  assert.equal(platform.profileRuntimeEnterpriseResolution.enabled, true);
  assert.equal(platform.runtimeRole.publication, "OPERATIONAL");
  assert.equal(platform.profileRuntimeEnterpriseResolution.runtimeRole, undefined);
  assert.equal(platform.apiExposure.categories.profileManagement.enabled, true);
  assert.deepEqual(platform.profileRuntimeEnterpriseResolution, { enabled: true });
  const release = manifest.sections.circaRuntimeEnterpriseLookup;
  assert.equal(release.selectionPolicy, "EXPLICIT");
  assert.deepEqual(release.environmentScope, ["LOCAL"]);
  assert.equal(release.destinationRole, "PLATFORM");
  assert.equal(platform.data.dataReleases.installers[release.installer], "DefaultRuntimeCallerApprovalService");
  assert.equal(reference.callerModule, "order");
  assert.equal(reference.principalCode, "apiAdmin");
  assert.equal(Object.hasOwn(reference, "serverCode"), false);
  assert.deepEqual(reference.enterprises, ["GREENPERKS_ONLINE", "GREENPERKS_RETAIL", "RENEWWORKS_REPAIR_REUSE", "LOOPCYCLE_RECYCLING"]);
  assert(reference.enterprises.every(code => Object.values(sample).some(item => item.code === code && item.tenant === commerce.defaultTenant)));
  assert(runtimePermissions.commerceServer.includes("profile.enterprise.search"));
  assert(commerce.runtimeIdentity.remoteModules.includes("profile"));
});

test("Local Waste private evidence approval retains its independent historical scope of Commerce", () => {
  const platform = loadRuntime("platformServer", "kickoffLocal");
  const waste = loadRuntime("wasteServer", "kickoffLocal");
  assert.deepEqual(platform.profileCustomerEvidence, { enabled: true });
  const release = manifest.sections.circaRuntimeCustomerEvidence;
  assert.equal(release.selectionPolicy, "EXPLICIT");
  assert.deepEqual(release.environmentScope, ["LOCAL"]);
  assert.equal(release.destinationRole, "PLATFORM");
  assert.equal(release.installer, "RUNTIME_CUSTOMER_EVIDENCE");
  assert.equal(platform.data.dataReleases.installers[release.installer], "DefaultRuntimeCallerApprovalService");
  assert.deepEqual(evidence, { callerModule: "eWaste", principalCode: "apiAdmin", enterprises: ["GREENPERKS_ONLINE"] });
  assert(runtimePermissions.wasteServer.includes("profile.customer.reference.read"));
  assert(waste.runtimeIdentity.remoteModules.includes("profile"));
  const authored = require("../envs/kickoffLocal/platformServer/config/properties");
  assert.equal(authored.profileRuntimeEnterpriseResolution, undefined);
  assert.equal(authored.profileCustomerEvidence, undefined);
});


test("peer runtimes inherit no Profile lookup selector or Profile-owned receiver policy", () => {
  for (const [server, environment] of [["commerceStagedServer", "kickoffLocal"], ["wasteServer", "kickoffLocal"],
    ["processServer", "kickoffLocal"], ["wcmsOnlineServer", "kickoffLocal"]]) {
    const p = loadRuntime(server, environment);
    assert.equal(p.enterpriseResolution?.runtimeLookup, undefined);
    assert.notEqual(p.profileRuntimeEnterpriseResolution?.enabled, true);
    assert.notEqual(p.profileCustomerEvidence?.enabled, true);
  }
});
