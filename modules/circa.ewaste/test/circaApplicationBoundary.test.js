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
 * @module circa.ewaste/test/circaApplicationBoundary @description Verifies inert Circa composition selects canonical owners and ordered setup releases without project adapters. @layer test @owner circa.ewaste */
const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const { frameworkRoot } = require("../../../test/helpers/configuration");
const test = require("node:test"),
  assert = require("node:assert/strict");
const config = require("../config/properties");
const fs = require("node:fs");
const path = require("node:path");
test("Circa setup consumes the linked collection network releases in dependency order", () => {
  assert.equal(config.backofficeApplicationInitialization.profiles.circa.dataPackages, undefined);
  const { applicationProfile, loadRuntime } = require("../../../test/helpers/configuration");
  const profile = applicationProfile(loadRuntime("platformServer"), "circa");
  const dependencies = [
    ["locationType:collection-categories", "wasteServer", "WASTE", "core"],
    ["wasteCollection:collection-capabilities", "wasteServer", "WASTE", "core"],
    ["eWaste:core-reference", "wasteServer", "WASTE", "core"],
    ["eWaste:drop-off-location", "wasteServer", "WASTE", "core"],
    ["circa.ewaste:network-enterprises", "platformServer", "PLATFORM", "sample"],
    ["circa.ewaste:network-addresses", "platformServer", "PLATFORM", "sample"],
    ["circa.ewaste:network-locations", "wasteServer", "WASTE", "sample"],
    ["circa.ewaste:network-points", "wasteServer", "WASTE", "sample"],
  ];
  const service = require(ownerArtifact(frameworkRoot, 'backoffice', 'defaultBackofficeApplicationInitializationService'));
  const steps = service.preparationSteps(profile);
  let previousOrder = 0;
  for (const [code, targetServer, targetRuntimeRole, dataType] of dependencies) {
    const selected = steps.filter(step => step.code === code);
    assert.equal(selected.length, 1, code);
    const [step] = selected;
    assert.equal(step.targetServer, targetServer);
    assert.equal(step.targetRuntimeRole, targetRuntimeRole);
    assert.equal(step.dataType, dataType);
    assert.equal(step.required, true);
    assert.equal(step.trigger, "USER");
    assert(step.order > previousOrder, code);
    previousOrder = step.order;
  }
});
test("the single Circa demo requires identity, operations and rewards without bypassing owner admission", () => {
  const { loadRuntime, applicationProfile } = require("../../../test/helpers/configuration");
  const packages = applicationProfile(loadRuntime("platformServer"), "circa").dataPackages;
  for (const code of [
    "circa.ewaste:profile",
    "circa.ewaste:operations",
    "circa.ewaste:loyalty",
  ]) {
    const selected = packages.filter((item) => item.code === code);
    assert.equal(selected.length, 1);
    assert.equal(selected[0].required, true);
    assert.equal(selected[0].trigger, "USER");
  }
  for (const code of [
    "media:mediaPublicationWorkflow",
    "circa.ewaste:content",
    "circa.ewaste:customer-workspace",
    "circa.ewaste:media",
  ])
    assert.equal(packages.find((item) => item.code === code).required, true);
  const media = packages.find((item) => item.code === "circa.ewaste:media");
  assert.equal(media.manifestModule, "circa.ewaste");
  assert.match(media.manifestPath, /^data\/sample-v001\//);
  const preparation = require(ownerArtifact(frameworkRoot, 'backoffice', 'defaultBackofficeApplicationInitializationService'));
  const steps = preparation.preparationSteps(applicationProfile(loadRuntime("platformServer"), "circa"));
  assert(steps.every((item) => item.required !== false));
  assert.equal(
    config.profileCustomerEligibility,
    undefined,
    "Publication must not enable production customer eligibility",
  );
  assert.equal(
    config.data?.dataReleases?.targetValidators,
    undefined,
  );
});
test("demo module contributes no executable service, controller or route", () => {
  assert.equal(fs.existsSync(path.join(__dirname, "../src")), false);
  const { frameworkRoot, loadRuntime } = require("../../../test/helpers/configuration");
  const { applicationCode } = require(ownerArtifact(frameworkRoot, 'eWaste', 'utils', 'utils'));
  assert.equal(config.eWaste.application.code, "CIRCA_EWASTE");
  const runtime = loadRuntime("wasteServer");
  assert.equal(runtime.eWaste.applicationCode, undefined);
  assert.equal(applicationCode(runtime.eWaste), config.eWaste.application.code);
  assert.equal(config.eWaste.marketplace, undefined);
  assert.equal(config.eWaste.rewardValuationService, undefined);
  assert.equal(config.eWaste.presentation, undefined);
  assert.equal(require("../data/sample-v001/experience/records/presentation.json").brandName, "Circa");
  assert.equal(config.circaEWaste, undefined);
  assert.equal(config.wasteImpact, undefined);
});

test("Circa keeps 44 reference choices and explicitly selects seven owner blocks", () => {
  const recipe = require("../data/sample-v001/application-preparation/recipe.json");
  const selections = [...recipe.dataPackages,
    ...recipe.referencePreparation.reviewedCircaPreparation.prerequisites];
  const references = selections.filter(step => step.code.startsWith("circa.ewaste:"));
  const blocks = selections.filter(step => step.useOwnerRelease === true);
  assert.equal(references.length, 44);
  assert.equal(blocks.length, 7);
  assert.equal(selections.length, references.length + blocks.length);
  assert(blocks.every(step => step.code.startsWith("eWaste:")));
  assert(blocks.every(step => Object.keys(step).sort().join(",") === "code,useOwnerRelease"));
});
