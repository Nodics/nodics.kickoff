/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/**
 * @layer test
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module test/kickoffLocalFreshBootstrapContract @description Prevents project-local holds from disabling the framework-owned mandatory Init startup lifecycle. @owner nodics.kickoff */
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { loadRuntime, frameworkRoot, activeModuleNames } = require("./helpers/configuration");
const projectRoot = path.resolve(__dirname, "..");
const projection = require(path.join(
  frameworkRoot,
  "nodics.foundation/modules/nConfig/src/service/defaultDeploymentConfigurationProjectionService",
));

test("kickoffLocal derives the fresh Platform Init plan from the active owners", async (t) => {
  const defaults = require(path.join(
    frameworkRoot,
    "nodics.foundation/modules/nData/nImport/import/config/properties",
  )).data.dataReleases.types.init;
  const local = require("../envs/kickoffLocal/config/properties");
  const authoredPlatform = require("../envs/kickoffLocal/platformServer/config/properties");
  assert.equal(authoredPlatform.data, undefined);
  assert.equal(defaults.startupExecution, true);
  assert.deepEqual(defaults.startupProfileSelections, []);
  for (const authored of [local, authoredPlatform]) {
    const releases = authored.data?.dataReleases;
    assert.equal(releases?.types?.init?.startupExecution, undefined);
    assert.equal(releases?.types?.init?.startupProfileSelections, undefined);
    assert.equal(releases?.initializationProfiles?.axisIdentityDefinitions, undefined);
    assert.equal(releases?.initializationProfiles?.contentAccessDefinitions, undefined);
    assert.equal(releases?.initializationProfileDefaults?.axisAccessDefinitions, undefined);
    assert.equal(releases?.initializationProfileDefaults?.axisContentAccessDefinitions, undefined);
  }

  const platform = await projection.resolve({
    projectRoot,
    frameworkRoot,
    server: "platformServer",
    environment: "kickoffLocal",
    variables: {
      NODICS_BOOTSTRAP_ADMIN_PASSWORD: "fixture-admin-password-for-offline-plan",
      NODICS_BOOTSTRAP_SERVICE_PASSWORD: "fixture-service-password-for-offline-plan",
      NODICS_API_KEY: "fixture-runtime-proof-for-offline-plan-only",
    },
  });
  const policy = platform.properties.data.dataReleases.types.init;
  assert.equal(policy.startupExecution, true);
  assert.deepEqual(policy.startupProfileSelections, []);
  assert(NODICS.isModuleActive("profile"));

  const receiptsByTenant = new Map();
  const owner = {
    ...SERVICE.DefaultDataReleaseService,
    getInstallations: async (tenant) => receiptsByTenant.get(tenant) || [],
    executePreparedPlan: async (_request, plan) => plan,
  };
  assert.deepEqual(owner.selectedStartupProfileCodes(policy), []);
  const ownedStartupProfiles = Object.entries(owner.ownedInitializationProfiles())
    .filter(([, profile]) => profile.startup)
    .map(([code, { dataTemplate, steps }]) => ({ code, template: dataTemplate, steps }));
  assert.deepEqual(ownedStartupProfiles, [
    {
      code: "axisIdentityDefinitions", template: "axisAccessDefinitions",
      steps: [{ dataType: "init", releaseCodes: ["axis:accessGroups"] }],
    },
    {
      code: "contentAccessDefinitions", template: "axisContentAccessDefinitions",
      steps: [{ dataType: "init", releaseCodes: ["cms:businessAccessGroups"] }],
    },
  ]);
  const startupCodes = ownedStartupProfiles.map(({ code }) => code);
  assert.deepEqual(
    platform.initializationProfiles.filter(({ code }) => startupCodes.includes(code)),
    ownedStartupProfiles.map(({ code, template }) => ({ code, template })),
  );

  // Empty receipts and Enterprise rows represent fresh storage. Capture the approved plan before any import.
  t.mock.method(SERVICE.DefaultEnterpriseTenantProvisioningService, "rows", async () => []);
  const plan = await owner.installStartupReleases({ tenant: "default" });
  assert.equal(plan.dataType, "init");
  assert.deepEqual(plan.requestSelection.requestedReleaseCodes, [
    "axis:accessGroups",
    "cms:businessAccessGroups",
    "copilotProvider:platformBudget",
    "profile:init-v001",
  ]);
  const releaseCodes = plan.releases.map(({ releaseCode }) => releaseCode);
  // Only owners with a contributed permission catalogue enter the startup graph.
  for (const retired of ["catalog:permissionCatalogue", "wcmsExperience:permissionCatalogue"]) {
    assert.equal(releaseCodes.includes(retired), false);
  }
  assert.equal(releaseCodes.length, 66);
  assert.equal(
    createHash("sha256").update(JSON.stringify(releaseCodes)).digest("hex"),
    "4ed196afca0ad8b51188bd68cad46fc4d27838334a57b5c1edd55aab964782b0",
    "The ordered startup release graph must match the reviewed Native Platform plan",
  );

  const dedicated = { tenant: "fixture-dedicated" };
  await assert.rejects(owner.installStartupReleases(dedicated), /Referenced partition prerequisite is not current/);
  receiptsByTenant.set("default", plan.releases.map((release) => ({
    code: owner.installationCode("default", release),
    tenant: "default",
    environment: "kickoffLocal",
    releaseCode: release.releaseCode,
    moduleName: release.moduleName,
    dataType: "init",
    version: release.version,
    checksum: release.checksum,
    status: "CURRENT",
  })));
  const derived = await owner.installStartupReleases(dedicated);
  assert(derived.referenceReleases.length > 0);
  assert(derived.releases.every((release) => release.tenant === dedicated.tenant));
  assert(derived.referenceReleases.every((release) => release.tenant === "default"));
  try {
    policy.startupProfileSelections = [{
      environmentCode: "kickoffLocal", serverCode: "platformServer", profileCodes: startupCodes,
    }];
    const explicit = await owner.installStartupReleases(dedicated);
    assert.deepEqual(derived.releases, explicit.releases);
    assert.deepEqual(derived.referenceReleases, explicit.referenceReleases);
  } finally {
    policy.startupProfileSelections = [];
  }

  for (const server of ["wasteServer", "processServer", "wcmsStagedServer", "wcmsOnlineServer", "commerceServer", "commerceStagedServer"]) {
    const runtime = loadRuntime(server);
    assert.deepEqual(runtime.data.dataReleases.types.init.startupProfileSelections, [], server);
    assert.equal(activeModuleNames(runtime).includes("profile"), false, server);
  }
});

test("kickoffLocal intentionally seeds the stable proof used after fresh Init", () => {
  const auth = require(path.join(
    frameworkRoot,
    "nodics.foundation/modules/nAuth/config/properties",
  ));
  const local = require("../envs/kickoffLocal/config/properties");
  assert.equal(auth.bootstrapIdentity, undefined);
  assert.equal(local.bootstrapIdentity, undefined);
  assert.equal(auth.defaultAuthDetail.apiKey.name, "NODICS_API_KEY");
  const profile = require(path.join(frameworkRoot,"nodics.platform/modules/profile/config/properties"));
  assert.deepEqual(profile.bootstrapIdentity.serviceApiKey, {$config:"ref",path:"defaultAuthDetail.apiKey"});
  const effective = loadRuntime("platformServer", "kickoffLocal", {
    NODICS_API_KEY: "stable-local-runtime-proof-for-contract-check",
    NODICS_BOOTSTRAP_SERVICE_API_KEY:
      "separate-framework-provisioning-proof-for-contract-check",
  });
  assert.equal(effective.bootstrapIdentity.serviceApiKey, effective.defaultAuthDetail.apiKey);
});
