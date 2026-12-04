/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module test/helpers/configuration
 * @description Supplies Kickoff fixture coordinates to the framework-owned configuration test harness.
 * @layer test
 * @owner nodics.kickoff
 * @override Place a project-specific fixture in the project test tree and import it from the tests that require it.
 */
"use strict";
/** Customer fixture coordinates only; configuration consumers and loader mechanics are framework-owned. */
const path = require("node:path");
const fs = require("node:fs");
const { createHash } = require("node:crypto");
const assert = require("node:assert/strict");
const projectRoot = path.resolve(__dirname, "../..");
const runtimeStart = require("nodics.foundation/modules/nTooling/src/service/project/defaultProjectRuntimeStartService");
const frameworkRoot = runtimeStart.resolveFrameworkRoot(projectRoot, process.env);
const { createProjectConfigurationTestHarness } = require(path.join(frameworkRoot,
  "nodics.foundation/modules/nTooling/test/helpers/projectConfiguration"));
const harness = createProjectConfigurationTestHarness({ projectRoot, frameworkRoot });
function reviewedReceiverApproval(sectionCode) {
  const data = path.join(projectRoot, "modules/kickoffCore/data");
  const { files, installer, selectionPolicy } = require(path.join(data, "manifest.json")).sections[sectionCode];
  assert.equal(installer, "RUNTIME_RECEIVER_APPROVALS");
  assert.equal(selectionPolicy, "EXPLICIT");
  assert.equal(Object.keys(files).length, 1);
  const [[relative, checksum]] = Object.entries(files);
  const bytes = fs.readFileSync(path.join(data, relative));
  assert.equal(createHash("sha256").update(bytes).digest("hex"), checksum);
  return JSON.parse(bytes);
}

function reviewedCommunicationTemplates() {
  const data = path.join(projectRoot, "modules/kickoffCore/data");
  const { files, selectionPolicy } = require(path.join(data, "manifest.json")).sections.processCommunicationTemplates;
  assert.equal(selectionPolicy, "EXPLICIT");
  for (const [relative, checksum] of Object.entries(files)) {
    assert.equal(createHash("sha256").update(fs.readFileSync(path.join(data, relative))).digest("hex"), checksum);
  }
  const records = suffix => {
    const matches = Object.keys(files).filter(file => file.endsWith(suffix));
    assert.equal(matches.length, 1);
    return Object.values(require(path.join(data, matches[0])));
  };
  return { templates: records("/commsProcessTemplateData.js"), versions: records("/commsProcessTemplateVersionData.js") };
}
module.exports = {
  ...harness,
  reviewedReceiverApproval,
  reviewedCommunicationTemplates,
  loadEnvironment: (environment = "kickoffLocal") => harness.loadEnvironment(environment),
  loadRuntime: (server, environment = "kickoffLocal", variables = {}) => harness.loadRuntime(server, environment, variables),
};
