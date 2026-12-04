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
 * @module test/localResetCoverageContract
 * @description Verifies disabled Native live reset, empty deletion scope and retained historical scope evidence.
 * @owner nodics.kickoff
 */
const assert = require("node:assert/strict");
const path = require("node:path");
const { test } = require("node:test");

const projectRoot = path.resolve(__dirname, "..");
const configuration = require("./helpers/configuration");
const { frameworkRoot } = configuration;
const foundation = path.join(frameworkRoot, "nodics.foundation/modules");
const projection = require(path.join(foundation, "nConfig/src/service/defaultDeploymentConfigurationProjectionService"));
const nSystem = require(path.join(foundation, "nSystem/src/service/operations/defaultLocalResetProviderService"));
const coordinator = require(path.join(frameworkRoot,
  "nodics.platform/modules/backoffice/src/service/operations/defaultBackofficeLocalResetCoordinatorService"));
const retiredScope = require("./fixtures/nativeLiveResetScopeBeforeRetirement.json");

test("Native Local inherits disabled empty live reset without loading retired scope evidence", async (context) => {
  const previous = Object.fromEntries(["CONFIG", "NODICS", "CLASSES", "SERVICE"].map(key => [key, global[key]]));
  context.after(() => { for (const [key, value] of Object.entries(previous)) {
    if (value === undefined) delete global[key]; else global[key] = value;
  } });
  const environment = "kickoffLocal";
  const topology = configuration.loadEnvironment(environment).topology.groups.backends;
  const projectCode = require("../package.json").name;
  const projected = new Map();
  for (const { server } of topology) {
    projected.set(server, await projection.readAsync({ projectRoot, frameworkRoot, environment, server }));
  }
  const platform = projected.get("platformServer").properties;
  global.CONFIG = { get: key => platform[key] };
  global.NODICS = {
    getEnvironmentName: () => projectCode, getSelectedEnvironmentName: () => environment,
    getServerName: () => "platformServer", getEnvironmentPath: () => projectRoot,
    getNodicsHome: () => path.join(frameworkRoot, "nodics.foundation"),
  };
  global.CLASSES = { NodicsError: class extends Error {
    constructor(code, message) { super(message || code); this.code = code; }
  } };
  global.SERVICE = {
    DefaultDeploymentModuleOwnershipService: {
      runtimeTopology: () => topology.map(({ server }) => {
        const { properties, ownershipEvidence, modules } = projected.get(server);
        return { projectCode, environmentCode: environment, serverCode: server, nodeCode: null,
          instanceCode: properties.runtimeIdentity.instanceCode, runtimeRole: properties.runtimeRole, modules,
          remoteModules: ownershipEvidence.remoteSourceModules };
      }),
    },
    DefaultDeploymentConfigurationProjectionService: { readAsync: async ({ server }) => projected.get(server) },
    DefaultLocalResetProviderService: nSystem,
  };

  assert.equal((await coordinator.status()).reason, "LOCAL_RESET_DISABLED");
  assert.equal(projected.size, 7);
  assert.deepEqual(await coordinator.expectedProviders(), []);
  assert.equal(platform.backofficeReset.providers, undefined);
  assert.equal(retiredScope.evidenceType, "RETIRED_LIVE_RESET_SOURCE_SCOPE");
  assert.deepEqual(retiredScope.totals, { serviceOccurrences: 460, requiredAssertions: 26, searchIndexes: 10 });
  for (const [server, { properties, ownershipEvidence }] of projected) {
    const policy = nSystem.resolvePolicy(properties.dataResetProvider, properties.runtimeRole);
    assert.equal(policy.enabled, false, server);
    assert.equal(policy.allowMissingModelServices, false, server);
    assert.equal(policy.environmentAllowlist, null, server);
    assert.equal(nSystem.describePolicy(properties, environment), undefined, server);
    assert.equal(properties.dataResetProvider.profiles, undefined, server);
    assert.equal(policy.modules, undefined, server);
    assert.deepEqual(policy.serviceNames, [], server);
    assert.deepEqual(policy.requiredServiceNames, [], server);
    assert.deepEqual(nSystem.searchInventory(policy), [], server);
    assert(properties.dataResetProvider.contributions.system, server + ": active Framework inventory remains owned");
    assert.throws(() => nSystem.describePolicy({ ...properties,
      dataResetProvider: { ...properties.dataResetProvider, enabled: true },
    }, environment), /service boundary/, server + ": enablement alone cannot recover a retired scope");
    const metadata = require(path.join(projectRoot, "envs", environment, server, "package.json"));
    assert.equal((metadata.nodics.runtimeConfigurationContributions || [])
      .some(entry => entry.namespace === "dataResetProvider"), false, server);
    assert(ownershipEvidence.registrations.some(item => item.moduleName === "system" && item.ownershipScope === "runtimeLocal"));
  }
  assert.equal(require("../modules/kickoffCore/config/properties").dataResetProvider, undefined);
});
