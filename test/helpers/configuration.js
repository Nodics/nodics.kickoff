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

/** Guard against restoring retired releases or conventional Sample folders. */
function assertNoKickoffCoreData() {
  assert.throws(() => fs.lstatSync(path.join(projectRoot, "modules/kickoffCore/data")), { code: "ENOENT" });
}

function reviewedReceiverApproval(sectionCode, expectedRole) {
  const data = path.join(projectRoot, "modules/kickoffCore/data");
  assertNoKickoffCoreData();
  const retired = require("../evidence/owner-sample-replay/retiredOperatorReleases.json")[sectionCode];
  if (retired) {
    assert.equal(retired.moduleName, "kickoffCore");
    if (expectedRole) assert.equal(retired.section.destinationRole, expectedRole);
    const [[member, pin]] = Object.entries(retired.section.files);
    const file = path.join(data, member);
    const exact = require("./exactFixtureSource");
    const archived = JSON.parse(exact(file, pin));
    if (archived.contractVersion !== 4) return archived;
    const old = require("../evidence/owner-sample-replay/caller-placement-v3-checksums.json")[member];
    const original = JSON.parse(exact(file, old));
    assert.deepEqual(archived.policies.map(row => row.digest), original.policies.map(row => row.digest));
    return { ...original, contractVersion: 4 };
  }
  assert.fail("Missing exact retired approval evidence for " + sectionCode);
}

/** Historical receipt evidence only. Current template choices come from deployed senders. */
function reviewedCommunicationTemplates() {
  const data = path.join(projectRoot, "test/evidence/owner-sample-replay/fulfillment-communication/kickoffCore/data");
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
/** Projects authored rows through Pricing as nImport does before writing to the fixture's generated storage. */
async function importedPriceRows(books, rows, tenant) {
  const owner = require(path.join(frameworkRoot,
    "nodics.commerce/modules/baseCommerce/modules/pricing/src/service/defaultPricingRowImportService"));
  const previous = global.SERVICE;
  global.SERVICE = { ...previous, DefaultPriceBookService: {
    get: async ({ tenant: partition, query }) => {
      const result = books.filter(book => book.tenant === partition &&
        Object.entries(query).every(([key, value]) => book[key] === value));
      return { code: "SUC_FIND_00000", count: result.length, result };
    },
  } };
  try { return await owner.prepareImportRows({ tenant }, rows, books); }
  finally {
    if (previous === undefined) delete global.SERVICE;
    else global.SERVICE = previous;
  }
}

module.exports = {
  importedPriceRows,
  ...harness,
  assertNoKickoffCoreData,
  reviewedReceiverApproval,
  reviewedCommunicationTemplates,
  /**
   * Project the selected environment without launching a receiver.
   * @param {string} [environment] Test deployment to resolve.
   * @returns {Object} Effective environment properties.
   */
  loadEnvironment: (environment = "kickoffLocal") => harness.loadEnvironment(environment),
  /**
   * Resolve the test receiver through the shared configuration harness.
   * @param {string} server Selected server package.
   * @param {string} [environment] Parent deployment.
   * @param {Object} [variables] Launch values used for this projection.
   * @returns {Object} Effective receiver configuration.
   */
  loadRuntime: (server, environment = "kickoffLocal", variables = {}) => harness.loadRuntime(server, environment, variables),
};
