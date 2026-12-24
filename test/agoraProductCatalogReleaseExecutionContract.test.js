/*
 *  Copyright (c) 2026 Nodics All rights reserved.
 *
 *  This source code is licensed under the license found in the
 *  LICENSE file in the root directory of this source tree.
 */

"use strict";

const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const assert = require("node:assert/strict");
const path = require("node:path");
const test = require("node:test");

/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module kickoff/test/agoraProductCatalogReleaseExecutionContract
 * @description Verifies the Agora Product seed release is discoverable, Commerce-Staged gated, and executable through nImport without a live database.
 * @layer test
 * @owner agora.apparel
 */

const projectRoot = path.resolve(__dirname, "..");
const { frameworkRoot } = require('./helpers/configuration');
const moduleRoot = path.join(projectRoot, "modules/agora.apparel");
const releaseExecution = require(path.join(
  frameworkRoot, "nodics.foundation/modules/nData/nImport/import/test/helpers/releaseExecution",
));
let importRequests;

/** Runs the real destination admission against Staged schema definitions with an in-memory import port. */
async function service() {
  const foundation = (file) => require(path.join(frameworkRoot, "nodics.foundation/modules", file));
  const prepare = foundation("nTooling/test/helpers/projectRuntimePreparation.cjs");
  const runtime = await prepare({ projectRoot, frameworkRoot, environment: "kickoffLocal", server: "commerceStagedServer" });
  const files = require(ownerArtifact(frameworkRoot, 'config', 'defaultFilesLoaderService'));
  files.LOG = { debug() {}, info() {}, warn() {}, error() {} };
  const schemas = files.loadFiles("/src/schemas/schemas.js");
  assert(runtime.modules.includes("agora.apparel"), "Agora Apparel must be active in Commerce Staged");
  const destinations = runtime.modules.map((name) => [name, { rawSchema: schemas[name] }]);
  const fixture = releaseExecution({
    modules: {
      ...Object.fromEntries(destinations),
      "agora.apparel": {
        name: "agora.apparel", path: moduleRoot, parent: "kickoffModules",
        canonicalIdentity: "kickoffModules/agora.apparel",
        metaData: { nodics: { displayName: "Agora Apparel" } },
      },
    },
    environment: "kickoffLocal",
    runtimeRole: "COMMERCE_STAGED",
  });
  importRequests = fixture.imports;
  return fixture.service;
}

test("Agora Apparel commerce catalog release follows Commerce Staged nImport execution contract", async () => {
  const dataReleaseService = await service();
  const releases = dataReleaseService.discoverReleases("sample");
  const release = releases.find(
    (item) => item.releaseCode === "agora.apparel:agoraApparelCommerceCatalog",
  );

  assert(release, "agoraApparelCommerceCatalog release should be discoverable");
  assert.equal(release.dataType, "sample");
  assert.equal(release.sourceRoot, "sample-v001");
  assert.equal(release.version, "0.0.0");
  assert.equal(release.lifecycle, "PUBLISHABLE");
  assert.equal(release.destinationRole, "COMMERCE_STAGED");
  assert.deepEqual(release.environmentScope, [
    "LOCAL",
    "LOCAL_PRODUCTION_SIMULATION",
  ]);
  assert(
    release.declaredFiles.some((file) =>
      file.endsWith("agoraApparelProductData.js"),
    ),
  );
  assert(
    release.declaredFiles.some((file) =>
      file.endsWith("agoraApparelPriceRowData.js"),
    ),
  );
  assert(
    !release.declaredFiles.some((file) =>
      file.endsWith("agoraApparelInventoryBalanceData.js"),
    ),
  );
  assert(
    release.declaredFiles.some((file) =>
      file.endsWith("agoraApparelPromotionData.js"),
    ),
  );
  assert(
    !release.declaredFiles.some((file) =>
      file.endsWith("agoraApparelCouponBatchData.js"),
    ),
  );
  assert(
    !release.declaredFiles.some((file) =>
      file.endsWith("agoraApparelCouponData.js"),
    ),
  );
  const targets = dataReleaseService.releaseDestinationTargets(release);
  for (const [moduleName, schemaName] of [
    ["agoraCatalog", "apparelStyle"], ["agoraCatalog", "apparelVariantProfile"],
    ["product", "product"], ["product", "category"], ["product", "productVariant"],
  ]) {
    assert(targets.some(target => target.moduleName === moduleName && target.schemaName === schemaName),
      moduleName + " must own the release destination for " + schemaName);
  }
  assert.equal(dataReleaseService.validateDestination(release), true);

  const releaseRequest = {
    dataType: "sample",
    releaseCodes: ["agora.apparel:agoraApparelCommerceCatalog"],
    expectedReleases: {
      "agora.apparel:agoraApparelCommerceCatalog": release.version,
    },
  };
  await dataReleaseService.preflight({ tenant: "default", releaseRequest });
  await dataReleaseService.execute({
    tenant: "default",
    releaseRequest,
  });

  assert.deepEqual(importRequests[0].modules, ["agora.apparel"]);
  assert.equal(
    importRequests[0].dataReleasePlan[0].releaseCode,
    "agora.apparel:agoraApparelCommerceCatalog",
  );
  assert.equal(importRequests[0].dataReleasePlan[0].sourceRoot, "sample-v001");
  assert(
    importRequests[0].dataReleasePlan[0].declaredFiles.some((file) =>
      file.endsWith("agoraApparelProductData.js"),
    ),
  );
});

test("Agora domain Commerce releases separate each selected domain import plan", async () => {
  const dataReleaseService = await service();
  const releases = dataReleaseService
    .discoverReleases("sample")
    .filter((item) => item.destinationRole === "COMMERCE_STAGED");
  const releaseCodes = releases.map((item) => item.releaseCode).sort();

  assert.deepEqual(releaseCodes, [
    "agora.apparel:agoraApparelCommerceCatalog",
    "agora.apparel:agoraApparelPublicationPlan",
  ]);
  const catalog = releases.find(item => item.releaseCode === "agora.apparel:agoraApparelCommerceCatalog");
  const publicationPlan = releases.find(item => item.releaseCode === "agora.apparel:agoraApparelPublicationPlan");
  assert.deepEqual(publicationPlan.declaredFiles, ["sample-v001/publication/records/publicationPlan.json"]);
  assert(
    catalog.declaredFiles.some((file) =>
      file.endsWith("agoraApparelProductData.js"),
    ),
  );
  assert(
    catalog.declaredFiles.some((file) =>
      file.endsWith("agoraApparelPriceBookData.js"),
    ),
  );
  assert(
    !catalog.declaredFiles.some((file) =>
      file.endsWith("agoraApparelInventoryBalanceData.js"),
    ),
  );
  assert(
    catalog.declaredFiles.some((file) =>
      file.endsWith("agoraApparelPromotionData.js"),
    ),
  );
  assert(
    !catalog.declaredFiles.some((file) =>
      file.endsWith("agoraApparelCouponBatchData.js"),
    ),
  );
  assert(
    !catalog.declaredFiles.some((file) =>
      file.endsWith("agoraApparelCouponData.js"),
    ),
  );

  const releaseRequest = {
    dataType: "sample",
    releaseCodes,
    expectedReleases: Object.fromEntries(
      releases.map((release) => [release.releaseCode, release.version]),
    ),
  };
  await dataReleaseService.execute({
    tenant: "default",
    releaseRequest,
  });

  assert.deepEqual(
    importRequests.flatMap(request => request.dataReleasePlan.map(item => item.releaseCode)).sort(),
    releaseCodes,
  );
});
