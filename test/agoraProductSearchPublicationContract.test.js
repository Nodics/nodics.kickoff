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
 * @module kickoff/test/agoraProductSearchPublicationContract
 * @description Verifies Agora Product seed data satisfies Product bilingual publication and nSearch projection boundaries.
 * @layer test
 * @owner agora.apparel
 */

const projectRoot = path.resolve(__dirname, "..");
const { frameworkRoot, importedPriceRows } = require('./helpers/configuration');
const productRoot = path.join(
  frameworkRoot,
  "nodics.commerce/modules/baseCommerce/modules/product",
);
const agoraDataRoot = path.join(projectRoot, "modules/agora.apparel/data");
const agoraCommerceRelease = require(path.join(agoraDataRoot, "manifest.json"))
  .sections.agoraApparelCommerceCatalog;
const agoraProductRoot = path.join(
  agoraDataRoot,
  agoraCommerceRelease.sourceRoot,
  "commerce/records",
);

const localizationPolicy = require(ownerArtifact(frameworkRoot, 'product', 'defaultProductLocalizationPolicyService'));
const searchPublication = require(ownerArtifact(frameworkRoot, 'product', 'defaultProductSearchPublicationService'));
const publicationFixture = require(path.join(productRoot, "test/helpers/searchPublication"));
const products = require(
  path.join(agoraProductRoot, "agoraApparelProductData"),
);
const productLocalizations = require(
  path.join(agoraProductRoot, "agoraApparelProductLocalizationData"),
);
const categories = require(
  path.join(agoraProductRoot, "agoraApparelCategoryData"),
);
const categoryLocalizations = require(
  path.join(agoraProductRoot, "agoraApparelCategoryLocalizationData"),
);
const variants = require(
  path.join(agoraProductRoot, "agoraApparelProductVariantData"),
);
const variantLocalizations = require(
  path.join(agoraProductRoot, "agoraApparelProductVariantLocalizationData"),
);
const priceBooks = require(
  path.join(agoraProductRoot, "agoraApparelPriceBookData"),
);
const priceRows = require(
  path.join(agoraProductRoot, "agoraApparelPriceRowData"),
);
const promotions = require(path.join(agoraProductRoot, "agoraApparelPromotionData"));
const { sections } = require(path.join(agoraDataRoot, "manifest.json"));
const instructions = section => {
  const files = Object.keys(section.files);
  assert.equal(files.length, 1);
  return require(path.join(agoraDataRoot, files[0]));
};
const { receipts } = instructions(sections.agoraApparelOpeningStock);
const { couponBatches } = instructions(sections.agoraApparelPromotionSetup);

/** Supply the Search reader with the planned quantities without issuing coupons or receiving stock. */
function plannedBalances() {
  return values(variants).map(variant => {
    const { tenant, enterpriseCode, sku, attributes } = variant;
    const coupon = attributes.inventoryStrategy === "COUPON_CODE_POOL";
    const matches = coupon
      ? couponBatches.filter(row => row.batchCode === attributes.couponBatchCode && row.promotionCode === attributes.promotionCode)
      : receipts.filter(row => row.variantCode === variant.code && row.productCode === variant.productCode && row.sku === sku);
    assert.equal(matches.length, 1, sku);
    const [plan] = matches;
    assert.ok(Number(plan.quantity) > 0);
    return {
      tenant, enterpriseCode, sku, active: true, available: String(plan.quantity),
      ...(coupon ? { inventoryStrategy: attributes.inventoryStrategy } : { warehouseCode: plan.warehouseCode }),
    };
  });
}

let indexed;
test.beforeEach(async () => {
  assert(values(priceRows).every(row => !Object.hasOwn(row, "tenant") && !Object.hasOwn(row, "enterpriseCode")));
  ({ indexed } = publicationFixture({
    priceBooks: values(priceBooks), priceRows: await importedPriceRows(values(priceBooks), values(priceRows), request.tenant),
    inventoryBalances: plannedBalances(), generatedSearch: true,
  }));
});

const request = {
  tenant: "default",
  correlationId: "corr-agora-product-search-1",
  authData: { groups: ["adminGroup"] },
  now: "2026-08-14T00:00:00.000Z",
};

function values(records) {
  return Object.values(records);
}

function byOwner(records, propertyName, ownerCode) {
  return values(records).filter((record) => record[propertyName] === ownerCode);
}

test("Agora Product seed satisfies the current Product required-locale policy", () => {
  for (const product of values(products)) {
    const result = localizationPolicy.completeness(
      request,
      byOwner(productLocalizations, "productCode", product.code),
      "product",
    );
    assert.equal(result.complete, true);
    assert.deepEqual(result.requiredLocales.sort(), ["ar", "en"]);
  }
  for (const category of values(categories)) {
    const result = localizationPolicy.completeness(
      request,
      byOwner(categoryLocalizations, "categoryCode", category.code),
      "category",
    );
    assert.equal(result.complete, true);
    assert.deepEqual(result.requiredLocales.sort(), ["ar", "en"]);
  }
  for (const variant of values(variants)) {
    const result = localizationPolicy.completeness(
      request,
      byOwner(variantLocalizations, "variantCode", variant.code),
      "variant",
    );
    assert.equal(result.complete, true);
    assert.deepEqual(result.requiredLocales.sort(), ["ar", "en"]);
  }
});

test("Apparel coupon products match the selected promotion and its issuance instructions", () => {
  const couponProducts = values(products).filter(
    (product) => product.digitalDeliveryType === "COUPON_CODE",
  );

  assert.deepEqual(couponProducts.map((product) => product.code).sort(), [
    "agoraCapsuleEdit10Coupon",
    "agoraPrivateSale20Coupon",
    "agoraStylePass5Coupon",
  ]);

  for (const product of couponProducts) {
    const localizations = byOwner(
      productLocalizations,
      "productCode",
      product.code,
    );
    const productVariants = byOwner(variants, "productCode", product.code);
    const productPriceRows = byOwner(priceRows, "productCode", product.code);
    const binding = product.digitalCommerce;
    assert.equal(product.productType, "DIGITAL");
    assert.equal(product.fulfillmentStrategy, "DIGITAL_COMMERCE");
    assert.equal(binding.inventoryStrategy, "COUPON_CODE_POOL");
    assert.equal(binding.providerModule, "promotion");
    assert.equal(localizations.length, 2);
    assert(
      localizations.every((item) =>
        item.classificationValues.categoryCodes.includes("agoraDigitalCoupons"),
      ),
    );
    assert.equal(productVariants.length, 1);
    assert.equal(
      productVariants[0].attributes.digitalDeliveryType,
      "COUPON_CODE",
    );
    assert.equal(productPriceRows.length, 1);
    const promotion = promotions[binding.promotionCode];
    assert.equal(promotion.conditions.couponRequired, true);
    assert.equal(promotion.conditions.sourceProductCode, product.code);
    const batch = couponBatches.find(row => row.batchCode === binding.couponBatchCode);
    assert.equal(batch.promotionCode, promotion.code);
    assert.deepEqual(promotion.couponOffer.supply, { mode: "LIMITED", quantity: batch.quantity });
    assert.equal(productVariants[0].attributes.couponBatchCode, batch.batchCode);
    assert.equal(productVariants[0].attributes.inventoryStrategy, binding.inventoryStrategy);
    assert.ok(!receipts.some(row => row.sku === productVariants[0].sku));
  }
});

test("Agora Product seed publishes customer-safe English and Arabic Product search projections", async () => {
  for (const product of values(products)) {
    const localizations = byOwner(
      productLocalizations,
      "productCode",
      product.code,
    );
    const categoryCodes = localizations.find((item) => item.locale === "en")
      .classificationValues.categoryCodes;
    const productVariants = values(variants).filter(
      (item) => item.productCode === product.code,
    );
    const variantCodes = productVariants.map((item) => item.code);

    const result = await searchPublication.publish(request, {
      product,
      localizations,
      storeCode: "agoraApparelStore",
      currency: "USD",
      categoryCodes,
      variantCodes,
      variants: productVariants,
    });

    assert.equal(result.publication.localization.complete, true);
    assert.deepEqual(result.projections.map((item) => item.locale).sort(), [
      "ar",
      "en",
    ]);
  }

  assert(indexed.every((item) => item.model.tenant === "default"));
  assert(indexed.every((item) => item.model.storeCode === "agoraApparelStore"));
  assert(
    indexed.every(
      (item) =>
        item.model.payload.price && item.model.payload.price.currency === "USD",
    ),
  );
  assert(
    indexed.every(
      (item) =>
        item.model.payload.availability &&
        item.model.payload.availability.status === "IN_STOCK",
    ),
  );
});
