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
 * @module agora.apparel/test/apparelCatalogAndRendererContract @description Verifies the active owner policy against the Apparel catalogue and CMS renderer Sample. @layer test @owner agora.apparel */
const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const assert = require("node:assert/strict");
const path = require("node:path");
const test = require("node:test");
const { frameworkRoot: framework } = require("../../../test/helpers/configuration");
const packRoot = path.resolve(__dirname, "../data");
const sections = require(path.join(packRoot, "manifest.json")).sections;
const apparelRoot = path.join(packRoot, sections.agoraApparelCommerceCatalog.sourceRoot, "commerce/records");
const contentRoot = path.join(packRoot, sections.agoraApparelContentCatalog.sourceRoot, "content/records");
const apparelValidation = require(ownerArtifact(framework, 'agoraCatalog', 'defaultApparelProductValidationService'));
const values = Object.values;

test("Apparel Sample variants and styles satisfy the active catalogue owner's policy", () => {
  const products = values(
    require(path.join(apparelRoot, "agoraApparelProductData")),
  );
  const localizations = values(
    require(path.join(apparelRoot, "agoraApparelProductLocalizationData")),
  );
  const variants = values(
    require(path.join(apparelRoot, "agoraApparelProductVariantData")),
  );
  const variantLocalizations = values(
    require(path.join(apparelRoot, "agoraApparelProductVariantLocalizationData")),
  );
  const styles = values(require(path.join(apparelRoot, "agoraApparelStyleData")));
  const prices = values(
    require(path.join(apparelRoot, "agoraApparelPriceRowData")),
  );
  const physicalProducts = products.filter(
    (product) => product.productType !== "DIGITAL",
  );
  assert(physicalProducts.length > 0);
  assert.equal(localizations.length, products.length * 2);
  assert.equal(variantLocalizations.length, variants.length * 2);
  assert.equal(styles.length, physicalProducts.length);
  assert.equal(prices.length, products.length);
  assert.equal(new Set(localizations.map((item) => item.locale)).size, 2);
  assert.equal(
    prices.every((item) => item.currency === "USD"),
    true,
  );
  const productCodes = new Set(products.map((item) => item.code));
  const localizedProductCodes = new Set(
    localizations.map((item) => item.productCode),
  );
  const variantProductCodes = new Set(variants.map((item) => item.productCode));
  const styleProductCodes = new Set(styles.map((item) => item.productCode));
  const pricedProductCodes = new Set(prices.map((item) => item.productCode));
  assert.deepEqual(
    [...styleProductCodes].sort(),
    physicalProducts.map((product) => product.code).sort(),
  );
  assert.deepEqual(
    [...productCodes].filter((code) => !localizedProductCodes.has(code)),
    [],
  );
  assert.deepEqual(
    [...productCodes].filter((code) => !variantProductCodes.has(code)),
    [],
  );
  assert.deepEqual(
    [...productCodes].filter((code) => !pricedProductCodes.has(code)),
    [],
  );
  [
    "agoraLinenWrapDress",
    "agoraSatinMidiDress",
    "agoraRibbedKnitTop",
    "agoraLeatherTote",
    "agoraOxfordShirt",
  ].forEach((code) => assert(productCodes.has(code)));
  for (const style of styles) {
    assert.equal(apparelValidation.validateStyle(style).valid, true, style.productCode);
  }
  const styleByProduct = new Map(styles.map(style => [style.productCode, style]));
  const profiles = values(require(path.join(apparelRoot, "agoraApparelVariantProfileData")));
  const profileByVariant = new Map(profiles.map(profile => [profile.variantCode, profile]));
  const physicalVariants = variants.filter(variant => styleByProduct.has(variant.productCode));
  assert.equal(profileByVariant.size, profiles.length, "Duplicate Apparel variant profile");
  assert.equal(profiles.length, physicalVariants.length);
  for (const variant of physicalVariants) {
    const profile = profileByVariant.get(variant.code);
    assert.ok(profile, variant.code);
    assert.equal(profile.tenant, variant.tenant);
    assert.equal(profile.enterpriseCode, variant.enterpriseCode);
    assert.equal(profile.sizeCode, variant.attributes.sizeCode);
    assert.equal(profile.colourCode, variant.attributes.colorCode);
    const validation = apparelValidation.validateVariant(profile, styleByProduct.get(variant.productCode));
    assert.deepEqual(validation.errors, [], variant.code);
  }
});

test("each Apparel page selects an active renderer from its content release", () => {
  const pages = values(require(path.join(contentRoot, "agoraApparelPageData")));
  const renderers = values(require(path.join(contentRoot, "agoraApparelRendererData")));
  const activeRenderers = new Set(renderers.filter(row => row.active && !row.deprecated).map(row => row.renderer));
  assert(pages.length > 0);
  for (const page of pages) {
    assert(activeRenderers.has(page.renderer), page.code + " selects " + page.renderer);
  }
});
