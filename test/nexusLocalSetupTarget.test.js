/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module test/nexusLocalSetupTarget @description Verifies selected Nexus release owners resolve the Native Process receiver without starting a runtime. @owner nodics.kickoff @layer test */
const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const assert = require("node:assert/strict");
const path = require("node:path");
const { test } = require("node:test");
const { frameworkRoot, loadRuntime } = require("./helpers/configuration");
const projection = require(ownerArtifact(frameworkRoot, 'config', 'defaultDeploymentConfigurationProjectionService'));

test("Local Nexus setup targets co-hosted Engagement through its actual Process coordinates", async () => {
  const process = loadRuntime("processServer", "kickoffLocal");
  const local = { frameworkRoot, projectRoot: path.resolve(__dirname, ".."), environment: "kickoffLocal" };
  await projection.resolve({ ...local, server: "processServer" });
  const database = SERVICE.DefaultDatabaseConfigurationService;
  assert.equal(database.getDatabaseConfiguration("engagementApi", CONFIG.get("defaultTenant")).master.databaseName,
    "kickoffLocalEngagement");
  const selected = await projection.resolve({ ...local, server: "platformServer" });
  const source = selected.properties.backofficeApplicationInitialization.profiles.nexus.dataPackages;
  const prepared = SERVICE.DefaultBackofficeApplicationInitializationService.profile("nexus").dataPackages;
  assert.deepEqual(prepared.map(step => step.code), source.map(step => step.code));
  const code = "nexus.web:nexusEngagementOperational";
  const workflowCode = "media:mediaPublicationWorkflow";
  assert.deepEqual(source.find(step => step.code === workflowCode), { code: workflowCode, useOwnerRelease: true });
  assert.equal(selected.properties.backofficeApplicationInitialization.preparationReleases?.media, undefined);
  const workflow = SERVICE.DefaultBackofficeApplicationInitializationService.preparationRelease({}, workflowCode);
  const importer = SERVICE.DefaultDataReleaseService;
  assert.equal(workflow.dataType, undefined);
  const { dataType } = importer.preparationReleaseMetadata(workflowCode);
  assert.equal(dataType, "init");
  const release = importer.discoverPrerequisite({ moduleName: "media", sectionCode: "mediaPublicationWorkflow" }, dataType);
  const receiver = importer.releaseInstallerReceiver(release);
  assert.equal(receiver.server, process.runtimeIdentity.serverCode);
  assert.deepEqual(prepared.find(step => step.code === workflowCode), { code: workflowCode, ...workflow, dataType,
    targetServer: receiver.connectionName, targetRuntimeRole: process.runtimeRole.code });
  const passthrough = step => step.code !== code && step.code !== workflowCode;
  assert.deepEqual(prepared.filter(passthrough), source.filter(passthrough).map(item => {
    if (item.type === "MEDIA_ASSET_MANIFEST") return item;
    assert.equal(item.dataType, undefined);
    assert.equal(item.targetRuntimeRole, undefined);
    return { ...item, dataType: "sample", targetRuntimeRole: "WCMS_STAGED" };
  }));
  const { targetAuthority, ...step } = source.find(step => step.code === code);
  assert.deepEqual(targetAuthority, { publication: "OPERATIONAL" });
  assert.deepEqual(prepared.find(step => step.code === code), { ...step, dataType: "sample",
    targetServer: process.runtimeIdentity.serverCode, targetRuntimeRole: process.runtimeRole.code });
});
