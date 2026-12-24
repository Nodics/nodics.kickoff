/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module kickoff/test/helpers/runtimeAssignments
 * @description Project default service assignments from Profile Init without opening a database or starting a listener.
 * @layer test
 * @owner nodics.kickoff
 * @override Change the selected deployment in tests. Never copy permissions out of an installed credential.
 */
const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const path = require("node:path");

if (require.main === module) {
  // The Framework probe installs process globals. Keep them outside the owner's test doubles.
  const { frameworkRoot } = require("./configuration");
  const probe = require(ownerArtifact(frameworkRoot, 'config', 'defaultDeploymentConfigurationProjectionService'));
  probe.resolve({ frameworkRoot, projectRoot: path.resolve(__dirname, "../.."), environment: "kickoffLocal",
    server: "platformServer" }).then(() => {
    const graph = SERVICE.DefaultDeploymentModuleOwnershipService.runtimeTopology();
    const permissions = {}, targets = {};
    for (const { runtimeScope } of SERVICE.DefaultDeploymentAccessService.startupModels("default")) {
      const { serverCode, instanceCode } = runtimeScope;
      const rows = graph.filter(row => row.serverCode === serverCode && row.instanceCode === instanceCode);
      if (rows.length !== 1 || Object.hasOwn(permissions, serverCode)) throw new Error("Ambiguous Native test placement");
      permissions[serverCode] = runtimeScope.permissions;
      targets[serverCode] = rows[0].remoteModuleGrants;
    }
    process.stdout.write(JSON.stringify({ permissions, targets }));
  });
} else {
  module.exports = JSON.parse(require("node:child_process").execFileSync(process.execPath, [__filename],
    { encoding: "utf8", cwd: path.resolve(__dirname, "../..") }));
}
