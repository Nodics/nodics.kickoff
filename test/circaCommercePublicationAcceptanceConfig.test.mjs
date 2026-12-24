/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module test/circaCommercePublicationAcceptanceConfig
 * @description Verifies reference catalogue expectations and exact environment evidence through the generic acceptance input API.
 * @layer test
 * @owner nodics.kickoff
 */
import { ownerArtifact } from 'nodics.foundation/modules/nTooling/test/helpers/projectConfiguration.js';
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import test from "node:test";
const require = createRequire(import.meta.url);
const { frameworkRoot, loadRuntime, loadEnvironment } = require("./helpers/configuration");
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceInputs = require("./fixtures/acceptance.json");
const nativeInputs = require("./fixtures/acceptance/kickoffLocal.json");
const publicationPlan = require("../modules/circa.ewaste/data/sample-v001/publication/catalogue/records/publicationPlan.json");
const owner = await import(pathToFileURL(ownerArtifact(frameworkRoot, 'product', 'defaultCommercePublicationAcceptanceService.mjs')));
const tooling = await import(pathToFileURL(ownerArtifact(frameworkRoot, 'nTooling', 'defaultProjectEnvironmentConfigurationService.mjs')));

test("catalogue assertions and retained receipts live in testing scope rather than startup properties", () => {
  const source = sourceInputs.circaCommercePublication;
  assert.equal(source.catalogs.length, 1);
  assert.deepEqual(Object.keys(source.catalogs[0]).sort(), ["catalogVersion", "locale", "mediaModules", "storeCode"]);
  assert.equal(source.catalogs[0].catalogVersion, "circaStaged");
  assert.equal(source.catalogs[0].storeCode, "circaMainStore");
  assert.equal(source.catalogs[0].locale, "en");
  assert.deepEqual(source.catalogs[0].mediaModules, ["circa.ewaste"]);
  assert.deepEqual(Object.keys(nativeInputs.circaCommercePublication.catalogs[0]), ["publications"]);
  assert.equal(require("../modules/circa.ewaste/config/properties").tooling?.acceptance, undefined);
  assert.equal(require("../envs/kickoffLocal/commerceStagedServer/config/properties").tooling?.acceptance, undefined);
});
test("the existing named CLI profile and Product validator consume all 48 exact tuples", () => {
  const acceptance = tooling.projectRuntimeAcceptance(projectRoot, loadEnvironment("kickoffLocal"), { role: "COMMERCE_STAGED" }, {});
  assert.equal(owner.commercePublicationAcceptanceArgument(["--acceptance=circaCommercePublication"]), "circaCommercePublication");
  const chosen = owner.selectCommercePublicationAcceptance(acceptance, "circaCommercePublication");
  assert.equal(Object.hasOwn(chosen.catalogs[0], "productCodes"), false);
  const [catalog] = owner.resolveCommercePublicationFixtures(chosen, {
    projectRoot,
    configuration: loadEnvironment("kickoffLocal"),
  }).catalogs;
  assert.deepEqual(catalog.productCodes,
    publicationPlan.items.filter(item => item.domain === "product").map(item => item.rootCode));
  assert.deepEqual(acceptance.commercePublication.catalogs.map(c => c.catalogVersion),
    ["agoraApparelStaged"]);
  assert.equal(catalog.productCodes.length, 43);
  assert.equal(owner.commerceProductPublicationFixtures(catalog).length, 43);
  assert.deepEqual(catalog.publications.product.map(({ rootCode }) => rootCode),
    publicationPlan.items.filter(item => item.domain === "product").map(item => item.rootCode));
  for (const receipt of catalog.publications.product) assert.match(receipt.targetVersion, /^[a-f0-9]{64}$/);
  assert.deepEqual(Object.keys(catalog.publications).sort(), ["inventory", "media", "pricing", "product", "promotion", "tax"]);
  assert.equal(crypto.createHash("sha256").update(JSON.stringify(catalog.publications)).digest("hex"),
    "88b062d667b7481e62d7dc37414bde9c7f6106fd599cab8548a5edd215bd8b68",
    "Retained receipt tuples changed without an explicit evidence update");
  assert.equal(loadRuntime("commerceStagedServer").tooling?.acceptance?.circaCommercePublication, undefined);
  assert.equal(Object.hasOwn(acceptance.commercePublication.catalogs[0], "productCodes"), false);
  const [apparel] = owner.resolveCommercePublicationFixtures(acceptance.commercePublication, {
    projectRoot,
    configuration: loadEnvironment("kickoffLocal"),
  }).catalogs;
  assert.equal(apparel.productCodes.length, 61);
  assert.deepEqual(apparel.publications.product, []);
  assert.throws(() => owner.commerceProductPublicationFixtures(apparel), /exact Product publication receipts/);
});
