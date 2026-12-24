/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module nodics.kickoff/test/locationRuntimeTopologyContract.test
 * @description Verifies that Waste resolves Location through the declared runtime composition and its gated receiver.
 * @layer test
 * @owner nodics.kickoff
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 */
"use strict";

const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const assert = require("node:assert/strict");
const path = require("node:path");
const { activeModuleNames, frameworkRoot, loadEnvironment, loadRuntime } = require("./helpers/configuration");

const projectRoot = path.resolve(__dirname, "..");
const environment = loadEnvironment();
const runtime = loadRuntime("wasteServer");
const serverPackage = require(
  path.join(projectRoot, "envs/kickoffLocal/wasteServer/package.json"),
);
assert.deepEqual(serverPackage.nodics.extends, [{ functionalModule: "waste" }, "location"]);
assert(!serverPackage.nodics.activeModules.modules.some(name => ["location", "nodics.location"].includes(name)));
const loadedModules = activeModuleNames(runtime);
for (const name of ["nodics.location", "nodics.waste", "waste"]) {
  assert(loadedModules.includes(name), name);
}
assert.equal(runtime.runtimeRole.code, "WASTE");
assert.equal(runtime.servers.default.endpoint.httpPort, 4370);
const locationModules = [
  "locationCore",
  "locationType",
  "locationMap",
  "locationSearch",
  "locationDraft",
  "locationApproval",
  "locationProjection",
];
for (const name of locationModules) {
  assert(activeModuleNames(runtime).includes(name), name);
}
assert.equal(
  runtime.database.default.mongodb.master.databaseName,
  "kickoffLocalWaste",
);
assert(
  !environment.topology.groups.backends.some(
    (item) => item.server === "locationServer",
  ),
);
console.log("Local Waste and Location topology contract passed");

const authoredGroupKeys = { commerceServer: ["loyalty"], processServer: ["communication", "engagement"], wasteServer: ["location"] };
for (const [server, groups] of Object.entries(authoredGroupKeys)) {
  const { database } = require(path.join(projectRoot, "envs", "kickoffLocal", server, "config/properties.js"));
  for (const group of groups) {
    assert.equal(database[group]?.inheritToMembers, true, `${server}/${group}`);
    assert.equal(Object.hasOwn(database, "nodics." + group), false, `${server}/${group}`);
  }
}
const { database: processDatabase } = require(path.join(projectRoot, "envs/kickoffLocal/processServer/config/properties.js"));
for (const group of ["communication", "nexus"]) {
  assert.deepEqual(processDatabase[group].mongodb.master.databaseName.path, ["database", "engagement", "mongodb", "master", "databaseName"]);
}

/** Verifies the customer-selected Local topology without starting runtimes. */
async function verifyConsolidatedTopology() {
  const projection = require(ownerArtifact(frameworkRoot, 'config', 'defaultDeploymentConfigurationProjectionService'));
  const { ownershipEvidence } = await projection.resolve({
    projectRoot, frameworkRoot, environment: "kickoffLocal", server: "wasteServer",
  });
  let locationClaimCount = 0;
  for (const name of locationModules) {
    const claims = ownershipEvidence.registrations.find(registration => registration.moduleName === name)?.authorityClaims;
    assert.ok(claims?.length, name);
    assert.ok(claims.every(claim => claim.authorityContext === "location.operational"), name);
    locationClaimCount += claims.length;
  }
  const contextClaims = ownershipEvidence.registrations.flatMap(registration => registration.authorityClaims)
    .filter(claim => claim.authorityContext === "location.operational");
  assert.equal(contextClaims.length, locationClaimCount);
  const waste = ownershipEvidence.registrations.find(registration => registration.moduleName === "wasteCore");
  assert.ok(waste?.authorityClaims.some(claim => claim.authorityContext === "wasteCore.wasteAsset"));

  const { consumeRuntime } = await import(
    ownerArtifact(frameworkRoot, 'nTooling', 'defaultProjectLocalResetMaintenanceService.mjs')
  );
  const scopes = [];
  for (const { server, env } of environment.topology.groups.backends) {
    const snapshot = projection.read({
      projectRoot, frameworkRoot, environment: "kickoffLocal", server, variables: env || {},
    });
    assert.equal(snapshot.properties.environment.class, "LOCAL");
    scopes.push({ ...await consumeRuntime(snapshot), server });
  }
  const expected = {
    platformServer: ["kickoffLocalPlatform"],
    wcmsStagedServer: ["kickoffLocalWcmsStaged"],
    wcmsOnlineServer: ["kickoffLocalWcmsOnline"],
    commerceStagedServer: ["kickoffLocalCommerceStaged"],
    commerceServer: ["kickoffLocalCommerce", "kickoffLocalLoyalty"],
    wasteServer: ["kickoffLocalWaste", "kickoffLocalLocation"],
    processServer: [
      "kickoffLocalProcess",
      "kickoffLocalCron",
      "kickoffLocalEngagement",
    ],
  };
  assert.equal(scopes.length, 7);
  for (const scope of scopes) {
    assert.deepEqual(
      [...new Set(scope.databases.map((item) => item.name))].sort(),
      expected[scope.server].slice().sort(),
      scope.server,
    );
  }
  const loyalty = require(path.join(frameworkRoot, "nodics.loyalty/package.json"));
  const commerceScope = scopes.find(scope => scope.server === "commerceServer");
  for (const moduleName of [loyalty.name, ...loyalty.requiredModules]) {
    assert.equal(commerceScope.databases.find(item => item.moduleName === moduleName)?.name,
      "kickoffLocalLoyalty", moduleName);
  }
  const wasteScope = scopes.find(scope => scope.server === "wasteServer");
  for (const moduleName of locationModules) {
    assert.equal(wasteScope.databases.find(item => item.moduleName === moduleName)?.name,
      "kickoffLocalLocation", moduleName);
  }
  const processScope = scopes.find(
    (scope) => scope.server === "processServer",
  );
  assert.equal(
    processScope.databases.find((item) => item.moduleName === "cronjob").name,
    "kickoffLocalCron",
  );
  const engagementModules = ["nodics.communication", "nodics.engagement"].flatMap(group => {
    const { name, requiredModules } = require(path.join(frameworkRoot, group, "package.json"));
    return [name, ...requiredModules];
  });
  const nexus = path.join(frameworkRoot, "nodics.accelerators/modules/nexus");
  const group = require(path.join(nexus, "package.json"));
  const content = require(path.join(nexus, "modules/nexus.web/package.json"));
  assert.equal(content.nodics.runtime.ownership, "sourceOnly");
  assert.deepEqual(content.nodics.extends, [group.name]);
  assert(!group.requiredModules.includes(content.name));
  // Source packs do not declare a database. The reset projection reports the server fallback.
  const databaseFor = name => processScope.databases.find(item => item.moduleName === name)?.name;
  assert.equal(databaseFor(content.name), "kickoffLocalProcess");
  for (const moduleName of [...engagementModules, group.name]) {
    assert.equal(processScope.databases.find(item => item.moduleName === moduleName)?.name,
      "kickoffLocalEngagement", moduleName);
  }
  console.log("Seven Local runtimes and eleven database mappings verified");
}
verifyConsolidatedTopology().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
