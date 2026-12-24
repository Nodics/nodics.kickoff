/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module test/localFileExportExposure @description Protects the exact Local export selection and WCMS delivery admission. @layer test @owner nodics.kickoff */
const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const assert = require("node:assert/strict");
const path = require("node:path");
const { test } = require("node:test");

test("Native export and WCMS delivery use exact receiver selections and owner defaults", (t) => {
  const { loadEnvironment, loadRuntime, frameworkRoot } = require("./helpers/configuration");
  const pipeline = require(ownerArtifact(frameworkRoot, 'router', 'defaultRequestHandlerPipelineService'));
  const onlineDenials = ["schemaApi", "schemaMaintenance", "dataImport", "mediaManagement"];
  const initialConfig = global.CONFIG;
  t.after(() => {
    if (initialConfig === undefined) delete global.CONFIG;
    else global.CONFIG = initialConfig;
  });
  for (const { server } of loadEnvironment().topology.groups.backends) {
    const stagedWcms = server === "wcmsStagedServer";
    const onlineWcms = server === "wcmsOnlineServer";
    const packageMetadata = require(path.join("..", "envs/kickoffLocal", server, "package.json")).nodics;
    const authored = require(path.join("..", "envs/kickoffLocal", server, "config/properties"));
    const exportSelections = (packageMetadata.runtimeConfigurationContributions || []).filter(selection =>
      selection.namespace === "apiExposure" && selection.path?.[1] === "dataExport");
    assert.deepEqual(exportSelections, stagedWcms ? [{
      moduleName: "export", namespace: "apiExposure", path: ["categories", "dataExport"],
    }] : [], server);
    assert.equal(authored.apiExposure?.categories?.dataExport, undefined, server);
    const effective = loadRuntime(server);
    global.CONFIG = { get: key => effective[key] };
    assert.equal(pipeline.isApiExposureEnabled("dataExport", { requireAdmission: true }), stagedWcms, server);
    assert.equal(pipeline.isApiExposureEnabled("dataExportStatus"), true, server);
    for (const category of onlineDenials) {
      assert.equal(pipeline.isApiExposureEnabled(category), !onlineWcms, server + " " + category);
      if (onlineWcms) assert.equal(authored.apiExposure?.categories?.[category], undefined, category);
    }
  }
});
